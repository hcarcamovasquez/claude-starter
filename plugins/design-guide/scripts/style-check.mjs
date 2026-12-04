#!/usr/bin/env node
// Comprueba que el sitio respete el estilo decidido.
//
//   node style-check.mjs [carpeta-del-proyecto]
//
// Lee .claude/design-guide.json:
//   {
//     "colors": { "background": "#fdfaf5", "text": "#1f1b16", "accent": "#b5451b" },
//     "fonts": ["Nombre de la letra de títulos", "Nombre de la letra de textos"],
//     "pairs": [{ "text": "text", "background": "background" }, { "text": "accent", "background": "background", "large": true }],
//     "files": ["src"],
//     "tokens": ["src/styles/tokens.css"],
//     "allow": ["#000", "transparent"]
//   }
//
// Revisa tres cosas:
//   1. Contraste de cada pareja de "pairs", según la fórmula de las pautas de
//      accesibilidad web (WCAG 2.2): 4.5 a 1 en texto normal, 3 a 1 en texto grande.
//   2. Colores escritos a mano en los archivos de "files" que no son de la paleta.
//      Los archivos de "tokens" son donde la paleta se define: ahí no se revisa.
//   3. Letras usadas que no están en "fonts".
//   4. Letras elegidas que son las de siempre en los sitios generados
//      (shared/default-fonts.json), salvo que estén en "allowFonts" porque la
//      persona las pidió.

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';

const TEXT_FILES = /\.(css|scss|sass|less|styl|html?|jsx?|tsx?|vue|svelte|astro|php|erb|twig|liquid|mdx?|hbs|njk)$/i;
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'out', '.next', '.nuxt', '.svelte-kit', 'vendor', 'coverage', '.claude']);
const GENERIC_FONTS = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif', 'ui-monospace', 'ui-rounded', 'emoji', 'math', 'fangsong', 'inherit', 'initial', 'unset', 'revert']);

// ---------- Color ----------

export function parseColor(input) {
  const value = String(input).trim().toLowerCase();
  let m = value.match(/^#([0-9a-f]{3,8})$/);
  if (m) {
    let hex = m[1];
    if (hex.length === 3 || hex.length === 4) hex = [...hex].map((c) => c + c).join('');
    if (hex.length !== 6 && hex.length !== 8) return null;
    return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  }
  m = value.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/);
  if (m) return [m[1], m[2], m[3]].map((n) => Math.round(Number(n)));
  m = value.match(/^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%/);
  if (m) {
    const h = (Number(m[1]) % 360) / 360;
    const s = Number(m[2]) / 100;
    const l = Number(m[3]) / 100;
    if (s === 0) return [l, l, l].map((v) => Math.round(v * 255));
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const hue = (t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    return [hue(h + 1 / 3), hue(h), hue(h - 1 / 3)].map((v) => Math.round(v * 255));
  }
  return null;
}

const key = (rgb) => rgb.join(',');

// ---------- Letras de siempre ----------

const DEFAULT_FONTS_FILE = new URL('../shared/default-fonts.json', import.meta.url);

// El nombre base de una letra: sin "Variable" ni estilos, en minúsculas.
export function fontBase(name) {
  return String(name).toLowerCase().replace(/\s+(variable|vf)$/i, '').trim();
}

export function defaultFonts(file = DEFAULT_FONTS_FILE) {
  const data = JSON.parse(readFileSync(file, 'utf8'));
  return [...data.overused.fonts, ...data.recommendedToModels.fonts];
}

export function checkFontChoice(config, list = defaultFonts()) {
  const allowed = new Set((config.allowFonts ?? []).map(fontBase));
  const known = list.map(fontBase);
  const problems = [];
  for (const font of config.fonts ?? []) {
    const base = fontBase(font);
    if (allowed.has(base)) continue;
    if (known.includes(base)) {
      problems.push(`La letra "${font}" es de las que se repiten en los sitios generados (ver shared/default-fonts.json). Elige otra por el tema del proyecto, o anótala en "allowFonts" solo si la persona la pidió.`);
    }
  }
  return problems;
}

export function luminance([r, g, b]) {
  const channel = (v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

// ---------- Archivos ----------

function walk(target, out = []) {
  if (!existsSync(target)) return out;
  if (statSync(target).isFile()) {
    if (TEXT_FILES.test(target)) out.push(target);
    return out;
  }
  for (const name of readdirSync(target)) {
    if (SKIP_DIRS.has(name)) continue;
    walk(path.join(target, name), out);
  }
  return out;
}

const COLOR = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)/g;
const FONT = /font-family\s*:\s*([^;}{\n]+)|fontFamily\s*:\s*(["'`])([^"'`]+)\2/g;

export function checkStyle(root, config) {
  const problems = [];
  const palette = new Map();
  for (const [name, value] of Object.entries(config.colors ?? {})) {
    const rgb = parseColor(value);
    if (!rgb) problems.push(`La paleta tiene un color que no se entiende: ${name} = ${value}`);
    else palette.set(name, rgb);
  }

  // 4. Letras de siempre (se revisan primero: es una decisión del estilo)
  problems.push(...checkFontChoice(config));

  // 1. Contraste
  for (const pair of config.pairs ?? []) {
    const text = palette.get(pair.text);
    const background = palette.get(pair.background);
    if (!text || !background) {
      problems.push(`La pareja ${pair.text} sobre ${pair.background} nombra un color que no está en la paleta.`);
      continue;
    }
    const ratio = contrast(text, background);
    const needed = pair.large ? 3 : 4.5;
    if (ratio < needed) {
      problems.push(
        `Poco contraste: ${pair.text} sobre ${pair.background} da ${ratio.toFixed(2)} a 1 y se necesita ${needed} a 1${pair.large ? ' (texto grande)' : ''}.`,
      );
    }
  }

  // 2 y 3. Colores y letras sueltos
  const allowed = new Set([...palette.values()].map(key));
  for (const value of config.allow ?? []) {
    const rgb = parseColor(value);
    if (rgb) allowed.add(key(rgb));
  }
  const fonts = new Set((config.fonts ?? []).map((f) => f.toLowerCase()));
  const tokens = new Set((config.tokens ?? []).map((f) => path.resolve(root, f)));
  const files = (config.files ?? ['src']).flatMap((f) => walk(path.resolve(root, f)));
  for (const file of files) {
    if (tokens.has(file)) continue;
    const rel = path.relative(root, file);
    const lines = readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, index) => {
      if (line.includes('style-check: ignore')) return;
      for (const match of line.match(COLOR) ?? []) {
        // Un # seguido de letras puede ser un ancla o un identificador, no un color.
        if (match.startsWith('#') && ![3, 4, 6, 8].includes(match.length - 1)) continue;
        const rgb = parseColor(match);
        if (!rgb) continue;
        if (!allowed.has(key(rgb))) problems.push(`${rel}:${index + 1}: el color ${match} no es de la paleta.`);
      }
      if (fonts.size === 0) return;
      for (const found of line.matchAll(FONT)) {
        const list = (found[1] ?? found[3] ?? '').split(',');
        for (const raw of list) {
          const name = raw.trim().replace(/^["'`]|["'`]$/g, '').replace(/\s*!important$/, '');
          if (!name || name.startsWith('var(') || name.startsWith('$') || name.startsWith('--') || name.includes('{')) continue;
          if (GENERIC_FONTS.has(name.toLowerCase()) || name.startsWith('-apple-') || name === 'BlinkMacSystemFont') continue;
          if (!fonts.has(name.toLowerCase())) problems.push(`${rel}:${index + 1}: la letra "${name}" no es de las elegidas.`);
        }
      }
    });
  }
  return { files: files.length, problems };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const root = path.resolve(process.argv[2] ?? process.env.CLAUDE_PROJECT_DIR ?? process.cwd());
  const file = path.join(root, '.claude/design-guide.json');
  if (!existsSync(file)) {
    // Un estilo escrito para las personas sin su archivo para el programa es una
    // protección que no corre: se avisa como error, no como "todo bien".
    if (existsSync(path.join(root, 'docs/design/style.md'))) {
      console.log('El estilo está escrito en docs/design/style.md, pero falta .claude/design-guide.json: sin ese archivo no se puede comprobar nada. Créalo como indica la guía (shared/style-file.md).');
      process.exit(1);
    }
    console.log('Este proyecto no tiene un estilo decidido (.claude/design-guide.json): no hay nada que comprobar.');
    process.exit(0);
  }
  let config;
  try {
    config = JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    console.log('El archivo .claude/design-guide.json está mal escrito y no se puede leer.');
    process.exit(1);
  }
  const { files, problems } = checkStyle(root, config);
  for (const problem of problems) console.log(problem);
  console.log(problems.length === 0 ? `El estilo se respeta en los ${files} archivos revisados.` : `\n${problems.length} problema(s) de estilo.`);
  process.exit(problems.length === 0 ? 0 : 1);
}
