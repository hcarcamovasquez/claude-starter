# Qué pieza usar para cada cosa

Primero el criterio, que es experiencia de uso. Después los datos oficiales que lo
sostienen o lo matizan, revisados el 2026-12-03. Cómo volver a consultarlos está en
`sources.md`.

## Las piezas, en una línea

| Pieza | Qué es, en simple |
|-------|-------------------|
| Workers | El programa que responde cada pedido. Corre cerca de quien lo pide |
| D1 | Una base de datos con tablas, al estilo tradicional |
| Durable Objects | Muchos programas pequeños, cada uno con su memoria y su propia base privada. Cada uno atiende una cosa: una sala, un cliente, un agente |
| KV | Un casillero de pares nombre y valor, muy rápido de leer y lento para enterarse de cambios |
| R2 | Una bodega de archivos |
| Queues | Una fila de tareas para hacer después |
| Workflows | Una tarea de varios pasos que puede durar horas o días sin perderse |
| Hyperdrive | Un puente rápido hacia una base de datos que vive fuera de Cloudflare |

## D1 o Durable Objects

Es la decisión que más pesa, porque cambia cómo se escribe toda la aplicación.

**Criterio**

| Situación | Conviene |
|-----------|----------|
| Una aplicación propia, o algo que hay que tener andando rápido | D1 |
| Un producto para muchos clientes separados entre sí | Durable Objects |
| Algo pasajero: una sesión, una sala, un proceso que nace y termina | Durable Objects |
| Puede que más adelante se quiera pasar a otra base de datos | D1, o una base externa desde el principio |

- **Los Durable Objects son complejos.** Si la meta es salir rápido, no se
  recomiendan. Se justifican cuando hay muchos clientes que deben quedar separados.
- **Cuesta salir de ellos.** Para no quedar amarrado a Cloudflare con Durable
  Objects hay que construir una capa propia más grande que con D1. Si existe la
  posibilidad de cambiar de base de datos, hay que saberlo antes de empezar.
- **Las dos bases son distintas aunque se parezcan.** Las dos usan SQLite, pero la
  de un Durable Object es privada de ese objeto y se lee y escribe en el momento,
  sin esperar; D1 es una base aparte a la que el Worker le pide las cosas y espera
  la respuesta. Cada forma tiene ventajas y costos, y no son intercambiables.

**Datos oficiales**

- Cada Durable Object tiene su propia base SQLite, que se lee y se escribe de forma
  síncrona.
- Una base D1 llega hasta 10 GB en el plan de pago, y no se puede ampliar. Un
  Durable Object con SQLite llega hasta 10 GB por objeto en el plan de pago.
- D1 se exporta completa a un archivo SQL con la herramienta de línea de comandos.
- D1 también está pensada para repartir en muchas bases pequeñas, por ejemplo una
  por cliente. Es otra forma de separar clientes, además de los Durable Objects.
- Hyperdrive permite usar desde un Worker una base Postgres o MySQL que viva en
  otro proveedor. Es una salida si se quiere otra base de datos desde el inicio.

Cuando la persona dude, muéstrale las dos formas con su costo de salida y deja que
elija. Lo que el proyecto ya usa tiene ventaja.

## KV

**Criterio**

- Es bueno para caché y para lo que se lee mucho y cambia poco.
- Su punto débil: un cambio no se ve al instante en todas partes. No sirve para
  datos que deben cambiar de inmediato.
- El caché se maneja con cuidado: hay que decidir cuánto puede estar atrasado cada
  dato antes de ponerlo ahí.
- Si se necesita que un cambio se vea al instante, se usa otra pieza, aunque no sea
  de Cloudflare.

**Datos oficiales**

- Un cambio suele verse al instante en el lugar donde se hizo, y puede tardar 60
  segundos o más en verse en el resto del mundo. No es un máximo garantizado.
- La documentación lo recomienda para mucha lectura: archivos estáticos,
  configuración, preferencias, listas de permitidos y caché.
- Lo desaconseja para operaciones que deben ser todo o nada, y para muchas
  escrituras seguidas sobre el mismo dato.

## R2

**Criterio**

- Se usa porque es compatible con S3: las herramientas y bibliotecas hechas para
  S3 sirven, y salir de R2 es más fácil.
- **Dos buckets, nunca uno:** uno solo para lo público y otro solo para lo privado.
  Así un error de configuración no deja a la vista un archivo privado.
- **Los archivos se suben con direcciones firmadas:** el navegador sube directo a
  R2 con un permiso de corta duración, sin pasar el archivo por el Worker.

**Datos oficiales**

- Una dirección firmada se genera en el servidor con las credenciales de la API de
  R2. Sirve para subir, bajar y borrar, y vence entre 1 segundo y 7 días.
- La conexión directa del Worker con el bucket no puede generar direcciones
  firmadas: hacen falta las credenciales de la API, que son un secreto.
- Un bucket se hace público con un dominio propio. La dirección `r2.dev` que da
  Cloudflare es solo para desarrollo: tiene límite de uso y no es para producción.
- Sacar datos de R2 no se cobra.

## Queues y Workflows

**Datos oficiales**

- Un Workflow es una tarea de varios pasos que guarda su avance. Reintenta solo los
  pasos que fallan y puede esperar minutos, horas o semanas.
- Un paso puede ejecutarse más de una vez, así que cada paso debe poder repetirse
  sin hacer daño: no cobrar dos veces, no enviar dos correos.
- Las dos piezas están disponibles en el plan gratuito, con cuotas menores.

**Criterio**

- Lo que no necesita responder en el momento se saca del pedido: a una cola si es
  una tarea suelta, a un Workflow si son varios pasos que no se pueden perder.

## Trabajo con agentes

**Criterio:** un Durable Object por agente, con Workflows como apoyo para lo largo.

**Datos oficiales:** en el SDK de agentes de Cloudflare, cada agente es un Durable
Object, y la documentación recomienda combinar agente y Workflow para tareas de más
de 30 segundos, de varios pasos o que esperan la aprobación de una persona.
