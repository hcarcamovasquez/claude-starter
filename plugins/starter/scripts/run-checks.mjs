#!/usr/bin/env node
// Corre todas las comprobaciones del proyecto, una tras otra, y muestra un resumen.
// Las comprobaciones se definen en .claude/starter-guard.json (y en su versión
// .local.json), en "checks":
//   [{ "name": "Pruebas", "command": "el comando que las corre" }]
// Uso: node run-checks.mjs [carpeta del proyecto]

import { fileURLToPath } from 'node:url';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { loadConfig } from './config-file.mjs';
import { writeStamp } from './checks-state.mjs';
import { missingGuideChecks } from './guides.mjs';

const STARTER_ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/[\\/]$/, '');

// La carpeta de otro plugin del mismo catálogo, para {{plugin:nombre}}. Puede
// estar al lado del arnés (copia local) o en la carpeta de plugins instalados,
// que guarda cada uno como nombre/versión. Si no está, devuelve una ruta que no
// existe y la comprobación falla diciendo cuál plugin falta.
function pluginRoot(name) {
  const beside = path.join(STARTER_ROOT, '..', name);
  if (existsSync(path.join(beside, '.claude-plugin'))) return path.resolve(beside);
  const installed = path.join(STARTER_ROOT, '..', '..', name);
  try {
    const versions = readdirSync(installed)
      .map((dir) => path.join(installed, dir))
      .filter((dir) => existsSync(path.join(dir, '.claude-plugin')))
      .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
    if (versions.length > 0) return path.resolve(versions[0]);
  } catch {
    // No está instalado.
  }
  return path.join(STARTER_ROOT, '..', `plugin-no-instalado-${name}`);
}

const projectDir = path.resolve(process.argv[2] || process.env.CLAUDE_PROJECT_DIR || process.cwd());
const { config, warnings } = loadConfig(projectDir);
for (const warning of warnings) console.error(`Aviso: ${warning}`);

// Guías instaladas que le sirven al proyecto y no tienen su comprobación aquí.
function guideNotes() {
  try {
    for (const guide of missingGuideChecks(projectDir, config.checks, config.ignoredGuides)) {
      console.log(`Aviso: este proyecto usa ${guide.label} y la guía ${guide.name} está instalada, pero su comprobación no está registrada. Se agrega con: node "{{plugin:${guide.name}}}/${guide.check}". Si el proyecto no va a seguir esa guía, anótala en ignoredGuides.`);
    }
  } catch {
    // Un problema al buscar guías no detiene las comprobaciones.
  }
}

if (config.checks.length === 0) {
  guideNotes();
  console.log('Este proyecto no tiene comprobaciones configuradas.');
  process.exit(0);
}

const failed = [];
for (const check of config.checks) {
  const started = Date.now();
  // {{starter}} es la carpeta del arnés en este equipo: así una comprobación que
  // usa un programa del arnés no guarda una ruta que solo existe aquí.
  const command = check.command
    .replaceAll('{{starter}}', STARTER_ROOT)
    .replace(/\{\{plugin:([\w-]+)\}\}/g, (_, name) => pluginRoot(name));
  const result = spawnSync(command, { cwd: projectDir, shell: true, encoding: 'utf8' });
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
guideNotes();
console.log('');
console.log(
  failed.length === 0
    ? `Todas las comprobaciones pasan (${config.checks.length}).`
    : `Fallan ${failed.length} de ${config.checks.length}: ${failed.join(', ')}.`,
);
process.exit(failed.length === 0 ? 0 : 1);
