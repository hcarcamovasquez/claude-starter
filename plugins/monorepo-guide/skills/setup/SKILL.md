---
name: setup
description: Arma u ordena la estructura de un monorepo. Propone el árbol de carpetas con apps, packages, bases de datos y migraciones pensando en lo que el proyecto va a necesitar después, lo muestra antes de crear nada y deja una comprobación de la estructura. Usar cuando un proyecto nuevo va a tener varias aplicaciones o paquetes en un mismo repositorio porque la persona lo eligió, o cuando un monorepo que ya existe está desordenado y hay que ordenarlo.
---

# Armar u ordenar un monorepo

Tu tarea es que la estructura quede bien desde el primer día, aprobada por la
persona antes de crear una sola carpeta, y que después se compruebe sola.

Lee `${CLAUDE_PLUGIN_ROOT}/shared/rules.md` antes de empezar.

## Reglas

- **Esta guía se usa solo si el proyecto ya es un monorepo o la persona eligió
  trabajar así.** No la uses para proponer un monorepo frente a otras formas.
- **Es una guía, no una obligación.** La persona puede seguirla completa, en parte
  o apartarse. Cuando se aparte, dile el riesgo una vez y respeta su decisión.
- **Los detalles de cada herramienta se consultan en su documentación oficial al
  momento.** Si no encuentras un dato, dilo.
- **Habla en simple,** sin jerga y sin emojis.
- **No dejes a la persona pensando.** Propón tú y pregunta solo lo que le toca
  decidir a ella, de a una pregunta.

## Paso 1. Mira lo que hay y lo que vendrá

- Si el proyecto tiene requerimientos escritos, léelos: de ahí sale qué
  aplicaciones, qué bases de datos y qué paquetes va a necesitar, hoy y después.
- Si ya hay código, corre la comprobación sin cambiar nada:
  `node "${CLAUDE_PLUGIN_ROOT}/scripts/structure-check.mjs"`
- Mira qué gestor de paquetes usa el proyecto. Si no hay ninguno elegido, es una
  decisión de la persona: muéstrale las opciones con el procedimiento del proyecto
  para comparar. No elijas tú.

## Paso 2. Acuerda qué prácticas seguir

Cuenta en pocas líneas la forma que propone la guía. Pregunta solo lo necesario:

1. El prefijo de los nombres. Propón uno a partir del nombre del proyecto.
2. Si hay alguna práctica de la guía que no quiera seguir.

Guarda lo acordado en `.claude/monorepo-guide.json`:

```json
{ "scope": "@proyecto", "rules": { "tests": true } }
```

Las reglas que se pueden apagar con `false`: `layout`, `root`, `names`,
`internal`, `migrations`, `db`, `tests` y `tools`.

## Paso 3. Propón el árbol

Muéstralo completo, con una línea por carpeta que diga para qué es. Incluye lo que
todavía no existe pero los requerimientos ya anuncian, marcado como "más adelante".

Antes de mostrarlo, revisa:

- ¿Cada cosa que se sirve o se despliega tiene su app?
- ¿La lógica del negocio y sus tipos están en el dominio y no dentro de una app?
- ¿Cada base de datos tiene su carpeta en `packages/db/` con `schemas/` y
  `queries/`, y la suya en `migrations/`?
- ¿Queda algo en la raíz que es de una sola pieza?
- ¿Algún nombre de carpeta, leído solo, no dice de quién es?

**Pregunta: ¿Creo esta estructura?**
Opciones: "Sí", "Quiero cambiar algo" y "No".

## Paso 4. Créala o propón cómo ordenar

**Proyecto nuevo.** Crea la estructura aprobada siguiendo la documentación oficial
del gestor de paquetes elegido, que consultas en el momento. Crea solo las apps y
los paquetes que se van a usar ya; los de "más adelante" quedan anotados en la
decisión, no como carpetas vacías.

**Proyecto que ya existe.** No muevas nada todavía. Muestra qué se mueve a dónde,
en una tabla, y qué puede romperse al moverlo. Mover archivos es un cambio grande:
se hace por partes, con las comprobaciones corriendo entre una y otra, y con la
aprobación de la persona para cada parte.

## Paso 5. Deja la comprobación y la decisión

1. Corre `node "${CLAUDE_PLUGIN_ROOT}/scripts/structure-check.mjs"` y muestra el
   resultado.
2. Si el proyecto usa el arnés `starter`:
   - regístrala entre sus comprobaciones, con
     `node "{{plugin:monorepo-guide}}/scripts/structure-check.mjs"`. Es parte de
     seguir la guía: lo que la persona no quiera revisar se apaga en la
     configuración de la guía, no dejando la comprobación fuera;
   - anota en `rootEntries` de `.claude/starter-guard.json` lo que puede haber en
     la raíz;
   - guarda la estructura como una decisión, con su porqué.

## Al terminar

Di qué quedó creado, qué quedó para más adelante y qué no pudiste comprobar.
