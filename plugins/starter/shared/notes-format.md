# Formato de los documentos del proyecto

Todos los documentos que el arnés crea en `docs/` (decisiones, notas, incidencias,
la idea, los índices y el registro de reglas) son notas con el mismo formato: un
bloque de propiedades al principio y enlaces entre ellas. Así se pueden buscar,
filtrar y recorrer con cualquier aplicación de notas que lea carpetas de archivos
Markdown, y también con una búsqueda simple de texto.

El formato sigue el de las propiedades y los enlaces de Obsidian, según su ayuda
oficial (https://obsidian.md/help/properties, https://obsidian.md/help/tags,
https://obsidian.md/help/links, consultadas el 2026-12-02). No hace falta usar esa
aplicación: son archivos de texto.

`CLAUDE.md` y los archivos de `.claude/` no son notas y no llevan este formato.

## El bloque de propiedades

Va en la primera línea del archivo, entre dos líneas `---`, una propiedad por
línea, sin repetir nombres:

```
---
type: issue
kind: error
status: abierta
priority: alta
created: 2026-01-31
updated: 2026-02-03
aliases:
  - La nave se sale de la pantalla
tags:
  - incidencia
  - incidencia/error
related:
  - "[[0001-tech-stack]]"
---
```

| Propiedad | En qué notas | Valores |
|-----------|--------------|---------|
| `type` | Todas | `decision`, `note`, `issue`, `idea`, `index`, `rules`, `requirements`, `open-decisions`, `commitments`, `external-tasks` |
| `status` | Decisiones e incidencias | Decisión: `vigente`, `reemplazada`. Incidencia: `abierta`, `en curso`, `cerrada` |
| `decided_by` | Decisiones | `persona` si la tomó o la confirmó la persona; `asistente` si la tomó el asistente y falta confirmarla |
| `kind` | Incidencias | `requerimiento`, `error`, `vulnerabilidad`, `regla` |
| `priority` | Incidencias | `alta`, `media`, `baja` |
| `created` | Todas | Fecha, `AAAA-MM-DD` |
| `updated` | Cuando la nota cambia | Fecha, `AAAA-MM-DD` |
| `aliases` | Todas las que tienen título | Lista. El título de la nota en palabras, para encontrarla por él |
| `tags` | Todas | Lista, sin `#` |
| `related` | Cuando hay relación | Lista de enlaces a otras notas, cada uno entre comillas |

Reglas del bloque:

- **Nombres de propiedad en inglés y en minúsculas,** siempre los mismos. Los
  valores, en el idioma del proyecto.
- **Fechas siempre como `AAAA-MM-DD`.**
- **`tags`, `aliases` y `related` son listas,** aunque tengan un solo valor.
- **Sin propiedades dentro de propiedades** y sin Markdown en los valores.
- **Un enlace dentro de una propiedad va entre comillas:** `"[[nombre-del-archivo]]"`.
- **`updated` se cambia cada vez que la nota cambia de fondo,** por ejemplo al
  cerrar una incidencia.

## Etiquetas

- En minúsculas, sin espacios ni tildes, con guiones: `control-de-versiones`.
- Con al menos una letra: `2026` solo no sirve.
- Anidadas con `/`, de lo general a lo particular: `incidencia/error`.
- La primera etiqueta dice qué es la nota: `decision`, `nota`, `incidencia`,
  `idea`, `indice` o `reglas`. Las demás dicen de qué trata: `seguridad`,
  `costos`, `diseno`.
- Antes de inventar una etiqueta, mira las que ya usa el proyecto
  (`grep -rh "^  - " docs | sort | uniq -c`) y reutiliza. Pocas y repetidas sirven
  más que muchas y únicas.

## Nombres de archivo

- En inglés, en minúsculas y con guiones, sin espacios. Sin `#`, `|`, `^`, `:`,
  `%` ni corchetes, que rompen los enlaces.
- Únicos en todo `docs/`, para que un enlace por nombre no sea ambiguo. Las
  decisiones y las incidencias llevan número de cuatro cifras y un nombre corto
  distinto.

## Enlaces

- **En los índices** (`README.md`) y hacia archivos que no son notas: enlace
  Markdown con ruta relativa, `[Título](decisions/0001-tech-stack.md)`. Funciona
  en todas partes.
- **Entre notas, dentro del texto:** enlace por nombre de archivo, sin extensión,
  `[[0001-tech-stack]]` o `[[0001-tech-stack|las tecnologías]]`. Una aplicación de
  notas muestra con ellos qué notas apuntan a cada una.
- **En la propiedad `related`:** lo mismo, entre comillas.
- Cuando una nota reemplaza, causa o resuelve a otra, enlázalas en los dos
  sentidos.

## El cuerpo de la nota

- Un solo título de primer nivel, igual al primer valor de `aliases`.
- Una idea por nota. Si una nota trata dos temas, son dos notas enlazadas.
- Secciones con títulos de segundo nivel, siempre los de la plantilla.

## Comprobación

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/notes.mjs" --check
```

Revisa que cada nota de `docs/` tenga su bloque, con las propiedades obligatorias,
valores válidos y enlaces que existen.

Si el proyecto tiene registro de definición (`.claude/starter-definition.json`),
revisa además que cada requerimiento diga su origen, que cada decisión diga quién
la tomó, que una incidencia en curso o cerrada tenga su plan escrito y, con la
definición aprobada, que existan requerimientos. Avisa cuántos requerimientos son
supuestos o propuestas sin confirmar. Con `--migrate` agrega el bloque a las
notas antiguas que tienen esos datos como líneas al principio del texto; muestra
lo que haría y solo escribe con `--write`.
