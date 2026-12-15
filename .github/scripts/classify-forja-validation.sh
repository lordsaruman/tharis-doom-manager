#!/usr/bin/env bash
set -euo pipefail
base=${1:-}
head=$2
if [[ $base =~ ^[a-f0-9]{40}$ ]] && git cat-file -e "$base^{commit}" 2>/dev/null && git merge-base --is-ancestor "$base" "$head"; then
  git diff --check "$base" "$head" >&2
  node .github/scripts/forja-level.mjs "$base" "$head"
else
  printf 'level=N3\n'
fi
