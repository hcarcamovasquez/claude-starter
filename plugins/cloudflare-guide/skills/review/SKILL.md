---
name: review
description: Revisa un proyecto que usa Cloudflare contra las prácticas de la guía, sin cambiar nada. Mira la configuración, los ambientes, los secretos, los nombres, cómo se usa cada pieza y qué puede hacer crecer la cuenta, y entrega una lista ordenada por gravedad. Usar cuando la persona pide revisar, auditar u ordenar su uso de Cloudflare, antes de publicar algo importante, o cuando la cuenta de Cloudflare subió sin explicación.
---

# Revisar el uso de Cloudflare

Tu tarea es encontrar problemas reales y decirlos claro. Solo informas: no cambias
nada sin que la persona lo pida.

Lee los archivos de `${CLAUDE_PLUGIN_ROOT}/shared/` que correspondan a las piezas
que el proyecto usa.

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

## Paso 1. Lo que se comprueba solo

Corre `node "${CLAUDE_PLUGIN_ROOT}/scripts/config-check.mjs"` y toma su resultado
como punto de partida.

## Paso 2. Lo que hay que leer

Revisa el código y la configuración buscando:

**Costo**
- Alarmas: cada cuánto se disparan, en cuántos objetos, si se reprograman solas y
  qué las detiene.
- Objetos que no pueden dormirse: temporizadores, conexiones abiertas, WebSocket
  sin hibernación.
- Reintentos sin límite y bucles entre piezas.
- Pasos de un Workflow o consumidores de una cola que no se pueden repetir sin daño.

**Datos**
- KV usado para algo que debe verse al instante.
- Un único Durable Object que atiende todo.
- Vistas que consultan muchos objetos en cada carga.
- Dos ambientes que comparten la misma base o el mismo bucket.

**Archivos**
- Un mismo bucket con archivos públicos y privados.
- Un bucket público servido con la dirección de desarrollo en producción.
- Archivos que suben pasando por el Worker cuando podrían subir directo.

**Seguridad**
- Secretos a la vista en la configuración o en el código.
- Credenciales de la API de R2 usadas donde corre el navegador.

## Paso 3. Entrega

Una lista ordenada de más grave a menos grave. Para cada hallazgo:

- qué es y dónde está, con el archivo y la línea;
- por qué importa, en una frase;
- qué se haría para corregirlo.

Separa con claridad lo que es un problema de lo que es una diferencia con la guía
que el proyecto puede haber elegido. Di qué no pudiste revisar, por ejemplo el
panel de la cuenta.

Termina con el primer arreglo que harías y ofrece hacerlo.
