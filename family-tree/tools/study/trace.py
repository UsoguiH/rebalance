"""Trace branches from tip medallions down to the trunk; report thickness vs distance and medallions passed."""
import cv2, numpy as np, sys, json, re
from skimage.morphology import skeletonize
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
img = cv2.imread(sys.argv[1]); hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV).astype(int)
slots = json.loads(re.search(r'= (\[.*\]);', open(sys.argv[2]).read()).group(1))
brown = ((hsv[:,:,0] < 24) & (hsv[:,:,1] > 90) & (hsv[:,:,2] < 175) & (hsv[:,:,2] > 25)).astype(np.uint8)
brown = cv2.morphologyEx(brown, cv2.MORPH_CLOSE, np.ones((3,3), np.uint8))
dist = cv2.distanceTransform(brown, cv2.DIST_L2, 5)
mask = brown.copy()
for s in slots: cv2.circle(mask, (int(s['x']), int(s['y'])), int(s['r'] + 2), 1, -1)
mask[1300:, :] = 0
sk = skeletonize(mask > 0)
ys, xs = np.nonzero(sk); idx = -np.ones(sk.shape, int); idx[ys, xs] = np.arange(len(ys))
rows, cols, wts = [], [], []
for dy, dx in [(0,1),(1,0),(1,1),(1,-1)]:
    y2, x2 = ys + dy, xs + dx; ok = (y2 < sk.shape[0]) & (x2 >= 0) & (x2 < sk.shape[1])
    j = np.full(len(ys), -1); j[ok] = idx[y2[ok], x2[ok]]; m = j >= 0
    rows += list(np.nonzero(m)[0]); cols += list(j[m]); wts += [np.hypot(dy, dx)] * m.sum()
G = csr_matrix((wts, (rows, cols)), shape=(len(ys), len(ys)))
near = lambda x, y: int(np.argmin((xs - x) ** 2 + (ys - y) ** 2))
root = near(488, 1235)
D, pred = dijkstra(G, directed=False, indices=root, return_predecessors=True)
# tips: medallions far from the trunk, spread over the canopy
cands = sorted(slots, key=lambda s: s['y'])[:40:4] + [s for s in slots if s['x'] < 150 or s['x'] > 860][:6]
out = []
for s in cands:
    t = near(s['x'], s['y'])
    if not np.isfinite(D[t]): continue
    path = []; k = t
    while k != root and k >= 0: path.append(k); k = pred[k]
    L = 0; prev = None; beads = 0; inbead = False; rec = []
    for k in path:
        x, y = xs[k], ys[k]
        if prev is not None: L += np.hypot(x - prev[0], y - prev[1])
        prev = (x, y)
        hit = any((x - b['x']) ** 2 + (y - b['y']) ** 2 < (b['r'] + 1) ** 2 for b in slots)
        if hit and not inbead: beads += 1
        inbead = hit
        if not hit and dist[y, x] > 0: rec.append((round(L), beads, round(2 * float(dist[y, x]), 1), int(x), int(y)))
    out.append({"tip": (s['x'], s['y']), "len": round(L), "rec": rec})
    # summarise: width every 60 px of path
    line = []
    for target in range(0, int(L), 60):
        seg = [r for r in rec if target <= r[0] < target + 60]
        if seg: line.append(f"{target}:{np.median([r[2] for r in seg]):.0f}w/{seg[-1][1]}b")
    print(f"tip ({s['x']:.0f},{s['y']:.0f}) path {L:.0f}px  " + "  ".join(line))
json.dump(out, open(sys.argv[3], "w"))
