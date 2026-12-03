#!/usr/bin/env node
// Guard: se ejecuta antes de cada acción de Claude Code.
// Lee la acción por la entrada estándar, la revisa con las reglas y responde
// si se deja pasar, si se pide confirmación o si se bloquea.

import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { evaluate, addsEverything, isCommit, closingRef, createsProject } from './guard-rules.mjs';
import { loadConfig, definitionStatus } from './config-file.mjs';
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

// La rama en la que está la carpeta de trabajo; vacío si no se puede saber.
function currentBranch(cwd) {
  try {
    return execFileSync('git', ['symbolic-ref', '--short', 'HEAD'], {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 3000,
    }).trim();
  } catch {
    return '';
  }
}

// Ramas de agentes (las que crea Claude Code para sus copias de trabajo) con
// puntos de guardado que no están en la rama que se cierra. Solo mira si la
// carpeta es un repositorio; si algo falla, no encuentra nada.
function pendingAgentBranches(cwd, ref) {
  const git = (...args) =>
    execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 3000 });
  try {
    const branches = git('worktree', 'list', '--porcelain')
      .split('\n')
      .filter((line) => line.startsWith('branch refs/heads/worktree-'))
      .map((line) => line.slice('branch refs/heads/'.length));
    return branches.filter((branch) => {
      try {
        return Number(git('rev-list', '--count', `${ref}..${branch}`).trim()) > 0;
      } catch {
        return false;
      }
    });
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

  // Un archivo "recién nacido" todavía no está en ningún punto de guardado. Si la
  // carpeta no tiene control de versiones, solo cuenta el que aún no existe.
  const newborn = (file) => {
    const full = path.isAbsolute(file) ? file : path.join(cwd, file);
    let dir = path.dirname(full);
    while (!existsSync(dir) && path.dirname(dir) !== dir) dir = path.dirname(dir);
    const git = (...args) =>
      execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 3000 }).trim();
    let top;
    try {
      top = git('rev-parse', '--show-toplevel');
    } catch {
      return !existsSync(full);
    }
    try {
      git('cat-file', '-e', `HEAD:${path.relative(top, full).split(path.sep).join('/')}`);
      return false;
    } catch {
      return true;
    }
  };

  const context = {
    newborn,
    exists: (file) => existsSync(path.isAbsolute(file) ? file : path.join(cwd, file)),
    // El estado de la definición del proyecto al que pertenece un archivo.
    definitionFor: (file) => {
      const full = path.isAbsolute(file) ? file : path.join(cwd, file);
      const { status, root } = definitionStatus(path.dirname(full));
      return { status, relative: root ? path.relative(root, full) : file };
    },
  };
  const command = input.tool_input?.command;
  if (typeof command === 'string') {
    if (addsEverything(command)) context.pendingFiles = pendingFiles(cwd);
    if (config.checks.length > 0 && isCommit(command)) context.checksState = checksState(projectDir);
    if (config.protectedBranches.length > 0 && isCommit(command)) context.currentBranch = currentBranch(cwd);
    if (createsProject(command, config)) context.definitionHere = definitionStatus(cwd).status;
    const closing = closingRef(command);
    if (closing) context.pendingAgentBranches = pendingAgentBranches(cwd, closing);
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
