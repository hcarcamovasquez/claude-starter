---
name: start
description: Empieza un cambio de la forma correcta en git. Elige el tipo de rama según el requerimiento (funcionalidad, arreglo, arreglo urgente, integración y otros), la crea desde la rama que corresponde con un nombre en inglés, y crea una copia de trabajo aparte cuando hay trabajo en paralelo o agentes. Usar antes de empezar cualquier cambio en un proyecto con git, cuando llega algo urgente, o cuando se quiere trabajar en dos cosas a la vez.
---

# Empezar un cambio

Tu tarea es que todo cambio empiece en su propia rama, salida del lugar correcto.

Lee primero `.claude/git-guide.json` y `${CLAUDE_PLUGIN_ROOT}/shared/flow.md`.
Si el primero no existe, usa la skill `setup`.

## Reglas

- **Nunca se empieza un cambio en la rama principal ni en la de integración.**
- **Una rama, un cambio.** Si el pedido trae dos cosas distintas, son dos ramas.
- **Nombres en inglés,** con la forma `tipo/descripcion-corta`.
- **No pierdas trabajo.** Si hay cambios sin guardar, se resuelve eso primero.

## Cómo hablar

- Lenguaje simple, sin jerga y sin emojis, en el idioma de la persona.
- La primera vez que aparece un concepto, explícalo con la analogía de
  `${CLAUDE_PLUGIN_ROOT}/shared/concepts.md`, en una o dos frases. Después usa
  siempre la misma palabra.
- A quien ya sabe git no le expliques lo básico: pregunta una vez si quiere las
  explicaciones y respeta la respuesta.
- Antes de un comando que cambia algo, di en una línea qué va a pasar.

## Cómo preguntar

- Usa el texto exacto de cada pregunta y opción. No lo alargues ni lo reescribas.
- El texto de la pregunta es solo la pregunta. El contexto va en un mensaje aparte,
  antes, en una o dos líneas.
- Una pregunta a la vez. Si tienes una herramienta para ofrecer opciones, úsala.

## Paso 1. Mira dónde estás

`git status` y la rama actual.

- **Hay cambios sin guardar:** di cuáles son y pregunta.

  **Pregunta: ¿Qué hago con los cambios sin guardar?**

  | Nombre de la opción | Explicación |
  |---------------------|-------------|
  | Son de este trabajo | Se van conmigo a la rama nueva |
  | Guardarlos donde están | Hago un punto de guardado en la rama actual antes de cambiar |
  | Dejarlos aparte | Quedan en un cajón, para retomarlos después |

- **Ya estás en una rama de trabajo** y el pedido es parte de lo mismo: sigue ahí.

## Paso 2. Elige el tipo de rama

Según el requerimiento, con la tabla de tipos de `flow.md`. Di cuál elegiste y por
qué, en una línea. No preguntes si es evidente.

Con rama de integración, de dónde sale cada una:

- `hotfix/`: de la principal, porque arregla lo que está en producción.
- `release/`: de la de integración. Para eso está la skill `release`.
- Todas las demás: de la de integración.

Con solo la principal, todas salen de la principal.

## Paso 3. Trae lo último

Si hay copia en la nube, actualiza la rama de origen antes de crear la nueva
(`git fetch` y traer la rama de origen). Partir de una versión vieja es la causa
más común de choques.

## Paso 4. ¿Carpeta actual o copia de trabajo?

Lee `${CLAUDE_PLUGIN_ROOT}/shared/worktrees.md`.

Usa una copia de trabajo si hay otro trabajo abierto en esta carpeta, si se van a
lanzar agentes que escriben archivos, o si esto es urgente y lo abierto no se puede
dejar. Si no, basta la rama. Si hay duda, pregunta.

**Pregunta: ¿Dónde trabajo este cambio?**

| Nombre de la opción | Explicación |
|---------------------|-------------|
| En esta carpeta | Cambio de rama aquí mismo. Lo normal para un solo trabajo a la vez |
| En una copia de trabajo | Otra carpeta para esta rama. Permite seguir con lo otro en paralelo |

## Paso 5. Crea la rama

- En esta carpeta: `git switch -c <tipo>/<nombre> <rama-de-origen>`
- En una copia: `git worktree add .claude/worktrees/<nombre> -b <tipo>/<nombre> <rama-de-origen>`,
  después de comprobar que `.claude/worktrees/` está en la lista de ignorados.

Con una copia de trabajo, di con claridad:

- la ruta de la carpeta nueva;
- que para trabajar ahí en paralelo se abre otra conversación de Claude Code dentro
  de esa carpeta;
- que hay que preparar el entorno en la copia: instalar dependencias y poner los
  secretos, que no se copian solos.

## Paso 6. Di qué sigue

En dos o tres líneas: en qué rama y carpeta quedó el trabajo, de dónde salió y a
dónde volverá. Mientras se trabaja, cada avance es un punto de guardado y se sube a
su rama. Para cerrar el cambio, la skill `finish`.

Si el proyecto usa el arnés, el trabajo sigue con su flujo normal dentro de esta
rama.

## Trabajo con agentes y subagentes

- Cada agente que escribe archivos trabaja en su propia copia y su propia rama.
- Su copia no nace de la rama del cambio y su trabajo **no llega solo** a ella.
  Por eso el encargo de cada agente lleva el texto de la skill `gather`: partir de
  la rama del cambio, guardar en su rama, ponerse al día antes de entregar, y no
  unir ni subir.
- Reparte los archivos: dos agentes no tocan el mismo.
- **Apenas un agente entrega, reúne su rama** con la skill `gather`. No esperes al
  final.
- `finish` no cierra un cambio mientras quede trabajo de agentes sin reunir.
