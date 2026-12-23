"""Her face for the diver's window, from the game's own head: python3 tools/intro/oda.py out.bin
Three versions of the mesh (eyes shut, half open, open) with colour and relief, as plain numbers for scene.cpp."""
import json, pathlib, struct, sys, numpy as np
from PIL import Image
A = pathlib.Path(__file__).parents[2] / 'src/player/face'; b = (A / 'head.bin').read_bytes(); n = struct.unpack('<I', b[4:8])[0]; h = json.loads(b[8:8 + n])
def get(k): o, c, t = h['sections'][k]; return np.frombuffer(b, t, c, 8 + n + o)
def mesh(name, w):
    p = get(name + '.position').reshape(-1, 3).astype('f8').copy(); q = get(name + '.normal').reshape(-1, 3) / 32767.
    for m, v in w.items():
        if v and f'{name}.{m}.at' in h['sections']: at = get(f'{name}.{m}.at'); p[at] += get(f'{name}.{m}.d').reshape(-1, 3) / 32767 * .03 * v; q[at] += get(f'{name}.{m}.n').reshape(-1, 3) / 32767 * 2 * v
    return p.astype('f4'), (q / np.linalg.norm(q, axis=1, keepdims=True)).astype('f4')
out = open(sys.argv[1], 'wb'); put = lambda a, t: out.write(np.ascontiguousarray(a, t).tobytes()); T, F = get('skin.index').reshape(-1, 3), get('fringe.index').reshape(-1, 3)
put([len(get('skin.ao')), len(T), len(get('fringe.uv')) // 2, len(F)], 'i4'); put(h['eyes'], 'f4'); put(get('skin.uv'), 'f4'); put(get('skin.ao') / 255, 'f4'); put(T, 'i4'); put(get('fringe.uv'), 'f4'); put(F, 'i4')
for shut in (1., .5, .10):
    w = dict(blinkL=shut, blinkR=shut, wide=0, smile=.22, browUp=.10 * (1 - shut))
    for m in ('skin', 'fringe'): p, q = mesh(m, w); put(p, 'f4'); put(q, 'f4')
for f, s in (('skin.jpg', (1536, 1896)), ('skin-relief.jpg', (1536, 1896)), ('fringe.png', (1024, 512))): put(np.asarray(Image.open(A / f).convert('RGB')), 'u1')
