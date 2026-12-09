# Act B: fill the frames where a character was lost (covered, overlapped, crossing a card) by following it from the
# frames either side: the search looks only near where it must be, at the size it must have. Run after buildB.py.
#   python3 patchB.py   (rewrites tracks/B.js in place)
from trk import *
import json, re
OUT = '/home/user/rebalance/island-launch/tracks/B.js'
ACT = 'B'; k_ = scale(ACT); YK = 240 * 4.8 / RECT['B'][3]
src = open(OUT).read()
TR = {m.group(1): json.loads(m.group(2)) for m in re.finditer(r'^TRK\.(B\d) = (\{.*\});$', src, re.M)}
def F(x, y): return film_xy(ACT, x, y)
def S(x, y): return x / k_, (y + 36) / YK                      # film → crop px
def R1(v): return round(float(v), 1)
def box(x, y, w, h): (a, b), (c, d) = F(x, y), F(x + w, y + h); return [R1(a), R1(b), R1(c), R1(d)]
def path_str(pts): return 'M' + 'L'.join(f'{a:.1f} {b:.1f}' for a, b in (F(x, y) for x, y in pts)) + 'Z'
MASK = {
    'black': lambda c, mx, mn: mx < 70,
    'orange': lambda c, mx, mn: (c[..., 2] > 215) & (c[..., 1] > 50) & (c[..., 1] < 150) & (c[..., 0] < 70),
    'blue': lambda c, mx, mn: (c[..., 0] > 200) & (c[..., 2] < 90) & (c[..., 1] > 80) & (c[..., 1] < 190),
    'red': lambda c, mx, mn: (c[..., 2] > 190) & (c[..., 1] < 90) & (c[..., 0] > 30) & (c[..., 0] < 130),
}
# (shot, key, colour, window, round?)
JOBS = [('B1', 'ball', 'black', (0.0, 0.2), True), ('B3', 'ball', 'black', (5.56, 7.70), True), ('B4', 'ball', 'black', (8.45, 10.9), True),
        ('B4', 'drop', 'orange', (7.74, 11.7), False), ('B5', 'cloud', 'blue', (12.2, 14.5), False),
        ('B5', 'heart', 'red', (11.9, 14.5), False), ('B5', 'drop', 'orange', (12.25, 14.5), False),
        ('B2', 'cloud', 'blue', (2.40, 4.03), False)]
frames_by_t = {}
for i, t, f in frames(VB, 0, 14.6): frames_by_t[round(t, 4)] = f
def frame_at(t):
    k = min(frames_by_t, key=lambda q: abs(q - t)); return frames_by_t[k] if abs(k - t) < 2e-3 else None
def geom(rec):
    b = rec['box']; return (b[0] + b[2]) / 2, (b[1] + b[3]) / 2, b[2] - b[0], b[3] - b[1]
def detect(f, colour, pred, rnd):
    cx, cy, w, h = pred
    c8 = crop(ACT, f); c = c8.astype(np.int32); mx, mn = c.max(2), c.min(2)
    m = MASK[colour](c, mx, mn)
    sx, sy = S(cx, cy); sw, sh = w / k_, h / YK; R = 1.3 * max(sw, sh) + 25
    H_, W_ = m.shape; win = np.zeros_like(m); y0, y1, x0, x1 = int(max(0, sy - R)), int(min(H_, sy + R)), int(max(0, sx - R)), int(min(W_, sx + R))
    if y1 <= y0 or x1 <= x0: return None
    win[y0:y1, x0:x1] = m[y0:y1, x0:x1]
    cs, lab = comps(win, 20)
    pa = np.pi / 4 * sw * sh
    best = None
    for kk, st, cen in cs:
        edge = st[0] <= 0 or st[1] <= 0 or st[0] + st[2] >= W_ - 1 or st[1] + st[3] >= H_ - 1
        if st[4] < (.03 if edge else .12) * pa or st[4] > 3 * pa: continue
        d = np.hypot(cen[0] - sx, cen[1] - sy)
        if d > (1.25 if edge else .9) * max(sw, sh) + 15: continue
        if best is None or d < best[0]: best = (d, kk, st)
    if best is None: return None
    _, kk, st = best
    comp = (lab == kk).astype(np.uint8)
    cs2, _ = cv2.findContours(comp, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cn = max(cs2, key=cv2.contourArea)
    hull = cv2.convexHull(cn)
    cedge = st[0] <= 0 or st[1] <= 0 or st[0] + st[2] >= W_ - 1 or st[1] + st[3] >= H_ - 1
    if rnd and cedge:                                          # cut by the frame: the whole circle, running off screen
        q = cn.reshape(-1, 2).astype(float)
        q = q[(q[:, 0] > 1) & (q[:, 1] > 1) & (q[:, 0] < W_ - 2) & (q[:, 1] < H_ - 2)]
        A_ = np.column_stack([2 * q[:, 0], 2 * q[:, 1], np.ones(len(q))]); bb = (q ** 2).sum(1)
        (ex, ey, cc), *_ = np.linalg.lstsq(A_, bb, rcond=None); r = max(np.sqrt(cc + ex * ex + ey * ey), max(sw, sh) / 2)
        if st[0] <= 0: ex = q[:, 0].max() - r                  # held by the side that shows
        elif st[0] + st[2] >= W_ - 1: ex = q[:, 0].min() + r
        if st[1] <= 0: ey = q[:, 1].max() - r
        elif st[1] + st[3] >= H_ - 1: ey = q[:, 1].min() + r
        ang = np.linspace(0, 2 * np.pi, 48, endpoint=False)
        pts = np.column_stack([ex + r * np.cos(ang), ey + r * np.sin(ang)])
    elif rnd:
        if cv2.contourArea(hull) < .8 * pa:                    # partly covered: the circle it must be, around what shows
            (ex, ey), er = cv2.minEnclosingCircle(cn); r = max(er, (sw + sh) / 4)
            # pull the centre toward the prediction when the visible part is small
            ex, ey = (ex + sx) / 2, (ey + sy) / 2
            ang = np.linspace(0, 2 * np.pi, 48, endpoint=False)
            pts = np.column_stack([ex + r * np.cos(ang), ey + r * np.sin(ang)])
        else: pts = smooth_contour(hull, 1.3, .4)
    else: pts = smooth_contour(cn, 1.3, .4)
    body = np.zeros_like(comp); cv2.fillPoly(body, [np.round(pts).astype(np.int32).reshape(-1, 1, 2)], 1)
    ba = body.sum()
    eye = (mn > 170) & (body > 0) & ~(comp > 0) if colour != 'black' or True else None
    ec, elab = comps(eye.astype(np.uint8), 6)
    eyes = []
    for e_k, est, ecen in sorted(ec, key=lambda q: -q[1][4])[:2]:
        if est[4] > .12 * ba: continue
        c2, _ = cv2.findContours((elab == e_k).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        eyes.append(path_str(smooth_contour(max(c2, key=cv2.contourArea), 1.0, .3)))
    if rnd and cedge: eyes = []                              # an eye cut by the frame: the film lends it whole ones
    xs, ys = pts[:, 0], pts[:, 1]
    return {'b': path_str(pts), 'y': eyes, 'box': box(xs.min(), ys.min(), xs.max() - xs.min(), ys.max() - ys.min())}
for shot, key, colour, (a, b), rnd in JOBS:
    T = TR[shot]['t']; V = TR[shot][key]; filled = 0
    for sweep in range(6):
        for i in range(len(T)):
            if V[i] is not None or not (a <= T[i] <= b): continue
            before = next((j for j in range(i - 1, -1, -1) if V[j] is not None and T[j] >= a - .05), None)
            after = next((j for j in range(i + 1, len(T)) if V[j] is not None and T[j] <= b + .05), None)
            if before is None and after is None: continue
            if before is not None and after is not None:
                if T[after] - T[before] > .9: continue
                p = (T[i] - T[before]) / (T[after] - T[before]); g0, g1 = geom(V[before]), geom(V[after])
                pred = tuple(u + (v - u) * p for u, v in zip(g0, g1))
                pred = pred[:2] + (max(g0[2], g1[2]), max(g0[3], g1[3]))      # a sliver at the frame edge is not its size
            else:
                j = before if before is not None else after
                if abs(T[j] - T[i]) > .2: continue
                pred = geom(V[j])
            f = frame_at(T[i])
            if f is None: continue
            r = detect(f, colour, pred, rnd)
            if r: V[i] = r; filled += 1
    print(shot, key, 'filled', filled, 'still empty in window', sum(1 for i in range(len(T)) if V[i] is None and a <= T[i] <= b))
js = 'var TRK = window.TRK || {};\n' + ''.join(f'TRK.{n} = {json.dumps(TR[n], separators=(",", ":"))};\n' for n in sorted(TR))
open(OUT, 'w').write(js)
