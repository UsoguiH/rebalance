# Act B, shots 2-5, traced per unique source frame (film px). python3 exportB.py 2|3|4|5
from trk import *
import json, sys
ACT = 'B'; k_ = scale(ACT); C = 4.8 / k_          # source px per cell
SHOT = int(sys.argv[1])
SPAN = {2: (2.15, 4.56), 3: (4.44, 7.75), 4: (7.70, 11.75), 5: (11.30, 14.60)}[SHOT]
def F(x, y): return film_xy(ACT, x, y)
def R1(v): return round(float(v), 1)
def box(x, y, w, h): (a, b), (c, d) = F(x, y), F(x + w, y + h); return [R1(a), R1(b), R1(c), R1(d)]
def path_str(pts): return 'M' + 'L'.join(f'{a:.1f} {b:.1f}' for a, b in (F(x, y) for x, y in pts)) + 'Z'
def solid_of(m):
    cs, _ = cv2.findContours(m.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    if not cs: return None, None
    cn = max(cs, key=cv2.contourArea); s = np.zeros(m.shape, np.uint8); cv2.drawContours(s, [cn], -1, 1, -1); return cn, s
class Blob:
    """one character, followed by continuity; each frame: outline path, eye paths, box"""
    def __init__(self, minA, maxA=1e12, fill=.5, eyecol='white'):
        self.prev = None; self.minA = minA; self.maxA = maxA; self.fill = fill; self.eyecol = eyecol
    def __call__(self, mask, mn, mx, exclude=None, keep=None):
        cs, lab = comps(mask, self.minA)
        best = None
        for kk, st, cen in cs:
            x, y, w, h, a = st
            if a > self.maxA or a / (w * h) < self.fill: continue
            if keep and not keep(st): continue
            if self.prev is None: sc = -a
            else:
                d = np.hypot(cen[0] - self.prev[0], cen[1] - self.prev[1]); rr = abs(np.log(a / self.prev[2]))
                if d > 160 + 1.2 * np.sqrt(self.prev[2]) or rr > 1.4: continue
                sc = d + 120 * rr
            if best is None or sc < best[0]: best = (sc, kk, st, cen)
        if best is None:
            self.miss = getattr(self, 'miss', 0) + 1
            if self.miss > 4: self.prev = None
            return None, None
        self.miss = 0
        _, kk, st, cen = best; self.prev = (cen[0], cen[1], st[4])
        cn, s = solid_of(lab == kk)
        eye = ((mn > 170) if self.eyecol == 'white' else (mx < 80)) & (s > 0) & ~(lab == kk)
        ec, elab = comps(eye.astype(np.uint8), 6)
        eyes = []
        for e_k, est, ecen in sorted(ec, key=lambda q: -q[1][4])[:2]:
            c2, _ = cv2.findContours((elab == e_k).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
            eyes.append(path_str(smooth_contour(max(c2, key=cv2.contourArea), 1.0, .3)))
        x, y, w, h, a = st
        return {'b': path_str(smooth_contour(cn, 1.3, .4)), 'y': eyes, 'box': box(x, y, w, h)}, s
def blur_metric(lum, m, lo=40, hi=200):
    v = lum[m]; v = v[v > lo * .5]
    return R1(100 * np.mean((v > lo) & (v < hi)) / max(np.mean(v > lo), 1e-6)) if len(v) else None

T = []; REC = {}
def put_(n, v): REC.setdefault(n, [None] * (len(T) - 1)); REC[n].append(v)
blobs = {}
last = None
for i, t, f in frames(VB, *SPAN):
    c8 = crop(ACT, f)
    sm = cv2.resize(c8, (289, 174), interpolation=cv2.INTER_AREA).astype(np.int16)
    if last is not None and np.abs(sm - last).mean() < .35: continue
    last = sm
    c = c8.astype(np.int32); Bc, Gc, Rc = c[..., 0], c[..., 1], c[..., 2]
    mx, mn = c.max(2), c.min(2); lum = (Rc * 299 + Gc * 587 + Bc * 114) // 1000
    T.append(round(t, 4)); rec = {}
    blue = (Bc > 200) & (Rc < 90) & (Gc > 80) & (Gc < 190)          # the cloud
    orange = (Rc > 215) & (Gc > 50) & (Gc < 150) & (Bc < 70)
    red = (Rc > 190) & (Gc < 90) & (Bc > 30) & (Bc < 130)
    if SHOT == 2:
        if t < 4.475:
            cb = blobs.setdefault('cloud', Blob(150, fill=.35))
            r_, s = cb(blue, mn, mx); rec['cloud'] = r_
            ink = (lum > 45) & ~(cv2.dilate(s, np.ones((9, 9), np.uint8)) > 0 if s is not None else False)
            ink[:int(15 * C)] = False
            cs, lab = comps(ink, 6)
            keep = np.zeros_like(ink)
            for kk, st, cen in cs:
                if st[3] < 60 * C and st[2] < 70 * C: keep |= lab == kk
            ys, xs = np.nonzero(keep)
            if len(xs) > 40:
                bl = keep & blue
                bxs = np.nonzero(bl.any(0))[0]
                rec['text'] = box(xs.min(), ys.min(), xs.max() - xs.min(), ys.max() - ys.min()) + [int((lum[keep]).sum() // 1000)] + \
                              ([R1(F(bxs.min(), 0)[0]), R1(F(bxs.max(), 0)[0])] if len(bxs) > 3 else [])
        else:
            cb = blobs.setdefault('cloud', Blob(150, fill=.35)); r_, s = cb(blue, mn, mx); rec['cloud'] = r_
    if SHOT == 3:
        dark = mx < 60
        cs, lab = comps(dark, 2000)
        bz = max([q for q in cs if q[1][3] > .3 * q[1][2]], key=lambda q: q[1][2], default=None)   # the lid's bezel: the widest dark frame (not the desk)
        if bz and bz[1][2] > 120 * C:
            x, y, w, h, a = bz[1]; rec['lid'] = box(x, y, w, h)
            # the screen: the bezel's hole
            m = (lab == bz[0]).astype(np.uint8); cn, s = solid_of(m)
            hole = (s > 0) & ~(m > 0); ys, xs = np.nonzero(hole)
            if len(xs) > 100: rec['scr'] = box(xs.min(), ys.min(), xs.max() - xs.min(), ys.max() - ys.min())
        # the notification card: the big near-white rounded rect inside the screen
        wh = (mn > 225) & (mx - mn < 18)
        cs2, lab2 = comps(wh, 400)
        cards = [q for q in cs2 if q[1][2] > 40 * C and q[1][2] > 2.2 * q[1][3] and q[1][1] > 5 * C]
        if cards:
            kk, st, cen = max(cards, key=lambda q: q[1][4]); x, y, w, h, a = st
            rec['card'] = box(x, y, w, h)
            # the input field (light grey bar) and its typed text (dark ink in it)
            reg = c[y:y + h, x:x + w]; rl = lum[y:y + h, x:x + w]
            fld = (np.abs(reg - reg.mean(axis=(0, 1))).sum(2) < 400) & (rl > 205) & (rl < 228)
            fc, flab = comps(fld.astype(np.uint8), 200)
            if fc:
                fk, fst, _ = max(fc, key=lambda q: q[1][2]); fx, fy, fw, fh, _ = fst
                rec['field'] = box(x + fx, y + fy, fw, fh)
                tx = (rl[fy:fy + fh, fx:fx + fw] < 140)
                xs_ = np.nonzero(tx.any(0))[0]
                if len(xs_) > 2: rec['typed'] = [R1(F(x + fx + xs_.min(), 0)[0]), R1(F(x + fx + xs_.max(), 0)[0])]
        b = blobs.setdefault('ball', Blob(80, maxA=40000, fill=.55))
        r_, s = b(dark, mn, mx, keep=lambda st: .6 < st[2] / st[3] < 1.6 and st[2] < 60 * C); rec['ball'] = r_
    if SHOT == 4:
        bub = (Bc > 200) & (Rc > 40) & (Rc < 140) & (Gc > 90) & (Gc < 170)
        dark = mx < 70
        if t < 7.74:
            dark = mx < 60
        d_ = blobs.setdefault('drop', Blob(60, fill=.45))
        r_, s = d_(orange, mn, mx); rec['drop'] = r_
        cs, lab = comps(bub, 300)
        bb = [q for q in cs if q[1][2] > 25 * C and q[1][2] > 1.8 * q[1][3]]
        if bb:
            kk, st, cen = max(bb, key=lambda q: q[1][4]); cn, s = solid_of(lab == kk)
            rec['bub'] = [path_str(smooth_contour(cn, 1.2, .4))] + box(*st[:4])
            wt = (mn > 200) & (s > 0); xs = np.nonzero(wt.any(0))[0]
            if len(xs) > 2: rec['bubtx'] = [R1(F(xs.min(), 0)[0]), R1(F(xs.max(), 0)[0]), int(wt.sum())]
        # the avatar: a ring of bubble blue around a photo, left of the bubble
        ring = [q for q in cs if .7 < q[1][2] / q[1][3] < 1.4 and q[1][2] > 8 * C and q[1][2] < 50 * C and q[1][4] / (q[1][2] * q[1][3]) < .45]
        if ring:
            st = max(ring, key=lambda q: q[1][2])[1]; rec['av'] = box(*st[:4])
        # the black one: solid, round, never the avatar's photo
        avb = rec.get('av')
        def keepb(st):
            if not (.55 < st[2] / st[3] < 1.8 and st[2] < 80 * C and st[4] > .6 * st[2] * st[3]): return False
            if avb:
                (x0, y0), (x1, y1) = F(st[0], st[1]), F(st[0] + st[2], st[1] + st[3])
                if x1 > avb[0] - 20 and x0 < avb[2] + 20 and y1 > avb[1] - 20 and y0 < avb[3] + 20: return False
            return True
        b = blobs.setdefault('ball', Blob(60, maxA=60000, fill=.5))
        r_, s = b(dark, mn, mx, keep=keepb); rec['ball'] = r_ if t > 8.5 else None
        # the document: small blue-outlined icon (thin strokes), not the bubble / ring
        dm = cv2.dilate((bub | blue).astype(np.uint8), np.ones((5, 5), np.uint8)); dcs, dlab = comps(dm, 30)
        doc = [q for q in dcs if 2.5 * C < q[1][2] < 18 * C and 2.5 * C < q[1][3] < 18 * C]
        if rec.get('av'): doc = [q for q in doc if not (F(*q[2])[0] > rec['av'][0] - 10 and F(*q[2])[0] < rec['av'][2] + 10 and F(*q[2])[1] > rec['av'][1] - 10 and F(*q[2])[1] < rec['av'][3] + 10)]
        if rec.get('bub'): doc = [q for q in doc if not (rec['bub'][1] - 10 < F(*q[2])[0] < rec['bub'][3] + 10 and rec['bub'][2] - 10 < F(*q[2])[1] < rec['bub'][4] + 10)]
        if doc:
            kk, st, cen = max(doc, key=lambda q: q[1][4])
            ys, xs = np.nonzero(dlab == kk)
            (rx, ry), (rw, rh), ra = cv2.minAreaRect(np.column_stack([xs, ys]).astype(np.float32))
            cx, cy = F(rx, ry); rec['doc'] = [R1(cx), R1(cy), R1(rw * k_), R1(rh * k_), R1(ra)]
        # the file card: a white rounded rect below the bubble
        wh = (mn > 236) & (mx - mn < 14)
        cs2, lab2 = comps(wh, 300)
        cards = [q for q in cs2 if q[1][2] > 20 * C and q[1][2] > 1.8 * q[1][3] and q[1][3] > 5 * C]
        if cards:
            kk, st, cen = max(cards, key=lambda q: q[1][4]); rec['file'] = box(*st[:4])
        rec['bg'] = int(np.median(lum[:20, :20]))
        rec['blur'] = blur_metric(lum, (lum < 200) | (lum > 0))
    if SHOT == 5:
        wtx = (mn > 60) & (mx - mn < 40)
        ys, xs = np.nonzero(wtx)
        if len(xs) > 200:
            rec['word'] = box(np.percentile(xs, .2), np.percentile(ys, .2), np.percentile(xs, 99.8) - np.percentile(xs, .2), np.percentile(ys, 99.8) - np.percentile(ys, .2))
            rec['wv'] = R1(np.percentile(lum[wtx], 95))
            rec['blur'] = blur_metric(lum, lum > 25, 40, 200)
        for n, m, mi in (('heart', red, 60), ('cloud', blue, 60), ('drop', orange, 60)):
            b = blobs.setdefault(n, Blob(mi, fill=.35)); r_, s = b(m, mn, mx); rec[n] = r_
        bk = (mx < 7) & (lum < 7)
        b = blobs.setdefault('ball', Blob(60, maxA=200000, fill=.55)); r_, s = b(bk, mn, mx, keep=lambda st: .6 < st[2] / st[3] < 1.7)
        rec['ball'] = r_ if t > 12.9 else None
        rec['bg'] = int(np.median(lum[:20, :20]))
    for n in set(REC) | set(rec): put_(n, rec.get(n))
for n in REC: REC[n] += [None] * (len(T) - len(REC[n]))
json.dump({'t': T, **REC}, open(f'/tmp/claude-0/s/955908676287/scratchpad/trk/expB{SHOT}.json', 'w'), separators=(',', ':'))
print(SHOT, len(T), {n: sum(v is not None for v in REC[n]) for n in REC})
