---
name: notes
description: Pone al día los documentos del proyecto con el formato de notas del arnés. Convierte las notas antiguas agregando su bloque de propiedades, completa las etiquetas de tema y los enlaces entre notas relacionadas, y comprueba que todo quedó válido. Usar cuando la persona pide actualizar, convertir u ordenar las notas o los documentos del proyecto, cuando quiere que se puedan buscar o indexar mejor, o cuando la comprobación de notas falla.
---

# Poner al día las notas

Tu tarea es que todos los documentos de `docs/` queden con el formato de notas,
sin perder nada de su contenido. Háblale a la persona en lenguaje simple, sin
jerga y sin emojis, en su idioma.

El formato está en `${CLAUDE_PLUGIN_ROOT}/shared/notes-format.md`. Léelo antes de
empezar.

## Reglas

- **El contenido no se cambia.** Solo se agrega el bloque de propiedades, las
  etiquetas y los enlaces. No reescribas ni resumas el texto de una nota.
- **Vuelta atrás antes de convertir:** un punto de guardado con el proyecto tal
  como está. Si el proyecto trabaja con una rama por cambio, en una rama propia.
- **No inventes relaciones.** Dos notas se enlazan solo si una menciona, causa,
  reemplaza o resuelve a la otra.
- **Etiquetas pocas y repetidas.** Reutiliza las que ya existen en el proyecto.

## Cómo preguntar

- Usa el texto exacto de cada pregunta y opción. No lo alargues ni lo reescribas.
- El texto de la pregunta es solo la pregunta. El contexto va en un mensaje aparte,
  antes, en una o dos líneas.
- Una pregunta a la vez. Si tienes una herramienta para ofrecer opciones, úsala.

## Paso 1. Mira qué hay

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/notes.mjs" --migrate
node "${CLAUDE_PLUGIN_ROOT}/scripts/notes.mjs" --check
```

El primero lista las notas sin bloque de propiedades, sin cambiar nada. El segundo
lista los problemas de las que ya lo tienen.

Cuenta en pocas líneas cuántas notas hay, cuántas se convertirían y qué cambia en
cada una: los datos que hoy van como líneas en el texto pasan a un bloque al
principio, y se agregan etiquetas y enlaces. Muestra una nota de ejemplo, antes y
después.

Si no hay nada que convertir ni problemas, dilo y termina.

**Pregunta: ¿Convierto las notas?**
Opciones: "Sí" y "No".

## Paso 2. Deja la vuelta atrás

Mira si hay cambios sin guardar. Si los hay, di cuáles son y ofrece guardarlos
antes, para que la conversión quede en un punto de guardado aparte.

## Paso 3. Convierte

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/notes.mjs" --migrate --write
```

El programa pone el tipo, el estado, las fechas, el título y las etiquetas
básicas. No lee el contenido: lo que sigue lo haces tú.

## Paso 4. Completa lo que el programa no puede

Lee cada nota convertida y agrega, solo en el bloque de propiedades:

1. **Etiquetas de tema:** una o dos por nota, según de qué trata. Mira primero las
   que ya usa el proyecto.
2. **`related`:** enlaces a las notas con las que tiene relación real, en los dos
   sentidos. Por ejemplo, una incidencia y la decisión que la originó.
3. **`created`:** si el programa puso la fecha de hoy porque la nota no tenía, usa
   la fecha de su primer punto de guardado
   (`git log --diff-filter=A --format=%as -- <archivo>`), si existe.
4. **`updated`:** en las incidencias cerradas y las decisiones reemplazadas, la
   fecha del último cambio.

Si son muchas notas, léelas por partes: propone etiquetas y enlaces para un
grupo, y pasa al siguiente cuando la persona lo revise.

## Paso 5. Comprueba

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/notes.mjs" --check
```

Arregla lo que marque y repite hasta que pase. Comprueba además que los índices
siguen mostrando todas las notas.

## Paso 6. Deja el mecanismo

Si la comprobación de notas no está registrada, ofrécela.

**Pregunta: ¿Reviso las notas antes de cada punto de guardado?**
Opciones: "Sí" y "No".

Con un sí, agrega a `checks` de `.claude/starter-guard.json` la comprobación
"Notas" con este comando, escrito tal cual, con `{{starter}}` y sin reemplazarlo
por una ruta:

```
node "{{starter}}/scripts/notes.mjs" --check
```

`{{starter}}` es la carpeta del arnés, y se resuelve al correr las comprobaciones
en cada equipo. Una ruta completa dejaría de funcionar en otro computador. Ese archivo está protegido: la persona verá un
pedido de confirmación.

## Paso 7. Guarda y resume

Ofrece el punto de guardado. Resume: cuántas notas se convirtieron, qué etiquetas
quedaron en uso, qué enlaces se agregaron y qué no se pudo determinar.
