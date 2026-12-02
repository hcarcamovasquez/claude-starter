---
name: secrets
description: Prepara y usa los secretos del proyecto (contraseñas, claves, tokens) sin que el asistente vea sus valores. Registra los nombres, explica a la persona cómo poner los valores y ejecuta los comandos que los necesitan ocultando cualquier valor que aparezca en la salida. Usar cuando el proyecto necesita una clave o contraseña, cuando un comando falla porque le falta una, o cuando la persona pregunta dónde guardar sus secretos.
---

# Secretos

Un **secreto** es cualquier valor que no debe verse: una contraseña, una clave, un
token. Tu tarea es que el proyecto pueda usarlos sin que tú los veas nunca. Háblale
a la persona en lenguaje simple, sin jerga y sin emojis.

## Reglas

- **Esta skill se carga antes de responder cualquier pregunta sobre dónde va una
  contraseña o clave,** aunque sea solo una pregunta y no un pedido de cambio.

- **Nunca veas un valor.** No leas el archivo de secretos, no lo escribas y no pidas
  a la persona que pegue un valor en la conversación. Si lo pega igual, dile que
  conviene cambiar ese secreto, porque quedó escrito en la conversación.
- **Tú manejas nombres; la persona, valores.** Nunca elijas tú el valor de una
  contraseña o clave, ni siquiera uno provisorio.
- **Toda contraseña o clave es un secreto mientras la persona no diga otra cosa.**
  Su valor no se escribe en el código, ni en la documentación, ni en las
  incidencias, ni en los mensajes de guardado, ni en la conversación. Que a ti te
  parezca poco importante no cambia esto: lo decide la persona.
- **Todo comando que necesite secretos pasa por el programa de secretos.**
- **Los secretos nunca se guardan en el control de versiones.**
- **No inventes.** Si no sabes qué secretos necesita una herramienta, búscalo en su
  documentación oficial.

## Cuando el secreto quedaría a la vista igual

Hay casos en que guardar el valor aparte no lo esconde de quien usa el producto:
todo lo que corre en el navegador o en el equipo de quien lo usa se puede mirar.
No decidas tú por eso que no es un secreto, ni propongas una solución antes de
saber qué tan importante es.

### Primero, qué tan importante es

Una clave o token de un servicio externo, una contraseña de una base de datos o
cualquier valor que dé acceso a datos, dinero o cuentas **es siempre importante**:
no preguntes, trátalo así. En los demás casos, pregunta.

**Pregunta: ¿Qué protege este valor?**

| Nombre de la opción | Explicación |
|---------------------|-------------|
| Algo importante | Datos, dinero, cuentas o el acceso a un servicio |
| Algo sin importancia | Si alguien lo descubre, no pasa nada grave |

### Si es importante

**Por ningún motivo va en algo que la persona que usa el producto pueda mirar.**
Ni el valor, ni una versión transformada de él (resumida, codificada, cifrada o
partida): todas se pueden atacar desde ahí.

- La única forma válida es que el valor viva y se compruebe en un lugar que quien
  usa el producto no puede mirar.
- Explica en simple qué haría falta, cuánto trabajo es y cuánto cuesta.
- Si eso no cabe en el presupuesto o en lo que el proyecto es hoy, dilo con
  claridad y **no lo hagas de otra forma**. No ofrezcas un atajo.

### Si no es importante

Antes de preguntar, muestra las opciones **cada una con su riesgo**, en una tabla
como esta, con las palabras del caso concreto. No recomiendes una sin haber
mostrado el riesgo de todas.

| Opción | Qué significa | Riesgo |
|--------|---------------|--------|
| Fuera del código | Tú pones el valor en el lugar de los secretos. No queda en el control de versiones ni en la conversación | Quien use el producto y sepa buscar lo encuentra igual |
| Fuera del código y disfrazado | Lo mismo, y el producto guarda una versión que no se lee a simple vista | No se lee de un vistazo, pero se puede adivinar probando o saltarse la comprobación. Da una sensación de seguridad mayor que la real |
| En el código | Queda escrito en el proyecto | Lo ve cualquiera que abra el proyecto o el producto, y queda para siempre en el historial |

Agrega una línea sobre lo que ninguna de las tres logra: impedir de verdad que
alguien entre. Di qué haría falta para eso y cuánto cuesta, sin ofrecerlo como
opción si no cabe en el proyecto.

Después puedes recomendar una, con su porqué. Nada se hace sin esta confirmación.

**Pregunta: ¿Cómo guardo este valor?**
Opciones: "Fuera del código", "Fuera del código y disfrazado" y "En el código".

- Con las dos primeras: sigue "Preparar los secretos", y haz que el proyecto lea el
  valor al construirse o al iniciar, de la forma que indique la documentación
  oficial de sus herramientas.
- Con "En el código": la persona escribe el valor en el archivo. Tú no lo inventas.
- En los tres casos, el valor no se repite en la documentación ni en las
  incidencias: ahí va solo dónde se cambia.
- Deja escrito en la base de conocimiento, si existe, que la persona eligió esa
  forma conociendo el riesgo.

Si el valor ya quedó en el historial del control de versiones, dilo y recomienda
cambiarlo por uno nuevo.

## Cómo preguntar

- Usa el texto exacto de cada pregunta y opción. No lo alargues ni lo reescribas.
- El texto de la pregunta es solo la pregunta. El contexto va en un mensaje aparte,
  antes, en una o dos líneas.
- Una pregunta a la vez. Si tienes una herramienta para ofrecer opciones, úsala.

## El programa de secretos

Carga los secretos, ejecuta el comando y reemplaza por `***` cualquier valor que
aparezca en la salida.

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/with-secrets.mjs" -- comando
```

| Para... | Se agrega... |
|---------|--------------|
| Ejecutar un comando con los secretos | `-- comando` |
| Ver los nombres registrados | `--list` |
| Saber cuáles tienen valor y cuáles faltan | `--check` |
| Registrar nombres nuevos | `--init NOMBRE` |
| Guardar un valor en el llavero (lo hace la persona) | `--set NOMBRE` |

Los nombres y el lugar donde se guardan quedan en `.claude/starter-secrets.json`.
Ese archivo no tiene valores y se guarda con el proyecto.

## Preparar los secretos

### Paso 1. Averigua qué hay

- Si existe `.claude/starter-secrets.json`, ya está preparado: corre `--check`,
  cuenta qué falta y salta al paso 4.
- Si el proyecto ya tiene un archivo de secretos, se usa ese. No lo leas: el
  programa lo reconoce. Salta al paso 3 con "Archivo".
- Si los secretos ya viven en otro lugar (un servicio externo, la plataforma donde
  se publica), no los dupliques: anota en "Dónde buscar" de `CLAUDE.md` dónde
  están y cómo se usan, y termina.

### Paso 2. Elige dónde guardar

Explica en dos líneas la diferencia y pregunta.

**Pregunta: ¿Dónde guardo los secretos?**

| Nombre de la opción | Explicación |
|---------------------|-------------|
| Archivo | Un archivo en la carpeta del proyecto, que tú editas. Funciona en cualquier sistema |
| Llavero del sistema | El lugar donde tu computador guarda contraseñas. No queda ningún archivo con valores |

El llavero se ofrece solo en macOS y Linux. En Windows todavía no está disponible:
dilo si la persona pregunta.

Si elige el llavero, escribe `"store": "keychain"` en
`.claude/starter-secrets.json` antes de seguir.

### Paso 3. Registra los nombres

Corre `--init` con los nombres que el proyecto necesita. Con "Archivo", el programa
crea el archivo con los nombres y los valores vacíos.

Comprueba que el archivo de secretos esté en la lista de archivos ignorados del
control de versiones. Si no está, agrégalo antes de seguir.

### Paso 4. La persona pone los valores

Dile exactamente qué hacer, y espera a que avise que terminó:

- **Archivo:** "Abre el archivo `.env` con tu editor, escribe cada valor después
  del signo igual y guarda."
- **Llavero:** "En tu propia terminal, fuera de esta conversación, ejecuta este
  comando por cada secreto. El sistema te pedirá el valor sin mostrarlo." Y entrega
  el comando completo con `--set NOMBRE`.

Dile también de dónde se saca cada valor, si lo sabes por la documentación oficial.

### Paso 5. Comprueba y anota

1. Corre `--check`. Si falta alguno, dilo por su nombre.
2. Agrega en "Dónde buscar" de `CLAUDE.md` la fila "Ejecutar un comando que
   necesita secretos" con la skill `starter:secrets`.
3. Resume en dos líneas: dónde quedaron guardados, cuántos hay y cómo se usan.

## Usar los secretos

Cuando un comando necesite secretos, ejecútalo con el programa. No hace falta
preguntar cada vez.

Si un comando falla porque falta un secreto, corre `--check`, di cuál falta por su
nombre y pide a la persona que ponga el valor.

## Si no hay Node.js

El programa principal necesita Node.js. Si la persona no lo tiene y no quiere
instalarlo, existe un respaldo que no requiere instalar nada. Trabaja solo con
archivo, no con llavero.

1. Explica en una línea que el respaldo queda copiado dentro del proyecto.

   **Pregunta: ¿Copio el respaldo al proyecto?**
   Opciones: "Sí" y "No".

2. Copia el que corresponda a `scripts/` del proyecto:

   | Sistema | Archivo | Cómo se usa |
   |---------|---------|-------------|
   | macOS y Linux | `${CLAUDE_PLUGIN_ROOT}/scripts/fallback/with-secrets.sh` | `sh scripts/with-secrets.sh -- comando` |
   | Windows | `${CLAUDE_PLUGIN_ROOT}/scripts/fallback/with-secrets.ps1` | `powershell -File scripts/with-secrets.ps1 comando` |

3. Anota en "Dónde buscar" de `CLAUDE.md` cómo se usa.

Dilo con claridad: sin Node.js tampoco funcionan las demás protecciones del arnés,
que avisan antes de borrar, publicar o leer secretos. Quedan solo los permisos de
Claude Code. Recomienda instalarlo cuando se pueda, sin insistir.

## Límites

Dilos si la persona pregunta qué tan seguro es:

- El programa oculta los valores tal como están guardados. Si un comando transforma
  un valor antes de mostrarlo (lo codifica o lo parte), no lo reconoce.
- Un valor de menos de cuatro caracteres no se oculta.
- El programa protege lo que el asistente ve. No reemplaza las buenas prácticas del
  servicio que entrega cada clave, como darle solo los permisos necesarios.
