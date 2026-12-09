# Trace the character image into vector paths (body silhouette + eyes) with potrace.
# usage: python3 trace.py reference.jpg traced.json
import sys, json
import numpy as np
from PIL import Image, ImageFilter
import potrace

src = sys.argv[1]
img = Image.open(src).convert('RGB')
# supersample soft edges: work on a 2x upscale of a blurred luminance-ish channel for sub-pixel accuracy
im = np.array(img).astype(float)
r, g, b = im[..., 0], im[..., 1], im[..., 2]
bg = np.array([244, 244, 246.0]); gr = np.array([163.5, 239.9, 36.8])
# fraction of "ink" (green or black) vs background: project onto bg->green axis using blue channel (bg 246, green 37, black 0)
ink = np.clip((246 - b) / (246 - 37), 0, 1)
# black fraction vs green: use green channel (green 240, black 1)
blk = np.clip((240 - g) / 239, 0, 1) * (ink > 0.5)

def trace(frac, name):
    big = Image.fromarray((frac * 255).astype(np.uint8)).resize((frac.shape[1] * 2, frac.shape[0] * 2), Image.BICUBIC)
    mask = np.array(big) > 127
    bm = potrace.Bitmap(mask)
    plist = bm.trace(turdsize=50, alphamax=1.0, opticurve=True, opttolerance=0.2)
    out = []
    for curve in plist:
        s = curve.start_point
        d = f"M{s.x/2:.2f} {s.y/2:.2f}"
        for seg in curve.segments:
            if seg.is_corner:
                d += f"L{seg.c.x/2:.2f} {seg.c.y/2:.2f}L{seg.end_point.x/2:.2f} {seg.end_point.y/2:.2f}"
            else:
                d += f"C{seg.c1.x/2:.2f} {seg.c1.y/2:.2f} {seg.c2.x/2:.2f} {seg.c2.y/2:.2f} {seg.end_point.x/2:.2f} {seg.end_point.y/2:.2f}"
        out.append(d + "Z")
    print(name, len(out), [len(x) for x in out], file=sys.stderr)
    return out

body = trace(ink, 'body')
eyes = trace(blk, 'eyes')
json.dump({'w': img.width, 'h': img.height, 'body': body, 'eyes': eyes}, open(sys.argv[2], 'w'))
