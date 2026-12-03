# Dónde queda escrito el estilo

El estilo decidido queda en dos lugares, y los dos se mantienen iguales.

## 1. Para las personas: `docs/design/style.md`

Una nota que explica el estilo y su porqué. Si el proyecto usa el arnés `starter`,
lleva el bloque de propiedades de sus notas (`type: note`, etiqueta `diseno`).

Secciones:

- **Para quién es y qué debe sentir.** Dos o tres frases.
- **Referencias.** Las que trajo la persona y qué se tomó de cada una.
- **La dirección elegida,** con su nombre y en qué se diferencia de las otras.
- **Colores.** Cada uno con su nombre, su valor y para qué se usa.
- **Letras.** Cuál para títulos y cuál para textos, de dónde se obtienen y con qué
  licencia.
- **Tamaños y espacios.** La escala de tamaños de texto y la de espacios.
- **Tono de los textos.** Cómo le habla el sitio a la persona, con dos ejemplos de
  sí y dos de no.
- **Lo que este sitio no hace.** Las señales genéricas que se decidió evitar.

## 2. Para el programa: `.claude/design-guide.json`

```json
{
  "colors": { "background": "#fdfaf5", "text": "#1f1b16", "accent": "#b5451b" },
  "fonts": ["Letra de títulos", "Letra de textos"],
  "pairs": [
    { "text": "text", "background": "background" },
    { "text": "accent", "background": "background", "large": true }
  ],
  "files": ["src"],
  "tokens": ["src/styles/tokens.css"],
  "allow": []
}
```

- `colors`: la paleta. Los nombres van en inglés porque son código: son los
  mismos que en el archivo de `tokens` y que en la nota.
- `fonts`: los nombres exactos de las letras elegidas.
- `pairs`: cada combinación de texto y fondo que el sitio usa. `large` va en las
  que solo se usan en texto grande.
- `files`: las carpetas y archivos del sitio que se revisan.
- `tokens`: el archivo donde la paleta se define una sola vez. El resto del sitio
  la usa por nombre, no copiando los valores.
- `allow`: colores que se aceptan sin ser de la paleta, con una razón anotada en
  la nota.

## La regla que esto hace cumplir

Los colores y las letras se definen una vez, en el archivo de `tokens`, y el resto
del sitio los usa por su nombre. Un color o una letra escritos a mano en otro
archivo son un error, y la comprobación los encuentra:

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/style-check.mjs"
```

Una línea que necesita una excepción puntual lleva el comentario
`style-check: ignore`, con el motivo al lado.

Lo que el programa no puede revisar (si hay jerarquía, si los textos dicen algo,
si se ve genérico) se revisa mirando el sitio con la persona, con la skill
`review`.
