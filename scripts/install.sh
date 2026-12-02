#!/bin/sh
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
#
# Mecanismo oficial: la variable CLAUDE_CONFIG_DIR.
# https://code.claude.com/docs/en/env-vars

set -u

BIN_DIR="${STARTER_BIN_DIR:-$HOME/.local/bin}"
MARK="# claude-starter: ambiente"
INSTALL_URL="https://claude.ai/install.sh"

say() { printf '%s\n' "$*"; }
fail() { printf '%s\n' "$*" >&2; exit 1; }

# Lee una respuesta de la persona, también cuando el script llega por una tubería.
ask() {
  printf '%s ' "$1" >&2
  # Si el script se ejecuta desde un archivo, las respuestas llegan por la entrada
  # normal. Si llega por una tubería (curl ... | sh), la entrada es el propio
  # script y las respuestas se leen del teclado.
  if [ -t 0 ] || [ -f "$0" ]; then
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
# "claude", que es el comando de la configuración de siempre.
valid_command() {
  case "$1" in
    '' | -* | claude | Claude | CLAUDE) return 1 ;;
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
  case ":$PATH:" in
    *":$BIN_DIR:"*) ;;
    *)
      say ""
      say "Aviso: la carpeta $BIN_DIR no está en tu PATH, así que la terminal todavía no"
      say "encuentra el comando. Agrégala a tu PATH o ejecuta: $file"
      ;;
  esac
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
    exit 0
  fi
  name="$(ask "Nombre del ambiente, en minúsculas y sin espacios (por ejemplo: empresa-a):")"
  valid_name "$name" || fail "Nombre no válido: \"$name\". Usa minúsculas, números y guiones."
  cmd="$(ask "Comando para abrirlo (deja vacío para usar claude-$name):")"
  new_env "$name" "${cmd:-claude-$name}"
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
      fail "Uso: install.sh --new NOMBRE [--command COMANDO]"
    fi
    ;;
  --list) list_envs ;;
  --remove)
    [ $# -eq 2 ] || fail "Uso: install.sh --remove NOMBRE"
    remove_env "$2"
    ;;
  *) fail "Uso: install.sh [--new NOMBRE [--command COMANDO] | --list | --remove NOMBRE]" ;;
esac
