# Notas de la plataforma

Hechos de la documentación oficial de Claude Code que condicionan el diseño.
Consultados el 2026-12-01. Antes de construir cada pieza se vuelve a leer su página,
porque la plataforma cambia.

## Qué puede traer un plugin

Fuente: https://code.claude.com/docs/en/plugins/components y
https://code.claude.com/docs/en/plugins/manifest-reference

- Skills (`skills/<name>/SKILL.md`), subagentes (`agents/*.md`, el arnés no los usa), hooks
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

### Detalle del aislamiento

Consultado el 2026-12-02 en https://code.claude.com/docs/en/sandboxing

- Viene desactivado. Se activa con `sandbox.enabled` o con `/sandbox`.
- Funciona en macOS sin instalar nada; en Linux y WSL2 necesita dos programas
  adicionales; no funciona en Windows nativo ni en WSL1.
- `sandbox.filesystem.denyRead` niega leer rutas a los comandos de terminal **y a
  todos los programas que esos comandos lancen**. Un programa propio que necesite
  cargar el archivo de secretos también queda bloqueado, salvo que se lo excluya
  del aislamiento (`sandbox.excludedCommands`), y entonces corre con acceso completo.
- La herramienta de lectura de archivos no obedece al aislamiento: obedece a las
  reglas de permisos.
- La terminal del asistente hereda las variables de entorno de la persona,
  incluidos los secretos que tenga ahí. `sandbox.credentials` permite quitar
  variables o archivos concretos.
- No existe una función oficial que oculte secretos en la salida de un comando.

Consecuencia: negar la lectura del archivo de secretos con el aislamiento choca con
cualquier programa que deba cargarlo. La protección de secretos del arnés se apoya
en permisos, en el `guard` y en un programa propio que carga los secretos y los
oculta en la salida. El aislamiento queda como opción avanzada.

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

## Ajustes que Claude Code ya trae

Consultado el 2026-12-02. Fuentes: https://code.claude.com/docs/en/permission-modes,
https://code.claude.com/docs/en/output-styles,
https://code.claude.com/docs/en/settings y https://code.claude.com/docs/en/memory

- **Autonomía:** `permissions.defaultMode`. Modos: `default` (pregunta casi todo),
  `acceptEdits` (edita archivos sin preguntar), `plan` (propone un plan sin
  editar), `auto` (un revisor automático decide en vez de la persona), `dontAsk`
  (niega lo que requeriría preguntar) y `bypassPermissions` (todo sin preguntar;
  solo para entornos aislados). `auto` y `bypassPermissions` no funcionan si se
  ponen en los ajustes del proyecto: solo a nivel personal.
- **Idioma:** clave `language`, texto libre, en cualquier nivel.
- **Cuánto explicar:** clave `outputStyle`. Estilos integrados: Default,
  Proactive, Concise, Explanatory y Learning. Un plugin puede traer estilos propios.
- **Reglas personales:** los archivos en `~/.claude/rules/` se cargan en todos los
  proyectos. No tienen prioridad sobre las del proyecto ni al revés: si se
  contradicen, Claude puede seguir cualquiera.
- **Tamaño:** se recomienda que las instrucciones siempre cargadas no pasen de
  200 líneas.
- **Escribir fuera del proyecto** (por ejemplo, en `~/.claude/`) pide aprobación a
  la persona.
- **Preguntas en una skill:** si la skill corre en un subagente no ve la
  conversación; un cuestionario debe ir en la conversación principal.

## Por verificar al construir

- Si una skill puede usar la herramienta de preguntas de opción múltiple.
- La lista completa de rutas protegidas.

- La página de hooks no se leyó completa: confirmar nombres exactos de eventos.
- La referencia completa de claves de aislamiento.
- Si un plugin puede traer un `settings.json` propio y qué claves se respetan.

## Manejar un navegador

Consultado el 2026-12-02 en https://code.claude.com/docs/en/chrome ,
https://code.claude.com/docs/en/desktop , https://code.claude.com/docs/en/mcp ,
https://code.claude.com/docs/en/permissions , https://code.claude.com/docs/en/hooks
y https://code.claude.com/docs/en/security

- **Extensión oficial para navegadores basados en Chromium.** Se activa con
  `claude --chrome` o `/chrome`. Usa las sesiones ya iniciadas de la persona. Ante
  una página de inicio de sesión o una verificación, se detiene y pide a la persona
  que lo haga. Pide permiso por sitio. Requiere un plan directo de Anthropic e
  iniciar sesión; no funciona con clave de API ni en WSL.
- **Navegador integrado de la app de escritorio.** Perfil limpio, sin las sesiones
  de la persona. Para sitios que requieren su identidad, la documentación remite a
  la extensión.
- **Servidores de herramientas externos (MCP).** Se agregan en tres alcances:
  local, proyecto (`.mcp.json`) y usuario. Un plugin puede traer uno. La
  documentación no recomienda ninguno de navegador en particular.
- **Permisos:** las herramientas de un servidor se nombran `mcp__servidor__herramienta`
  y aceptan reglas de permitir, preguntar y negar.
- **Hooks:** un hook previo puede interceptar herramientas de un servidor con un
  patrón como `mcp__servidor__.*`. Probado el 2026-12-02 con la conexión oficial al
  navegador, sin persona delante: responder "negar" bloquea la herramienta;
  responder "preguntar" no la frenó.
- **Instrucciones maliciosas en páginas:** la documentación advierte que ningún
  sistema es inmune y recomienda revisar lo que se aprueba y no entregar contenido
  no confiable directamente.

## Instalar Claude Code y separar su configuración

Consultado el 2026-12-02 en https://code.claude.com/docs/en/setup ,
https://code.claude.com/docs/en/env-vars y
https://code.claude.com/docs/en/authentication

- **Instalación recomendada:** el instalador nativo. En macOS, Linux y WSL:
  `curl -fsSL https://claude.ai/install.sh | bash`. En Windows con PowerShell:
  `irm https://claude.ai/install.ps1 | iex`. Existen además otras vías por gestores
  de paquetes.
- **Comprobar:** `claude --version` y `claude doctor`. El programa queda en
  `~/.local/bin/claude`.
- **Configuración separada:** la variable `CLAUDE_CONFIG_DIR` cambia la carpeta de
  configuración (por defecto `~/.claude`). Ahí quedan los ajustes, el historial,
  los plugins y el archivo global. La documentación la presenta como la forma de
  usar varias cuentas a la vez, con un alias. No vale en los ajustes de proyecto ni
  locales.
- **Cada carpeta de configuración pide iniciar sesión de nuevo.**
- **El programa es uno solo:** una configuración separada no instala otra copia, y
  una actualización vale para todas.
- No hay perfiles con nombre: esa variable es el mecanismo oficial.
