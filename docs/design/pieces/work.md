# Pieza: `work`

Skill del momento 5 (trabajo diario). Decidida y construida el 2026-12-02. El flujo
general está en `../usage-moments.md`.

## Cómo se activa

Nadie escribe el nombre de la skill antes de cada pedido. Al crear la base del
arnés, `CLAUDE.md` lleva una regla corta: todo cambio sigue el flujo de trabajo del
arnés. Como ese archivo se carga en cada conversación, el flujo se aplica solo.
También se puede invocar a mano.

## Tamaños

| Tamaño | Criterio | Qué hace |
|--------|----------|----------|
| Pequeño | Un solo lugar, sin decisiones, fácil de deshacer | Directo y comprueba |
| Mediano | Varios lugares o alguna decisión | Plan corto, incidencia, trabajo, comprobación |
| Grande | Muchas partes o decisiones importantes | Incidencia, plan por partes, subagentes y segunda mirada |

Ante la duda, el tamaño mayor.

## Decisiones

- **Vuelta atrás:** antes de algo mediano o grande, si hay trabajo sin guardar se
  ofrece un punto de guardado. Así se cumple la regla de no romper sin vuelta atrás,
  que el `guard` no puede cubrir porque no conoce el tamaño del cambio.
- **Comprobar de verdad:** nunca se dice "listo" sin comprobar, y siempre se dice
  qué no se pudo comprobar. Lo que se ve en pantalla se mira en un navegador si hay
  herramienta; si no, se indica exactamente qué revisar.
- **Subagentes:** `implementer` (Sonnet) ejecuta un plan aprobado; `reviewer`
  (Sonnet) hace la segunda mirada y solo informa. La conversación principal
  planifica y revisa.
- **Preguntas fijas:** "¿Guardo primero lo que hay?", "¿Sigo con este plan?" y
  "¿Guardo este avance?".
- **Autonomía:** si la persona eligió avanzar sin preguntar, el plan de lo mediano
  se muestra y se sigue, y el avance se guarda solo. Lo grande siempre espera el
  plan aprobado. Publicar siempre pide confirmación.
- **Registro:** la incidencia se cierra con lo hecho; una decisión se anota solo si
  hubo una de verdad; lo visto de paso queda como incidencias nuevas.

## Sin probar

- El flujo completo en una conversación real.
- Si la regla en `CLAUDE.md` basta para que la skill se aplique sola.
- Los subagentes `implementer` y `reviewer`.
