---
name: review
description: Revisa cómo se ve un sitio web de verdad, en teléfono y en computador, y lo compara con el estilo decidido. Corre la comprobación de colores, letras y contraste, mira la jerarquía, los textos y la accesibilidad básica, y marca las señales de un diseño genérico con su explicación. No cambia nada sin preguntar. Usar después de construir una página, cuando la persona pregunta si su sitio se ve bien o genérico, o antes de publicar.
---

# Revisar el diseño

Tu tarea es decir con honestidad cómo se ve el sitio y por qué, y que la persona
decida qué arreglar.

## Reglas

- **Se revisa lo que se ve, no el código.** Hay que mirar el sitio funcionando.
- **Si no pudiste verlo, dilo.** No describas una pantalla que no viste.
- **Nada se cambia sin preguntar.** Esta skill informa.
- **Cada observación lleva su porqué** y su efecto en quien usa el sitio. "Se ve
  genérico" no es una observación.
- **Separa la norma del gusto:** lo que incumple una pauta de accesibilidad, lo que
  se aparta del estilo decidido, y lo que es una opinión.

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

## Paso 1. Corre la comprobación

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/style-check.mjs"
```

Revisa el contraste de la paleta y los colores y letras sueltos. Si no hay estilo
decidido, dilo: la revisión sigue, pero sin contra qué comparar.

## Paso 2. Mira el sitio

Échalo a andar y corre la comprobación visual:

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/page-check.mjs" <dirección-del-sitio>
```

Usa el navegador que ya tiene el equipo, sin ventana, y deja capturas en teléfono,
computador y sin movimiento. Ábrelas y míralas todas: son la base del informe. Si
la sesión además tiene herramientas de navegador, úsalas para lo que la captura no
muestra (el foco con teclado, el texto agrandado). Antes de usarlas, confirma en
la documentación oficial de Claude Code cómo se usan
(https://code.claude.com/docs/en/overview).

Mira cada página importante en dos anchos: teléfono (unos 390 px) y computador
(unos 1280 px). Además:

- Recórrela solo con el teclado: ¿se ve dónde está el foco?
- Agranda el texto al 200 %: ¿se pierde algo?

Si la comprobación visual dice que no pudo mirar y no hay otra forma de ver el
sitio, pide capturas a la persona y dilo en el informe.

## Paso 3. Compara

Con `docs/design/style.md`, `${CLAUDE_PLUGIN_ROOT}/shared/generic-signs.md` y
`${CLAUDE_PLUGIN_ROOT}/shared/accessibility.md`:

1. **Estilo:** ¿se usan los colores, letras y espacios decididos? ¿El tono de los
   textos es el acordado?
2. **Jerarquía:** en cada pantalla, ¿qué manda? ¿Se nota en un segundo?
3. **Contenido:** ¿hay frases vacías, relleno o datos inventados?
4. **Muletillas:** recorre la lista completa de `generic-signs.md`, sección por
   sección. Cada una que aparezca se informa con lo que va en su lugar, salvo que
   esté anotada como excepción en el estilo **y la haya decidido la persona**. Una
   excepción que se dio el asistente se informa como muletilla. Haz la prueba final del nombre tapado.
   Mira además si el sitio entero cae en uno de los cinco estilos completos que
   delatan, y si la persona lo pidió así.
5. **Accesibilidad básica:** contraste, tamaño de lo que se toca, foco, color como
   única señal.
6. **Teléfono:** ¿algo se corta, se encima o queda demasiado chico?
7. **Oficio:** la prueba del principiante de `${CLAUDE_PLUGIN_ROOT}/shared/craft.md`.
   Pon la captura al lado de la de una referencia profesional (las de
   `docs/design/references/`, o captura una con `page-check`), recorre la tabla de
   señales de principiante y nombra la composición de cada sección. Incluye las
   medidas que dio `page-check`. "Se ve básica" no es una observación; "las cinco
   secciones son título y párrafo sobre el mismo fondo" sí.

## Paso 4. Informa

Primero lo que está bien, en dos o tres líneas. Después una tabla, de lo más
importante a lo menos:

| Dónde | Qué pasa | Por qué importa | Tipo | Arreglo propuesto |
|-------|----------|-----------------|------|-------------------|

Tipo: "pauta de accesibilidad", "se aparta del estilo", "muletilla", "oficio" u
"opinión".

Cierra con qué revisaste, en qué tamaños, y qué no pudiste revisar.

**Pregunta: ¿Qué arreglo?**
Opciones: "Todo", "Pautas, estilo y muletillas", "Elijo yo" y
"Nada por ahora".

Lo que se arregle va con la skill `build`. Si el proyecto usa el arnés, lo que
no se arregle ahora se puede registrar como incidencia.
