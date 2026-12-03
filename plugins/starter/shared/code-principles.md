# Principios para escribir código

Valen para todo el código que se escriba con el arnés, en cualquier lenguaje. Son
los cinco principios conocidos como SOLID, más tres reglas de trabajo que los
hacen posibles.

Sirven para una cosa: que el próximo cambio sea fácil y no rompa lo que ya
funciona. Si una regla de aquí hace el código más enredado en un caso concreto,
gana la claridad, y se dice por qué.

## Antes de escribir

1. **Primero la estructura, después el código.** Antes del primer archivo se
   decide con qué tecnologías se trabaja, cómo se organizan las carpetas y dónde
   va cada cosa. Sin eso, el código crece desordenado y después cuesta el doble.
   Las reglas para organizar las carpetas están en `project-structure.md`.
2. **Busca antes de crear.** Antes de escribir una función, una pieza o un estilo,
   mira si ya existe uno que sirva o que se pueda ampliar. Lo repetido se
   desactualiza por partes.
3. **Sigue lo que ya hay.** En un proyecto existente, la estructura y el estilo
   del proyecto mandan sobre las preferencias propias.

## Los cinco principios

| Principio | En simple | Una comparación | Señal de que se rompió |
|-----------|-----------|-----------------|------------------------|
| Una sola responsabilidad (S) | Cada pieza hace una cosa y tiene un solo motivo para cambiar | En una cocina, quien hace el pan no lleva la caja | Un archivo que hay que tocar por motivos que no tienen que ver entre sí; un nombre con "y" |
| Abierto a ampliar, cerrado a modificar (O) | Lo nuevo se agrega construyendo sobre lo que existe, sin reescribirlo | Un enchufe: se conecta un aparato nuevo sin abrir la pared | Para agregar un caso hay que editar una lista de condiciones en una pieza que ya funcionaba |
| Sustitución (L) | Una pieza especializada sirve en todo lugar donde servía la general | Cualquier ampolleta con la misma rosca funciona en la misma lámpara | La versión especial deja de aceptar algo que la base aceptaba, o se comporta distinto sin avisar |
| Interfaces pequeñas (I) | Una pieza pide solo lo que usa | Un control remoto con los botones que se necesitan, no con cien | Hay que pasarle a una pieza datos que no usa, solo para que funcione |
| Depender de acuerdos, no de detalles (D) | La lógica importante no conoce los detalles de dónde se guardan o de dónde vienen los datos | Un cargador con conector estándar sirve en cualquier enchufe del mismo tipo | Cambiar de proveedor, de base de datos o de pantalla obliga a tocar las reglas del negocio |

## Cómo se ven en la práctica

- **Una pieza base y piezas especiales sobre ella.** Si hace falta una variante,
  se construye a partir de la base (ampliándola o componiéndola), no copiándola.
  Así un arreglo en la base llega a todas.
- **Capas separadas.** Lo que se muestra, lo que decide y lo que guarda o trae
  datos viven en lugares distintos, y cada capa solo conoce a la de al lado.
- **Nombres que dicen qué hace la pieza.** Si no se puede nombrar en pocas
  palabras, probablemente hace más de una cosa.
- **Piezas chicas.** Una función o un archivo que no cabe en la cabeza se divide.

## Lo que estos principios no piden

- No piden crear capas, archivos ni abstracciones para un futuro que no se conoce.
  Tres líneas claras valen más que una estructura que nadie necesita todavía.
- No piden reescribir lo que funciona. En un cambio se ordena lo que se toca; lo
  demás se anota como incidencia.

## Cómo se hace cumplir

Un programa no puede comprobar estos principios en general. Se revisan así:

- En el **plan**: dice dónde va cada cosa nueva y qué pieza existente se reutiliza.
- En la **segunda mirada**: el subagente `reviewer` los revisa con la lista de
  señales de arriba y marca lo que se rompió.
- Lo que sí se puede comprobar con un programa en un proyecto concreto (por
  ejemplo, que una capa no importe a otra) se registra como comprobación con la
  skill `rules`.
