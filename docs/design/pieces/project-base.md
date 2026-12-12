# Piezas: `new-project`, `adopt-project` y la base del arnés

Decididas y construidas el 2026-12-02. Los flujos están en `../usage-moments.md`
(momentos 3 y 4).

## Qué se crea en el proyecto

| Archivo | Para qué |
|---------|----------|
| `CLAUDE.md` | Instrucciones del proyecto |
| `.claude/settings.json` | Reglas de permisos |
| `.claude/starter-guard.json` | Configuración del `guard` y lista de comprobaciones |
| `docs/rules.md` | Registro de reglas y el mecanismo de cada una |
| `docs/knowledge/README.md` | Índice de la base de conocimiento |
| `docs/knowledge/decisions/` | Una decisión por archivo |
| `.gitignore` | Deja fuera secretos y ajustes personales |
| `docs/issues/` | Incidencias; solo si la persona acepta |

Todo va al nivel Proyecto, porque describe al proyecto y no a la persona. Una
excepción personal va al nivel Local.

## `CLAUDE.md` es pequeño y no tiene reglas

Se carga en cada conversación, así que contiene solo lo puntual y referencias:

- Qué es el proyecto y lo esencial para trabajar.
- Una tabla "Dónde buscar": un mapa del tipo "si necesitas tal cosa, ve a tal
  parte". No es el índice de la base de conocimiento; ese vive en su propio archivo.
- Cada vez que el arnés crea una pieza nueva, agrega su fila en "Dónde buscar".
- Máximo unas 40 líneas.
- **No contiene reglas,** porque un texto ahí es débil y manipulable. Las reglas
  viven en `docs/rules.md`, cada una con el mecanismo que la hace cumplir (ver
  `../cross-cutting-rules.md`).

`AGENTS.md` se ofrece solo si la persona usa otras herramientas de IA.

## Cómo está armado en el plugin

- `shared/harness-base.md`: el procedimiento para crear la base. Lo usan las dos
  skills, así no se duplica.
- `shared/templates/`: las plantillas de cada archivo.
- `skills/new-project/` y `skills/adopt-project/`: los flujos, con los textos de
  las preguntas fijos.
- `skills/explore/` (Haiku, corre aparte): lee un proyecto a partir de
  `scripts/project-scan.mjs` y devuelve un resumen con formato fijo, incluido el
  nivel por área. No lee secretos. Antes era el subagente `explorer`.
- `skills/research/` (Sonnet, corre aparte): investiga en fuentes oficiales y
  devuelve fichas con fuente y fecha. No recomienda. Antes era el subagente
  `researcher`.

## Preguntas de `new-project`

Diez, con texto fijo, de a una, y se saltan las que ya tienen respuesta. Quien ya
sabe con qué quiere trabajar toma un atajo: confirma sus tecnologías y solo se le
pregunta lo necesario para el presupuesto.

## Ofertas de `adopt-project`

Cinco, cada una con las opciones "Sí", "No" y "Muéstrame primero". La comparación
de reglas ofrece "Mantener la mía", "Usar la del arnés" y "Combinar".

## Probado

- El validador oficial aprueba el plugin.
- El subagente `explorer` se probó en un proyecto pequeño de prueba: devolvió el
  resumen en el formato pedido, no abrió el archivo de secretos y avisó que ese
  archivo no estaba ignorado por el control de versiones.

## Primera prueba real de `new-project`

2026-12-02, con un juego pequeño. El flujo funcionó de principio a fin. Lo que se
corrigió después:

- "Aprender haciendo" se describe tal cual: el estilo `Learning` deja partes del
  código para que las escriba la persona. Antes se ofrecía como "te enseño
  mientras trabajamos" y sorprendía.
- La skill ahora guarda lo que la persona quiere construir en
  `docs/knowledge/idea.md` y ofrece anotar lo que falta como incidencias. Antes
  quedaba solo en la conversación.
- Los datos propios del equipo de la persona van al nivel Local, no a `CLAUDE.md`.
- Se revisa lo que genera la herramienta oficial contra la decisión tomada.

Hallazgo mayor: al terminar la skill, el trabajo siguiente quedó sin arnés (sin
plan, sin registro, sin comprobar en el navegador, sin punto de guardado). Lo
resuelve la skill `work`.

## Sin probar

- Los flujos completos de `new-project` y `adopt-project` en una conversación real.
- La skill `research`.
- La sintaxis de las reglas de permisos de `templates/permissions.json` en uso real.
