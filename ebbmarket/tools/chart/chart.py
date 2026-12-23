"""Draws the harbour chart she carries, on the real plan of the street: python3 tools/chart/chart.py fonts_dir out.jpg
1536 x 2280. A place at (s, t) in the street lies at X(s,t), Y(s,t); src/ui/places.ts uses the same two lines."""
import sys, pathlib, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
F = pathlib.Path(sys.argv[1]); W, H = 1536, 2280; Q = 2; R = np.random.default_rng(12); K = 30.0; X0, Y0 = 846.0, 1790.0
def at(s, t):
    k = -.0052 * max(0, s - 12); l = np.hypot(1, k); x = -.0026 * max(0, s - 12) ** 2 + t / l; z = -s + t * k / l; return X0 + x * K, Y0 + z * K
ink = np.zeros((H * Q, W * Q), 'f4'); red = np.zeros_like(ink); PAPER = np.zeros((H, W, 3), 'f4')
def noise(c, h=H, w=W, seed=None): r = np.random.default_rng(seed) if seed is not None else R; return cv2.resize(r.random((h // c + 3, w // c + 3)).astype('f4'), (w, h), interpolation=cv2.INTER_CUBIC)
def pen(p, w=2.2, dark=.85, wob=1.1, layer=None, close=False, taper=True):
    """A drawn line: it wanders, swells and runs a little dry."""
    p = np.asarray(p, 'f4'); p = np.vstack([p, p[:1]]) if close else p; d = np.hypot(*np.diff(p, axis=0).T); L = np.r_[0, np.cumsum(d)]
    if L[-1] < 1: return
    n = max(2, int(L[-1] / 5)); u = np.linspace(0, L[-1], n); q = np.stack([np.interp(u, L, p[:, 0]), np.interp(u, L, p[:, 1])], 1); k = max(2, n // 9 + 2); q += np.stack([np.interp(np.linspace(0, 1, n), np.linspace(0, 1, k), R.normal(0, wob, k)) for _ in (0, 1)], 1)
    lay = ink if layer is None else layer; ws = w * (1 + .35 * np.interp(np.linspace(0, 1, n), np.linspace(0, 1, k), R.normal(0, 1, k))); 
    if taper: ws *= np.clip(np.minimum(np.linspace(0, 1, n), np.linspace(1, 0, n)) * 8 + .45, 0, 1)
    q = np.round(q * Q * 16).astype(int)
    for a, b, v in zip(q[:-1], q[1:], ws): cv2.line(lay, tuple(int(i) for i in a), tuple(int(i) for i in b), float(dark), max(1, int(round(v * Q))), cv2.LINE_AA, 4)
def arcp(cx, cy, rx, ry=None, a=0, b=360, n=60): ry = rx if ry is None else ry; t = np.radians(np.linspace(a, b, n)); return np.stack([cx + np.cos(t) * rx, cy + np.sin(t) * ry], 1)
def hatch(poly, gap=6, ang=45, w=1.1, dark=.5, wob=.8, layer=None):
    poly = np.asarray(poly, 'f4'); c, s = np.cos(np.radians(ang)), np.sin(np.radians(ang)); u = poly @ np.array([c, s]); v = poly @ np.array([-s, c]); n = len(poly)
    for h in np.arange(v.min() + gap * R.random(), v.max(), gap):
        xs = sorted(u[i] + (h - v[i]) / (v[(i + 1) % n] - v[i]) * (u[(i + 1) % n] - u[i]) for i in range(n) if (v[i] - h) * (v[(i + 1) % n] - h) < 0)
        for a, b in zip(xs[::2], xs[1::2]): pen([(a * c - h * s, a * s + h * c), (b * c - h * s, b * s + h * c)], w, dark, wob, layer)
def wash(poly, col, amt=.6, blur=2.0, layer=None):
    """Water colour: uneven inside, darker where it dried at the edge."""
    m = np.zeros((H, W), 'f4'); [cv2.fillPoly(m, [np.round(np.asarray(p) * 16).astype('i4')], 1., cv2.LINE_AA, 4) for p in (poly if isinstance(poly, list) else [poly])]; dx, dy = (noise(26) - .5) * 9, (noise(26) - .5) * 9; y, x = np.mgrid[0:H, 0:W].astype('f4'); m = cv2.GaussianBlur(cv2.remap(m, x + dx, y + dy, cv2.INTER_LINEAR), (0, 0), blur); e = np.clip(m - cv2.GaussianBlur(m, (0, 0), 7), 0, 1); a = m * (.55 + .7 * noise(60) + .25 * noise(12)) * amt + e * amt * .75; PAPER[:] = PAPER + a[..., None] * (1 - np.array(col)) * 1.0
def text(s, x, y, size, font='fell-i.ttf', dark=.9, rot=0, track=0, layer=None, anchor='mm'):
    f = ImageFont.truetype(str(F / font), size * Q); wd = [f.getlength(c) + track * Q for c in s]; w = int(sum(wd)); im = Image.new('L', (w + 60, size * Q * 2)); d = ImageDraw.Draw(im); px = 30
    for c, q in zip(s, wd): d.text((px, size * Q), c, 255, font=f, anchor='lm'); px += q
    im = im.rotate(rot, Image.BICUBIC, expand=True); a = np.asarray(im).astype('f4') / 255; h, w2 = a.shape; ox = int(x * Q - (w2 / 2 if anchor == 'mm' else 30)); oy = int(y * Q - h / 2); lay = ink if layer is None else layer; y0, x0 = max(0, oy), max(0, ox); sub = lay[y0:oy + h, x0:ox + w2]; a = a[y0 - oy:y0 - oy + sub.shape[0], x0 - ox:x0 - ox + sub.shape[1]]; np.maximum(sub, a * dark, out=sub)
SEA, MUD, STONE, ROOF, ROOF2, OCHRE, CORAL, GREEN = (.36, .58, .58), (.72, .60, .42), (.80, .70, .54), (.70, .38, .26), (.62, .50, .38), (.86, .66, .34), (.82, .34, .24), (.50, .58, .40)
# ---- water and the drained basin
quay = [at(s, -6.4) for s in np.linspace(-17, 52, 40)]; gx, gy = 330, 300
basin = quay + [(700, 250), (gx + 120, 262), (gx - 190, 262), (40, 330), (-20, 700), (-20, 2300), (at(-17, -6.4)[0], 2300)]; wash(np.array(basin), MUD, .30, 3)
chan = np.array([(330, 262), (300, 420), (390, 600), (330, 800), (180, 980), (230, 1190), (420, 1330), (440, 1500), (330, 1690), (380, 1880), (300, 2300)], 'f4'); t = np.linspace(0, 10, 120); cx, cy = np.interp(t, np.arange(11), cv2.GaussianBlur(chan, (1, 3), 0)[:, 0]), np.interp(t, np.arange(11), chan[:, 1]); cx = cv2.GaussianBlur(cx.reshape(-1, 1).astype('f4'), (1, 31), 0).ravel(); cy = np.linspace(262, 2300, 120)
for k, (hw, am) in enumerate(((150, .22), (98, .30), (52, .42))):
    wv = hw * (1 + .22 * np.sin(cy / 90 + k) + .12 * np.sin(cy / 37)); poly = np.r_[np.stack([cx - wv, cy], 1), np.stack([cx + wv, cy], 1)[::-1]]; wash(np.clip(poly, [-20, 0], [590, 2400]), SEA, am, 3); pen(np.stack([cx - wv, cy], 1), 1.3, .55, 1); pen(np.stack([np.minimum(cx + wv, 600), cy], 1), 1.3, .55, 1)
    if k == 0: [pen(np.stack([cx + sg * (wv + 9 + 7 * j), cy], 1)[::3], .9, .22, 1.5) for sg in (-1, 1) for j in range(3)]
wash(np.array([(-20, -20), (1560, -20), (1560, 120), (1180, 170), (760, 206), (560, 236), (-20, 262)]), SEA, .62, 4)
for j in range(9): xs = np.arange(-10, 1546, 14); yy = 236 - 17 * j + 16 * np.sin(xs / 210) * (1 - j / 14) - np.clip((xs - 560) / 1000, 0, 1) * 96 + 2.2 * np.sin(xs / 9 + j); keep = yy > 14; pen(np.stack([xs, yy], 1)[keep], 1.0, .42 - .035 * j, .8)
# ---- the tide gates
for sx in (-150, 150): x = gx + sx; b = [(x - 34, 330), (x - 30, 176), (x + 30, 176), (x + 34, 330)]; wash(np.array(b), STONE, .55); pen(b, 2.6, .9, 1, close=True); hatch([(x, 330), (x, 176), (x + 30, 176), (x + 34, 330)], 5, 90, 1, .5); pen([(x - 40, 176), (x - 36, 158), (x + 36, 158), (x + 40, 176)], 2.4, .9, .8, close=True); [pen([(x - 32, yy), (x + 32, yy)], 1, .45, .6) for yy in range(196, 330, 17)]; pen(arcp(x, 158, 20, 24, 180, 360), 2, .85); pen([(x, 134), (x, 112)], 1.8, .85)
gate = [(gx - 116, 322), (gx - 116, 196), (gx + 116, 196), (gx + 116, 322)]; wash(np.array(gate), ROOF2, .7); pen(gate, 2.6, .9, 1, close=True); [pen([(x, 196), (x, 322)], 1.8 if i % 2 else 1, .7, .8) for i, x in enumerate(np.linspace(gx - 96, gx + 96, 9))]; [pen([(gx - 116, y), (gx + 116, y)], 1.6, .7, .8) for y in (226, 262, 296)]; hatch(gate, 7, 30, .9, .28); text('THE GREAT GATES', gx, 356, 25, 'fell.ttf', .9, track=3); text('hold the sea till the third bell', gx, 384, 21, 'fell-i.ttf', .7)
# ---- soundings, wreck, weed, mooring rings
for _ in range(170):
    x, y = R.uniform(30, 640), R.uniform(420, 2020); c = np.interp(y, cy, cx); d = abs(x - c)
    if x > at((Y0 - y) / K, -6.4)[0] - 36: continue
    text(str(max(0, int(round(np.interp(d, [0, 60, 160, 260], [11, 7, 2, 0]) + R.normal(0, .7))))), x, y, 17, 'fell-i.ttf', .45)
def boat(x, y, a, L=60):
    c, s = np.cos(a), np.sin(a); T = lambda p: [(x + u * c - v * s, y + u * s + v * c) for u, v in p]; o = T([(-L, 0), (-L * .7, -L * .26), (0, -L * .33), (L * .7, -L * .2), (L, 0), (L * .7, L * .2), (0, L * .33), (-L * .7, L * .26)]); wash(np.array(o), ROOF2, .5); pen(o, 2, .85, .8, close=True); pen(T([(-L * .9, 0), (L * .9, 0)]), 1.1, .6); [pen(T([(u * L, -.30 * L), (u * L * 1.02, .30 * L)]), 1.1, .6) for u in (-.55, -.2, .15, .5)]
boat(150, 720, .7, 62); boat(212, 770, 1.2, 30); boat(505, 1010, -.5, 40); boat(120, 1540, 2.0, 46); boat(500, 1770, .3, 34); text('wreck of the Patient Jane', 150, 806, 20, 'fell-i.ttf', .75, 8)
for _ in range(26): x, y = R.uniform(40, 590), R.uniform(560, 2000); [pen([(x + i * 4, y), (x + i * 4 + R.normal(0, 3), y - R.uniform(8, 18))], 1.2, .5, .6) for i in range(-1, 3)]
text('THE BASIN', 300, 1105, 62, 'fell.ttf', .8, 74, 16); text('dry at ebb; soft mud, hold the chains', 392, 1090, 23, 'fell-i.ttf', .7, 74)
# ---- the quay and the street
kerb = lambda t: [at(s, t) for s in np.linspace(-15.6, 47, 60)]; road = np.array(kerb(-6.4) + kerb(3.75)[::-1]); wash(road, OCHRE, .34); pen(kerb(-6.4), 4.4, .95, .8); pen(kerb(-6.05), 1.4, .7, .8); pen(kerb(-3.35), 1.0, .4, .7); pen(kerb(2.72), 1.0, .45, .7)
for s in np.arange(-15, 47, 1.1): pen([at(s, -6.4), at(s, -6.05)], 1, .5, .4)
for s in np.arange(-15, 47, 3.7): a = at(s, -6.75); pen(arcp(*a, 5), 1.3, .7, .4)
for _ in range(620): s, t0 = R.uniform(-15, 46), R.uniform(-3.2, 2.6); x, y = at(s, t0); pen(arcp(x, y, 4.2, 3, 200, 200 + R.uniform(90, 190), 8), .9, .30, .5)
for s in np.arange(-13.5, 2, 1.5): pen([at(s, -6.4), (at(s, -6.4)[0] - 20 - 10 * R.random(), at(s, -6.4)[1] + 4)], 1.1, .45, .6)
R = np.random.default_rng(6)
for s0 in (-.4, 4.1, 9.6, 14.6, 30.6):   # market stalls under striped cloth, where they stand
    p = [at(s0 - 1.3, -5.0), at(s0 + 1.3, -5.0), at(s0 + 1.3, -3.4), at(s0 - 1.3, -3.4)]; hatch([(x + 7, y + 8) for x, y in p], 3.4, 45, 1.1, .5); cv2.fillPoly(ink, [np.round(np.array(p) * Q).astype('i4')], 0.); wash(np.array(p), CORAL if s0 in (4.1, 14.6) else (.42, .56, .52), .7); pen(p, 2.2, .9, .6, close=True); [pen([at(s0 - 1.3 + .43 * i, -5.0), at(s0 - 1.3 + .43 * i, -3.4)], 1.3, .6, .4) for i in range(1, 6)]
for ps, pt, a, b in ((3.4, -1.2, 1.5, .55), (8.2, .9, 1.9, .5), (11.6, -2.4, 1.7, .9), (15.4, .2, 1.3, .6), (21.5, -1, 2.2, .8), (27, 1.1, 1.6, .55), (-4.5, .4, 1.6, .6)): c = at(ps, pt); q = arcp(*c, b * K, a * K * .8, 0, 360, 24) + R.normal(0, 3, (24, 2)); wash(q, SEA, .5); pen(q, 1.1, .5, .6, close=True)
text('SALTSIDE', *at(-7.3, -.2), 44, 'fell.ttf', .95, 90, 13); text('SALTSIDE', *at(33.5, -.6), 34, 'fell.ttf', .8, 83, 10)
# ---- houses: roofs from above, lit from the upper left
def house(s, side, w, d, col, gable=True, jut=0):
    f = 3.75 if side > 0 else -4.0; f2 = f - side * jut; p = [at(s - w / 2, f2), at(s + w / 2, f2), at(s + w / 2, f + side * d), at(s - w / 2, f + side * d)]; sh = [(x + 11, y + 13) for x, y in p]; hatch(sh, 4, 45, 1.2, .55); q = np.round(np.array(p) * Q).astype('i4'); cv2.fillPoly(ink, [q], 0.); wash(np.array(p), col, .72); pen(p, 2.6, .95, .9, close=True); c = lambda u, v: tuple(np.array(p[0]) * (1 - u) * (1 - v) + np.array(p[1]) * u * (1 - v) + np.array(p[2]) * u * v + np.array(p[3]) * (1 - u) * v)
    if gable: pen([c(0, .5), c(1, .5)], 2, .9, .7); hatch([c(0, .5), c(1, .5), c(1, 1), c(0, 1)] if side > 0 else [c(0, 0), c(1, 0), c(1, .5), c(0, .5)], 5, 0 if False else 2, 1, .42); [pen([c(u, .04), c(u, .46)], .9, .30, .6) for u in np.arange(.06, 1, .075)]
    else: pen([c(.07, .1), c(.93, .1), c(.93, .9), c(.07, .9)], 1.2, .6, .7, close=True); hatch([c(.07, .1), c(.93, .1), c(.93, .9), c(.07, .9)], 9, 45, .8, .25)
    a, b = c(.28, .72); pen(arcp(a, b, 7, 7), 2, .95, .4); pen(arcp(a, b, 3, 3), 1.6, .95, .3)
    return c
R = np.random.default_rng(4)
for s0, w in ((-16.8, 5.4), (33.0, 6.2), (39.6, 6.4), (45.6, 5)): house(s0, 1, w, 6, ROOF2)
for a in ((-10.8, 1, 6.4, 6, ROOF2, False), (-4.7, 1, 5.8, 6, ROOF), (1.4, 1, 6.4, 6, (.36, .55, .48)), (9.3, 1, 6, 6, ROOF, True, .4), (14.45, 1, 4.3, 6, (.62, .24, .18), False), (19.45, 1, 5.7, 6, ROOF2, False), (25.7, 1, 6.8, 6, (.44, .40, .38)), (-11.2, -1, 5.6, 2.35, ROOF2), (-5.5, -1, 5.4, 2.35, ROOF), (24.2, -1, 4.2, 2.35, STONE, False)): house(*a)
for s0 in np.arange(-15, 47, 6.4):   # the rows behind, only guessed at
    for r in (0, 1): x, y = at(s0 + R.normal(0, .5), 10.9 + 5.4 * r + R.normal(0, .3)); w, h = R.uniform(110, 158), R.uniform(120, 176); 
    p = [(x, y - h / 2), (x + w, y - h / 2), (x + w, y + h / 2), (x, y + h / 2)]
    if s0 < 17 and s0 > -9 or y > 2100 or y < 700 or r == 0 and s0 > 14: continue
    pen(p, 1.4, .5, 1.4, close=True); hatch(p, 13, 45, .9, .20)
# ---- bridge over the street
a, b, c, d = at(23.15, -4.2), at(23.15, 3.9), at(25.25, 3.9), at(25.25, -4.2); cv2.fillPoly(ink, [np.round(np.array([a, b, c, d]) * Q).astype('i4')], 0.); wash(np.array([a, b, c, d]), STONE, .8); hatch([(x + 8, y + 12) for x, y in (a, b)] + [b, a], 3, 45, 1, .5); pen([a, b, c, d], 2.8, .95, .8, close=True); [pen([(a[0] + (b[0] - a[0]) * u, a[1]), (d[0] + (c[0] - d[0]) * u, d[1])], 1.2, .6, .6) for u in np.arange(.06, 1, .08)]
# ---- the baths, drawn in dashes because they lie below: passage, round hall, what is under it
P0 = at(5.45, 3.75); C = (1282, P0[1] - 6); RR = 118
for r in (RR, RR - 13): [pen(arcp(*C, r, r, a, a + 9, 6), 2.6 if r == RR else 1.4, .9, .5, red) for a in range(0, 360, 15)]
wash(arcp(*C, RR - 8), SEA, .55); [pen([(x, P0[1] + o), (x + 13, P0[1] + o)], 2.2, .9, .5, red) for x in np.arange(P0[0] + 4, C[0] - RR, 21) for o in (-13, 13)]
for i in range(8): a = np.radians(i * 45 + 22); x, y = C[0] + 78 * np.cos(a), C[1] + 78 * np.sin(a); pen(arcp(x, y, 8), 2.2, .9, .4, red); hatch(arcp(x, y, 7, n=12), 3, 45, 1, .7, .3, red)
pen(arcp(*C, 34), 1.8, .9, .6, red); [pen(arcp(C[0], C[1], r, r * .9, 20 * r, 20 * r + 250), 1, .5, .8) for r in (14, 22, 48, 58)]; text('THE OLD BATHS', C[0], C[1] - RR - 24, 27, 'fell.ttf', .95, 0, 3, red); text('under the houses,', C[0] + 14, C[1] + RR + 24, 22, 'fell-i.ttf', .85); text('shut since the high tide', C[0] + 14, C[1] + RR + 48, 22, 'fell-i.ttf', .85)
# ---- side sketch: how deep it goes (a cut through the ground)
bx, by = 1206, 1478 + 420; 
def cutaway(x, y):
    pen([(x - 18, y), (x + 290, y - 4)], 2.4, .95, 1); [pen([(x - 18 + i * 9, y), (x - 26 + i * 9, y + 9)], 1, .5, .5) for i in range(35)]
    st = [(x + 20, y)]; 
    for i in range(7): st += [(x + 20 + i * 10, y + 10 + i * 10), (x + 30 + i * 10, y + 10 + i * 10)]
    pen(st, 2, .9, .5); hall = [(x + 88, y + 82), (x + 88, y + 40)] + [tuple(q) for q in arcp(x + 158, y + 40, 70, 30, 180, 360, 18)] + [(x + 228, y + 82)]; wash(np.array([(x + 88, y + 82), (x + 88, y + 62), (x + 228, y + 62), (x + 228, y + 82)]), SEA, .7); pen(hall, 2.2, .95, .6, close=True); pen([(x + 90, y + 63), (x + 226, y + 62)], 1.2, .7, 1.2)
    pen([(x + 214, y + 82), (x + 214, y + 128), (x + 120, y + 130), (x + 120, y + 176)], 2, .9, 1, red); pen([(x + 226, y + 82), (x + 226, y + 140), (x + 132, y + 142), (x + 132, y + 176)], 2, .9, 1, red); pen(arcp(x + 126, y + 214, 74, 40), 2, .8, 1.6, red); hatch(arcp(x + 126, y + 214, 70, 36, n=30), 7, 20, 1, .5, 1, red); text('?', x + 126, y + 212, 58, 'note.ttf', 1, 6, 0, red); text('low ebb only', x + 236, y + 168, 30, 'note.ttf', .9, -4, 0, red)
cutaway(bx, by); text('second bell, bring rope!', bx + 128, by - 26, 34, 'note.ttf', .95, 3)
# ---- small signs at the places; the names go on in the game's own type
def seal(x, y, r=50): yy, xx = np.mgrid[0:H, 0:W]; PAPER[np.hypot(xx - x, yy - y) < r] = 0.; cv2.circle(ink, (int(x * Q), int(y * Q)), int(r * Q), 0., -1); cv2.circle(red, (int(x * Q), int(y * Q)), int(r * Q), 0., -1); wash(arcp(x, y, r), (.93, .84, .66), .5, 1); pen(arcp(x, y, r), 2.6, .95, .5, close=True); pen(arcp(x, y, r - 5), 1, .6, .4, close=True)
def ico(x, y, lines, w=2.3, layer=None): [pen([(x + a * 1.72, y + b * 1.72) for a, b in l], w * 1.55, .95, .35, layer) for l in lines]
SIGN = {}
def sign(n, s, t): x, y = at(s, t); SIGN[n] = (x, y); seal(x, y); return x, y
x, y = sign('home', 1.4, 7.0); ico(x, y, [[(-14, 2), (0, -13), (14, 2)], [(-10, -1), (-10, 13), (10, 13), (10, -1)], [(-3, 13), (-3, 4), (4, 4), (4, 13)], [(6, -7), (6, -15), (10, -15), (10, -3)]])
x, y = sign('baths', 5.45, 7.2); ico(x, y, [[(-14, 10), (-14, -4), (-9, -11), (0, -14), (9, -11), (14, -4), (14, 10)]], 2.6, red); [ico(x, y + o, [[(-11, 0), (-7, -3), (-3, 0), (1, 3), (5, 0), (9, -3), (12, 0)]], 2, red) for o in (0, 7)]
x, y = sign('witch', 14.45, 7.0); ico(x, y, [[(-15, 1), (-8, -7), (0, -10), (8, -7), (15, 1), (8, 7), (0, 9), (-8, 7), (-15, 1)]]); pen(arcp(x, y - 1, 9.5), 3.6, .95, .3); ico(x, y, [[(-9, -12), (-12, -17)], [(0, -14), (0, -20)], [(9, -12), (12, -17)]], 1.8)
x, y = sign('forge', 25.7, 7.0); ico(x, y, [[(-16, -7), (13, -7), (13, -2), (4, 1), (4, 6), (9, 11), (-9, 11), (-4, 6), (-4, 1), (-10, -1), (-16, -7)], [(-2, -17), (8, -12)], [(3, -14), (-6, -10)]])
x, y = sign('bridge', 24.2, -.1); ico(x, y, [[(-16, -4), (16, -4)], [(-16, -9), (16, -9)], [(-13, 9), (-13, 3), (-8, -2), (0, -4), (8, -2), (13, 3), (13, 9)], [(-7, -9), (-7, -4)], [(0, -9), (0, -4)], [(7, -9), (7, -4)]])
x, y = sign('parapet', 7.45, -8.4); ico(x, y, [[(-12, 9), (-6, 5), (12, -8), (14, -4), (-3, 9), (-12, 9)], [(-2, 8), (-5, 15)], [(1, 5), (6, 14)]], 2.2)
x, y = sign('fire', 19.4, -8.4); ico(x, y, [[(-9, 10), (-12, 2), (-5, -3), (-4, -13), (3, -5), (6, -9), (11, 2), (8, 10), (-9, 10)], [(-3, 9), (0, 0), (4, 9)], [(-13, 14), (13, 13)]], 2.2)
# ---- compass rose, cartouche, scale, notes
def rose(x, y, r):
    pen(arcp(x, y, r), 1.6, .8, .6, close=True); pen(arcp(x, y, r * .72), 1, .6, .6, close=True)
    for i in range(16): a = np.radians(i * 22.5 - 90); l = r * (1.22 if i % 4 == 0 else .95 if i % 2 == 0 else .7); b = r * .16; p = [(x + np.cos(a) * l, y + np.sin(a) * l), (x + np.cos(a + .39) * b * 1.7, y + np.sin(a + .39) * b * 1.7), (x, y), (x + np.cos(a - .39) * b * 1.7, y + np.sin(a - .39) * b * 1.7)]; pen(p, 1.5, .9, .3, close=True); hatch(p[:3], 2.2, 60, 1, .85, .2)
    text('N', x, y - r * 1.42, 34, 'fell.ttf', .95)
rose(150, 1262, 66); lines = [(150 + 640 * np.cos(np.radians(a)), 1262 + 640 * np.sin(np.radians(a))) for a in range(0, 360, 45)]; [pen([(150 + 92 * np.cos(np.radians(a)), 1262 + 92 * np.sin(np.radians(a))), q], .8, .20, .5) for a, q in zip(range(0, 360, 45), lines) if q[0] < 660]
def cart(x, y, w, h):
    p = [(x, y + 16), (x + 16, y), (x + w - 16, y), (x + w, y + 16), (x + w, y + h - 16), (x + w - 16, y + h), (x + 16, y + h), (x, y + h - 16)]; cv2.fillPoly(ink, [np.round(np.array(p) * Q).astype('i4')], 0.); PAPER[y:y + h, x:x + w] *= .35; wash(np.array(p), (.93, .82, .60), .4); pen(p, 3, .95, .8, close=True); pen([(a + (6 if a < x + w / 2 else -6), b + (6 if b < y + h / 2 else -6)) for a, b in p], 1.1, .7, .6, close=True); hatch([(x + 8, y + h + 2), (x + w + 2, y + h + 2), (x + w + 2, y + 10), (x + w + 13, y + 20), (x + w + 13, y + h + 13), (x + 18, y + h + 13)], 3.4, 45, 1.2, .6)
cart(62, 2010, 470, 206); text('EBBMARKET', 297, 2074, 82, 'big.ttf', .95, 0, 4); text('and the Waters that Leave it', 297, 2128, 31, 'fell-i.ttf', .9); pen([(110, 2152), (484, 2150)], 1.4, .7); text('surveyed at the lowest ebb by VENN & DAUGHTER', 297, 2176, 18, 'fell.ttf', .85, 0, .4)
sx, sy = 1150, 2214; [cv2.rectangle(ink, (int((sx + i * 5 * K / 1.0 * .5) * Q), sy * Q), (int((sx + (i + 1) * 5 * K * .5) * Q), (sy + 8) * Q), .9 if i % 2 == 0 else .12, -1) for i in range(4)]; pen([(sx, sy), (sx + 300, sy), (sx + 300, sy + 8), (sx, sy + 8)], 1.2, .9, .4, close=True); text('0          5          10 paces', sx + 150, sy - 16, 20, 'fell.ttf', .85)
text("mother's bench", *at(-1.1, 13.4), 34, 'note.ttf', .9, -7); pen([at(-.6, 10.9), at(-.1, 9.9), at(.6, 9.1)], 1.6, .8, 1.5); text('she knows my name.', at(16.9, 14.9)[0], at(16.9, 13.6)[1], 36, 'note.ttf', .95, 5, 0, red); text('how?', at(15.7, 14.2)[0], at(15.7, 13.4)[1], 36, 'note.ttf', .95, 5, 0, red); text('fires lit again?', *at(29.4, 14.0), 34, 'note.ttf', .9, -4); text('good soup', 480, at(21.9, 0)[1], 32, 'note.ttf', .9, 6)
text('OPEN WATER', 900, 74, 40, 'fell.ttf', .75, 4, 14); text('Upper Town, never surveyed', 1330, 668, 26, 'fell-i.ttf', .7, 0)
def beast(x, y):   # what is said to swim outside
    b = [pen(arcp(x + i * 62, y + 4 * (i % 2), 34 - 4 * i, 38 - 6 * i, 188, 352, 20), 2.6, .92, .6) for i in range(4)]; [[pen([(x + i * 62 + (34 - 4 * i) * np.cos(np.radians(a)), y + (38 - 6 * i) * np.sin(np.radians(a))), (x + i * 62 + (43 - 4 * i) * np.cos(np.radians(a)), y + (49 - 6 * i) * np.sin(np.radians(a)))], 1.8, .85, .4) for a in range(205, 350, 24)] for i in range(4)]
    pen([(x - 40, y), (x - 60, y - 34), (x - 58, y - 62), (x - 84, y - 74), (x - 112, y - 58), (x - 92, y - 50), (x - 110, y - 42), (x - 80, y - 34), (x - 84, y - 8), (x - 88, y + 2)], 2.8, .95, .7); pen(arcp(x - 80, y - 60, 3.4), 2.4, .95, .2); [pen([(x - 62, y - 66 + 8 * i), (x - 46, y - 76 + 9 * i)], 1.8, .85, .5) for i in range(4)]; [pen([(x - 100 + i * 24, y + 8 + 3 * (i % 2)), (x - 88 + i * 24, y + 4), (x - 76 + i * 24, y + 9)], 1.4, .6, .6) for i in range(15)]
beast(1270, 116)
for bx_, by_, n in ((1380, 330, 3), (1180, 236, 2)): [pen([(bx_ + i * 26 - 9, by_ - 5 * i), (bx_ + i * 26, by_ + 5 - 5 * i), (bx_ + i * 26 + 10, by_ - 7 - 5 * i)], 1.7, .7, .5) for i in range(n)]
pen([(700, 214), (860, 236), (1000, 300), (1180, 330), (1340, 420), (1540, 452)], 2.6, .85, 2); hatch([(700, 214), (860, 236), (1000, 300), (1180, 330), (1340, 420), (1540, 452), (1540, 474), (1330, 440), (1170, 350), (990, 318), (850, 254)], 5, 70, 1.2, .5); wash(np.array([(700, 220), (860, 240), (1000, 304), (1180, 334), (1340, 424), (1540, 456), (1540, 560), (900, 420)]), GREEN, .22, 8)
for _ in range(30): x = R.uniform(930, 1500); y = np.interp(x, [860, 1000, 1180, 1340, 1540], [236, 300, 330, 420, 452]) + R.uniform(34, 130); pen(arcp(x, y, 7, 8, 160, 400, 10), 1.3, .55, .6)
# ---- frame, then the paper itself: age, folds, stains, a ring left by a mug
for o, w in ((20, 3.4), (31, 1.2)): pen([(o, o), (W - o, o), (W - o, H - o), (o, H - o)], w, .9, .6, close=True)
for i in range(38): x = 31 + i * (W - 62) / 38; [cv2.rectangle(ink, (int(x * Q), int(yy * Q)), (int((x + (W - 62) / 38) * Q), int((yy + 7) * Q)), .85, -1) for yy in (22, H - 29) if i % 2 == 0]
for i in range(56): y = 31 + i * (H - 62) / 56; [cv2.rectangle(ink, (int(xx * Q), int(y * Q)), (int((xx + 7) * Q), int((y + (H - 62) / 56) * Q)), .85, -1) for xx in (22, W - 29) if i % 2 == 0]
d = lambda a: cv2.resize(a, (W, H), interpolation=cv2.INTER_AREA); I, D = d(ink), d(red); I = cv2.GaussianBlur(I, (0, 0), .55); D = cv2.GaussianBlur(D, (0, 0), .55); dry = .74 + .34 * noise(3) * noise(40); I = np.clip(I * dry * 1.12, 0, 1)[..., None]; D = np.clip(D * dry * 1.15, 0, 1)[..., None]
y, x = np.mgrid[0:H, 0:W].astype('f4'); base = np.array([.905, .815, .630]) * (.90 + .13 * noise(90)[..., None] + .055 * noise(5)[..., None] + .03 * R.random((H, W, 1))); fib = cv2.blur(R.random((H, W)).astype('f4'), (13, 1)); base *= (1 + .10 * (fib - .5))[..., None]
edge = np.minimum(np.minimum(x, W - x), np.minimum(y, H - y)) + 60 * (noise(70) - .5); base *= 1 - .42 * np.exp(-np.clip(edge, 0, None) / 46)[..., None] * np.array([.55, .8, 1.])
img = base * np.clip(1 - PAPER, .12, 1)
st = np.zeros((H, W), 'f4')
for q in range(7): cxx, cyy, r = R.uniform(0, W), R.uniform(0, H), R.uniform(90, 330); dd = np.hypot(x - cxx, y - cyy) + 90 * (noise(110) - .5) + 26 * (noise(24) - .5); st += .10 * np.clip((r - dd) / 40, 0, 1) + .20 * np.exp(-((dd - r) / 5.) ** 2) * noise(50)
dd = np.hypot(x - 560, y - 1902) + 5 * (noise(40) - .5); st += .34 * np.exp(-((dd - 82) / 4.) ** 2) * np.clip(noise(90) * 1.8 - .35, 0, 1) + .16 * np.exp(-((dd - 74) / 2.4) ** 2); img *= 1 - np.clip(st, 0, .6)[..., None] * np.array([.42, .66, .92])
for fx in (W * (.5 - .004 / .285),): f = np.abs(x - fx + 3 * (noise(60) - .5)); img *= (1 - .20 * np.exp(-f / 2.2) + .05 * np.exp(-(f - 6) ** 2 / 14))[..., None]
for fy in (H * (.5 - .072 / .423), H * (.5 + .070 / .423)): f = np.abs(y - fy + 3 * (noise(60) - .5)); img *= (1 - .20 * np.exp(-f / 2.2) + .05 * np.exp(-(f - 6) ** 2 / 14))[..., None]
img = img * (1 - I) + I * np.array([.105, .080, .070]); img = img * (1 - D) + D * np.array([.60, .130, .075])
Image.fromarray((np.clip(img, 0, 1) * 255).astype('u1')).save(sys.argv[2], quality=86, optimize=True, subsampling=0); print({k: (round(a / W, 4), round(b / H, 4)) for k, (a, b) in SIGN.items()})
