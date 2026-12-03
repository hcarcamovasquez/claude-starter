#!/usr/bin/env node
// Corre con cada mensaje de la persona y al terminar cada turno del asistente.
//   prompt: si el mensaje trae la palabra «implementa», da el permiso para
//           programar en esta sesión.
//   stop:   si el permiso ya se usó y lo construido quedó guardado, lo retira:
//           el siguiente trabajo necesita la palabra otra vez.

import { readFileSync } from 'node:fs';
import { harnessRoot, loadConfig } from './config-file.mjs';
import { pendingFiles } from './checks-state.mjs';
import { isBuildPath } from './guard-rules.mjs';
import { saysImplement, readGrant, writeGrant, clearGrant } from './implement-state.mjs';

function main() {
  let input = {};
  try {
    input = JSON.parse(readFileSync(0, 'utf8'));
  } catch {
    return;
  }
  const cwd = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  const root = harnessRoot(cwd);
  if (!root || !input.session_id) return;
  if (loadConfig(root).config.rules.implement === 'allow') return;

  if (process.argv[2] === 'prompt') {
    if (!saysImplement(input.prompt)) return;
    writeGrant(input.session_id, { time: Date.now(), used: false });
    process.stdout.write(
      JSON.stringify({
        hookSpecificOutput: {
          hookEventName: 'UserPromptSubmit',
          additionalContext:
            'La persona escribió «implementa»: tienes permiso para programar lo acordado en este trabajo, y solo eso. Sigue el flujo de starter:work: haz el trabajo, compruébalo, pide la segunda mirada si corresponde, guarda y cierra con el informe. El permiso se acaba al terminar; para sumar o cambiar algo después, la persona escribe «implementa» otra vez.',
        },
      }),
    );
    return;
  }

  if (process.argv[2] === 'stop') {
    const grant = readGrant(input.session_id);
    if (!grant?.used) return;
    const unsaved = pendingFiles(root).filter((p) => isBuildPath(p));
    if (unsaved.length === 0) clearGrant(input.session_id);
  }
}

try {
  main();
} catch {
  // Un fallo aquí no detiene la conversación.
}
