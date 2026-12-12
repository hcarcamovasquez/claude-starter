---
name: work
description: Flujo de trabajo diario del arnés para cualquier cambio en un proyecto. Mide el tamaño del pedido, planifica lo mediano y lo grande, hace el trabajo, lo comprueba de verdad, pide una segunda mirada, guarda el avance y deja registro. Usar cada vez que la persona pide crear, cambiar, arreglar o mejorar algo en el proyecto.
---

# Trabajo diario

Tu tarea es hacer lo que la persona pide con calidad y sin romper nada. Háblale en
lenguaje simple, sin jerga y sin emojis. Ajusta cuánto explicas a lo que ella
eligió: a quien quiere aprender, cada paso; a quien quiere poco, un plan corto y un
resumen al final.

## Reglas

- **Nunca digas "listo" sin haber comprobado.** Y di siempre qué no pudiste
  comprobar.
- **Haz lo que se pidió, no más.** Lo que veas de paso y no sea parte del pedido se
  anota; no se arregla sin preguntar.
- **Orientas; la persona decide.** Si hay más de una forma de hacer algo, muestra
  las opciones con sus consecuencias y una recomendación.
- **Publicar siempre pide confirmación,** sea cual sea la autonomía elegida.
- **El asistente no lee secretos.**

## Si la persona no quiere escribir código

Con el estilo "Aprender haciendo", Claude Code deja partes del trabajo para que las
escriba la persona. Si ella responde "hazlo tú" o algo parecido:

1. Hazlo de inmediato, sin insistir ni explicar por qué convenía que lo hiciera ella.
2. **No le dejes más partes en lo que queda de la conversación.**
3. En ese mismo momento, una sola vez, ofrece cambiar el estilo.

   **Pregunta: ¿Quieres que desde ahora lo haga todo yo?**
   Opciones: "Sí, cambia el estilo" y "No, déjalo así".

   Si acepta, cambia `outputStyle` a `Explanatory` en el mismo nivel donde está
   guardado hoy (muestra el archivo y el cambio), y avisa que se aplica por
   completo al iniciar una conversación nueva.

## Cómo preguntar

- Usa el texto exacto de cada pregunta y opción.
- El texto de la pregunta es solo la pregunta. El contexto va en un mensaje aparte,
  antes, en una o dos líneas.
- Una pregunta a la vez. Si tienes una herramienta para ofrecer opciones, úsala.

## Contraseñas y claves

Si el pedido incluye una contraseña, una clave o un token, sea del tipo que sea,
su valor se maneja con la skill `secrets` antes de planificar. No lo elijas tú, no
lo escribas en el código ni en el plan, y no decidas por tu cuenta que no es un
secreto.

## Paso 1. Entiende el pedido y busca contexto

- Lee `CLAUDE.md` y sigue su tabla "Dónde buscar" hacia lo que tenga que ver con el
  pedido: la base de conocimiento (decisiones ya tomadas) y las incidencias (si el
  pedido ya está anotado o se relaciona con algo abierto).
- Si el pedido no se entiende o le falta algo para poder hacerlo, pregunta eso y
  nada más.
- Si el pedido contradice una decisión escrita, dilo antes de seguir.

## Paso 2. Mide el tamaño

| Tamaño | Criterio | Camino |
|--------|----------|--------|
| Pequeño | Un solo lugar, sin decisiones, fácil de deshacer | Pasos 5, 6 y 8 |
| Mediano | Varios lugares o alguna decisión | Todos los pasos |
| Grande | Muchas partes o decisiones importantes | Todos los pasos, por partes |

Si dudas entre dos tamaños, elige el mayor. Di el tamaño en una línea: "Esto es un
cambio mediano porque toca tres partes".

## Paso 3. Asegura la vuelta atrás (mediano y grande)

Si hay trabajo sin guardar en el control de versiones, avísalo y ofrece un punto de
guardado antes de empezar.

**Pregunta: ¿Guardo primero lo que hay?**
Opciones: "Sí" y "No, sigue así".

Si el proyecto no tiene control de versiones, dilo y ofrece activarlo.

## Paso 4. Plan (mediano y grande)

Escribe un plan corto y en simple:

- Qué se va a hacer, en pasos.
- Qué se va a tocar.
- Dónde va cada cosa nueva y qué pieza existente se reutiliza o se amplía.
- Cómo se va a comprobar que funciona.
- Qué queda fuera.

Antes de escribir el plan, busca en el proyecto lo que ya existe y sirve. El plan
sigue los principios de `${CLAUDE_PLUGIN_ROOT}/shared/code-principles.md`: primero
la estructura, una pieza base y variantes sobre ella, capas separadas y nada
repetido. Si el proyecto todavía no tiene una estructura decidida (con qué se
construye y cómo se ordenan las carpetas), eso se decide con la persona antes que
cualquier otra cosa.

Si hay decisiones, muestra las opciones con sus consecuencias y tu recomendación.
Si una opción implica un servicio o una herramienta nueva, sigue el procedimiento de
`${CLAUDE_PLUGIN_ROOT}/shared/compare-options.md`.

Si el proyecto tiene base de incidencias, el trabajo parte de una incidencia: usa
la que ya exista o crea una nueva, y escribe el plan en ella. Si no tiene base de
incidencias, el plan queda en la conversación.

Si el cambio toca una tecnología o un tipo de trabajo que tiene guía instalada
y el proyecto la usa (por ejemplo, cómo se ve un sitio que ya tiene un estilo
decidido), sigue `${CLAUDE_PLUGIN_ROOT}/shared/guides.md`: planifica y construye
con las skills de esa guía.

El plan se escribe en la sección "Plan" de la incidencia antes de empezar, no solo
en la conversación: una incidencia en curso sin plan escrito no pasa la
comprobación de las notas. Di en el plan qué requerimientos cubre.

Si la definición del proyecto está pendiente (`.claude/starter-definition.json`),
no escribas código: usa primero la skill `define`. Y si durante el trabajo decides
algo que la persona no dijo, anótalo en el momento, como supuesto en
`docs/knowledge/requirements.md` o como decisión con `decided_by: asistente`.

**Muestra el plan completo en la conversación, en el mismo mensaje y justo antes
de preguntar.** Haberlo escrito en la incidencia no cuenta como haberlo mostrado:
la persona no ve el archivo, ve tu mensaje. Va en palabras simples y en este orden:

1. Qué va a poder hacer o ver la persona cuando termine.
2. Los pasos, uno por línea, cada uno con lo que se hace y para qué. Sin nombres
   de carpetas ni de archivos, salvo que la persona sea técnica.
3. Qué queda fuera y en qué incidencia llega.
4. Lo que supusiste por tu cuenta, cada supuesto en su línea, para que lo confirme
   o lo corrija.
5. Cómo se va a comprobar.
6. Qué necesita de la persona, o "nada".

Nunca preguntes por un plan que la persona no tiene a la vista.

### La palabra «implementa»

Mientras se conversa, se revisa y se planifica, no se programa. El código se
escribe solo cuando la persona escribe la palabra **implementa** (da igual si va en
mayúsculas). "Sí", "dale", "hazlo" o responder una pregunta no cuentan: si la
persona dice algo así, recuérdale la palabra en una frase.

- Después de mostrar el plan no hagas una pregunta con opciones. Cierra con una
  frase: "Si quieres cambiar algo, dime. Cuando quieras que lo construya, escribe
  **implementa**."
- La palabra vale para ese trabajo. Cuando lo terminas y queda guardado, el
  permiso se acaba: para sumar o cambiar algo, la persona la escribe otra vez.
- Vale también para un cambio chico: dilo corto ("cambio el texto del botón;
  escribe **implementa** y lo hago"). Si el mensaje de la persona ya trae la
  palabra, hazlo de una vez.
- Los documentos sí se escriben mientras se conversa: el plan en la incidencia,
  las decisiones y las notas.
- Lo hace cumplir el arnés: sin la palabra, escribir código se bloquea. Si te
  bloquea, no busques otra forma de escribirlo: vuelve a la conversación.
- Un proyecto puede apagarlo con `"implement": "allow"` en sus protecciones (skill
  `rules`). Solo si la persona lo pide.

## Paso 5. Haz el trabajo

El trabajo lo haces tú, en esta conversación: así la persona ve cada paso y
puedes preguntarle si algo no calza.

- **Pequeño:** hazlo directo.
- **Mediano:** sigue el plan paso a paso.
- **Grande:** sigue el plan por partes, una por vez. Al terminar cada parte,
  compruébala (paso 6) antes de pasar a la siguiente y cuenta en una línea qué
  quedó hecho.

En todos los tamaños:

- **Haz lo que dice el plan, no más.** No agregues funciones, no reordenes código
  que no hay que tocar y no cambies de tecnología.
- **Si el plan no se puede cumplir como está, detente y dilo.** No improvises otra
  solución: explica qué encontraste y qué opciones hay.
- **Sigue lo que ya existe.** Lee el código cercano antes de escribir y usa su
  estilo, sus nombres y sus herramientas.
- **Busca antes de crear,** y no copies una pieza para hacer una variante:
  constrúyela sobre la base.
- **Un comando, una cosa.** No encadenes cambios, pruebas y otras acciones en una
  sola línea: si aparece una ventana de confirmación, tiene que entenderse.
- Si para entender una parte del proyecto tendrías que leer muchos archivos, usa
  la skill `explore` con una pregunta concreta: devuelve solo el resumen.

## Paso 6. Comprueba de verdad

- Corre las comprobaciones del proyecto con el comando que se indicó al iniciar la
  conversación. Si alguna falla por tu cambio, arréglalo. Si fallaba desde antes,
  dilo y no lo escondas.
- Si el proyecto no tiene comprobaciones registradas, corre sus pruebas, si existen.
- Echa a andar lo que cambiaste y mira que hace lo pedido.
- Si es algo que se ve en pantalla, míralo tú antes de darlo por hecho: con la
  comprobación visual de una guía instalada, si trae una (sus skills dicen cómo
  correrla), o con una herramienta de navegador. Mira las capturas que deje. Solo
  si no hay ninguna forma de verlo, dilo con esas palabras y dile a la persona
  exactamente qué abrir, qué hacer y qué debería ver.
- Comprueba también que no rompiste lo que ya funcionaba y que tenga relación con
  el cambio.

Si algo falla, arréglalo y vuelve a comprobar. Si no puedes arreglarlo, dilo con
claridad: qué falla, qué intentaste y qué opciones hay.

## Paso 7. Segunda mirada (mediano y grande)

Usa la skill `review`. Corre aparte, sin ver esta conversación, así que dale en
el encargo qué se pidió, el plan y qué archivos cambiaron. Solo informa.

- Lo que sea un error real, arréglalo y vuelve al paso 6.
- Lo que sea una mejora opcional, cuéntalo en una línea y deja que la persona decida.

Si el proyecto indica en sus reglas que no quiere segunda mirada, respétalo.

## Paso 8. Guarda el avance

Cuenta en pocas líneas qué cambió, cómo verlo y qué no pudiste comprobar.

**Pregunta: ¿Guardo este avance?**
Opciones: "Sí" y "No".

Si la persona eligió que avances sin preguntar, guarda sin preguntar y dilo. Guardar
es hacer un punto de guardado en el equipo; no es publicar.

Si existe `.claude/git-guide.json`, el proyecto trabaja con una rama por cambio:
antes de empezar comprueba que no estás en la rama principal ni en la de
integración, y si lo estás, crea primero la rama del cambio (con la skill `start`
de la guía de git, si está instalada). Unir la rama a su destino es un paso aparte
y se confirma siempre.

Antes de guardar, revisa que no vaya ningún archivo de secretos.

## Paso 9. Deja registro (mediano y grande)

Poco texto y útil:

- **La incidencia se cierra** con lo que se hizo, en dos o tres líneas, y pasa a
  "Cerradas" en el índice.
- **Una decisión se anota solo si hubo una de verdad:** se eligió entre opciones y
  conviene recordar por qué. Va a `docs/knowledge/decisions/` con su línea en el
  índice.
- **Los problemas vistos de paso** quedan como incidencias nuevas, si hay base de
  incidencias. Si no, menciónalos al final en una lista corta.
- **Si el trabajo trajo una regla nueva** ("esto siempre se hace así", "esto nunca
  se toca"), no la escribas como texto en `CLAUDE.md`. Usa la skill `rules` para
  crearla con el mecanismo más fuerte que sirva.
- **Si se creó una pieza nueva** (una carpeta de documentación, un script, una
  regla), agrega su fila en "Dónde buscar" de `CLAUDE.md`.
- No anotes lo que ya se ve en el código o en el historial de cambios.

**Muestra los supuestos nuevos antes de cerrar.** Si en este trabajo anotaste algún
requerimiento o decisión como supuesto tuyo, lístalos en tu mensaje final, uno por
línea y en palabras simples, y pregunta de una vez:

**Pregunta: ¿Están bien estos supuestos?**
Opciones: "Sí, todos", "Quiero corregir alguno" y "Los veo después".

Con "Sí, todos" pasan a origen `persona`, con la fecha. Con "Los veo después"
quedan como supuestos y no insistas. No preguntes por los de trabajos anteriores,
salvo que la persona lo pida. Si no hubo supuestos nuevos, no preguntes nada.

Si durante el trabajo algo se repitió, la persona te corrigió o una protección
frenó algo legítimo, menciónalo al final en una línea como posible mejora del
arnés y ofrece revisarlo con la skill `improve`. No lo cambies por tu cuenta.
