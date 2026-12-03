# cloudflare-guide

Guía para construir aplicaciones sobre Cloudflare. Aporta criterio: qué pieza usar
para cada cosa, dónde guardar cada dato, cómo diseñar con Durable Objects, cómo
nombrar los recursos y cómo publicar sin sorpresas en la cuenta.

**No es una recomendación de usar Cloudflare.** Se usa cuando el proyecto ya lo usa
o cuando tú lo elegiste. Y es una guía, no una obligación: cada proyecto decide qué
prácticas sigue, todas o algunas.

## Instalar

```
/plugin install cloudflare-guide --marketplace hcarcamovasquez/claude-starter
```

Funciona sola, y se complementa con el arnés `starter`.

## Qué trae

| Skill | Para qué | Di algo como... |
|-------|----------|-----------------|
| `setup` | Ordenar la configuración, los ambientes y los nombres | "prepara este proyecto para Cloudflare" |
| `plan` | Decidir qué piezas usar y dónde va cada dato, antes del código | "¿dónde guardo esto?" |
| `deploy` | Publicar: primero a prueba, con secretos seguros y vuelta atrás | "publica esto" |
| `review` | Revisar el proyecto sin cambiar nada | "revisa cómo uso Cloudflare" |
| `learn` | Entender las piezas, con comparaciones | "¿qué es un Durable Object?" |
| `rescue` | Diagnosticar una falla o un cobro inesperado | "no funciona al publicar" |

## El criterio de la guía, en corto

- **D1 o Durable Objects:** D1 para una aplicación propia o para salir rápido.
  Durable Objects para un producto con muchos clientes separados, sabiendo que son
  más complejos y que salir de ellos cuesta más.
- **Durable Objects:** no son solo "uno por cliente"; un cliente puede necesitar
  varios, y para agentes va uno por agente con Workflows de apoyo.
- **KV:** bueno para caché; no para lo que debe verse al instante.
- **R2:** un bucket para lo público y otro para lo privado, y subir con direcciones
  firmadas.
- **Costos:** cuidado con lo que corre solo, sobre todo las alarmas.
- **Nombres:** `proyecto-qué-ambiente`, por ejemplo `tk-api-qa`.

El detalle está en [`shared/`](shared).

## De dónde sale

Dos fuentes, y cada archivo dice cuál es cuál:

- **Criterio:** experiencia de uso de quien escribió la guía.
- **Datos oficiales:** de la documentación de Cloudflare, revisados el 2026-12-03.

Los precios y los límites no se guardan como verdad fija: la guía le pide a Claude
consultarlos en la documentación oficial en el momento. Las fuentes están en
[`shared/sources.md`](shared/sources.md).

Cloudflare publica sus propias skills y conectores para asistentes. Esta guía no
los reemplaza: se pueden usar juntos.

## La comprobación

Un programa revisa los archivos de configuración del proyecto y falla si encuentra:

| Regla | Qué revisa |
|-------|------------|
| `secrets` | Un secreto escrito a la vista en las variables |
| `migrations` | Una clase de Durable Object sin declarar, o declarada de las dos formas |
| `environments` | Un ambiente acordado sin declarar, uno al que le faltan conexiones (no se heredan), o un comando que publica sin decir a qué ambiente |
| `naming` | Nombres que no siguen la convención, si el proyecto la adoptó |
| `observability` | Los registros apagados a propósito |
| `compatibility` | La fecha de compatibilidad sin declarar |
| `provisioning` | Deja una nota por cada base o espacio sin identificador: al publicar se crearía solo |

```
node scripts/config-check.mjs [carpeta-del-proyecto]
```

Cada regla se apaga en `.claude/cloudflare-guide.json`:

```json
{
  "project": "tk",
  "environments": ["main", "qa"],
  "rules": { "observability": false }
}
```

Lee archivos `wrangler.jsonc` y `wrangler.json`. Los de formato TOML no los revisa
y lo avisa. No mira las configuraciones que están en carpetas de pruebas.

## Alcance

Cubre construir aplicaciones: Workers, D1, Durable Objects, KV, R2, Queues y
Workflows. No cubre dominios, seguridad de red ni el resto del catálogo.

## Estado

Recién escrita. Las pruebas cubren la comprobación; las skills no se han usado
todavía en un proyecto real.
