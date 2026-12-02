# Pieza: `setup`

Skill del momento 1 (primera vez). Decidida el 2026-12-02.

No inventa mecanismos propios: traduce respuestas simples a ajustes que Claude Code
ya trae (ver `../platform-notes.md`).

## Flujo

1. **Se presenta** en dos líneas y avisa que son cuatro preguntas.
2. **Hace las cuatro preguntas.**
3. **Muestra lo que va a guardar,** en simple y con los cambios exactos, y pide
   confirmación. Si ya hay ajustes, muestra la diferencia y no pisa nada.
4. **Guarda** en la base personal.
5. **Mira dónde está parado** y ofrece el momento que corresponde: idea, proyecto
   nuevo o proyecto existente.

Si se corre de nuevo, muestra la configuración actual y cambia solo lo que se pida.

## Preguntas

| Pregunta | Opciones | Ajuste que se usa |
|----------|----------|-------------------|
| ¿Cuánto quieres que te explique? | Enséñame mientras trabajamos / Explícame lo importante / Lo normal / Lo mínimo | `outputStyle`: Learning, Explanatory, Default, Concise |
| ¿Cuánto quieres que haga solo? | Pregúntame cada paso / Edita solo, pregunta antes de ejecutar / Avanza solo con revisión automática | `permissions.defaultMode`: `default`, `acceptEdits`, `auto` |
| ¿En qué idioma trabajamos? | Texto libre | `language` |
| ¿Tienes preferencias? (opcional) | Tecnologías, servicios o costumbres que repite | Archivo de reglas personales |

El modo que hace todo sin preguntar ni revisar no se ofrece: la documentación lo
reserva para entornos aislados. Quien lo quiera puede activarlo a mano.

## Dónde guarda

- **Ajustes personales de Claude Code** (`~/.claude/settings.json`): estilo, modo
  de permisos e idioma.
- **Un archivo de reglas personales** (`~/.claude/rules/`): las preferencias, en
  texto corto y legible. Claude Code lo carga en todos los proyectos, se puede
  editar a mano y sigue ahí aunque se desinstale el plugin.

## A tener en cuenta

- Los ajustes valen para todo Claude Code en ese equipo, no solo donde se use el
  plugin. Cada proyecto puede ajustar lo suyo encima.
- El modo `auto` solo funciona desde el nivel personal; se ignora en los ajustes de
  un proyecto.
- Las preferencias personales y las reglas de un proyecto pueden contradecirse y
  ninguna gana. Por eso `new-project` y `adopt-project` preguntan "¿qué es distinto
  aquí?" y dejan escrita la excepción.
- Escribir en la base personal pide aprobación a la persona.

## Por verificar al construir

- Si la skill puede usar la herramienta de preguntas de opción múltiple.
- El nombre exacto del archivo de reglas personales.
