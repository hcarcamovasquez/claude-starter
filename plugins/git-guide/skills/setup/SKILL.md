---
name: setup
description: Prepara un proyecto para trabajar bien con git y GitHub. Revisa que git y gh estén instalados y con la identidad y la sesión listas, crea el repositorio si falta, ayuda a elegir la forma de trabajar con ramas (git-flow con rama de integración, o solo la rama principal) y la deja escrita y protegida. Usar al empezar a usar git en un proyecto, al crear el repositorio en GitHub, o cuando la persona quiere ordenar cómo trabaja con ramas.
---

# Preparar git y GitHub

Tu tarea es dejar el proyecto listo para trabajar con una rama por cambio, y que la
persona entienda qué quedó y por qué.

## Reglas

- **No instales nada sin preguntar.** Si falta `git` o `gh`, di cómo se instala
  según su documentación oficial, y que lo haga la persona.
- **Nunca pidas ni escribas una contraseña o un token.** El inicio de sesión de
  GitHub lo hace la persona en su terminal.
- **No reescribas la historia** de un repositorio que ya existe.
- **Publicar se confirma.** Crear el repositorio en GitHub y subir es publicar.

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

## Paso 1. Revisa lo que hay

Comprueba, sin cambiar nada:

1. `git --version` y `gh --version`.
2. La identidad: `git config user.name` y `git config user.email`.
3. La sesión de GitHub: `gh auth status`.
4. Si la carpeta ya es un repositorio, en qué rama está, si tiene cambios sin
   guardar y si tiene copia en la nube (`git remote -v`).

Cuenta en pocas líneas qué encontraste y qué falta.

- Falta la identidad: pide el nombre y el correo, y ponlos con `git config`.
  Pregunta si valen para todos sus proyectos o solo para este.
- Falta la sesión: pídele que ejecute `gh auth login` en su terminal y espere.

## Paso 2. El repositorio

- **Si no hay repositorio:** explica qué es, créalo con `git init -b main`,
  comprueba la lista de ignorados (que incluya secretos y `.claude/worktrees/`) y
  haz el primer punto de guardado.
- **Si hay repositorio sin copia en la nube,** explícalo y pregunta.

  **Pregunta: ¿Creo la copia en GitHub?**

  | Nombre de la opción | Explicación |
  |---------------------|-------------|
  | Privada | Solo tú y quienes invites pueden verla |
  | Pública | Cualquiera puede ver el código |
  | Todavía no | El proyecto queda solo en tu equipo |

  Se crea con `gh repo create`. Antes, comprueba que la historia no tenga
  secretos guardados; si los tiene, detente y avisa.

## Paso 3. Elige la forma de trabajar

Lee `${CLAUDE_PLUGIN_ROOT}/shared/flow.md`. Explica las dos formas en simple,
con la analogía del libro impreso y la mesa de armado, y recomienda una:

- Por defecto, con rama de integración: es la forma que enseña esta guía.
- Solo la principal, si es una persona sola con un proyecto chico que no necesita
  probar los cambios juntos antes de publicar.

**Pregunta: ¿Cómo quieres trabajar con las ramas?**

| Nombre de la opción | Explicación |
|---------------------|-------------|
| Con rama de integración | La forma conocida como git-flow: los cambios se juntan y se prueban en una rama aparte antes de pasar a producción |
| Solo la rama principal | Cada cambio sale de la principal y vuelve a ella cuando está listo |

Con rama de integración, pregunta su nombre.

**Pregunta: ¿Cómo se llama la rama de integración?**
Opciones: "develop", que es el nombre habitual en git-flow, y la que la persona
escriba, por ejemplo la que ya usa su equipo.

Si el proyecto ya usa una, se conserva esa.

## Paso 4. Déjalo escrito y protegido

1. Escribe `.claude/git-guide.json` con `flow`, `main` e `integration`.
2. Con rama de integración: créala desde la principal si no existe, y súbela si
   hay copia en la nube y la persona confirma.
3. **Protección.** Una regla sin mecanismo es solo texto. Si el proyecto usa el
   arnés (existe `.claude/starter-guard.json`), agrega la rama principal, y la de
   integración si la hay, a `protectedBranches`: desde ahí, guardar directo en
   ellas pide confirmación. Ese archivo está protegido: la persona verá un pedido
   de confirmación. Si el proyecto no usa el arnés, dilo: la regla queda como
   orientación.
4. Si hay copia en GitHub y trabaja más de una persona, ofrece además proteger la
   rama principal en GitHub para que exija un pedido de revisión. Consulta antes
   la documentación oficial de GitHub sobre protección de ramas; no lo hagas sin un
   sí.
5. Si existe base de conocimiento, anota la decisión en
   `docs/knowledge/decisions/`: qué forma se eligió y por qué.
6. Agrega en "Dónde buscar" de `CLAUDE.md`, si existe, la fila "Cómo se trabaja
   con las ramas" apuntando a `.claude/git-guide.json`.

## Paso 5. Resume

En pocas líneas: qué forma quedó, cómo se llaman las ramas, qué protección hay y
cuál es el siguiente paso: para empezar un cambio, la skill `start`.
