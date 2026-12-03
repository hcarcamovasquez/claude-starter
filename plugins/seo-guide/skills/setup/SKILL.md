---
name: setup
description: Deja listo el SEO de un sitio web. Crea un solo lugar que arma los metadatos de todas las páginas, genera el sitemap y el robots.txt desde los datos del sitio, decide con la persona si va un llms.txt, prepara los datos estructurados y marca las zonas que no deben aparecer en buscadores, con una comprobación sobre el sitio construido. Usar al empezar un sitio que debe aparecer en buscadores, o cuando un sitio existente no tiene el SEO ordenado.
---

# Preparar el SEO

Tu tarea es que el sitio no tenga obstáculos para los buscadores, y que eso se
mantenga solo: generado desde los datos del sitio, no escrito a mano.

Lee `${CLAUDE_PLUGIN_ROOT}/shared/seo.md` antes de empezar.

## Reglas

- **Un solo lugar para los metadatos.** Ninguna página escribe sus etiquetas a
  mano.
- **Usa lo que la herramienta del proyecto ya ofrece** para metadatos, sitemap e
  imágenes. Consulta su documentación oficial; no instales nada sin preguntar.
- **Nada inventado:** ni descripciones de relleno, ni datos estructurados de cosas
  que la página no muestra.
- **No prometas resultados.**
- **Los archivos de la raíz viven en el proyecto.**

## Cómo hablar

- Lenguaje simple, sin jerga y sin emojis, en el idioma de la persona.
- Cada concepto se explica con una comparación cotidiana la primera vez.
- No prometas posiciones ni visitas: nadie puede garantizarlas. Lo que se puede
  asegurar es que el sitio no tenga obstáculos.

## Cómo preguntar

- Usa el texto exacto de cada pregunta y opción. No lo alargues ni lo reescribas.
- El texto de la pregunta es solo la pregunta. El contexto va en un mensaje aparte,
  antes, en una o dos líneas.
- Una pregunta a la vez. Si tienes una herramienta para ofrecer opciones, úsala.

## Paso 1. Mira lo que hay

Sin cambiar nada: con qué está hecho el sitio, qué páginas tiene, cuáles son
públicas y cuáles privadas, y qué existe hoy de metadatos, sitemap, `robots.txt`
y datos estructurados. Cuenta en pocas líneas qué falta.

Pregunta lo que no se pueda saber: la dirección pública definitiva del sitio, los
idiomas, y qué zonas no deben aparecer en buscadores.

## Paso 2. El lugar único de los metadatos

Crea, o completa si ya existe, la función o el componente que recibe los datos de
una página y escribe todas sus etiquetas: título con la plantilla del sitio,
descripción, dirección canónica completa, indexar o no, las etiquetas para
compartir y las versiones en otros idiomas si las hay.

- Con valores por defecto para lo que una página no entregue, salvo el título y la
  descripción, que cada página debe dar.
- Con una prueba automática: dados unos datos, salen estas etiquetas.
- Todas las páginas pasan a usarlo. Las etiquetas escritas a mano se reemplazan.

## Paso 3. Qué no se indexa

Con la lista de zonas privadas: cada una lleva `noindex`, puesto desde el layout
de esa zona y no página por página. Explica en simple por qué no se resuelve con
`robots.txt`.

## Paso 4. Sitemap y robots

- **Sitemap:** generado desde las páginas reales, con direcciones completas, solo
  lo publicado e indexable. Si la herramienta lo genera, se usa eso.
- **robots.txt:** generado según el entorno: en producción permite y declara el
  sitemap; fuera de producción bloquea todo.

## Paso 5. llms.txt

Explica qué es: un archivo que resume el sitio para asistentes de IA. Es una
propuesta, no un estándar, y no hay garantía de que se use.

**Pregunta: ¿Agrego un llms.txt?**

| Nombre de la opción | Explicación |
|---------------------|-------------|
| Sí | Lo genero con las páginas importantes. Riesgo: hay que mantenerlo al día, y puede que nadie lo lea |
| No | El sitio queda igual para los buscadores |

Con un sí, lee antes la versión vigente de la propuesta en https://llmstxt.org/.

## Paso 6. Datos estructurados

Según los tipos de página que tenga el sitio, crea una función por tipo. Empieza
por los que apliquen de verdad: las migas de pan y el tipo principal del sitio.
Valídalos con la prueba de resultados enriquecidos de Google, o di que no pudiste.

## Paso 7. Déjalo escrito y protegido

1. `.claude/seo-guide.json`:

   ```json
   { "dist": "dist", "site": "https://www.ejemplo.com", "private": ["/cuenta"], "ignore": [] }
   ```

   Con la carpeta donde queda el sitio construido, la dirección pública real y las
   zonas privadas reales.
2. Construye el sitio y corre la comprobación:

   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/seo-check.mjs"
   ```

   Revisa el sitio ya construido. Si el sitio arma sus páginas al momento de
   servirlas y no deja archivos, dilo: esta comprobación no lo cubre, y hay que
   revisar las páginas pidiéndolas al sitio funcionando.

**Pregunta: ¿Reviso el SEO antes de cada punto de guardado?**
Opciones: "Sí" y "No".

Con un sí, y si el proyecto usa el arnés, agrega a `checks` de
`.claude/starter-guard.json` la comprobación "SEO", con el comando que construye
el sitio seguido de este, escrito tal cual:

```
node "{{plugin:seo-guide}}/scripts/seo-check.mjs"
```

Avisa que construir el sitio en cada guardado puede ser lento, y ofrece dejarla
solo para antes de publicar.

## Paso 8. Resume

Qué quedó generado y desde dónde, qué zonas no se indexan, qué se comprueba solo,
qué no se pudo validar y qué falta que solo la persona puede hacer: dar de alta el
sitio en las herramientas para dueños de sitios de cada buscador y enviar ahí el
sitemap.
