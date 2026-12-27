#!/usr/bin/env bash

set -euo pipefail

echo "======================================"
echo "       DEVSECOPS SECURITY GATE"
echo "======================================"

echo ""
echo "[1/4] Running Semgrep SAST..."
semgrep scan --config semgrep.yml --error src/

echo ""
echo "[2/4] Running ESLint..."
npx eslint src/

echo ""
echo "[3/4] Running npm audit..."
npm audit --audit-level=high

echo ""
echo "[4/4] Running Gitleaks..."
gitleaks dir --redact .
gitleaks git --redact .

echo ""
echo "======================================"
echo "       SECURITY GATE: PASSED"
echo "======================================"
