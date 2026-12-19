#!/usr/bin/env sh
set -eu
ROOT=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
export AIRLOBOT_DATA_DIR="${AIRLOBOT_DATA_DIR:-$ROOT/data}"
mkdir -p "$AIRLOBOT_DATA_DIR"
cd "$ROOT"
exec npm start
