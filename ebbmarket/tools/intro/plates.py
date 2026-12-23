"""Turns finished renders into the files the game ships: python3 tools/intro/plates.py work_dir art_dir [board] [menu] [chart]
f32 pictures are linear light from scene.cpp and board.cpp; corner lists are what those programs print."""
import sys, json, pathlib, numpy as np, cv2
from PIL import Image
D, A = map(pathlib.Path, sys.argv[1:3]); what = sys.argv[3:] or ['board', 'menu', 'chart']; A.mkdir(parents=True, exist_ok=True)
tone = lambda x: np.clip(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0, 1) ** (1 / 2.2)
def calm(x, h):   # takes the last grain off without touching edges
    b = (np.clip(x, 0, 1) * 255).astype('u1'); return cv2.cvtColor(cv2.fastNlMeansDenoisingColored(cv2.cvtColor(b, cv2.COLOR_RGB2BGR), None, h, h, 5, 15), cv2.COLOR_BGR2RGB)
def save(a, name, q): Image.fromarray(a).save(A / name, quality=q, method=6); print(name, (A / name).stat().st_size // 1024, 'KB', a.shape)
if 'board' in what:
    n = int((D / 'board.f32').stat().st_size / 12) ** .5; n = int(round(n)); c = np.fromfile(D / 'board.f32', 'f4').reshape(n, n, 3); m = np.fromfile(D / 'boardm.f32', 'f4').reshape(n, n, 3); save(calm(tone(c), 2), 'board.webp', 86); k = m.copy(); k[..., 2] = 0; save((np.clip(k, 0, 1) * 255).astype('u1'), 'board-mask.webp', 90)
    v = [float(x) for x in (D / 'board.txt').read_text().split()]; (A / 'board.json').write_text(json.dumps({'paper': v[:8], 'compass': v[8:14]}))
if 'menu' in what:
    out = {}
    for s, w, h, keep in (('tall', 660, 1430, (.5, .75)), ('wide', 1360, 764, (.5, .5))):
        for i in range(7):
            p = D / f'm{s[0]}/{i}.f32'
            if p.exists() and p.stat().st_size == w * h * 12: save(calm(tone(np.fromfile(p, 'f4').reshape(h, w, 3)), 3), f'menu-{s}-{i}.webp', 82)
        out[s] = {'w': w, 'h': h, 'keep': keep, 'dial': [float(x) for x in (D / f'm{s[0]}/0.txt').read_text().split()[:8]]}
    (A / 'menu.json').write_text(json.dumps(out))
if 'chart' in what: save(np.asarray(Image.open(D / 'chart.jpg')), 'chart.webp', 84)
