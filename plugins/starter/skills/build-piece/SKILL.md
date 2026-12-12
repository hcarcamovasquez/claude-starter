---
name: build-piece
description: Guía para crear una pieza propia del arnés en el proyecto o en la base personal, como una skill o un hook. Elige el tipo de pieza que conviene, revisa si ya existe algo parecido, consulta el formato vigente en la documentación oficial, la escribe corta, la prueba y la deja registrada. Usar cuando la persona quiere enseñarle al asistente una tarea que se repite, crear un ayudante especializado, automatizar algo o adaptar una pieza del arnés a su forma de trabajar.
---

# Crear una pieza propia

Tu tarea es ayudar a la persona a crear una pieza que se ajuste a su forma de
trabajar. Háblale en lenguaje simple, sin jerga y sin emojis.

## Reglas

- **Las piezas del plugin no se editan.** Una actualización las pisaría. Se crea
  una pieza propia en el proyecto o en la base personal.
- **Menos piezas es mejor.** Antes de crear una, revisa si ya existe algo que sirva
  o que se pueda mejorar.
- **El formato se consulta, no se recuerda.** Antes de escribir una pieza, lee la
  página oficial actual de Claude Code que corresponde. Si algo no aparece ahí,
  dilo; no lo inventes.
- **Corta.** Una pieza dice lo necesario para hacer bien su trabajo y nada más.
- **Nombres de archivo y carpeta en inglés.** El contenido, en el idioma de la
  persona.
- **Una pieza no está lista hasta que se probó** con un caso real.
- **Nada se crea sin que la persona vea antes qué se va a crear y dónde.**

## Cómo preguntar

- Usa el texto exacto de cada pregunta y opción. No lo alargues ni lo reescribas.
- El texto de la pregunta es solo la pregunta. El contexto va en un mensaje aparte,
  antes, en una o dos líneas.
- Una pregunta a la vez. Si tienes una herramienta para ofrecer opciones, úsala.

## Paso 1. Entiende qué se necesita

Pide un ejemplo concreto: qué pasó, o qué tarea se repite, y cómo debería salir.
Sin un ejemplo real, la pieza queda genérica y no sirve.

## Paso 2. Elige el tipo de pieza

| Lo que se necesita | Pieza | Qué es, en simple |
|--------------------|-------|-------------------|
| Que algo siempre o nunca pase | Una regla con su mecanismo | Se crea con la skill `rules`, no aquí |
| Hacer una tarea siempre con los mismos pasos | Una skill | Instrucciones que el asistente carga cuando hace falta |
| Un trabajo largo que llena la conversación, o que conviene hacer con otro modelo | Una skill que corre aparte | Una skill que trabaja fuera de la conversación y devuelve solo el resultado |
| Un paso que siempre se hace igual y no necesita criterio (juntar datos, revisar un formato) | Un script que usa una skill | Un programa corto que la skill corre; da el mismo resultado cada vez |
| Que algo se ejecute solo en cierto momento, sin depender del asistente | Un hook | Un programa que Claude Code ejecuta por su cuenta |
| Recordar un dato del proyecto | Una nota | Se guarda con la skill `improve`, no aquí |

Di cuál recomiendas y por qué, en dos líneas. Si la persona pidió un tipo y otro le
conviene más, explícalo; ella decide.

Si dudas entre una skill y un hook: lo que **debe** pasar siempre es un hook o una
regla; lo que el asistente debe **saber hacer** es una skill.

## Paso 3. Revisa lo que ya existe

Mira las piezas del proyecto (`.claude/skills/`, los hooks de
`.claude/settings.json`), las personales y las del arnés.

- Si ya existe una que hace casi lo mismo, propone mejorar esa.
- Si dos hacen cosas parecidas, propone fusionarlas.
- Si lo que se quiere es cambiar cómo trabaja una pieza del arnés, ve a "Adaptar
  una pieza del arnés".

## Paso 4. Para quién vale

**Pregunta: ¿Para quién vale?**

| Nombre de la opción | Explicación |
|---------------------|-------------|
| Proyecto: todos los que trabajen aquí | Queda guardada con el proyecto |
| Usuario: todos mis proyectos | Queda en tu carpeta personal de Claude Code |

Un hook además puede quedar en "Local: solo yo, solo aquí".

## Paso 5. Consulta el formato vigente

Lee la página oficial que corresponde, hoy:

| Pieza | Página |
|-------|--------|
| Skill | https://code.claude.com/docs/en/skills |
| Hook | https://code.claude.com/docs/en/hooks-guide |

Usa solo los campos que la pieza necesita.

## Paso 6. Escríbela

Muestra a la persona el contenido completo y la ruta antes de crear el archivo.

**Pregunta: ¿Creo esta pieza?**
Opciones: "Sí", "Cambiar algo" y "No".

### Si es una skill

- La descripción decide cuándo se carga sola: di qué hace y **cuándo usarla**, con
  las palabras que la persona usaría al pedirlo.
- El cuerpo: para qué sirve, reglas, pasos numerados y cómo se sabe que quedó bien.
- Si tiene preguntas para la persona, escribe su texto exacto y sus opciones.
- El material largo de consulta va en archivos aparte dentro de su carpeta.

### Si la skill corre aparte

Es una skill con `context: fork` en su encabezado: corre fuera de la conversación,
sin verla, y devuelve solo su resultado.

- Dale una sola tarea clara y el formato exacto de lo que debe devolver.
- **Que se baste sola.** No ve la conversación ni, con `agent: Explore`, el
  `CLAUDE.md`: el cuerpo dice qué leer y usa `$ARGUMENTS` para recibir el encargo.
- **Solo las herramientas que necesita.** Si solo lee, usa `agent: Explore`, que
  no puede escribir archivos.
- **El modelo más barato que sirva** (`model`): uno pequeño para leer y resumir,
  uno intermedio para investigar o revisar. Uno grande solo si la persona lo pide
  sabiendo que cuesta más.
- Lo que no necesita criterio va en un script dentro de su carpeta, que la skill
  corre y autoriza en `allowed-tools`.
- No la uses para construir: el trabajo que cambia archivos se hace en la
  conversación, donde la persona lo ve.

### Si es un hook

Un hook es un programa que se ejecuta solo en el equipo de la persona, con sus
mismos permisos. Por eso:

- Muestra el programa completo y explica en simple qué hace cada parte.
- Di el riesgo: si tiene un error, puede frenar el trabajo o ejecutar algo no
  deseado cada vez que se active.
- Que haga una sola cosa, que termine rápido y que, si falla, no deje el trabajo
  bloqueado sin explicación.
- El programa vive en el proyecto, en `.claude/hooks/`, con nombre en inglés.
- Si el proyecto ya usa el arnés, revisa antes si lo que se quiere se logra con una
  comprobación o una protección de la skill `rules`: es más simple y queda
  registrado.

## Paso 7. Pruébala

- **Skill:** pídele a la persona que haga el pedido con sus palabras, o hazlo tú, y
  comprueba que se carga y que sigue los pasos.
- **Skill que corre aparte:** dale una tarea real y revisa que devuelve lo pedido
  en el formato pedido.
- **Hook:** provoca el momento en que debe activarse y comprueba que hizo lo
  esperado; provoca también un caso en que no debe hacer nada.

Si no se pudo probar, dilo con claridad. Corrige lo que la prueba muestre.

## Paso 8. Regístrala

1. Agrega su fila en "Dónde buscar" de `CLAUDE.md`, si es del proyecto.
2. Si reemplaza una nota o un texto de instrucciones, bórralo: ya no hace falta.
3. Resume en dos o tres líneas: qué se creó, dónde, cómo se usa y cómo se quita.

## Adaptar una pieza del arnés

- **Una skill del arnés no se reemplaza por nombre:** las del plugin llevan su
  prefijo y una propia convive con ella. Crea la tuya con otro nombre y anota en
  "Dónde buscar" de `CLAUDE.md` que en este proyecto se usa esa.
- **Quitar una skill del arnés del flujo** se hace con una regla de permisos que
  la niega (por ejemplo, `Skill(starter:review)`), con la skill `rules`.
- Si la mejora serviría a cualquiera que use el arnés, dilo: conviene proponerla
  para el plugin en vez de dejarla solo aquí.
