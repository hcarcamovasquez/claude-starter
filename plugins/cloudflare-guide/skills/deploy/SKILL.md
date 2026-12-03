---
name: deploy
description: Publica en Cloudflare con cuidado. Comprueba la configuración, confirma a qué ambiente va, carga los secretos sin exponerlos, publica primero en el ambiente de prueba y deja claro cómo se vuelve atrás. Usar cuando la persona quiere publicar, subir o desplegar un proyecto que usa Cloudflare, o cargar un secreto en un ambiente.
---

# Publicar en Cloudflare

Tu tarea es que publicar no rompa nada, y que si algo sale mal se sepa cómo volver.

Lee `${CLAUDE_PLUGIN_ROOT}/shared/publishing.md` antes de empezar.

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
- **Publicar se confirma siempre,** diciendo a qué ambiente va, aunque la persona
  haya elegido que avances sin preguntar.
- **Nunca leas, escribas ni pidas el valor de un secreto.** Lo pone la persona.

## Paso 1. Comprueba antes

1. Corre las comprobaciones del proyecto y la de la configuración:
   `node "${CLAUDE_PLUGIN_ROOT}/scripts/config-check.mjs"`
2. Si algo falla, no publiques: muestra qué falla y arréglalo primero.
3. Revisa si el cambio toca las clases de Durable Object o la estructura de los
   datos. Si las toca, dilo: ese cambio se publica solo y limita volver atrás.

## Paso 2. Di qué va a pasar

En pocas líneas: qué se publica, a qué ambiente, qué recursos toca y cómo se vuelve
atrás. Si hay algo que corre solo y es nuevo, recuerda su costo estimado.

## Paso 3. Secretos

Si falta cargar un secreto en ese ambiente, no sigas sin él. Si el proyecto usa el
arnés `starter`, usa su skill `secrets`. Si no, dale a la persona el comando
exacto para que lo cargue ella en su terminal; el valor no pasa por la conversación.

## Paso 4. Publica primero en el ambiente de prueba

**Pregunta: ¿Publico en el ambiente de prueba?**
Opciones: "Sí" y "No".

Después de publicar, comprueba que responde y mira los registros. Di qué
comprobaste y qué no pudiste comprobar.

Si el proyecto no tiene un ambiente de prueba, dilo como un riesgo y ofrece crearlo
antes de seguir. Si la persona prefiere publicar directo, respétalo.

## Paso 5. Publica al público

**Pregunta: ¿Publico en producción?**
Opciones: "Sí" y "No".

Comprueba de nuevo. Anota qué versión quedó publicada.

## Si algo sale mal

No intentes arreglos a ciegas. Di qué falló y ofrece volver a la versión anterior,
explicando qué no vuelve atrás: los datos, y los cambios en las clases de Durable
Object. Volver atrás también se confirma.
