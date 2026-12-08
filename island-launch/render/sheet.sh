# render/sheet.sh name t1 t2 ... -> a contact sheet out of stills (5 across)
n=$1; shift; d=$(mktemp -d); node "$(dirname $0)/stills.js" $d "$@" && \
python3 - "$d" "$n" "$@" <<'PY'
import sys, glob
from PIL import Image, ImageDraw
d, n, ts = sys.argv[1], sys.argv[2], sys.argv[3:]
ims = [Image.open(f"{d}/t{float(t):.2f}.png") for t in ts]
w, h = ims[0].size; cols = min(5, len(ims)); rows = (len(ims)+cols-1)//cols
s = Image.new('RGB', (cols*w + (cols-1)*6, rows*h + (rows-1)*6), (255,0,255))
for i, (im, t) in enumerate(zip(ims, ts)):
    x, y = (i%cols)*(w+6), (i//cols)*(h+6); s.paste(im, (x, y)); ImageDraw.Draw(s).text((x+8, y+6), t, fill=(255,0,0))
s.save(n); print(n, s.size)
PY
