// Lee la configuración del guard de un proyecto: el nivel Proyecto y, encima, el
// nivel Local.

import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { mergeConfig, CONFIG_FILE, LOCAL_CONFIG_FILE, DEFINITION_FILE } from './guard-rules.mjs';

export function hasHarness(projectDir) {
  return existsSync(path.join(projectDir, CONFIG_FILE)) || existsSync(path.join(projectDir, LOCAL_CONFIG_FILE));
}

export function loadConfig(projectDir) {
  const sources = [];
  const unreadable = [];
  for (const name of [CONFIG_FILE, LOCAL_CONFIG_FILE]) {
    const file = path.join(projectDir, name);
    if (!existsSync(file)) continue;
    try {
      sources.push(JSON.parse(readFileSync(file, 'utf8')));
    } catch {
      unreadable.push(`No se pudo leer ${name}; se usan las protecciones por defecto en su lugar.`);
    }
  }
  const result = mergeConfig(...sources);
  result.warnings.push(...unreadable);
  return result;
}

// La carpeta con arnés más cercana hacia arriba desde una ruta; null si no hay.
export function harnessRoot(from) {
  let dir = path.resolve(from);
  for (;;) {
    // El registro de la definición también marca un proyecto: puede existir
    // antes que el resto del arnés.
    if (hasHarness(dir) || existsSync(path.join(dir, DEFINITION_FILE))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

// El registro de la definición de un proyecto. Si no se puede leer cuenta como
// pendiente: ante la duda, se pregunta.
export function readDefinition(projectDir) {
  const file = path.join(projectDir, DEFINITION_FILE);
  if (!existsSync(file)) return null;
  try {
    const data = JSON.parse(readFileSync(file, 'utf8'));
    return { status: data.status === 'approved' ? 'approved' : 'pending', depth: data.depth, date: data.date };
  } catch {
    return { status: 'pending' };
  }
}

// 'pending' | 'approved' | 'none' (hay arnés, sin registro) | 'no-harness'
export function definitionStatus(from) {
  const root = harnessRoot(from);
  if (!root) return { status: 'no-harness', root: null };
  return { status: readDefinition(root)?.status ?? 'none', root };
}
