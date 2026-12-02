# Script de instalación y ambientes

Decidido y construido el 2026-12-02. Archivos: `scripts/install.sh` (macOS, Linux y
WSL), `scripts/install.ps1` (Windows, PowerShell) y `scripts/install.cmd` (Windows,
consola CMD o doble clic).

## Qué hace

1. Revisa si Claude Code ya está instalado y muestra la versión.
2. Si no está, pregunta antes de instalarlo con el instalador oficial.
3. Ofrece crear un **ambiente**: una configuración completa y separada de Claude
   Code, con su propio comando.

## Qué es un ambiente

Sirve para trabajar con distintas empresas o proyectos sin que se mezcle nada del
nivel global de Claude Code. Puede usar la misma cuenta o una distinta.

- **Queda separado:** ajustes, permisos, plugins, historial, memoria e inicio de
  sesión.
- **Se comparte:** el programa Claude Code y sus actualizaciones.

Cada ambiente tiene un nombre, por ejemplo `empresa-a`, y un comando para abrirlo
que la persona elige. Si no elige ninguno, el comando es `claude-empresa-a`. El
script crea la carpeta `~/.claude-empresa-a` y ese comando. El comando no puede
llamarse `claude` ni pisar uno que ya exista. El mecanismo es el oficial:
la variable `CLAUDE_CONFIG_DIR`. Ver `platform-notes.md`.

## Decisiones

- El comando es un archivo pequeño en `~/.local/bin`, la carpeta donde vive
  `claude`. No se modifican los archivos de inicio de la terminal.
- La configuración existente nunca se toca. Si el comando o la carpeta ya existen,
  no se pisan.
- Quitar un ambiente pide confirmación, y la carpeta con su historial solo se borra
  si la persona escribe el nombre del ambiente.
- El script vive en la raíz del repo y no en el plugin, porque se usa antes de
  tener Claude Code.

- `install.cmd` no repite la lógica: abre `install.ps1` con PowerShell, que viene
  con Windows. Así hay un solo código que mantener para Windows, y además evita el
  bloqueo que Windows pone por defecto a los scripts de PowerShell.

## Probado

- Pruebas automáticas en un equipo simulado: crear, usar, listar, rechazar nombres
  no válidos, no pisar comandos ajenos, quitar con y sin borrar la carpeta, y no
  instalar sin un sí.
- Con el Claude Code real: un ambiente nuevo parte sin los plugins de la
  configuración de siempre.

- Uso real por la persona dueña del proyecto en macOS, el 2026-12-02: crear y
  quitar ambientes funcionó.

## Sin probar

- `install.ps1` e `install.cmd`: no se ejecutaron nunca.
- La instalación real de Claude Code en un equipo que no lo tiene.
- Iniciar sesión dentro de un ambiente.
