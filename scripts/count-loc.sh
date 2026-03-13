#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

# Count common source/config file types in this repo.
INCLUDE_GLOBS=(
  "*.js" "*.jsx" "*.mjs" "*.cjs"
  "*.ts" "*.tsx"
  "*.css" "*.scss" "*.sass" "*.less"
  "*.html" "*.htm"
  "*.json" "*.yml" "*.yaml"
  "*.sh" "*.bash" "*.zsh"
)

# Exclude downloaded dependencies and generated artifacts.
EXCLUDE_GLOBS=(
  "!node_modules/**"
  "!vendor/**"
  "!bower_components/**"
  "!.yarn/**"
  "!.pnpm-store/**"
  "!.npm/**"
  "!dist/**"
  "!build/**"
  "!coverage/**"
  "!playwright-report/**"
  "!test-results/**"
  "!package-lock.json"
  "!pnpm-lock.yaml"
  "!yarn.lock"
  "!bun.lockb"
)

rg_cmd=(rg --files -0)
for glob in "${INCLUDE_GLOBS[@]}"; do
  rg_cmd+=(-g "$glob")
done
for glob in "${EXCLUDE_GLOBS[@]}"; do
  rg_cmd+=(-g "$glob")
done

file_count=0
line_count=0
while IFS= read -r -d '' file; do
  ((file_count += 1))
  ((line_count += $(wc -l < "$file")))
done < <("${rg_cmd[@]}")

echo "Files counted: $file_count"
echo "Total lines of code: $line_count"
