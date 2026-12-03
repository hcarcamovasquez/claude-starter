#!/usr/bin/env node
// Después de un comando: si escribió archivos del proyecto con un programa
// metido dentro del comando (un bloque largo con <<), se le recuerda a Claude
// usar las herramientas de escribir y editar. Con ellas la persona ve cada
// cambio limpio, archivo por archivo, y ninguna pregunta queda escondida al
// final de un bloque de código. No bloquea nada: el comando ya corrió.

import { readFileSync } from 'node:fs';
import { harnessRoot } from './config-file.mjs';

export const NUDGE =
  'Aviso del arnés: ese comando escribió o cambió archivos con un bloque de programa dentro del comando. La persona no puede leer esos cambios y, si aparece una ventana de confirmación, queda escondida bajo el bloque. Desde ahora crea y cambia archivos con las herramientas de escribir y de editar archivos, una llamada por archivo, y deja los comandos para ejecutar cosas (pruebas, comprobaciones, instalar), uno por acción.';

// ¿El comando trae un bloque largo que escribe archivos?
export function writesWithBlock(command) {
  if (typeof command !== 'string' || !/<<-?\s*['"]?\w+['"]?/.test(command)) return false;
  if (command.split('\n').length < 6) return false;
  // Un bloque que escribe: redirige a un archivo o abre uno para escribir.
  return /(^|[^<>&\d])>{1,2}\s*[\w./"'$~-]/m.test(command) || /open\([^)]*,\s*['"][wa]/.test(command) || /writeFile/.test(command);
}

function main() {
  let input = {};
  try {
    input = JSON.parse(readFileSync(0, 'utf8'));
  } catch {
    return;
  }
  const cwd = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  if (!harnessRoot(cwd)) return;
  if (!writesWithBlock(input.tool_input?.command)) return;
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: NUDGE } }));
}

if (import.meta.url === `file://${process.argv[1]}`) main();
