# Diseñar con Durable Objects

Criterio de uso y datos oficiales revisados el 2026-12-03. Las fuentes y cómo
volver a consultarlas están en `sources.md`.

## Cómo pensarlos

Un Durable Object es un programa pequeño con memoria propia y su propia base de
datos privada. Atiende los pedidos de a uno, en orden. Hay tantos como haga falta,
y cada uno se encuentra por su nombre.

Una comparación: en vez de una oficina grande donde todos comparten un archivador,
son muchas oficinas chicas, cada una con su archivador y una sola persona
atendiendo. Nadie se pisa, pero para saber algo de todas las oficinas a la vez hay
que organizarlo aparte.

## Criterio

- **No son solo "uno por cliente".** Se pueden usar casi como servicios pequeños,
  cada uno con una responsabilidad clara, sin llevarlo al extremo de partir todo.
- **Un cliente puede tener más de uno.** Si un objeto concentra demasiada carga, se
  reparte en varios: por proyecto, por área, por tipo de dato.
- **Un objeto por agente** cuando el trabajo es con agentes, con Workflows para lo
  largo.
- **Decide antes cómo se ven las cosas que cruzan objetos.** Una lista de "todo lo
  mío" que junta datos de diez objetos no puede preguntarle a los diez en cada
  carga. Se resuelve con un objeto que recibe un resumen de los demás.
- **Cuidado con lo que hace crecer la cuenta sin que nadie lo vea.** El caso
  típico son las alarmas: una alarma que se vuelve a programar sola, en muchos
  objetos, suma pedidos y tiempo de ejecución todo el día.

## Datos oficiales

**Diseño**

- La documentación recomienda un objeto por cada cosa que necesita coordinarse: una
  sala, una sesión, un documento, los datos de un usuario, el espacio de un cliente.
- Pide no crear un único objeto "global" que atienda todo: se vuelve un cuello de
  botella. El límite orientativo es de 1.000 pedidos por segundo por objeto.
- Para repartir carga da una cuenta: objetos necesarios = pedidos por segundo en el
  momento más alto, dividido por los que se quiere que atienda cada uno. Y pide
  medirlo con pruebas de carga.
- Recomienda nombres que se puedan calcular, para llegar siempre al mismo objeto, y
  el patrón de un objeto padre con objetos hijos.

**Almacenamiento**

- Para clases nuevas se recomienda la base SQLite. Trae recuperación a un momento
  anterior, de hasta 30 días.

**Cómo se cobra**

- Por pedidos, por el tiempo que el objeto está activo y por lo que guarda.
- Un objeto sin actividad puede "dormirse" y deja de cobrar tiempo. Tarda unos 10
  segundos de inactividad en dormirse.
- Lo que le impide dormirse y sigue cobrando tiempo: temporizadores pendientes,
  trabajo en segundo plano sin terminar, conexiones salientes abiertas, pedidos en
  curso y usar la forma estándar de WebSocket.
- Para conexiones WebSocket hay una forma con hibernación, que es la recomendada:
  los clientes siguen conectados y el objeto no cobra tiempo mientras duerme.

**Alarmas**

- Un objeto tiene una sola alarma a la vez.
- Cada alarma que se dispara cuenta como un pedido, y cada vez que se programa una
  cuenta como una escritura.
- Se ejecutan al menos una vez: en casos raros, más de una. Lo que hace la alarma
  debe poder repetirse sin hacer daño.
- Si falla, se reintenta sola hasta 6 veces, cada vez con más espera.
- La documentación no trae una advertencia expresa sobre alarmas que disparan el
  costo. Esa advertencia es criterio de esta guía, y se apoya en cómo se cobran.

**Declarar una clase**

- Cada clase se declara en el archivo de configuración. Una clase que solo existe
  en el código se ignora: Cloudflare no la crea.
- Hay dos formas: la actual, con `exports`, y la anterior, con `migrations`. Un
  mismo Worker usa una sola. Una vez publicado con `exports`, no se vuelve atrás.
- Un cambio en las clases (crear, renombrar, borrar) se publica solo, sin otros
  cambios de código, y después de publicarlo ya no se puede volver a una versión
  anterior a ese cambio.

## Antes de escribir una alarma

Responde estas preguntas en el plan:

1. ¿Cada cuánto se dispara, y en cuántos objetos a la vez?
2. ¿Se vuelve a programar sola? ¿Qué la detiene?
3. ¿Qué pasa si se ejecuta dos veces?
4. Con esas cifras, ¿cuántos pedidos y cuánto tiempo suma al mes? Consulta el
   precio vigente y dile el número a la persona.
