"""Cuts the opening film to its music: python3 tools/intro/film.py stills_dir sound_dir fonts_dir out_dir [first last]
Stills come from scene.cpp (linear light, 648 x 720), hits.json and film.wav from score.py. Needs numpy, opencv, pillow, ffmpeg."""
import json, pathlib, subprocess, sys, cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
cv2.setNumThreads(1)
A, SND, FONT, OUT = map(pathlib.Path, sys.argv[1:5]); H = json.loads((SND / 'hits.json').read_text()); FPS = 30; W, HH = 720, 960; PW, PH = 560, 622; X0, Y0 = (W - PW) // 2, 120
R = np.random.default_rng(7); N = int(H['end'] * FPS); IM = {}
def pic(n):
    if n not in IM: IM[n] = np.fromfile(A / f'{n}.f32', 'f4').reshape(720, 648, 3)
    return IM[n]
def place(n, z=1.0, x=0.0, y=0.0, tall=1.0, turn=0.0):
    """The still, moved inside its small window. x and y in window heights."""
    k = PH / 720 * z; c, s = np.cos(turn), np.sin(turn); M = np.array([[k * c, -k * s, 0], [k * s * tall, k * c * tall, 0]], 'f4'); M[:, 2] = [PW / 2 + x * PH - M[0, 0] * 324 - M[0, 1] * 360, PH / 2 + y * PH - M[1, 0] * 324 - M[1, 1] * 360]
    return cv2.warpAffine(pic(n), M, (PW, PH), flags=cv2.INTER_AREA if k < .8 else cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)
def smear(a, v, h=0):
    if v > 1: a = cv2.blur(a, (1, int(v) | 1)); 
    if h > 1: a = cv2.blur(a, (int(h) | 1, 1))
    return a
def tears(a, rng, n, size):
    a = a.copy()
    for _ in range(n): y, h = rng.integers(0, PH - 30), rng.integers(6, 70); a[y:y + h] = np.roll(a[y:y + h], int(rng.normal(0, size)), 1)
    return a
def split(a, d): b = a.copy(); b[..., 0] = np.roll(a[..., 0], d, 1); b[..., 2] = np.roll(a[..., 2], -d, 1); return b
def noise2(h, w, cell, rng): return cv2.resize(rng.random((max(2, h // cell), max(2, w // cell))).astype('f4'), (w, h), interpolation=cv2.INTER_CUBIC)
def letters(text, size, track, font='big.ttf'):
    f = ImageFont.truetype(str(FONT / font), size); wid = [f.getlength(c) for c in text]; w = int(sum(wid) + track * (len(text) - 1)); im = Image.new('L', (w + 80, int(size * 1.35))); d = ImageDraw.Draw(im); x = 40
    for c, q in zip(text, wid): d.text((x, size * .06), c, 255, font=f); x += q + track
    return np.asarray(im).astype('f4') / 255
# The name: worn type standing in water, so that its feet are bent sideways below the line.
def name(size):
    a = letters('EBBMARKET', size, size * .035); h, w = a.shape; r = np.random.default_rng(3); worn = noise2(h, w, 3, r) * .55 + noise2(h, w, 9, r) * .45; a = np.clip((cv2.GaussianBlur(a, (0, 0), 1.1) - .30 - .34 * np.clip(worn - .52, 0, 1) * 2) * 7, 0, 1)
    line = int(size * .78); y = np.arange(h); dx = np.where(y > line, 4.5 * np.sin((y - line) * .24) * np.exp(-(y - line) / 60) + 6, 0); b = a.copy()
    for j in range(line, h): b[j] = np.roll(a[j], int(round(dx[j]))) * (.80 - .35 * (j - line) / (h - line))
    b[line - 1:line + 2] = 0; return b, line
TITLE, LINE = name(150); COL, BONE = np.array([1.0, .20, .10], 'f4'), np.array([.95, .88, .76], 'f4')
def title(canvas, t, gain, col, dx=0, dy=0, cy=.735, zoom=1.0, sm=0, ghosts=()):
    h, w = TITLE.shape; k = min(1, (W - 24) / w) * zoom
    for gx, gy, g in ((0, 0, 1), *ghosts):
        M = np.array([[k, 0, W / 2 - k * w / 2 + dx + gx], [0, k, HH * cy - k * h / 2 + dy + gy]], 'f4'); a = cv2.warpAffine(TITLE, M, (W, HH))
        if sm: a = smear(a, sm) * 1.5
        canvas += (a * gain * g)[..., None] * col
# Where she has turned to, hit by hit.
g = H['grid']; B = H['beat']; S1, S2 = H['still'], H['blow']; hearts = [H['open'] + B * (1 + k) for k in range(8)]
CUT = [(H['open'], 'a0'), (H['name'], 'b'), (H['ticks'][0], 'c'), (H['ticks'][1], 'c2'), (H['ticks'][2], 'd'), (g[0], 'e'), (g[3], 'm'), (g[4], 'f'), (g[6], 'm2'), (g[7], 'f2'), (g[10], 'g'), (g[12], 'n'), (g[13], 'h'), (S1, 'h'), (S1 + .20, 'i2')]
JOLT = sorted([(H['open'], 1.0), (H['name'], 1.0)] + [(t, .55) for t in H['ticks']] + [(g[k], .75) for k in H['kick']] + [(g[k], 1.0) for k in H['slam']] + [(S1, .9)] + [(h, .10 + .03 * i) for i, h in enumerate(hearts) if all(abs(h - q) > .3 for q in [H['name'], *H['ticks']])])
def frame(i):
    t = i / FPS; step = i // 4; rng = np.random.default_rng(900 + step); fine = np.random.default_rng(5000 + i); canvas = np.zeros((HH, W, 3), 'f4'); win = None; gain = 1.0
    since = min([(t - a + 1e-4, p) for a, p in JOLT if t >= a - 1e-4], default=(9, 0)); ahead = min([(a - t, p) for a, p in JOLT if t < a - 1e-4 and p > .5], default=(9, 0))
    if t < .60:   # shards
        n = ['m', 'm2', 'a0', 'n', 'm', 'm2'][(i // 3) % 6]; q = np.random.default_rng(i // 3); win = place(n, 1.6 + q.random(), q.normal(0, .15), q.normal(0, .15), 1 + 2 * q.random()); win = smear(win, q.integers(20, 190)); gain = .10 + .22 * q.random() * (1 if i % 3 else 1.5)
    elif t < H['open']: return canvas
    elif t < S2:
        n = [c for a, c in CUT if t >= a - 1e-4][-1]; a0 = [a for a, c in CUT if t >= a - 1e-4][-1]; u = t - a0; pre = .24 if ahead[1] > .9 else .13; jit = 0
        if t < g[0]:
            z = 1.0 + .012 * (t - H['open']); br = .0035 * np.sin(t * 2.1); hold = (step % 3 - 1) * .0012; win = place(n, z, hold, br, 1 + br)
            jit = 1.0 if ahead[0] < pre else (.5 * (1 - since[0] / .27) if since[0] < .27 and since[1] > .5 else 0); gain = np.interp(t, [H['open'], H['open'] + .5, 5.5, g[0]], [1, .82, .80, 1.05])
            if 5.75 < t: jit = max(jit, .35 + (t - 5.75)); win = place(n, z * (1 + .35 * (t - 5.75) ** 2), rng.normal(0, .008), rng.normal(0, .008))
        elif t < S1: win = place(n, 1.05 + .16 * u + .05 * rng.random(), rng.normal(0, .010), rng.normal(0, .010), 1, rng.normal(0, .012)); jit = .85 if since[0] < .07 else .28; gain = 1.0
        else: e = (t - S1) / (S2 - S1); win = place(n, 1.0 + .10 * e, 0, 0); gain = np.interp(e, [0, .1, .8, .93, 1], [1.1, .80, .62, .45, .0]); jit = .9 if t - S1 < .07 else 0
        if jit > 0:   # the picture loses its hold: doubles of itself, thrown and stretched
            a, b = rng.normal(0, 1, 2), rng.normal(0, 1, 2); q = min(1, jit); z = 1.02 + .12 * rng.random() * q
            G = place(n, z, .085 * a[0] * q, .050 * a[1] * q, 1 + (1.2 * rng.random() if rng.random() < .4 else .1) * q); G2 = place(n, 1 + .3 * q * rng.random(), -.075 * b[0] * q, .10 * b[1] * q); win = win * (1 - .55 * q) + smear(G, 26 * q + 1) * .42 * q + smear(G2, 9, 15 * q) * .34 * q; win = tears(win, rng, int(5 * q), 34 * q)
        if since[1] > .5: gain *= 1 + 2.6 * since[1] * np.exp(-since[0] * 11)
        else: gain *= 1 + 1.3 * since[1] * np.exp(-since[0] * 6)
        win = split(win, int(round(1 + 7 * jit)))
    elif t < S2 + .95:
        u = t - S2; k = int(u / .1); q = np.random.default_rng(70 + k); n = 'j' if u < .10 else 'j2' if u < .22 else 'k' if u < .34 else 'l' if u < .47 else 'k2' if u < .57 else 'k'; loud = max(0, 1 - u / .57)
        win = place(n, 1 + .05 * u + .22 * q.random() * loud, q.normal(0, .035) * loud, q.normal(0, .035) * loud, 1 + (.8 if k % 3 == 1 else .06) * loud, q.normal(0, .04) * loud); win = win * (1 - .32 * loud) + smear(place(n, 1.25, q.normal(0, .12), q.normal(0, .10)), 60) * .45 * loud; win = split(tears(win, q, int(4 * loud + .5), 40), int(1 + 8 * loud)); gain = 1.05 + 2.4 * np.exp(-u * 14)
    elif t < H['end']: u = t - S2 - .95; win = place('k', 1.047 + .05 * u, (step % 3 - 1) * .001, 0); gain = np.interp(u, [0, .3, .74], [1.05, .9, 0])
    if win is not None:
        win = np.maximum(win, 0) * gain; y, x = np.mgrid[0:PH, 0:PW].astype('f4'); v = 1 - .62 * np.clip(((x / PW - .5) ** 2 * 1.5 + (y / PH - .5) ** 2 * 1.25) * 2.4, 0, 1); win = win * v[..., None]
        glow = cv2.GaussianBlur(np.maximum(win - .8, 0), (0, 0), 20) * .55 + cv2.GaussianBlur(win, (0, 0), 7) * .10; win = win * .92 + glow
        r = 16.; d = np.minimum(np.minimum(x, PW - 1 - x), np.minimum(y, PH - 1 - y)); cx, cy = np.maximum(r - np.minimum(x, PW - 1 - x), 0), np.maximum(r - np.minimum(y, PH - 1 - y), 0); m = np.clip(r - np.hypot(cx, cy) + .5, 0, 1); canvas[Y0:Y0 + PH, X0:X0 + PW] += win * m[..., None]
    T0 = H['name']
    if T0 - 1.0 < t < T0: title(canvas, t, .05 + .12 * (t > T0 - .24) * rng.random(), BONE, *(rng.normal(0, 14, 2) if t > T0 - .24 else (0, 0)), sm=30 if t > T0 - .24 else 0)
    elif T0 <= t < 5.6:
        u = t - T0; j = since[0] < .16 and since[1] > .5 and u > .3; title(canvas, t, np.interp(u, [0, .10, .5, 1.6, 2.38], [5, 3.2, 1.0, .85, 0]), BONE, *(rng.normal(0, 9, 2) if j else (0, 0)), sm=22 if j else 0, ghosts=((rng.normal(0, 26), rng.normal(0, 18), .30),) if u < .12 or j else ())
    if S2 + .57 <= t: u = t - S2 - .57; j = u < .24; title(canvas, t, np.interp(u, [0, .12, .5, .75, 1.12], [4.5, 2.6, 1.15, 1.0, 0]), COL if u < .14 or .40 < u < .46 else BONE, *(rng.normal(0, 10, 2) if j else (0, 0)), sm=34 if .08 < u < .18 else 0, ghosts=((rng.normal(0, 40), rng.normal(0, 60), .4),) if j else ())
    bright = cv2.GaussianBlur(np.maximum(canvas - 1.0, 0), (0, 0), 16); canvas = canvas + bright * .5
    grey = canvas @ np.array([.25, .62, .13], 'f4'); red = np.clip((canvas[..., 0] - canvas[..., 1] * 1.7) * 6, 0, 1)[..., None]; canvas = canvas * (.62 + .50 * red) + grey[..., None] * (.38 - .38 * red) * np.array([.98, 1.02, .98], 'f4')
    x = canvas * 1.12; x = np.clip(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0, 1) ** (1 / 2.2); seen = cv2.GaussianBlur(x.max(2), (0, 0), 6); x = x + (fine.normal(0, .035, (HH // 2, W // 2)).astype('f4').repeat(2, 0).repeat(2, 1) * np.clip(seen * 3, 0, 1))[..., None]; return x
if __name__ == '__main__':
    lo, hi = (int(sys.argv[5]), int(sys.argv[6])) if len(sys.argv) > 6 else (0, N); out = open(OUT / f'part{lo:04d}.rgb', 'wb')
    for i in range(lo, min(hi, N)): out.write((np.clip(frame(i), 0, 1) * 255 + .5).astype('u1').tobytes())
