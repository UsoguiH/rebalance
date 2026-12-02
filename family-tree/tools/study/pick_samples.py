"""Pick isolated reference leaves and medallions; record their exact pose so the rebuilt parts can be drawn on top."""
import cv2, numpy as np, json, re, sys
img = cv2.imread(sys.argv[1]); hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV).astype(int)
slots = json.loads(re.search(r'= (\[.*\]);', open(sys.argv[2]).read()).group(1))
g = ((hsv[:,:,0] > 28) & (hsv[:,:,0] < 85) & (hsv[:,:,1] > 80) & (hsv[:,:,2] > 120)).astype(np.uint8)
n, lab, st, cen = cv2.connectedComponentsWithStats(g, 8)
brownm = (hsv[:,:,0] < 22) & (hsv[:,:,1] > 100) & (hsv[:,:,2] < 160)
leaves = []
for i in range(1, n):
    x, y, w, h, a = st[i]
    if not (380 < a < 620): continue
    ys, xs = np.where(lab == i); P = np.stack([xs, ys], 1).astype(float); c = P.mean(0)
    ev, evec = np.linalg.eigh(np.cov((P - c).T)); ax = evec[:, 1]; t = (P - c) @ ax
    L = t.max() - t.min()
    if not (33 < L < 37): continue
    e0, e1 = c + ax * t.min(), c + ax * t.max()
    cnt = lambda p: brownm[max(0,int(p[1])-5):int(p[1])+5, max(0,int(p[0])-5):int(p[0])+5].sum()
    b0, b1 = cnt(e0), cnt(e1)
    if max(b0, b1) < 4 or min(b0, b1) > 0: continue
    base, tip = (e0, e1) if b0 > b1 else (e1, e0)
    ang = float(np.arctan2(tip[0] - base[0], -(tip[1] - base[1])))     # 0 = pointing up
    col = img[ys, xs].mean(0)[::-1]
    leaves.append({"base": base.tolist(), "ang": ang, "L": float(L), "color": "#%02x%02x%02x" % tuple(int(v) for v in col), "c": c.tolist()})
leaves = leaves[::max(1, len(leaves) // 4)][:4]
beads = [s for s in slots if s["tone"] in ("green", "orange", "teal", "yellow") and 11 < s["r"] < 13]
beads = [next(b for b in beads if b["tone"] == t) for t in ("green", "orange", "teal", "yellow")]
json.dump({"leaves": leaves, "beads": beads}, open(sys.argv[3], "w"), indent=1)
print(len(leaves), "leaves", [round(l["L"], 1) for l in leaves])
