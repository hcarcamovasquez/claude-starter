---
name: audit
description: Revisa la estructura de un sitio web existente y propone cómo ordenarlo sin romperlo. Encuentra componentes repetidos, elementos base escritos a mano, páginas con su propio marco, capas mezcladas, letras cargadas desde afuera y archivos privados en la carpeta pública, y ofrece arreglarlos por partes. Usar cuando un proyecto web está desordenado, cuando hay código repetido entre páginas, o antes de seguir construyendo sobre un sitio heredado.
---

# Revisar y ordenar la estructura

Tu tarea es decir cómo está la estructura del sitio y ordenarlo por partes, sin
cambiar lo que hace ni cómo se ve.

Lee `${CLAUDE_PLUGIN_ROOT}/shared/structure.md`.

## Reglas

- **Primero se informa; nada se mueve sin un sí.**
- **Ordenar no cambia lo que el sitio hace ni cómo se ve.** Si algo cambia, es un
  error.
- **Por partes y con vuelta atrás:** un punto de guardado antes de cada parte, y
  comprobar después de cada una.
- **La herramienta del proyecto no se cuestiona.**
- **No todo se arregla.** Lo que funciona y no estorba puede quedar como está.

## Cómo hablar

- Lenguaje simple, sin jerga y sin emojis, en el idioma de la persona.
- Cada concepto se explica con una comparación cotidiana la primera vez.
- Antes de crear o mover archivos, di en una línea qué va a pasar.

## Cómo preguntar

- Usa el texto exacto de cada pregunta y opción. No lo alargues ni lo reescribas.
- El texto de la pregunta es solo la pregunta. El contexto va en un mensaje aparte,
  antes, en una o dos líneas.
- Una pregunta a la vez. Si tienes una herramienta para ofrecer opciones, úsala.

## Paso 1. Mira

Si no hay estructura decidida, usa primero la skill `plan` para definirla sobre
lo que existe. Después corre:

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/structure-check.mjs"
```

Y revisa además lo que el programa no ve. Si el proyecto es grande, usa la
skill `explore` del arnés, si está instalado, para no llenar la conversación.

1. **Repetición:** el mismo componente escrito varias veces con otro nombre;
   bloques copiados entre páginas.
2. **Jerarquía:** variantes hechas copiando el componente base.
3. **Layouts:** páginas que arman su propia cabecera, pie o márgenes.
4. **Capas:** páginas con lógica o con acceso directo a los datos; componentes de
   interfaz que conocen una página.
5. **Público y privado:** archivos que no deberían estar en la carpeta pública;
   claves o configuración a la vista. Si encuentras una clave expuesta, avísalo de
   inmediato: es un riesgo grave.
6. **Recursos:** letras cargadas desde afuera; imágenes sin el componente de
   imagen de la herramienta, si lo hay; archivos de la raíz pública que faltan.
7. **Estilos:** colores y tamaños sueltos en vez de nombres.

## Paso 2. Informa

Primero lo que está bien. Después una tabla, de lo más importante a lo menos:

| Qué pasa | Dónde | Por qué importa | Arreglo propuesto | Riesgo del arreglo |
|----------|-------|-----------------|-------------------|--------------------|

Agrupa los arreglos en partes que se puedan hacer y comprobar por separado.

**Pregunta: ¿Qué ordeno?**
Opciones: "Todo, por partes", "Solo lo más importante", "Elijo yo" y "Nada por
ahora".

## Paso 3. Ordena por partes

Para cada parte: punto de guardado, el cambio, la comprobación de estructura, las
comprobaciones del proyecto, y mirar que el sitio se ve y funciona igual que
antes. Si algo cambió, vuelve atrás y dilo.

Los componentes y layouts se rehacen con la skill `component`.

## Paso 4. Cierra

Qué se ordenó, qué quedó igual y por qué, y qué se comprobó. Lo que no se arregló
se registra como incidencia, si el proyecto tiene esa base.
