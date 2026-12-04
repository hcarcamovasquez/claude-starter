---
name: setup
description: Prepara la guía de diseño en un proyecto que ya tiene un estilo, o que empieza a tenerlo. Comprueba que el estilo esté escrito para las personas y para el programa, y registra la comprobación de estilo para que corra antes de cada punto de guardado. Usar cuando el arnés avisa que la guía de diseño está sin preparar, o cuando un sitio ya tiene un estilo y no está protegido.
---

# Preparar la guía de diseño

Tu tarea es que el estilo decidido quede protegido por una comprobación, no solo
escrito.

## Reglas

- **Lenguaje simple,** sin jerga y sin emojis, en el idioma de la persona.
- **La persona decide** si el proyecto sigue esta guía. Si no quiere, anota
  `design-guide` en `ignoredGuides` de `.claude/starter-guard.json`.

## Paso 1. Mira qué hay

- Si no hay estilo decidido (no existe `docs/design/style.md`), usa la skill
  `define`. Esa skill termina registrando la comprobación.
- Si existe la nota pero falta `.claude/design-guide.json`, créalo a partir de la
  nota y del archivo de `tokens`, como dice `${CLAUDE_PLUGIN_ROOT}/shared/style-file.md`.
  Los nombres de los colores van en inglés, los mismos que en `tokens`. Si en
  `tokens` están en otro idioma, propón renombrarlos.

## Paso 2. Corre la comprobación

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/style-check.mjs"
```

Si marca algo, dile a la persona qué y propón arreglarlo con la skill `build`.

## Paso 3. Regístrala

Sigue el paso 6 de la skill `define`: agrega a `checks` de
`.claude/starter-guard.json` la comprobación "Estilo" con este comando, tal cual:

```
node "{{plugin:design-guide}}/scripts/style-check.mjs"
```

Ese archivo está protegido: antes de escribirlo, dile a la persona que va a ver
una ventana de permiso y para qué es.

## Paso 4. Resume

Qué quedó protegido, qué se comprueba solo antes de cada guardado y qué se sigue
mirando a ojo, con la skill `review` y la comprobación visual
(`scripts/page-check.mjs`).
