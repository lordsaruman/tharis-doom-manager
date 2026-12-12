#!/usr/bin/env bash
set -euo pipefail
base=${1:-}
head=$2
level=N3
if [[ $base =~ ^[a-f0-9]{40}$ ]] && git cat-file -e "$base^{commit}" && git merge-base --is-ancestor "$base" "$head"; then
  git diff --check "$base" "$head"
  names=$(git diff --name-only "$base" "$head")
  if [[ -n "$names" && $names == '.github/workflows/forge-library-save.yml' ]]; then
    level=N2
  elif [[ -n "$names" ]] && ! grep -Ev '^docs/[^[:cntrl:]]+\.(md|txt)$' <<< "$names" | grep -q .; then
    level=N1
  fi
fi
printf 'level=%s\n' "$level"
