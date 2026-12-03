# work-sounds

Un mod para Claude Code que toca un sonido corto en dos momentos:

- **Al terminar un trabajo largo,** de 30 segundos o más, para no tener que mirar
  la pantalla mientras tanto.
- **Cuando queda esperando a la persona:** un pedido de permiso o una pregunta.

## Cómo se comporta

- No suena con los trabajos cortos, con los que la persona canceló ni con los de
  los subagentes.
- El sonido de espera no se repite antes de 5 segundos.
- Si el sonido no se puede tocar, el trabajo sigue igual.
- **Solo suena en macOS** cuando Claude Code corre en la terminal: en una terminal
  de Linux o Windows, Claude Code no tiene con qué tocar un sonido.

## Los sonidos

Son dos sonidos de campana suave generados para este mod, en `sounds/`:
`done.wav` (tres campanas que suben) y `waiting.wav` (dos campanas que bajan, como
un timbre). Se pueden reemplazar por
otros archivos con el mismo nombre.

Los tiempos se cambian al comienzo de `hooks/register.ts`.

## Instalar

```
/plugin install work-sounds --marketplace hcarcamovasquez/claude-starter
```

## Comprobar

```
claude plugin validate plugins/work-sounds
claude plugin test plugins/work-sounds
```

## Estado

Probado en la terminal de macOS. En otros sistemas y en las demás aplicaciones de
Claude Code está sin probar.
