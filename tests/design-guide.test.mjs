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
