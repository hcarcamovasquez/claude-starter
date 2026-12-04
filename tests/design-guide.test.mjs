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
  fonts: ['Lora', 'Karla'],
  pairs: [{ text: 'text', background: 'background' }],
  files: ['src'],
  tokens: ['src/tokens.css'],
};

test('estilo: acepta la paleta por nombre o por valor y no revisa el archivo que la define', () => {
  const dir = site({
    'src/tokens.css': ':root { --otro: #123456; }',
    'src/site.css': 'body { color: #1F1B16; background: rgb(253, 250, 245); font-family: "Karla", sans-serif; }\na { color: var(--text); }\n<a href="#inicio">x</a>',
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
  h1 { font-size: 64px; }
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
  // Una captura por pantalla, en cada vista.
  for (const view of ['telefono-01', 'computador-01', 'telefono-sin-movimiento-01']) {
    assert.ok(result.images.some((f) => f.endsWith(`${view}.png`)), view);
  }
});

test('visual: una página bien hecha pasa', { skip: !browser && 'no hay navegador en este equipo', timeout: 120000 }, async () => {
  const dir = site({ 'index.html': PAGE(WATCH_SECTION) });
  const result = await checkPage(toUrl(path.join(dir, 'index.html')), { browser, out: path.join(dir, 'shots') });
  assert.ok(result.ok);
  assert.deepEqual(result.problems, []);
});

// ---------- Oficio ----------

import { craftReport, craftLimits, CRAFT_DEFAULTS } from '../plugins/design-guide/scripts/page-check.mjs';

test('oficio: avisa de un título tímido, líneas largas y miniaturas, solo donde corresponde', () => {
  const m = { body: 16, title: 32, titleText: 'Pan', lineChars: 120, pictures: 4, largestPicture: 0.2, sameSmallPictures: 4 };
  const desktop = craftReport('computador', m).join('\n');
  assert.match(desktop, /mide 2\.0 veces el texto/);
  assert.match(desktop, /unos 120 caracteres/);
  assert.match(desktop, /4 imágenes van como miniaturas/);
  // En teléfono solo cuenta el largo de línea.
  const phone = craftReport('telefono', m);
  assert.equal(phone.length, 1);
  assert.match(phone[0], /caracteres/);
  // Bien hecha, no avisa.
  assert.deepEqual(craftReport('computador', { ...m, title: 80, lineChars: 70, sameSmallPictures: 0 }), []);
});

test('oficio: los límites se cambian o se apagan en .claude/design-guide.json', () => {
  assert.deepEqual(craftLimits(site({})), CRAFT_DEFAULTS);
  const dir = site({ '.claude/design-guide.json': JSON.stringify({ ...CONFIG, craft: { thumbnails: false, titleRatio: 2 } }) });
  const limits = craftLimits(dir);
  assert.equal(limits.thumbnails, false);
  assert.equal(limits.titleRatio, 2);
  assert.equal(limits.lineChars, 90);
  const m = { body: 16, title: 40, titleText: 'Pan', lineChars: 60, sameSmallPictures: 4 };
  assert.deepEqual(craftReport('computador', m, limits), []);
});

test('oficio: en el navegador mide la página y encuentra las miniaturas', { skip: !browser && 'no hay navegador en este equipo', timeout: 120000 }, async () => {
  const thumbs = Array.from({ length: 4 }, (_, i) => `<img alt="pan ${i}" width="200" height="200" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Crect width='200' height='200' fill='%23a65'/%3E%3C/svg%3E">`).join('');
  const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width"><style>body{font-size:16px} h1{font-size:28px} .grid{display:flex;gap:16px}</style></head>
<body><h1>Panadería</h1><p>Pan de masa madre con cuarenta y ocho horas de fermentación, horneado cada mañana en el cerro.</p><div class="grid">${thumbs}</div></body></html>`;
  const dir = site({ 'index.html': html });
  const result = await checkPage(toUrl(path.join(dir, 'index.html')), { browser, out: path.join(dir, 'shots') });
  assert.equal(result.measures.computador.body, 16);
  assert.equal(result.measures.computador.title, 28);
  const text = result.problems.join('\n');
  assert.match(text, /\[computador\] oficio: el título de portada \("Panadería"\) mide 1\.8 veces/);
  assert.match(text, /\[computador\] oficio: 4 imágenes van como miniaturas/);
});

// ---------- Letras de siempre y titulares ----------

import { checkFontChoice, defaultFonts, fontBase } from '../plugins/design-guide/scripts/style-check.mjs';

test('letras: rechaza las de siempre y las recomendadas a los modelos, salvo que la persona las pida', () => {
  const list = defaultFonts();
  assert.ok(list.includes('Fraunces') && list.includes('Inter'));
  assert.equal(fontBase('Fraunces Variable'), 'fraunces');
  const text = checkFontChoice({ fonts: ['Fraunces Variable', 'Source Sans 3', 'Letra Propia'] }).join('\n');
  assert.match(text, /"Fraunces Variable" es de las que se repiten/);
  assert.match(text, /"Source Sans 3"/);
  assert.doesNotMatch(text, /Letra Propia/);
  assert.deepEqual(checkFontChoice({ fonts: ['Fraunces'], allowFonts: ['Fraunces'] }), []);
});

test('titulares: avisa de la palabra destacada y del titular de dos tiempos, y se puede apagar', () => {
  const m = { body: 16, title: 80, titleText: 'x', lineChars: 0, sameSmallPictures: 0, highlighted: ['Pan de masa madre, sin apuro. (destaca "sin apuro.")'], twoBeat: ['Pan de masa madre, sin apuro.'] };
  const text = craftReport('computador', m).join('\n');
  assert.match(text, /muletilla: título con una palabra destacada/);
  assert.match(text, /muletilla: titular de dos tiempos/);
  assert.deepEqual(craftReport('telefono', m), []);
  assert.deepEqual(craftReport('computador', m, { ...CRAFT_DEFAULTS, highlightedWord: false, twoBeatTitle: false }), []);
});

test('titulares: en el navegador encuentra la palabra destacada y el titular de dos tiempos', { skip: !browser && 'no hay navegador en este equipo', timeout: 120000 }, async () => {
  const page = (h1) => `<!doctype html><html><head><meta name="viewport" content="width=device-width"><style>h1{font-size:72px;color:#222} em{color:#c60}</style></head><body>${h1}<p>Pan horneado cada mañana con harina de la zona y masa madre propia.</p></body></html>`;
  const bad = site({ 'index.html': page('<h1>Pan de masa madre, <em>sin apuro.</em></h1>') });
  const found = (await checkPage(toUrl(path.join(bad, 'index.html')), { browser, out: path.join(bad, 'shots') })).problems.join('\n');
  assert.match(found, /destaca "sin apuro\."/);
  assert.match(found, /titular de dos tiempos \("Pan de masa madre, sin apuro\."\)/);
  // Con un dato ya no es un giro, aunque lleve coma.
  const good = site({ 'index.html': page('<h1>Pan de masa madre fermentado 48 horas, en Cerro Alegre</h1>') });
  assert.deepEqual((await checkPage(toUrl(path.join(good, 'index.html')), { browser, out: path.join(good, 'shots') })).problems, []);
});

test('visual: no se cuelga con una portada que mide un porcentaje de la pantalla', { skip: !browser && 'no hay navegador en este equipo', timeout: 120000 }, async () => {
  // Capturar la página completa de una vez agranda la ventana y esta portada crece sin fin.
  const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width"><style>header{min-height:88svh;background:#234} h1{font-size:72px}</style></head>
<body><header><h1>Panadería</h1></header><section style="height:1500px"><p>Texto de la sección con largo suficiente para medir.</p></section></body></html>`;
  const dir = site({ 'index.html': html });
  const result = await checkPage(toUrl(path.join(dir, 'index.html')), { browser, out: path.join(dir, 'shots') });
  assert.ok(result.ok);
  assert.ok(result.images.length >= 3);
});
