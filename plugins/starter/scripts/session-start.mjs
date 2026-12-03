#!/usr/bin/env node
// Al iniciar una conversación en un proyecto que usa el arnés, le recuerda al
// asistente cómo se trabaja. Vive en el plugin: no depende de ningún archivo del
// proyecto que se pueda editar o borrar.

import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hasHarness } from './config-file.mjs';

// Vale en cualquier carpeta, tenga o no el arnés.
const SIMPLE =
  'Con el plugin starter instalado: la persona puede no tener conocimientos técnicos. No le pidas elegir entre skills, comandos o herramientas, ni se los nombres, salvo que pregunte por ellos: elige tú la que corresponde y úsala. Cuando algo falla o falta, no la dejes pensando qué hacer: resuélvelo con lo que tengas disponible y, si necesitas algo de ella, pídele un solo paso concreto, con las instrucciones exactas. Las preguntas se reservan para decisiones que de verdad son suyas.';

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
    const lines = [
      'Este proyecto usa el arnés de trabajo (plugin starter). Estas reglas de trabajo valen siempre:',
      '1. Todo pedido de crear, cambiar, arreglar o mejorar algo en el proyecto sigue el flujo de la skill starter:work: medir el tamaño, planificar, hacer, comprobar y guardar. Cárgala antes de empezar, sin que la persona tenga que pedirlo.',
      '2. Nunca digas que algo está listo sin haberlo comprobado, y di siempre qué no pudiste comprobar.',
      `3. Las comprobaciones del proyecto se corren con: node "${runChecks}"`,
      '4. Las reglas del proyecto y el mecanismo que hace cumplir cada una están en docs/rules.md, si existe.',
      '5. Las instrucciones, reglas, permisos y protecciones del proyecto no se cambian sin que la persona lo confirme.',
      '6. Para ver, agregar o cambiar reglas y protecciones se usa la skill starter:rules. Una regla nueva nunca se escribe como texto en CLAUDE.md.',
      '7. Lo pendiente del proyecto vive en sus incidencias (skill starter:issue). Si la persona pregunta qué falta, responde desde ahí y no de memoria.',
      '8. Una contraseña, clave o token nunca se escribe en el código, en la documentación ni en la conversación, y su valor nunca lo eliges tú: se maneja con la skill starter:secrets, y la persona decide. Carga esa skill antes de responder cualquier pregunta o pedido sobre una contraseña o clave, y no propongas una solución sin saber antes qué tan importante es el valor. Un secreto importante (claves de servicios, acceso a datos, dinero o cuentas) nunca va, ni transformado, en algo que corra en el navegador o en el equipo de quien usa el producto.',
      '9. Cuando la persona debe elegir entre caminos con consecuencias distintas (tecnologías, servicios, formas de guardar algo, bajar una protección), cada opción lleva su riesgo real, no solo su ventaja, y no recomiendas una sin haber mostrado el riesgo de todas. En preguntas simples de confirmar o corregir no agregues riesgos: si una opción no tiene un riesgo real, no inventes uno.',
      '10. Responde siempre en el idioma en que la persona escribe, también después de usar herramientas o subagentes.',
    ];
    lines.push(
      '11. Si la persona dice que algo no funciona, que está perdida o pide ayuda, usa la skill help: primero diagnostica sin cambiar nada, explica en simple y ofrece soluciones con su riesgo. No arregles a ciegas. 12. Todo documento que crees o cambies en docs/ es una nota con un bloque de propiedades al principio (type, created, tags, aliases y las propias de su tipo) y enlaces a las notas relacionadas: sigue shared/notes-format.md del arnés y parte de sus plantillas. Si la persona pide actualizar, convertir u ordenar las notas, usa la skill notes. 13. Todo código sigue los principios de shared/code-principles.md del arnés (SOLID): primero se decide la estructura y después se escribe; busca antes de crear; una variante se construye sobre la pieza base, no se copia; lo que se muestra, lo que decide y lo que trae datos van separados. 14. Tener instalada una guía no es una recomendación. La guía de una tecnología o herramienta se usa solo cuando el proyecto ya la usa o la persona la eligió; no la propongas ni la menciones como razón para elegir. Al comparar opciones, las que tienen guía instalada compiten igual que las demás, y tampoco propongas una opción solo porque es la que más conoces.',
    );
    if (existsSync(path.join(projectDir, '.claude/starter-secrets.json'))) {
      const withSecrets = path.join(path.dirname(fileURLToPath(import.meta.url)), 'with-secrets.mjs');
      lines.push(
        `15. Este proyecto tiene secretos registrados. Un comando que los necesite se ejecuta así: node "${withSecrets}" -- comando. Los nombres se ven con --list. Nunca leas ni escribas el archivo de secretos.`,
      );
    }
    if (existsSync(path.join(projectDir, '.claude/git-guide.json'))) {
      lines.push(
        '16. Este proyecto trabaja con una rama por cambio (.claude/git-guide.json). Ningún cambio se guarda directo en la rama principal ni en la de integración: primero se crea la rama del cambio, con nombre en inglés. Unir una rama a su destino se confirma siempre con la persona.',
      );
    }
    lines.push(SIMPLE);
    const context = lines.join('\n');
    process.stdout.write(
      JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: context } }),
    );
  } else {
    // Sin arnés todavía (una carpeta vacía, una idea nueva): solo cómo hablarle a
    // la persona, que es justo cuando llega alguien sin experiencia.
    process.stdout.write(
      JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: SIMPLE } }),
    );
  }
} catch {
  // Si algo falla, la conversación empieza igual.
}
