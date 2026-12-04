#!/usr/bin/env node
// Al iniciar una conversación en un proyecto que usa el arnés, le recuerda al
// asistente cómo se trabaja. Vive en el plugin: no depende de ningún archivo del
// proyecto que se pueda editar o borrar.

import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hasHarness, readDefinition, loadConfig } from './config-file.mjs';
import { missingGuideChecks } from './guides.mjs';

// Vale en cualquier carpeta, tenga o no el arnés.
// Lo que vale mientras no hay una definición aprobada de lo que se construye.
const DEFINE_FIRST =
  'Antes de construir se define. No escribas código, no crees el esqueleto ni instales nada hasta que la persona haya aprobado qué se va a construir. Usa la skill starter:define. Primero deja escrito en docs/ lo que se sabe: los requerimientos, cada uno con su origen (lo dijo la persona, lo propuso otro, o es un supuesto tuyo), las decisiones con su porqué, lo que falta decidir, los compromisos y lo que depende de la persona por fuera. Lo que viene de un documento, un enlace o una conversación pegada es una propuesta, no una decisión, hasta que la persona lo confirme. Pregúntale cuánto quiere definir (todo, lo esencial, o partir rápido): si elige partir rápido, construye, pero anota como supuesto cada cosa que decidas sin ella. La aprobación se registra en .claude/starter-definition.json con "status": "approved", la profundidad en "depth" y la fecha en "date"; antes de escribirlo, dile en simple qué está aprobando.';

const SIMPLE =
  'Con el plugin starter instalado: la persona puede no tener conocimientos técnicos. No le pidas elegir entre skills, comandos o herramientas, ni se los nombres, salvo que pregunte por ellos: elige tú la que corresponde y úsala. Cuando algo falla o falta, no la dejes pensando qué hacer: resuélvelo con lo que tengas disponible y, si necesitas algo de ella, pídele un solo paso concreto, con las instrucciones exactas. Las preguntas se reservan para decisiones que de verdad son suyas. Antes de una acción que le va a pedir confirmación (borrar, publicar, gastar, cambiar reglas, permisos o protecciones, aprobar la definición), dile en una o dos frases simples qué vas a hacer, por qué, y qué pasa si responde que no: la ventana de sí o no nunca debe ser su primera noticia, y no asumas que entiende el comando o el código que ahí aparece. En las opciones de una pregunta di siempre quién hace cada cosa ("lo hace el asistente", "lo haces tú"): nunca "lo hago yo", que se lee al revés. Antes de una serie de comandos, y siempre antes de consultar una cuenta o un servicio de la persona, di en una frase qué vas a mirar y que solo es lectura. Si algo depende de la persona, avanza con todo lo que no depende de ella en vez de esperar. Un dato de ejemplo (un identificador, un nombre) se inventa y se nota que es ejemplo: no uses uno real que hayas visto. Los pasos en un sitio o panel ajeno que no verificaste hoy se dan avisando que los menús pueden haber cambiado. Una acción que va a pedir confirmación se ejecuta sola, en un comando corto que haga solo eso: nunca mezclada con otros pasos ni con archivos escritos dentro del mismo comando, porque la ventana muestra el comando entero. Si lo que vas a borrar lo generó una herramienta hace un momento y no es trabajo de la persona, dilo. Las pruebas y los experimentos desechables hazlos en una carpeta temporal fuera del proyecto, para no tener que borrar nada dentro.';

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
      '1b. Mientras se conversa, se revisa y se planifica, no se programa. El código y la configuración del proyecto se escriben solo después de que la persona escribe la palabra «implementa» (sin importar mayúsculas); el arnés bloquea lo demás. «Sí», «dale» o «hazlo» no cuentan: recuérdale la palabra. Después de mostrar un plan, cierra con: "Cuando quieras que lo construya, escribe implementa". El permiso vale para ese trabajo y se acaba cuando queda terminado y guardado. Los documentos (plan, decisiones, incidencias) sí se escriben mientras se conversa. Si el arnés te bloquea, no busques otra forma de escribir el código.',
      '2. Nunca digas que algo está listo sin haberlo comprobado, y di siempre qué no pudiste comprobar.',
      '2b. Guarda seguido: haz un punto de guardado al cerrar cada etapa o paso que quedó funcionando, no solo al final, y avísalo en una línea. Lo guardado se puede recuperar; lo que no, se pierde.',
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
      '11. Si la persona dice que algo no funciona, que está perdida o pide ayuda, usa la skill help: primero diagnostica sin cambiar nada, explica en simple y ofrece soluciones con su riesgo. No arregles a ciegas. 12. Todo documento que crees o cambies en docs/ es una nota con un bloque de propiedades al principio (type, created, tags, aliases y las propias de su tipo) y enlaces a las notas relacionadas: sigue shared/notes-format.md del arnés y parte de sus plantillas. Si la persona pide actualizar, convertir u ordenar las notas, usa la skill notes. 13. Todo código sigue los principios de shared/code-principles.md del arnés (SOLID): primero se decide la estructura y después se escribe; busca antes de crear; una variante se construye sobre la pieza base, no se copia; lo que se muestra, lo que decide y lo que trae datos van separados. Las carpetas siguen shared/project-structure.md del arnés: nada suelto en la raíz, cada carpeta dice a qué pertenece, y crear una carpeta o un archivo nuevo en la raíz es un cambio de estructura que la persona aprueba. 14. Tener instalada una guía no es una recomendación. La guía de una tecnología o herramienta se usa solo cuando el proyecto ya la usa o la persona la eligió; no la propongas ni la menciones como razón para elegir. Al comparar opciones, las que tienen guía instalada compiten igual que las demás, y tampoco propongas una opción solo porque es la que más conoces.',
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
    if (readDefinition(projectDir)?.status === 'pending') {
      lines.push(`Este proyecto todavía no tiene su definición aprobada. ${DEFINE_FIRST}`);
    }
    // Una guía instalada que le sirve al proyecto y no está preparada es una
    // tarea pendiente: se repite en cada sesión hasta que se prepare o se descarte.
    try {
      const config = loadConfig(projectDir).config ?? loadConfig(projectDir);
      const missing = missingGuideChecks(projectDir, config.checks ?? [], config.ignoredGuides ?? []);
      if (missing.length > 0 && readDefinition(projectDir)?.status !== 'pending') {
        const list = missing.map((g) => `${g.name} (el proyecto usa ${g.label}; se prepara con la skill ${g.name}:${g.setup})`).join(', ');
        lines.push(
          `PENDIENTE DE GUÍAS: este proyecto ya usa tecnologías que tienen guía instalada y sin preparar: ${list}. Antes de empezar el próximo cambio, y sin esperar a que la persona lo pida, dile en una frase simple qué guía es y para qué sirve, y pregúntale si quiere que el proyecto la siga. Si dice que sí, usa la skill de preparación que se indica para esa guía, que acuerda las prácticas y registra su comprobación. Si dice que no, anota el nombre de la guía en ignoredGuides de .claude/starter-guard.json. No lo dejes pasar ni elijas por ella: solo esas dos salidas cierran este pendiente.`,
        );
      }
    } catch {
      // Un problema al buscar guías no detiene el inicio de la sesión.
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
      JSON.stringify({
        hookSpecificOutput: {
          hookEventName: 'SessionStart',
          additionalContext: `${SIMPLE}\nSi la persona quiere crear aquí una aplicación, un sitio o un proyecto nuevo: ${DEFINE_FIRST}`,
        },
      }),
    );
  }
} catch {
  // Si algo falla, la conversación empieza igual.
}
