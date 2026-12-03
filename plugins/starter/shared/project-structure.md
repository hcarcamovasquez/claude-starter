# Estructura del proyecto

Cómo se organizan las carpetas. Vale para cualquier tecnología. Si el proyecto usa
una herramienta que tiene su propia convención, esa convención se consulta en su
documentación oficial y manda en los detalles; estas reglas dicen cómo pensar.

## Las reglas

1. **La estructura se decide y se aprueba antes de crear la primera carpeta.** Se
   le muestra a la persona como un árbol corto, con una línea por carpeta que diga
   para qué es.
2. **Se piensa en lo que vendrá, no solo en lo de hoy.** Mira los requerimientos:
   si dicen que habrá más de una pieza (una aplicación y un servicio, un sitio y un
   panel, varias bases de datos), la estructura les deja lugar desde el primer día,
   aunque hoy exista una sola. Mover todo después cuesta mucho más.
3. **La raíz es solo para lo que es de todo el proyecto:** la configuración
   general, los documentos y las carpetas que contienen a las demás. El código de
   una pieza nunca queda suelto en la raíz.
4. **Cada carpeta dice a qué pertenece.** Una carpeta con nombre genérico, como la
   de migraciones, la de pruebas, la de programas auxiliares o la de utilidades,
   vive dentro de su dueño o lleva el nombre de su dueño. Al leer la ruta completa
   se tiene que entender de qué pieza es y para qué sirve, sin abrirla.
5. **Cada cosa tiene un solo lugar.** Lo que usan varias piezas vive en un lugar
   propio para lo compartido, no copiado en cada una ni dentro de una de ellas.
6. **Las herramientas se usan como la herramienta manda.** Si se elige una que
   organiza varios paquetes o aplicaciones, se sigue su forma oficial completa. Y
   un proyecto usa una sola herramienta para cada tarea: no se mezclan dos que
   hacen lo mismo.
7. **Cambiar la estructura es una decisión.** Se propone, se aprueba y se anota,
   con su porqué, igual que cualquier otra.

## Antes de mostrar la estructura, revisa

- ¿Qué piezas habrá según los requerimientos, hoy y después? ¿Cada una tiene su
  lugar?
- ¿Queda algo en la raíz que pertenece a una sola pieza?
- ¿Hay alguna carpeta que, leída sola, no dice de quién es?
- ¿Dónde irá lo compartido cuando aparezca?
- ¿La forma calza con la convención oficial de las herramientas elegidas?

## Cómo se hace cumplir

La estructura aprobada se anota en `.claude/starter-guard.json`, en `rootEntries`:
la lista de lo que puede haber en la raíz del proyecto.

```json
{ "rootEntries": ["apps", "packages", "docs", ".claude", "README.md", "CLAUDE.md", ".gitignore"] }
```

Una comprobación falla si aparece en la raíz algo que no está en esa lista:

```
node "{{starter}}/scripts/structure-check.mjs"
```

Para agregar algo a la raíz hay que cambiar la lista, y ese cambio le pide
confirmación a la persona. Lo que el control de versiones ignora no cuenta. Si la
lista está vacía, la comprobación no revisa nada.

La comprobación mira solo la raíz. Las reglas 2, 4 y 5 se revisan al aprobar la
estructura y en la segunda mirada de cada cambio.
