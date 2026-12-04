// Pruebas de la comprobación de estilo de la guía de diseño.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseColor, contrast, checkStyle } from '../plugins/design-guide/scripts/style-check.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

test('estilo: el contraste sigue la fórmula de las pautas de accesibilidad', () => {
  assert.equal(contrast([0, 0, 0], [255, 255, 255]).toFixed(1), '21.0');
  assert.equal(contrast([255, 255, 255], [255, 255, 255]), 1);
  assert.equal(contrast(parseColor('#767676'), parseColor('#fff')).toFixed(2), '4.54');
  assert.deepEqual(parseColor('#FFF'), [255, 255, 255]);
  assert.deepEqual(parseColor('rgb(253, 250, 245)'), [253, 250, 245]);
  assert.deepEqual(parseColor('hsl(0, 100%, 50%)'), [255, 0, 0]);
  assert.equal(parseColor('#inicio'), null);
});

function site(files) {
  const dir = mkdtempSync(path.join(tmpdir(), 'style-'));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    writeFileSync(path.join(dir, name), text);
  }
  return dir;
}

const CONFIG = {
  colors: { background: '#fdfaf5', text: '#1f1b16', muted: '#b9b2a6' },
  fonts: ['Lora', 'Inter'],
  pairs: [{ text: 'text', background: 'background' }],
  files: ['src'],
  tokens: ['src/tokens.css'],
};

test('estilo: acepta la paleta por nombre o por valor y no revisa el archivo que la define', () => {
  const dir = site({
    'src/tokens.css': ':root { --otro: #123456; }',
    'src/site.css': 'body { color: #1F1B16; background: rgb(253, 250, 245); font-family: "Inter", sans-serif; }\na { color: var(--text); }\n<a href="#inicio">x</a>',
  });
  assert.deepEqual(checkStyle(dir, CONFIG).problems, []);
});

test('estilo: encuentra poco contraste, colores sueltos y letras no elegidas', () => {
  const dir = site({ 'src/site.css': 'h1 { color: #6d28d9; font-family: Arial, sans-serif; }\np { color: #ff0000; } /* style-check: ignore */' });
  const config = { ...CONFIG, pairs: [...CONFIG.pairs, { text: 'muted', background: 'background' }] };
  const text = checkStyle(dir, config).problems.join('\n');
  assert.match(text, /Poco contraste: muted sobre background/);
  assert.match(text, /site\.css:1: el color #6d28d9 no es de la paleta/);
  assert.match(text, /la letra "Arial" no es de las elegidas/);
  assert.doesNotMatch(text, /ff0000/);
});

test('comprobaciones: {{plugin:nombre}} se resuelve a la carpeta de ese plugin', () => {
  const dir = site({
    '.claude/starter-guard.json': JSON.stringify({ rules: {}, checks: [{ name: 'Estilo', command: 'node "{{plugin:design-guide}}/scripts/style-check.mjs"' }] }),
    '.claude/design-guide.json': JSON.stringify(CONFIG),
    'src/site.css': 'body { color: #1f1b16; }',
  });
  const run = spawnSync('node', [path.join(ROOT, 'plugins/starter/scripts/run-checks.mjs'), dir], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.match(run.stdout, /PASA\s+Estilo/);
});

// ---------- La comprobación sin su archivo ----------

test('estilo: falla si el estilo está escrito pero falta .claude/design-guide.json', () => {
  const script = path.join(ROOT, 'plugins/design-guide/scripts/style-check.mjs');
  const written = site({ 'docs/design/style.md': '# Estilo', 'src/site.css': 'body { color: #123456; }' });
  const missing = spawnSync('node', [script, written], { encoding: 'utf8' });
  assert.equal(missing.status, 1, missing.stdout);
  assert.match(missing.stdout, /falta \.claude\/design-guide\.json/);

  const none = spawnSync('node', [script, site({ 'src/site.css': 'body {}' })], { encoding: 'utf8' });
  assert.equal(none.status, 0, none.stdout);
});

// ---------- La comprobación visual ----------

import { findBrowser, toUrl, report, checkPage } from '../plugins/design-guide/scripts/page-check.mjs';

test('visual: elige el navegador indicado, o uno conocido, o ninguno', () => {
  assert.equal(findBrowser({ CHROME_PATH: '/x/chrome' }, 'darwin', (p) => p === '/x/chrome'), '/x/chrome');
  assert.equal(findBrowser({ CHROME_PATH: '/x/chrome' }, 'darwin', () => false), null);
  const brave = '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser';
  assert.equal(findBrowser({}, 'darwin', (p) => p === brave), brave);
  assert.equal(findBrowser({}, 'darwin', () => false), null);
});

test('visual: una ruta de archivo se abre como file:// y una dirección queda igual', () => {
  const dir = site({ 'a.html': '<p>x</p>' });
  assert.match(toUrl(path.join(dir, 'a.html')), /^file:\/\/.*a\.html$/);
  assert.equal(toUrl('http://localhost:4321'), 'http://localhost:4321');
  assert.equal(toUrl('localhost:4321'), 'http://localhost:4321');
});

test('visual: el informe nombra la vista y el problema', () => {
  const lines = report('telefono', { hidden: ['h1 "Miga"'], broken: ['/pan.jpg'], overflow: 24 }, ['TypeError: x']);
  assert.equal(lines.length, 4);
  assert.match(lines[0], /\[telefono\] sigue invisible.*h1 "Miga"/);
  assert.match(lines[1], /imagen que no carga: \/pan\.jpg/);
  assert.match(lines[2], /se sale 24 px/);
  assert.match(lines[3], /error en la página: TypeError/);
});

// Con un navegador de verdad: solo si el equipo tiene uno.
const browser = findBrowser();
const PAGE = (script) => `<!doctype html><html><head><meta name="viewport" content="width=device-width">
<style>
  section { min-height: 120vh; }
  .brush { clip-path: inset(0 100% 0 0); transition: clip-path .3s; }
  .brush.visible { clip-path: inset(0 0 0 0); }
  @media (prefers-reduced-motion: reduce) { .brush { clip-path: none; } }
</style></head><body>
<section><h1 class="brush">Título de portada</h1><p>Texto</p></section>
<section><h2 class="brush">Segundo título</h2></section>
<a href="#" style="position: fixed; bottom: 0; opacity: 0">Botón flotante escondido a propósito</a>
<script>${script}</script></body></html>`;

// Observa al propio título recortado entero y pide ver un cuarto de él: el navegador
// mide la parte visible, que es cero, así que nunca avisa.
const WATCH_TITLE = `const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('visible')), { threshold: 0.25 });
document.querySelectorAll('.brush').forEach((el) => io.observe(el));`;
// Observa a su contenedor, que sí entra, y muestra al título.
const WATCH_SECTION = `const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.querySelector('.brush').classList.add('visible')), { threshold: 0.25 });
document.querySelectorAll('section').forEach((el) => io.observe(el));`;

test('visual: encuentra un título que una animación deja oculto para siempre', { skip: !browser && 'no hay navegador en este equipo', timeout: 120000 }, async () => {
  const dir = site({ 'index.html': PAGE(WATCH_TITLE) });
  const result = await checkPage(toUrl(path.join(dir, 'index.html')), { browser, out: path.join(dir, 'shots') });
  assert.ok(result.ok);
  const text = result.problems.join('\n');
  assert.match(text, /\[telefono\] sigue invisible.*Título de portada/);
  assert.match(text, /\[computador\] sigue invisible.*Segundo título/);
  assert.doesNotMatch(text, /sin-movimiento/);
  assert.doesNotMatch(text, /Botón flotante/);
  assert.equal(result.images.length, 3);
});

test('visual: una página bien hecha pasa', { skip: !browser && 'no hay navegador en este equipo', timeout: 120000 }, async () => {
  const dir = site({ 'index.html': PAGE(WATCH_SECTION) });
  const result = await checkPage(toUrl(path.join(dir, 'index.html')), { browser, out: path.join(dir, 'shots') });
  assert.ok(result.ok);
  assert.deepEqual(result.problems, []);
});
