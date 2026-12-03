# Configuración, secretos y publicación

Datos oficiales revisados el 2026-12-03 y criterio de uso. Fuentes en `sources.md`.

## El archivo de configuración

- Para proyectos nuevos Cloudflare recomienda el formato `wrangler.jsonc`. Algunas
  funciones nuevas solo existen en ese formato. Dato oficial.
- Un proyecto que ya usa el formato anterior no se convierte por esto.
- Lleva siempre una fecha de compatibilidad: fija el comportamiento del Worker para
  que no cambie solo.
- Los registros se activan en la configuración. En Workers nuevos vienen activos;
  en uno antiguo hay que revisarlo.

## Ambientes

Un ambiente es una copia de la aplicación con sus propios recursos: uno para
probar, otro para el público.

- Se declaran dentro del mismo archivo.
- **Las conexiones no se heredan.** Cada ambiente declara las suyas: variables,
  bases, buckets, objetos, colas. Lo que no se declara en un ambiente, ese ambiente
  no lo tiene. Es el error más común. Dato oficial.
- Los secretos tampoco se heredan: se cargan por ambiente.
- Criterio: cada ambiente con sus propios recursos, nunca dos ambientes apuntando a
  la misma base o al mismo bucket. Los nombres siguen `naming.md`.

## Secretos

- Un secreto nunca va en la configuración ni en las variables a la vista. Dato
  oficial: la documentación pide no usar las variables para información sensible.
- Se cargan con la herramienta de línea de comandos, por ambiente.
- Para trabajar en el equipo propio se usa un archivo local que no va al control de
  versiones. Se usa una de las dos formas que existen, no las dos.
- Si el proyecto tiene el arnés `starter`, los secretos se manejan con su skill
  `secrets`: la persona pone el valor, y nunca pasa por la conversación.

## Publicar

- Publicar toca producción: se confirma siempre con la persona, diciendo a qué
  ambiente va.
- Criterio: primero al ambiente de prueba, se comprueba, y después al público.
- Un cambio en las clases de Durable Object se publica solo, sin otros cambios.

## Volver atrás

Datos oficiales:

- Se puede volver a una versión anterior del código, entre las más recientes.
- **Los datos no vuelven atrás.** Si la estructura de los datos cambió, una versión
  antigua del código puede fallar.
- No se puede volver a una versión anterior a un cambio en las clases de Durable
  Object.

Criterio: antes de un cambio que toca la estructura de los datos, se decide cómo se
deshace. "Volver a la versión anterior" no alcanza.
