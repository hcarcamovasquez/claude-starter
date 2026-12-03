# Las formas de trabajar

Material compartido por todas las skills de la guía. La forma elegida para cada
proyecto queda escrita en `.claude/git-guide.json`:

```json
{ "flow": "git-flow", "main": "main", "integration": "develop" }
```

- `flow`: `git-flow` o `main-only`.
- `main`: el nombre de la rama principal.
- `integration`: el nombre de la rama de integración. Solo con `git-flow`.

Si ese archivo no existe, usa primero la skill `setup`.

## Lo que vale siempre

- **La rama principal es producción.** Nada se cambia directo ahí.
- **Cada cambio va en una rama nueva,** del tipo que corresponda.
- **Los nombres de rama van en inglés,** en minúsculas, con guiones:
  `tipo/descripcion-corta`. Si hay una incidencia, su número va primero:
  `feature/0012-password-screen`.
- **Cada avance se sube a su rama.**
- **Antes de unir, se comprueba.** Y unir se confirma siempre con la persona.

## Tipos de rama

| Tipo | Para qué | Ejemplo |
|------|----------|---------|
| `feature/` | Una funcionalidad nueva | `feature/score-board` |
| `bugfix/` | Arreglar un error que no es urgente | `bugfix/ship-off-screen` |
| `hotfix/` | Arreglar algo urgente que ya está en producción | `hotfix/login-crash` |
| `release/` | Preparar una versión para publicarla (solo `git-flow`) | `release/1.2.0` |
| `integration/` | Juntar varias ramas para probarlas juntas antes de unirlas | `integration/checkout-v2` |
| `refactor/` | Ordenar el código sin cambiar lo que hace | `refactor/input-handling` |
| `docs/` | Solo documentación | `docs/install-guide` |
| `chore/` | Mantención: dependencias, configuración, herramientas | `chore/update-dependencies` |
| `test/` | Agregar o corregir pruebas | `test/collision-cases` |
| `experiment/` | Probar una idea que quizás se descarte | `experiment/new-physics` |

Si el requerimiento no calza con ninguno, elige el más cercano y dilo.

## Forma 1: `git-flow`, con rama de integración

Fuente: la descripción original del modelo, de Vincent Driessen,
https://nvie.com/posts/a-successful-git-branching-model/ (consultada el
2026-12-02). El original llama `master` a la rama principal y `develop` a la de
integración, y nombra las ramas con guion (`release-1.2`); aquí se usa `main` y la
barra (`release/1.2.0`), que es la costumbre actual. El nombre de la rama de
integración lo elige la persona: `develop` es el habitual.

Dos ramas que viven siempre:

- **La principal:** lo que está en producción.
- **La de integración:** donde se juntan los cambios terminados para la próxima
  versión.

| Rama | Sale de | Se une a |
|------|---------|----------|
| `feature/`, `bugfix/` y los demás tipos de trabajo | integración | integración |
| `release/` | integración | principal y también integración |
| `hotfix/` | principal | principal y también integración |

- Al unir una `release/` o un `hotfix/` a la principal, se pone una etiqueta de
  versión.
- Si hay una `release/` abierta, un `hotfix/` se une a esa `release/` en vez de a
  integración.
- Las uniones se hacen con `--no-ff`, para que la historia muestre que esos puntos
  de guardado eran un solo cambio y se pueda deshacer completo.

Cuándo conviene, según su autor: cuando el producto tiene versiones explícitas o
hay que mantener varias a la vez. Para un sitio o aplicación que se publica de
forma continua, él mismo sugiere una forma más simple.

## Forma 2: `main-only`, solo la principal y ramas por cambio

Una sola rama que vive siempre. Toda rama de trabajo sale de la principal y vuelve
a la principal. No hay `release/`: publicar es unir a la principal.

Cuándo conviene: una persona sola o un equipo chico que publica seguido.

## Unir: los dos caminos

En cada unión a la rama principal o a la de integración, la persona elige:

| Camino | Qué es | Cuándo conviene |
|--------|--------|-----------------|
| Unir directo | Se une en el equipo y se sube | Trabajo propio, cambio chico, nadie más revisa |
| Pedido de revisión | Se abre en GitHub, alguien lo revisa y lo aprueba, y se une ahí | Trabajo en equipo, cambio delicado, o cuando se quiere dejar constancia |

Sobre aprobar: GitHub no deja que quien abrió un pedido de revisión lo apruebe
formalmente con su misma cuenta. Quien trabaja solo revisa los cambios en la página
del pedido y lo une él mismo; eso también deja constancia. Si el repositorio exige
una aprobación, tiene que darla otra persona.
