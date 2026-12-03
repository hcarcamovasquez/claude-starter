# harness-commands

Un mod para Claude Code con tres comandos cortos que muestran al instante el
estado del arnés en el proyecto. Responde el propio mod: no gastan una respuesta
del asistente ni contexto de la conversación.

| Comando | Qué muestra |
|---------|-------------|
| `/inc` | Las incidencias abiertas, desde `docs/issues/README.md` |
| `/prot` | Las protecciones del arnés y el nivel de cada una |
| `/comp` | Las comprobaciones registradas y el resultado de la última vez |

## Cómo se comporta

- Solo lee archivos del proyecto y los muestra. No cambia nada.
- Si el proyecto no tiene la pieza correspondiente, lo dice.
- `/prot` marca las protecciones que están cambiadas en el nivel Local.
- `/comp` necesita Node.js para ubicar el último resultado, que el arnés guarda
  fuera del proyecto. Sin Node.js muestra la lista y dice que no se han corrido.

Está pensado para proyectos que usan el plugin `starter` de este repositorio.

## Instalar

```
/plugin install harness-commands --marketplace hcarcamovasquez/claude-starter
```

## Comprobar

```
claude plugin validate plugins/harness-commands
claude plugin test plugins/harness-commands
```
