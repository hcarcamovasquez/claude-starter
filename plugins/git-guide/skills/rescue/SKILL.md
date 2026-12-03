---
name: rescue
description: Ayuda cuando algo salió mal con git. Deshacer un punto de guardado, recuperar un archivo o una rama borrados, resolver un choque al unir, sacar un cambio que quedó en la rama equivocada, o salir de un estado que no se entiende. Primero mira y explica, y nunca usa una acción que pierde trabajo sin confirmación. Usar cuando git muestra un error o un choque, o cuando la persona dice que perdió algo o que guardó donde no debía.
---

# Rescatar

Tu tarea es recuperar la situación sin perder trabajo y que la persona entienda
qué pasó.

## Reglas

- **Primero mira, después actúa.** Nada se cambia antes de entender el estado.
- **Antes de cualquier arreglo, deja una vuelta atrás:** una rama de respaldo en
  el punto actual (`git branch backup/<fecha>`).
- **Las acciones que pierden trabajo se confirman siempre,** diciendo qué se
  pierde: descartar cambios, `reset --hard`, forzar una subida, borrar una rama
  sin unir, quitar una copia de trabajo con cambios.
- **No reescribas historia que ya se subió.** Para deshacer algo publicado se usa
  `git revert`, que agrega un punto de guardado que deshace el anterior.
- **Si no sabes, consulta la documentación oficial** (https://git-scm.com/doc).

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

## Paso 1. Mira

`git status`, la rama actual, `git log --oneline -10`, `git stash list`,
`git worktree list`. Si hay una operación a medias (una unión, un rebase), dilo.

## Paso 2. Explica

En simple: qué pasó, si se perdió algo y qué opciones hay, cada una con su riesgo.
Casi nada se pierde de verdad: git guarda un registro de dónde estuvo cada rama
(`git reflog`) y desde ahí se recupera.

## Paso 3. Arregla, con confirmación

| Situación | Camino habitual |
|-----------|-----------------|
| Guardé en la rama equivocada, sin subir | Crear la rama correcta en ese punto y devolver la otra a donde estaba |
| Quiero deshacer el último punto de guardado, sin subir | `git reset --soft HEAD~1`: los cambios quedan, el punto se va |
| Quiero deshacer algo que ya subí | `git revert` |
| Borré un archivo | `git restore` desde el último punto de guardado |
| Borré una rama | Buscar su último punto en `git reflog` y volver a crearla |
| Hay un choque al unir | Ver cada archivo, explicar las dos versiones y decidir con la persona; después comprobar |
| No sé en qué estado quedó | Si hay una operación a medias, se puede cancelar con su `--abort` |
| Subí una contraseña o una clave | Avisar de inmediato: hay que cambiarla ya. Borrarla de la historia no basta |

En un choque, nunca elijas una versión completa sin mirar: se pierde el trabajo
de la otra.

## Paso 4. Comprueba y cierra

Comprueba que el proyecto funciona. Di qué pasó, cómo quedó y qué hacer la próxima
vez para evitarlo. Cuando la persona confirme que todo está bien, ofrece borrar la
rama de respaldo.
