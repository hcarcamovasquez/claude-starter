#!/usr/bin/env node
// Mira una página de verdad, en un navegador sin ventana, y avisa de lo que una
// persona no alcanzaría a ver.
//
//   node page-check.mjs <dirección-o-archivo> [--out carpeta]
//
// Usa el Chrome, Edge, Brave o Chromium que ya esté instalado (o el de la
// variable CHROME_PATH). No instala nada. Abre la página en tamaño de teléfono
// (390 px) y de computador (1280 px), con y sin "reducir movimiento", la recorre
// de arriba abajo como lo haría una persona y después revisa:
//
//   1. Texto o imágenes que siguen invisibles después de recorrerla (por ejemplo,
//      una animación que nunca se dispara y deja un título oculto). No cuenta lo
//      que está fijo en pantalla, que se muestra o se esconde según el lugar.
//   2. Imágenes que no cargan.
//   3. Contenido que se sale de la pantalla hacia el lado.
//   4. Errores de la página en la consola.
//
// Guarda una captura de cada vista y escribe sus rutas, para mirarlas.
// Sale con 0 si no encontró problemas, 1 si encontró, y 2 si no pudo mirar.

import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// Una ruta de archivo se abre como file://; lo demás se usa como dirección.
export function toUrl(target) {
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(target)) return target;
  if (existsSync(target)) return pathToFileURL(path.resolve(target)).href;
  return /^(localhost|127\.|\[::1\])/.test(target) ? `http://${target}` : target;
}

export const VIEWS = [
  { name: 'telefono', width: 390, height: 844, mobile: true, motion: 'no-preference' },
  { name: 'computador', width: 1280, height: 800, mobile: false, motion: 'no-preference' },
  { name: 'telefono-sin-movimiento', width: 390, height: 844, mobile: true, motion: 'reduce' },
];

const CANDIDATES = {
  darwin: [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  ],
  win32: [
    `${process.env.PROGRAMFILES}\\Google\\Chrome\\Application\\chrome.exe`,
    `${process.env['PROGRAMFILES(X86)']}\\Google\\Chrome\\Application\\chrome.exe`,
    `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`,
    `${process.env['PROGRAMFILES(X86)']}\\Microsoft\\Edge\\Application\\msedge.exe`,
    `${process.env.PROGRAMFILES}\\Microsoft\\Edge\\Application\\msedge.exe`,
  ],
  linux: ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge'],
};

export function findBrowser(env = process.env, platform = process.platform, exists = existsSync) {
  if (env.CHROME_PATH) return exists(env.CHROME_PATH) ? env.CHROME_PATH : null;
  for (const candidate of CANDIDATES[platform] ?? CANDIDATES.linux) {
    if (path.isAbsolute(candidate) || /^[A-Za-z]:\\/.test(candidate)) {
      if (exists(candidate)) return candidate;
      continue;
    }
    const found = spawnSync(platform === 'win32' ? 'where' : 'which', [candidate], { encoding: 'utf8' });
    if (found.status === 0 && found.stdout.trim()) return found.stdout.trim().split('\n')[0];
  }
  return null;
}

// Corre dentro de la página. Devuelve lo que una persona no alcanzaría a ver.
// Se escribe como texto para poder mandarlo al navegador tal cual.
export const INSPECT = `(() => {
  const clipped = (el) => {
    for (let node = el; node && node.nodeType === 1; node = node.parentElement) {
      const clip = getComputedStyle(node).clipPath;
      const m = clip && clip.match(/^inset\\(([^)]*)\\)/);
      if (!m) continue;
      const parts = m[1].split(/\\s+round\\s+/)[0].trim().split(/\\s+/);
      const [top, right = top, bottom = top, left = right] = parts;
      const pct = (v) => (v.endsWith('%') ? parseFloat(v) : 0);
      if (pct(left) + pct(right) >= 100 || pct(top) + pct(bottom) >= 100) return true;
    }
    return false;
  };
  // Lo que está fijo en pantalla (un botón flotante, una barra) aparece y
  // desaparece según dónde va la persona: que esté oculto al final es normal.
  const fixed = (el) => {
    for (let node = el; node && node.nodeType === 1; node = node.parentElement) {
      if (getComputedStyle(node).position === 'fixed') return true;
    }
    return false;
  };
  const describe = (el) => {
    const text = (el.getAttribute('alt') || el.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 60);
    return el.tagName.toLowerCase() + (text ? ' "' + text + '"' : '');
  };
  const hidden = [];
  const seen = new Set();
  const items = document.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li,a,button,img,picture,figcaption,blockquote,dt,dd,td,th,label');
  for (const el of items) {
    if (el.closest('[hidden],[aria-hidden="true"],[inert],dialog:not([open]),template,noscript')) continue;
    if (fixed(el)) continue;
    const box = el.getBoundingClientRect();
    if (box.width <= 1 || box.height <= 1) continue;
    const hasContent = el.tagName === 'IMG' || el.tagName === 'PICTURE' || el.textContent.trim().length > 0;
    if (!hasContent) continue;
    const invisible = !el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || clipped(el);
    if (!invisible) continue;
    if ([...seen].some((parent) => parent.contains(el))) continue;
    seen.add(el);
    hidden.push(describe(el));
  }
  const broken = [...document.images]
    .filter((img) => img.complete && img.naturalWidth === 0 && img.getAttribute('src'))
    .map((img) => img.getAttribute('src'));
  const overflow = document.documentElement.scrollWidth - window.innerWidth;
  return { hidden, broken, overflow: overflow > 1 ? overflow : 0, height: document.documentElement.scrollHeight };
})()`;

const SCROLL = `(async () => {
  const step = Math.max(200, Math.floor(window.innerHeight * 0.6));
  for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
    window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 200));
  }
  window.scrollTo(0, document.documentElement.scrollHeight);
  await new Promise((r) => setTimeout(r, 2500));
  return true;
})()`;

export function report(view, found, errors) {
  const problems = [];
  for (const item of found.hidden) problems.push(`[${view}] sigue invisible después de recorrer la página: ${item}`);
  for (const src of found.broken) problems.push(`[${view}] imagen que no carga: ${src}`);
  if (found.overflow) problems.push(`[${view}] el contenido se sale ${found.overflow} px hacia el lado: aparece una barra horizontal`);
  for (const error of errors) problems.push(`[${view}] error en la página: ${error}`);
  return problems;
}

async function launch(browser) {
  const profile = mkdtempSync(path.join(tmpdir(), 'page-check-profile-'));
  const child = spawn(browser, [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--hide-scrollbars', 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((resolve, reject) => {
    let buffer = '';
    const timer = setTimeout(() => reject(new Error('el navegador no respondió a tiempo')), 20000);
    child.stderr.on('data', (chunk) => {
      buffer += chunk;
      const m = buffer.match(/DevTools listening on (ws:\/\/\S+)/);
      if (m) { clearTimeout(timer); resolve(m[1]); }
    });
    child.on('exit', () => { clearTimeout(timer); reject(new Error('el navegador se cerró al partir')); });
  });
  const socket = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = () => reject(new Error('no se pudo conectar con el navegador')); });
  let id = 0;
  const pending = new Map();
  const listeners = [];
  socket.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
    } else if (msg.method) listeners.forEach((fn) => fn(msg));
  };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const msgId = ++id;
    pending.set(msgId, { resolve, reject });
    socket.send(JSON.stringify({ id: msgId, method, params, sessionId }));
  });
  const close = () => {
    try { socket.close(); } catch {}
    child.kill();
    try { rmSync(profile, { recursive: true, force: true }); } catch {}
  };
  return { send, listeners, close };
}

export async function checkPage(url, { browser = findBrowser(), out } = {}) {
  if (!browser) return { ok: false, reason: 'No encontré Chrome, Edge, Brave ni Chromium en este equipo. Indica uno con la variable CHROME_PATH, o pide capturas a la persona.' };
  const shots = out ?? mkdtempSync(path.join(tmpdir(), 'page-check-'));
  mkdirSync(shots, { recursive: true });
  const { send, listeners, close } = await launch(browser);
  const problems = [];
  const images = [];
  try {
    for (const view of VIEWS) {
      const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
      const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
      const errors = [];
      const listener = (msg) => {
        if (msg.sessionId !== sessionId) return;
        if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.exception?.description?.split('\n')[0] ?? msg.params.exceptionDetails.text);
        if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') errors.push(msg.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 160));
      };
      listeners.push(listener);
      await send('Runtime.enable', {}, sessionId);
      await send('Page.enable', {}, sessionId);
      await send('Emulation.setDeviceMetricsOverride', { width: view.width, height: view.height, deviceScaleFactor: 1, mobile: view.mobile }, sessionId);
      await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: view.motion }] }, sessionId);
      await send('Page.navigate', { url }, sessionId);
      for (let i = 0; i < 100; i++) {
        const { result } = await send('Runtime.evaluate', { expression: 'document.readyState', returnByValue: true }, sessionId);
        if (result.value === 'complete') break;
        await new Promise((r) => setTimeout(r, 150));
      }
      await new Promise((r) => setTimeout(r, 1000));
      await send('Runtime.evaluate', { expression: SCROLL, awaitPromise: true }, sessionId);
      const { result } = await send('Runtime.evaluate', { expression: INSPECT, returnByValue: true }, sessionId);
      problems.push(...report(view.name, result.value, errors));
      await send('Runtime.evaluate', { expression: 'window.scrollTo(0, 0)' }, sessionId);
      await new Promise((r) => setTimeout(r, 300));
      const height = Math.min(result.value.height, 8000);
      const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: view.width, height, scale: 1 } }, sessionId);
      const file = path.join(shots, `${view.name}.png`);
      writeFileSync(file, Buffer.from(data, 'base64'));
      images.push(file);
      listeners.splice(listeners.indexOf(listener), 1);
      await send('Target.closeTarget', { targetId });
    }
  } finally {
    close();
  }
  return { ok: true, problems, images };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const args = process.argv.slice(2);
  const outIndex = args.indexOf('--out');
  const out = outIndex >= 0 ? path.resolve(args[outIndex + 1]) : undefined;
  const url = args.find((a, i) => !a.startsWith('--') && i !== outIndex + 1);
  if (!url) {
    console.log('Uso: node page-check.mjs <dirección-o-archivo> [--out carpeta]\nEjemplo: node page-check.mjs http://localhost:4321');
    process.exit(2);
  }
  try {
    const result = await checkPage(toUrl(url), { out });
    if (!result.ok) { console.log(result.reason); process.exit(2); }
    for (const problem of result.problems) console.log(problem);
    console.log(result.problems.length === 0 ? 'La página se ve completa en teléfono, en computador y sin movimiento.' : `\n${result.problems.length} problema(s) al mirar la página.`);
    console.log(`\nCapturas para mirar:\n${result.images.join('\n')}`);
    process.exit(result.problems.length === 0 ? 0 : 1);
  } catch (error) {
    console.log(`No se pudo mirar la página: ${error.message}`);
    process.exit(2);
  }
}
