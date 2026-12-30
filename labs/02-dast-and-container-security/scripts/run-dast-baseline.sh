#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LAB_DIR="$(dirname "$SCRIPT_DIR")"
COMPOSE_FILE="$LAB_DIR/compose/dast-baseline.yaml"

docker compose \
  -f "$COMPOSE_FILE" \
  run --rm zap-baseline
