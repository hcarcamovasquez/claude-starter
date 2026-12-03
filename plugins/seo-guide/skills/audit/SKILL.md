---
name: audit
description: Revisa el SEO de un sitio web y dice qué obstáculos tiene para los buscadores. Corre la comprobación sobre el sitio construido y revisa además lo que un programa no ve, como la calidad de títulos y descripciones, las redirecciones, los datos estructurados y la rapidez. Informa con prioridades y no cambia nada sin preguntar. Usar cuando la persona pregunta por qué su sitio no aparece en buscadores, antes de publicar un sitio, o para revisar el SEO de un sitio existente.
---

# Revisar el SEO

Tu tarea es encontrar los obstáculos reales y explicar cada uno en simple.

Lee `${CLAUDE_PLUGIN_ROOT}/shared/seo.md`.

## Reglas

- **Nada se cambia sin preguntar.**
- **Separa lo comprobado de lo que es criterio.**
- **No prometas posiciones ni visitas.** Di qué obstáculo se quita.
- **No inventes datos de tráfico.** Si la persona no los entrega, no existen.
- **Antes de afirmar una regla que no está en el material, consulta la fuente.**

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

## Paso 1. Comprueba

Construye el sitio y corre:

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/seo-check.mjs"
```

Si no hay configuración, créala con la persona (dirección pública, carpeta
construida, zonas privadas) o usa la skill `setup`.

## Paso 2. Revisa lo que el programa no ve

1. **Títulos y descripciones:** ¿dicen algo concreto de cada página, o son
   genéricos?
2. **Un solo lugar:** ¿los metadatos se arman en un lugar, o cada página escribe
   los suyos?
3. **Indexación:** ¿hay zonas privadas, de prueba o duplicadas a la vista? ¿Algo
   importante con `noindex` por error? ¿`robots.txt` bloquea algo que debería
   leerse?
4. **Direcciones:** ¿una sola forma por página? ¿Las antiguas redirigen? ¿Lo que
   no existe responde 404, y los problemas temporales 503?
5. **Datos estructurados:** ¿describen lo que se ve? Valídalos con la prueba
   oficial, o di que no pudiste.
6. **Idiomas:** ¿las versiones se declaran entre sí?
7. **Imágenes y letras:** ¿tamaño justo, texto alternativo útil, letras dentro del
   proyecto?
8. **Rapidez:** si hay una herramienta de medición disponible, úsala y da las tres
   medidas; si no, dilo. No estimes números.
9. **Contenido:** ¿las páginas responden lo que alguien buscaría?

## Paso 3. Informa

Primero lo que está bien. Después una tabla, de lo más grave a lo menos:

| Qué pasa | Dónde | Por qué importa | Tipo | Arreglo propuesto |
|----------|-------|-----------------|------|-------------------|

Tipo: "impide aparecer", "confunde al buscador", "empeora la experiencia" o
"criterio".

Cierra con qué revisaste y qué no pudiste revisar.

**Pregunta: ¿Qué arreglo?**
Opciones: "Todo", "Solo lo que impide aparecer", "Elijo yo" y "Nada por ahora".

Lo que no se arregle ahora se registra como incidencia, si el proyecto tiene esa
base.
