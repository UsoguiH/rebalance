# Act C, shot 1 (the dot grid and the lens), per unique source frame, film px.
# lattice: dot (i, j) of the 5 x 4 grid sits at (x0 + i * sx, y0 + j * sy); r: the dots' radius; on: which dots show
# lens: the round glass [cx, cy, R] and its mean colour; dark: the dark circle the lens becomes.
from trk import *
import json
ACT = 'C'; k_ = scale(ACT)
def F(x, y): return film_xy(ACT, x, y)
R1 = lambda v: round(float(v), 1)
T, LAT, RAD, ON, LENS, LCOL, DARK = [], [], [], [], [], [], []
last = None; lat = None; lensp = None
for i, t, f in frames(VB, 0, 3.75):
    c8 = crop(ACT, f)
    sm = cv2.resize(c8, (289, 174), interpolation=cv2.INTER_AREA).astype(np.int16)
    if last is not None and np.abs(sm - last).mean() < .3: continue
    last = sm
    c = c8.astype(np.int32); B, G, R = c[..., 0], c[..., 1], c[..., 2]; mx, mn = c.max(2), c.min(2)
    cyan = (B > 170) & (B - R > 50)
    # the dark circle
    dk = None
    if t > 2.9:
        cs, lab = comps(mx < 80, 3000)
        if cs:
            kk, st, cen = max(cs, key=lambda q: q[1][4])
            (cx, cy), rr = cv2.minEnclosingCircle(np.column_stack(np.nonzero(lab == kk)[::-1]).astype(np.float32))
            if st[4] > .6 * np.pi * rr * rr: (fx, fy) = F(cx, cy); dk = [R1(fx), R1(fy), R1(rr * k_)]
    # the lens: neutral-to-cool glass over the warm paper, or (later) the blue-filled disc
    lens = None
    if 0.95 < t < 3.1:
        gl = ((B - R >= 2) & (mn > 120)) | cyan
        gl = cv2.morphologyEx(gl.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
        cs, lab = comps(gl, 1500)
        best = None
        for kk, st, cen in cs:
            x, y, w, h, a = st
            if not (.55 < w / h < 1.8) and not (x == 0 or x + w >= c.shape[1] - 1): continue
            pts = np.column_stack(np.nonzero(lab == kk)[::-1]).astype(np.float32)
            (cx, cy), rr = cv2.minEnclosingCircle(pts)
            if rr < 30 or a < .55 * np.pi * rr * rr and not (x == 0): continue
            sc = abs(rr - lensp[2]) + np.hypot(cx - lensp[0], cy - lensp[1]) * .5 if lensp else -a
            if best is None or sc < best[0]: best = (sc, cx, cy, rr, kk)
        if best:
            _, cx, cy, rr, kk = best; lensp = (cx, cy, rr)
            fx, fy = F(cx, cy); lens = [R1(fx), R1(fy), R1(rr * k_)]
            m = (lab == best[4]) & ~cyan
            LCOL.append('#%02x%02x%02x' % tuple(int(np.median(v[m])) for v in (R, G, B)))
        else: LCOL.append(None)
    else: LCOL.append(None)
    # the dots outside the lens: fit the lattice
    cs, lab = comps(cyan, 6)
    pts = []
    for kk, st, cen in cs:
        x, y, w, h, a = st
        if w > 60 or h > 60: continue
        if lensp and lens and np.hypot(cen[0] - lensp[0], cen[1] - lensp[1]) < lensp[2] + 4: continue
        if dk: continue
        pts.append((cen[0], cen[1], np.sqrt(a / np.pi)))
    rad = None; on = None
    if len(pts) >= 4 and t < 2.95:
        P = np.array(pts)
        if lat is None:                                          # first full view: 5 columns x 4 rows across the dots
            xs, ys = P[:, 0], P[:, 1]
            lat = [xs.min(), ys.min(), (xs.max() - xs.min()) / 4, (ys.max() - ys.min()) / 3]
        x0, y0, sx, sy = lat
        for _ in range(4):
            I = np.round((P[:, 0] - x0) / sx); J = np.round((P[:, 1] - y0) / sy)
            ok = (np.abs(P[:, 0] - (x0 + I * sx)) < .3 * sx) & (np.abs(P[:, 1] - (y0 + J * sy)) < .3 * sy)
            if ok.sum() < 4 or len(np.unique(I[ok])) < 2 or len(np.unique(J[ok])) < 2: break
            sx, x0 = np.polyfit(I[ok], P[ok, 0], 1); sy, y0 = np.polyfit(J[ok], P[ok, 1], 1)
        lat = [x0, y0, sx, sy]
        rad = R1(np.median(P[:, 2]) * k_)
        I = np.round((P[:, 0] - x0) / sx).astype(int); J = np.round((P[:, 1] - y0) / sy).astype(int)
        on = sorted({int(a * 10 + b) for a, b in zip(I, J) if -3 <= a <= 7 and -3 <= b <= 6})
    T.append(round(t, 4))
    if lat is not None and rad is not None:
        (fx, fy) = F(lat[0], lat[1]); LAT.append([R1(fx), R1(fy), R1(lat[2] * k_), R1(lat[3] * k_)])
    else: LAT.append(None)
    RAD.append(rad); ON.append(on); LENS.append(lens); DARK.append(dk)
json.dump({'t': T, 'lat': LAT, 'r': RAD, 'on': ON, 'lens': LENS, 'lc': LCOL, 'dark': DARK},
          open('/tmp/claude-0/s/955908676287/scratchpad/trk/expC1.json', 'w'), separators=(',', ':'))
for j in range(0, len(T), 3): print(T[j], LAT[j], RAD[j], len(ON[j] or []), LENS[j], LCOL[j], DARK[j])
