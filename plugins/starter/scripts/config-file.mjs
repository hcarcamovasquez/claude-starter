// Lee la configuración del guard de un proyecto: el nivel Proyecto y, encima, el
// nivel Local.

import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { mergeConfig, CONFIG_FILE, LOCAL_CONFIG_FILE } from './guard-rules.mjs';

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
