# Oficio

Quitar lo genérico no basta. Una página sin muletillas pero sin oficio se ve como
un ejercicio de primer año: correcta, ordenada y plana. Esta guía dice qué hace
que una página se vea hecha por alguien que sabe.

Casi todo aquí es criterio, no norma. Las medidas tienen su fuente al final.

## Señales de una página de principiante

| Señal | Qué se ve |
|-------|-----------|
| Todas las secciones son "título, párrafo y algo" | Cambia el contenido, pero la forma es la misma de arriba abajo |
| Todo empieza en el mismo borde izquierdo y en una sola columna | No hay rejilla: los elementos están uno debajo de otro, no ubicados |
| Los títulos de sección son apenas más grandes que el texto | Nada manda; todo pesa lo mismo |
| Las imágenes van como miniaturas iguales en una rejilla | Una tienda genérica: cuatro cuadrados del mismo tamaño |
| Un solo fondo plano en toda la página | Las secciones no se distinguen; no hay ritmo |
| El mismo espacio entre todo | Ni lo que va junto está junto, ni lo distinto está lejos |
| Botones como vienen: píldora de color con texto chico | Lo más importante se ve como un adorno más |
| Pie de página como una línea de texto gris | El final de la página no se diseñó |
| Datos sueltos sin forma (horario, dirección, precios) | Información que el rubro tiene una forma propia de mostrar, escrita como párrafo |

## Lo que hace alguien con oficio

**Una rejilla, y ubicar las cosas en ella.** Define columnas (por ejemplo 12 en
computador y 4 en teléfono) y ubica cada elemento a propósito: un texto en 5
columnas y una imagen en 7, un dato al margen, una cita que cruza. La asimetría
deliberada se ve diseñada; todo apilado a la izquierda no.

**Cada sección con la forma que pide su contenido.** Antes de construir, nombra la
composición de cada sección y que no se repita más de dos veces:

- Portada: una imagen a todo el ancho con el título encima, o el título enorme y
  la imagen recortada al lado.
- Una historia o un proceso: pasos en orden, con números reales o tiempos.
- Productos o trabajos: grandes y uno tras otro, o uno protagonista y el resto
  en lista; no una rejilla de miniaturas iguales.
- Datos prácticos (horario, dirección, precios): con la forma que tienen en el
  oficio del proyecto: una pizarra, una carta, una tabla con líneas finas, un
  letrero.
- Llamado a la acción: grande, con espacio alrededor, y una sola acción.

**Escala tipográfica marcada.** Tres o cuatro tamaños bien separados, no ocho
parecidos. En la portada, el título manda con claridad (en el estudio de
plantillas, de 3 a 15 veces el texto). En la lectura larga, los títulos crecen
poco y se separan con espacio. Títulos grandes con las líneas apretadas; texto
con interlineado cómodo y de 45 a 90 caracteres por línea.

**Imágenes con decisión.** Al menos una protagonista, grande o a todo el ancho.
Recortes pensados: un detalle de cerca, una vista amplia. Pies de foto cuando
cuentan algo. Una imagen puede salirse de la rejilla o montarse sobre un bloque
de color; todas del mismo tamaño en fila, no.

**Ritmo.** Alterna secciones densas y aireadas, fondos distintos (dos o tres de
la paleta), anchos distintos. Espacio grande entre secciones, chico dentro de un
grupo.

**Detalles que se notan sin verse.** Líneas finas que separan y alinean. Cifras
alineadas (`font-variant-numeric: tabular-nums`) en precios y horarios. Un estado
claro al pasar el cursor y al usar el teclado en lo que se aprieta. Un pie de
página trabajado: los datos útiles ordenados, no una línea suelta.

**Una cosa memorable, y el resto callado.** Ver "Atrevimiento en un solo lugar"
en `generic-signs.md`. Callado no es vacío: el resto también tiene oficio.

## La prueba del principiante

Con las capturas de `page-check` a la vista:

1. Pon la captura de tu página al lado de la de una referencia profesional del
   mismo rubro (la que eligió la persona, capturada con la misma comprobación).
   ¿Se ven del mismo nivel? Si la tuya parece un borrador de la otra, todavía no
   está.
2. Recorre la tabla de señales de arriba. Cada una que aparezca se arregla o se
   explica por qué es una decisión.
3. Nombra la composición de cada sección. Si más de dos se llaman igual, rehaz
   alguna.

## Las medidas que revisa `page-check`

| Medida | Avisa cuando | De dónde sale |
|--------|--------------|---------------|
| Título de portada frente al texto | En computador, el título mide menos de 3 veces el texto | Estudio de plantillas (`quality-patterns.md`): títulos de 58 a 264 px con textos de 16 a 18 px |
| Largo de línea del texto | Más de 90 caracteres por línea | Butterick, *Practical Typography*: de 45 a 90 caracteres. Las pautas WCAG 2.2 (1.4.8, nivel AAA) piden no más de 80 |
| Miniaturas iguales | Tres o más imágenes del mismo ancho y menos de un 30 % de la pantalla | Estudio de plantillas: el trabajo se muestra grande, no en rejilla de tarjetas pequeñas |

Una medida se puede apagar en `.claude/design-guide.json` si el estilo lo
decidió así, con su porqué en la nota del estilo:

```json
{ "craft": { "titleRatio": 3, "lineChars": 90, "thumbnails": true } }
```

`thumbnails: false` acepta las miniaturas; un número cambia el límite.
