# monorepo-guide

Guía para ordenar un proyecto con varias aplicaciones y paquetes en un mismo
repositorio: qué va en `apps/` y qué en `packages/`, cómo se nombran, dónde viven
las bases de datos, las migraciones y las pruebas.

**No es una recomendación de usar un monorepo.** Se usa cuando el proyecto ya
trabaja así o cuando tú lo elegiste. Y es una guía, no una obligación: cada
proyecto decide qué prácticas sigue.

## Instalar

```
/plugin install monorepo-guide --marketplace hcarcamovasquez/claude-starter
```

Funciona sola, y se complementa con el arnés `starter`.

## Qué trae

| Skill | Para qué | Di algo como... |
|-------|----------|-----------------|
| `setup` | Armar la estructura de un proyecto nuevo u ordenar una que ya existe | "arma la estructura del monorepo" |
| `review` | Revisar la estructura sin cambiar nada | "revisa cómo está ordenado el repo" |

## El criterio, en corto

```
apps/          todo lo que se sirve o se despliega
packages/      lo que otros usan: utilidades, dominio, bases de datos, configuración
migrations/    los cambios de cada base, una carpeta por base
```

- **Se piensa en lo que vendrá.** La forma completa se arma el primer día, aunque
  hoy haya una sola aplicación. Nada queda suelto en la raíz.
- **El dominio aparte.** Los tipos y la lógica del negocio van en un paquete propio,
  no dentro de las apps.
- **Cada base en `packages/db/[base]/`,** con `schemas/` y `queries/` separados en
  archivos por tema.
- **Las migraciones en `migrations/[base]/`.** Nunca sueltas: la ruta dice de qué
  base son.
- **Las pruebas al lado del código.**
- **Nombres:** carpeta corta (`packages/db`) y paquete con prefijo (`@proyecto/db`).
- **Un paquete pide a otro del proyecto con `workspace:*`.**

El detalle está en [`shared/rules.md`](shared/rules.md).

## De dónde sale

Las reglas son experiencia de uso de quien escribió la guía. Los datos de las
herramientas vienen de su documentación oficial, revisada el 2026-12-03. Vale
saberlo: ninguna herramienta recomienda `apps/` como convención, y la documentación
de npm no describe `workspace:*`.

## La comprobación

| Regla | Qué revisa |
|-------|------------|
| `layout` | Existen `apps/` y `packages/`, y el espacio de trabajo los declara |
| `root` | La raíz no tiene código ni dependencias de una pieza |
| `names` | Cada paquete se llama prefijo/carpeta, si el proyecto definió su prefijo |
| `internal` | Un paquete depende de otro del proyecto con `workspace:` |
| `migrations` | Las migraciones van en `migrations/[base]/`, no sueltas ni dentro de un paquete |
| `db` | `packages/db/[base]/` con `schemas/` y `queries/` separados |
| `tests` | Las pruebas van al lado del código, no en carpetas aparte |
| `tools` | Un solo gestor de paquetes, también en los comandos |

```
node scripts/structure-check.mjs [carpeta-del-proyecto]
```

Cada regla se apaga en `.claude/monorepo-guide.json`:

```json
{ "scope": "@proyecto", "rules": { "tests": false } }
```

## Qué no revisa

La comprobación mira carpetas, nombres y archivos de configuración. No lee el
código: que la lógica del negocio esté en el dominio y no en una app lo revisa la
skill `review`.

## Estado

Recién escrita. Las pruebas cubren la comprobación; las skills no se han usado
todavía en un proyecto real.
