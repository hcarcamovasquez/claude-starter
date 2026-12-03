# SEO: lo que un sitio necesita

SEO es que los buscadores, y las personas que llegan desde ellos, entiendan el
sitio: qué es cada página, cuál es la versión buena de cada una y qué no deben
mostrar. Es como rotular bien una tienda y tener el catálogo ordenado.

Fuentes, consultadas el 2026-12-02: la documentación de Google para buscadores
(https://developers.google.com/search/docs), el protocolo de sitemaps
(https://www.sitemaps.org/protocol.html), el RFC 9309 sobre `robots.txt`
(https://www.rfc-editor.org/rfc/rfc9309.html), Open Graph (https://ogp.me/),
las métricas de experiencia (https://web.dev/articles/vitals) y la propuesta
`llms.txt` (https://llmstxt.org/). Las reglas cambian: antes de afirmar algo que
no está aquí, consulta la fuente.

## El principio: un solo lugar

Los metadatos de todas las páginas los arma **una sola función o componente**.
Cada página le entrega sus datos (título, descripción, imagen) y ese lugar único
escribe todas las etiquetas. Así ninguna página olvida una, y un cambio se hace
una vez. Lo mismo vale para los datos estructurados, el sitemap y el archivo
`robots.txt`: cada uno se genera en un solo lugar, a partir de los datos reales
del sitio.

## Por página

| Qué | Regla | Fuente |
|-----|-------|--------|
| Título | Único en cada página, descriptivo y corto. No hay un largo máximo oficial: se corta según el ancho de la pantalla. Una plantilla común es "Página, Sitio" | Google |
| Descripción | Única, una o dos frases que resumen esa página con sus datos concretos. No una lista de palabras clave. Sin largo máximo oficial | Google |
| Dirección canónica | Una por página, completa (con `https://`), apuntando a sí misma. Los filtros y la paginación de un listado apuntan a la versión limpia | Google |
| Idioma | El atributo de idioma del documento, con el idioma real | |
| Un título principal | Un solo `h1`, que diga de qué trata la página; el resto en orden | |
| Compartir en redes | `og:title`, `og:type`, `og:image` y `og:url` son las obligatorias; conviene `og:description` | Open Graph |
| Imágenes | Como elemento de imagen, no como fondo; con texto alternativo que la describa; con tamaños adaptables; la imagen principal se carga con prioridad y las demás al acercarse | Google |
| Indexar o no | Las páginas que no deben aparecer llevan `noindex`. Por defecto todo se indexa | Google |

## Qué no debe aparecer en los buscadores

- Las zonas privadas (cuenta, pago, paneles), los resultados de búsqueda internos,
  las vistas previas y los entornos de prueba llevan `noindex`.
- **`robots.txt` no sirve para ocultar una página.** Solo pide no rastrearla, y
  una dirección bloqueada puede aparecer igual. Peor: si el rastreo está
  bloqueado, el buscador nunca lee el `noindex`. Para que algo no aparezca:
  `noindex` y rastreo permitido, o protección con contraseña.
- Un sitio de prueba completo sí puede bloquearse entero en `robots.txt`, o mejor,
  protegerse con contraseña.

## Archivos de la raíz

Viven en el proyecto y se generan desde sus datos, no se escriben a mano una vez
y se olvidan.

**`robots.txt`**

- En la raíz del sitio, como texto.
- Directivas estándar: `User-agent`, `Allow`, `Disallow`. La línea `Sitemap:` con
  la dirección completa del sitemap no es parte del estándar, pero los buscadores
  la leen.
- Distinto por entorno: en producción permite; fuera de producción bloquea todo.
- Si falla con un error del servidor, los buscadores lo tratan como "todo
  bloqueado". Tiene que responder siempre.

**`sitemap.xml`**

- La lista de las páginas que sí deben indexarse, con direcciones completas, del
  mismo sitio.
- Máximo 50.000 direcciones y 50 MB por archivo; si hay más, un índice de
  sitemaps.
- Solo lo publicado y sin `noindex`. Nada de zonas privadas.
- `lastmod` solo si es la fecha real del último cambio. Google ignora `changefreq`
  y `priority`.
- En sitios con varios idiomas, puede llevar las versiones de cada página.
- Se regenera cuando cambia el contenido.

**`llms.txt`**

- Es una **propuesta**, no un estándar, y los buscadores no se han comprometido a
  usarla. Es opcional: se pregunta antes de crearla.
- Va en la raíz, en Markdown: un título con el nombre del sitio, un resumen corto
  y secciones con listas de enlaces a las páginas importantes, cada una con una
  nota.
- Antes de escribirla, lee la versión vigente de la propuesta en su página.

**Otros,** según el proyecto: iconos del sitio, el archivo de aplicación
instalable, `security.txt`, fuentes de novedades. Cada uno se decide; no se
agregan por costumbre.

## Datos estructurados

- En formato JSON-LD, generados por funciones, una por tipo de página (migas de
  pan, producto, artículo, organización, preguntas frecuentes).
- Describen solo lo que la persona ve en la página. Nada inventado ni oculto.
- Se validan con la prueba de resultados enriquecidos de Google.
- El texto que se inserta se escapa, para que un dato no rompa la página.

## Direcciones

- Legibles, en minúsculas, con guiones, estables.
- Una sola forma para cada página: con o sin barra final, siempre igual.
- Si una dirección cambia, la vieja redirige de forma permanente (301) a la nueva.
- Lo que no existe responde 404, no una página que dice "no encontrado" con
  respuesta de éxito.
- Si el sitio no puede responder por un problema temporal, responde 503, no 404:
  un 404 hace que el buscador saque la página.

## Varios idiomas

- Cada versión declara todas las demás y a sí misma, de forma recíproca, más una
  versión por defecto (`x-default`).
- Códigos de idioma, y de país solo si hace falta.
- La dirección canónica de cada versión apunta a sí misma, no a otro idioma.
- A los buscadores no se les redirige por país ni por idioma.

## Rapidez

Los buscadores miden tres cosas en visitas reales, y "bueno" es:

| Medida | Qué es | Bueno |
|--------|--------|-------|
| LCP | Cuánto tarda en verse lo principal | Hasta 2,5 s |
| INP | Cuánto tarda en responder a un toque | Hasta 200 ms |
| CLS | Cuánto se mueve la página mientras carga | Hasta 0,1 |

Lo que más ayuda: imágenes del tamaño justo y con sus medidas declaradas, letras
dentro del proyecto y visibles mientras cargan, poco código de terceros, y
archivos con huella en el nombre para guardarlos en caché.

## Contenido

El SEO no reemplaza al contenido. Una página aparece bien cuando responde lo que
la persona busca, con textos propios y concretos. Repetir palabras clave no ayuda.
