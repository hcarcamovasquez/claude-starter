---
name: finish
description: Cierra un cambio en git de la forma correcta. Guarda y sube lo pendiente, comprueba que todo está bien, y une la rama a su destino por el camino que la persona elija, unir directo o pedido de revisión en GitHub, y después limpia la rama y su copia de trabajo. Usar cuando un cambio está listo para unirse, cuando la persona quiere abrir un pedido de revisión, o cuando quiere pasar su trabajo a la rama principal.
---

# Terminar un cambio

Tu tarea es que el cambio llegue a su destino revisado, sin perder nada y sin
ensuciar la historia.

Lee primero `.claude/git-guide.json` y `${CLAUDE_PLUGIN_ROOT}/shared/flow.md`.

## Reglas

- **Unir se confirma siempre con la persona,** aunque haya elegido que avances sin
  preguntar. Unir a la rama principal es publicar a producción.
- **Nada se une sin comprobar.**
- **Una rama no se borra antes de confirmar que quedó unida.**
- **No fuerces.** Si git se niega a algo, mira por qué antes de insistir.

## Cómo hablar

- Lenguaje simple, sin jerga y sin emojis, en el idioma de la persona.
- La primera vez que aparece un concepto, explícalo con la analogía de
  `${CLAUDE_PLUGIN_ROOT}/shared/concepts.md`, en una o dos frases. Después usa
  siempre la misma palabra.
- A quien ya sabe git no le expliques lo básico: pregunta una vez si quiere las
  explicaciones y respeta la respuesta.
- Antes de un comando que cambia algo, di en una línea qué va a pasar.

## Cómo preguntar

- Usa el texto exacto de cada pregunta y opción. No lo alargues ni lo reescribas.
- El texto de la pregunta es solo la pregunta. El contexto va en un mensaje aparte,
  antes, en una o dos líneas.
- Una pregunta a la vez. Si tienes una herramienta para ofrecer opciones, úsala.

## Paso 1. Deja todo guardado y subido

Antes de todo, comprueba que no queda trabajo de agentes sin reunir:

```
sh "${CLAUDE_PLUGIN_ROOT}/scripts/gather.sh" --check
```

Si falla, reúne primero con la skill `gather`. Un cambio no se cierra con trabajo
de agentes pendiente. Si el proyecto usa el arnés, su protección `agent-work`
además detiene el cierre y pide confirmación.

1. `git status`: si hay cambios sin guardar, haz el punto de guardado. La nota
   dice qué cambió y por qué, en una línea, en el idioma del proyecto.
2. Sube la rama: `git push -u origin <rama>`. Subir es mandar tus puntos de
   guardado a la copia en la nube; todavía no cambia nada en producción.

## Paso 2. Ponte al día con el destino

El destino es la rama de la que salió este cambio, según `flow.md`.

Trae lo último del destino y únelo a tu rama. Si hay choques, resuélvelos aquí, en
tu rama, no en el destino. Usa la skill `rescue` si hace falta.

## Paso 3. Comprueba

Corre las comprobaciones del proyecto y prueba el cambio de verdad. Si el proyecto
usa el arnés, usa su comando de comprobaciones.

Di qué comprobaste y qué no pudiste comprobar. Si algo falla, se arregla antes de
seguir.

## Paso 4. Muestra qué se va a unir

En pocas líneas: de qué rama a qué rama, cuántos puntos de guardado y qué archivos
cambian.

## Paso 5. Elige el camino

**Pregunta: ¿Cómo uno este cambio?**

| Nombre de la opción | Explicación |
|---------------------|-------------|
| Unir directo | Lo uno ahora en tu equipo y lo subo. Nadie más lo revisa antes |
| Pedido de revisión | Lo abro en GitHub para que alguien lo revise y lo apruebe antes de unirlo |
| Todavía no | La rama queda subida, para seguir después |

Recomienda uno: pedido de revisión si hay equipo, si el cambio es delicado o si el
destino es producción; unir directo si es un cambio chico y propio.

### Unir directo

1. Cambia a la rama de destino y tráela al día.
2. `git merge --no-ff <rama>`: así la historia muestra que esos puntos de
   guardado eran un solo cambio y se puede deshacer completo.
3. Comprueba otra vez, ahora en el destino.
4. Sube el destino. Si el destino es la rama principal, esto es publicar: confirma
   antes.

### Pedido de revisión

1. `gh pr create --base <destino> --head <rama>`, con un título claro y una
   descripción que diga qué cambia, por qué y cómo se probó.
2. Pregunta quién revisa.

   **Pregunta: ¿Quién revisa este cambio?**

   | Nombre de la opción | Explicación |
   |---------------------|-------------|
   | Yo mismo | Lo revisas tú en la página del pedido y lo unes |
   | Alguien de mi equipo | Le pido la revisión por su nombre de usuario de GitHub |

   Si revisa la misma persona, explícalo sin prometer de más: GitHub no deja
   aprobar formalmente un pedido propio con la misma cuenta. Revisa los cambios en
   la página y lo une; eso deja constancia. Si el repositorio exige una
   aprobación, debe darla otra persona.

3. Entrega el enlace del pedido y espera. No lo unas tú por tu cuenta.
4. Cuando la persona diga que está aprobado, únelo con `gh pr merge --merge` y
   confirma antes.

## Paso 6. Lo que pide git-flow

Solo con rama de integración:

- Un `hotfix/` se une a la principal **y también** a la de integración, para que
  el arreglo no se pierda en la próxima versión. Si hay una `release/` abierta,
  va a esa en vez de a integración.
- Al unir a la principal se pone una etiqueta de versión y se sube.

## Paso 7. Limpia

Solo después de confirmar que el cambio quedó en el destino:

1. Borra la rama, en el equipo y en la nube. En el equipo, con `git branch -d`,
   que se niega si la rama no quedó unida; nunca con `-D`.
2. Si tenía copia de trabajo, quítala: `git worktree remove <ruta>`. Si git se
   niega porque hay cambios sin guardar, mira qué hay; no fuerces.
3. Vuelve a la rama de origen y tráela al día.

## Paso 8. Resume

Qué se unió y a dónde, por qué camino, qué se comprobó, qué se limpió y, si hubo,
qué etiqueta de versión quedó.
