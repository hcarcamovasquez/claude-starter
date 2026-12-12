# Momentos de uso

Los momentos en que alguien usa el arnés. De cada uno salen las piezas necesarias
(skills, hooks, reglas, ajustes, scripts). Se diseñan de a uno. Las reglas que valen en todos los momentos están
en `cross-cutting-rules.md`.

| N. | Momento | Qué pasa | Estado |
|----|---------|----------|--------|
| 1 | Primera vez | Conoce a la persona y arma su configuración inicial | Decidido |
| 2 | Lluvia de ideas | Ordena una idea antes de que exista un proyecto | Decidido |
| 3 | Proyecto nuevo | Orienta la elección de tecnologías y deja la base lista | Decidido |
| 4 | Proyecto existente | Lee lo que hay y se adapta sin cambiar lo ya decidido | Decidido |
| 5 | Trabajo diario | Pedir cambios, revisarlos, probarlos y guardarlos | Decidido |
| 6 | Sitio sin acceso al código | Ayuda puntual en el navegador o automatización que queda | Decidido |
| 7 | Mejora | Registra decisiones y propone cambios al propio arnés | Decidido |

## 1. Primera vez

### Flujo

Decidido el 2026-12-01.

1. Se presenta en dos líneas: qué es el arnés y qué va a pasar ahora.
2. Hace pocas preguntas en simple: cuánto explicar (todo, lo importante, lo mínimo);
   cuánto hacer solo (preguntar cada paso, solo lo importante, avanzar sin
   preguntar); idioma de trabajo; tecnologías o servicios preferidos (opcional).
3. Muestra la configuración que armó, explicada en simple, y pide confirmación.
4. La guarda y avisa que se puede cambiar cuando se quiera.
5. Mira dónde está parado (carpeta vacía, proyecto existente, solo una idea) y
   ofrece el momento que corresponde.

### Dónde vive la configuración: tres capas

Decidido el 2026-12-01. Sigue las capas que Claude Code ya tiene.

| Capa | Qué guarda | Dónde vive |
|------|------------|------------|
| Base personal | Lo que la persona repite en todos sus proyectos | En su equipo (`~/.claude/`) |
| Proyecto | Lo propio del proyecto: reglas, tecnologías, límites | En el proyecto (`.claude/`), en git, compartido |
| Persona en ese proyecto | Ajustes personales que solo valen ahí | En el proyecto, fuera de git |

- La primera vez se arma la base personal.
- En cada proyecto no se parte de cero ni se copia todo: se muestra la base y se
  pregunta "¿qué es distinto aquí?". Solo las diferencias se guardan en el proyecto.
- Con el tiempo el arnés propone mover cosas entre capas: lo que se repite en
  varios proyectos sube a la base; lo que casi siempre se cambia baja a los
  proyectos.

### Lo que dice la documentación oficial y cómo afecta

- Ajustes y permisos: si se contradicen, gana el proyecto sobre la base personal
  (https://code.claude.com/docs/en/settings).
- Instrucciones escritas: no se reemplazan, se suman; ante una contradicción Claude
  puede seguir cualquiera. El arnés debe detectar contradicciones y escribir la
  excepción de forma explícita (https://code.claude.com/docs/en/memory).
- Hooks: corren todos, los de la base y los del proyecto; ninguno anula a otro. Lo
  que cada proyecto necesite distinto debe salir de una configuración que el hook
  lea en ese proyecto (https://code.claude.com/docs/en/hooks).

## 2. Lluvia de ideas

Decidido el 2026-12-01. Todavía no hay proyecto, solo una idea. No se habla de
tecnología: eso llega en el momento 3, que usa el resumen como punto de partida.

1. **Escucha.** La persona cuenta su idea con sus palabras, sin formato.
2. **Pregunta de a una cosa:** para quién es, qué problema resuelve, cómo lo
   resuelven hoy esas personas, cuál es la versión más pequeña que ya sería útil.
3. **Pone la idea a prueba, con respeto.** Señala riesgos y busca si ya existe algo
   parecido. La meta es afinar la idea, no frenarla.
4. **Escribe un resumen de una página:** el problema, para quién es, la primera
   versión, lo que queda fuera por ahora y las dudas abiertas.
5. **La persona lo corrige y lo aprueba.**
6. **Ofrece el siguiente paso:** convertirla en proyecto (momento 3), seguir
   pensándola o dejarla guardada.

### Según el nivel

A quien empieza le hace más preguntas y le explica por qué importa cada una. El
experto puede pegar su idea ya armada y pedir solo la parte de ponerla a prueba.

### Dónde se guarda el resumen

En una carpeta nueva para esa idea. Si la idea pasa a ser proyecto, esa carpeta es
el proyecto y el resumen queda como la primera entrada de su base de conocimiento.

## 3. Proyecto nuevo: cómo se eligen las tecnologías

Decidido el 2026-12-01.

A la persona no se le pregunta por tecnología. Se le pregunta por lo que quiere
lograr, y el arnés traduce eso a opciones explicadas por sus consecuencias.

1. **Preguntas que cualquiera puede responder.** Qué quiere hacer y para quién; si
   la gente entra con cuenta; si se guarda información o se cobra dinero; si se usa
   desde celular, computador o ambos; cuánta gente espera al principio; si hay
   presupuesto mensual; si trabaja sola o con ayuda; qué servicios ya paga o usa.
2. **Dos o tres caminos.** Cada uno descrito por lo que significa para la persona:
   costo al mes (al partir y si crece), qué tan fácil es encontrar ayuda o quien lo
   mantenga, qué tan rápido se ve algo funcionando y qué pasa si después quiere
   cambiarse. Los nombres de las tecnologías son un dato secundario.
3. **Una recomendación con su porqué**, basada en las respuestas.
4. **La persona decide o delega.** Puede elegir, pedir más detalle o decir "decide
   tú". Delegar es una decisión válida.
5. **Queda escrito** en la base de conocimiento: qué se eligió, por qué y qué
   señales indicarían que conviene cambiar.

### De dónde salen los caminos

El plugin no trae una lista fija de tecnologías, y el modelo no recomienda por
costumbre: busca qué existe hoy y consulta fuentes oficiales, incluido el costo al
partir, al crecer y si algo sale mal (ver `cross-cutting-rules.md`). Los caminos
salen de:

- las necesidades de la persona (sus respuestas);
- lo que ya tiene (servicios que paga, cosas que conoce);
- preferencias configurables: una persona o equipo puede dejar escrito con qué
  tecnologías trabaja, y el arnés parte de ahí.

### Según el nivel

Con un experto el momento es más corto: dice qué tecnologías quiere, o el arnés las
toma de sus preferencias, y solo se registra la decisión.

## 3. Proyecto nuevo: dejar la base lista

Decidido el 2026-12-01. Es lo que pasa después de elegir las tecnologías.

1. **Muestra el plan.** Lista en simple lo que va a crear y para qué sirve cada
   cosa. Espera confirmación, o avanza solo si la persona lo configuró así.
2. **Arma primero el arnés:**
   - las instrucciones del proyecto: qué es, con qué tecnologías se hace y cómo se
     echa a andar;
   - las protecciones, con las cinco reglas de "lo que nunca debe pasar" activas;
   - los permisos, según cuánta autonomía eligió la persona;
   - la base de conocimiento, con dos entradas iniciales: el resumen de la idea y
     la decisión de tecnologías con su porqué.
3. **Activa el control de versiones.** Explica en simple que son "puntos de
   guardado" a los que se puede volver. Subirlo a internet es opcional y se pregunta.
4. **Crea el esqueleto de la aplicación** con la herramienta oficial de la
   tecnología elegida, consultando su documentación actual. El plugin no trae
   plantillas propias de aplicaciones.
5. **Comprueba que funciona.** La echa a andar y muestra algo funcionando.
6. **Hace el primer punto de guardado** y explica cómo seguir con el trabajo diario.

### Decisiones

- **El arnés va antes que la aplicación.** Las protecciones ya están activas cuando
  se escribe la primera línea de código.
- **Parte con lo mínimo y crece con el uso.** Al inicio solo instrucciones,
  protecciones, permisos y base de conocimiento. Las demás piezas (skills,
  subagentes, reglas específicas) aparecen cuando hacen falta; por ejemplo, si una
  tarea se repite, el arnés propone crear una skill para ella.

## 4. Proyecto existente

Flujo decidido el 2026-12-01. Las tecnologías ya están elegidas y hay trabajo hecho
que no se puede romper. Regla del momento: **todo se ofrece y nada se impone.** La
persona puede querer todo, solo algunas cosas o nada, y cada oferta se puede
aceptar o rechazar por separado.

1. **Lee sin tocar nada.** Estructura, tecnologías, cómo se echa a andar, pruebas,
   estado del control de versiones, documentación, y las reglas y configuración de
   Claude Code que ya existan.
2. **Cuenta lo que entendió, en simple,** y pregunta solo lo que no pudo deducir.
   Si no entiende algo, lo dice; no inventa ni asume.
3. **Da un nivel de cómo está el proyecto** (orden, documentación, protecciones,
   entre otros), explicado en simple.
4. **Compara las reglas.** Pone lado a lado las reglas que el proyecto ya tiene y
   las que propone el plugin. La persona decide una por una cuáles incluir, cuáles
   no y cuáles reemplazar. Nunca se reemplaza un archivo sin mostrar la diferencia.
5. **Si encontró problemas, pregunta si quiere una base de incidencias.** Si
   acepta, los problemas quedan registrados ahí; nada se arregla sin que lo pida.
   Los riesgos graves (por ejemplo, contraseñas expuestas) se avisan de inmediato.
6. **Si el proyecto está desordenado o sin documentar, ofrece ayudar** a ordenarlo
   y documentarlo. Puede aceptar todo, una parte o nada.
7. **Aplica solo lo aceptado,** comprueba que todo sigue funcionando igual y hace
   un punto de guardado.

### Casos especiales

- **Sin control de versiones:** lo primero que ofrece es activarlo y hacer un punto
  de guardado antes de tocar cualquier cosa.
- **Las tecnologías no se cuestionan.** Se anotan en la base de conocimiento como
  decisiones ya tomadas, con el porqué si se conoce.

### Incidencias

Una **incidencia** es cualquier cosa que hay que atender: un requerimiento, un
error, una vulnerabilidad o una regla que rompe algo. Al hablar con la persona
siempre se dice "incidencia"; las rutas y nombres de archivo van en inglés.

La base vive en archivos `.md` dentro del proyecto, en `docs/issues/`, uno por
incidencia, con su tipo, importancia y estado. No depende de ningún servicio y queda
en el control de versiones junto al código. Si el proyecto ya usa un sistema de
incidencias (por ejemplo, GitHub Issues), se ofrece conectarlo en vez de duplicar.

### Nivel del proyecto

Se evalúan cinco áreas: orden del código, documentación, pruebas, seguridad y
control de versiones. Cada una recibe uno de tres niveles, con una frase que explica
por qué:

- **Inicial**
- **Ordenado**
- **Sólido**

Se usan palabras y no notas con números: una nota baja suena a reprobado y no dice
qué hacer.

## 5. Trabajo diario

Decidido el 2026-12-01. Es el momento que más se usa.

1. **La persona pide algo con sus palabras:** un cambio, un arreglo o una pregunta.
2. **El arnés mide el tamaño del pedido** y revisa la base de conocimiento y las
   incidencias para tener contexto. Lo pequeño se hace directo; lo mediano o grande
   pasa primero por un plan.
3. **Propone el plan en simple.** Si hay más de una forma de hacerlo, muestra las
   opciones con sus consecuencias y una recomendación. La persona aprueba, o avanza
   solo si está configurado así.
4. **Hace el trabajo** dentro de las protecciones.
5. **Comprueba el resultado.** Echa a andar las pruebas o la aplicación, y muestra
   qué cambió y cómo verlo.
6. **Segunda mirada.** En cambios importantes, una revisión independiente busca
   errores antes de dar el trabajo por terminado. Es configurable.
7. **Punto de guardado.** Publicar siempre pide confirmación.
8. **Deja registro:** las decisiones van a la base de conocimiento, los problemas
   encontrados de paso van a incidencias, y si algo se repitió propone una mejora
   al arnés (momento 7).

### Incidencias como unidad de trabajo

Solo lo mediano y lo grande parte de una incidencia, con su plan y su resultado.
Un cambio pequeño se hace directo. Es configurable por proyecto.

### Según el nivel

A quien empieza le explica cada paso y le muestra el resultado funcionando. Con el
experto es más silencioso: plan corto, trabajo y resumen al final.

### Skills en vez de subagentes

Decidido el 2026-12-11, siguiendo lo que recomienda Anthropic. El arnés no trae
subagentes propios. Cada trabajo es una skill, y lo que no necesita criterio es un
script que la skill corre (una herramienta).

- **Lo que cambia archivos se hace en la conversación principal,** donde la
  persona lo ve y se le puede preguntar. Por eso desapareció `implementer`: su
  forma de trabajar quedó en el paso 5 de `work`.
- **Lo que solo lee y llenaría la conversación** es una skill con `context: fork`
  y `agent: Explore`: corre aparte, no puede escribir archivos y devuelve solo su
  resultado. Son `explore`, `research` y `review` (antes `explorer`, `researcher`
  y `reviewer`).
- **Lo que siempre da lo mismo va en un script.** `explore` parte de
  `scripts/project-scan.mjs`, que junta la raíz, la configuración, el control de
  versiones y los secretos sin ignorar, en vez de que el modelo los busque.
- **Los de base no son fijos.** Una skill del plugin no se reemplaza por nombre:
  se crea una propia con otro nombre y se quita la del plugin del flujo con una
  regla de permisos (`Skill(starter:review)` en `deny`).

### Qué modelo usa cada skill que corre aparte

Cada una declara su modelo en `model`, para no heredar el más caro:

| Modelo | Uso recomendado |
|--------|-----------------|
| Fable | La conversación principal: entender, planificar, construir y revisar. Es de los que más gastan. |
| Opus | Casos puntuales y específicos, o cuando la persona decide usarlo. También gasta mucho. |
| Sonnet | Investigar (`research`) y la segunda mirada (`review`). |
| Haiku | Tareas simples con instrucciones claras, como leer y resumir (`explore`). |

### Lo que dice la documentación oficial

Consultado el 2026-12-11 en https://code.claude.com/docs/en/skills y
https://code.claude.com/docs/en/sub-agents.

- **Skill o subagente.** Una skill es para un procedimiento que se repite; un
  subagente, para un trabajo aparte que llenaría la conversación. Una skill con
  `context: fork` cubre las dos cosas: corre en un agente aparte con el tipo de
  `agent` (`Explore`, `Plan` o `general-purpose`) y recibe la skill como encargo.
- **No ve la conversación.** Una skill con `context: fork` no ve el historial, y
  con `agent: Explore` tampoco recibe `CLAUDE.md`: todo lo que necesita va en la
  skill o en `$ARGUMENTS`.
- **Espera o no.** Por defecto corre en segundo plano; `background: false` hace
  que la conversación espere el resultado, que es lo que necesitan las tres.
- **Modelo y herramientas.** `model` fija el modelo del agente aparte;
  `allowed-tools` autoriza herramientas sin preguntar, y acepta
  `${CLAUDE_PLUGIN_ROOT}` para los scripts del plugin.
- **Solo instrucciones claras.** `context: fork` sirve para skills con pasos
  concretos; una skill que es solo una guía no le da al agente nada que hacer.

## 6. Sitio sin acceso al código

Decidido el 2026-12-01. Sirve para configurar, entrar o automatizar algo en un
sitio al que solo se llega desde el navegador.

1. **La persona cuenta qué necesita hacer y en qué sitio.**
2. **El arnés pregunta si es una vez o se va a repetir.** Una vez lleva a la ayuda
   puntual en el navegador; si se repite, ofrece crear una automatización que queda.
3. **Prepara la herramienta de navegador** si no está instalada, explicando en
   simple qué es.
4. **La persona inicia sesión ella misma.** El arnés no pide contraseñas.
5. **Hace la tarea mostrando lo que va haciendo.** Antes de cualquier acción que no
   se pueda deshacer en ese sitio (borrar, publicar, pagar, enviar), se detiene y
   pide confirmación.
6. **Deja registro** en la base de conocimiento: qué se hizo, en qué sitio y cómo
   repetirlo.

### Protecciones propias

- Los secretos siguen la regla general (ver `cross-cutting-rules.md`): nunca van
  escritos en la automatización y la IA no los lee.
- Pagar o contratar algo siempre pide confirmación.
- Si el sitio prohíbe la automatización en sus condiciones de uso, el arnés lo
  avisa antes de seguir.

## 7. Mejora

Decidido el 2026-12-01. Se puede mejorar todo: conocimiento, reglas, skills,
subagentes, protecciones, configuración y en qué capa vive cada cosa.

1. **Detecta oportunidades** de tres formas: la persona lo pide; el arnés nota algo
   (una tarea que se repite, un error que vuelve, una corrección de la persona, una
   regla que frenó un trabajo legítimo); o una revisión general a pedido.
2. **Propone el cambio en simple:** qué cambia, en qué capa, y sus riesgos y
   beneficios.
3. **La persona confirma.** Siempre, cuando se cambia algo ya decidido.
4. **Aplica el cambio y lo registra** en la base de conocimiento: cómo era, cómo
   queda y por qué.
5. **Se puede deshacer,** porque queda en el control de versiones.

### Cuándo propone

Mientras trabaja solo toma nota, sin interrumpir. Al terminar un trabajo, o cuando
la persona lo pide, muestra lo anotado y propone. Nunca interrumpe a mitad de una
tarea.

### Notas inteligentes: poco texto y útil

El riesgo de anotar todo es terminar con más texto que trabajo, y que lo importante
se pierda entre lo trivial. Reglas para evitarlo:

1. **Filtro antes de anotar.** Solo se anota lo que cambiaría cómo se trabaja la
   próxima vez: habría evitado un error o ahorrado tiempo. Lo que ya se puede ver
   en el código o en el historial de cambios no se anota.
2. **Una vez no basta.** Algo que pasó una sola vez no se anota, salvo que sea
   grave o que la persona lo pida. Lo que se repite sí.
3. **Actualizar antes que agregar.** Si ya existe una nota sobre el tema, se
   corrige esa; no se crea otra.
4. **Notas cortas.** Una idea por nota, en pocas líneas.
5. **Las notas de trabajo son temporales.** Lo anotado durante una tarea que no
   termina en una propuesta aceptada se descarta.
6. **Lo que asciende se borra.** Cuando una nota se convierte en regla, skill o
   protección, la nota desaparece: ya no hace falta.
7. **Limpieza.** La revisión general también propone fusionar notas repetidas y
   borrar las que quedaron viejas.
8. **Poco texto siempre cargado.** Lo que se lee en cada conversación es un índice
   breve; el detalle se abre solo cuando hace falta.
