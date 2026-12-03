---
name: component
description: Crea o cambia componentes de interfaz y layouts de un sitio web sin repetir código. Busca primero si ya existe uno que sirva, construye las variantes sobre el componente base en vez de copiarlo, pone cada pieza en su carpeta y mantiene las páginas libres de marcos y estilos propios. Usar al crear un botón, un campo, una tarjeta u otro componente, al necesitar una variante especial de uno que ya existe, al crear una página nueva, o al crear o cambiar un layout.
---

# Componentes y layouts

Tu tarea es que cada pieza exista una sola vez, en su lugar, y que lo nuevo se
construya sobre lo que ya hay.

Lee primero `.claude/web-structure.json`, `docs/design/structure.md` y
`${CLAUDE_PLUGIN_ROOT}/shared/structure.md`. Si no hay estructura decidida, usa
antes la skill `plan`.

Si el proyecto usa el arnés `starter`, esto ocurre dentro de su flujo de trabajo.

## Reglas

- **Busca antes de crear.** Siempre.
- **Una variante se construye sobre la base; no se copia.**
- **La interfaz no conoce a las páginas ni a los datos.**
- **Las páginas no arman su marco:** eligen un layout.
- **Sigue la forma de componer de la herramienta del proyecto** (variantes,
  composición, propiedades que se amplían). Consulta su documentación oficial si
  no estás seguro; no inventes un mecanismo propio.

## Cómo hablar

- Lenguaje simple, sin jerga y sin emojis, en el idioma de la persona.
- Cada concepto se explica con una comparación cotidiana la primera vez.
- Antes de crear o mover archivos, di en una línea qué va a pasar.

## Cómo preguntar

- Usa el texto exacto de cada pregunta y opción. No lo alargues ni lo reescribas.
- El texto de la pregunta es solo la pregunta. El contexto va en un mensaje aparte,
  antes, en una o dos líneas.
- Una pregunta a la vez. Si tienes una herramienta para ofrecer opciones, úsala.

## Paso 1. Busca

Mira la carpeta de interfaz y la de layouts completas. Di en una línea qué
encontraste que sirve tal cual, qué sirve ampliándolo, y qué no existe.

## Paso 2. Decide qué es

| Si lo que hace falta es... | Entonces... |
|----------------------------|-------------|
| Algo que ya existe | Se usa. No se crea nada |
| Lo mismo con otra apariencia o tamaño | Una **variante** del componente base: se agrega a su lista de variantes |
| El base más un comportamiento o contenido fijo | Un **componente especial** que usa el base por dentro y acepta todo lo que acepta el base |
| Un elemento base que no existe | Un **componente base** nuevo en la carpeta de interfaz |
| Una pieza con contenido propio que se usa una sola vez | Una **sección**, fuera de la carpeta de interfaz, armada con componentes base |
| Un marco que se repite en varias páginas | Un **layout**, o un cambio al layout que ya existe |

Ejemplo: hay un botón base. Para un botón de "comprar" con un icono y un estado de
carga, se crea un botón especial que usa el botón base por dentro y le agrega lo
suyo. Si mañana cambia el borde del botón base, el de comprar cambia solo.

Si agregar un caso obliga a llenar el componente base de condiciones, es señal de
que hace falta un componente especial y no otra variante.

## Paso 3. Construye

**Un componente**

- En la carpeta de interfaz, con un nombre que diga qué es.
- Pide solo lo que usa. El contenido le llega desde fuera.
- El especial acepta lo mismo que el base y lo pasa hacia abajo.
- Colores, letras y espacios por su nombre, nunca valores sueltos.
- Accesible: el elemento correcto para cada cosa, foco visible, tamaño suficiente
  para tocarlo.

**Un layout**

- En la carpeta de layouts. Define la cabecera, el pie, los márgenes y el ancho
  del contenido, y deja un lugar para el contenido de la página.
- Una decisión por layout: qué páginas lo usan y por qué no sirve otro.

**Una página**

- Elige un layout, pide sus datos a través de la lógica y arma secciones.
- Sin estilos propios, sin lógica y sin elementos base escritos a mano.

## Paso 4. Reemplaza lo repetido

Si al buscar encontraste copias del mismo componente, o elementos base escritos a
mano donde debería ir el componente, dilo. Dentro de lo que este cambio toca,
reemplázalos; lo demás se informa y, si hay base de incidencias, se registra. No
reescribas el sitio entero sin que lo pidan.

## Paso 5. Comprueba

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/structure-check.mjs"
```

Y mira el resultado funcionando: el componente en todos los lugares donde se usa,
no solo en el nuevo. Di qué reutilizaste, qué creaste y dónde quedó.
