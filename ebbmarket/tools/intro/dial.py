"""Paints the enamel dial of the menu's telegraph: python3 tools/intro/dial.py fonts_dir out.rgb   2048 x 2048, linear bytes."""
import sys, pathlib, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
F, N = pathlib.Path(sys.argv[1]), 2048; C = N / 2; big = lambda s: ImageFont.truetype(str(F / 'big.ttf'), s); thin = lambda s: ImageFont.truetype(str(F / 'bold.ttf'), s)
ORDERS = [('STAND BY', 'WAIT FOR STEAM'), ('ASHORE', 'SALTSIDE, DUSK'), ('BATHS', 'BELOW THE TIDE'), ('CHART', 'HOLD THE HARBOUR'), ('ODA VENN', 'COME CLOSER'), ('SETTINGS', 'SOUND AND SIGHT')]
R = C * .985  # rim of the enamel
y, x = np.mgrid[0:N, 0:N].astype('f4'); dx, dy = x - C + .5, y - C + .5; r = np.hypot(dx, dy) / R; a = (np.degrees(np.arctan2(dx, -dy)) + 30) % 360; k = (a // 60).astype(int); inring = (r > .40) & (r < .955); edge = np.minimum(a % 60, 60 - a % 60) * np.pi / 180 * r
bone, ink, red = np.array([.80, .74, .60]), np.array([.045, .050, .050]), np.array([.46, .075, .045]); base = [bone, ink, red, ink, bone, ink]; face = [ink, bone, bone, bone, ink, bone]
img = np.zeros((N, N, 3)) + ink * .8; TXT = np.zeros((N, N), 'f4')
for i in range(6): img[inring & (k == i)] = base[i]
img[r <= .40] = bone * .92
def arc(text, font, rad, mid, flip, track=0):
    """Letters set one by one along a circle; upside down on the lower half so that they still read."""
    lay = Image.new('L', (N, N)); W = [font.getlength(c) + track for c in text]; tot = sum(W); s = -tot / 2
    for c, w in zip(text, W):
        u = (s + w / 2) / (rad * R); th = np.radians(mid) + (-u if flip else u); im = Image.new('L', (400, 400)); ImageDraw.Draw(im).text((200, 200), c, 255, font=font, anchor='mm'); im = im.rotate(-np.degrees(th) + (180 if flip else 0), Image.BICUBIC); lay.paste(255, (int(C + np.sin(th) * rad * R - 200), int(C - np.cos(th) * rad * R - 200)), im); s += w
    return np.asarray(lay).astype('f4') / 255
for i, (t, s) in enumerate(ORDERS):
    f = 90 < i * 60 < 270; m = np.maximum(arc(t, big(196 if len(t) < 8 else 178), .745, i * 60, f, 8), arc(s, thin(62), .545 if not f else .555, i * 60, f, 7))[..., None]; img = img * (1 - m) + face[i] * m; TXT = np.maximum(TXT, m[..., 0])
line = lambda d, w: np.clip(1.2 - np.abs(d) * R / w, 0, 1)[..., None]
img = img * (1 - line(edge, 5) * inring[..., None]) + np.array([.42, .27, .10]) * line(edge, 5) * inring[..., None]
for q in (.40, .955, .30): img = img * (1 - line(r - q, 5)) + np.array([.42, .27, .10]) * line(r - q, 5)
tick = (np.abs(((a - 30) % 10 + 5) % 10 - 5) * np.pi / 180 * r * R < 3) & (r > .905) & (r < .955); img[tick] = np.array([.42, .27, .10])
fine = (np.abs(((a) % 6 + 3) % 6 - 3) * np.pi / 180 * r * R < 2.6) & (r > .30) & (r < .335); img[fine] = ink
m = np.maximum(arc('EBBMARKET', thin(58), .235, 0, False, 12), arc('THE ANSWER FROM BELOW', thin(37), .205, 180, True, 5))[..., None]; img = img * (1 - m) + ink * m
# Fifty years under water: crazing, chips with rust beneath, stains running down.
g = np.random.default_rng(5); no = lambda c: cv2.resize(g.random((N // c + 2, N // c + 2)).astype('f4'), (N, N), interpolation=cv2.INTER_CUBIC); f = no(4) * .2 + no(16) * .35 + no(64) * .45; rust = np.array([.17, .065, .022]) * (.5 + no(6)[..., None])
keep = np.clip(cv2.GaussianBlur(cv2.dilate(TXT, np.ones((25, 25))), (0, 0), 12), 0, 1); near = np.exp(-np.minimum(np.abs(r - .955), np.abs(r - .40)) / .035); ch = np.clip((f + near * .13 - .25 * keep - .70) * 24, 0, 1)[..., None]; halo = np.clip((f + near * .15 - .12 * keep - .59) * 6, 0, 1)[..., None]
img = img * (1 - .45 * halo) + rust * .45 * halo; img = img * (1 - ch) + rust * ch; run = cv2.blur((ch[..., 0] * (g.random((N, N)) > .6)).astype('f4'), (5, 260), anchor=(2, 0)); img *= (1 - np.clip(run * 1.5, 0, .55))[..., None]
pts = g.random((900, 2)) * N; sub = cv2.Subdiv2D((0, 0, N, N)); [sub.insert((float(p[0]), float(p[1]))) for p in pts]; cr = np.zeros((N, N), 'u1')
for c in sub.getVoronoiFacetList([])[0]: cv2.polylines(cr, [c.astype('i4')], True, 255, 1, cv2.LINE_AA)
img *= (1 - .32 * (cr / 255.) * no(40))[..., None]; img *= (.72 + .45 * f)[..., None]; np.dstack([np.clip(img, 0, 1) ** .5 * 255, 255 * (1 - ch[..., 0])]).astype('u1').tofile(sys.argv[2])  # stored as square roots; alpha is glaze
