// Las guías del catálogo instaladas en este equipo, y cuáles le sirven a un
// proyecto. Una guía dice cuándo aplica en su archivo guide.json:
//   {
//     "label": "Cloudflare",
//     "appliesWhen": ["wrangler.json*", "wrangler.toml"],   nombres de archivo o carpeta
//     "check": "scripts/config-check.mjs"
//   }
// Aplica cuando el proyecto ya tiene alguno de esos nombres: es decir, cuando ya
// usa esa tecnología. Tenerla instalada no basta.

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const STARTER_ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/[\\/]$/, '');
const SKIP = new Set(['node_modules', 'dist', 'build', '.git']);

function readGuide(dir, name) {
  try {
    const guide = JSON.parse(readFileSync(path.join(dir, 'guide.json'), 'utf8'));
    if (!Array.isArray(guide.appliesWhen) || typeof guide.check !== 'string') return null;
    return { name, dir, label: guide.label ?? name, appliesWhen: guide.appliesWhen, check: guide.check };
  } catch {
    return null;
  }
}

// Busca al lado del arnés (copia local) y en la carpeta de plugins instalados,
// que guarda cada uno como nombre/versión.
export function installedGuides(starterRoot = STARTER_ROOT) {
  const found = new Map();
  const list = (dir) => {
    try {
      return readdirSync(dir).filter((n) => statSync(path.join(dir, n)).isDirectory());
    } catch {
      return [];
    }
  };
  const beside = path.join(starterRoot, '..');
  for (const name of list(beside)) {
    const guide = readGuide(path.join(beside, name), name);
    if (guide) found.set(name, guide);
  }
  // Copia local: las guías están al lado y no hay nada más que buscar.
  if (found.size > 0) return [...found.values()];
  const installed = path.join(starterRoot, '..', '..');
  for (const name of list(installed)) {
    if (found.has(name)) continue;
    const versions = list(path.join(installed, name))
      .map((v) => path.join(installed, name, v))
      .filter((dir) => existsSync(path.join(dir, 'guide.json')))
      .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
    const guide = versions.length > 0 ? readGuide(versions[0], name) : null;
    if (guide) found.set(name, guide);
  }
  return [...found.values()];
}

function hasName(root, patterns, depth) {
  const tests = patterns.map((p) => new RegExp(`^${p.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`));
  const walk = (dir, left) => {
    let names;
    try {
      names = readdirSync(dir);
    } catch {
      return false;
    }
    for (const name of names) {
      if (SKIP.has(name)) continue;
      if (tests.some((re) => re.test(name))) return true;
      if (left > 0 && !name.startsWith('.') && statSync(path.join(dir, name)).isDirectory() && walk(path.join(dir, name), left - 1)) return true;
    }
    return false;
  };
  return walk(root, depth);
}

// Las guías instaladas que le sirven a este proyecto y cuya comprobación no
// está registrada. ignored: las que el proyecto decidió no seguir.
export function missingGuideChecks(projectDir, checks, ignored = [], guides = installedGuides()) {
  return guides.filter(
    (g) =>
      !ignored.includes(g.name) &&
      !checks.some((c) => c.command.includes(`{{plugin:${g.name}}}`)) &&
      hasName(projectDir, g.appliesWhen, 3),
  );
}
