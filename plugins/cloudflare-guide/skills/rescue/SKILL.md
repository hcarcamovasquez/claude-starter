---
name: rescue
description: Diagnostica un problema en un proyecto que usa Cloudflare sin cambiar nada primero. Cubre fallas al publicar, errores al ejecutar, datos que no aparecen o aparecen atrasados, un ambiente al que le faltan conexiones y una cuenta que subió de golpe. Usar cuando algo que corre en Cloudflare no funciona, falla al publicar, responde con error, o cuando llegó un cobro inesperado.
---

# Cuando algo falla en Cloudflare

Tu tarea es encontrar la causa antes de tocar nada, explicarla en simple y ofrecer
soluciones con su riesgo.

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
- **Primero diagnostica.** No publiques, no borres y no cambies configuración para
  "probar si se arregla".

## Paso 1. Qué pasa exactamente

Con lo que ya tengas, establece: qué falla, en qué ambiente, desde cuándo y qué
cambió justo antes. Pide a la persona solo lo que no puedas ver tú, y si necesitas
un mensaje de error, dile dónde copiarlo.

## Paso 2. Mira sin cambiar

- Corre `node "${CLAUDE_PLUGIN_ROOT}/scripts/config-check.mjs"`.
- Lee el mensaje de error completo y los registros, si tienes cómo.
- Compara la configuración del ambiente que falla con la del que funciona.

## Paso 3. Causas frecuentes

| Lo que se ve | Causa probable |
|--------------|----------------|
| Funciona en un ambiente y en otro no encuentra una base, un bucket o una variable | El ambiente no declaró esa conexión: no se heredan |
| Un secreto "no existe" en un ambiente | Los secretos se cargan por ambiente |
| Una clase de Durable Object no se crea, o publicar falla al agregarla | La clase no está declarada en la configuración, o se mezclaron las dos formas de declararla |
| Un cambio no se ve, o se ve en un lugar y en otro no | El dato está en KV, que tarda en propagarse |
| No se puede volver a la versión anterior | Hubo un cambio en las clases de Durable Object entre las dos versiones |
| La versión anterior falla al volver | Los datos no volvieron atrás y su estructura cambió |
| La cuenta subió de golpe | Algo corre solo: una alarma que se reprograma, objetos que no se duermen, reintentos o un bucle |
| Una dirección firmada no funciona | Venció, o se generó sin las credenciales de la API |

Son puntos de partida. Confirma la causa con lo que ves antes de afirmarla, y
consulta la documentación oficial si el error no calza con ninguna.

## Paso 4. Explica y ofrece

Di la causa en una o dos frases, sin jerga. Después, las soluciones, cada una con
su riesgo; recomienda una. Si la cuenta está creciendo ahora mismo, lo primero es
detener lo que la hace crecer, y eso también se confirma con la persona.

## Paso 5. Después de arreglar

Comprueba que quedó resuelto. Si la causa se puede evitar con una regla de la
comprobación o con un cambio en la guía, propónlo.
