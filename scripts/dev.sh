#!/usr/bin/env bash
# Start the FastAPI backend (port 8000) and the Next.js web app (port 3000) together.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

if [ ! -d "$ROOT/api/.venv" ]; then
  python3 -m venv "$ROOT/api/.venv"
  "$ROOT/api/.venv/bin/pip" install -q -r "$ROOT/api/requirements-dev.txt"
fi
[ -d "$ROOT/web/node_modules" ] || (cd "$ROOT/web" && npm install)

(cd "$ROOT/api" && .venv/bin/uvicorn app.main:app --reload --port 8000) &
API_PID=$!
trap 'kill $API_PID 2>/dev/null' EXIT
cd "$ROOT/web" && npm run dev
