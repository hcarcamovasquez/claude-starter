---
name: page
description: Deja bien el SEO de una página nueva o cambiada. Título y descripción propios, dirección canónica, un solo título principal, imágenes con texto alternativo, datos estructurados si corresponden, y su lugar en el sitemap o su noindex. Usar al crear o cambiar una página de un sitio que debe aparecer en buscadores, o al cambiar la dirección de una página.
---

# El SEO de una página

Tu tarea es que cada página nueva o cambiada salga completa, usando lo que el
sitio ya tiene.

Lee `${CLAUDE_PLUGIN_ROOT}/shared/seo.md`. Si el sitio no tiene un lugar único
para los metadatos, usa antes la skill `setup`.

## Reglas

- **La página entrega sus datos al lugar único;** no escribe etiquetas a mano.
- **Título y descripción escritos para esta página,** con su contenido real.
- **Sin palabras clave repetidas ni frases de relleno.**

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

## La lista

1. **¿Debe aparecer en buscadores?** Si no, `noindex` y fuera del sitemap. Si
   hay duda, pregunta.
2. **Título:** único en el sitio, dice qué hay en la página, corto.
3. **Descripción:** una o dos frases con lo concreto de esta página.
4. **Dirección:** legible, en minúsculas, con guiones, con la misma forma que las
   demás. Si reemplaza a una anterior, la vieja redirige de forma permanente.
5. **Dirección canónica:** la propia, completa.
6. **Un solo título principal,** y los demás en orden.
7. **Imágenes:** con texto alternativo que las describa (vacío solo si son
   adorno), con sus medidas, con el componente de imagen del proyecto; la
   principal con prioridad.
8. **Para compartir:** título, tipo, imagen y dirección.
9. **Datos estructurados:** si la página es de un tipo que ya tiene función, se
   usa. Solo con datos que la página muestra.
10. **Enlaces:** hacia esta página desde donde tenga sentido, y desde ella hacia
    las relacionadas. Con el nombre de lo que enlazan, no "clic aquí".
11. **Idiomas:** si el sitio tiene varios, esta página declara sus versiones.
12. **Sitemap:** si se genera solo, comprueba que la página aparece.

## Comprueba

Construye el sitio y corre:

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/seo-check.mjs"
```

Di qué quedó y qué no pudiste comprobar.
