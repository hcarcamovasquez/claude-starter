# working-words

Un mod para Claude Code que cambia las palabras que aparecen mientras trabaja por
expresiones chilenas.

- **Mientras trabaja:** en vez de la palabra en inglés, muestra una expresión como
  "Craneando", "Haciendo la pega" o "Friendo las sopaipillas".
- **Al terminar:** en vez de la línea en inglés con la duración, muestra una como
  "Listo el pollo en 1 min 4 s".

Trae 63 expresiones para mientras trabaja y 25 para cuando termina.

## Color

- **La línea de cierre** muestra la expresión en negrita y en rojo o en azul, los
  colores de la bandera. El blanco queda fuera porque se confunde con el texto
  normal.
- **La palabra de trabajo** conserva el color y la animación de Claude Code. Un mod
  no puede cambiarle solo el color: tendría que redibujar toda la línea, y con eso
  se perderían el tiempo transcurrido y los tokens que Claude Code muestra ahí.

## Cómo se comporta

- La expresión cambia cuando Claude Code cambia la suya, y no en cada redibujo.
- El tiempo transcurrido, los tokens y el resto de la línea de trabajo los sigue
  mostrando Claude Code sin cambios.
- Mientras espera a otros agentes, y en la vista detallada, se deja la línea
  original de cierre, que trae información que esta no muestra.
- Solo cambia textos en pantalla: no lee archivos, no ejecuta nada y no envía nada
  fuera del equipo.

## Cambiar las expresiones

Las listas están al comienzo de `hooks/register.tsx`: `WORKING` (mientras
trabaja), `DONE` (al terminar) y `COLORS` (los colores de la línea de cierre). Se
agregan, quitan o cambian ahí.

## Instalar

```
/plugin install working-words --marketplace hcarcamovasquez/claude-starter
```

Para probarlo sin instalar:

```
claude --plugin-dir plugins/working-words
```

## Comprobar

```
claude plugin validate plugins/working-words
claude plugin test plugins/working-words
```
