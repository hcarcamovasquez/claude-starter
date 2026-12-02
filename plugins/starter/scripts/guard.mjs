#!/usr/bin/env node
// Guard: se ejecuta antes de cada acción de Claude Code.
// Lee la acción por la entrada estándar, la revisa con las reglas y responde
// si se deja pasar, si se pide confirmación o si se bloquea.

import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { evaluate, addsEverything, isCommit } from './guard-rules.mjs';
import { loadConfig } from './config-file.mjs';
import { pendingFiles, checksState } from './checks-state.mjs';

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

function main() {
  const input = JSON.parse(readFileSync(0, 'utf8'));
  const cwd = input.cwd || process.cwd();
  const projectDir = process.env.CLAUDE_PROJECT_DIR || cwd;
  const { config, warnings } = loadConfig(projectDir);
  for (const warning of warnings) process.stderr.write(`[guard] ${warning}\n`);

  const context = {
    exists: (file) => existsSync(path.isAbsolute(file) ? file : path.join(cwd, file)),
  };
  const command = input.tool_input?.command;
  if (typeof command === 'string') {
    if (addsEverything(command)) context.pendingFiles = pendingFiles(cwd);
    if (config.checks.length > 0 && isCommit(command)) context.checksState = checksState(projectDir);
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
