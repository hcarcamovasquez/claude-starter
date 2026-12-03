#!/usr/bin/env node
// Comprueba que en la raíz del proyecto solo esté lo que la estructura aprobada
// permite. La lista está en "rootEntries" de .claude/starter-guard.json.
//
//   node structure-check.mjs [carpeta-del-proyecto]
//
// Las reglas están en shared/project-structure.md.

import { readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { loadConfig } from './config-file.mjs';

// Lo que hay en la raíz, sin lo que el control de versiones ignora. Sin control
// de versiones, todo lo que hay en la carpeta.
export function rootEntries(root) {
  try {
    const out = execFileSync('git', ['-C', root, 'ls-files', '--cached', '--others', '--exclude-standard', '-z'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 64 * 1024 * 1024,
    });
    const top = execFileSync('git', ['-C', root, 'rev-parse', '--show-prefix'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    if (top === '') return [...new Set(out.split('\0').filter(Boolean).map((p) => p.split('/')[0]))].sort();
  } catch {
    // Sin control de versiones.
  }
  return readdirSync(root).filter((name) => name !== '.git').sort();
}

// allowed: nombres exactos, o con * para una parte del nombre ("tsconfig*.json").
export function checkStructure(entries, allowed) {
  if (allowed.length === 0) return [];
  const patterns = allowed.map((a) => new RegExp(`^${a.replace(/\/+$/, '').replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`));
  return entries.filter((name) => !patterns.some((re) => re.test(name)));
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const root = path.resolve(process.argv[2] || process.env.CLAUDE_PROJECT_DIR || process.cwd());
  const { config } = loadConfig(root);
  if (config.rootEntries.length === 0) {
    console.log('Este proyecto no declaró su estructura (rootEntries): no hay nada que revisar.');
    process.exit(0);
  }
  const extra = checkStructure(rootEntries(root), config.rootEntries);
  if (extra.length === 0) {
    console.log('La raíz del proyecto respeta la estructura aprobada.');
    process.exit(0);
  }
  console.log(`En la raíz hay ${extra.length} elemento(s) fuera de la estructura aprobada:`);
  for (const name of extra) console.log(`  - ${name}`);
  console.log('Muévelos dentro de la pieza a la que pertenecen. Si de verdad son de todo el proyecto, la persona debe aprobar agregarlos a rootEntries.');
  process.exit(1);
}
