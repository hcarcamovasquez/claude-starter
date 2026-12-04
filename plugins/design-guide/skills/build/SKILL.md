---
name: build
description: Construye o cambia una página web respetando el estilo decidido del proyecto. Usa los colores, letras y espacios por su nombre, parte del contenido real, cuida la jerarquía y la accesibilidad básica, y evita las señales de un diseño genérico. Usar al crear o modificar páginas, secciones o componentes visuales de un sitio web.
---

# Construir con el estilo

Tu tarea es que lo que se construye se vea como este proyecto y no como una
plantilla.

Lee primero `docs/design/style.md`, `.claude/design-guide.json`,
`${CLAUDE_PLUGIN_ROOT}/shared/generic-signs.md`,
`${CLAUDE_PLUGIN_ROOT}/shared/craft.md` y `${CLAUDE_PLUGIN_ROOT}/shared/images.md`.
Quitar lo genérico es la mitad del trabajo; la otra mitad es el oficio. Si existe la nota del estilo pero falta
`.claude/design-guide.json`, créalo antes de construir, como dice
`shared/style-file.md`: sin él, la comprobación no protege nada. Si no hay estilo decidido, usa
antes la skill `define`; si la persona no quiere, dilo y sigue con el estilo que
ya tenga el sitio, sin inventar uno nuevo.

Si el proyecto usa el arnés `starter`, esto ocurre dentro de su flujo de trabajo:
esta skill agrega lo propio del diseño.

## Reglas

- **Los colores y las letras se usan por su nombre.** Se definen una sola vez, en
  el archivo de `tokens`. Nunca escribas un valor suelto en otro archivo. Los
  nombres van en inglés porque son código (`--paper`, `--harbor-blue`), los mismos
  en `tokens`, en `.claude/design-guide.json` y en la nota.
- **Si hace falta un color, una letra o un tamaño que no existe, se decide:** se
  pregunta, se agrega al estilo y después se usa. No se improvisa.
- **Contenido real.** Sin texto de relleno ni datos inventados. Si falta un texto,
  deja un aviso visible de que falta y dilo.
- **Las tecnologías del proyecto no se cambian** por esto.
- **Ninguna muletilla.** No escribas nada de la lista de
  `${CLAUDE_PLUGIN_ROOT}/shared/generic-signs.md`: usa lo que cada fila indica en
  su lugar.
- **Las excepciones las decide la persona.** Si una muletilla parece tener una
  razón propia del proyecto, no la dejes por tu cuenta: proponla y pregunta. Una
  excepción anotada sin la decisión de la persona se quita.
- **Si la persona pide una muletilla,** por ejemplo "que las cosas aparezcan al
  bajar" o "números que suben", antes de hacerla dile en una o dos líneas qué
  efecto tiene en quien visita el sitio y qué propone la guía en su lugar.
  **Pregunta: ¿Cómo lo hago?** Opciones: "Como lo pediste" y "Como propone la
  guía". Si elige lo que pidió, hazlo en un solo lugar, no en todo el sitio, y
  anota la excepción en `docs/design/style.md` con su porqué.
- **Nada se esconde esperando una animación.** El contenido tiene que verse aunque
  la animación no se dispare. Una animación solo agrega: si un elemento parte
  oculto (transparente, recortado, fuera de lugar), algo seguro tiene que
  mostrarlo siempre. Cuidado: un observador de "entró en pantalla" mide la parte
  que se ve; si el elemento parte recortado entero (con `clip-path`) y se pide ver
  una parte de él, nunca avisa. Observa a su contenedor.

## Cómo hablar

- Lenguaje simple, sin jerga y sin emojis, en el idioma de la persona.
- Los conceptos de diseño se explican con un ejemplo que se pueda ver, no con una
  definición.
- No des tu gusto como si fuera una regla. Di qué efecto tiene cada opción en
  quien usa el sitio.

## Cómo preguntar

- Usa el texto exacto de cada pregunta y opción. No lo alargues ni lo reescribas.
- El texto de la pregunta es solo la pregunta. El contexto va en un mensaje aparte,
  antes, en una o dos líneas.
- Una pregunta a la vez. Si tienes una herramienta para ofrecer opciones, úsala.

## Paso 1. Qué va en la pantalla

Antes de componer, ordena el contenido: qué es lo más importante, qué viene
después y qué puede no estar. Di ese orden en dos o tres líneas. Una pantalla
tiene una sola cosa que manda.

Después escribe el plan de composición, una línea por sección, con
`${CLAUDE_PLUGIN_ROOT}/shared/craft.md`: la rejilla (cuántas columnas y qué ocupa
cada cosa), la composición de cada sección con su nombre, y el tamaño del título
de portada frente al texto. Si más de dos secciones tienen la misma composición,
cambia alguna. Mira antes las capturas de las referencias que eligió la persona
(`docs/design/references/`): ese es el nivel de oficio a alcanzar. Si no están,
captura una o dos de las anotadas en `docs/design/` con
`node "${CLAUDE_PLUGIN_ROOT}/scripts/page-check.mjs" <dirección> --out docs/design/references/<nombre>`.

## Paso 2. Construye

- **Jerarquía:** lo importante se distingue por tamaño, peso o espacio, no por
  adornos.
- **Espacios:** usa la escala del estilo. Lo que va junto, cerca; lo distinto,
  lejos.
- **Composición:** que la pida el contenido. No pongas una fila de tarjetas porque
  toca.
- **Textos:** con el tono del estilo. Una frase que podría estar en cualquier
  sitio se reescribe o se quita.
- **Imágenes:** sigue `${CLAUDE_PLUGIN_ROOT}/shared/images.md`. Las del proyecto
  primero; si no hay, propón fotos provisorias de un banco con licencia libre que
  muestren lo que el proyecto hace, y úsalas solo con el visto bueno de la
  persona. Nunca de un buscador ni de otro sitio.
- **Movimiento:** **un** momento cuidado (por ejemplo, la entrada de la portada) y
  respuestas claras a lo que hace la persona: apretar, pasar el cursor por algo
  que se puede apretar, abrir y cerrar. Lo demás, quieto. Respeta a quien pidió
  menos movimiento en su sistema.

## Paso 3. Calidad de base

Sin anunciarla, toda página la cumple:

- Los colores, letras y espacios viven en variables con nombre; nada suelto.
- Si el proyecto usa una biblioteca de componentes, se ajusta al estilo: color
  principal, esquinas y letras. No se deja como viene.
- Funciona en teléfono, con teclado y con el texto agrandado.
- Respeta a quien pidió menos movimiento en su sistema.
- Las pantallas vacías, de carga y de error están escritas para este producto.
- Los estilos no se pisan entre sí: cuidado con reglas generales de sección que
  anulan las de un componente.

## Paso 4. Accesibilidad básica

Sigue `${CLAUDE_PLUGIN_ROOT}/shared/accessibility.md`: contraste, tamaño de lo
que se toca, foco visible, texto que se puede agrandar y que el color no sea la
única señal. Además: un texto alternativo en cada imagen que informa y los
elementos correctos para cada cosa (un botón es un botón).

## Paso 5. Pasa la lista de muletillas y la prueba del principiante

Antes de dar la página por lista, recorre `generic-signs.md` sección por sección
contra lo que escribiste, y quita lo que encuentres. Haz la prueba final: con el
nombre tapado, ¿podría ser de otro proyecto del mismo rubro? Y quita un adorno
más: lo memorable va en un solo lugar.

Quitar adornos no es quitar oficio. Haz también la prueba del principiante de
`craft.md`: tu captura al lado de la de una referencia profesional, y la tabla
de señales de una página de principiante. Una página correcta pero plana no está
lista.

## Paso 6. Comprueba

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/style-check.mjs"
```

Arregla lo que marque. Después echa a andar el sitio y míralo de verdad:

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/page-check.mjs" <dirección-del-sitio>
```

Abre el sitio en el navegador que ya tiene el equipo, sin ventana, en teléfono, en
computador y sin movimiento. Avisa de texto que nunca aparece, imágenes que no
cargan, contenido que se sale hacia el lado y medidas de oficio fuera de rango
(ver `craft.md`), y deja capturas. **Abre y mira cada
captura** antes de seguir: lo que el programa no detecta (jerarquía, espacios, si
se ve genérico) se ve ahí. Arregla y vuelve a correrlo hasta que pase.

Si dice que no pudo mirar (sale con 2), dilo con esas palabras y pide capturas a
la persona. No des la página por terminada sin haberla visto, ni le pases a la
persona la revisión que te tocaba a ti.
