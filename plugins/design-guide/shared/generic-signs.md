# Muletillas de un diseño genérico

Un diseño se ve genérico, o "hecho por IA", cuando nadie tomó decisiones: se usó
lo primero que salió. Estas son las muletillas que lo delatan. **Por defecto se
quitan.**

**Una excepción solo la decide la persona.** Si la pidió con sus palabras, se
hace. Si tú crees que una muletilla tiene una razón propia del proyecto, no la
dejes: propónsela, dile qué efecto tiene en quien visita el sitio y pregúntale.
Se anota en las excepciones de la nota de estilo con quién la decidió y sus
palabras. Una excepción que te diste tú no es una excepción: es la muletilla.

De dónde sale: de las guías del fabricante del modelo sobre sus propios defectos,
de artículos de profesionales del diseño, de listas de señales de texto escrito
con IA y de observaciones de oficio. Las fuentes, con lo firme que es cada una,
están en `sources.md`. No son una norma: lo que sí viene de una norma está en
`accessibility.md`.

Por qué pasa: un modelo tiende a lo más frecuente en lo que aprendió, que es lo
"seguro" que no molesta a nadie. Por eso, sin una dirección, todos los sitios
generados se parecen.

**Prohibir un valor por defecto hace aparecer otro.** Si solo se le quita el
degradado morado, el modelo cae en el siguiente estilo más común. Quitar
muletillas no basta: hay que poner en su lugar una decisión que salga del tema del
proyecto.

Cada muletilla trae qué hacer en su lugar.

## Los estilos completos que delatan

Además de las muletillas sueltas, hoy los diseños generados caen una y otra vez en
los mismos cinco estilos completos, sea cual sea el tema. Fuente: la guía de
diseño de interfaces de Anthropic para Claude (skill `frontend-design`, leída el
2026-12-02), que los describe como los lugares donde se agrupa el diseño generado.

| Estilo | Cómo se reconoce |
|--------|------------------|
| Crema y terracota | Fondo crema cálido, títulos en una letra con remates de mucho contraste, y un acento terracota o arcilla |
| Negro y un color ácido | Fondo casi negro con un único acento muy vivo: verde ácido o bermellón |
| Periódico | Líneas finas, esquinas rectas en todo y columnas densas como de diario |
| Tarjetas de aplicación | Todo cortado en tarjetas redondeadas iguales, la misma esquina y la misma sombra gris suave en todas, y degradados de adorno |
| El marco de plantilla | Aparece con cualquier tema: rótulo en mayúsculas espaciadas sobre cada título, datos unidos con puntos medios, rótulos de "PALABRA — frase", un negro teñido en vez de negro, letra de ancho fijo en los datos pequeños y una flecha al final de botones y enlaces |

Cualquiera de ellos puede ser correcto para un proyecto concreto. El problema es
llegar ahí por defecto. Reglas:

- **Si la persona pide uno de estos estilos, se hace,** tal como lo pide. Sus
  palabras mandan.
- **Si la persona dejó libre el estilo, ninguna dirección propuesta puede ser uno
  de estos cinco.** La libertad no se gasta en un valor por defecto.
- **La prueba:** antes de mostrar una dirección, pregúntate qué habrías propuesto
  para otro proyecto parecido. Si sale lo mismo, no es una decisión para este
  proyecto: se rehace esa parte y se dice qué cambió y por qué.

De dónde sale entonces un estilo propio: del tema. Su rubro, sus materiales, sus
objetos y su forma de hablar. Un sitio para una panadería y uno para un taller
mecánico no deberían compartir paleta ni letras.

## Color

| Muletilla | En su lugar |
|-----------|-------------|
| Degradado de dos colores vivos (morado a azul, rosa a naranja) en el fondo, los títulos o los botones | Un fondo liso de la paleta. El color lo ponen las imágenes y un solo acento |
| Texto con degradado | Texto de un color, con el tamaño y el peso haciendo el trabajo |
| Varios colores de acento con el mismo peso | Un acento, usado en pocos lugares: la acción principal y poco más |
| Paleta tímida, con todos los colores repartidos por igual | Un color que domina y acentos claros |
| El color principal que trae puesto la biblioteca de componentes, casi siempre un azul o un morado | Un color elegido para este proyecto, coherente con su logo |
| Colores que no calzan con el logo ni entre secciones | Una sola paleta, la del estilo, en todo el sitio |
| Blanco puro, grises puros y un azul o morado de plantilla | Neutros con un leve tinte, elegidos para este proyecto |
| Sombras de colores, brillos y resplandores alrededor de botones y tarjetas | Sin sombra, o una sola sombra suave definida en el estilo |
| Fondos de "cristal" borrosos y manchas de color difuminadas detrás del contenido | Fondo liso; si hace falta separar, un borde fino o un cambio de fondo |

## Letras

| Muletilla | En su lugar |
|-----------|-------------|
| Una sola letra para todo, la que venía puesta | Una o dos letras elegidas: una con carácter para títulos, otra cómoda para leer |
| Las letras de siempre, elegidas sin pensar: Inter, Roboto, Arial, Open Sans, Lato, las del sistema, y Space Grotesk cuando se evita las anteriores | Letras elegidas por lo que dicen de este proyecto |
| Las letras "distintas" que se recomiendan a los modelos para evitar las de siempre, y que por eso ya son el nuevo valor por defecto: Fraunces, Playfair Display, Crimson Pro, Newsreader, Bricolage Grotesque, IBM Plex, Source Sans 3, Satoshi, Clash Display, Cabinet Grotesk y otras de `default-fonts.json` | Una letra buscada desde el tema: la rotulación del lugar, los envases o letreros del rubro, una fundición local o independiente. Di de dónde salió la idea. `style-check` las rechaza salvo que la persona las pida |
| Pesos y tamaños tímidos: de normal a seminegrita, de un tamaño a uno y medio | Contraste decidido: saltos de tres veces o más entre el texto y el título principal |
| Demasiados estilos de texto distintos | Una escala corta, de cuatro o cinco tamaños, usada siempre igual |
| Títulos apenas más grandes que el texto | Diferencia marcada: el título principal varias veces el tamaño del texto |
| Todos los títulos en negrita gruesa | Títulos grandes en peso normal o medio; el tamaño ya da la importancia |
| Rótulo pequeño de color encima de cada título, en todas las secciones | Rótulos solo donde informan (una fecha, un número, una categoría) |
| Líneas de texto de lado a lado de la pantalla | Bloques de texto angostos, de unas 45 a 75 letras por línea |
| Mayúsculas en frases largas, y rótulos siempre en mayúsculas | Frases y rótulos en escritura normal; las mayúsculas, una decisión contada |
| Una palabra del titular destacada en cursiva, negrita u otro color ("Pan de masa madre, *sin apuro*.") | El titular entero con el mismo tratamiento. `page-check` la detecta |
| Números de orden (01, 02, 03) en cosas que no son una secuencia | Números solo en pasos o líneas de tiempo reales |
| Letra de ancho fijo para fechas, categorías y datos pequeños | La misma letra del texto, más chica |
| Datos unidos con puntos medios ("A · B · C") y rótulos con raya ("PALABRA — frase") | Una frase normal, o una lista |

## Composición

| Muletilla | En su lugar |
|-----------|-------------|
| Todo centrado, sección tras sección | Alineación a la izquierda como base; centrar es una decisión para un momento |
| Fila de tres tarjetas iguales, cada una con icono, título y dos líneas | La forma que pide el contenido: una lista, una comparación, un paso a paso, una foto grande con texto al lado |
| La portada de siempre: título centrado, subtítulo, dos botones y una captura | Una sola idea arriba, la que distingue a este proyecto |
| El orden de siempre: portada, logos, tres beneficios, testimonios, precios, preguntas, llamado final | Solo las secciones que el contenido real justifica, en el orden en que la persona las necesita |
| Todo dentro de cajas con borde y esquinas redondeadas | Contenido sobre el fondo; una caja solo cuando agrupa algo |
| El mismo espacio entre todas las cosas | Poco espacio entre lo que va junto y mucho entre lo distinto |
| Secciones que alternan imagen a la izquierda y a la derecha sin motivo | Una composición por sección, pensada para lo que muestra |
| Píldoras e insignias por todas partes ("Nuevo", "Beta", "Con IA") | Ninguna, salvo que informe algo cierto y útil |
| Mosaico de cajas de distintos tamaños para mostrar funciones | La forma que pida el contenido |
| Panel con un gráfico de dona y cuatro cifras, porque sí | Los datos que la persona necesita, en la forma en que se leen mejor |
| Secciones que parecen de sitios distintos | Los mismos colores, letras y espacios en todas |
| Componentes de una biblioteca tal como vienen: mismo color, misma esquina, misma letra | Componentes ajustados al estilo decidido |
| Pantallas de bienvenida, vacías y de error iguales a las de cualquier producto | Escritas para este producto: qué hacer aquí, qué falló y cómo se arregla |

## Textos

| Muletilla | En su lugar |
|-----------|-------------|
| Titulares que sirven para cualquier empresa ("Transforma tu negocio", "Lleva tu proyecto al siguiente nivel", "Soluciones a tu medida") | Lo que el proyecto hace, para quién y con qué dato concreto |
| Verbos de relleno: potenciar, impulsar, revolucionar, optimizar, desbloquear, elevar | El verbo de lo que de verdad pasa: vender, reservar, hornear, enviar |
| Tríos de adjetivos ("rápido, simple y seguro") | Un hecho que se pueda comprobar |
| "No es solo X, es Y" y otras frases de efecto | La afirmación directa |
| Titular de dos tiempos: el producto, una coma y un giro poético ("Pan de masa madre, sin apuro", "Café de origen, sin atajos") | Lo que hacen, dicho directo y con un dato: "Pan de masa madre fermentado 48 horas, en Cerro Alegre". `page-check` lo detecta en la portada |
| Frases del rubro que suenan bonitas y son de todos: "sin apuro", "sin prisa", "hecho con amor", "del horno a tu mesa", "lento a propósito", "lo que sale del horno" | Títulos de sección que dicen qué hay ("Panes y precios", "Horario y dirección"). El tono propio va en un dato, un nombre o una palabra del lugar, no en un giro |
| Cifras, clientes, logos o testimonios inventados | Los reales. Si no hay, la sección no va |
| Texto de relleno o en latín | El texto real, o un aviso visible de que falta |
| Preguntas frecuentes que nadie hizo | Las preguntas que de verdad llegan, o ninguna |
| Aperturas y cierres de relleno: "En el mundo actual...", "En definitiva...", "Ahí lo tienes" | Empezar por el dato y terminar cuando se acaba |
| Palabras de moda: crucial, clave, integral, sumergirse, profundizar, descubre, domina | La palabra simple y exacta |
| "Ya seas principiante o experto...", "Por un lado... por otro..." | Decir para quién es |
| Importancia inflada: "marca un antes y un después", "es un testimonio de" | El hecho, sin adorno |
| Todo en listas de puntos, también lo que es una idea continua | Párrafos cortos; listas solo para cosas que son una lista |
| Rayas largas en cada frase | Punto, coma o dos puntos |
| Textos sin un solo detalle propio, que no molestan a nadie | Un dato, un nombre, una opinión del proyecto |
| Todos los botones dicen "Comenzar", "Saber más" o "Descubrir" | El nombre de lo que pasa al apretar: "Encargar pan para mañana" |
| Una flecha al final del texto de botones y enlaces | El texto solo |
| Nombres de cosas según cómo está hecho el sistema | El nombre que usaría la persona que lo usa |
| Errores vagos o que piden disculpas | Qué pasó y cómo se arregla |
| Emojis como iconos o en los títulos | Ninguno; si hace falta un icono, uno de un solo conjunto coherente |
| Signos de exclamación y entusiasmo en cada frase | El tono decidido en el estilo |

## Imágenes e iconos

| Muletilla | En su lugar |
|-----------|-------------|
| Fotos de catálogo de gente sonriendo en una oficina | Fotos del producto, del lugar o de las personas reales |
| Ilustraciones genéricas de personajes o formas abstractas en 3D | Imágenes del proyecto; si no hay, fotos provisorias de un banco libre que muestren lo que el proyecto hace (ver `images.md`), o ninguna |
| Un icono decorativo junto a cada título | Iconos solo donde ayudan a reconocer algo |
| Capturas de un panel inventado | Capturas reales del producto, o ninguna |
| Imágenes generadas que no muestran nada real | Se pregunta antes de usar una, y se dice que lo es |

## Movimiento

| Muletilla | En su lugar |
|-----------|-------------|
| Todo aparece deslizándose al bajar por la página | El contenido está ahí; se anima, como mucho, un momento importante. Nada queda oculto esperando que la animación se dispare |
| Elementos que flotan, laten o giran solos | Movimiento solo como respuesta a algo que hizo la persona |
| Contadores que suben hasta una cifra | La cifra, escrita |
| Franjas de logos o frases que se desplazan sin parar | Una lista quieta |
| Luces o brillos que siguen al cursor, líneas que bajan por la página | Nada |
| El sitio controla el desplazamiento de la página | El desplazamiento normal del navegador |
| Cosas que solo se ven o funcionan al pasar el cursor por encima | Visibles y usables también en teléfono y con teclado |
| Efecto al pasar el cursor en todas las tarjetas | Solo en lo que se puede apretar |

El otro extremo tampoco sirve: un sitio sin ningún movimiento se siente muerto. Lo
que funciona es **un** momento cuidado, por ejemplo la entrada de la portada, y
respuestas claras a lo que hace la persona.

## Atrevimiento en un solo lugar

Quitar muletillas no es dejar la página vacía de carácter. Un diseño propio tiene
**una** cosa memorable, elegida para este proyecto, y todo lo demás callado y
ordenado alrededor. Antes de dar la página por lista, quita un adorno más.

Ojo: quitar adornos no es quitar oficio. Lo que no es memorable igual tiene
rejilla, escala, ritmo y detalle; si no, la página queda correcta y plana, como
un ejercicio de principiante. Ver `craft.md`.

## La prueba final

Tapa el nombre y el logo. Si la página podría ser de cualquier otro proyecto del
mismo rubro, todavía es genérica: falta contenido real o una decisión propia.
