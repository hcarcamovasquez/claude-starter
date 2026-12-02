#!/usr/bin/env node
// Al iniciar una conversación en un proyecto que usa el arnés, le recuerda al
// asistente cómo se trabaja. Vive en el plugin: no depende de ningún archivo del
// proyecto que se pueda editar o borrar.

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hasHarness } from './config-file.mjs';

try {
  let input = {};
  try {
    input = JSON.parse(readFileSync(0, 'utf8'));
  } catch {
    // Sin entrada: se usa la carpeta actual.
  }
  const projectDir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  // Solo en proyectos que tienen el arnés.
  if (hasHarness(projectDir)) {
    const runChecks = path.join(path.dirname(fileURLToPath(import.meta.url)), 'run-checks.mjs');
    const context = [
      'Este proyecto usa el arnés de trabajo (plugin starter). Estas reglas de trabajo valen siempre:',
      '1. Todo pedido de crear, cambiar, arreglar o mejorar algo en el proyecto sigue el flujo de la skill starter:work: medir el tamaño, planificar, hacer, comprobar y guardar. Cárgala antes de empezar, sin que la persona tenga que pedirlo.',
      '2. Nunca digas que algo está listo sin haberlo comprobado, y di siempre qué no pudiste comprobar.',
      `3. Las comprobaciones del proyecto se corren con: node "${runChecks}"`,
      '4. Las reglas del proyecto y el mecanismo que hace cumplir cada una están en docs/rules.md, si existe.',
      '5. Las instrucciones, reglas, permisos y protecciones del proyecto no se cambian sin que la persona lo confirme.',
      '6. Para ver, agregar o cambiar reglas y protecciones se usa la skill starter:rules. Una regla nueva nunca se escribe como texto en CLAUDE.md.',
      '7. Lo pendiente del proyecto vive en sus incidencias (skill starter:issue). Si la persona pregunta qué falta, responde desde ahí y no de memoria.',
    ].join('\n');
    process.stdout.write(
      JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: context } }),
    );
  }
} catch {
  // Si algo falla, la conversación empieza igual.
}
