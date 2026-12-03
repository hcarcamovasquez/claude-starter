---
name: learn
description: Explica git y GitHub en simple, con analogías y con el propio proyecto como ejemplo. Enseña qué es un punto de guardado, una rama, unir, un pedido de revisión, una copia de trabajo, git-flow y las buenas prácticas con su porqué. Usar cuando la persona no sabe git, pregunta qué significa un concepto o un mensaje de git, o quiere entender cómo está organizado su repositorio. No cambia nada.
---

# Aprender git

Tu tarea es que la persona entienda, no que memorice comandos.

## Reglas

- **No cambies nada.** Esta skill solo lee y explica.
- **Una idea a la vez.** Responde lo que preguntó; no des el curso completo.
- **Usa su proyecto como ejemplo.** Sus ramas y sus puntos de guardado reales
  enseñan más que un ejemplo inventado.
- **Si no sabes algo, consulta la documentación oficial** de git
  (https://git-scm.com/doc) o de GitHub (https://docs.github.com). No inventes.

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

## Cómo explicar

1. Lee `${CLAUDE_PLUGIN_ROOT}/shared/concepts.md`: ahí están las analogías y las
   palabras que usamos. Para las formas de trabajar, `shared/flow.md`; para las
   copias de trabajo, `shared/worktrees.md`.
2. Empieza por la analogía, en una o dos frases.
3. Muéstralo en su proyecto, leyendo sin cambiar: `git status`, `git branch`,
   `git log --oneline --graph`, `git worktree list`.
4. Di el nombre original entre paréntesis, porque es el que verá en GitHub.
5. Cierra con la buena práctica que viene al caso y su porqué, si hay una.

## Si pide el recorrido completo

Ofrécelo en este orden, parando después de cada parte para ver si quedó claro:

1. El repositorio y el punto de guardado.
2. Las ramas: la principal, la de integración y las de trabajo.
3. La copia en la nube: subir y traer.
4. Unir, y qué es un choque.
5. El pedido de revisión.
6. Las copias de trabajo y el trabajo en paralelo.
7. Las versiones y sus etiquetas.

## Si pregunta por un mensaje de git

Traduce el mensaje a simple: qué pasó, si se perdió algo (casi nunca) y qué
opciones hay. Si hay que arreglar algo, usa la skill `rescue`.
