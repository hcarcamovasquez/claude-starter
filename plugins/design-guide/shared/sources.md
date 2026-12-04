# Fuentes de la guía de diseño

Leídas el 2026-12-02. Antes de afirmar algo que no esté en el material de la guía,
vuelve a la fuente: estos patrones cambian con cada generación de modelos.

## Hablan de diseño hecho con IA

| Fuente | Qué aporta | Qué tan firme es |
|--------|-----------|------------------|
| Anthropic, guía "Prompting for frontend aesthetics": https://platform.claude.com/cookbook/coding-prompting-for-frontend-aesthetics | Letras, colores y movimiento en que cae el modelo por defecto, y cómo evitarlo | Del fabricante del modelo, sobre sus propios defectos |
| Anthropic, "Improving frontend design through Skills": https://claude.com/blog/improving-frontend-design-through-skills | La causa: el modelo converge a lo más frecuente y "seguro". Prohibir un valor por defecto hace aparecer otro | Ídem |
| Anthropic, skill `frontend-design`: https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md | Los cinco estilos completos y los tics de letras y rótulos | Ídem |
| Shin y otros (Universidad de Washington y Microsoft Research), "Interrogating Design Homogenization in Web Vibe Coding": https://arxiv.org/html/2603.13036v1 | Por qué los sitios generados se parecen; anclar el diseño en una marca o referencia real | Académico, sin revisión por pares y sin mediciones |
| Search Engine Journal, resumen de una conversación con diseñadores de producto: https://www.searchenginejournal.com/7-common-ai-website-mistakes-that-are-easy-to-avoid/574196/ | Errores comunes: efectos que siguen al cursor, secciones que no parecen del mismo sitio, colores que no calzan con el logo | Medio reconocido; opinión de profesionales |
| Built In, "AI Makes Bad Design Look Good Enough": https://builtin.com/articles/ai-design-slop-era | Lo genérico en pantallas de bienvenida, vacías y de error | Artículo de opinión |
| Nielsen Norman Group, "GenUI vs. vibe coding": https://nngroup.com/articles/genui-vs-vibe | Contexto; pocos patrones concretos | Organización de referencia |

## Hablan de textos escritos con IA

| Fuente | Idioma | Qué tan firme es |
|--------|--------|------------------|
| Wikipedia, "Signs of AI writing": https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing | Inglés | Lista mantenida por editores; son indicios, no pruebas |
| Genbeta, 11 señales de un texto hecho con IA: https://www.genbeta.com/a-fondo/no-necesitas-detector-textos-para-ia-11-senales-para-descubrir-que-escrito-esta-hecho-inteligencia-artificial | Español | Medio reconocido; de 2024 |
| Pangram Labs, indicios de escritura con IA: https://www.pangram.com/es/signs-of-ai-writing | Español | Con cifras propias, de una empresa que vende detectores |

## Guías generales de calidad

| Fuente | Qué aporta |
|--------|-----------|
| Vercel, Web Interface Guidelines: https://vercel.com/design/guidelines | Una lista de decisiones de calidad de interfaz. No habla de IA |
| W3C, pautas de accesibilidad WCAG 2.2: https://www.w3.org/WAI/WCAG22/Understanding/ | Las medidas de `accessibility.md` |

## Lo que no se encontró

- Una lista de señales visuales con valores medidos, publicada por una fuente
  académica o un medio de diseño de referencia. Casi todo lo visual es práctica
  del fabricante del modelo o de profesionales, no un estudio.
- Evidencia medida de que las personas reconozcan y rechacen los sitios generados.
- Una fuente fiable en español sobre los patrones visuales.

## Dónde no hay acuerdo

- **Las letras más comunes no son un error por sí mismas.** Lo que delata es
  usarlas por defecto, sin haber elegido.
- **Los degradados, las tarjetas, la portada clásica y las tres columnas** son
  recursos normales. La crítica es a usarlos sin que el contenido lo pida.
- **Las rayas largas, los tríos y el "no solo... sino"** son indicios, no pruebas:
  las personas también los usan.
- **Mayúsculas en títulos y botones:** hay guías serias que piden una convención y
  otras la contraria. Se elige una y se mantiene.

## Licencias de imágenes

Leídas el 2026-12-03. El detalle de qué permite cada una está en `images.md`.

| Fuente | Qué aporta |
|--------|-----------|
| Unsplash, licencia: https://unsplash.com/license | Uso comercial sin permiso ni crédito obligatorio; límites de venta y de compilar |
| Pexels, licencia: https://www.pexels.com/license/ | Uso gratis y comercial sin crédito obligatorio; límites de venta, redistribución y marca |
| Wikimedia Commons, reutilizar fuera de Wikimedia: https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia | La licencia va por archivo; algunas exigen autor, licencia o compartir igual |

## Oficio y tipografía

Leídas el 2026-12-03. Lo que se usa está en `craft.md`.

| Fuente | Qué aporta |
|--------|-----------|
| Butterick, *Practical Typography*, largo de línea: https://practicaltypography.com/line-length.html | De 45 a 90 caracteres por línea |
| Butterick, tamaño de letra: https://practicaltypography.com/point-size.html | Texto de 15 a 25 px en web |
| Butterick, títulos: https://practicaltypography.com/headings.html | En la lectura, el título se destaca sobre todo con espacio; crece poco; dos o tres niveles |
| W3C, WCAG 2.2, 1.4.8 Presentación visual: https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html | Líneas de no más de 80 caracteres (nivel AAA) |

## Las letras de siempre

Leídas el 2026-12-03. La lista está en `default-fonts.json`.

| Fuente | Qué aporta |
|--------|-----------|
| Anthropic, "Prompting for frontend aesthetics": https://platform.claude.com/cookbook/coding-prompting-for-frontend-aesthetics | Nombra Inter, Roboto, Arial y las del sistema como genéricas, y dice que el modelo converge en Space Grotesk. Recomienda como alternativa Playfair Display, Crimson Pro, Fraunces, Clash Display, Satoshi, Cabinet Grotesk, IBM Plex, Source Sans 3, Bricolage Grotesque, Obviously, Newsreader, JetBrains Mono y Fira Code |
| Observación propia, pruebas de esta guía del 2026-12-03 | En las tres sesiones de prueba, el modelo eligió letras de la lista recomendada (Bricolage Grotesque, IBM Plex, Fraunces, Source Sans 3). Por eso se tratan como el nuevo valor por defecto |
| Anthropic, skill `frontend-design`: https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md | Destacar una palabra del titular en cursiva, negrita u otro color está entre las señales más comunes de una página generada |
