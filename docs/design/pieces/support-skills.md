# Piezas: `brainstorm`, `issue`, `improve` y `decide`

Decididas y construidas el 2026-12-02. Los flujos generales están en
`../usage-moments.md` (momentos 2 y 7).

## `brainstorm`

- Cuatro preguntas fijas: para quién es, qué problema resuelve, cómo lo resuelven
  hoy y cuál es la versión más pequeña que ya sería útil.
- Pone la idea a prueba con el subagente `researcher`: riesgos y cosas parecidas
  que ya existan.
- Escribe `docs/knowledge/idea.md` con la misma plantilla que usa `new-project`,
  que así se salta las preguntas ya respondidas.
- No habla de tecnología.
- Cierra con "¿Qué hacemos con la idea?".

## `issue`

- Crea, muestra y cierra incidencias en `docs/issues/`.
- El tipo y la importancia los propone la skill; la persona corrige si quiere.
- Anotar no obliga a arreglar.
- Si no hay base de incidencias, ofrece crearla. Si el proyecto usa un sistema
  externo, trabaja con ese.
- "Qué falta" se responde desde las incidencias, no de memoria. El aviso de inicio
  del plugin lo recuerda.

## `improve`

- Propone mejoras al arnés una por una, con beneficio, riesgo, archivo y nivel.
  Opciones: "Aplicar", "No" y "Más adelante".
- Filtro antes de anotar: solo lo que cambiaría el trabajo futuro, que no se vea ya
  en el código, que no haya pasado una sola vez y que no esté anotado.
- Las notas de trabajo no crean archivos; solo se guarda lo aceptado.
- Una mejora que es una regla se crea con `rules`, con su mecanismo.
- Las piezas de base del plugin no se editan: se crea una versión propia en el
  proyecto o en la base personal, que tiene prioridad.
- La revisión general también limpia: notas repetidas o viejas, orientaciones que
  se incumplen, registro de reglas desalineado, `CLAUDE.md` largo, cosas en el
  nivel equivocado e incidencias ya resueltas.

## `decide` y el procedimiento compartido

- `shared/compare-options.md` reúne en un solo lugar cómo se comparan opciones:
  investigar en fuentes oficiales, presentar por consecuencias y costos, recomendar
  con su porqué, dejar decidir o delegar, y escribir la decisión.
- Lo usan `new-project`, `work` y `decide`.
- `decide` es una skill corta para cuando alguien pide directamente ayuda para
  elegir.

## Primera prueba real

2026-12-02. Las cuatro se activaron solas con un pedido en palabras propias.

- `issue`: creó la base, anotó la incidencia con tipo e importancia propuestos y
  respondió "qué falta" desde el índice. Se corrigió: la pregunta salió con
  contexto y paréntesis, porque a la skill le faltaba la sección "Cómo preguntar".
- `improve`: encontró cuatro puntos reales, entre ellos un choque entre una
  incidencia y una decisión escrita. Se corrigió: tras elegir en la lista empezó a
  aplicar sin haber mostrado beneficio y riesgo de cada una. Ahora la lista trae
  esos datos, elegir es aceptar, y lo que baja una protección o cambia algo ya
  decidido se confirma siempre por separado.
- `decide`: revisó las decisiones escritas y lanzó al `researcher`, pero con una
  lista de opciones armada de memoria. Se corrigió: ahora se le describe la
  necesidad y él busca primero qué existe hoy; al presentar se dice de dónde
  salieron las opciones.
- `brainstorm`: abrió con entusiasmo exagerado. Se corrigió: tono sereno.

## Sin probar

- Los flujos completos de `brainstorm` y `decide`.
- Las correcciones de esta prueba.
