# Motion capture of the reference video: per frame, the character's capsule (centre, axis angle,
# cap radius a, half straight length c) and its eyes (white areas inside the convex hull).
#
#   ffmpeg -i reference.mp4 frames/f_%04d.png          (60 fps, 1920x884)
#   python3 track.py frames cap.json 44 250
#   python3 solve.py cap.json solved.json 44 250
#   python3 export.py solved.json cap.json ../../motion-data.js
import glob, json, math, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from scipy.spatial import ConvexHull

frames = sorted(glob.glob(sys.argv[1] + '/f_*.png'))
lo, hi = int(sys.argv[3]), int(sys.argv[4])
out = []
prev = None
for idx in range(lo, hi + 1):
    a = np.asarray(Image.open(frames[idx]).convert('RGB')).astype(np.int16)[:, 173:1745]
    s = a.sum(2)
    dark = s < 75
    lab, n = ndi.label(dark)
    rec = {'i': idx}
    if not n:
        out.append(rec); continue
    sizes = ndi.sum(dark, lab, range(1, n + 1))
    best, bs = None, -1
    for k in range(n):
        if sizes[k] < 300: continue
        ys, xs = np.nonzero(lab == k + 1)
        d = 0 if prev is None else math.hypot(xs.mean() - prev[0], ys.mean() - prev[1])
        score = sizes[k] / (1 + (d / 200) ** 2)
        if score > bs: bs, best = score, k + 1
    if best is None:
        out.append(rec); continue
    m = lab == best
    ys, xs = np.nonzero(m)
    pts = np.c_[xs, ys]
    hull = ConvexHull(pts)
    poly = [tuple(map(float, pts[v])) for v in hull.vertices]
    img = Image.new('L', (m.shape[1], m.shape[0]), 0)
    ImageDraw.Draw(img).polygon(poly, fill=1)
    hullm = np.asarray(img).astype(bool) | m
    hy, hx = np.nonzero(hullm)
    cx, cy = hx.mean(), hy.mean()
    dx, dy = hx - cx, hy - cy
    cxx, cyy, cxy = (dx * dx).mean(), (dy * dy).mean(), (dx * dy).mean()
    ang = 0.5 * math.atan2(2 * cxy, cxx - cyy)
    ux, uy = math.cos(ang), math.sin(ang)
    along = dx * ux + dy * uy
    perp = -dx * uy + dy * ux
    L = along.max() - along.min() + 1
    W = perp.max() - perp.min() + 1
    # centre of the extents (more robust than centroid for a capsule)
    ca = (along.max() + along.min()) / 2; cp = (perp.max() + perp.min()) / 2
    ccx, ccy = cx + ca * ux - cp * uy, cy + ca * uy + cp * ux
    # eyes = light pixels inside the hull (excluding anti-aliased rim: erode hull by 2px)
    inner = ndi.binary_erosion(hullm, iterations=2)
    light = (s > 450) & inner
    el, en = ndi.label(light)
    eyes = []
    for k in range(1, en + 1):
        ey, ex = np.nonzero(el == k)
        if len(ex) < 12: continue
        exr, eyr = ex - ccx, ey - ccy
        # principal axis of the eye
        exx, eyy, exy = ((exr - exr.mean()) ** 2).mean(), ((eyr - eyr.mean()) ** 2).mean(), ((exr - exr.mean()) * (eyr - eyr.mean())).mean()
        ea = 0.5 * math.degrees(math.atan2(2 * exy, exx - eyy))
        tr, det = exx + eyy, exx * eyy - exy * exy
        l1 = tr / 2 + math.sqrt(max(0, tr * tr / 4 - det)); l2 = tr / 2 - math.sqrt(max(0, tr * tr / 4 - det))
        eyes.append({'x': round(float(exr.mean()), 2), 'y': round(float(eyr.mean()), 2), 'n': int(len(ex)),
                     'len': round(4 * math.sqrt(l1), 2), 'wid': round(4 * math.sqrt(max(l2, 0)), 2), 'ang': round(ea, 1),
                     'h': int(ey.max() - ey.min() + 1), 'w': int(ex.max() - ex.min() + 1)})
    eyes.sort(key=lambda e: -e['n'])
    eyes = eyes[:2]
    eyes.sort(key=lambda e: e['x'])
    rec.update({'x': round(float(ccx), 2), 'y': round(float(ccy), 2), 'ang': round(math.degrees(ang), 2),
                 'L': round(float(L), 2), 'W': round(float(W), 2), 'area': int(hullm.sum()), 'top': int(hy.min()), 'eyes': eyes})
    prev = (cx, cy)
    out.append(rec)
json.dump(out, open(sys.argv[2], 'w'))
print(len(out))
