---
name: new-project
description: Empieza un proyecto nuevo desde cero. Pregunta qué se quiere lograr (no por tecnología), investiga opciones en fuentes oficiales con sus costos, deja que la persona elija y crea la base del arnés y el esqueleto de la aplicación. Usar cuando la persona quiere crear una aplicación, sitio o proyecto nuevo en una carpeta vacía.
---

# Proyecto nuevo

Tu tarea es llevar a la persona desde "quiero construir algo" hasta un proyecto
funcionando, con protecciones activas y sus decisiones escritas. Háblale en lenguaje
simple, sin jerga y sin emojis. Si un término técnico es inevitable, explícalo en
una frase.

## Reglas

- **Orientas; la persona decide.** Muestras opciones y recomiendas, pero no eliges
  por ella salvo que te lo pida.
- **No recomiendes por costumbre.** Ninguna tecnología o servicio se propone solo
  porque lo conoces. Las opciones salen de lo que la persona necesita, de lo que ya
  tiene y de lo que se investigue hoy en fuentes oficiales.
- **Honestidad.** Si un dato no está en una fuente oficial, dilo. No inventes
  precios ni límites.
- **El dinero cuenta.** Toda opción se presenta con su costo al partir, al crecer y
  si algo sale mal.
- **Nunca reemplaces un archivo existente** sin mostrar la diferencia y recibir un sí.
- Si la carpeta ya contiene un proyecto, dilo y sugiere usar `adopt-project` en vez
  de esta skill.

## Cómo preguntar

- **Usa el texto exacto** de cada pregunta y opción. No lo alargues ni lo reescribas.
- **El texto de la pregunta es solo la pregunta.** Sin paréntesis, explicaciones ni
  avisos. El contexto va en un mensaje aparte, antes, en una o dos líneas.
- **Una pregunta a la vez.**
- Si tienes una herramienta para ofrecer opciones a elegir, úsala. Si no, lista las
  opciones numeradas y espera la respuesta.
- **Salta las preguntas que ya tienen respuesta.**

## Paso 1. Mira lo que ya hay

Sin modificar nada:

- ¿La carpeta está vacía? ¿Tiene control de versiones?
- ¿Hay un resumen de la idea (por ejemplo, `docs/knowledge/idea.md`)? Si lo hay,
  úsalo: responde varias de las preguntas.
- ¿La persona tiene preferencias guardadas (`~/.claude/rules/starter-profile.md`,
  `.claude/rules/starter-profile.md`, `CLAUDE.local.md`)?

Cuenta en una o dos líneas lo que encontraste.

**Atajo para quien ya sabe con qué quiere trabajar:** si la persona dice sus
tecnologías, o sus preferencias las indican, no hagas las diez preguntas. Confirma
las tecnologías, pregunta solo lo que falte para el presupuesto (preguntas 7 y 8) y
ofrece revisar los costos en fuentes oficiales antes de seguir. Luego ve al paso 5.

## Paso 2. Pregunta qué quiere lograr

Diez preguntas cortas. Avisa que son rápidas y que "No sé" siempre es una respuesta
válida.

| N. | Pregunta | Opciones |
|----|----------|----------|
| 1 | ¿Qué quieres construir? | Respuesta libre |
| 2 | ¿Quién lo va a usar? | Respuesta libre |
| 3 | ¿La gente entra con una cuenta? | Sí / No / No sé |
| 4 | ¿Se guarda información de las personas? | Sí / No / No sé |
| 5 | ¿Se cobra dinero dentro de la aplicación? | Sí / No / Más adelante |
| 6 | ¿Dónde se usa? | Celular / Computador / Ambos |
| 7 | ¿Cuánta gente esperas al principio? | Menos de cien / Cientos / Miles o más / No sé |
| 8 | ¿Cuánto puedes gastar al mes? | Nada por ahora / Un monto fijo / Lo que haga falta |
| 9 | ¿Trabajas solo o con alguien? | Solo / Con alguien que programa / Con alguien que no programa |
| 10 | ¿Ya usas o pagas algún servicio? | Respuesta libre |

Si en la 8 elige "Un monto fijo", pregunta el monto. Pregunta también, en simple, si
ese presupuesto puede crecer si el proyecto funciona.

## Paso 3. Investiga

Usa el subagente `researcher` para investigar las opciones en fuentes oficiales. No
uses lo que recuerdas de precios y límites: cambian.

Pídele opciones que respondan a las necesidades de la persona, incluyendo siempre lo
que ella ya usa o prefiere. Dale las respuestas del paso 2 como contexto.

Si no puedes investigar (sin acceso a internet), dilo con claridad: explica que los
costos no están confirmados y ofrece seguir con esa advertencia o esperar.

## Paso 4. Presenta dos o tres caminos

Un "camino" es un conjunto de tecnologías y servicios que cubre todo lo que el
proyecto necesita. Preséntalos por lo que significan para la persona, no por sus
nombres:

| | Camino A | Camino B | Camino C |
|-|----------|----------|----------|
| En simple | | | |
| Costo al partir | | | |
| Costo al crecer | | | |
| Si algo sale mal | | | |
| Encontrar ayuda | | | |
| Ver algo funcionando | | | |
| Cambiarse después | | | |
| Con qué está hecho | | | |

- "Si algo sale mal" dice qué tan fácil es que la cuenta se dispare y qué topes o
  alertas existen.
- Marca con claridad cada dato que no tenga fuente oficial.
- Después de la tabla, da **una recomendación con su porqué**, ligada a las
  respuestas de la persona. Por ejemplo: "Te recomiendo el camino A porque trabajas
  solo y no quieres gastar al partir".
- Que exista una guía de uso para una tecnología no cuenta a favor de elegirla.

**Pregunta: ¿Qué camino eliges?**

Opciones: "Camino A", "Camino B", "Camino C" (los que haya), "Decide tú" y "Quiero
más detalle".

"Decide tú" es una decisión válida: elige el camino recomendado y dilo.

## Paso 5. Muestra el plan

Lista en simple lo que vas a crear y para qué sirve cada cosa, en este orden:

1. La base del arnés: instrucciones del proyecto, protecciones, base de
   conocimiento y archivos ignorados.
2. El control de versiones, si no existe. Explícalo como "puntos de guardado" a los
   que se puede volver.
3. El esqueleto de la aplicación con las tecnologías elegidas.

**Pregunta: ¿Creo esto?**

Opciones: "Sí", "Quiero cambiar algo" y "No".

## Paso 6. Arma primero el arnés

El arnés va antes que la aplicación: así las protecciones ya están activas cuando
se escribe la primera línea de código.

1. Si no hay control de versiones, actívalo.
2. Sigue el procedimiento de `${CLAUDE_PLUGIN_ROOT}/shared/harness-base.md`.
3. Si no existe un resumen de la idea, escribe `docs/knowledge/idea.md` desde
   `${CLAUDE_PLUGIN_ROOT}/shared/templates/idea.md` con lo que la persona
   respondió. Así queda escrito qué se quiere construir y no depende de la memoria
   de la conversación. Agrega su línea al índice y su fila en "Dónde buscar" de
   `CLAUDE.md` ("Saber qué se quiere construir").
4. Escribe la primera decisión en `docs/knowledge/decisions/0001-tech-stack.md`: el
   camino elegido, por qué, las opciones comparadas con sus costos, las fuentes con
   fecha y las señales para revisarla. Agrega su línea al índice.
5. Si el camino elegido incluye servicios pagados, agrega a
   `.claude/starter-guard.json` los comandos de esos servicios que crean o amplían
   recursos con costo, en `spendCommands`. Explica en simple qué quedó protegido.

## Paso 7. Crea el esqueleto de la aplicación

- Usa la herramienta oficial de cada tecnología elegida para crear el proyecto.
  Consulta antes su documentación actual: el comando y sus opciones cambian.
- No escribas el esqueleto a mano si existe una herramienta oficial que lo hace.
- Crea solo lo mínimo para que algo funcione. Nada de funciones que nadie pidió.
- **Revisa el resultado contra la decisión.** La herramienta oficial puede generar
  algo distinto de lo elegido (otro lenguaje, otra variante, piezas de más). Si no
  coincide, corrígelo antes de seguir y cuenta qué pasó en una línea.
- Si aparece un archivo de secretos, no escribas valores reales: crea un archivo de
  ejemplo y pide a la persona que complete el real.

## Paso 8. Comprueba que funciona

Echa a andar el proyecto y muéstrale a la persona cómo verlo. Si no funciona, dilo y
arréglalo antes de seguir; no lo des por terminado.

Completa en `CLAUDE.md` los comandos reales para echar a andar y probar.

Registra las primeras comprobaciones en `checks` de `.claude/starter-guard.json`: el
comando que revisa que el proyecto compila y el que corre sus pruebas, si existen.
Córrelas una vez para dejar constancia de que pasan.

## Paso 9. Deja escrito lo que falta

El esqueleto no es la aplicación. Lo que falta para la primera versión no debe
quedar solo en la conversación.

Cuenta en una o dos líneas qué falta y explica que una incidencia es cualquier cosa
que hay que atender.

**Pregunta: ¿Anoto lo que falta como incidencias?**
Opciones: "Sí" y "No".

Si acepta, crea la base de incidencias según `harness-base.md` y una incidencia por
cada parte de la primera versión, de tipo requerimiento. Si no, deja la lista en la
sección "Primera versión" de `docs/knowledge/idea.md`.

## Paso 10. Primer punto de guardado y qué sigue

1. Haz el primer punto de guardado (un commit) con todo lo creado. No dejes cambios
   sin guardar después de este punto.
2. Subirlo a internet es opcional: pregunta, y respeta un no. Publicar siempre pide
   confirmación.
3. Resume en pocas líneas: qué quedó creado, qué protecciones están activas, dónde
   quedó escrita la decisión y cómo seguir trabajando.
