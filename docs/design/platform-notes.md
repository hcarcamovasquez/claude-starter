# Notas de la plataforma

Hechos de la documentación oficial de Claude Code que condicionan el diseño.
Consultados el 2026-12-01. Antes de construir cada pieza se vuelve a leer su página,
porque la plataforma cambia.

## Qué puede traer un plugin

Fuente: https://code.claude.com/docs/en/plugins/components y
https://code.claude.com/docs/en/plugins/manifest-reference

- Skills (`skills/<name>/SKILL.md`), subagentes (`agents/*.md`), hooks
  (`hooks/hooks.json`), servidores MCP (`.mcp.json`), ejecutables (`bin/`), entre
  otros.
- El manifiesto `.claude-plugin/plugin.json` solo exige `name`.
- Opciones que la persona rellena al activar el plugin (`userConfig`).
- Una carpeta de datos propia que sobrevive a las actualizaciones
  (`${CLAUDE_PLUGIN_DATA}`). La carpeta del plugin (`${CLAUDE_PLUGIN_ROOT}`) cambia
  al actualizar: ahí no se guarda estado.

## Qué no puede traer un plugin

- Instrucciones siempre cargadas: un `CLAUDE.md` dentro del plugin no se lee.
- No se encontró forma de que un plugin aporte reglas (`.claude/rules`) ni reglas
  de permisos.

Consecuencia: las instrucciones, las reglas y los permisos se crean en el proyecto
o en la base personal, mediante las skills del plugin. El plugin aporta los
procedimientos y las protecciones; el proyecto guarda sus propias decisiones.

## Hooks (protecciones automáticas)

Fuente: https://code.claude.com/docs/en/hooks

- Un hook `PreToolUse` puede bloquear una acción, permitirla o pedir confirmación
  a la persona (`permissionDecision`: `deny`, `allow`, `ask`).
- Un hook `SessionStart` puede agregar contexto al inicio de la conversación
  (hasta 10.000 caracteres).
- Si varios hooks opinan, gana el más estricto.
- Multiplataforma: un hook puede indicar `shell` (`bash` o `powershell`), o
  ejecutarse sin shell con `args`.

## Secretos: qué protege cada capa

Fuente: https://code.claude.com/docs/en/permissions y
https://code.claude.com/docs/en/sandboxing

- Una regla de permisos que niega leer un archivo bloquea las herramientas de
  lectura y los comandos de terminal más comunes, pero no es una barrera total: un
  programa que abra el archivo por su cuenta la esquiva.
- El aislamiento del sistema (sandbox) sí lo impide para los comandos de terminal,
  pero no existe en Windows nativo.

Consecuencia: los secretos se protegen con tres capas a la vez (regla de permisos,
protección del arnés y aislamiento donde exista), y se avisa con honestidad que en
Windows nativo la protección es menor.

## Skills

Fuente: https://code.claude.com/docs/en/skills

- Pueden ejecutarse en un subagente y fijar modelo y esfuerzo.
- Pueden traer archivos de apoyo y leerlos con `${CLAUDE_SKILL_DIR}`.
- Se recomienda que `SKILL.md` tenga menos de 500 líneas.

## Dependencias

Fuente: https://code.claude.com/docs/en/plugins/dependencies

- Un plugin puede depender de otros plugins, pero no se encontró cómo marcar una
  dependencia como opcional, ni cómo depender de un servidor MCP suelto.

Consecuencia: la herramienta de navegador no viene incluida; la skill
correspondiente la prepara cuando hace falta.

## Instalación y prueba

Fuente: https://code.claude.com/docs/en/plugin-marketplaces

- Probar sin instalar: `claude --plugin-dir ./ruta`.
- Validar: `claude plugin validate ./ruta`.
- Instalar: `claude plugin marketplace add <ruta o repo>` y
  `claude plugin install <plugin>@<marketplace>`.

## Por verificar al construir

- La página de hooks no se leyó completa: confirmar nombres exactos de eventos.
- La referencia completa de claves de aislamiento.
- Si un plugin puede traer un `settings.json` propio y qué claves se respetan.
