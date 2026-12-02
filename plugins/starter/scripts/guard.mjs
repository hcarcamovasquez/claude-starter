#!/usr/bin/env node
// Guard: se ejecuta antes de cada acción de Claude Code.
// Lee la acción por la entrada estándar, la revisa con las reglas y responde
// si se deja pasar, si se pide confirmación o si se bloquea.

import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { evaluate, mergeConfig, addsEverything, CONFIG_FILE } from './guard-rules.mjs';

function respond(decision, reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: decision,
        permissionDecisionReason: reason,
      },
    }),
  );
}

function loadConfig(projectDir) {
  const file = path.join(projectDir, CONFIG_FILE);
  if (!existsSync(file)) return mergeConfig(undefined);
  try {
    return mergeConfig(JSON.parse(readFileSync(file, 'utf8')));
  } catch {
    const result = mergeConfig(undefined);
    result.warnings.push(`No se pudo leer ${CONFIG_FILE}; se usan las protecciones por defecto.`);
    return result;
  }
}

// Archivos nuevos o modificados que git aún no ha guardado.
function pendingFiles(cwd) {
  try {
    const out = execFileSync('git', ['status', '--porcelain', '-uall'], {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 5000,
    });
    return out
      .split('\n')
      .filter(Boolean)
      .map((line) => line.slice(3).split(' -> ').pop().replace(/^"|"$/g, ''));
  } catch {
    return [];
  }
}

function main() {
  const input = JSON.parse(readFileSync(0, 'utf8'));
  const cwd = input.cwd || process.cwd();
  const projectDir = process.env.CLAUDE_PROJECT_DIR || cwd;
  const { config, warnings } = loadConfig(projectDir);
  for (const warning of warnings) process.stderr.write(`[guard] ${warning}\n`);

  const context = {};
  const command = input.tool_input?.command;
  if (typeof command === 'string' && addsEverything(command)) {
    context.pendingFiles = pendingFiles(cwd);
  }

  const result = evaluate(input, config, context);
  // Si no hay nada que objetar no se responde nada: Claude Code sigue con sus
  // permisos normales. El guard nunca aprueba por su cuenta.
  if (result.decision !== 'allow') respond(result.decision, result.reason);
}

try {
  main();
} catch (error) {
  // Si el guard falla, no bloquea el trabajo ni lo deja pasar en silencio:
  // pide confirmación a la persona.
  respond('ask', `El guard no pudo revisar esta acción (${error.message}). Revisa tú antes de confirmar.`);
}
