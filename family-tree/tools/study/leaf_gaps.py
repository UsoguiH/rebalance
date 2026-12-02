"""How close do leaves get to each other (and to circles/branches) in the reference? Do any overlap?"""
import cv2, numpy as np, sys
img = cv2.imread(sys.argv[1]); hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV).astype(int)
H, W = img.shape[:2]
green = ((hsv[:,:,0] > 28) & (hsv[:,:,0] < 90) & (hsv[:,:,1] > 70) & (hsv[:,:,2] > 120)).astype(np.uint8)
dark = (hsv[:,:,2] < 70).astype(np.uint8)                  # circle outlines
n, lab, st, cen = cv2.connectedComponentsWithStats(green, 8)
areas = st[1:, 4]
# a single leaf's area: the most common component size
single = np.median(areas[(areas > 150)])
# components inside a dark ring are circles: skip those touching a ring all around (fill ratio of bbox ~0.78)
leaf_ids = []
for i in range(1, n):
    x, y, w, h, a = st[i]
    if a < 0.4 * single: continue
    fill = a / (w * h)
    if abs(w - h) < 4 and fill > 0.7:        # round => circle
        continue
    leaf_ids.append(i)
leaf_ids = np.array(leaf_ids)
merged = [i for i in leaf_ids if st[i, 4] > 1.6 * single]
print(f"image {W}x{H}; single leaf area {single:.0f} px; leaves {len(leaf_ids)}; blobs that look like 2+ touching leaves: {len(merged)}")
# gap to the nearest other leaf, using distance transform of all other leaves (computed in one pass via labels)
leafmask = np.isin(lab, leaf_ids)
gaps = []
for i in leaf_ids[::3]:
    x, y, w, h, a = st[i]
    x0, y0, x1, y1 = max(0, x - 40), max(0, y - 40), min(W, x + w + 40), min(H, y + h + 40)
    others = (leafmask[y0:y1, x0:x1] & (lab[y0:y1, x0:x1] != i)).astype(np.uint8)
    if not others.any(): continue
    dt = cv2.distanceTransform(1 - others, cv2.DIST_L2, 5)
    gaps.append(dt[lab[y0:y1, x0:x1] == i].min())
gaps = np.array(gaps)
print("gap to nearest leaf: min %.1f  p10 %.1f  median %.1f px  (zero = touching: %d of %d)" % (gaps.min(), np.percentile(gaps, 10), np.median(gaps), (gaps < 1).sum(), len(gaps)))
# leaf length at this scale
L = []
for i in leaf_ids:
    if st[i, 4] > 1.3 * single: continue
    ys, xs = np.where(lab == i); P = np.stack([xs, ys], 1).astype(float); c = P.mean(0)
    ev, evec = np.linalg.eigh(np.cov((P - c).T)); t = (P - c) @ evec[:, 1]; s = (P - c) @ evec[:, 0]
    L.append((t.max() - t.min(), s.max() - s.min()))
L = np.array(L); print("leaf length median %.1f width %.1f (ratio %.3f)" % (np.median(L[:, 0]), np.median(L[:, 1]), np.median(L[:, 1] / L[:, 0])))
