"""Radial colour profile of medallions: centre -> outside, averaged per tone; plus top-left vs bottom-right shading."""
import cv2, numpy as np, json, re, sys, colorsys
img = cv2.imread(sys.argv[1])[:, :, ::-1].astype(float)
slots = json.loads(re.search(r'= (\[.*\]);', open(sys.argv[2]).read()).group(1))
H, W = img.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]
for tone in ["green", "teal", "yellow", "orange"]:
    S = [s for s in slots if s["tone"] == tone and 10.5 < s["r"] < 13.5]
    prof = np.zeros((16, 3)); cnt = np.zeros(16); tl = []; br = []
    for s in S:
        x, y = s["x"], s["y"]
        y0, y1, x0, x1 = int(y - 20), int(y + 21), int(x - 20), int(x + 21)
        d = np.hypot(xx[y0:y1, x0:x1] - x, yy[y0:y1, x0:x1] - y); p = img[y0:y1, x0:x1]
        for k in range(16):
            m = (d >= k) & (d < k + 1); prof[k] += p[m].mean(0); cnt[k] += 1
        ang = np.arctan2(yy[y0:y1, x0:x1] - y, xx[y0:y1, x0:x1] - x); inner = d < s["r"] * 0.7
        tl.append(p[inner & (ang < -np.pi / 2)].mean()); br.append(p[inner & (ang > 0) & (ang < np.pi / 2)].mean())
    prof /= cnt[:, None]
    print(f"{tone} ({len(S)} medallions, r≈{np.median([s['r'] for s in S]):.1f}) radius:colour")
    print("  " + "  ".join(f"{k}:#{int(c[0]):02x}{int(c[1]):02x}{int(c[2]):02x}" for k, c in enumerate(prof)))
    print(f"  brightness top-left {np.mean(tl):.0f} vs bottom-right {np.mean(br):.0f}")
