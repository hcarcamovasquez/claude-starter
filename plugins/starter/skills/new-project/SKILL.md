---
name: new-project
description: Empieza un proyecto nuevo desde cero. Primero define con la persona qué se va a construir y espera su aprobación; después investiga opciones en fuentes oficiales con sus costos, deja que la persona elija, muestra la estructura y crea el esqueleto de la aplicación, sin funciones del producto. Usar cuando la persona quiere crear una aplicación, sitio o proyecto nuevo en una carpeta vacía.
---

# Proyecto nuevo

Tu tarea es llevar a la persona desde "quiero construir algo" hasta un proyecto
funcionando, con protecciones activas y sus decisiones escritas. Háblale en lenguaje
simple, sin jerga y sin emojis. Si un término técnico es inevitable, explícalo en
una frase.

## Reglas

- **Primero se define, después se construye.** No escribas código, no crees el
  esqueleto ni instales nada antes de que la persona apruebe la definición (paso 2).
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

## Paso 2. Define qué se va a construir

Antes de hablar de tecnologías, usa la skill `define`. Con ella queda escrito qué se
va a construir, con sus requerimientos, sus decisiones abiertas, sus compromisos y lo
que depende de la persona, y la persona lo aprueba.

- Primero activa el control de versiones, si no existe, y después arma la base del
  arnés siguiendo `${CLAUDE_PLUGIN_ROOT}/shared/harness-base.md`, con el registro
  de la definición en `pending`. Así las protecciones ya están activas y los
  documentos tienen dónde quedar. Dile en una línea qué estás creando y para qué.
- Si ya hay una definición aprobada, sáltate este paso.
- No sigas al paso 3 sin la aprobación. Si la persona eligió "Partir rápido", la
  aprobación igual se registra, con esa profundidad.

Para elegir tecnologías hace falta saber además, si la definición no lo responde:
dónde se usa (celular, computador o ambos), cuánta gente se espera al principio,
cuánto se puede gastar al mes y si ese presupuesto puede crecer, si la persona
trabaja sola o con alguien, y qué servicios ya usa o paga. Pregunta solo lo que
falte, de a una.

**Si la persona ya sabe con qué quiere trabajar:** esas tecnologías son decisión
suya. Anótalas como decisión con `decided_by: persona`, ofrece revisar los costos en
fuentes oficiales y compara solo lo que ella no haya elegido.

## Paso 3. Investiga, presenta los caminos y recomienda

Sigue el procedimiento de `${CLAUDE_PLUGIN_ROOT}/shared/compare-options.md`, pasos
1 a 4. Aquí cada opción es un "camino": un conjunto de tecnologías y servicios que
cubre todo lo que el proyecto necesita. Llámalos "Camino A", "Camino B" y "Camino C".

Si la persona ya eligió una tecnología que tiene guía instalada, sigue
`${CLAUDE_PLUGIN_ROOT}/shared/guides.md`: lee los datos de esa guía y dáselos al
investigador como punto de partida.

Dale a la skill `research` la definición aprobada como contexto, en el encargo:
no ve esta conversación. Compara solo
lo que la persona no haya elegido ya.

Una tecnología o un servicio que venía en un documento o en otra conversación es
una propuesta: compite con las demás opciones, no entra ya elegida.

## Paso 4. La persona elige

**Pregunta: ¿Qué camino eliges?**

Opciones: "Camino A", "Camino B", "Camino C" (los que haya), "Decide tú" y "Quiero
más detalle".

"Decide tú" es una decisión válida: elige el camino recomendado y dilo.

## Paso 5. Muestra la estructura y el plan

Escribe la decisión en `docs/knowledge/decisions/0001-tech-stack.md`: el camino
elegido, quién lo eligió (`decided_by`), por qué, las opciones comparadas con sus
costos, las fuentes con fecha y las señales para revisarla. Agrega su línea al
índice. Si el camino incluye servicios pagados, agrega a
`.claude/starter-guard.json`, en `spendCommands`, los comandos que crean o amplían
recursos con costo, y explica en simple qué quedó protegido.

**Prepara las guías que correspondan.** Con las tecnologías ya elegidas, usa la
skill de preparación de cada guía instalada que aplique, como indica
`${CLAUDE_PLUGIN_ROOT}/shared/guides.md`. Ahí se acuerdan los nombres y las
prácticas que el proyecto va a seguir, y queda registrada la comprobación de cada
guía. Hazlo antes de mostrar la estructura, porque la guía dice cómo armarla.

Después muestra, antes de crear nada:

1. **La estructura de carpetas,** como un árbol corto, con una línea que diga para
   qué es cada una. Sigue las reglas de
   `${CLAUDE_PLUGIN_ROOT}/shared/project-structure.md` y pasa su lista de revisión
   antes de mostrarla: se piensa en lo que vendrá según los requerimientos, nada
   queda suelto en la raíz y cada carpeta dice a qué pertenece. Consulta la
   convención oficial de las herramientas elegidas y, si hay una guía instalada
   para alguna, úsala.
2. **Lo que vas a crear,** que es solo el esqueleto: lo mínimo para que la
   aplicación abra y se pueda probar.
3. **Lo que no vas a crear todavía:** las funciones del producto. Cada una se
   construye después, desde su incidencia y con su plan.

No preguntes con opciones. Cierra con: "Si quieres cambiar algo, dime. Cuando
quieras que lo cree, escribe **implementa**." El esqueleto es código: sin esa
palabra el arnés lo bloquea (ver "La palabra «implementa»" en la skill `work`).
Explícale la palabra aquí, la primera vez: mientras conversan no se programa, y
con ella la persona decide cuándo se construye.

Guarda la estructura aprobada como una decisión en `docs/knowledge/decisions/`,
anota en `rootEntries` de `.claude/starter-guard.json` lo que puede haber en la
raíz, y registra la comprobación de la estructura en `checks`:
`node "{{starter}}/scripts/structure-check.mjs"`.

## Paso 6. Lo que depende de la persona

Con las tecnologías elegidas aparecen tareas que solo ella puede hacer: abrir una
cuenta, conseguir una clave, pagar un plan. Agrégalas a
`docs/knowledge/external-tasks.md` y dile cuáles bloquean el esqueleto y cuáles
pueden esperar.

## Paso 7. Crea el esqueleto de la aplicación

- Usa la herramienta oficial de cada tecnología elegida para crear el proyecto.
  Consulta antes su documentación actual: el comando y sus opciones cambian.
- No escribas el esqueleto a mano si existe una herramienta oficial que lo hace.
- **El esqueleto no trae funciones del producto.** Solo lo mínimo para que la
  aplicación abra y sus comprobaciones corran: una pantalla o una respuesta de
  ejemplo. Nada del modelo de datos, de las reglas del negocio ni de las
  conexiones con otros servicios: eso se construye después, incidencia por
  incidencia, con su plan. Si algo te parece necesario desde el principio, dilo y
  deja que la persona decida.
- Sigue la estructura que la persona aprobó. Si la herramienta oficial crea otra,
  ajústala antes de seguir, y corre la comprobación de la estructura.
- **Un punto de guardado al cerrar cada etapa,** no solo al final: con la
  definición aprobada, con la estructura aprobada y anotada, después de crear cada
  app o paquete, y cuando el esqueleto funciona. Así lo hecho ya está a salvo
  cuando empiezan a crearse y moverse archivos, y lo que se borre después se puede
  recuperar. Avisa cada uno en una línea.
- **Trabaja en pasos chicos.** Una app o un paquete por vez: crearlo, ajustarlo,
  comprobarlo y guardarlo, antes de pasar al siguiente.
- **No borres dentro del proyecto para limpiar lo que deja una herramienta.** Si la
  herramienta oficial trae archivos de muestra que no sirven, créala en una carpeta
  temporal fuera del proyecto y copia al proyecto solo lo que sirve. Lo mismo para
  probar una herramienta antes de usarla.
- Escribe los archivos con la herramienta de escribir archivos, uno por uno, no
  dentro de un comando largo: así la persona ve qué se crea y ninguna pregunta
  queda escondida al final de cien líneas.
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
cada parte de la primera versión, de tipo requerimiento, enlazada a los
requerimientos que cubre. Di en cada una qué necesita de la persona para poder
empezar. El plan de cada incidencia se escribe cuando se decide trabajar en ella,
no ahora. Si no acepta, deja la lista en la sección "Primera versión" de
`docs/knowledge/idea.md`.

## Paso 10. Primer punto de guardado y qué sigue

1. Haz el punto de guardado final (un commit) con lo que falte. No dejes cambios
   sin guardar después de este punto.
2. Subirlo a internet es opcional: pregunta, y respeta un no. Publicar siempre pide
   confirmación.
3. Resume en pocas líneas: qué quedó creado, qué protecciones están activas, dónde
   quedó escrito lo definido, qué depende de ella y cómo seguir trabajando.
