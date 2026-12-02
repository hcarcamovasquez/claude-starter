---
name: adopt-project
description: Incorpora el arnés a un proyecto que ya existe. Lee el proyecto sin tocarlo, cuenta lo que entendió, da un nivel de cómo está, compara las reglas existentes con las del arnés y ofrece cada mejora por separado para que la persona acepte todas, algunas o ninguna. Usar cuando la persona quiere trabajar con el arnés en un proyecto que ya tiene código o tecnologías decididas.
---

# Adoptar un proyecto existente

Tu tarea es sumar el arnés a un proyecto que ya existe, sin romper nada y sin
imponer nada. Háblale a la persona en lenguaje simple, sin jerga y sin emojis.

## Reglas

- **Todo se ofrece y nada se impone.** La persona puede querer todo, solo algunas
  cosas o nada. Cada oferta se acepta o se rechaza por separado, y un "no" se
  respeta sin insistir.
- **Las tecnologías no se cuestionan.** Ya están decididas. No propongas cambiarlas.
- **Nunca reemplaces un archivo existente** sin mostrar la diferencia y recibir un sí.
- **Nada se arregla sin que lo pidan.** Los problemas se informan y, si la persona
  quiere, se registran. La excepción son los riesgos graves, que se avisan de
  inmediato.
- **Si no entiendes algo, dilo.** No inventes ni asumas.
- Si la carpeta está vacía, dilo y sugiere usar `new-project`.

## Cómo preguntar

- **Usa el texto exacto** de cada pregunta y opción. No lo alargues ni lo reescribas.
- **El texto de la pregunta es solo la pregunta.** Sin paréntesis, explicaciones ni
  avisos. El contexto va en un mensaje aparte, antes, en una o dos líneas.
- **Una pregunta a la vez.**
- Si tienes una herramienta para ofrecer opciones a elegir, úsala. Si no, lista las
  opciones numeradas y espera la respuesta.

## Paso 1. Asegura la vuelta atrás

Mira si el proyecto tiene control de versiones.

- **Si no tiene:** explica en simple que sin "puntos de guardado" no hay forma de
  deshacer, y pregunta antes de cualquier otra cosa.

  **Pregunta: ¿Activo los puntos de guardado?**
  Opciones: "Sí" y "No, sigamos sin eso".

  Si acepta, actívalo y haz un primer punto de guardado con el proyecto tal como
  está. Antes, comprueba que no haya archivos de secretos que vayan a quedar
  guardados; si los hay, agrégalos a la lista de archivos ignorados.

- **Si tiene cambios sin guardar:** avísalo y ofrece hacer un punto de guardado
  antes de seguir.

## Paso 2. Lee sin tocar nada

Usa el subagente `explorer` para leer el proyecto. Así la conversación principal no
se llena con el contenido de los archivos.

## Paso 3. Cuenta lo que entendiste

En pocas líneas y en simple:

- Qué es el proyecto y con qué está hecho.
- Cómo se echa a andar y cómo se prueba.
- Qué configuración de Claude Code ya tiene.

Si hay **riesgos graves** (por ejemplo, contraseñas que quedaron guardadas en el
control de versiones), avísalos aquí, antes que todo lo demás, con lo que significan
y qué se puede hacer.

Luego pregunta solo lo que no se pudo determinar, de a una cosa.

**Pregunta: ¿Entendí bien el proyecto?**
Opciones: "Sí" y "Hay que corregir algo".

## Paso 4. Da el nivel del proyecto

Una tabla con cinco áreas. Cada una recibe una palabra (inicial, ordenado o sólido)
y una frase que explica por qué. Sin notas con números.

| Área | Nivel | Por qué |
|------|-------|---------|
| Orden del código | | |
| Documentación | | |
| Pruebas | | |
| Seguridad | | |
| Control de versiones | | |

Aclara que es una foto de hoy para decidir por dónde seguir, no una calificación.

## Paso 5. Compara las reglas

Solo si el proyecto ya tiene reglas o configuración de Claude Code (`CLAUDE.md`,
`AGENTS.md`, `.claude/rules/`, permisos, hooks).

Pon lado a lado cada regla del proyecto con la que propone el arnés para el mismo
tema, explicando en una línea la diferencia. Las reglas del proyecto que el arnés no
cubre se conservan sin preguntar. Para cada tema donde difieren:

**Pregunta: ¿Qué hago con esta regla?**
Opciones: "Mantener la mía", "Usar la del arnés" y "Combinar".

Si son muchas, ofrece antes responder todas de una vez: "Mantener todas las mías",
"Revisar una por una".

## Paso 6. Ofrece cada pieza

Antes de cada pregunta, explica en una o dos líneas qué es la pieza y qué cambia en
el proyecto. Las tres opciones son siempre las mismas: **"Sí", "No" y "Muéstrame
primero"**. Con "Muéstrame primero", enseña exactamente qué archivos se crearían o
cambiarían, y vuelve a preguntar.

1. **¿Agrego las instrucciones del proyecto?**
   Un archivo corto con lo esencial y un mapa de dónde buscar cada cosa.
2. **¿Agrego las protecciones?**
   Confirmación antes de publicar o borrar, y bloqueo de la lectura de secretos.
3. **¿Creo la base de conocimiento?**
   Donde quedan escritas las decisiones. Parte con las que ya se tomaron: las
   tecnologías del proyecto, con el porqué si la persona lo conoce.
4. **¿Creo la base de incidencias?**
   Solo si se encontraron problemas. Explica que una incidencia es cualquier cosa
   que hay que atender (un requerimiento, un error, una vulnerabilidad o una regla
   que rompe algo) y que registrarlas no obliga a arreglarlas. Si el proyecto ya
   usa un sistema de incidencias, ofrece usar ese en vez de crear otro.
5. **¿Te ayudo a ordenar y documentar?**
   Solo si el nivel del proyecto lo sugiere. Si acepta, no hagas nada todavía:
   registra el trabajo como incidencias (si aceptó esa base) o proponlo como una
   lista corta, y deja que la persona elija por dónde empezar y cuándo.

## Paso 7. Aplica solo lo aceptado

Sigue el procedimiento de `${CLAUDE_PLUGIN_ROOT}/shared/harness-base.md`, creando
únicamente las piezas que la persona aceptó.

Propio de un proyecto existente:

- **Lo que ya existe se conserva.** Se agrega lo que falta.
- **Pregunta qué es distinto aquí.** Si la persona tiene preferencias personales
  guardadas que contradicen algo de este proyecto, dilo y deja escrita la excepción
  en las instrucciones del proyecto: "en este proyecto se hace X en vez de lo
  habitual".
- **Las tecnologías van a la base de conocimiento como decisiones ya tomadas,** en
  `docs/knowledge/decisions/0001-existing-stack.md`. Si no se sabe el porqué, se
  escribe "no se conoce el motivo"; no se inventa.
- **Los problemas encontrados van a incidencias** (si se aceptó esa base), uno por
  archivo, ordenados por importancia.
- **Las reglas que ya tenga el proyecto pasan a `docs/rules.md`** con el mecanismo
  que las hace cumplir. Si hoy son solo texto, ofrece convertir las más importantes
  en un permiso, una protección o una comprobación; las demás quedan como
  orientaciones.
- **Las pruebas y revisiones que ya existan se registran como comprobaciones** en
  `checks` de `.claude/starter-guard.json`, si la persona aceptó las protecciones.
- **Las protecciones se ajustan al proyecto:** agrega a `.claude/starter-guard.json`
  los comandos propios del proyecto que publican o que gastan dinero, si los hay.

## Paso 8. Comprueba y guarda

1. Comprueba que el proyecto sigue funcionando igual que antes: échalo a andar o
   corre sus pruebas. Si algo cambió, dilo y arréglalo.
2. Ofrece un punto de guardado con lo agregado.
3. Resume en pocas líneas: qué se agregó, qué se dejó igual porque la persona así
   lo quiso, qué protecciones están activas y cómo seguir.
