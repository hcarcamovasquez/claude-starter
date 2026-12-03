# Fuentes de la guía de Cloudflare

Esta guía mezcla dos cosas, y cada archivo dice cuál es cuál:

- **Criterio:** experiencia de uso de quien escribió la guía. Son recomendaciones,
  no normas. Cada proyecto decide cuáles sigue, todas o algunas.
- **Datos oficiales:** tomados de la documentación de Cloudflare el 2026-12-03.

## Los datos cambian: consulta antes de afirmar

Precios, límites y cuotas cambian seguido. Antes de decirle a la persona una cifra,
un límite o un precio, consúltalo en la documentación oficial en ese momento. Si
lo que encuentras contradice esta guía, vale la documentación: dilo y propón
corregir la guía.

Cómo consultar, de lo más directo a lo más amplio:

| Qué | Dónde |
|-----|-------|
| Buscar en toda la documentación, con respuesta en texto | `https://developers.cloudflare.com/.well-known/search?q=CONSULTA` |
| El índice de un producto, hecho para asistentes | `https://developers.cloudflare.com/PRODUCTO/llms.txt`, por ejemplo `durable-objects`, `d1`, `kv`, `r2`, `workers`, `queues`, `workflows`, `hyperdrive`, `agents` |
| Una página como texto | La dirección de la página con `index.md` al final |
| El índice general | `https://developers.cloudflare.com/llms.txt` |

## Lo que Cloudflare ofrece para asistentes

Cloudflare publica sus propias skills y conectores. Esta guía no los reemplaza: los
de Cloudflare enseñan a usar cada producto; esta guía aporta criterio para elegir y
ordenar. Se pueden usar juntos.

- Skills oficiales: https://github.com/cloudflare/skills
- Conectores oficiales (servidores MCP), entre ellos uno de documentación y uno de
  la API de la cuenta: https://developers.cloudflare.com/agents/model-context-protocol/mcp-servers-for-cloudflare/
- Cómo preparar un asistente: https://developers.cloudflare.com/agent-setup/

No instales ni conectes ninguno por tu cuenta. Si puede servir, ofrécelo y explica
qué acceso da: el conector de la API puede actuar sobre la cuenta de la persona.

## Páginas de las que salen los datos de esta guía

| Tema | Página |
|------|--------|
| Cómo funciona KV y su demora | https://developers.cloudflare.com/kv/concepts/how-kv-works/ |
| Reglas de diseño de Durable Objects | https://developers.cloudflare.com/durable-objects/best-practices/rules-of-durable-objects/ |
| Almacenamiento de un Durable Object | https://developers.cloudflare.com/durable-objects/best-practices/access-durable-objects-storage/ |
| Límites de Durable Objects | https://developers.cloudflare.com/durable-objects/platform/limits/ |
| Cobro de Durable Objects | https://developers.cloudflare.com/durable-objects/platform/pricing/ |
| Alarmas | https://developers.cloudflare.com/durable-objects/api/alarms/ |
| Conexiones WebSocket e hibernación | https://developers.cloudflare.com/durable-objects/best-practices/websockets/ |
| Declarar clases de Durable Object | https://developers.cloudflare.com/durable-objects/reference/durable-objects-migrations/ |
| Límites de D1 | https://developers.cloudflare.com/d1/platform/limits/ |
| Exportar una base D1 | https://developers.cloudflare.com/d1/best-practices/import-export-data/ |
| Hyperdrive | https://developers.cloudflare.com/hyperdrive/ |
| Direcciones firmadas de R2 | https://developers.cloudflare.com/r2/api/s3/presigned-urls/ |
| Buckets públicos de R2 | https://developers.cloudflare.com/r2/buckets/public-buckets/ |
| Precios de R2 | https://developers.cloudflare.com/r2/pricing/ |
| Workflows | https://developers.cloudflare.com/workflows/ |
| Agentes | https://developers.cloudflare.com/agents/ |
| Archivo de configuración | https://developers.cloudflare.com/workers/wrangler/configuration/ |
| Ambientes | https://developers.cloudflare.com/workers/wrangler/environments/ |
| Secretos | https://developers.cloudflare.com/workers/configuration/secrets/ |
| Volver a una versión anterior | https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/ |
| Precios de Workers | https://developers.cloudflare.com/workers/platform/pricing/ |
| Control de gasto | https://developers.cloudflare.com/billing/manage/spend-management/ |
