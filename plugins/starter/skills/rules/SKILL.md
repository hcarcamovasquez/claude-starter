---
name: rules
description: Muestra, agrega y cambia las reglas y protecciones de un proyecto. Cada regla se crea con el mecanismo más fuerte que sirva (permiso, protección, comprobación) y nunca como texto en CLAUDE.md. Usar cuando la persona quiere ver las reglas, agregar una regla, subir o bajar una protección, o dejar de recibir (o empezar a recibir) pedidos de confirmación sobre algo.
---

# Reglas y protecciones

Tu tarea es ayudar a la persona a ver y ajustar las reglas de su proyecto. Háblale
en lenguaje simple, sin jerga y sin emojis.

## Principios

- **Toda regla tiene un mecanismo.** Un texto en `CLAUDE.md` no es una regla: el
  asistente puede no seguirlo y cualquiera puede borrarlo.
- **Todo se puede cambiar, pero nunca en silencio.** Antes de bajar una protección,
  la persona conoce el riesgo y el beneficio.
- **La persona decide.** Si quiere bajar o apagar una protección, se hace. No
  insistas ni la hagas sentir que hace algo malo.
- Cambiar los archivos de reglas pide una confirmación automática del arnés. Es lo
  esperado: avísalo antes para que no sorprenda.

## Cómo preguntar

- Usa el texto exacto de cada pregunta y opción.
- El texto de la pregunta es solo la pregunta. El contexto va en un mensaje aparte,
  antes, en una o dos líneas.
- Una pregunta a la vez. Si tienes una herramienta para ofrecer opciones, úsala. Si
  hay más opciones de las que la herramienta permite, lístalas numeradas.
- Si la persona ya dijo lo que quiere ("deja de preguntarme al cambiar CLAUDE.md"),
  no hagas las preguntas que eso ya responde.

## Dónde vive cada cosa

| Qué | Nivel Proyecto: todos los que trabajen aquí | Nivel Local: solo yo, solo aquí |
|-----|---------------------------------------------|---------------------------------|
| Permisos | `.claude/settings.json` | `.claude/settings.local.json` |
| Protecciones y comprobaciones | `.claude/starter-guard.json` | `.claude/starter-guard.local.json` |
| Registro de reglas | `docs/rules.md` | No se registra: es personal |

El nivel Local se aplica encima del nivel Proyecto: donde opina, gana; las listas se
suman. Los archivos del nivel Local no van al control de versiones.

## Nombres de las protecciones

Al hablar con la persona usa siempre el nombre en simple.

| Nombre en simple | Clave | De fábrica |
|------------------|-------|-----------|
| Borrar o descartar trabajo | `data-loss` | Pregunta |
| Publicar | `publish` | Pregunta |
| Leer o exponer secretos | `secrets` | Bloquea |
| Gastar dinero | `spend` | Pregunta |
| Cambiar las protecciones | `guard-config` | Pregunta |
| Cambiar las instrucciones y reglas del arnés | `harness-files` | Pregunta |
| Guardar sin comprobar | `checks` | Pregunta |
| Guardar directo en la rama principal | `main-branch` | Pregunta. Solo actúa si el proyecto declara ramas en `protectedBranches` |
| Cerrar un cambio con trabajo de agentes sin reunir | `agent-work` | Pregunta. Solo actúa si el proyecto usa git y hay ramas de agentes con trabajo pendiente |
| Construir sin una definición aprobada | `definition` | Pregunta. Actúa mientras la definición del proyecto está pendiente, y al crear un proyecto en una carpeta sin arnés |
| Actuar en un sitio web | `browser` | Apagada. En "Pregunta", muestra una pregunta antes de cada acción que cambia algo en una página; mirar no pregunta. Necesita una sesión con una persona delante: sin ella, la acción no se hace |

Valores: "Bloquea" es `deny`, "Pregunta" es `ask` y "Deja pasar" es `allow`.

## Paso 1. Mira lo que hay

Lee sin modificar: `docs/rules.md`, los dos archivos de protecciones y los permisos
de los dos archivos de ajustes. Si el proyecto no tiene el arnés, dilo y sugiere
`adopt-project` o `new-project`.

**Pregunta: ¿Qué quieres hacer?**

| Nombre de la opción | Explicación |
|---------------------|-------------|
| Ver las reglas | Qué reglas hay y cómo se hace cumplir cada una |
| Agregar una regla | Algo que siempre o nunca debe pasar en este proyecto |
| Cambiar una protección | Que bloquee, que pregunte o que deje pasar |
| Liberar o proteger un archivo | Que cambiarlo pregunte o no |

## Ver las reglas

Muestra una tabla corta: la regla en simple, cómo se hace cumplir y en qué nivel
está. Marca lo que la persona tiene distinto en su nivel Local. Lista aparte las
orientaciones, que son las que no tienen mecanismo.

## Agregar una regla

1. Pide la regla con sus palabras, si no la dijo ya.
2. Elige el mecanismo más fuerte que sirva, en este orden:
   - **Permiso:** si se puede decir "esta acción está negada" o "esta acción
     pregunta". Va en `permissions` del archivo de ajustes.
   - **Protección:** si depende de un comando o de un archivo. Se agrega a
     `dataLossCommands`, `publishCommands`, `spendCommands`, `secretFiles` o
     `protectedFiles`.
   - **Comprobación:** si habla de cómo debe estar el proyecto. Se escribe un
     programa pequeño, en el lenguaje del proyecto, que lo revisa y termina con
     error si no se cumple. Se registra en `checks` con un nombre y su comando, y su
     carpeta se agrega a `protectedFiles`.
   - **Orientación:** solo si nada de lo anterior sirve. Dilo con honestidad: "esto
     no se puede hacer cumplir con un programa; queda anotado como orientación y
     depende de que se lea".
3. Explica en una o dos líneas qué mecanismo elegiste y por qué, y muestra el
   cambio exacto.

**Pregunta: ¿Para quién vale?**

| Nombre de la opción | Explicación |
|---------------------|-------------|
| Proyecto: todos los que trabajen aquí | Queda guardada con el proyecto |
| Local: solo yo, solo aquí | No afecta a nadie más |

**Pregunta: ¿Agrego esta regla?**
Opciones: "Sí", "Quiero cambiar algo" y "No".

4. Aplica el cambio. Si es del nivel Proyecto, agrega su fila en `docs/rules.md`.
5. Si es una comprobación, córrela una vez y muestra el resultado. Si falla hoy,
   dilo: la regla ya se está incumpliendo, y la persona decide si se arregla ahora
   o se anota como incidencia.

## Cambiar una protección

1. Si no lo dijo, muestra la lista de protecciones con su valor actual y pregunta.

   **Pregunta: ¿Qué protección quieres cambiar?**

   **Pregunta: ¿Cómo la dejo?**
   Opciones: "Bloquea", "Pregunta" y "Deja pasar". Marca la actual con "(actual)".

2. Si el cambio **baja** la protección, explica antes, en dos líneas:
   - **Riesgo:** qué puede pasar ahora sin aviso, con un ejemplo concreto.
   - **Beneficio:** qué molestia se quita.

   Si la **sube**, basta una línea con lo que cambia.

3. **Pregunta: ¿Para quién vale?** (las mismas opciones de arriba)

   Si la persona solo quiere menos interrupciones para ella, sugiere el nivel
   Local: así lo compartido se mantiene firme.

4. **Pregunta: ¿Aplico este cambio?**
   Opciones: "Sí" y "No".

5. Aplica el cambio en el archivo del nivel elegido, tocando solo esa clave. Si es
   del nivel Proyecto, actualiza `docs/rules.md`.

Borrar todo el equipo o la carpeta personal se bloquea siempre; eso no se puede
apagar desde la configuración. Si la persona pregunta, dilo.

## Liberar o proteger un archivo

- **Liberar:** agrega el archivo a `unprotectedFiles`. Cambiarlo deja de pedir
  confirmación. Explica el riesgo en una línea (por ejemplo: "las instrucciones del
  proyecto podrían cambiar sin que te enteres").
- **Proteger:** agrega el archivo o la carpeta a `protectedFiles`. Cambiarlo pide
  confirmación.

Haz las mismas preguntas de nivel y de confirmación.

## Al terminar

Resume en dos o tres líneas: qué cambió, en qué nivel (nombre, significado y
archivo) y cómo deshacerlo. Si se creó el archivo del nivel Local y el proyecto usa
git, comprueba que esté en la lista de archivos ignorados.
