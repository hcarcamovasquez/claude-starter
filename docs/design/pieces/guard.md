# Pieza: `guard`

Protección que hace cumplir las cinco reglas de "lo que nunca debe pasar".
Decidida el 2026-12-02.

## Qué hace

Antes de cada acción (ejecutar un comando, leer o cambiar un archivo) revisa si
toca alguna de las cinco reglas. Tiene tres respuestas:

- **Dejar pasar.**
- **Pedir confirmación,** explicando el riesgo en simple.
- **Bloquear,** explicando por qué y qué alternativa hay.

## Dos capas de protección

| Capa | Qué cubre | Ventaja |
|------|-----------|---------|
| Reglas de permisos del proyecto | Lo que se describe con un patrón fijo (publicar siempre pregunta; leer el archivo de secretos está negado) | No necesita instalar nada y funciona igual en todos los sistemas |
| El `guard` | Lo que depende de la situación: en qué rama se está, si hay trabajo sin guardar, si un comando borra algo fuera del proyecto | Mira el contexto y explica el riesgo en simple |

Las reglas de permisos las crean las skills en cada proyecto, porque un plugin no
puede traerlas (ver `../platform-notes.md`). El `guard` viene en el plugin.

## Las cinco reglas por defecto

| Regla | Qué hace por defecto |
|-------|----------------------|
| Perder datos o trabajo | Pide confirmación antes de borrar, descartar cambios o reescribir el historial |
| Publicar o tocar producción | Pide confirmación siempre |
| Exponer secretos | Bloquea leer los archivos de secretos y avisa si un secreto está por quedar en el control de versiones |
| Gastar dinero | Pide confirmación en los comandos que crean o amplían servicios pagados; la lista se arma cuando se elige cada servicio |
| Romper sin vuelta atrás | Antes de un cambio grande, si hay trabajo sin guardar, ofrece hacer un punto de guardado |

## Configuración

- **Viene activo de entrada,** sin configurar nada.
- **Cada proyecto tiene su archivo de configuración.** Ahí se sube o baja cada
  regla (bloquear, preguntar, dejar pasar) y se agregan reglas propias.
- **El `guard` protege su propia configuración.** Cambiarla siempre pide
  confirmación, con riesgos y beneficios. Todo se puede cambiar, pero nunca en
  silencio.
- **La autonomía no lo apaga.** Aunque la persona haya elegido avanzar sin
  preguntar, el `guard` se detiene igual en estas cinco reglas.

## En qué se escribe

Un solo programa en Node.js: un código y un juego de pruebas para Windows, macOS y
Linux. Se descartó mantener dos versiones (bash y PowerShell) por el riesgo de que
se comporten distinto.

- `setup` comprueba si Node.js está instalado. Si falta, lo explica y ofrece
  instalarlo.
- Mientras falte, la capa de reglas de permisos sigue protegiendo.

## Límites conocidos

- Ninguna protección es total. Un programa puede hacer por dentro algo que el
  `guard` no ve en el comando.
- En Windows nativo no hay aislamiento del sistema, así que la protección de
  secretos es menor. Se avisa con honestidad.

## Primera versión construida

Construida y probada el 2026-12-02 (`plugins/starter/scripts/`, pruebas en
`tests/guard.test.mjs`).

- La configuración del proyecto vive en `.claude/starter-guard.json`. Permite
  cambiar el nivel de cada regla (`allow`, `ask`, `deny`) y agregar patrones
  propios de comandos y de archivos de secretos.
- Si no hay nada que objetar, el `guard` no responde nada y Claude Code sigue con
  sus permisos normales. Nunca aprueba una acción por su cuenta.
- Si la configuración está rota, usa las protecciones por defecto. Si el propio
  `guard` falla, pide confirmación en vez de dejar pasar.
- Borrar todo el equipo o la carpeta personal se bloquea siempre, aunque la regla
  esté apagada.
- Probado dentro de Claude Code en un proyecto vacío: un comando normal pasa, y
  leer un archivo de secretos se bloquea tanto desde la terminal como desde la
  herramienta de lectura.

## Segunda versión

Construida el 2026-12-02, al decidir que toda regla tiene un mecanismo.

- **Archivos del arnés** (regla `harness-files`): cambiar `CLAUDE.md`, `AGENTS.md`,
  `.claude/settings.json`, `.claude/rules/` o `docs/rules.md` pide confirmación, si
  el archivo ya existe. Crear uno nuevo no la pide. El proyecto puede proteger más
  archivos con `protectedFiles`.
- **Comprobaciones** (regla `checks`): el proyecto registra sus comprobaciones en
  `checks`, cada una con un nombre y un comando. `scripts/run-checks.mjs` las corre
  todas y guarda el resultado. Antes de un punto de guardado, el `guard` pide
  confirmación si alguna falló, si no se han corrido o si hubo cambios después.
- **Inicio de sesión** (`scripts/session-start.mjs`): en un proyecto con arnés, le
  recuerda al asistente el flujo de trabajo y el comando de las comprobaciones.
  Vive en el plugin; no depende de ningún archivo del proyecto.
- También detecta escrituras con redirección (`>` y `>>`) y programas que editan en
  el lugar.
- Probado dentro de Claude Code: en un proyecto con arnés y sin reglas en
  `CLAUDE.md`, un pedido normal cargó la skill `work` sin invocarla.

### Lo que esta versión todavía no hace

- **Gastar dinero:** no trae patrones por defecto, porque no hay una forma genérica
  de reconocer un comando que cuesta dinero. La regla funciona con los patrones que
  se agreguen en la configuración al elegir cada servicio.
- **Romper sin vuelta atrás:** cubre los comandos que descartan trabajo, pero no
  ofrece un punto de guardado antes de un cambio grande. El `guard` no sabe qué tan
  grande es un cambio; eso lo sabe la skill `work`, y ahí se resolverá.
- **Mensajes solo en español.** No siguen el idioma elegido en `setup`.
- **El script de secretos** que mencionan los mensajes aún no existe (skill
  `secrets`).
- **Pedir confirmación** se probó en las pruebas automáticas, pero no en una
  conversación real con la persona delante.

## Comprobado en uso real

2026-12-02:

- El pedido de confirmación aparece en pantalla como un cuadro de permiso (visto al
  crear el archivo de protecciones del nivel Local).
- El modo automático de Claude Code no se salta las protecciones: con ese modo
  activo, una acción que el `guard` manda a confirmar no se ejecuta sola.

## Por verificar

- El comportamiento en Windows.
