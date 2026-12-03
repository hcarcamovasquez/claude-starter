# seo-guide

Guía de SEO para sitios web con Claude Code. Hace que el sitio no tenga obstáculos
para los buscadores y que eso se mantenga solo, generado desde los datos del sitio.

## Qué trae

| Skill | Para qué |
|-------|----------|
| `setup` | Dejar listo el SEO: metadatos en un solo lugar, sitemap, robots, llms.txt si se quiere, datos estructurados y zonas privadas |
| `page` | La lista de lo que necesita cada página nueva o cambiada |
| `audit` | Revisar un sitio y decir qué obstáculos tiene, con prioridades |

## Las ideas

- **Un solo lugar** arma los metadatos de todas las páginas.
- **Los archivos de la raíz** (`robots.txt`, `sitemap.xml`, `llms.txt`) viven en el
  proyecto y se generan desde sus datos.
- **`robots.txt` no oculta páginas:** para eso está `noindex`.
- **Datos estructurados** solo de lo que la página muestra.
- **Direcciones estables,** con redirección permanente cuando cambian.

Las reglas vienen de la documentación oficial de Google para buscadores, el
protocolo de sitemaps y el RFC 9309. `llms.txt` es una propuesta, no un estándar,
y la guía lo trata como opcional.

## La comprobación

```
node scripts/seo-check.mjs [carpeta-del-proyecto]
```

Revisa el sitio ya construido: en cada página, el título, la descripción, el
idioma, la dirección canónica, un solo título principal, las etiquetas para
compartir, el texto alternativo de las imágenes, los datos estructurados y los
enlaces internos rotos; y en la raíz, `robots.txt`, el sitemap y `llms.txt`.
Necesita Node.js.

Límites: solo revisa sitios que dejan archivos al construirse. No mide rapidez ni
juzga si un título es bueno. No promete posiciones en los buscadores: nadie puede.

## Instalar

```
/plugin install seo-guide --marketplace hcarcamovasquez/claude-starter
```
