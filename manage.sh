#!/usr/bin/env bash
# Caderno M2 launcher (Node TUI).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
TUI="$ROOT/scripts/manage-console.mjs"
if ! command -v node >/dev/null; then
  echo "Node.js was not found. Caderno M2 requires Node.js 22 LTS." >&2
  exit 1
fi
exec node "$TUI" "$@"
