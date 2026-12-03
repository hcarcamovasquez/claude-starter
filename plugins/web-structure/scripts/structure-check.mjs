#!/usr/bin/env node
// Comprueba que el sitio respete su estructura decidida.
//
//   node structure-check.mjs [carpeta-del-proyecto]
//
// Lee .claude/web-structure.json:
//   {
//     "files": ["src"],
//     "ui": "src/ui",
//     "baseElements": ["button", "input", "select", "textarea", "dialog"],
//     "layers": [
//       { "in": "src/ui", "cannotImport": ["src/pages", "src/features", "src/data"] },
//       { "in": "src/pages", "cannotImport": ["src/data"] }
//     ],
//     "allowExternal": []
//   }
//
// Revisa cuatro cosas:
//   1. Letras cargadas desde una dirección externa: deben estar en el proyecto.
//   2. Elementos base (botón, campo...) escritos fuera de la carpeta de
//      componentes de interfaz: ahí se usa el componente, no el elemento.
//   3. Capas: una carpeta que importa de otra que no le corresponde.
//   4. Componentes repetidos: el mismo nombre de archivo en la carpeta de
//      interfaz y en otra parte.

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';

const CODE = /\.(css|scss|sass|less|html?|jsx?|tsx?|vue|svelte|astro|php|erb|twig|liquid|mdx|hbs|njk)$/i;
const MARKUP = /\.(html?|jsx|tsx|vue|svelte|astro|php|erb|twig|liquid|mdx|hbs|njk)$/i;
const SKIP = new Set(['node_modules', '.git', 'dist', 'build', 'out', '.next', '.nuxt', '.svelte-kit', '.astro', 'vendor', 'coverage', '.claude']);

function walk(target, out = []) {
  if (!existsSync(target)) return out;
  if (statSync(target).isFile()) {
    if (CODE.test(target)) out.push(target);
    return out;
  }
  for (const name of readdirSync(target)) {
    if (SKIP.has(name)) continue;
    walk(path.join(target, name), out);
  }
  return out;
}

const inside = (file, dir) => file === dir || file.startsWith(dir + path.sep);
const FONT_FILE = /url\(\s*["']?(https?:)?\/\/[^"')]+\.(woff2?|ttf|otf|eot)/i;
const FONT_SHEET = /(?:href\s*=\s*|@import\s+(?:url\()?\s*)["']?(?:https?:)?\/\/([^"')\s/]+)[^"')\s]*/gi;
const IMPORT = /(?:import\s+(?:[^'"`;]*?\s+from\s+)?|import\s*\(\s*|require\s*\(\s*)["'`]([^"'`]+)["'`]/g;

export function checkStructure(root, config) {
  const problems = [];
  const files = (config.files ?? ['src']).flatMap((f) => walk(path.resolve(root, f)));
  const ui = config.ui ? path.resolve(root, config.ui) : null;
  const base = config.baseElements ?? ['button', 'input', 'select', 'textarea', 'dialog'];
  const allowExternal = config.allowExternal ?? [];
  const layers = (config.layers ?? []).map((l) => ({
    dir: path.resolve(root, l.in),
    banned: (l.cannotImport ?? []).map((b) => ({ name: b, dir: path.resolve(root, b) })),
  }));
  const uiNames = new Map();

  for (const file of files) {
    const rel = path.relative(root, file);
    const isUi = ui && inside(file, ui);
    const stem = path.basename(file).replace(/\.[^.]+$/, '').toLowerCase();
    if (MARKUP.test(file) || /\.(jsx?|tsx?)$/i.test(file)) {
      if (isUi) uiNames.set(stem, rel);
    }
    const lines = readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, i) => {
      if (line.includes('structure-check: ignore')) return;
      const at = `${rel}:${i + 1}`;

      // 1. Letras externas
      if (FONT_FILE.test(line)) problems.push(`${at}: una letra se carga desde una dirección externa. Descárgala al proyecto.`);
      for (const m of line.matchAll(FONT_SHEET)) {
        const host = m[1].toLowerCase();
        if (/(^|\.)fonts?\.|font|typekit/.test(host) && !allowExternal.some((a) => host.endsWith(a))) {
          problems.push(`${at}: se cargan letras desde ${host}. Descárgalas al proyecto.`);
        }
      }

      // 2. Elementos base fuera de la carpeta de interfaz
      if (ui && !isUi && MARKUP.test(file)) {
        for (const tag of base) {
          if (new RegExp(`<${tag}(\\s|>|/)`).test(line)) {
            problems.push(`${at}: <${tag}> escrito a mano. Usa el componente de ${config.ui}, o crea ahí uno que lo amplíe.`);
          }
        }
      }

      // 3. Capas
      const layer = layers.find((l) => inside(file, l.dir));
      if (layer) {
        for (const m of line.matchAll(IMPORT)) {
          const spec = m[1];
          const target = spec.startsWith('.') ? path.resolve(path.dirname(file), spec) : null;
          for (const banned of layer.banned) {
            const hit = target ? inside(target, banned.dir) : spec.includes(path.basename(banned.dir) + '/') && /^[@~$#]/.test(spec);
            if (hit) problems.push(`${at}: esta carpeta no debe importar de ${banned.name} ("${spec}").`);
          }
        }
      }
    });
  }

  // 4. Componentes repetidos
  if (ui) {
    for (const file of files) {
      if (inside(file, ui) || !(MARKUP.test(file) || /\.(jsx?|tsx?)$/i.test(file))) continue;
      const stem = path.basename(file).replace(/\.[^.]+$/, '').toLowerCase();
      if (['index', 'page', 'layout', '+page', '+layout', 'main', 'app'].includes(stem)) continue;
      if (uiNames.has(stem)) {
        problems.push(`${path.relative(root, file)}: ya existe un componente con ese nombre en ${uiNames.get(stem)}. Usa ese o amplíalo.`);
      }
    }
  }
  return { files: files.length, problems };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const root = path.resolve(process.argv[2] ?? process.env.CLAUDE_PROJECT_DIR ?? process.cwd());
  const file = path.join(root, '.claude/web-structure.json');
  if (!existsSync(file)) {
    console.log('Este proyecto no tiene una estructura decidida (.claude/web-structure.json): no hay nada que comprobar.');
    process.exit(0);
  }
  let config;
  try {
    config = JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    console.log('El archivo .claude/web-structure.json está mal escrito y no se puede leer.');
    process.exit(1);
  }
  const { files, problems } = checkStructure(root, config);
  for (const problem of problems) console.log(problem);
  console.log(problems.length === 0 ? `La estructura se respeta en los ${files} archivos revisados.` : `\n${problems.length} problema(s) de estructura.`);
  process.exit(problems.length === 0 ? 0 : 1);
}
