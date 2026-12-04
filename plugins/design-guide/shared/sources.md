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
