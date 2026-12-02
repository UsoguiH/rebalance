"""Measure leaf shape in the reference: length, width, and width profile along the leaf axis."""
import cv2, numpy as np, json, sys
img = cv2.imread(sys.argv[1]); hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
H, W = img.shape[:2]
green = ((hsv[:,:,0] > 28) & (hsv[:,:,0] < 85) & (hsv[:,:,1] > 80) & (hsv[:,:,2] > 120)).astype(np.uint8)
# medallions also green: remove pixels inside dark-ringed circles (dark outline separates them)
n, lab, st, cen = cv2.connectedComponentsWithStats(green, 8)
prof_all = []; dims = []; rim = []; fills = []
for i in range(1, n):
    x, y, w, h, a = st[i]
    if a < 120 or a > 900: continue
    ys, xs = np.where(lab[y:y+h, x:x+w] == i); xs = xs + x; ys = ys + y
    P = np.stack([xs, ys], 1).astype(float); c = P.mean(0)
    evals, evecs = np.linalg.eigh(np.cov((P - c).T)); ax = evecs[:, 1]; pe = evecs[:, 0]
    t = (P - c) @ ax; s = (P - c) @ pe
    L = t.max() - t.min(); Wd = s.max() - s.min()
    if L / max(Wd, 1) < 1.5 or L / max(Wd, 1) > 3.2: continue     # leaves only, not circles or blobs
    # solidity: leaves are convex
    hull = cv2.convexHull(P.astype(np.int32)); sol = a / max(cv2.contourArea(hull), 1)
    if sol < 0.9: continue
    # width profile in 20 bins along axis
    bins = np.linspace(t.min(), t.max(), 21); prof = []
    for b in range(20):
        m = (t >= bins[b]) & (t < bins[b+1]) + (b == 19) * (t == bins[b+1])
        prof.append(s[m].max() - s[m].min() if m.any() else 0)
    prof = np.array(prof) / Wd
    # orient: base = end nearer a brown twig pixel
    def brown_near(pt):
        px, py = int(pt[0]), int(pt[1]); r = 5
        patch = hsv[max(0,py-r):py+r, max(0,px-r):px+r]
        return ((patch[:,:,0] < 22) & (patch[:,:,1] > 100) & (patch[:,:,2] < 160)).sum()
    e0 = c + ax * t.min(); e1 = c + ax * t.max()
    b0, b1 = brown_near(e0), brown_near(e1)
    if b1 > b0: prof = prof[::-1]
    if max(b0, b1) == 0: continue          # can't tell which end is the base
    prof_all.append(prof); dims.append((L, Wd, a))
    fills.append(img[ys, xs].mean(0)[::-1])
prof_all = np.array(prof_all); dims = np.array(dims)
print("leaves measured:", len(prof_all))
print("length  median %.1f  (p10 %.1f  p90 %.1f)" % (np.median(dims[:,0]), np.percentile(dims[:,0],10), np.percentile(dims[:,0],90)))
print("width   median %.1f  (p10 %.1f  p90 %.1f)" % (np.median(dims[:,1]), np.percentile(dims[:,1],10), np.percentile(dims[:,1],90)))
print("width/length median %.3f" % np.median(dims[:,1] / dims[:,0]))
print("profile base->tip (width / max width):")
print(" ".join("%.2f" % v for v in np.median(prof_all, 0)))
json.dump({"profile": np.median(prof_all, 0).round(3).tolist(), "L": float(np.median(dims[:,0])), "W": float(np.median(dims[:,1]))}, open(sys.argv[2], "w"))
