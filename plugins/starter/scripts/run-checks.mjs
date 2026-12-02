#!/usr/bin/env node
// Corre todas las comprobaciones del proyecto, una tras otra, y muestra un resumen.
// Las comprobaciones se definen en .claude/starter-guard.json (y en su versión
// .local.json), en "checks":
//   [{ "name": "Pruebas", "command": "el comando que las corre" }]
// Uso: node run-checks.mjs [carpeta del proyecto]

import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { loadConfig } from './config-file.mjs';
import { writeStamp } from './checks-state.mjs';

const projectDir = path.resolve(process.argv[2] || process.env.CLAUDE_PROJECT_DIR || process.cwd());
const { config, warnings } = loadConfig(projectDir);
for (const warning of warnings) console.error(`Aviso: ${warning}`);

if (config.checks.length === 0) {
  console.log('Este proyecto no tiene comprobaciones configuradas.');
  process.exit(0);
}

const failed = [];
for (const check of config.checks) {
  const started = Date.now();
  const result = spawnSync(check.command, { cwd: projectDir, shell: true, encoding: 'utf8' });
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  if (result.status === 0) {
    console.log(`PASA   ${check.name} (${seconds} s)`);
  } else {
    failed.push(check.name);
    console.log(`FALLA  ${check.name} (${seconds} s)`);
    const output = `${result.stdout ?? ''}${result.stderr ?? ''}`.trim().split('\n').slice(-20).join('\n');
    if (output) console.log(output.replace(/^/gm, '       '));
  }
}

writeStamp(projectDir, failed);
console.log('');
console.log(
  failed.length === 0
    ? `Todas las comprobaciones pasan (${config.checks.length}).`
    : `Fallan ${failed.length} de ${config.checks.length}: ${failed.join(', ')}.`,
);
process.exit(failed.length === 0 ? 0 : 1);
