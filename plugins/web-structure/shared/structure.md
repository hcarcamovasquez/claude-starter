# La estructura de un sitio web

Material compartido por las skills de la guía. La estructura decidida de cada
proyecto queda en `.claude/web-structure.json` y explicada en
`docs/design/structure.md`.

Los nombres de carpeta de aquí son los de por defecto. Cada herramienta tiene sus
propias convenciones: cuando la herramienta elegida ya define dónde va algo (las
páginas, los layouts, lo público), manda la herramienta, y aquí se anota la
equivalencia. Consulta su documentación oficial antes de decidir.

## Las capas

Un sitio se ordena en capas, y cada una solo conoce a la de más abajo. Es la idea
de modelo, vista y controlador llevada a un sitio web.

| Capa | Qué es | Comparación | Carpeta por defecto |
|------|--------|-------------|---------------------|
| Páginas | Cada dirección del sitio. Eligen un layout, piden datos y arman secciones. No tienen lógica ni estilos propios | El plano de cada habitación | `src/pages/` |
| Layouts | El marco que se repite: cabecera, pie, columnas, márgenes | La estructura de la casa, igual en todos los pisos | `src/layouts/` |
| Secciones | Piezas de una página con contenido propio: la portada, la lista de productos | Los muebles de una habitación concreta | `src/sections/` o `src/features/` |
| Interfaz | Los componentes base, sin contenido propio: botón, campo, tarjeta, imagen | Las piezas de ferretería: sirven en cualquier mueble | `src/ui/` |
| Lógica | Lo que decide y calcula, sin saber cómo se muestra | El reglamento | `src/lib/` |
| Datos | De dónde vienen y a dónde van los datos | La bodega y sus encargados | `src/data/` |
| Estilos base | Colores, letras y espacios definidos una vez | La paleta de pinturas | `src/styles/` |
| Recursos del código | Letras e imágenes propias que la herramienta procesa | | `src/assets/` |
| Público | Lo que se sirve tal cual, sin procesar | La vitrina | `public/` |

Equivalencia con modelo, vista y controlador: el modelo son los datos y la lógica;
la vista son la interfaz, las secciones y los layouts; el controlador son las
páginas, que conectan a los dos.

### Quién puede usar a quién

- Las **páginas** usan layouts, secciones e interfaz, y piden datos a través de la
  lógica.
- Las **secciones** usan interfaz y lógica.
- La **interfaz** no usa nada de arriba: ni páginas, ni secciones, ni datos. Recibe
  lo que necesita desde fuera.
- La **lógica** no sabe nada de la interfaz.

## Componentes de interfaz

Todo componente reutilizable vive en la carpeta de interfaz, una sola vez.

- **Busca antes de crear.** Antes de escribir un componente, mira si ya existe uno
  que sirva o que se pueda ampliar.
- **Una base y variantes sobre ella.** Hay un botón base. Si hace falta un botón
  especial, se construye a partir del base: se le agrega una variante, o se crea un
  componente nuevo que lo usa por dentro. Nunca se copia. Así un arreglo en el base
  llega a todos.
- **El especial sirve donde servía el base.** Acepta lo mismo que el base y agrega
  lo suyo.
- **Fuera de la carpeta de interfaz no se escriben elementos base a mano.** En una
  página no va un botón escrito desde cero: va el componente.
- **Un componente pide solo lo que usa,** y no conoce la página donde va.
- **Sin estilos sueltos:** usa los colores, letras y espacios por su nombre.

Cuándo algo pasa a ser componente de interfaz: cuando se usa en dos lugares, o
cuando es un elemento base. Lo que se usa una sola vez y tiene contenido propio es
una sección.

## Layouts

- Uno o varios, según cuántos marcos distintos tenga el sitio: por ejemplo, el de
  las páginas públicas, el de la zona con sesión iniciada y el de las páginas de
  un solo propósito, como pagar o entrar.
- La cabecera, el pie, los márgenes y el ancho del contenido se definen en el
  layout, nunca en cada página.
- Una página nueva elige un layout y pone solo su contenido. Si ninguna sirve, se
  decide un layout nuevo; no se arma el marco dentro de la página.
- Las partes que deben verse igual en varias páginas van en el layout o en una
  sección compartida.

## Público y privado

- **Carpeta pública:** solo lo que cualquiera puede ver. Nunca claves, datos de
  personas ni archivos de configuración.
- **Páginas públicas y páginas con sesión,** en grupos separados, cada uno con su
  layout. Así no se filtra por descuido algo de una zona a la otra.
- **Lo que solo corre en el servidor** (claves, acceso a datos) vive separado de
  lo que llega al navegador, con la convención de la herramienta.
- Las claves siguen las reglas de secretos del arnés, si se usa.

## Recursos

| Recurso | Regla |
|---------|-------|
| Letras | Descargadas dentro del proyecto, nunca cargadas desde una dirección externa. Antes de descargar, confirma en su fuente la licencia. Se carga solo lo que se usa |
| Imágenes propias | Dentro del proyecto. Si la herramienta tiene un componente de imagen que las ajusta de tamaño y formato, se usa siempre ese |
| Imágenes de contenido que cambian | Pueden venir de un servicio externo; se guarda la referencia, no la dirección completa |
| Archivos de la raíz pública | `robots.txt`, `sitemap.xml`, `llms.txt`, iconos del sitio y similares viven en el proyecto, escritos o generados por él |

### Dónde se sirve importa

Antes de decidir qué va dentro y qué fuera, se pregunta dónde se va a alojar el
sitio y cómo cobra: algunos servicios cobran por los datos que salen. Con eso:

- **Nombres con huella.** Los recursos que la herramienta procesa salen con un
  código en el nombre que cambia cuando cambia el archivo. Eso permite guardarlos
  en caché por mucho tiempo sin riesgo: un cambio trae un nombre nuevo. Muchas
  herramientas lo hacen solas; hay que confirmarlo.
- **Lo que no lleva huella** (la carpeta pública) se guarda en caché por poco
  tiempo.
- Si el alojamiento cobra caro por los datos que salen, los archivos pesados
  pueden ir a un servicio de entrega aparte. Es una decisión con costo: se compara
  con el procedimiento de comparar opciones del arnés.
