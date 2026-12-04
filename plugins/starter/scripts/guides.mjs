// Las guías del catálogo instaladas en este equipo, y cuáles le sirven a un
// proyecto. Una guía dice cuándo aplica en su archivo guide.json:
//   {
//     "label": "Cloudflare",
//     "appliesWhen": ["wrangler.json*", "wrangler.toml"],   nombres de archivo o carpeta
//     "check": "scripts/config-check.mjs",
//     "setup": "setup"                                      skill que la prepara (por omisión, setup)
//   }
// Aplica cuando el proyecto ya tiene alguno de esos nombres: es decir, cuando ya
// usa esa tecnología. Tenerla instalada no basta.

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const STARTER_ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/[\\/]$/, '');
const SKIP = new Set(['node_modules', 'dist', 'build', '.git']);

// La carpeta de la versión en uso de un plugin instalado. Las versiones viejas
// quedan en el equipo, así que no basta con tomar la más reciente por fecha:
// primero el registro de Claude Code, después la misma versión que el arnés.
export function installedPluginDir(name, starterRoot = STARTER_ROOT) {
  const cache = path.join(starterRoot, '..', '..');
  const own = path.join(cache, name);
  const valid = (dir) => typeof dir === 'string' && existsSync(path.join(dir, '.claude-plugin'));
  try {
    const registry = JSON.parse(readFileSync(path.join(cache, '..', '..', 'installed_plugins.json'), 'utf8'));
    const entries = Object.entries(registry.plugins ?? registry)
      .filter(([key]) => key.split('@')[0] === name)
      .flatMap(([, value]) => (Array.isArray(value) ? value : [value]));
    const inCache = entries.map((e) => e?.installPath).filter((dir) => valid(dir) && path.resolve(dir).startsWith(path.resolve(own)));
    if (inCache.length > 0) return path.resolve(inCache[0]);
  } catch {
    // Sin registro legible: se sigue con lo que hay en disco.
  }
  const same = path.join(own, path.basename(starterRoot));
  if (valid(same)) return same;
  try {
    const versions = readdirSync(own)
      .map((dir) => path.join(own, dir))
      .filter(valid)
      .sort((x, y) => statSync(y).mtimeMs - statSync(x).mtimeMs);
    if (versions.length > 0) return path.resolve(versions[0]);
  } catch {
    // No está instalado.
  }
  return null;
}

function readGuide(dir, name) {
  try {
    const guide = JSON.parse(readFileSync(path.join(dir, 'guide.json'), 'utf8'));
    if (!Array.isArray(guide.appliesWhen) || typeof guide.check !== 'string') return null;
    return { name, dir, label: guide.label ?? name, appliesWhen: guide.appliesWhen, check: guide.check, setup: typeof guide.setup === 'string' ? guide.setup : 'setup' };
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
    const dir = installedPluginDir(name, starterRoot);
    const guide = dir ? readGuide(dir, name) : null;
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
