"""Trace the reference tree picture into vector data for js/tree-exact.js.

  python3 tools/vectorize.py assets/reference-3.jpg js/tree-exact.js preview_dir

Layers, back to front: bark (3 tones, exact outlines of trunk, every branch and twig),
leaves (exact outline of every leaf, one flat colour each), plaques, medallions (exact
circles). Outlines are traced from the picture, so every branch keeps its own length,
width and curve.
"""
import cv2, numpy as np, json, sys, colorsys
src, out_js, prev = sys.argv[1], sys.argv[2], sys.argv[3]
img = cv2.imread(src); H, W = img.shape[:2]
rgb = img[:, :, ::-1].astype(np.float32)
hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV).astype(np.int32)
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
K = W / 984.0                                   # scale vs. the 984 px copy the parts were measured on

# ---------- 1. medallions ----------
def find_beads():
    g = cv2.medianBlur(gray, 5)
    cand = cv2.HoughCircles(g, cv2.HOUGH_GRADIENT, dp=1, minDist=12 * K, param1=70, param2=14,
                            minRadius=int(8 * K), maxRadius=int(19 * K))[0]
    yy, xx = np.mgrid[0:H, 0:W]; keep = []
    for x, y, r in cand:
        x0, x1, y0, y1 = int(max(0, x - r - 6)), int(min(W, x + r + 7)), int(max(0, y - r - 6)), int(min(H, y + r + 7))
        d = np.hypot(xx[y0:y1, x0:x1] - x, yy[y0:y1, x0:x1] - y)
        inner = d < r * 0.65; rim = (d > r * 0.85) & (d < r * 1.12)
        pi = rgb[y0:y1, x0:x1][inner]; pr = gray[y0:y1, x0:x1][rim].astype(float)
        if len(pi) < 30: continue
        hi = hsv[y0:y1, x0:x1][inner]
        std = pi.std(0).mean(); v = hi[:, 2].mean(); brown = hi[:, 0].mean() < 20 and v < 150
        sc = gray[y0:y1, x0:x1][inner].mean() - np.percentile(pr, 30)
        if std < 22 and not brown and sc > 25 and v > 150: keep.append([float(x), float(y), float(r), float(sc)])
    keep.sort(key=lambda k: -k[3]); fin = []
    for k in keep:
        if all(np.hypot(k[0] - f[0], k[1] - f[1]) > (k[2] + f[2]) * 0.8 for f in fin): fin.append(k)
    beads = []
    for x, y, r, _ in fin:
        # refine radius: the dark ring's outer edge along 32 rays
        rr = []
        for a in np.linspace(0, 2 * np.pi, 32, endpoint=False):
            prof = [gray[int(y + np.sin(a) * t), int(x + np.cos(a) * t)] if 0 <= int(y + np.sin(a) * t) < H and 0 <= int(x + np.cos(a) * t) < W else 255 for t in np.arange(r * 0.6, r * 1.5, 0.5)]
            prof = np.array(prof, float); ring = np.argmin(prof)
            rr.append(r * 0.6 + ring * 0.5)
        rc = float(np.median(rr))                 # centre of the dark ring
        m = np.hypot(xx - x, yy - y) < rc * 0.6
        fill = rgb[m].mean(0)
        h, s, v = colorsys.rgb_to_hsv(*(fill / 255)); h *= 360
        tone = "white" if s < 0.2 else "orange" if h < 30 else "yellow" if h < 60 else "green" if h < 115 else "teal"
        if tone == "white" and abs(x - 806 * K / 1.642 * 1.642 / K * K) < 0: pass
        beads.append({"x": round(x, 1), "y": round(y, 1), "r": round(rc, 1), "tone": tone, "fill": "#%02x%02x%02x" % tuple(int(c) for c in fill)})
    return beads
beads = find_beads()
# white plaques on the trunk are not medallions
trunk_box = (int(0.42 * W), int(0.58 * H), int(0.58 * W), H)
beads = [b for b in beads if not (b["tone"] == "white" and trunk_box[0] < b["x"] < trunk_box[2] and b["y"] > trunk_box[1] + 0.15 * H)]
print("medallions:", len(beads), {t: sum(b["tone"] == t for b in beads) for t in ("orange", "yellow", "green", "teal", "white")})
vis = img.copy()
for b in beads: cv2.circle(vis, (int(b["x"]), int(b["y"])), int(b["r"]), (0, 0, 255), 2)
cv2.imwrite(f"{prev}/beads.png", vis)
json.dump(beads, open(f"{prev}/beads.json", "w"))

beads = [b for b in beads if b["tone"] != "white"]   # the picture has no white medallions: those hits are gaps
yy, xx = np.mgrid[0:H, 0:W]

# ---------- helpers: mask -> smooth SVG path ----------
def smooth_closed(c, sigma):
    c = c[:, 0, :].astype(np.float32)
    if len(c) < 8: return c
    k = int(3 * sigma) | 1; ker = cv2.getGaussianKernel(2 * k + 1, sigma).ravel()
    pad = np.vstack([c[-k:], c, c[:k]])
    sx = np.convolve(pad[:, 0], ker, "same")[k:-k]; sy = np.convolve(pad[:, 1], ker, "same")[k:-k]
    return np.stack([sx, sy], 1)
def path_of(mask, min_area, sigma=1.2, eps=0.45):
    cnts, hier = cv2.findContours(mask.astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    d = []
    for i, c in enumerate(cnts):
        if abs(cv2.contourArea(c)) < min_area: continue
        p = smooth_closed(c, sigma)
        p = cv2.approxPolyDP(p.reshape(-1, 1, 2).astype(np.float32), eps, True)[:, 0, :]
        if len(p) < 3: continue
        # quadratic curves through midpoints: smooth at any zoom
        m = (p + np.roll(p, -1, 0)) / 2
        s = f"M{m[-1][0]:.1f} {m[-1][1]:.1f}"
        for q, mm in zip(p, m): s += f"Q{q[0]:.1f} {q[1]:.1f} {mm[0]:.1f} {mm[1]:.1f}"
        d.append(s + "Z")
    return "".join(d)

bead_disk = np.zeros((H, W), bool)
for b in beads: bead_disk |= np.hypot(xx - b["x"], yy - b["y"]) < b["r"] + 2.2 * K

# ---------- 2. bark: trunk, every branch and twig ----------
# brown pixels, plus the soft dark edge pixels of thin twigs (lighter, less saturated)
lum = gray.astype(np.float32)
brown = ((hsv[:, :, 0] < 28) & (hsv[:, :, 1] > 45) & (hsv[:, :, 2] < 200) & (hsv[:, :, 2] > 15)) | ((lum < 95) & ~bead_disk)
brown &= ~(((hsv[:, :, 0] >= 28) & (hsv[:, :, 1] > 60) & (hsv[:, :, 2] > 120)))      # never leaf green
brown = cv2.morphologyEx(brown.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)) > 0
# under a medallion the branch carries on: fill to the ring (hidden by the medallion)
ring_disk = np.zeros((H, W), bool)
for b in beads: ring_disk |= np.hypot(xx - b["x"], yy - b["y"]) < b["r"] + 1.0 * K
bark = cv2.morphologyEx((brown | ring_disk).astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
bark = cv2.dilate(bark, np.ones((2, 2), np.uint8)) > 0          # recover the anti-aliased edge
hexc = lambda c: "#%02x%02x%02x" % tuple(int(np.clip(v, 0, 255)) for v in c)
core = brown & ~ring_disk & (cv2.erode(brown.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0)
base = np.median(rgb[core], 0)
# shading, measured on bark pixels only (normalised blur, so white plaques/background don't leak in)
def nblur(v, m, sig):
    m = m.astype(np.float32); return cv2.GaussianBlur(v * m, (0, 0), sig) / np.maximum(cv2.GaussianBlur(m, (0, 0), sig), 1e-3)
L = cv2.GaussianBlur(lum, (0, 0), 0.8)
broad = nblur(lum, core, 6 * K)
fine = nblur(L, core, 0.8) - nblur(lum, core, 3 * K)
bl = broad[core]
# 5 tone levels, each with its own measured median colour: the middle tone covers all bark,
# darker and lighter areas are laid on top (thin twigs keep the middle tone, as in the picture)
cuts = [np.percentile(bl, q) for q in (18, 42, 66, 88)]
lev = np.digitize(broad, cuts)
colk = [hexc(np.median(rgb[core & (lev == k)], 0)) if (core & (lev == k)).sum() > 50 else hexc(base) for k in range(5)]
layers = [{"kind": "bark", "fill": colk[2], "d": path_of(bark, 6 * K * K, 0.8, 0.35)}]
for k, reg in [(1, lev <= 1), (0, lev == 0), (3, lev >= 3), (4, lev == 4)]:
    layers.append({"kind": "bark", "fill": colk[k], "d": path_of(bark & reg & cv2.erode(bark.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool), 40 * K * K, 2.0, 0.6)})
# fine wood streaks
dk = core & (fine < -7); lt = core & (fine > 6)
layers.append({"kind": "bark", "fill": hexc(np.median(rgb[dk], 0) if dk.sum() else base * 0.75), "d": path_of(dk, 4 * K * K, 0.6, 0.3), "opacity": 0.8})
layers.append({"kind": "bark", "fill": hexc(np.median(rgb[lt], 0) if lt.sum() else base * 1.25), "d": path_of(lt, 4 * K * K, 0.6, 0.3), "opacity": 0.7})
print("bark base", hexc(base), "bark kB", round(sum(len(l["d"]) for l in layers) / 1000))

# ---------- 3. leaves: exact outline of each, one flat colour each ----------
leafy = (hsv[:, :, 1] > 60) & (hsv[:, :, 2] > 120) & (hsv[:, :, 0] >= 14) & (hsv[:, :, 0] < 95) & ~bead_disk & ~brown
leafy = cv2.morphologyEx(leafy.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
n, lab2, st, _ = cv2.connectedComponentsWithStats(leafy, 8)
cols = []; masks = {}
for i in range(1, n):
    if st[i, 4] < 60 * K * K: continue
    m = lab2 == i
    c = np.median(rgb[cv2.erode(m.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0] if m.sum() > 200 else rgb[m], 0)
    cols.append((i, c))
# every leaf is kept on its own: exact outline, its own flat colour, and its pose
# (base point, direction, length, width) so new branches can make room and new leaves avoid it
leaves = []
twig_near = cv2.dilate(brown.astype(np.uint8), np.ones((int(5 * K), int(5 * K)), np.uint8)) > 0
for i, c in cols:
    m = lab2 == i
    ys_, xs_ = np.nonzero(m); P = np.stack([xs_, ys_], 1).astype(float); ctr = P.mean(0)
    ev, evec = np.linalg.eigh(np.cov((P - ctr).T)); ax = evec[:, 1]; t = (P - ctr) @ ax; sdev = (P - ctr) @ evec[:, 0]
    e0, e1 = ctr + ax * t.min(), ctr + ax * t.max()
    near = lambda e: twig_near[int(np.clip(e[1], 0, H - 1)), int(np.clip(e[0], 0, W - 1))]
    base, tip = (e0, e1) if (near(e0) and not near(e1)) or (near(e0) == near(e1) and e0[1] > e1[1]) else (e1, e0)
    big = cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    leaves.append({"d": path_of(big, 40 * K * K, 1.0, 0.4), "fill": hexc(c),
                   "bx": round(float(base[0]), 1), "by": round(float(base[1]), 1),
                   "ang": round(float(np.arctan2(tip[0] - base[0], base[1] - tip[1])), 3),
                   "L": round(float(t.max() - t.min()), 1), "W": round(float(sdev.max() - sdev.min()), 1)})
leaves = [l for l in leaves if l["d"]]
by_col = {l["fill"] for l in leaves}
print("leaves:", len(cols), "colours:", len(by_col))

# ---------- 4. plaques ----------
white = (hsv[:, :, 1] < 35) & (hsv[:, :, 2] > 225)
tb = np.zeros((H, W), bool); tb[int(0.58 * H):, int(0.40 * W):int(0.60 * W)] = True
plq = white & tb
n4, lab4, st4, _ = cv2.connectedComponentsWithStats(plq.astype(np.uint8), 8)
plaques = []
for i in range(1, n4):
    x, y, w, h, a = st4[i]
    if a < 400 * K * K or w < 3 * h: continue
    plaques.append({"x": int(x), "y": int(y), "w": int(w), "h": int(h), "d": path_of(lab4 == i, 100, 1.5, 0.5)})
plaques.sort(key=lambda p: p["y"])
print("plaques:", len(plaques))

# ---------- 5. faint warm glow behind the leaves ----------
glow = (hsv[:, :, 1] > 18) & (hsv[:, :, 1] < 70) & (hsv[:, :, 2] > 228) & (hsv[:, :, 0] > 18) & (hsv[:, :, 0] < 40)
glow = cv2.morphologyEx(glow.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
glow_col = hexc(np.median(rgb[glow > 0], 0)) if glow.sum() else "#fff6d0"
layers.insert(0, {"kind": "glow", "fill": glow_col, "d": path_of(glow > 0, 800 * K * K, 4, 1.5)})

# ---------- 6. who hangs on whose branch: follow the bark from the trunk out ----------
from skimage.morphology import skeletonize
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
top_plaque = plaques[0]["y"] if plaques else int(0.6 * H)
net = bark.copy(); net[top_plaque - 2:, :] = False
for b in beads: net |= np.hypot(xx - b["x"], yy - b["y"]) < b["r"] + 2 * K
sk = skeletonize(net)
ys_, xs_ = np.nonzero(sk); idx = -np.ones(sk.shape, int); idx[ys_, xs_] = np.arange(len(ys_))
rows, cols_, wts = [], [], []
for dy, dx in [(0, 1), (1, 0), (1, 1), (1, -1)]:
    y2, x2 = ys_ + dy, xs_ + dx; ok = (y2 < H) & (x2 >= 0) & (x2 < W)
    j = np.full(len(ys_), -1); j[ok] = idx[y2[ok], x2[ok]]; mm = j >= 0
    rows += list(np.nonzero(mm)[0]); cols_ += list(j[mm]); wts += [float(np.hypot(dy, dx))] * int(mm.sum())
G = csr_matrix((wts, (rows, cols_)), shape=(len(ys_), len(ys_)))
trunk_top = ((plaques[0]["x"] + plaques[0]["w"] / 2) if plaques else 0.497 * W, top_plaque - 30 * K / 1.642)
from scipy.sparse.csgraph import connected_components
ncomp, comp = connected_components(G, directed=False)
big = np.bincount(comp).argmax()                      # the whole tree is one network; ignore slivers
cand_ = np.nonzero(comp == big)[0]
root = int(cand_[np.argmin((xs_[cand_] - trunk_top[0]) ** 2 + (ys_[cand_] - trunk_top[1]) ** 2)])
Dist, pred = dijkstra(G, directed=False, indices=root, return_predecessors=True)
owner = -np.ones(len(ys_), int)
for bi, b in enumerate(beads):
    inside = (xs_ - b["x"]) ** 2 + (ys_ - b["y"]) ** 2 < (b["r"] + 1) ** 2; owner[inside] = bi
for bi, b in enumerate(beads):
    k = int(np.argmin((xs_ - b["x"]) ** 2 + (ys_ - b["y"]) ** 2)); father = None; steps = 0
    while k != root and k >= 0 and steps < 100000:
        o = owner[k]
        if o >= 0 and o != bi: father = int(o); break
        k = pred[k]; steps += 1
    b["father"] = father
    b["id"] = "b%d" % bi
for b in beads:
    # orange = first generation: they hang straight off the trunk (the founder on the top plaque)
    if b["tone"] == "orange": b["father"] = None
    b["father"] = None if b["father"] is None else "b%d" % b["father"]
roots = sum(1 for b in beads if b["father"] is None)
reach_ok = sum(1 for b in beads if np.isfinite(Dist[int(np.argmin((xs_ - b["x"]) ** 2 + (ys_ - b["y"]) ** 2))]))
print("parents found; medallions hanging straight off the trunk:", roots, " connected to trunk:", reach_ok, "of", len(beads), " root node at", xs_[root], ys_[root])
# canopy silhouette (for growing new branches inside or just past it)
sil = cv2.morphologyEx(((gray < 235) & (np.arange(H)[:, None] < top_plaque)).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((int(30 * K), int(30 * K)), np.uint8))
cnts, _ = cv2.findContours(sil, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
cmax = max(cnts, key=cv2.contourArea)
silhouette = cv2.approxPolyDP(cmax, 2.0, True)[:, 0, :].tolist()

# ---------- medallion ring colour per tone ----------
for L_ in layers: L_.setdefault("opacity", 1)
RING = {"orange": "#440a00", "yellow": "#3b1600", "green": "#0b2200", "teal": "#042202"}   # measured at full size
for b in beads: b["ring"] = RING[b["tone"]]
data = {"w": W, "h": H, "K": round(K, 4), "ringW": 3.4, "bark": [l for l in layers if l["kind"] != "glow"], "glow": [l for l in layers if l["kind"] == "glow"], "leaves": leaves, "beads": beads, "plaques": plaques, "silhouette": silhouette, "trunkTop": [round(trunk_top[0], 1), round(trunk_top[1], 1)]}
open(out_js, "w").write("// traced from " + src.split("/")[-1] + " by tools/vectorize.py\nwindow.TREE_EXACT = " + json.dumps(data, separators=(",", ":")) + ";\n")
print("wrote", out_js, round(len(json.dumps(data)) / 1e6, 2), "MB")
