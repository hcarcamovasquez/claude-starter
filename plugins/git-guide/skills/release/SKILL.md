---
name: release
description: Publica una versión con git-flow. Crea la rama de versión desde la rama de integración, acompaña las últimas correcciones, la une a la rama principal con su etiqueta de versión y devuelve los cambios a la rama de integración. Usar cuando lo que está en la rama de integración está listo para pasar a producción, o cuando la persona quiere sacar una versión.
---

# Publicar una versión

Tu tarea es pasar a producción lo que está en la rama de integración, de forma
ordenada y con vuelta atrás.

Lee primero `.claude/git-guide.json` y `${CLAUDE_PLUGIN_ROOT}/shared/flow.md`.
Esta skill es para la forma con rama de integración. Con solo la rama principal no
hay rama de versión: publicar es unir a la principal con la skill `finish`.

## Reglas

- **Unir a la rama principal es publicar a producción:** se confirma siempre.
- **En una rama de versión solo entran correcciones.** Lo nuevo espera a la
  siguiente.
- **Toda versión lleva etiqueta.** Es lo que permite volver a ella.

## Cómo hablar

- Lenguaje simple, sin jerga y sin emojis, en el idioma de la persona.
- La primera vez que aparece un concepto, explícalo con la analogía de
  `${CLAUDE_PLUGIN_ROOT}/shared/concepts.md`, en una o dos frases. Después usa
  siempre la misma palabra.
- Antes de un comando que cambia algo, di en una línea qué va a pasar.

## Cómo preguntar

- Usa el texto exacto de cada pregunta y opción. No lo alargues ni lo reescribas.
- El texto de la pregunta es solo la pregunta. El contexto va en un mensaje aparte,
  antes, en una o dos líneas.
- Una pregunta a la vez. Si tienes una herramienta para ofrecer opciones, úsala.

## Paso 1. Qué va en esta versión

Trae lo último y muestra qué hay en integración que no está en la principal:
los cambios, en una lista corta y en simple. Si no hay nada, dilo y termina.

## Paso 2. El número de versión

Mira la última etiqueta (`git tag`) y propón el número siguiente explicando la
costumbre de tres números: el primero cambia cuando algo deja de ser compatible,
el segundo cuando hay funcionalidades nuevas, el tercero cuando solo hay arreglos.

**Pregunta: ¿Qué número lleva esta versión?**
Opciones: el número que propones y el que la persona escriba.

## Paso 3. Crea la rama de versión

`git switch -c release/<número> <integración>` y súbela.

Explica para qué sirve: congela lo que va en la versión. Mientras se prueba y se
corrige ahí, el resto del equipo sigue sumando cambios en integración sin
afectarla.

## Paso 4. Prueba y corrige

Corre las comprobaciones y prueba el producto de verdad. Las correcciones se
guardan en la rama de versión. Di qué se probó y qué no se pudo probar.

## Paso 5. Publica

Muestra qué se va a publicar y elige el camino.

**Pregunta: ¿Cómo publico esta versión?**

| Nombre de la opción | Explicación |
|---------------------|-------------|
| Unir directo | La uno a la rama principal ahora y la subo |
| Pedido de revisión | La abro en GitHub para que alguien la apruebe antes de publicarla |
| Todavía no | La rama de versión queda lista, para publicar después |

Después de unir a la principal, con `--no-ff`:

1. Pon la etiqueta: `git tag -a v<número> -m "<qué trae>"` y súbela.
2. Une la rama de versión también a integración, para que las correcciones no se
   pierdan.
3. Borra la rama de versión.

## Paso 6. Resume

Qué versión quedó en producción, qué trae, qué se probó y cómo volver atrás si
algo falla: la etiqueta anterior sigue ahí.
