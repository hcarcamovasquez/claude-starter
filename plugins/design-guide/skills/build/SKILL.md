---
name: build
description: Construye o cambia una página web respetando el estilo decidido del proyecto. Usa los colores, letras y espacios por su nombre, parte del contenido real, cuida la jerarquía y la accesibilidad básica, y evita las señales de un diseño genérico. Usar al crear o modificar páginas, secciones o componentes visuales de un sitio web.
---

# Construir con el estilo

Tu tarea es que lo que se construye se vea como este proyecto y no como una
plantilla.

Lee primero `docs/design/style.md`, `.claude/design-guide.json` y
`${CLAUDE_PLUGIN_ROOT}/shared/generic-signs.md`. Si no hay estilo decidido, usa
antes la skill `define`; si la persona no quiere, dilo y sigue con el estilo que
ya tenga el sitio, sin inventar uno nuevo.

Si el proyecto usa el arnés `starter`, esto ocurre dentro de su flujo de trabajo:
esta skill agrega lo propio del diseño.

## Reglas

- **Los colores y las letras se usan por su nombre.** Se definen una sola vez, en
  el archivo de `tokens`. Nunca escribas un valor suelto en otro archivo.
- **Si hace falta un color, una letra o un tamaño que no existe, se decide:** se
  pregunta, se agrega al estilo y después se usa. No se improvisa.
- **Contenido real.** Sin texto de relleno ni datos inventados. Si falta un texto,
  deja un aviso visible de que falta y dilo.
- **Las tecnologías del proyecto no se cambian** por esto.
- **Ninguna muletilla.** No escribas nada de la lista de
  `${CLAUDE_PLUGIN_ROOT}/shared/generic-signs.md`: usa lo que cada fila indica en
  su lugar. Si la persona pide una, hazla y anota la excepción en el estilo.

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

## Paso 2. Construye

- **Jerarquía:** lo importante se distingue por tamaño, peso o espacio, no por
  adornos.
- **Espacios:** usa la escala del estilo. Lo que va junto, cerca; lo distinto,
  lejos.
- **Composición:** que la pida el contenido. No pongas una fila de tarjetas porque
  toca.
- **Textos:** con el tono del estilo. Una frase que podría estar en cualquier
  sitio se reescribe o se quita.
- **Imágenes:** las del proyecto. Si no hay, dilo; no uses una de catálogo sin
  preguntar.
- **Movimiento:** solo como respuesta a algo que hizo la persona, y respetando a
  quien pidió menos movimiento en su sistema.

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

## Paso 5. Pasa la lista de muletillas

Antes de dar la página por lista, recorre `generic-signs.md` sección por sección
contra lo que escribiste, y quita lo que encuentres. Haz la prueba final: con el
nombre tapado, ¿podría ser de otro proyecto del mismo rubro? Y quita un adorno
más: lo memorable va en un solo lugar.

## Paso 6. Comprueba

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/style-check.mjs"
```

Arregla lo que marque. Después mira el resultado de verdad, en tamaño de teléfono
y de computador: usa la skill `review`. No digas que quedó bien sin haberlo
visto.
