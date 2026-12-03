# Cómo crear la base del arnés en un proyecto

Procedimiento compartido por `new-project` y `adopt-project`. Las plantillas están
en `${CLAUDE_PLUGIN_ROOT}/shared/templates/`.

## Reglas

- **Nunca reemplaces un archivo existente** sin mostrar la diferencia y recibir un
  sí. Si el archivo existe, agrega solo lo que falta y conserva todo lo demás.
- **Crea solo lo que la persona aceptó.** Cada pieza es independiente.
- **Los nombres de archivos y carpetas van en inglés.** El contenido, en el idioma
  de la persona.
- Todo lo de esta base se guarda en el nivel Proyecto (Project): describe al
  proyecto, no a la persona, y queda en el control de versiones. Si la persona pide
  una excepción solo para ella, va al nivel Local (`.claude/settings.local.json` o
  `CLAUDE.local.md`).

## Piezas

### 1. Instrucciones del proyecto: `CLAUDE.md`

Parte de `templates/CLAUDE.md`. Este archivo se carga en cada conversación, así que
tiene que ser **pequeño**: lo puntual y referencias a lo demás.

- Máximo unas 40 líneas.
- Contiene solo: qué es el proyecto, lo esencial para trabajar (tecnologías, cómo
  echarlo a andar, cómo probarlo) y la tabla "Dónde buscar".
- **No contiene reglas.** Un texto en este archivo es débil: el asistente puede no
  seguirlo y cualquiera puede borrarlo. Las reglas viven en `docs/rules.md`, cada
  una con el mecanismo que la hace cumplir (ver la pieza 3).
- **La tabla "Dónde buscar" es un mapa, no un índice.** Dice "si necesitas tal
  cosa, ve a tal parte". No lista las entradas de la base de conocimiento: eso vive
  en el índice propio de la base (`docs/knowledge/README.md`).
- **Cada vez que el arnés crea una pieza nueva** (base de conocimiento,
  incidencias, script de secretos, una skill o un subagente propios), agrega su
  fila en "Dónde buscar". Si se quita una pieza, se quita su fila.
- **Lo que es propio del equipo de la persona no va aquí.** Un dato que solo vale
  en su computador (un alias de su terminal, una ruta, un programa que tiene
  instalado) va al nivel Local, en `CLAUDE.local.md`.
- El flujo de trabajo diario no se escribe aquí: lo activa el plugin al iniciar
  cada conversación.

Si el proyecto ya tiene `CLAUDE.md`, no lo reescribas: propone agregar la sección
"Dónde buscar" y lo esencial que falte. Si contiene reglas, ofrece (sin insistir)
pasarlas a `docs/rules.md` con su mecanismo y dejar aquí la referencia.

Cambiar un `CLAUDE.md` que ya existe pide confirmación a la persona: es lo esperado.

Si la persona usa otras herramientas de IA además de Claude Code, ofrece escribir
las instrucciones en `AGENTS.md` y dejar `CLAUDE.md` con una sola línea:
`@AGENTS.md`.

### 2. Protecciones: `.claude/settings.json` y `.claude/starter-guard.json`

- `templates/permissions.json` trae las reglas de permisos de base. Agrégalas a
  `.claude/settings.json` sin tocar lo que ya exista ahí. Ajusta la lista de
  archivos de secretos a los que el proyecto realmente usa.
- `templates/starter-guard.json` es la configuración del guard con sus valores por
  defecto. Cópiala a `.claude/starter-guard.json` para que quede visible y editable.
  Mientras el arnés nace, crear o ajustar estos archivos no pide confirmación.
  Desde el primer punto de guardado, cualquier cambio en ellos sí la pide. Por
  eso el control de versiones se activa antes de crear el arnés.
- `templates/starter-definition.json` es el registro de la definición del proyecto,
  que parte en `pending`. Cópialo a `.claude/starter-definition.json` **solo en un
  proyecto nuevo**. Mientras esté pendiente, escribir código pide confirmación. Pasa
  a `approved`, con la profundidad y la fecha, cuando la persona aprueba lo que se
  va a construir; ese cambio también le pide confirmación. En un proyecto que ya
  existe no se crea: su código ya está construido.
- Explica en simple qué protege cada cosa: publicar pide confirmación; borrar
  carpetas o descartar trabajo pide confirmación; los archivos de secretos no se
  leen; las reglas del arnés no cambian en silencio.

### Formato de los documentos

Todo documento que crees en `docs/` es una nota con un bloque de propiedades al
principio y enlaces a las notas relacionadas. Sigue
`${CLAUDE_PLUGIN_ROOT}/shared/notes-format.md` y parte siempre de la plantilla. Al
terminar, comprueba con `node "${CLAUDE_PLUGIN_ROOT}/scripts/notes.mjs" --check`.

Ofrece registrar esa comprobación en `checks` de `.claude/starter-guard.json`, con
el nombre "Notas" y el comando `node "{{starter}}/scripts/notes.mjs" --check`,
escrito tal cual: `{{starter}}` se resuelve en cada equipo a la carpeta del arnés.
Así se revisa antes de cada punto de guardado. En un proyecto
que ya tiene notas sin bloque, ofrece ponerlas al día con la skill `notes`.

### 3. Reglas y comprobaciones: `docs/rules.md`

Copia `templates/rules.md` a `docs/rules.md`. Es el registro de las reglas del
proyecto y de **qué mecanismo hace cumplir cada una**.

**Toda regla nueva se crea con el mecanismo más fuerte que sirva,** en este orden:

1. **Ajuste o permiso** (`.claude/settings.json`): si la regla se puede expresar
   como "esta acción está negada" o "esta acción pregunta". No se puede saltar.
2. **Protección** (`.claude/starter-guard.json`): si depende de un comando o de un
   archivo. Se agrega un patrón a `dataLossCommands`, `publishCommands`,
   `spendCommands`, `secretFiles` o `protectedFiles`.
3. **Comprobación** (`checks` en `.claude/starter-guard.json`): si la regla habla
   de cómo debe estar el proyecto ("no hay textos en otro idioma", "todas las
   páginas tienen título"). Se escribe un programa pequeño que revisa el proyecto y
   termina con error si la regla no se cumple, y se registra con un nombre y el
   comando que lo corre.
4. **Orientación** (texto en `docs/rules.md`): solo si nada de lo anterior sirve.
   Se anota en la sección "Orientaciones", no como regla.

Sobre las comprobaciones:

- Cada una es `{ "name": "nombre corto", "command": "comando que la corre" }`.
- Las pruebas del proyecto y su revisión de compilación son las primeras
  comprobaciones: regístralas si existen.
- Una comprobación propia se escribe en el lenguaje del proyecto y vive con él (por
  ejemplo, en una carpeta `checks/`). Agrega esa carpeta a `protectedFiles` para
  que no cambie en silencio.
- Todas se corren juntas con el comando que el plugin indica al iniciar la
  conversación. El guard pide confirmación antes de guardar si alguna falla o si no
  se han corrido desde el último cambio.
- Cada regla o comprobación nueva agrega su fila en `docs/rules.md`.

### 4. Base de conocimiento: `docs/knowledge/`

- `docs/knowledge/README.md` desde `templates/knowledge-README.md`: el índice, una
  línea por entrada.
- `docs/knowledge/decisions/`: una decisión por archivo, desde
  `templates/decision.md`, con nombre `NNNN-short-name.md` (número de cuatro cifras
  y nombre corto en inglés).
- Cada entrada nueva agrega su línea en el índice.
- Poco texto y útil: una idea por entrada, en pocas líneas. No se anota lo que ya
  se ve en el código o en el historial de cambios.

### 5. Archivos ignorados: `.gitignore`

Agrega las líneas de `templates/gitignore` que falten. No quites nada.

### 6. Base de incidencias: `docs/issues/` (solo si se aceptó)

- `docs/issues/README.md` desde `templates/issues-README.md`.
- Una incidencia por archivo desde `templates/issue.md`, con nombre
  `NNNN-short-name.md`.
- Al hablar con la persona se dice siempre "incidencia".
- Agrega su fila en "Dónde buscar" de `CLAUDE.md`:
  "Saber qué falta por hacer o qué está roto → `docs/issues/README.md`".

## Al terminar

1. Lista en simple lo que se creó y lo que se dejó igual.
2. Comprueba que `CLAUDE.md` sigue siendo corto y que "Dónde buscar" apunta a todo
   lo creado.
3. Corre las comprobaciones registradas y muestra el resultado.
4. Ofrece un punto de guardado (un commit) con lo creado. Publicarlo en internet es
   otro paso y siempre pide confirmación.
