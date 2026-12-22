#!/bin/sh
# Bundles and runs the geometry checks with the bundler that ships with Vite.
set -e
dir=$(mktemp -d)
for t in geometry kit hero; do
  npx rolldown "$(dirname "$0")/check-$t.ts" --platform node -o "$dir/$t.mjs" >/dev/null 2>&1
  node "$dir/$t.mjs"
done
