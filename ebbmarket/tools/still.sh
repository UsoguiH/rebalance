#!/bin/sh
# Takes the two loading pictures again after the street or the signpost has changed: sh tools/still.sh   (needs npm run build, npm run preview, Playwright, Python with Pillow)
set -e
T=$(mktemp -d); D=$(cd "$(dirname "$0")/.." && pwd)
node "$D/tools/still.mjs" --keep --shape=tall --out="$T" & A=$!; node "$D/tools/still.mjs" --keep --shape=wide --out="$T" & B=$!; wait $A; wait $B
${PYTHON:-python3} - "$T" "$D/src/front/art" <<'P'
import sys; from PIL import Image
for n in ('tall', 'wide'): Image.open(f'{sys.argv[1]}/{n}.png').convert('RGB').save(f'{sys.argv[2]}/still-{n}.webp', quality=80, method=6)
P
rm -r "$T"; ls -l "$D"/src/front/art/still-*
