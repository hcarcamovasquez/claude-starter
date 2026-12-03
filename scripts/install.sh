#!/bin/sh
# claude-starter: instalador
# Instala Claude Code si falta y crea ambientes aislados.
#
# Un ambiente es una configuración completa y separada de Claude Code: sus propios
# ajustes, plugins, historial, memoria e inicio de sesión. Sirve para trabajar con
# distintas empresas o proyectos sin que se mezclen, con la misma cuenta o con otra.
# Cada ambiente tiene su propio comando.
#
# Uso:
#   install.sh                  pregunta paso a paso
#   install.sh --new NOMBRE     crea el ambiente NOMBRE, con el comando claude-NOMBRE
#   install.sh --new NOMBRE --command COMANDO
#                               crea el ambiente NOMBRE y lo abre con COMANDO
#   install.sh --list           muestra los ambientes creados
#   install.sh --remove NOMBRE  quita el ambiente NOMBRE
#   install.sh --rename NOMBRE --command COMANDO
#                               cambia el comando con que se abre el ambiente NOMBRE
#   install.sh --install        deja este script en el equipo, como el comando starter-envs
#   install.sh --uninstall      quita el comando starter-envs
#   install.sh --help           muestra esta ayuda
#
# Sin descargar el repositorio:
#   curl -fsSL https://raw.githubusercontent.com/hcarcamovasquez/claude-starter/main/scripts/install.sh | sh
#   curl -fsSL https://raw.githubusercontent.com/hcarcamovasquez/claude-starter/main/scripts/install.sh | sh -s -- --new NOMBRE
#
# Mecanismo oficial: la variable CLAUDE_CONFIG_DIR.
# https://code.claude.com/docs/en/env-vars

set -u

BIN_DIR="${STARTER_BIN_DIR:-$HOME/.local/bin}"
MARK="# claude-starter: ambiente"
INSTALL_URL="https://claude.ai/install.sh"
# Este mismo script: la marca que lo identifica, de dónde se descarga y el comando
# con que queda en el equipo.
SELF_MARK="# claude-starter: instalador"
SELF_URL="${STARTER_SELF_URL:-https://raw.githubusercontent.com/hcarcamovasquez/claude-starter/main/scripts/install.sh}"
SELF_CMD="starter-envs"

say() { printf '%s\n' "$*"; }
# Dice si el script se está ejecutando desde un archivo (y no por una tubería).
from_file() { [ -f "$0" ] && grep -qx "$SELF_MARK" "$0" 2>/dev/null; }
fail() { printf '%s\n' "$*" >&2; exit 1; }

# Lee una respuesta de la persona, también cuando el script llega por una tubería.
ask() {
  printf '%s ' "$1" >&2
  # Si el script se ejecuta desde un archivo, las respuestas llegan por la entrada
  # normal. Si llega por una tubería (curl ... | sh), la entrada es el propio
  # script y las respuestas se leen del teclado.
  if [ -t 0 ] || from_file; then
    IFS= read -r answer || answer=""
  elif [ -r /dev/tty ]; then
    IFS= read -r answer < /dev/tty || answer=""
  else
    answer=""
  fi
  printf '%s' "$answer"
}

yes() {
  case "$(ask "$1 (s/n)")" in
    s | S | si | SI | Si | sí | Sí) return 0 ;;
    *) return 1 ;;
  esac
}

config_dir() { printf '%s/.claude-%s' "$HOME" "$1"; }
command_file() { printf '%s/%s' "$BIN_DIR" "$1"; }

# El nombre del comando: letras, números, guiones y guiones bajos. No puede ser
# "claude", que es el comando de la configuración de siempre, ni "starter-envs",
# que es el de este script.
valid_command() {
  case "$1" in
    '' | -* | claude | Claude | CLAUDE | starter-envs) return 1 ;;
    *[!A-Za-z0-9_-]*) return 1 ;;
  esac
  [ "${#1}" -le 40 ]
}

# Busca el archivo del comando de un ambiente por su nombre.
find_command() {
  for candidate in "$BIN_DIR"/*; do
    [ -f "$candidate" ] || continue
    if grep -qx "$MARK $1" "$candidate" 2>/dev/null; then
      printf '%s' "$candidate"
      return 0
    fi
  done
  return 1
}

valid_name() {
  case "$1" in
    '' | -* | *-) return 1 ;;
    *[!a-z0-9-]*) return 1 ;;
  esac
  [ "${#1}" -le 30 ]
}

is_ours() { [ -f "$1" ] && grep -q "^$MARK" "$1" 2>/dev/null; }

check_claude() {
  if command -v claude >/dev/null 2>&1; then
    say "Claude Code ya está instalado: $(claude --version 2>/dev/null || echo 'versión desconocida')"
    return 0
  fi
  say "Claude Code no está instalado en este equipo."
  if ! yes "¿Instalo Claude Code?"; then
    say "No se instaló nada."
    return 1
  fi
  command -v curl >/dev/null 2>&1 || fail "Falta el programa curl para descargar el instalador oficial."
  say "Descargando el instalador oficial desde $INSTALL_URL"
  curl -fsSL "$INSTALL_URL" | bash || fail "La instalación no terminó bien. Revisa https://code.claude.com/docs/en/setup"
  PATH="$HOME/.local/bin:$PATH"
  command -v claude >/dev/null 2>&1 || fail "La instalación terminó, pero no encuentro el comando claude. Abre una terminal nueva y vuelve a ejecutar este script."
  say "Instalado: $(claude --version 2>/dev/null)"
}

new_env() {
  name="$1"
  cmd="${2:-claude-$1}"
  valid_name "$name" || fail "Nombre no válido: \"$name\". Usa minúsculas, números y guiones, por ejemplo: empresa-a"
  valid_command "$cmd" || fail "Comando no válido: \"$cmd\". Usa letras, números y guiones, sin espacios, y que no sea \"claude\"."
  dir="$(config_dir "$name")"
  file="$(command_file "$cmd")"

  if existing="$(find_command "$name")"; then
    say "El ambiente \"$name\" ya existe. No se cambió nada."
    say "  Comando: ${existing##*/}"
    say "  Configuración: $dir"
    return 0
  fi
  if [ -e "$file" ]; then
    fail "Ya existe un archivo llamado $cmd en $BIN_DIR. Elige otro comando."
  fi
  if command -v "$cmd" >/dev/null 2>&1; then
    fail "Ya existe otro comando llamado $cmd en este equipo. Elige otro."
  fi

  mkdir -p "$BIN_DIR" || fail "No pude crear la carpeta $BIN_DIR"
  if [ -d "$dir" ]; then
    say "La carpeta $dir ya existe: se usa tal como está."
  else
    mkdir -p "$dir" || fail "No pude crear la carpeta $dir"
    chmod 700 "$dir"
  fi

  cat > "$file" <<WRAPPER
#!/bin/sh
$MARK $name
# Abre Claude Code con la configuración separada de este ambiente.
CLAUDE_CONFIG_DIR="\$HOME/.claude-$name" exec claude "\$@"
WRAPPER
  chmod +x "$file"

  say ""
  say "Ambiente \"$name\" creado."
  say "  Comando:        $cmd"
  say "  Configuración:  $dir"
  say ""
  say "Qué queda separado: los ajustes, los plugins, el historial, la memoria y el inicio de sesión."
  say "Qué se comparte: el programa Claude Code y sus actualizaciones."
  say ""
  say "La primera vez, $cmd te pedirá iniciar sesión. Puedes usar la misma"
  say "cuenta de siempre o una distinta: el ambiente queda aislado igual."
  say "Tu configuración de siempre (comando claude) no se tocó."
  path_notice "$file"
}

# El nombre con que la persona ejecutó el script: el comando instalado o el archivo.
self_name() { if from_file && [ "${0##*/}" = "$SELF_CMD" ]; then printf '%s' "$SELF_CMD"; else printf 'install.sh'; fi; }

show_help() {
  me="$(self_name)"
  say "Instala Claude Code si falta y crea ambientes: configuraciones separadas de"
  say "Claude Code, cada una con sus ajustes, plugins, historial e inicio de sesión."
  say ""
  say "Uso:"
  say "  $me                                 pregunta paso a paso"
  say "  $me --new NOMBRE                    crea el ambiente; se abre con claude-NOMBRE"
  say "  $me --new NOMBRE --command COMANDO  crea el ambiente; se abre con COMANDO"
  say "  $me --list                          muestra los ambientes creados"
  say "  $me --rename NOMBRE --command COMANDO  cambia el comando con que se abre un ambiente"
  say "  $me --remove NOMBRE                 quita un ambiente; pregunta antes de borrar"
  say "  $me --install                       deja este script como el comando $SELF_CMD, o lo actualiza"
  say "  $me --uninstall                     quita el comando $SELF_CMD; los ambientes quedan"
  say "  $me --help                          muestra esta ayuda"
  say ""
  say "Ejemplo: $me --new empresa-a --command ea"
  say "Más detalle: https://github.com/hcarcamovasquez/claude-starter/tree/main/scripts"
}

# Avisa si la terminal todavía no va a encontrar un comando recién creado.
path_notice() {
  case ":$PATH:" in
    *":$BIN_DIR:"*) ;;
    *)
      say ""
      say "Aviso: la carpeta $BIN_DIR no está en tu PATH, así que la terminal todavía no"
      say "encuentra el comando. Agrégala a tu PATH o ejecuta: $1"
      ;;
  esac
}

self_installed() { [ -f "$(command_file "$SELF_CMD")" ] && grep -qx "$SELF_MARK" "$(command_file "$SELF_CMD")" 2>/dev/null; }

# Deja este script en el equipo como un comando, para usarlo después sin
# descargarlo de nuevo. Si ya estaba, lo actualiza.
install_self() {
  target="$(command_file "$SELF_CMD")"
  if [ -e "$target" ] && ! self_installed; then
    fail "Ya existe un archivo llamado $SELF_CMD en $BIN_DIR que no creó este script. No se cambió nada."
  fi
  mkdir -p "$BIN_DIR" || fail "No pude crear la carpeta $BIN_DIR"
  tmp="$target.tmp.$$"
  # Desde un archivo descargado se copia ese archivo. Si llegó por una tubería, o
  # si quien se ejecuta es el propio comando instalado, se descarga la última
  # versión: copiarse a sí mismo no actualizaría nada.
  if from_file && ! [ "$0" -ef "$target" ]; then
    cp "$0" "$tmp" || fail "No pude copiar el script a $BIN_DIR"
  else
    command -v curl >/dev/null 2>&1 || fail "Falta el programa curl para descargar el script."
    curl -fsSL "$SELF_URL" -o "$tmp" || { rm -f "$tmp"; fail "No pude descargar el script desde $SELF_URL"; }
  fi
  if ! grep -qx "$SELF_MARK" "$tmp" 2>/dev/null; then
    rm -f "$tmp"
    fail "Lo descargado no es este script. No se cambió nada."
  fi
  chmod +x "$tmp"
  mv -f "$tmp" "$target" || { rm -f "$tmp"; fail "No pude dejar el comando en $BIN_DIR"; }
  say ""
  say "Listo: este script quedó en tu equipo como el comando $SELF_CMD."
  say "  $SELF_CMD                 pregunta paso a paso"
  say "  $SELF_CMD --new NOMBRE    crea un ambiente"
  say "  $SELF_CMD --list          muestra los ambientes"
  say "  $SELF_CMD --remove NOMBRE quita un ambiente"
  say "  $SELF_CMD --install       lo actualiza a la última versión"
  say "  $SELF_CMD --help          muestra todas las opciones"
  path_notice "$target"
}

uninstall_self() {
  target="$(command_file "$SELF_CMD")"
  if ! self_installed; then
    say "El comando $SELF_CMD no está instalado. No se cambió nada."
    return 0
  fi
  rm -f "$target"
  say "Se quitó el comando $SELF_CMD. Los ambientes creados siguen como estaban."
}

# En el modo paso a paso, ofrece dejar el script en el equipo si todavía no está.
offer_self() {
  self_installed && return 0
  say ""
  if yes "¿Dejo este instalador en tu equipo, como el comando $SELF_CMD, para usarlo después?"; then
    install_self
  fi
}

# Cambia el comando con que se abre un ambiente. No toca su configuración.
rename_env() {
  name="$1"
  cmd="$2"
  valid_name "$name" || fail "Nombre no válido: \"$name\"."
  valid_command "$cmd" || fail "Comando no válido: \"$cmd\". Usa letras, números y guiones, sin espacios, y que no sea \"claude\"."
  file="$(find_command "$name")" || fail "No existe un ambiente llamado \"$name\" creado por este script. Los que hay se ven con --list."
  old="${file##*/}"
  if [ "$old" = "$cmd" ]; then
    say "El ambiente \"$name\" ya se abre con $cmd. No se cambió nada."
    return 0
  fi
  target="$(command_file "$cmd")"
  [ -e "$target" ] && fail "Ya existe un archivo llamado $cmd en $BIN_DIR. Elige otro comando."
  command -v "$cmd" >/dev/null 2>&1 && fail "Ya existe otro comando llamado $cmd en este equipo. Elige otro."
  mv "$file" "$target" || fail "No pude cambiar el comando."
  say "Listo: el ambiente \"$name\" ahora se abre con $cmd."
  say "El comando anterior, $old, ya no existe. La configuración del ambiente no se tocó."
  path_notice "$target"
}

list_envs() {
  found=0
  for file in "$BIN_DIR"/*; do
    is_ours "$file" || continue
    name="$(grep "^$MARK " "$file" | head -1)"
    name="${name#"$MARK "}"
    dir="$(config_dir "$name")"
    [ -d "$dir" ] && state="$dir" || state="$dir (la carpeta no existe)"
    [ "$found" -eq 0 ] && say "Ambientes:"
    say "  $name   comando: ${file##*/}   $state"
    found=1
  done
  [ "$found" -eq 0 ] && say "No hay ambientes creados."
  return 0
}

remove_env() {
  name="$1"
  valid_name "$name" || fail "Nombre no válido: \"$name\"."
  dir="$(config_dir "$name")"
  file="$(find_command "$name")" || fail "No existe un ambiente llamado \"$name\" creado por este script."
  cmd="${file##*/}"

  if ! yes "¿Quito el comando $cmd?"; then
    say "No se cambió nada."
    return 0
  fi
  rm -f "$file"
  say "Se quitó el comando $cmd."

  if [ -d "$dir" ]; then
    say ""
    say "La carpeta $dir guarda la sesión, los ajustes, los plugins y el historial de"
    say "este ambiente. Borrarla no se puede deshacer."
    if [ "$(ask "Para borrarla, escribe el nombre del ambiente ($name). Para conservarla, deja vacío:")" = "$name" ]; then
      rm -rf "$dir"
      say "Se borró $dir."
    else
      say "Se conservó $dir."
    fi
  fi
}

interactive() {
  check_claude || exit 0
  say ""
  say "Un ambiente es una configuración completa y separada de Claude Code: sus propios"
  say "ajustes, plugins, historial, memoria e inicio de sesión. Sirve para trabajar con"
  say "distintas empresas o proyectos sin que se mezclen, con la misma cuenta o con otra."
  list_envs
  say ""
  if ! yes "¿Creo un ambiente nuevo?"; then
    say "No se creó ningún ambiente."
    offer_self
    exit 0
  fi
  name="$(ask "Nombre del ambiente, en minúsculas y sin espacios (por ejemplo: empresa-a):")"
  valid_name "$name" || fail "Nombre no válido: \"$name\". Usa minúsculas, números y guiones."
  cmd="$(ask "Comando para abrirlo (deja vacío para usar claude-$name):")"
  new_env "$name" "${cmd:-claude-$name}"
  offer_self
}

case "${1:-}" in
  '') interactive ;;
  --new)
    if [ $# -eq 2 ]; then
      check_claude || exit 0
      new_env "$2"
    elif [ $# -eq 4 ] && [ "$3" = "--command" ]; then
      check_claude || exit 0
      new_env "$2" "$4"
    else
      fail "Uso: $(self_name) --new NOMBRE [--command COMANDO]. Todas las opciones: $(self_name) --help"
    fi
    ;;
  --list) list_envs ;;
  --remove)
    [ $# -eq 2 ] || fail "Uso: $(self_name) --remove NOMBRE. Los nombres se ven con: $(self_name) --list"
    remove_env "$2"
    ;;
  --rename)
    if [ $# -eq 4 ] && [ "$3" = "--command" ]; then
      rename_env "$2" "$4"
    else
      fail "Uso: $(self_name) --rename NOMBRE --command COMANDO. Los nombres se ven con: $(self_name) --list"
    fi
    ;;
  --install) install_self ;;
  --uninstall) uninstall_self ;;
  --help | -h | help) show_help ;;
  *)
    printf '%s\n\n' "No conozco la opción \"$1\"." >&2
    show_help >&2
    exit 1
    ;;
esac
