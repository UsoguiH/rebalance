# Act B: clean the traced shots (expB1..5) into tracks/B.js. Extra per-frame measurements read from the video here:
# the background gradient (shots 1, 4), the blur radius of the chat → "Bloubs" transition, the white flash after the dive,
# and the giant cloud that wipes to the laptop.
from trk import *
import json, os
ACT = 'B'; k_ = scale(ACT); C = 4.8 / k_
D = '/tmp/claude-0/s/955908676287/scratchpad/trk/'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tracks', 'B.js')
def F(x, y): return film_xy(ACT, x, y)
def R1(v): return round(float(v), 1)
def box(x, y, w, h): (a, b), (c, d) = F(x, y), F(x + w, y + h); return [R1(a), R1(b), R1(c), R1(d)]
def path_str(pts): return 'M' + 'L'.join(f'{a:.1f} {b:.1f}' for a, b in (F(x, y) for x, y in pts)) + 'Z'
L = lambda n: json.load(open(D + f'expB{n}.json'))
CELL = 4.8

def sigma_of(lum):
    """Gaussian blur radius (film px) from the steepest edges: a blurred step of contrast c has peak slope c / (σ√2π)"""
    l = cv2.GaussianBlur(lum.astype(np.float32), (0, 0), .8)
    gx, gy = cv2.Sobel(l, cv2.CV_32F, 1, 0, ksize=3) / 8, cv2.Sobel(l, cv2.CV_32F, 0, 1, ksize=3) / 8
    g = np.hypot(gx, gy); c = np.percentile(l, 99.5) - np.percentile(l, .5)
    if c < 25: return None
    gm = np.percentile(g, 99.7)
    s = c / (gm * np.sqrt(2 * np.pi))
    return R1(max(0., np.sqrt(max(s * s - 1.0, 0))) * k_)          # minus the native softness, in film px

def bg3(c):
    """the background as three vertical stops, from the left/right margins"""
    out = []
    for fy in (.04, .5, .96):
        y = int(fy * (c.shape[0] - 1)); row = np.concatenate([c[max(0, y - 2):y + 3, 2:14], c[max(0, y - 2):y + 3, -14:-2]], 1).reshape(-1, 3)
        b, g, r = np.median(row, 0); out.append('#%02x%02x%02x' % (int(r), int(g), int(b)))
    return out

# ---------------------------------------------------------------- video passes
extra = {'bg1': {}, 'bg4': {}, 'sg': {}, 'flash': {}, 'giant': {}, 'word': {}}
for i, t, f in frames(VB, 0, 14.6):
    c = crop(ACT, f); ci = c.astype(np.int32); mx, mn = ci.max(2), ci.min(2)
    lum = (ci[..., 2] * 299 + ci[..., 1] * 587 + ci[..., 0] * 114) // 1000
    tk = round(t, 4)
    if t < 2.12: extra['bg1'][tk] = bg3(c)
    if 2.12 <= t < 2.32:                                            # the white shapes left of the eyes as the dive goes black
        cs, lab = comps(mn > 150, 40); ps = []
        for kk, st, cen in cs:
            cn, _ = cv2.findContours((lab == kk).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
            ps.append(path_str(smooth_contour(max(cn, key=cv2.contourArea), 1.2, .4)))
        extra['flash'][tk] = ps
    if 4.25 <= t < 4.56:                                            # the giant cloud: the biggest blue thing, eyes inside it
        Bc, Gc, Rc = ci[..., 0], ci[..., 1], ci[..., 2]
        blue = (Bc > 200) & (Rc < 90) & (Gc > 80) & (Gc < 190)
        cs, lab = comps(blue, 2000)
        if cs:
            kk, st, cen = max(cs, key=lambda q: q[1][4])
            hull = np.zeros(blue.shape, np.uint8); cv2.fillPoly(hull, [cv2.convexHull(np.column_stack(np.nonzero(lab == kk)[::-1]).astype(np.int32))], 1)
            body = (lab == kk) | ((mn > 170) & (hull > 0))             # an eye cut by the frame edge is still inside the body
            cs, lab = comps(body, 2000); kk, st, cen = max(cs, key=lambda q: q[1][4])
            cn, _ = cv2.findContours((lab == kk).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
            cn = max(cn, key=cv2.contourArea); s = np.zeros(blue.shape, np.uint8); cv2.drawContours(s, [cn], -1, 1, -1)
            ec, elab = comps(((mn > 170) & (s > 0) & ~blue).astype(np.uint8), 30); eyes = []
            for e_k, est, ecen in sorted(ec, key=lambda q: -q[1][4])[:2]:
                c2, _ = cv2.findContours((elab == e_k).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
                eyes.append(path_str(smooth_contour(max(c2, key=cv2.contourArea), 1.0, .3)))
            extra['giant'][tk] = {'b': path_str(smooth_contour(cn, 1.5, .5)), 'y': eyes, 'box': box(*st[:4])}
        else: extra['giant'][tk] = None
    if 7.70 <= t < 11.80: extra['bg4'][tk] = bg3(c)
    if 11.0 <= t < 12.6: extra['sg'][tk] = sigma_of(lum)
    if t > 11.6:                                                    # the word, from its letters only (no character's eyes)
        cs, lab = comps((mn > 60) & (mx - mn < 40), 1500)
        cs = [q for q in cs if q[1][3] > 40]
        if cs:
            x0 = min(q[1][0] for q in cs); y0 = min(q[1][1] for q in cs); x1 = max(q[1][0] + q[1][2] for q in cs); y1 = max(q[1][1] + q[1][3] for q in cs)
            extra['word'][tk] = box(x0, y0, x1 - x0, y1 - y0)

def near(dct, t):
    if not dct: return None
    k = min(dct, key=lambda q: abs(q - t)); return dct[k] if abs(k - t) < .02 else None

# ---------------------------------------------------------------- shot 1: the wordmark
d = L(1); T1 = d['t']; N = len(T1)
ball = [b if b else None for b in d['ball']]
G, Bg, Tg = [], [], []
for j, t in enumerate(T1):
    g = d['gl'][j]; gr, b_, tt = g.get('grok'), g.get('B'), g.get('t')
    bb = ball[j]['box'] if ball[j] else None
    if gr:
        x0, y0, x1, y1, o, n = gr; h = y1 - y0
        if t < .11: gr = None
        elif t < 1.8 and h > 30 * CELL:                                 # merged with the ball: its right edge and the last height hold
            pv = next((q for q in reversed(G) if q), None)
            gr = [x1 - (pv[2] - pv[0]), y0, x1, y0 + (pv[3] - pv[1]), o, n] if pv else None
    if gr and t > .47:
        x0, y0, x1, y1, o, n = gr; h = y1 - y0
        if (x1 - x0) / h > 3.0:                                         # "Grok" merged with its "B"
            if b_ is None or b_[2] - b_[0] < .5 * h: b_ = [x1 - .82 * h, y0, x1, y1, 1, 1]
            gr = [x0, y0, x0 + 2.69 * h, y1, o, n]
    if b_ and gr:
        h = gr[3] - gr[1]
        if b_[3] - b_[1] < .6 * h: b_ = None                            # an eye or a fragment, not the letter
        elif bb and b_[0] > (bb[0] + bb[2]) / 2: tt, b_ = b_, None      # right of the ball: that is the "t"
        elif b_[2] - b_[0] > 1.0 * h: b_ = [b_[0], b_[1], b_[0] + .82 * h, b_[3], b_[4], 1]   # merged with the ball
    if tt and gr:
        h = gr[3] - gr[1]
        if tt[2] - tt[0] > .62 * h: tt = [tt[2] - .47 * h] + tt[1:]
    G.append([R1(v) for v in gr[:5]] if gr else None); Bg.append([R1(v) for v in b_[:5]] if b_ else None); Tg.append([R1(v) for v in tt[:5]] if tt else None)
# the "B" before its letters arrive and while it hides behind the merge: right of "Grok" by 1.12 h
for j, t in enumerate(T1):
    if t > .47 and Bg[j] is None and G[j]:
        x0, y0, x1, y1, o = G[j]; h = y1 - y0
        po = next((Bg[q][4] for q in range(j - 1, -1, -1) if Bg[q]), 1)
        if t < 1.9: Bg[j] = [R1(x1 + 1.12 * h - .82 * h), y0, R1(x1 + 1.12 * h), y1, po]
    if Tg[j] is None and t > 1.38 and t < 1.5 and Bg[j]:                 # the "t" hidden in the merged blob at the bounce
        pr = next(Tg[q] for q in range(j - 1, -1, -1) if Tg[q]); Tg[j] = pr
# the ball while it hides in the merge: hold
for j in range(N):
    if ball[j] is None and 1.38 < T1[j] < 1.5: ball[j] = ball[j - 1]
flash = [near(extra['flash'], t) if t >= 2.12 else None for t in T1]
B1 = {'t': T1, 'ball': ball, 'g': G, 'B': Bg, 'u': Tg, 'flash': flash, 'bg': [near(extra['bg1'], t) for t in T1]}
# flash frames past the shot's last measured frame
for tk in sorted(extra['flash']):
    if tk > T1[-1] + .001:
        for kk in B1:
            if kk == 't': B1['t'].append(tk)
            elif kk == 'flash': B1['flash'].append(extra['flash'][tk])
            else: B1[kk].append(None)

# ---------------------------------------------------------------- shot 2: words on black, the cloud, the giant wipe
d = L(2); T2 = d['t']
txt = []
for j, t in enumerate(T2):
    v = d['text'][j]
    if v is None or t > 4.35 or v[0] < 40 * CELL or t < 2.3: txt.append(None); continue
    txt.append([R1(q) for q in v[:4]] + ([R1(v[5]), R1(v[6])] if len(v) > 6 else []))
cl = [c_ if (c_ and t < 4.2) else None for t, c_ in zip(T2, d['cloud'])]
for j, t in enumerate(T2):
    if t >= 4.25: cl[j] = near(extra['giant'], t)
for tk in sorted(extra['giant']):
    if tk > T2[-1] + .001 or not any(abs(tk - q) < .002 for q in T2):
        if tk > 4.25:
            T2.append(tk); cl.append(extra['giant'][tk]); txt.append(None)
o = sorted(range(len(T2)), key=lambda q: T2[q]); T2 = [T2[q] for q in o]; cl = [cl[q] for q in o]; txt = [txt[q] for q in o]
B2 = {'t': T2, 'cloud': cl, 'tx': txt}

# ---------------------------------------------------------------- shot 3: the laptop
d = L(3); T3 = d['t']; lap, card, bl, typ, field = [], [], [], [], []
CX = 188.9 * CELL
for j, t in enumerate(T3):
    li = d['lid'][j]
    if li and t > 4.5:
        if t < 5.55: lap.append([R1((li[0] + li[2]) / 2), R1(li[1]), R1(li[2] - li[0])])
        else: lap.append([R1(CX), R1(li[1]), R1(2 * (li[2] - CX))])
    else: lap.append(None)
    ca = d['card'][j]
    card.append([R1(v) for v in ca] if (ca and ca[1] < 150 * CELL and t > 4.85) else None)
    bl.append(d['ball'][j] if (d['ball'][j] and t > 5.35) else None)
    fi = d['field'][j]
    field.append([R1(v) for v in fi] if fi and ca and fi[3] - fi[1] > 8 * CELL and t > 5.0 else None)
# typed: rides the ball while it is in the field, then the rest fades in by 6.52; erased right to left from 7.3
X0T, X1T = 103.8 * CELL, 151.9 * CELL
f = 0.
for j, t in enumerate(T3):
    if t < 6.12: f = 0.
    elif t < 6.40 and bl[j]: f = max(f, min(1, (sum(bl[j]['box'][0::2]) / 2 - X0T) / (X1T - X0T)))
    elif t < 7.25: f = min(1., max(f, f + (1 - f) * min(1, (t - 6.40) / .12)))
    else:
        ty = d['typed'][j]; f = min(f, max(0., (ty[1] - X0T) / (X1T - X0T))) if ty else 0.
    typ.append(R1(f * 100) / 100)
B3 = {'t': T3, 'lap': lap, 'card': card, 'ball': bl, 'f': typ, 'field': field}

# ---------------------------------------------------------------- shot 4: the chat
d = L(4); T4 = d['t']
B4 = {'t': T4, 'ball': [b if (b and t > 7.74) else None for b, t in zip(d['ball'], T4)], 'drop': d['drop'], 'bub': d['bub'], 'tx': d['bubtx'],
      'av': d['av'], 'doc': d['doc'], 'file': d['file'], 'bg': [near(extra['bg4'], t) for t in T4], 'sg': [near(extra['sg'], t) for t in T4]}

# ---------------------------------------------------------------- shot 5: "Bloubs"
d = L(5); T5 = d['t']
wd = []
for j, t in enumerate(T5):
    w = d['word'][j]
    w = near(extra['word'], t) or w
    wd.append([R1(v) for v in w] + [d['wv'][j]] if (w and t > 11.62) else None)
B5 = {'t': T5, 'w': wd, 'sg': [near(extra['sg'], t) for t in T5], 'heart': d['heart'], 'cloud': d['cloud'], 'drop': d['drop'],
      'ball': d['ball'], 'bg': d['bg']}

js = 'var TRK = window.TRK || {};\n' + ''.join(f'TRK.{n} = {json.dumps(v, separators=(",", ":"))};\n' for n, v in
                                              (('B1', B1), ('B2', B2), ('B3', B3), ('B4', B4), ('B5', B5)))
open(OUT, 'w').write(js)
print('wrote', OUT, len(js) // 1024, 'KB')
for n, v in (('B1', B1), ('B2', B2), ('B3', B3), ('B4', B4), ('B5', B5)):
    print(n, len(v['t']), {k: sum(q is not None for q in a) for k, a in v.items() if k != 't'})
print('sigma', {k: v for k, v in sorted(extra['sg'].items()) if k > 11.1})
