# Copias de trabajo: trabajar en paralelo

Una copia de trabajo (worktree) es otra carpeta del mismo repositorio, con otra
rama abierta. Comparte la historia, pero sus archivos son independientes.

**Para qué sirve:** tener varias conversaciones de Claude Code a la vez, cada una
en su rama y en su carpeta, sin que una pise los archivos de la otra. Con una sola
carpeta, dos conversaciones se estorban; con una copia por rama, trabajan en
paralelo.

Antes de usar algo de esta página, confirma en la documentación oficial que sigue
vigente: https://code.claude.com/docs/en/worktrees (consultada el 2026-12-02).

## Cuándo crear una

- Hay otra conversación u otro trabajo abierto en la carpeta principal.
- Se van a lanzar varios agentes o subagentes que escriben archivos.
- Llega algo urgente y no se quiere dejar a medias lo que está abierto.

Para un solo trabajo a la vez no hace falta: basta con la rama.

## Crear una copia para una rama

Desde la carpeta principal del proyecto:

```
git worktree add .claude/worktrees/<nombre> -b <tipo>/<nombre> <rama-de-origen>
```

- La carpeta `.claude/worktrees/` debe estar en la lista de ignorados.
- Después se abre una conversación nueva de Claude Code dentro de esa carpeta.
- Una copia nueva parte sin dependencias instaladas ni archivos ignorados: hay que
  preparar el entorno ahí (instalar dependencias, poner los secretos).
- Una rama solo puede estar abierta en una copia a la vez.

## Lo que hace Claude Code por su cuenta

- `claude --worktree <nombre>` crea la copia en `.claude/worktrees/<nombre>/` con
  una rama llamada `worktree-<nombre>`. Ese nombre no sigue los tipos de la guía:
  para un trabajo que se va a unir, crea la copia con el comando de arriba, o
  renombra la rama antes de subirla (`git branch -m <tipo>/<nombre>`).
- Un subagente con aislamiento de copia de trabajo recibe su propia copia y su
  propia rama. La copia nace de la rama por defecto, no de la rama del cambio:
  el agente debe partir de la rama del cambio con `git reset --hard <rama>`. Si no cambió nada, se limpia sola. Si cambió algo, sus puntos de
  guardado quedan en esa rama y **no llegan solos** a la rama del trabajo: la
  documentación no describe una unión automática. Para eso está la skill
  `gather`, que los reúne con el programa `scripts/gather.sh`.

## Limpiar

```
git worktree list
git worktree remove .claude/worktrees/<nombre>
```

- Se quita la copia después de unir su rama, nunca antes.
- Si tiene cambios sin guardar, git se niega a quitarla. No fuerces: mira primero
  qué hay.
