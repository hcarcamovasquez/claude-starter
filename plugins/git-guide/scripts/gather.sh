#!/bin/sh
# Reúne en la rama actual el trabajo que los agentes dejaron en sus propias
# ramas y copias de trabajo.
#
#   gather.sh --list              muestra las ramas con trabajo por reunir
#   gather.sh RAMA [RAMA...]      une esas ramas a la rama actual, una por una
#   gather.sh --agents            une todas las ramas creadas por Claude Code (worktree-*)
#   gather.sh --check             falla si queda trabajo de agentes sin reunir
#   --clean                       después de unir, quita la copia de trabajo y borra la rama
#
# Nunca fuerza nada: si una rama tiene cambios sin guardar o choca al unir, se
# detiene, deja todo como estaba y lo dice.

set -u

say() { printf '%s\n' "$*"; }
fail() { say "$*" >&2; exit 1; }

git rev-parse --git-dir >/dev/null 2>&1 || fail "Esta carpeta no es un repositorio."

current=$(git symbolic-ref --short HEAD 2>/dev/null) || fail "No hay una rama abierta aquí."
top=$(git rev-parse --show-toplevel)

mode=""
clean=0
branches=""
for arg in "$@"; do
  case "$arg" in
    --list) mode="list" ;;
    --check) mode="check" ;;
    --agents) mode="agents" ;;
    --clean) clean=1 ;;
    -*) fail "Opción desconocida: $arg" ;;
    *) branches="$branches $arg" ;;
  esac
done
[ -z "$mode" ] && [ -n "$branches" ] && mode="named"
[ -z "$mode" ] && mode="list"

# Ruta de la copia de trabajo de una rama; vacío si no tiene.
worktree_of() {
  git worktree list --porcelain | awk -v b="refs/heads/$1" '
    /^worktree / { path = substr($0, 10) }
    /^branch / { if ($2 == b) print path }'
}

# Ramas con copia de trabajo, distintas de la actual, con trabajo que aquí falta.
candidates() {
  git worktree list --porcelain | awk '/^branch / { sub("refs/heads/", "", $2); print $2 }' |
    while read -r b; do
      [ "$b" = "$current" ] && continue
      n=$(git rev-list --count "$current..$b" 2>/dev/null || echo 0)
      [ "$n" -gt 0 ] && say "$b"
    done
}

if [ "$mode" = "check" ]; then
  pending=$(candidates | grep '^worktree-' | tr '\n' ' ')
  [ -z "$pending" ] && { say "No queda trabajo de agentes sin reunir."; exit 0; }
  fail "Queda trabajo de agentes sin reunir en \"$current\": $pending. Reúnelo antes de cerrar el cambio."
fi

if [ "$mode" = "list" ]; then
  found=0
  for b in $(candidates); do
    found=1
    n=$(git rev-list --count "$current..$b")
    wt=$(worktree_of "$b")
    dirty=""
    [ -n "$wt" ] && [ -n "$(git -C "$wt" status --porcelain 2>/dev/null)" ] && dirty=" (tiene cambios sin guardar)"
    say "$b: $n puntos de guardado por reunir$dirty"
  done
  [ "$found" -eq 0 ] && say "No hay ramas con trabajo por reunir en \"$current\"."
  exit 0
fi

# Las ramas protegidas no reciben trabajo de agentes directo.
config="$top/.claude/git-guide.json"
if [ -f "$config" ]; then
  for key in main integration; do
    protected=$(sed -n "s/.*\"$key\"[[:space:]]*:[[:space:]]*\"\([^\"]*\)\".*/\1/p" "$config" | head -1)
    [ -n "$protected" ] && [ "$protected" = "$current" ] &&
      fail "Estás en \"$current\", que no recibe cambios directos. Cambia primero a la rama del cambio."
  done
fi

[ -n "$(git status --porcelain)" ] && fail "Hay cambios sin guardar en \"$current\". Guárdalos antes de reunir."

if [ "$mode" = "agents" ]; then
  branches=$(candidates | grep '^worktree-' || true)
  [ -z "$branches" ] && { say "No hay ramas de agentes con trabajo por reunir."; exit 0; }
fi

joined=""
for b in $branches; do
  git rev-parse --verify --quiet "refs/heads/$b" >/dev/null || fail "No existe la rama \"$b\". Reunidas hasta ahora:${joined:- ninguna}."
  wt=$(worktree_of "$b")
  if [ -n "$wt" ] && [ -n "$(git -C "$wt" status --porcelain 2>/dev/null)" ]; then
    fail "La rama \"$b\" tiene cambios sin guardar en $wt. Guárdalos o revísalos antes. Reunidas hasta ahora:${joined:- ninguna}."
  fi
  if [ "$(git rev-list --count "$current..$b")" -eq 0 ]; then
    say "$b: no tiene nada nuevo."
  elif git merge --no-ff --no-edit "$b" >/dev/null 2>&1; then
    say "$b: reunida en \"$current\"."
    joined="$joined $b"
  else
    files=$(git diff --name-only --diff-filter=U | tr '\n' ' ')
    git merge --abort >/dev/null 2>&1
    fail "La rama \"$b\" choca con \"$current\" en: $files. No se unió y todo quedó como estaba. Reunidas hasta ahora:${joined:- ninguna}."
  fi
  if [ "$clean" -eq 1 ]; then
    [ -n "$wt" ] && git worktree remove "$wt" >/dev/null 2>&1 && say "$b: copia de trabajo quitada."
    git branch -d "$b" >/dev/null 2>&1 && say "$b: rama borrada."
  fi
done
say "Listo. Comprueba que el proyecto funciona antes de seguir."
