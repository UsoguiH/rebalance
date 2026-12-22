import sys, numpy as np
from PIL import Image, ImageDraw
a = np.fromfile(sys.argv[1], np.float32); W, H = int(a[0]), int(a[1]); x0, z0 = a[2], a[3]; n = W * H; h = a[4:4 + n].reshape(H, W); s = a[4 + n:4 + 2 * n].reshape(H, W); ok = s > 0
lo, hi = h[ok].min(), h[ok].max(); t = (h - lo) / max(hi - lo, .1); im = np.zeros((H, W, 3), np.uint8); im[...] = (24, 26, 34); c = np.stack([60 + 190 * t, 120 + 90 * t, 190 - 130 * t], -1); im[ok] = np.clip(c[ok], 0, 255); im[ok & (s < .19)] = (170, 60, 60)
I = Image.fromarray(im).resize((W * 2, H * 2), 0); d = ImageDraw.Draw(I)
for x in range(int(np.ceil(x0 / 2) * 2), int(x0 + W * .08) + 1, 2): X = (x - x0) / .08 * 2; d.line([(X, 0), (X, H * 2)], fill=(70, 74, 90) if x % 10 else (150, 150, 170)); d.text((X + 2, 2), str(x), fill=(255, 255, 255))
for z in range(int(np.ceil(z0 / 2) * 2), int(z0 + H * .08) + 1, 2): Z = (z - z0) / .08 * 2; d.line([(0, Z), (W * 2, Z)], fill=(70, 74, 90) if z % 10 else (150, 150, 170)); d.text((2, Z + 1), str(z), fill=(255, 255, 255))
I.save(sys.argv[2]); print(sys.argv[2], 'x', round(float(x0), 1), round(float(x0 + W * .08), 1), 'z', round(float(z0), 1), round(float(z0 + H * .08), 1), 'height', round(float(lo), 2), round(float(hi), 2))
