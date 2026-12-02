#!/bin/sh
# Ejecuta un comando con los secretos de un archivo cargados, sin mostrarlos.
# Respaldo para macOS y Linux cuando no hay Node.js. No necesita instalar nada.
# Si el valor de un secreto aparece en la salida, se reemplaza por ***.
#
# Uso:
#   with-secrets.sh [-f archivo] -- comando [argumentos]
#   with-secrets.sh [-f archivo] --list      muestra los nombres (nunca los valores)
# El archivo por defecto es .env

file=".env"
if [ "$1" = "-f" ]; then
  file="$2"
  shift 2
fi

names=""
if [ -f "$file" ]; then
  while IFS= read -r line || [ -n "$line" ]; do
    line=$(printf '%s' "$line" | tr -d '\r')
    case "$line" in
      '' | '#'*) continue ;;
    esac
    case "$line" in
      'export '*) line=${line#export } ;;
    esac
    case "$line" in
      *=*) ;;
      *) continue ;;
    esac
    key=${line%%=*}
    value=${line#*=}
    case "$key" in
      '' | *[!A-Za-z0-9_]* | [0-9]*) continue ;;
    esac
    case "$value" in
      \"*\") value=${value#\"}; value=${value%\"} ;;
      \'*\') value=${value#\'}; value=${value%\'} ;;
    esac
    names="$names $key"
    [ -n "$value" ] && export "$key=$value"
  done < "$file"
fi

if [ "$1" = "--list" ]; then
  if [ -z "$names" ]; then
    echo "Este proyecto no tiene secretos registrados."
  else
    for name in $names; do echo "$name"; done
  fi
  exit 0
fi

if [ "$1" != "--" ] || [ $# -lt 2 ]; then
  echo "Uso: with-secrets.sh [-f archivo] (--list | -- comando)" >&2
  exit 2
fi
shift

status_file=$(mktemp)
trap 'rm -f "$status_file"' EXIT

# La salida pasa por un filtro que tapa los valores. Los valores llegan al filtro
# por el entorno, no por la línea de comandos, para que no queden a la vista.
{
  "$@" 2>&1
  echo $? > "$status_file"
} | STARTER_SECRET_NAMES="$names" awk '
  BEGIN {
    count = split(ENVIRON["STARTER_SECRET_NAMES"], list, " ")
    total = 0
    for (i = 1; i <= count; i++) {
      value = ENVIRON[list[i]]
      if (length(value) >= 4) values[++total] = value
    }
  }
  {
    line = $0
    for (i = 1; i <= total; i++) {
      out = ""
      while ((at = index(line, values[i])) > 0) {
        out = out substr(line, 1, at - 1) "***"
        line = substr(line, at + length(values[i]))
      }
      line = out line
    }
    print line
    fflush()
  }
'

exit "$(cat "$status_file" 2>/dev/null || echo 1)"
