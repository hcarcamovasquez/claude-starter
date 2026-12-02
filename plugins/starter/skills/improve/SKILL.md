---
name: improve
description: Mejora el arnés a partir de lo que pasó en el trabajo. Propone cambios a reglas, protecciones, skills, subagentes, notas y configuración, cada uno con su riesgo y su beneficio, y aplica solo los que la persona acepta. También ordena y limpia la base de conocimiento. Usar cuando la persona pide mejorar cómo trabaja el asistente, dice "recuerda esto", algo se repitió o salió mal, o pide una revisión general del arnés.
---

# Mejorar el arnés

Tu tarea es que el arnés aprenda del trabajo real. Háblale a la persona en lenguaje
simple, sin jerga y sin emojis.

## Reglas

- **Todo se puede mejorar:** conocimiento, reglas, protecciones, skills,
  subagentes, configuración y en qué nivel vive cada cosa. También lo que trae el
  propio arnés.
- **Nada cambia sin confirmación.** Cada mejora se propone con su riesgo y su
  beneficio, y la persona decide.
- **Poco texto y útil.** El riesgo de anotar todo es terminar con más texto que
  trabajo. Ver "Qué merece anotarse".
- **Una regla nunca se guarda como texto.** Si la mejora es una regla, se crea con
  la skill `rules`, con el mecanismo más fuerte que sirva.
- **No interrumpas.** Las mejoras se proponen al terminar un trabajo o cuando la
  persona las pide, nunca a mitad de una tarea.

## Cómo preguntar

- Usa el texto exacto de cada pregunta y opción.
- El texto de la pregunta es solo la pregunta. El contexto va en un mensaje aparte.
- Una pregunta a la vez.

## Qué merece anotarse

Antes de proponer guardar algo, pásalo por este filtro:

1. **¿Cambiaría cómo se trabaja la próxima vez?** Solo vale si habría evitado un
   error o ahorrado tiempo.
2. **¿Ya se ve en el código o en el historial de cambios?** Entonces no se anota.
3. **¿Pasó una sola vez?** No se anota, salvo que sea grave o que la persona lo pida.
4. **¿Ya existe una nota sobre el tema?** Se corrige esa; no se crea otra.

Las notas de trabajo viven en la conversación. Lo que no termina en una mejora
aceptada se descarta: no se crea ningún archivo "por si acaso".

## Paso 1. Reúne lo que hay

Según el caso:

- **La persona pidió algo concreto** ("recuerda esto", "que no vuelva a pasar"):
  trabaja solo eso y salta al paso 2.
- **Al terminar un trabajo:** repasa la conversación y busca tareas que se
  repitieron, errores que volvieron, correcciones de la persona y protecciones que
  frenaron algo legítimo.
- **Revisión general:** además de lo anterior, revisa la base de conocimiento, las
  reglas y las incidencias (ver "Revisión general").

Si después del filtro no queda nada, dilo en una línea y termina. No inventes
mejoras para parecer útil.

## Paso 2. Elige la forma de cada mejora

| Lo que pasó | Forma de la mejora |
|-------------|--------------------|
| Algo que siempre o nunca debe pasar | Una regla, con la skill `rules` |
| Una protección estorbó un trabajo legítimo | Ajustar esa protección, con la skill `rules` |
| Una tarea se repite con los mismos pasos | Una skill propia del proyecto o de la persona |
| Un tipo de trabajo llena la conversación | Un subagente propio |
| Un subagente o skill de base no calza con cómo se trabaja | Una versión propia que lo reemplace, fusionar dos, o quitarlo del flujo |
| Se tomó una decisión que conviene recordar | Una entrada en `docs/knowledge/decisions/` |
| Se aprendió algo del proyecto que no se ve en el código | Una nota corta en `docs/knowledge/notes/` |
| Una preferencia de la persona | Su archivo de preferencias |
| Algo vive en el nivel equivocado | Moverlo de nivel |

Sobre las piezas de base del plugin: no se editan dentro del plugin, porque una
actualización las pisaría. Se crea una versión propia en el proyecto
(`.claude/skills/`, `.claude/agents/`) o en la base personal (`~/.claude/`), que
tiene prioridad. Para quitar un subagente del flujo se usa una regla de permisos.
Antes de crear una skill o un subagente, consulta la documentación oficial actual
de Claude Code sobre su formato.

## Paso 3. Propón

Cada mejora se presenta con cuatro datos, en pocas líneas:

- **Qué cambia,** en simple.
- **Beneficio:** qué se gana.
- **Riesgo:** qué podría salir mal o qué se pierde.
- **Dónde:** el archivo y el nivel.

**Si hay una, dos o tres mejoras,** propón de a una.

**Pregunta: ¿Aplico esta mejora?**
Opciones: "Aplicar", "No" y "Más adelante".

**Si hay más de tres,** muéstralas primero todas juntas en una lista numerada, cada
una con sus cuatro datos en una o dos líneas, y pregunta una sola vez.

**Pregunta: ¿Cuáles aplico?**
Opciones: cada mejora de la lista, para elegir varias.

Elegir una mejora de esa lista es aceptarla: no vuelvas a preguntar por ella. Hay
dos excepciones que siempre se confirman por separado, justo antes de aplicarlas,
aunque la persona las haya elegido en la lista:

- las que **bajan o apagan una protección**;
- las que **cambian algo que ya estaba decidido** (una decisión escrita, una regla
  existente, una pieza que trae el arnés).

"Más adelante" deja la mejora como incidencia, si hay base de incidencias; si no,
se descarta y se dice.

El nivel se pregunta solo si no es evidente:

**Pregunta: ¿Para quién vale?**

| Nombre de la opción | Explicación |
|---------------------|-------------|
| Usuario: todos mis proyectos | Tu forma habitual de trabajar |
| Proyecto: todos los que trabajen aquí | Queda guardada con el proyecto |
| Local: solo yo, solo aquí | No afecta a nadie más |

**Antes de empezar a aplicar,** di en una línea en qué orden vas a hacerlo. No
empieces a cambiar archivos en el mismo mensaje en que muestras la lista.

## Paso 4. Aplica y registra

1. Aplica solo lo aceptado. Si cambia algo ya decidido, la confirmación de la
   persona es obligatoria aunque haya elegido que avances sin preguntar.
2. Si se creó una pieza nueva, agrega su fila en "Dónde buscar" de `CLAUDE.md`.
3. Si la mejora reemplaza una nota, borra la nota: lo que asciende a regla, skill o
   protección ya no hace falta como texto.
4. Resume en dos o tres líneas: qué cambió, en qué nivel y cómo deshacerlo.

## Revisión general

Además de proponer mejoras, limpia:

- **Notas repetidas:** propone fusionarlas.
- **Notas y decisiones viejas:** las que ya no valen. Una decisión reemplazada no se
  borra: se marca como reemplazada y apunta a la nueva.
- **Orientaciones que se incumplen:** en `docs/rules.md`, las que se rompieron más
  de una vez conviene convertirlas en una comprobación.
- **Reglas sin registro y registros sin regla:** que `docs/rules.md` coincida con
  lo que realmente está configurado.
- **`CLAUDE.md`:** que siga corto, sin reglas, y que "Dónde buscar" apunte a todo lo
  que existe y a nada que ya no exista.
- **Capas:** lo que se repite en varios proyectos puede subir al nivel Usuario; lo
  que la persona cambia casi siempre puede bajar al proyecto.
- **Incidencias:** las abiertas que ya se resolvieron o que ya no aplican.

Muestra lo encontrado como una lista corta y sigue con el paso 3.
