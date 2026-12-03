# Costos sin sorpresas

Datos oficiales revisados el 2026-12-03 y criterio de uso. **Los precios y las
cuotas cambian:** antes de decirle una cifra a la persona, consúltala en la página
oficial de precios en ese momento. Cómo hacerlo está en `sources.md`.

## Lo que más confunde

- **El plan del dominio no es el plan de Workers.** Tener un dominio en un plan de
  pago no incluye el uso de Workers, Durable Objects ni las demás piezas para
  construir. Eso se cobra en un plan aparte, el de pago de Workers, con un mínimo
  mensual por cuenta. Dato oficial.
- **Casi todo tiene una parte gratuita,** con cuotas menores: Durable Objects con
  SQLite, KV, D1, Queues, Workflows e Hyperdrive. Algunas piezas solo existen en el
  plan de pago. Dato oficial; qué pieza está en qué plan se consulta al momento.

## Lo que hace crecer la cuenta sin que se note

Criterio de uso, apoyado en cómo cobra cada pieza:

| Qué | Por qué cuesta |
|-----|----------------|
| Alarmas que se reprograman solas en muchos objetos | Cada disparo es un pedido y cada programación una escritura, todo el día |
| Objetos que nunca se duermen | Un temporizador o una conexión abierta mantiene el cobro por tiempo |
| WebSocket sin hibernación | Cobra tiempo durante toda la conexión |
| Reintentos sin límite | Un paso que falla siempre se repite y cobra cada vez |
| Bucles entre piezas | Un Worker que se llama a sí mismo, o una cola que se realimenta |
| Registros al 100 % con mucho tráfico | Se cobra por volumen de registros |

## Antes de publicar algo que se ejecuta solo

Todo lo que corre sin que una persona lo pida (alarmas, tareas programadas, colas,
Workflows) lleva en el plan una cuenta simple: cuántas veces al día, en cuántos
objetos, y cuánto suma al mes con el precio vigente. Ese número se le dice a la
persona antes de publicar.

## Poner un tope

Datos oficiales:

- Existe un **límite de gasto** real para Workers y Durable Objects, a nivel de
  toda la cuenta. Al alcanzarlo, las operaciones se bloquean.
- No garantiza un máximo de factura: lo guardado y los pedidos en curso se siguen
  cobrando.
- Existen además **alertas por correo** y **alertas de presupuesto**, que avisan
  sin bloquear.

Criterio: toda cuenta que publique algo de pago debería tener al menos una alerta.
Configurarlo es una decisión de la persona, en el panel de su cuenta. Ofrécelo y
explícale la diferencia entre avisar y bloquear: bloquear protege el bolsillo, pero
deja la aplicación sin responder.
