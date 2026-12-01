#!/usr/bin/env bash
set -euo pipefail

# Turnkey production deployment script (Linux/macOS):
#   ./scripts/prod-update.sh                  # dry-run -> atomic migration -> build
#   ./scripts/prod-update.sh --dry-run        # dry-run only
#   ./scripts/prod-update.sh --sync-globals   # overwrite globals from bundle (after backup)

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR/.."

if [ ! -d "node_modules" ]; then
  echo "==> Installing dependencies..."
  if command -v pnpm >/dev/null 2>&1 && [ -f "pnpm-lock.yaml" ]; then
    pnpm install --frozen-lockfile
  else
    npm ci
  fi
fi

exec node ./node_modules/tsx/dist/cli.mjs src/scripts/prod-update.ts "$@"
