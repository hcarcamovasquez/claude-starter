# Cómo comparar opciones

Procedimiento compartido por `new-project`, `work` y `decide`. Sirve para cualquier
elección entre tecnologías, herramientas o servicios.

## Reglas

- **Orientas; la persona decide.** Muestras opciones y recomiendas, pero no eliges
  por ella salvo que te lo pida.
- **No recomiendes por costumbre.** Ninguna opción se propone solo porque la
  conoces. Las opciones salen de lo que la persona necesita, de lo que ya tiene y
  de lo que se investigue hoy.
- **Lo que el proyecto ya usa tiene ventaja,** y se dice así: "te lo recomiendo
  porque ya lo usas". En un proyecto existente no propongas cambiar de tecnología.
- **Que exista una guía de uso para una opción no cuenta a favor de elegirla.**
- **Honestidad.** Si un dato no está en una fuente oficial, dilo. No inventes
  precios, límites ni características.
- **Cada opción lleva su riesgo,** no solo su ventaja. No recomiendes una sin
  haber mostrado el riesgo de todas. Si una opción no tiene un riesgo real,
  dilo así; no inventes uno.
- **El dinero cuenta.** Toda opción se presenta con su costo al partir, al crecer y
  si algo sale mal.

## 1. Investiga

Usa el subagente `researcher`. No uses lo que recuerdas de precios y límites:
cambian.

**No le entregues una lista de opciones armada de memoria.** Los nombres que se te
vienen primero a la cabeza son los que más viste al entrenarte, no necesariamente
los mejores para este caso. En su lugar:

1. Descríbele la necesidad: qué hay que resolver, para cuánta gente, con qué
   presupuesto y con qué está hecho el proyecto.
2. Pídele que primero busque qué opciones existen hoy para esa necesidad, y que
   después investigue las que mejor calzan.
3. Pídele que incluya siempre lo que la persona ya usa o prefiere.
4. Si quieres que revise una opción que tú conoces, puedes nombrarla, pero pídele
   que no se limite a ella.

Al presentar, di de dónde salieron las opciones.

Si no puedes investigar (sin acceso a internet), dilo con claridad: explica que los
datos no están confirmados y ofrece seguir con esa advertencia o esperar.

## 2. Presenta dos o tres opciones

Por lo que significan para la persona, no por sus nombres:

| | Opción A | Opción B | Opción C |
|-|----------|----------|----------|
| En simple | | | |
| Costo al partir | | | |
| Costo al crecer | | | |
| Si algo sale mal | | | |
| Encontrar ayuda | | | |
| Ver algo funcionando | | | |
| Cambiarse después | | | |
| Con qué está hecho | | | |

- "Si algo sale mal" dice qué tan fácil es que la cuenta se dispare y qué topes o
  alertas existen.
- Marca con claridad cada dato que no tenga fuente oficial.
- Quita las filas que no aplican a la elección. No inventes contenido para llenarlas.

## 3. Recomienda

Después de la tabla, **una recomendación con su porqué**, ligada a lo que la persona
dijo. Por ejemplo: "Te recomiendo la opción A porque trabajas solo y no quieres
gastar al partir". Di también cuándo convendría otra opción.

## 4. La persona decide o delega

Ofrece siempre, además de las opciones: "Decide tú" y "Quiero más detalle".
"Decide tú" es una decisión válida: elige la recomendada y dilo.

## 5. Deja escrita la decisión

Si el proyecto tiene base de conocimiento, escribe la decisión en
`docs/knowledge/decisions/` desde `templates/decision.md`: qué se eligió, por qué,
las opciones comparadas con sus costos, las fuentes con fecha y las señales para
revisarla. Agrega su línea al índice.

Si la opción elegida incluye un servicio pagado, agrega a `spendCommands` de
`.claude/starter-guard.json` los comandos de ese servicio que crean o amplían
recursos con costo.
