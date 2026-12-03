# git-guide

Guía de uso de git y GitHub para Claude Code. Enseña los conceptos en simple, con
analogías, y acompaña el trabajo para que cada cambio vaya en su propia rama y
llegue revisado a producción.

## Qué trae

| Skill | Para qué |
|-------|----------|
| `setup` | Preparar git y GitHub en un proyecto y elegir la forma de trabajar |
| `start` | Empezar un cambio: la rama correcta, y una copia de trabajo si hay paralelo |
| `gather` | Reunir en la rama del cambio el trabajo que los agentes dejaron en sus ramas |
| `finish` | Cerrar un cambio: unir directo o con pedido de revisión, y limpiar |
| `release` | Publicar una versión con su etiqueta |
| `learn` | Entender un concepto o un mensaje de git |
| `rescue` | Arreglar algo que salió mal, sin perder trabajo |

## La forma de trabajar

- La rama principal es producción. Nada se cambia directo ahí.
- Cada cambio va en una rama nueva, con nombre en inglés y un tipo según el
  requerimiento: `feature/`, `bugfix/`, `hotfix/`, `release/`, `integration/` y
  otros.
- Por defecto se usa git-flow: una rama de integración donde se juntan y prueban
  los cambios antes de pasar a producción. Su nombre lo elige cada proyecto.
- Para trabajar en varias cosas a la vez, o con varios agentes, cada rama tiene su
  copia de trabajo: otra carpeta del mismo repositorio.
- Al terminar, la persona elige: unir directo o pedido de revisión en GitHub.

La forma elegida queda en `.claude/git-guide.json`.

## Instalar

```
/plugin install git-guide --marketplace hcarcamovasquez/claude-starter
```

## Qué necesita

`git` y, para GitHub, la herramienta `gh`. La guía revisa que estén y no instala
nada sin preguntar.

## Con el arnés `starter`

Funciona sin él. Si el proyecto lo usa, la rama principal y la de integración se
anotan en `protectedBranches` de `.claude/starter-guard.json`, y guardar directo en
ellas pide confirmación.

## Qué no hace

- No une ni publica sin confirmación.
- No pide ni escribe contraseñas.
- No reescribe la historia que ya se subió.
