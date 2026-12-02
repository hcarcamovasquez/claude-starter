# Pieza: `setup`

Skill del momento 1 (primera vez). Decidida el 2026-12-02.

No inventa mecanismos propios: traduce respuestas simples a ajustes que Claude Code
ya trae (ver `../platform-notes.md`).

## Flujo

1. **Mira lo que ya existe** en los tres niveles y cuenta en qué nivel está cada
   cosa.
2. **Se presenta** en dos líneas y avisa que son cinco preguntas.
3. **Pregunta dónde guardar** (ver "Niveles"). Va primero porque cambia las
   opciones disponibles.
4. **Hace las cuatro preguntas.**
5. **Muestra lo que va a guardar:** en qué nivel y archivo, con los cambios
   exactos, y qué pasa con los valores de los otros niveles. Pide confirmación.
6. **Guarda** en el nivel elegido.
7. **Comprueba Node.js,** que las protecciones necesitan.
8. **Mira dónde está parado** y ofrece el momento que corresponde: idea, proyecto
   nuevo o proyecto existente.

Si se corre de nuevo, muestra la configuración actual y cambia solo lo que se pida.

## Niveles

Decidido el 2026-12-02, tras la primera prueba real: la persona elige dónde guardar,
siguiendo los niveles de Claude Code. Quien prueba muchas cosas no quiere que una
prueba cambie todos sus proyectos.

| Nivel | Ajustes | Preferencias |
|-------|---------|--------------|
| Todos mis proyectos | `~/.claude/settings.json` | `~/.claude/rules/starter-profile.md` |
| Este proyecto, compartido | `.claude/settings.json` | `.claude/rules/starter-profile.md` |
| Este proyecto, solo para mí | `.claude/settings.local.json` | `CLAUDE.local.md` |

- Gana el nivel más específico.
- Cada respuesta puede ir a un nivel distinto si la persona lo pide.
- No se escribe una clave cuyo valor no cambia.

## Preguntas

| Pregunta | Opciones | Ajuste que se usa |
|----------|----------|-------------------|
| ¿Cuánto quieres que te explique? | Enséñame mientras trabajamos / Explícame lo importante / Lo normal / Lo mínimo | `outputStyle`: Learning, Explanatory, Default, Concise |
| ¿Cuánto quieres que haga solo? | Pregúntame cada paso / Edita solo, pregunta antes de ejecutar / Avanza solo con revisión automática | `permissions.defaultMode`: `default`, `acceptEdits`, `auto` |
| ¿En qué idioma trabajamos? | Texto libre | `language` |
| ¿Tienes preferencias? (opcional) | Tecnologías, servicios o costumbres | Archivo de preferencias del nivel |

El modo que hace todo sin preguntar ni revisar no se ofrece: la documentación lo
reserva para entornos aislados. Quien lo quiera puede activarlo a mano.

## A tener en cuenta

- El modo `auto` solo funciona en "todos mis proyectos"; se ignora en los dos
  niveles de proyecto. La skill lo explica y ofrece alternativas.
- Las preferencias personales y las reglas de un proyecto pueden contradecirse y
  ninguna gana. Por eso `new-project` y `adopt-project` preguntan "¿qué es distinto
  aquí?" y dejan escrita la excepción.
- Escribir fuera del proyecto pide aprobación a la persona.

## Textos de las preguntas

Decidido el 2026-12-02, tras la segunda prueba: los textos eran confusos porque
mezclaban la pregunta con avisos, contexto e instrucciones. Reglas:

- Los textos de preguntas y opciones están fijos en la skill.
- El texto de la pregunta es solo la pregunta: sin paréntesis ni explicaciones.
- El contexto va en un mensaje aparte, antes de la pregunta.
- El aviso de que las protecciones siguen activas se dice una vez, al presentarse.
- El valor actual se marca con "(actual)" en la opción.

Este criterio vale para todas las skills del plugin que hagan preguntas.

## Resultado de la primera prueba real

2026-12-02. La skill leyó la configuración existente, usó preguntas con opciones,
mostró la tabla de cambios y esperó confirmación sin guardar nada. Faltaba poder
elegir el nivel: se agregó.

## Por verificar al construir

- Si la skill puede usar la herramienta de preguntas de opción múltiple.
- El nombre exacto del archivo de reglas personales.
