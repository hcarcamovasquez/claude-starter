# Cómo contribuir

Gracias por querer ayudar. Se puede contribuir sin saber programar: avisar de algo
que falla, contar qué fue confuso o proponer una idea ya es una contribución.

Al participar aceptas el [código de conducta](CODE_OF_CONDUCT.md).

## Avisar de un error o proponer una idea

Abre una [incidencia](https://github.com/hcarcamovasquez/claude-starter/issues/new/choose)
y elige la plantilla que corresponda. Antes, busca si ya existe una parecida.

| Plantilla | Cuándo |
|-----------|--------|
| Algo no funciona | Un error, o una protección que frena o deja pasar lo que no debía |
| Idea o mejora | Una mejora al arnés, a una guía que ya existe o a un complemento |
| Proponer una guía nueva | Una guía que todavía no existe |

Lo que más ayuda en un aviso de error:

- Qué pediste, con tus palabras.
- Qué esperabas y qué pasó.
- El texto de la ventana o del mensaje, copiado tal cual.
- Tu sistema (macOS, Windows, Linux) y la versión de Claude Code.

No pegues contraseñas, claves ni datos privados. Si el problema es de seguridad,
sigue [SECURITY.md](SECURITY.md) en vez de abrir una incidencia.

## Proponer un cambio

1. Para algo más que una corrección chica, abre primero una incidencia y conversemos
   la idea. Así no trabajas en algo que no va a entrar.
2. Haz una copia del repositorio (fork) y crea una rama para tu cambio.
3. Haz el cambio y corre las pruebas:

   ```
   node --test tests/*.test.mjs
   claude plugin validate .
   ```

4. Abre la propuesta de cambio (pull request) y completa su plantilla.

Para probar los plugins desde tu copia:

```
claude --plugin-dir ruta/a/claude-starter/plugins/starter
```

## Reglas del proyecto

Un cambio entra si las respeta:

- **Textos en español y sin emojis.** Lenguaje simple, poca jerga. Los nombres de
  archivos y carpetas van en inglés.
- **`starter` no depende de ninguna tecnología.** Lo propio de una tecnología o
  herramienta va en una guía aparte.
- **Toda regla tiene un mecanismo que la hace cumplir.** En orden de preferencia:
  un permiso, una protección, una comprobación y, solo al final, un texto. Una
  regla nueva no se escribe como texto suelto.
- **Lo que se afirma sobre una herramienta se respalda** con su documentación
  oficial, consultada al escribirlo. Si no se encontró, se dice.
- **Nada de datos reales** de personas, empresas o proyectos: ni nombres, ni
  dominios, ni rutas de un equipo.
- **Nunca secretos:** ni contraseñas, ni claves, ni tokens, ni en ejemplos.
- **Todo cambio de comportamiento trae su prueba** en `tests/`.
- **Una guía nueva** dice cuándo aplica (`guide.json`), trae su comprobación y deja
  cada regla apagable por proyecto. Tenerla instalada no debe hacer que se
  recomiende.

## Licencia

Al contribuir aceptas que tu aporte se publique bajo la licencia [MIT](LICENSE)
del proyecto.
