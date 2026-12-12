# starter

El arnés de trabajo para Claude Code. Acompaña a construir cualquier tipo de
aplicación, paso a paso y en lenguaje simple, y pone protecciones para que no se
pierda trabajo, no se publique por error y no se expongan contraseñas.

Sirve igual para quien no sabe programar y para quien sí: cada persona elige
cuánto quiere que le expliquen y cuánto quiere que Claude haga solo. No depende de
ninguna tecnología.

## Instalar

```
/plugin install starter --marketplace hcarcamovasquez/claude-starter
```

Las protecciones necesitan Node.js. Sin Node.js las skills funcionan, pero las
protecciones no se activan.

## Empezar

Abre Claude Code en la carpeta de tu proyecto, o en una carpeta vacía, y pide lo
que necesitas con tus palabras. No hace falta recordar nombres de skills.

| Si quieres... | Di algo como... | Skill |
|---------------|-----------------|-------|
| Ajustar el arnés a tu gusto | "configura el arnés" | `setup` |
| Pensar una idea antes de que exista un proyecto | "tengo una idea, ayúdame a pensarla" | `brainstorm` |
| Definir qué se va a construir, antes del código | "quiero construir..." o "definamos esto" | `define` |
| Empezar un proyecto desde cero | "quiero crear un proyecto nuevo" | `new-project` |
| Usar el arnés en un proyecto que ya existe | "adopta este proyecto" | `adopt-project` |
| Hacer un cambio | "quiero agregar..." o "arregla..." | `work` |
| Pedir ayuda cuando algo no funciona | "ayuda, algo no funciona" | `help` |
| Elegir entre opciones | "¿qué me conviene usar para...?" | `decide` |
| Anotar algo pendiente o roto | "anota que falta..." | `issue` |
| Ver o cambiar las protecciones | "muéstrame las protecciones" | `rules` |
| Guardar una contraseña o una clave | "necesito guardar una clave" | `secrets` |
| Ordenar los documentos del proyecto | "actualiza las notas del proyecto" | `notes` |
| Resolver algo en un sitio web | "entra a este sitio y..." | `browser-task` |
| Que lea un enlace que no carga | Se usa sola cuando un enlace llega vacío | `read-link` |
| Mejorar el arnés | "revisa qué se puede mejorar" | `improve` |
| Crear una pieza nueva de Claude Code | "crea una skill para..." | `build-piece` |

## Cómo trabaja

**Primero se define, después se construye.** Un proyecto nuevo no recibe código
hasta que apruebes qué se va a construir. Tú eliges cuánto definir: todo, lo
esencial, o partir rápido; en ese último caso Claude construye, pero anota como
supuesto cada cosa que decide sin ti. Lo que viene de un documento o de otra
conversación entra como propuesta, no como decisión, hasta que lo confirmes.

Después, cada cambio sigue el mismo flujo, más corto o más largo según su tamaño:

1. **Entender** el pedido y buscar lo que ya existe.
2. **Medir** si es pequeño, mediano o grande.
3. **Asegurar la vuelta atrás** con un punto de guardado.
4. **Planificar** y mostrar el plan antes de tocar nada.
5. **Hacer** el trabajo.
6. **Comprobar** de verdad: correr las pruebas y echar a andar el proyecto.
7. **Segunda mirada** de una revisión aparte que no vio cómo se hizo el cambio.
8. **Guardar** el avance.
9. **Dejar registro** de lo decidido.

El trabajo que cambia archivos se hace en la conversación, donde lo ves. Lo que
solo lee y llenaría la conversación lo hacen tres skills que corren aparte, sin
poder escribir archivos, y devuelven solo su resultado:

| Skill | Qué hace |
|-------|----------|
| `explore` | Lee el proyecto y resume, sin cambiar nada. Parte de un script que junta los hechos (carpetas, configuración, control de versiones, secretos expuestos) |
| `research` | Busca opciones en fuentes oficiales y devuelve hechos con su fuente y fecha |
| `review` | Revisa un cambio hecho y busca errores; solo informa |

## La palabra «implementa»

Mientras conversas, revisas y planificas con Claude, no se programa. El código se
escribe solo cuando escribes la palabra **implementa** (da igual si va en
mayúsculas). "Sí", "dale" o "hazlo" no cuentan.

- Vale para ese trabajo: cuando queda terminado y guardado, el permiso se acaba.
  Para sumar o cambiar algo, la escribes otra vez.
- Lo hace cumplir el arnés: sin la palabra, escribir código o configuración se
  bloquea. Los documentos (el plan, las decisiones, las incidencias) se escriben
  igual.
- Cuenta si tu mensaje empieza con la palabra o si es un mensaje corto que la
  contiene. Un texto largo pegado que la mencione no da el permiso.
- Se apaga por proyecto con `"implement": "allow"` en las protecciones.

## Cómo se comporta

- **Orienta y la persona decide.** Muestra opciones con el riesgo de cada una y
  recomienda, pero no elige por ti.
- **La autonomía se configura.** Puede preguntar en cada paso o avanzar solo.
- **Toda regla tiene un mecanismo.** Un permiso, una protección o una
  comprobación. Un texto en un archivo de instrucciones no cuenta como regla.
- **No empuja tecnologías.** No propone una opción por costumbre ni porque tengas
  instalada su guía. Las opciones salen de lo que necesitas y de lo que ya usas.
- **No inventa.** Consulta fuentes oficiales en el momento y, si no encuentra un
  dato, lo dice.
- **No pisa lo que existe.** Muestra la diferencia y pregunta antes de reemplazar.
- **El dinero cuenta.** Cada opción se presenta con su costo al partir, al crecer
  y si algo sale mal.

## Las protecciones

Antes de cada acción de Claude, un programa del arnés la revisa. Si la acción toca
una de estas cosas, pide confirmación o la bloquea. Nunca aprueba nada por su
cuenta, y si el programa falla, pide confirmación.

| Protección | Cuándo actúa | De entrada |
|------------|--------------|------------|
| `data-loss` | Un comando que puede borrar o perder datos o trabajo | Pregunta |
| `publish` | Publicar o tocar producción | Pregunta |
| `secrets` | Leer un archivo de contraseñas o claves | Bloquea |
| `spend` | Algo que gasta dinero | Pregunta |
| `guard-config` | Cambiar las propias protecciones | Pregunta |
| `harness-files` | Cambiar los archivos del arnés en el proyecto | Pregunta |
| `checks` | Guardar sin que pasen las comprobaciones | Pregunta |
| `main-branch` | Guardar directo en una rama protegida | Pregunta, si el proyecto declara ramas protegidas |
| `agent-work` | Cerrar un cambio con trabajo de agentes sin reunir | Pregunta, si hay ramas de agentes pendientes |
| `definition` | Escribir código o crear un proyecto sin haber aprobado qué se va a construir | Pregunta, mientras la definición está pendiente |
| `implement` | Escribir código o configuración sin que hayas escrito la palabra «implementa» | Bloquea; los documentos se escriben igual |
| `browser` | Hacer clic, escribir o enviar algo en un sitio web | Apagada |

Cuando una protección pregunta, el texto dice qué archivo o carpeta toca, para qué
sirve y cuál es el riesgo. Además, Claude avisa antes en la conversación qué va a
hacer y por qué, para que la ventana de sí o no no sea la primera noticia. Si
aparece una pregunta que no entiendes, responde que no y pide la explicación.

Borrar no pregunta cuando no hay nada que perder: lo que el control de versiones
ignora y se vuelve a generar, lo que ya está en un punto de guardado sin cambios
pendientes, y lo que una herramienta generó hace minutos y nunca se guardó. Sí
pregunta por lo que tiene cambios sin guardar, por los documentos y por el arnés.
Por eso Claude guarda al cerrar cada etapa: lo guardado se puede recuperar.

Mientras el arnés se está creando en un proyecto, sus propios archivos no piden
confirmación. Desde el primer punto de guardado, cualquier cambio en ellos sí.

Cada una se puede dejar en preguntar, bloquear o permitir. Cambiar una protección
también pide confirmación. Se piden con la skill `rules`.

`browser` funciona distinto por dentro. En las herramientas de navegador, Claude
Code respeta el bloqueo del programa de protecciones, pero no su pregunta. Por eso
la pregunta la hace un mod del arnés, `hooks/browser-confirm.ts`: muestra qué se va
a hacer en el sitio y ofrece "Sí, hazlo", "Sí, y no preguntes más en esta sesión" y
"No". Mirar una página no pregunta. Si no hay una persona para responder, la acción
no se hace. Viene apagada porque preguntar en cada clic cansa: conviene encenderla
al trabajar en un sitio donde un error cuesta.

### Dos niveles

| Qué | Proyecto: todos los que trabajen aquí | Local: solo yo, solo aquí |
|-----|---------------------------------------|---------------------------|
| Permisos | `.claude/settings.json` | `.claude/settings.local.json` |
| Protecciones y comprobaciones | `.claude/starter-guard.json` | `.claude/starter-guard.local.json` |
| Registro de reglas | `docs/rules.md` | No se registra |

El nivel Local se aplica encima del nivel Proyecto y no va al control de versiones.

### Toda regla tiene un mecanismo

Una regla escrita en un archivo de instrucciones depende de que alguien la lea. En
el arnés cada regla tiene algo que la hace cumplir, del más fuerte al más débil:

1. **Permiso:** no se puede saltar.
2. **Protección:** bloquea o pide confirmación antes de actuar.
3. **Comprobación:** un programa revisa el proyecto y falla si no se cumple.
4. **Orientación:** solo texto, cuando nada de lo anterior sirve.

## Las comprobaciones

Son los programas del proyecto que revisan el trabajo: sus pruebas, su
construcción, lo que cada proyecto tenga. Se registran en `checks` de
`.claude/starter-guard.json` y corren antes de cada punto de guardado.

Una comprobación que usa un programa del arnés se escribe con `{{starter}}`, y una
que usa un programa de otra guía del catálogo con `{{plugin:nombre}}`. Así funciona
en cualquier equipo, sin rutas fijas.

## Contraseñas y claves

- Toda contraseña o clave es un secreto y va fuera del proyecto.
- Claude nunca elige ni escribe el valor: lo pone la persona.
- Los comandos que necesitan un secreto se ejecutan con un programa que se lo
  entrega sin que pase por la conversación y lo tapa si aparece en la salida.
- Se guardan en un archivo aparte o en el llavero del sistema.

## Lo que crea en un proyecto

Solo lo que la persona acepta, y nunca reemplaza un archivo sin mostrar la
diferencia.

| Archivo o carpeta | Para qué |
|-------------------|----------|
| `CLAUDE.md` | Lo esencial del proyecto y un mapa de dónde buscar. Corto, sin reglas |
| `.claude/starter-guard.json` | Las protecciones y las comprobaciones |
| `.claude/settings.json` | Los permisos de base |
| `.claude/starter-definition.json` | Si ya aprobaste qué se va a construir, con qué profundidad y cuándo |
| `docs/rules.md` | El registro de las reglas, cada una con su mecanismo |
| `docs/knowledge/` | Lo definido y lo aprendido: la idea, los requerimientos con su origen, las decisiones con su porqué, lo que falta decidir, los compromisos y lo que depende de ti |
| `docs/issues/` | Lo que hay que atender: requerimientos, errores, vulnerabilidades |

Los documentos de `docs/` son notas con un bloque de propiedades y enlaces entre
sí, fáciles de buscar con cualquier aplicación de notas.

## Principios de código

Todo el código sigue los principios SOLID, explicados en simple en
[`shared/code-principles.md`](shared/code-principles.md): primero se decide la
estructura y después se escribe, se busca antes de crear, y una variante se
construye sobre la pieza base en vez de copiarla. Se revisan en el plan y en la
segunda mirada.

## Estructura del proyecto

Las carpetas se organizan con las reglas de
[`shared/project-structure.md`](shared/project-structure.md): la estructura se
muestra y se aprueba antes de crear nada, se piensa en lo que vendrá después, nada
queda suelto en la raíz y cada carpeta dice a qué pertenece. La estructura aprobada
queda anotada, y una comprobación falla si aparece en la raíz algo que no está en
ella.

## Los programas

Para quien quiera usarlos directo. Todos están en [`scripts/`](scripts).

| Programa | Qué hace |
|----------|----------|
| `guard.mjs` | Revisa cada acción antes de que ocurra |
| `browser-actions.mjs` | Decide qué acciones de navegador cambian algo en una página |
| `run-checks.mjs` | Corre las comprobaciones del proyecto |
| `implement-word.mjs` | Da el permiso para programar cuando escribes «implementa» y lo retira cuando el trabajo queda terminado y guardado |
| `write-nudge.mjs` | Después de un comando que escribe archivos con un programa adentro, le recuerda a Claude usar las herramientas de escribir |
| `guides.mjs` | Encuentra las guías instaladas que le sirven al proyecto |
| `structure-check.mjs` | Revisa que en la raíz solo esté lo que la estructura aprobada permite |
| `doctor.mjs` | Diagnostica el estado del proyecto sin cambiar nada |
| `notes.mjs` | Comprueba el formato de las notas y convierte las antiguas |
| `with-secrets.mjs` | Ejecuta un comando entregándole los secretos |
| `fallback/with-secrets.sh` y `.ps1` | Lo mismo, para un equipo sin Node.js |

## Qué no hace

- No aprueba acciones por su cuenta.
- No elige tecnologías por la persona.
- No lee ni escribe contraseñas.
- No publica ni guarda sin que se lo pidan, salvo que la persona haya elegido que
  avance sola, y aun así publicar siempre se confirma.

## Estado

Probado en uso real en macOS. Falta probar el programa de secretos para Windows,
el llavero del sistema, `adopt-project` de principio a fin y `browser-task` en un
sitio ajeno.
