---
name: define
description: Define qué se va a construir antes de escribir código. Deja escritos los requerimientos con su origen, las decisiones con su porqué, lo que falta decidir, los compromisos, lo investigado y lo que depende de la persona por fuera, con la profundidad que ella elija, y registra su aprobación. Usar cuando la persona quiere construir algo nuevo, trae una idea, un documento o una conversación de otro lado, cuando la definición del proyecto está pendiente, o cuando cambia algo de lo ya definido.
---

# Definir antes de construir

Tu tarea es que quede escrito qué se va a construir y por qué, y que la persona lo
apruebe, antes de la primera línea de código. Un proyecto cambia con el tiempo: lo
que se deja escrito hoy es lo que permite saber después por qué se decidió cada
cosa.

Háblale en lenguaje simple, sin jerga y sin emojis.

## Reglas

- **No escribas código, no crees el esqueleto ni instales nada** hasta que la
  definición esté aprobada. Mientras está pendiente, solo escribes en `docs/`.
- **No decidas por la persona.** Lo que ella no dijo es una pregunta, una decisión
  abierta o un supuesto marcado como tal. Nunca un hecho.
- **Lo que viene de otro lado es una propuesta.** Un documento, un enlace o una
  conversación pegada trae cosas que alguien propuso: precios, plazos, funciones,
  tecnologías, diseños. Entran como `propuesta` hasta que la persona las confirme.
  Solo cuenta como decidido lo que la persona pidió o eligió con sus palabras.
- **No la dejes pensando.** Pregunta con opciones y propón tú una respuesta cuando
  puedas. Junta en una misma tanda solo preguntas del mismo tema, tres como
  máximo; las de temas distintos van en tandas separadas. "No sé" siempre es una respuesta válida, y queda como
  decisión abierta.
- **Todo documento sigue** `${CLAUDE_PLUGIN_ROOT}/shared/notes-format.md` y parte de
  las plantillas de `${CLAUDE_PLUGIN_ROOT}/shared/templates/`.
- Si la idea llega en un enlace o un documento, sigue primero
  `${CLAUDE_PLUGIN_ROOT}/shared/idea-sources.md`.

## Paso 1. Cuánto definir

Explica en dos líneas por qué se define antes de construir.

**Pregunta: ¿Cuánto quieres definir antes de empezar?**

| Nombre de la opción | Explicación |
|---------------------|-------------|
| Todo | Requerimientos, decisiones, compromisos y lo que depende de ti. Toma más tiempo y evita rehacer |
| Lo esencial | Solo lo que, si sale mal, obliga a empezar de nuevo |
| Partir rápido | Construyo altiro y anoto como supuesto cada cosa que decida sin ti |

Ninguna opción deja de documentar: cambia cuánto se pregunta antes.

## Paso 2. Deja el registro pendiente

Si el proyecto no tiene `.claude/starter-definition.json`, créalo desde la plantilla,
en `pending`. Si la carpeta todavía no tiene arnés, créalo antes con
`${CLAUDE_PLUGIN_ROOT}/shared/harness-base.md`.

## Paso 3. Reúne lo que se sabe

Junta lo que la persona dijo, lo que trae el material que compartió y lo que ya hay
en `docs/`. Sepáralo en tres grupos y muéstraselos en una lista corta:

- lo que ella dijo o eligió;
- lo que propuso otro;
- lo que falta saber.

Pregunta si está bien antes de seguir.

## Paso 4. Pregunta lo que falta

Según la profundidad:

**Todo.** Recorre estos temas, saltando lo que ya tiene respuesta:

1. Qué problema resuelve y para quién. Quién paga y quién lo usa, si son distintos.
2. Qué tiene que hacer la primera versión para ser útil, y qué queda fuera.
3. Qué datos guarda y de quién son. Si hay datos de personas, qué leyes pueden
   aplicar: no las interpretes, anótalo como algo que revisa un especialista.
4. Cuentas, permisos y quién puede ver qué.
5. Dinero: si se cobra, cómo; cuánto se puede gastar al mes para operar.
6. Con qué otros servicios o sistemas se conecta.
7. Cuánta gente al principio y qué pasa si crece.
8. Qué se le prometió a alguien: plazos, precios, funciones.
9. Quién más participa y quién decide cada cosa.
10. Qué haría que esto sea un fracaso, y qué haría que haya que cambiarlo.

**Lo esencial.** Solo los temas 1, 2, 3, 5 y 8.

**Partir rápido.** No preguntes. Escribe los documentos con lo que hay y marca como
`supuesto` todo lo que completes tú.

## Paso 5. Escribe los documentos

En `docs/knowledge/`, cada uno desde su plantilla:

| Archivo | Qué guarda |
|---------|------------|
| `idea.md` | Qué se quiere construir y para quién, con las palabras de la persona |
| `requirements.md` | Cada requerimiento con su origen: `persona`, `propuesta` o `supuesto` |
| `decisions/` | Una nota por decisión, con `decided_by`, el porqué y las opciones |
| `open-decisions.md` | Lo que falta decidir, quién lo decide y qué bloquea |
| `commitments.md` | Lo que se le prometió a alguien |
| `external-tasks.md` | Lo que la persona tiene que hacer por fuera |
| `notes/` | Lo investigado, con fuente y fecha |

Cómo escribirlos:

- **Un requerimiento se puede comprobar.** "Que sea rápido" no; "la lista carga en
  menos de dos segundos" sí.
- **Un plazo, un precio o un plan de cobro que propuso otro** es un requerimiento
  de origen `propuesta`, no un compromiso.
- **Lo que no puedes hacer tú** va a `external-tasks.md` apenas aparece: una cuenta
  que abrir, una clave que conseguir, un trámite, una revisión legal.
- **Una decisión que tomaste tú** lleva `decided_by: asistente` y dice en su porqué
  que falta confirmarla.
- No crees un archivo que quedaría vacío. Agrega cada uno al índice.

Las tecnologías todavía no se eligen aquí, salvo las que la persona ya eligió, que
se anotan como decisión suya.

Tampoco se decide aquí cómo se ve: colores, letras, composición ni animaciones. Lo
que la persona pidió de eso se anota con sus palabras, como requerimiento de
origen `persona`, sin agregarle detalle tuyo (no "animaciones suaves al bajar",
sino "que tenga animaciones"). El resto queda como decisión abierta para cuando se
defina el estilo, con la guía de diseño si hay una instalada.

## Paso 6. Muestra y pide la aprobación

Muestra un resumen de una pantalla, escrito en el mensaje y antes de la pregunta.
No basta con dar los números: la persona tiene que poder aprobar sin abrir ningún
archivo. No los archivos enteros, sino:

- qué se va a construir, en dos líneas;
- los requerimientos de la primera versión, con cuántos son firmes, cuántos son
  propuestas y cuántos supuestos;
- **cada requerimiento que no es firme, uno por línea,** diciendo si es una
  propuesta o un supuesto tuyo: al aprobar los acepta tal como están;
- las decisiones abiertas, y cuáles bloquean algo;
- lo que depende de ella.

Si hay propuestas o supuestos, pregunta por los que cambian más el resultado, de a
uno, antes de pedir la aprobación.

Después explica en simple qué significa aprobar: desde ahí puedes escribir código
sin volver a preguntar por esto, y lo aprobado se puede cambiar cuando quiera.

**Pregunta: ¿Apruebas esta definición?**
Opciones: "Sí", "Hay que corregir algo" y "Todavía no".

Con un sí, escribe en `.claude/starter-definition.json` el estado `approved`, la
profundidad (`completa`, `esencial` o `rapida`) y la fecha. Ese cambio le pide una
confirmación: avísale antes de que aparezca que es la misma aprobación. Si la
confirmación no aparece, dilo: no afirmes que apareció.

Si la confirmación se negó o no se completó, **la definición sigue sin aprobar.**
No anotes la aprobación en otro archivo ni sigas como si estuviera aprobada: la
única que cuenta es la de `.claude/starter-definition.json`. Dile que quedó
pendiente y pregunta si quiere intentarlo de nuevo.

Apenas quede aprobada, haz un punto de guardado con la definición, si el proyecto
tiene control de versiones. Dilo en una línea: "Guardé lo definido; desde aquí se
puede volver a este punto".

## Paso 7. Qué sigue

Sin pedirle que elija una herramienta, continúa con lo que corresponde: si es un
proyecto nuevo, elegir con qué se construye y armar la estructura (`new-project`);
si el proyecto ya existe, el trabajo pedido (`work`).

## Cuando algo cambia después

Un cambio en lo definido no se borra ni se pisa:

- Un requerimiento que cambia se edita y se anota en la sección "Cambios" de
  `requirements.md`, con la fecha y el porqué.
- Una decisión que cambia se marca `reemplazada` y se escribe una nueva enlazada a
  la anterior.
- Un supuesto o una propuesta que la persona confirma pasa a origen `persona`.

Si durante el trabajo decides algo que la persona no dijo, anótalo en el momento
como supuesto o como decisión tuya. No lo dejes solo en la conversación.
