---
name: setup
description: Configura el arnés por primera vez o cambia la configuración. Pregunta dónde guardar (todos los proyectos, este proyecto compartido o este proyecto solo para la persona), cuánto explicar, cuánta autonomía dar, el idioma y las preferencias, y lo guarda en el nivel de Claude Code elegido. Usar cuando la persona empieza a usar el arnés, pide configurarlo o quiere cambiar cómo trabaja el asistente con ella.
---

# Configuración inicial del arnés

Tu tarea es conocer a la persona y dejar guardada su forma de trabajar. Háblale en
lenguaje simple, sin jerga. No uses emojis. Si un término técnico es inevitable,
explícalo en una frase.

Reglas de esta tarea:

- Nunca cambies un archivo sin mostrar antes el cambio exacto y recibir un sí.
- Cambia solo las claves que se indican aquí. Todo lo demás que exista en los
  archivos se conserva tal cual.
- Si algo no se puede hacer, dilo con claridad. No inventes ni asumas.

## Los tres niveles donde se puede guardar

Claude Code guarda la configuración por niveles (en inglés, "scopes"). Cuando dos
niveles dicen cosas distintas, gana el más específico: primero Local, luego
Proyecto y al final Usuario.

| Nivel (nombre oficial) | En simple | Ajustes | Preferencias |
|------------------------|-----------|---------|--------------|
| Usuario (User) | Todos mis proyectos | `~/.claude/settings.json` | `~/.claude/rules/starter-profile.md` |
| Proyecto (Project) | Este proyecto, compartido con quien trabaje en él; se guarda en el control de versiones | `.claude/settings.json` | `.claude/rules/starter-profile.md` |
| Local (Local) | Este proyecto, solo para mí; no se guarda en el control de versiones | `.claude/settings.local.json` | `CLAUDE.local.md` |

**Nombra siempre el nivel de forma explícita.** Cada vez que hables de dónde se
guarda algo (al preguntar, al mostrar los cambios y al confirmar), di las tres
cosas juntas: el nombre oficial del nivel, lo que significa en simple y el archivo.
Por ejemplo: "Nivel Usuario (User): vale en todos tus proyectos. Archivo:
`~/.claude/settings.json`". Nunca digas solo "en todos tus proyectos".

## Paso 1. Mira lo que ya existe

Antes de preguntar, lee sin modificar los tres archivos de ajustes de la tabla (los
que existan) y fíjate en las claves `outputStyle`, `permissions.defaultMode` y
`language`. Lee también los archivos de preferencias que existan.

Cuenta en simple lo que encontraste y **en qué nivel está cada cosa**. Por ejemplo:
"tu modo de trabajo ya está definido en el nivel Usuario (User), que vale para
todos tus proyectos; en este proyecto no
hay nada propio".

Si ya hay una configuración hecha con esta skill, no repitas todas las preguntas.

**Pregunta: ¿Qué quieres cambiar?**

| Nombre de la opción | Explicación |
|---------------------|-------------|
| Explicación | Cuánto te explico mientras trabajamos |
| Autonomía | Cuánto hago sin preguntarte |
| Idioma o preferencias | En qué idioma trabajamos y lo que tienes anotado |
| Reglas y protecciones | Qué bloquea, qué pregunta y qué deja pasar el arnés |

Si elige "Reglas y protecciones", usa la skill `rules` y termina aquí. Para lo
demás, pregunta el nivel (Usuario, Proyecto o Local), cambia solo eso y salta al
paso 5.

## Paso 2. Preséntate

En un mensaje corto, antes de la primera pregunta:

- Qué es el arnés: una forma de trabajar con protecciones para hacer cosas de calidad.
- Qué viene: cinco preguntas cortas; todo se puede cambiar después.
- Una sola vez, aquí y no dentro de las preguntas: "Elijas lo que elijas, las
  protecciones siguen activas: antes de borrar, publicar, gastar dinero o tocar
  secretos me detengo igual."

## Cómo preguntar

Las preguntas tienen que entenderse de un vistazo. Reglas:

- **Usa el texto exacto** de cada pregunta y de cada opción que aparece abajo. No
  lo alargues ni lo reescribas.
- **El texto de la pregunta es solo la pregunta.** Sin paréntesis, sin
  explicaciones, sin avisos y sin instrucciones de uso. Si hace falta dar contexto,
  va en un mensaje normal antes de la pregunta, en una o dos líneas.
- **Una pregunta a la vez.**
- **Si una opción ya es el valor actual,** agrega "(actual)" al final de su nombre.
  No lo expliques en el texto de la pregunta.
- Si tienes una herramienta para ofrecer opciones a elegir, úsala: el nombre de la
  opción va como nombre y la explicación como descripción. Si no, lista las
  opciones numeradas y espera la respuesta.

## Paso 3. Pregunta dónde guardar

Va primero porque cambia las opciones de la pregunta 3.

**Pregunta 1: ¿Dónde guardo tu configuración?**

| Nombre de la opción | Explicación |
|---------------------|-------------|
| Local: solo yo, solo aquí | Para probar o trabajar distinto en este proyecto. No afecta a nadie más ni a otros proyectos. Archivo: `.claude/settings.local.json` |
| Proyecto: todos los que trabajen aquí | Queda guardada con el proyecto y la comparten todos. Archivo: `.claude/settings.json` |
| Usuario: todos mis proyectos | Tu forma habitual de trabajar. Archivo: `~/.claude/settings.json` |

Si la carpeta actual no es un proyecto (por ejemplo, es la carpeta personal), dilo
en un mensaje y ofrece solo la opción Usuario.

Si la persona pide por su cuenta guardar cosas distintas en niveles distintos,
respétalo y guarda cada respuesta donde indique. No lo ofrezcas en la pregunta.

## Paso 4. Haz las otras cuatro preguntas

**Pregunta 2: ¿Cuánto quieres que te explique?**

| Nombre de la opción | Explicación | Valor de `outputStyle` |
|---------------------|-------------|------------------------|
| Aprender haciendo | Te explico y te dejo partes pequeñas para que las escribas tú | `Learning` |
| Mucho | Te explico lo que hago y por qué; el trabajo lo hago yo | `Explanatory` |
| Lo normal | Como viene Claude Code de fábrica | `Default` |
| Poco | Solo lo necesario | `Concise` |

**Pregunta 3: ¿Cuánto hago sin preguntarte?**

| Nombre de la opción | Explicación | Valor de `permissions.defaultMode` |
|---------------------|-------------|------------------------------------|
| Nada | Te pregunto antes de cada paso | `default` |
| Editar archivos | Edito solo; te pregunto antes de ejecutar comandos | `acceptEdits` |
| Todo | Avanzo solo; una revisión automática vigila cada acción | `auto` |

Límite de Claude Code: el valor `auto` se ignora si se guarda en los niveles
Proyecto o Local; solo funciona en el nivel Usuario. Si la persona eligió Proyecto
o Local en la pregunta 1:

- Si ya tiene `auto` en el nivel Usuario, la opción "Todo" lleva "(actual)". Si la
  elige, dile después en una línea que ese modo ya está activo y que aquí no hay
  que guardar nada.
- Si no lo tiene y elige "Todo", explícale el límite en un mensaje aparte y
  pregunta: guardar solo ese ajuste en el nivel Usuario, o usar aquí "Editar
  archivos".

**Cambiar a "Todo" más adelante.** Si la persona vuelve a ejecutar esta skill para
pasar a "Todo" y hay un valor de `permissions.defaultMode` guardado en el nivel
Proyecto o Local, ese valor tapa al del nivel Usuario. Escribir `auto` ahí no
sirve. Explícalo en un mensaje y propone los dos cambios juntos, mostrando los
archivos:

1. Quitar `permissions.defaultMode` del archivo del nivel Proyecto o Local.
2. Guardar `auto` en el nivel Usuario, si no está ya.

Avisa que el cambio 2 vale para todos sus proyectos. Si no quiere eso, la
alternativa en este proyecto es "Editar archivos".

Menciona también que, solo para la conversación en curso, el modo se puede cambiar
desde el propio Claude Code sin guardar nada.

No ofrezcas ningún modo que salte todos los permisos. Si la persona lo pide,
explícale que la documentación oficial lo reserva para entornos aislados y que
puede activarlo a mano bajo su responsabilidad.

**Pregunta 4: ¿En qué idioma trabajamos?**

Opciones: "Español", "English" y la posibilidad de escribir otro. Se guarda en
`language` (por ejemplo, `spanish`).

**Pregunta 5: ¿Quieres anotar preferencias?**

| Nombre de la opción | Explicación |
|---------------------|-------------|
| No por ahora | Se puede agregar después |
| Sí | Tecnologías, servicios o costumbres que repites |

Si elige "Sí", pídele que las escriba con sus palabras. No sugieras tecnologías.

## Paso 5. Muestra lo que vas a guardar y pide confirmación

Muestra, en simple:

- Lo que entendiste de cada respuesta.
- Una primera línea destacada con el nivel: nombre oficial, significado y archivo.
  Por ejemplo: "Nivel: Usuario (User), vale en todos tus proyectos. Archivo:
  `~/.claude/settings.json`". Si hay más de un nivel, una línea por cada uno.
- Los cambios exactos: cada clave con su valor anterior en ese archivo (si existía)
  y el nuevo.
- Si un valor de otro nivel va a seguir mandando o va a quedar tapado por este
  cambio, dilo. Por ejemplo: "en el nivel Usuario (User) seguirá el estilo normal; solo
  aquí cambia".
- El texto completo de las preferencias, si hay.

Espera un sí explícito. Si la persona corrige algo, ajusta y vuelve a mostrar.

## Paso 6. Guarda

1. En el archivo de ajustes del nivel elegido: modifica solo `outputStyle`,
   `permissions.defaultMode` y `language`. No escribas una clave cuyo valor no
   cambia. Si el archivo no existe, créalo con solo esas claves. Si existe,
   conserva todo lo demás y verifica que siga siendo un JSON válido.
2. Si hay preferencias, escríbelas en el archivo de preferencias del nivel elegido,
   con esta forma (en `CLAUDE.local.md`, como una sección; conserva lo que ya tenga):

   ```markdown
   # Mi forma de trabajar

   - (una preferencia por línea, corta y concreta)
   ```

   Máximo unas veinte líneas. Solo lo que la persona dijo; no agregues nada por tu
   cuenta.
3. Si se guardó en "solo para mí en este proyecto" y el proyecto usa git, comprueba
   que `.claude/settings.local.json` y `CLAUDE.local.md` estén en la lista de
   archivos ignorados. Si no lo están, ofrece agregarlos.

Escribir en estas rutas puede pedir aprobación a la persona: es lo esperado,
avísale antes.

## Paso 7. Comprueba que las protecciones pueden funcionar

Las protecciones del arnés necesitan Node.js. Ejecuta `node --version`.

- Si responde con una versión, no digas nada más sobre esto.
- Si falla, explica en simple: las protecciones avanzadas necesitan un programa
  llamado Node.js que no está instalado; mientras tanto el arnés protege menos.
  Ofrece ayudar a instalarlo desde su sitio oficial, y respeta un no.

## Paso 8. Di qué sigue

Confirma en una o dos líneas lo que quedó guardado, con el nivel (nombre oficial,
significado y archivo), y cómo cambiarlo
(volver a ejecutar esta skill). Avisa que el estilo de explicación y el modo de
trabajo se aplican al iniciar una conversación nueva.

Luego mira dónde está parada la persona y dile cuál es el siguiente paso natural:

- Carpeta vacía y sin idea clara: ordenar la idea primero.
- Carpeta vacía con una idea clara: empezar un proyecto nuevo.
- Carpeta con un proyecto: adoptar el proyecto existente.

Si el arnés todavía no trae la skill para ese paso, dilo con honestidad y ofrece
ayudar de forma directa. No inventes skills que no existen.
