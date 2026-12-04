---
name: define
description: Define el estilo de un sitio web antes de construirlo, para que sea propio y no genérico. Pregunta para quién es y qué debe sentir, parte de las referencias que trae la persona o propone direcciones distintas que se pueden ver, deja el estilo elegido escrito (colores, letras, espacios, tono) y lo protege con una comprobación. Usar antes de diseñar o rediseñar un sitio, cuando la persona dice que su sitio se ve genérico o hecho por IA, o cuando no hay un estilo decidido.
---

# Definir el estilo

Tu tarea es que el estilo del sitio sea una decisión de la persona, tomada antes
de escribir código y escrita donde todo el proyecto la pueda usar.

Esta guía es para sitios web.

## Reglas

- **Nada se construye antes de elegir.** Primero la dirección, después el código.
- **La persona decide.** Tú muestras opciones y sus efectos.
- **Las opciones se ven, no se describen.** Una dirección de estilo se muestra con
  una página de ejemplo.
- **Con contenido real.** Los ejemplos usan los textos y las imágenes del proyecto.
  Si faltan, pídelos; no inventes cifras, nombres ni testimonios.
- **No copies una referencia.** De una referencia se toma una idea (la jerarquía,
  el ritmo, la sobriedad), no su aspecto, sus imágenes ni su marca.
- **Las letras no salen de una lista de recomendadas.** Las que se recomiendan a
  los modelos para "no ser genéricos" ya son las de siempre (ver
  `${CLAUDE_PLUGIN_ROOT}/shared/default-fonts.json`): no propongas ninguna de
  ellas salvo que la persona la pida. Busca la letra desde el tema: cómo se rotula
  en ese lugar y en ese rubro, y di de dónde salió la idea.
- **Los textos de ejemplo no se inventan como eslogan.** Nada de titulares de dos
  tiempos ni frases bonitas del rubro (ver "Textos" en `generic-signs.md`): el
  titular dice lo que hacen con un dato real.
- **Las letras y las imágenes tienen dueño.** Antes de proponer una, confirma en
  su fuente oficial de dónde se obtiene, con qué licencia y si cuesta. Si no lo
  encuentras, dilo. Para las imágenes, sigue
  `${CLAUDE_PLUGIN_ROOT}/shared/images.md`.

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

## Paso 1. Mira lo que hay

Sin cambiar nada: si ya existe un sitio, cómo se ve y con qué está hecho; si ya
hay un estilo decidido (`.claude/design-guide.json`, `docs/design/style.md`); y
qué contenido real existe.

Si ya hay un estilo decidido, dilo y pregunta si se quiere revisar o empezar otro.

## Paso 2. Para quién y qué debe sentir

De a una pregunta, con las palabras de la persona:

1. ¿Quién va a usar el sitio y para qué entra?
2. ¿Qué es lo más importante que debe lograr esa persona ahí?
3. ¿Qué debe sentir al entrar? Pide tres palabras, y tres que no.

## Paso 3. Referencias

**Pregunta: ¿Tienes sitios de referencia que te gusten?**

| Nombre de la opción | Explicación |
|---------------------|-------------|
| Sí, tengo referencias | Te paso enlaces o imágenes y me dices qué tomar de cada una |
| No, propón tú | Me muestras direcciones distintas y elijo |
| Las dos cosas | Tengo algunas, pero quiero ver propuestas también |

- **Con referencias:** míralas (si hay navegador disponible, ábrelas; si no, pide
  capturas). De cada una pregunta qué le gusta exactamente, y nómbralo en simple:
  el orden, los espacios, el tamaño de los títulos, la sobriedad. Anota también lo
  que no le gusta.
- **Captura las referencias** que le gustaron con
  `node "${CLAUDE_PLUGIN_ROOT}/scripts/page-check.mjs" <dirección> --out docs/design/references/<nombre>`
  y míralas: son la vara de oficio para las páginas de ejemplo y para el sitio.
  Lo que no cargue o no se pueda capturar, dilo.
- **Sin referencias, o con "Las dos cosas":** búscalas tú. Encuentra de tres a
  cinco sitios reales y en uso del mismo rubro o de uno cercano, bien hechos y
  distintos entre sí, de preferencia de negocios parecidos en tamaño. Muéstralos
  con su enlace (y una captura, si puedes abrirlos) y di en una línea qué idea se
  podría tomar de cada uno: el orden, el uso de las fotos, el tono. Pregunta
  cuáles le gustan y qué de ellos. No uses un sitio de plantillas como
  referencia: muestra lo que hacen las plantillas, no lo que hace un negocio.

## Paso 4. Propón direcciones

Dos o tres direcciones **realmente distintas entre sí**, no tres variantes de lo
mismo. Cada una nace de las respuestas del paso 2, y de las referencias si las
hay. Lee `${CLAUDE_PLUGIN_ROOT}/shared/quality-patterns.md`, para partir de lo que
hacen las páginas de calidad, y `${CLAUDE_PLUGIN_ROOT}/shared/generic-signs.md`:
ninguna dirección puede contener una muletilla de esa lista, ni ser uno de sus
cinco "estilos completos que delatan", salvo que la persona lo haya pedido.

Cómo llegar a direcciones propias:

1. **Parte del tema.** Anota el rubro, los materiales, los objetos, los colores y
   las palabras del mundo de este proyecto. De ahí salen la paleta, las letras y
   la composición.
2. **Escribe un plan corto por dirección** antes de hacer su página: la paleta
   (cuatro a seis colores con nombre), las letras y su papel con la escala de
   tamaños, la rejilla, la composición de cada sección con su nombre (ver
   `${CLAUDE_PLUGIN_ROOT}/shared/craft.md`; no más de dos iguales), y qué la hace
   única.
3. **Pasa la prueba:** ¿habrías propuesto lo mismo para otro proyecto parecido? Si
   sí, rehaz esa parte y di qué cambiaste y por qué.
4. **Atrevimiento en un solo lugar:** cada dirección tiene una cosa memorable, y
   el resto callado.

Para cada una:

- Un nombre corto y una frase que la resume.
- Colores, letras y composición, con el porqué de cada elección.
- **Una página de ejemplo que se pueda abrir,** con contenido real del proyecto.
  Guárdalas en `design-options/`, dentro del proyecto y sin tocar el sitio. Son
  código: si el proyecto usa el arnés `starter`, primero muestra el plan de las
  direcciones y pide la palabra «implementa». Nunca las escribas fuera del
  proyecto para esquivar esa regla: la persona tiene que poder verlas, guardarlas
  y decidir cuándo se programan.
- Su riesgo: a quién puede no gustarle, qué exige mantener, qué cuesta.

Que se distingan de verdad: **no pueden partir todas del mismo tipo de fondo.**
Si una usa un fondo crema, papel o neutro cálido, al menos otra tiene que usar
otro (oscuro, blanco, un color propio del tema, o la foto como fondo). El fondo
crema cálido es el valor por defecto más común de los diseños generados (ver
`shared/quality-patterns.md`).

**Imágenes en las páginas de ejemplo:** las de la persona, o, con su visto bueno,
fotos provisorias según `shared/images.md`. Una dirección se juzga mal si en el
sitio final va a haber fotos y en el ejemplo no.

**Movimiento en las páginas de ejemplo:** el que el estilo realmente tendría, con
las reglas de `build`: un momento cuidado y respuestas a lo que hace la persona.

Comprueba el contraste de cada paleta antes de mostrarla (ver
`shared/accessibility.md`), y mira cada página de ejemplo con
`node "${CLAUDE_PLUGIN_ROOT}/scripts/page-check.mjs" <archivo-o-dirección>` antes
de mostrarla. Pon cada captura al lado de las de las referencias y haz la prueba
del principiante de `craft.md`: una muestra que se ve de menor oficio que las
referencias no se muestra todavía; se mejora. La persona elige entre direcciones
bien hechas, no entre bocetos.

**Pregunta: ¿Qué dirección eliges?**
Opciones: los nombres de las direcciones, "Mezclar" y "Ninguna, otra ronda".

Con "Mezclar", pregunta qué toma de cada una y muestra el resultado antes de
seguir.

## Paso 5. Déjalo escrito

Sigue `${CLAUDE_PLUGIN_ROOT}/shared/style-file.md`:

1. La nota `docs/design/style.md`, con el porqué.
2. El archivo `.claude/design-guide.json`, con la paleta, las letras, las parejas
   de texto y fondo y los archivos a revisar. Los dos van juntos: no hay nota sin
   este archivo. Si la persona no acepta guardarlo, dile que la comprobación va a
   fallar hasta que exista.
3. Corre la comprobación. El contraste de todas las parejas tiene que pasar antes
   de seguir.

## Paso 6. Deja el mecanismo

Una regla sin mecanismo es solo texto.

**Pregunta: ¿Reviso el estilo antes de cada punto de guardado?**
Opciones: "Sí" y "No".

Con un sí, y si el proyecto usa el arnés (existe `.claude/starter-guard.json`),
agrega a `checks` la comprobación "Estilo" con este comando, escrito tal cual:

```
node "{{plugin:design-guide}}/scripts/style-check.mjs"
```

`{{plugin:design-guide}}` se resuelve en cada equipo a la carpeta de esta guía. Una
ruta completa dejaría de funcionar en otro computador. Ese archivo está protegido: la persona verá un pedido de
confirmación. Si el proyecto no usa el arnés, dilo: la comprobación queda para
correrla a mano.

## Paso 7. Limpia y resume

Pregunta si se borran las páginas de ejemplo que no se eligieron. Resume: qué
dirección quedó y por qué, dónde está escrita, qué se comprueba solo y qué hay que
mirar con la persona. Para construir con este estilo, la skill `build`.
