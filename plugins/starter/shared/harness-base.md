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

- Máximo unas 60 líneas.
- Contiene solo: qué es el proyecto, lo esencial para trabajar (tecnologías, cómo
  echarlo a andar, cómo probarlo), las pocas reglas que valen siempre y la tabla
  "Dónde buscar".
- **Conserva la regla del flujo de trabajo** que trae la plantilla: es la que hace
  que cada pedido pase por la skill `work` sin que la persona tenga que invocarla.
- **La tabla "Dónde buscar" es un mapa, no un índice.** Dice "si necesitas tal
  cosa, ve a tal parte". No lista las entradas de la base de conocimiento: eso vive
  en el índice propio de la base (`docs/knowledge/README.md`).
- **Cada vez que el arnés crea una pieza nueva** (base de conocimiento,
  incidencias, script de secretos, una skill o un subagente propios), agrega su
  fila en "Dónde buscar". Si se quita una pieza, se quita su fila.
- **Lo que es propio del equipo de la persona no va aquí.** Un dato que solo vale
  en su computador (un alias de su terminal, una ruta, un programa que tiene
  instalado) va al nivel Local, en `CLAUDE.local.md`. `CLAUDE.md` es compartido y
  describe al proyecto.
- Lo que no cabe aquí va a la base de conocimiento o a una regla en
  `.claude/rules/`, y aquí queda solo la referencia.

Si el proyecto ya tiene `CLAUDE.md`, no lo reescribas: propone agregar la sección
"Dónde buscar" y lo esencial que falte. Si es muy largo, ofrece (sin insistir)
mover el detalle a la base de conocimiento y dejar la referencia.

Si la persona usa otras herramientas de IA además de Claude Code, ofrece escribir
las instrucciones en `AGENTS.md` y dejar `CLAUDE.md` con una sola línea:
`@AGENTS.md`.

### 2. Protecciones: `.claude/settings.json` y `.claude/starter-guard.json`

- `templates/permissions.json` trae las reglas de permisos de base. Agrégalas a
  `.claude/settings.json` sin tocar lo que ya exista ahí. Ajusta la lista de
  archivos de secretos a los que el proyecto realmente usa.
- `templates/starter-guard.json` es la configuración del guard con sus valores por
  defecto. Cópiala a `.claude/starter-guard.json` para que quede visible y editable.
  Crear o cambiar este archivo pide confirmación a la persona: es lo esperado.
- Explica en simple qué protege cada cosa: publicar pide confirmación; borrar
  carpetas o descartar trabajo pide confirmación; los archivos de secretos no se
  leen.

### 3. Base de conocimiento: `docs/knowledge/`

- `docs/knowledge/README.md` desde `templates/knowledge-README.md`: el índice, una
  línea por entrada.
- `docs/knowledge/decisions/`: una decisión por archivo, desde
  `templates/decision.md`, con nombre `NNNN-short-name.md` (número de cuatro cifras
  y nombre corto en inglés).
- Cada entrada nueva agrega su línea en el índice.
- Poco texto y útil: una idea por entrada, en pocas líneas. No se anota lo que ya
  se ve en el código o en el historial de cambios.

### 4. Archivos ignorados: `.gitignore`

Agrega las líneas de `templates/gitignore` que falten. No quites nada.

### 5. Base de incidencias: `docs/issues/` (solo si se aceptó)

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
3. Ofrece un punto de guardado (un commit) con lo creado. Publicarlo en internet es
   otro paso y siempre pide confirmación.
