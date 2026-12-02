# usage-band

Un mod para Claude Code que muestra, siempre a la vista sobre el cuadro donde se
escribe, una línea con:

- el modelo activo;
- cuánto queda del contexto de la conversación, en porcentaje y en tokens;
- cuánto queda de cada ventana de cuota del plan y cuándo se renueva;
- el plan, solo cuando Claude Code lo entrega.

```
Modelo: Fable 5.2  |  Contexto: queda 63% (630 mil de 1 M)  |  Cuota 5 h: queda 76.5%, se renueva 15:40
```

## Cómo se comporta

- **Cuando queda poco:** si a una parte le queda menos de 20 %, se destaca con
  color. Si le queda menos de 10 %, además aparece un aviso breve, una sola vez
  cada vez que baja de ese punto.
- Se actualiza sola cada vez que cambian las cifras.
- La cuota aparece después de la primera respuesta de la sesión, que es cuando
  Claude Code la conoce.
- Lo que Claude Code no entrega se omite; no se inventa ni se muestra en cero.
- El nombre del plan solo está disponible para un mod en cuentas administradas
  por una organización. En las demás, la línea no lo muestra.

## Instalar

Desde el catálogo de este repositorio:

```
/plugin install usage-band --marketplace hcarcamovasquez/claude-starter
```

Para probarlo sin instalar:

```
claude --plugin-dir plugins/usage-band
```

## Comprobar

```
claude plugin validate plugins/usage-band
claude plugin test plugins/usage-band
```

No lee archivos, no ejecuta programas y no envía nada fuera del equipo: solo usa
las cifras que Claude Code ya muestra en su propia línea de estado.
