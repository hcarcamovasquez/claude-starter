#!/usr/bin/env node
// Mira una página de verdad, en un navegador sin ventana, y avisa de lo que una
// persona no alcanzaría a ver.
//
//   node page-check.mjs <dirección-o-archivo> [--out carpeta] [--project carpeta]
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
//   5. Oficio: el título de portada frente al texto, el largo de las líneas y las
//      imágenes como miniaturas iguales (ver shared/craft.md). Los límites se
//      cambian o se apagan en "craft" de .claude/design-guide.json.
//
// Guarda capturas de cada vista, una por pantalla, y escribe sus rutas.
// Sale con 0 si no encontró problemas, 1 si encontró, y 2 si no pudo mirar.

import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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

  // Medidas de oficio: la jerarquía, el largo de las líneas y el tamaño de las imágenes.
  const W = window.innerWidth;
  const shown = (el) => { const b = el.getBoundingClientRect(); return b.width > 1 && b.height > 1 && el.checkVisibility(); };
  const size = (el) => parseFloat(getComputedStyle(el).fontSize);
  const paragraphs = [...document.querySelectorAll('p')].filter((p) => shown(p) && !fixed(p) && p.textContent.trim().length >= 40);
  const sizes = paragraphs.map(size).sort((a, b) => a - b);
  const body = sizes.length ? sizes[Math.floor(sizes.length / 2)] : 16;
  const h1 = [...document.querySelectorAll('h1')].find(shown);
  let lineChars = 0;
  for (const p of paragraphs) {
    const text = p.textContent.replace(/\\s+/g, ' ').trim();
    if (text.length < 160) continue;
    const lh = parseFloat(getComputedStyle(p).lineHeight) || size(p) * 1.4;
    const lines = Math.max(1, Math.round(p.getBoundingClientRect().height / lh));
    if (lines >= 2) lineChars = Math.max(lineChars, Math.round(text.length / lines));
  }
  const pictures = [];
  for (const el of document.querySelectorAll('img, picture, video, [style*="background"], header, section, div, figure')) {
    if (fixed(el) || !shown(el)) continue;
    const isMedia = el.tagName === 'IMG' || el.tagName === 'VIDEO' || /url\\(/.test(getComputedStyle(el).backgroundImage);
    if (!isMedia) continue;
    const b = el.getBoundingClientRect();
    if (b.width < 80 || b.height < 80) continue;
    pictures.push({ w: Math.round(b.width), h: Math.round(b.height), share: b.width / W });
  }
  const largest = pictures.reduce((m, p) => Math.max(m, p.share), 0);
  const smallWidths = pictures.filter((p) => p.share < 0.3).map((p) => p.w);
  const sameSmall = smallWidths.reduce((m, w) => Math.max(m, smallWidths.filter((x) => Math.abs(x - w) <= 4).length), 0);
  // Muletillas de titular: una palabra destacada y el titular de dos tiempos.
  const highlighted = [];
  const twoBeat = [];
  for (const h of document.querySelectorAll('h1, h2')) {
    if (!shown(h) || fixed(h)) continue;
    const hs = getComputedStyle(h);
    const whole = h.textContent.replace(/\\s+/g, ' ').trim();
    for (const part of h.querySelectorAll('em, i, b, strong, span, mark')) {
      const text = part.textContent.replace(/\\s+/g, ' ').trim();
      if (!text || text === whole || !shown(part)) continue;
      const ps = getComputedStyle(part);
      const heavier = Math.abs(parseInt(ps.fontWeight) - parseInt(hs.fontWeight)) >= 200;
      if (ps.color !== hs.color || ps.fontStyle !== hs.fontStyle || ps.fontFamily !== hs.fontFamily || heavier) {
        highlighted.push(whole.slice(0, 60) + ' (destaca "' + text.slice(0, 30) + '")');
        break;
      }
    }
    // Dos tiempos: algo, una coma y un giro corto, sin ningún dato. Con una cifra
    // ya no es un giro: "Pan fermentado 48 horas, en Cerro Alegre" dice algo.
    const beats = whole.match(/^([^,.:;!?]{3,60}), ([^,.:;!?]{2,40})[.!]?$/);
    if (h.tagName === 'H1' && beats && !/\\d/.test(whole) && beats[2].trim().split(/\\s+/).length <= 4) twoBeat.push(whole);
  }
  const craft = {
    body,
    title: h1 ? size(h1) : 0,
    titleText: h1 ? h1.textContent.replace(/\\s+/g, ' ').trim().slice(0, 40) : '',
    lineChars,
    pictures: pictures.length,
    largestPicture: Math.round(largest * 100) / 100,
    sameSmallPictures: sameSmall,
    highlighted,
    twoBeat,
  };
  return { hidden, broken, overflow: overflow > 1 ? overflow : 0, height: document.documentElement.scrollHeight, craft };
})()`;

const SCROLL = `(async () => {
  const step = Math.max(200, Math.floor(window.innerHeight * 0.6));
  for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
    window.scrollTo({ top: y, behavior: 'instant' });
    await new Promise((r) => setTimeout(r, 200));
  }
  window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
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

const MAX_SCREENS = 12;

export const CRAFT_DEFAULTS = { titleRatio: 3, lineChars: 90, thumbnails: true, highlightedWord: true, twoBeatTitle: true };

export function craftLimits(projectDir) {
  try {
    const config = JSON.parse(readFileSync(path.join(projectDir, '.claude/design-guide.json'), 'utf8'));
    return { ...CRAFT_DEFAULTS, ...(config.craft ?? {}) };
  } catch {
    return { ...CRAFT_DEFAULTS };
  }
}

// Lo que las medidas dicen sobre el oficio. La jerarquía y las miniaturas se
// miden en computador; el largo de línea, en todas las vistas.
export function craftReport(view, m, limits = CRAFT_DEFAULTS) {
  if (!m) return [];
  const out = [];
  const desktop = !view.startsWith('telefono');
  if (desktop && limits.titleRatio && m.title && m.body) {
    const ratio = m.title / m.body;
    if (ratio < limits.titleRatio) out.push(`[${view}] oficio: el título de portada ("${m.titleText}") mide ${ratio.toFixed(1)} veces el texto; con menos de ${limits.titleRatio} no manda (ver craft.md)`);
  }
  if (limits.lineChars && m.lineChars > limits.lineChars) out.push(`[${view}] oficio: hay líneas de texto de unos ${m.lineChars} caracteres; se leen bien hasta ${limits.lineChars}`);
  if (desktop && limits.highlightedWord) for (const h of m.highlighted ?? []) out.push(`[${view}] muletilla: título con una palabra destacada en otro color, cursiva o peso: ${h}. El titular entero con el mismo tratamiento (ver generic-signs.md)`);
  if (desktop && limits.twoBeatTitle) for (const h of m.twoBeat ?? []) out.push(`[${view}] muletilla: titular de dos tiempos ("${h}"): el producto, una coma y un giro. Dilo directo, con un dato (ver generic-signs.md)`);
  if (desktop && limits.thumbnails && m.sameSmallPictures >= 3) out.push(`[${view}] oficio: ${m.sameSmallPictures} imágenes van como miniaturas iguales en rejilla; muéstralas grandes o con una protagonista (ver craft.md)`);
  return out;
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
  // Ninguna llamada espera para siempre: una comprobación colgada no sirve.
  const send = (method, params = {}, sessionId, ms = 45000) => new Promise((resolve, reject) => {
    const msgId = ++id;
    const timer = setTimeout(() => {
      pending.delete(msgId);
      reject(new Error(`el navegador no respondió a ${method} en ${ms / 1000} s`));
    }, ms);
    pending.set(msgId, {
      resolve: (v) => { clearTimeout(timer); resolve(v); },
      reject: (e) => { clearTimeout(timer); reject(e); },
    });
    socket.send(JSON.stringify({ id: msgId, method, params, sessionId }));
  });
  const close = () => {
    try { socket.close(); } catch {}
    child.kill();
    try { rmSync(profile, { recursive: true, force: true }); } catch {}
  };
  return { send, listeners, close };
}

export async function checkPage(url, { browser = findBrowser(), out, limits = CRAFT_DEFAULTS } = {}) {
  if (!browser) return { ok: false, reason: 'No encontré Chrome, Edge, Brave ni Chromium en este equipo. Indica uno con la variable CHROME_PATH, o pide capturas a la persona.' };
  const shots = out ?? mkdtempSync(path.join(tmpdir(), 'page-check-'));
  mkdirSync(shots, { recursive: true });
  const { send, listeners, close } = await launch(browser);
  const problems = [];
  const images = [];
  const measures = {};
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
      // Una pestaña de fondo no dibuja: la captura esperaría para siempre.
      await send('Page.bringToFront', {}, sessionId);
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
      if (!result || result.subtype === 'error' || !result.value) throw new Error(`la revisión dentro de la página falló (${result?.description?.split('\n')[0] ?? 'sin detalle'})`);
      problems.push(...report(view.name, result.value, errors));
      measures[view.name] = result.value.craft;
      problems.push(...craftReport(view.name, result.value.craft, limits));
      // Se captura por pantallas, bajando como una persona. Capturar la página
      // completa de una vez agranda la ventana, y una portada que mide un
      // porcentaje de la ventana (100vh, 88svh) crece con ella sin fin.
      const screens = Math.min(MAX_SCREENS, Math.max(1, Math.ceil(result.value.height / view.height)));
      for (let i = 0; i < screens; i++) {
        // Instantáneo: si el sitio tiene desplazamiento suave, la captura saldría a medio camino.
        await send('Runtime.evaluate', { expression: `window.scrollTo({ top: ${i * view.height}, behavior: 'instant' })` }, sessionId);
        await new Promise((r) => setTimeout(r, 400));
        const { data } = await send('Page.captureScreenshot', { format: 'png' }, sessionId, 30000);
        const file = path.join(shots, `${view.name}-${String(i + 1).padStart(2, '0')}.png`);
        writeFileSync(file, Buffer.from(data, 'base64'));
        images.push(file);
      }
      if (result.value.height > MAX_SCREENS * view.height) problems.push(`[${view.name}] aviso: la página es muy larga; se capturaron solo las primeras ${MAX_SCREENS} pantallas`);
      listeners.splice(listeners.indexOf(listener), 1);
      await send('Target.closeTarget', { targetId });
    }
  } finally {
    close();
  }
  return { ok: true, problems, images, measures };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const args = process.argv.slice(2);
  const outIndex = args.indexOf('--out');
  const out = outIndex >= 0 ? path.resolve(args[outIndex + 1]) : undefined;
  const projectIndex = args.indexOf('--project');
  const project = path.resolve(projectIndex >= 0 ? args[projectIndex + 1] : process.env.CLAUDE_PROJECT_DIR || process.cwd());
  const values = new Set([outIndex, projectIndex].filter((i) => i >= 0).map((i) => i + 1));
  const url = args.find((a, i) => !a.startsWith('--') && !values.has(i));
  if (!url) {
    console.log('Uso: node page-check.mjs <dirección-o-archivo> [--out carpeta] [--project carpeta]\nEjemplo: node page-check.mjs http://localhost:4321');
    process.exit(2);
  }
  try {
    const result = await checkPage(toUrl(url), { out, limits: craftLimits(project) });
    if (!result.ok) { console.log(result.reason); process.exit(2); }
    for (const problem of result.problems) console.log(problem);
    console.log(result.problems.length === 0 ? 'La página se ve completa en teléfono, en computador y sin movimiento.' : `\n${result.problems.length} problema(s) al mirar la página.`);
    console.log('\nMedidas:');
    for (const [view, m] of Object.entries(result.measures)) {
      if (m) console.log(`  ${view}: texto ${m.body}px, título de portada ${m.title}px (${m.body ? (m.title / m.body).toFixed(1) : '-'} veces), línea más larga ~${m.lineChars || '-'} caracteres, imágenes ${m.pictures}, la más ancha ${Math.round(m.largestPicture * 100)} % de la pantalla`);
    }
    console.log(`\nCapturas para mirar:\n${result.images.join('\n')}`);
    process.exit(result.problems.length === 0 ? 0 : 1);
  } catch (error) {
    console.log(`No se pudo mirar la página: ${error.message}`);
    process.exit(2);
  }
}
