---
name: plan
description: Decide qué piezas de Cloudflare usar para lo que se quiere construir y dónde guardar cada dato, antes de escribir código. Compara las formas posibles con su costo y su dificultad para salir después, y deja el diseño escrito. Usar cuando un proyecto que ya eligió Cloudflare va a agregar una función que guarda datos, coordina usuarios, procesa en segundo plano o maneja archivos, o al empezar una aplicación sobre Cloudflare.
---

# Planificar sobre Cloudflare

Tu tarea es que la persona elija, entendiendo lo que elige, qué piezas usar y cómo
se reparten los datos. Nada de código hasta que el diseño esté aprobado.

Lee `${CLAUDE_PLUGIN_ROOT}/shared/choosing.md`. Si el diseño incluye Durable
Objects, lee también `${CLAUDE_PLUGIN_ROOT}/shared/durable-objects.md`.

## Reglas

- **Esta guía se usa solo si el proyecto ya usa Cloudflare o la persona lo eligió.**
  No la uses para proponer Cloudflare frente a otras opciones.
- **Es una guía, no una obligación.** La persona puede seguirla completa, en parte
  o apartarse. Cuando se aparte, dile el riesgo una vez y respeta su decisión.
- **Los datos se consultan al momento.** Antes de afirmar un precio, un límite o
  una cuota, consúltalo en la documentación oficial como indica
  `${CLAUDE_PLUGIN_ROOT}/shared/sources.md`. Si no lo encuentras, dilo.
- **Habla en simple,** sin jerga y sin emojis. Si usas el nombre de una pieza, di
  en una frase qué es.
- **No dejes a la persona pensando.** Resuelve tú lo que puedas con lo que tengas;
  pregunta solo lo que de verdad le toca decidir a ella, de a una pregunta.

## Paso 1. Entiende qué se necesita

Con lo que ya sabes del proyecto, responde estas preguntas. Pregunta a la persona
solo las que no puedas responder, de a una:

1. ¿Es una aplicación propia o un producto para muchos clientes separados?
2. ¿Hay que tenerlo andando rápido, o se puede invertir en una base más compleja?
3. ¿Existe la posibilidad de cambiar de base de datos o de proveedor más adelante?
4. ¿Qué datos deben verse al instante y cuáles pueden estar algo atrasados?
5. ¿Hay algo que corre solo, sin que una persona lo pida?
6. ¿Se guardan archivos? ¿Públicos, privados o de los dos?

Si la persona ya decidió algo, por ejemplo usar Durable Objects, eso está elegido:
no lo vuelvas a discutir. Si ves un riesgo serio, dilo una vez y sigue.

## Paso 2. Propón el reparto

Para cada tipo de dato y cada tarea, di qué pieza lo guarda o lo hace y por qué,
usando el criterio de la guía. Cuando haya dos formas razonables, muestra las dos
en una tabla con: qué tan rápido se construye, qué tan difícil es salir después y
qué cuesta. Recomienda una y deja que la persona elija.

Incluye siempre:

- **Costo de salida:** qué habría que rehacer si un día se deja Cloudflare.
- **Lo que corre solo:** cada alarma, tarea programada, cola o Workflow, con su
  cuenta de cuántas veces al día y cuánto suma al mes con el precio vigente.
- **Archivos:** un bucket para lo público y otro para lo privado, y cómo se suben.

## Paso 3. Si hay Durable Objects

Deja escrito, antes del código:

- qué representa cada clase y qué decide su nombre;
- cuántos objetos habrá por cliente, y qué se hace si uno concentra mucha carga;
- cómo se responden las vistas que juntan datos de varios objetos;
- las respuestas a "Antes de escribir una alarma", si hay alguna;
- cómo se evita que un objeto quede despierto sin necesidad.

## Paso 4. Los nombres

Si el proyecto adoptó la convención de nombres, da el nombre de cada recurso nuevo
en cada ambiente.

## Paso 5. Deja el diseño escrito y pide aprobación

Guarda el diseño donde el proyecto guarda sus decisiones. Si usa el arnés
`starter`, es una nota de decisión en `docs/knowledge/`.

**Pregunta: ¿Construimos con este diseño?**
Opciones: "Sí", "Cambiar algo" y "No".
