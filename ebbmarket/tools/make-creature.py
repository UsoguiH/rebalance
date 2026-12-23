"""Turns a sculpt from tools/sculpt into a game model: python3 tools/make-creature.py tileback src/enemies 26000 2048
Needs g++, and numpy, scikit-image, fast_simplification, xatlas, scipy, pillow from PyPI."""
import ctypes, json, pathlib, subprocess, sys, tempfile, time
import fast_simplification, numpy as np, xatlas
from PIL import Image
from scipy import sparse
from scipy.sparse.csgraph import connected_components
from skimage.measure import marching_cubes

name, out, faces, size = sys.argv[1], pathlib.Path(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
conf = json.loads((pathlib.Path(__file__).parent / 'sculpt' / f'{name}.json').read_text())
t0 = time.time(); say = lambda *a: print(f'{time.time() - t0:5.0f}s', *a, flush=True)
here = pathlib.Path(__file__).parent / 'sculpt'; tmp = pathlib.Path(tempfile.mkdtemp()); so = tmp / 'bake.so'
subprocess.run(['g++', '-O3', '-march=native', '-ffast-math', '-fopenmp', '-shared', '-fPIC', f'-DSCULPT="{name}.h"', f'-DFIELD={name}', '-o', so, here / 'bake.cpp'], check=True)
lib = ctypes.CDLL(str(so)); lib.bone.restype = ctypes.c_char_p; NB = lib.bones(); BONES = [lib.bone(i).decode() for i in range(NB)]
f32 = lambda a: a.ctypes.data_as(ctypes.POINTER(ctypes.c_float)); i32 = lambda a: a.ctypes.data_as(ctypes.POINTER(ctypes.c_int)); u32 = lambda a: a.ctypes.data_as(ctypes.POINTER(ctypes.c_uint32))
lo, hi, cell = np.array(conf['min'], 'f4'), np.array(conf['max'], 'f4'), conf['cell']; n = np.ceil((hi - lo) / cell).astype('i4')
vol = np.empty((n[2], n[1], n[0]), 'f4'); lib.grid(f32(lo), ctypes.c_float(cell), i32(n), f32(vol)); say('grid', n)
v, f, _, _ = marching_cubes(vol, 0.0); v = v[:, ::-1] * cell + lo; f = f[:, ::-1].astype('i4'); del vol
v = v.astype('f4')
nc, lab = connected_components(sparse.coo_matrix((np.ones(len(f) * 3), (f.ravel(), np.roll(f, 1, 1).ravel())), shape=(len(v),) * 2), directed=False)
cnt = np.bincount(lab[f[:, 0]], minlength=nc); f = f[cnt[lab[f[:, 0]]] > conf.get('least', 160)]; say('surface', len(v), len(f), 'parts', (cnt > conf.get('least', 160)).sum())
# Where the eye goes gets more triangles: that part is enlarged while the rest is reduced.
c, r, k = np.array(conf['focus'][:3], 'f4'), conf['focus'][3], conf['focus'][4]
def swell(p): d = p - c; l = np.linalg.norm(d, axis=1, keepdims=True); return c + d * np.where(l < r, k, 1 + (k - 1) * r / np.maximum(l, 1e-6))
def shrink(p): d = p - c; l = np.linalg.norm(d, axis=1, keepdims=True); return c + d * np.where(l < r * k, 1 / k, (l - (k - 1) * r) / np.maximum(l, 1e-6))
def reduce(target):
    a, b = fast_simplification.simplify(swell(v).astype('f4'), f, target_count=target, agg=4); a = shrink(a).astype('f4'); used = np.unique(b); m = np.full(len(a), -1); m[used] = np.arange(len(used)); return a[used], m[b].astype('u4')
def normals(p, t):
    g = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]); o = np.zeros_like(p); [np.add.at(o, t[:, i], g) for i in range(3)]; return (o / np.maximum(np.linalg.norm(o, axis=1, keepdims=True), 1e-12)).astype('f4')
p, t = reduce(faces); q, s = reduce(conf['shadow']); N = normals(p, t); say('reduced', len(p), len(t), 'shadow', len(s))
if np.einsum('ij,ij->i', np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]), p[t[:, 0]]).sum() < 0: t = t[:, ::-1].copy(); s = s[:, ::-1].copy(); N = normals(p, t)
def shares(p, N):
    w, m, ao = np.empty((len(p), NB), 'f4'), np.empty(len(p), 'i4'), np.empty(len(p), 'f4'); lib.points(f32(p), f32(N), len(p), f32(w), i32(m), f32(ao)); return w, m, ao
def smooth(w, m, t):
    # Shares are evened out along the surface, except on hard things, which stay in one piece.
    e = np.vstack([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]).astype('i8'); e = np.vstack([e, e[:, ::-1]]); same = np.isin(m[e[:, 0]], conf['soft']) & np.isin(m[e[:, 1]], conf['soft']); e = e[same]
    A = sparse.coo_matrix((np.ones(len(e), 'f4'), (e[:, 0], e[:, 1])), shape=(len(w),) * 2).tocsr(); d = np.asarray(A.sum(1)).ravel()
    for _ in range(conf.get('even', 6)): w = np.where(d[:, None] > 0, .5 * w + .5 * (A @ w) / np.maximum(d, 1)[:, None], w)
    top = np.argsort(-w, 1)[:, :4]; x = np.take_along_axis(w, top, 1); x /= x.sum(1, keepdims=True); q = np.round(x * 255); q[:, 0] += 255 - q.sum(1); return top.astype('u1'), q.astype('u1')
w, m, ao = shares(p, N); J, W = smooth(w, m, t); w2, m2, _ = shares(q, normals(q, s)); J2, W2 = smooth(w2, m2, s); say('weights')
# Unwrap; the focus is laid out larger.
inside = (np.linalg.norm(p[t].mean(1) - c, axis=1) < r); at = xatlas.Atlas(); parts = []
for sel, g in ((inside, conf['focus'][5]), (~inside, 1.0)):
    if not sel.any(): continue
    u, inv = np.unique(t[sel], return_inverse=True); at.add_mesh(p[u] * g, inv.reshape(-1, 3).astype('u4'), N[u]); parts.append(u)
co = xatlas.ChartOptions(); co.max_iterations = 2; po = xatlas.PackOptions(); po.resolution = size; po.padding = 5; po.bilinear = True; at.generate(co, po, False)
VM, T, UV, base = [], [], [], 0
for i, u in enumerate(parts): vm, ix, uv = at[i]; VM.append(u[vm]); T.append(ix + base); UV.append(uv); base += len(vm)
VM, T, UV = np.concatenate(VM), np.concatenate(T).astype('u4'), np.concatenate(UV).astype('f4'); say('unwrapped', len(VM), 'charts', at.chart_count, 'sheets', at.atlas_count, 'fill', round(float(at.utilization), 2))
P2, N2 = p[VM], N[VM]; img = np.zeros((size, size, 9), 'f4'); lib.bake(f32(P2), f32(N2), f32(UV), u32(T), len(T), size, f32(img)); say('baked')
hole = img[..., 8] <= 0
from scipy.ndimage import distance_transform_edt
ij = distance_transform_edt(hole, return_distances=False, return_indices=True); img = img[ij[0], ij[1]]
srgb = lambda x: np.where(x < .0031308, x * 12.92, 1.055 * np.maximum(x, 1e-6) ** (1 / 2.4) - .055); by = lambda x: np.clip(np.round(x * 255), 0, 255).astype('u1')
out.mkdir(parents=True, exist_ok=True); half = lambda im: im.resize((size // 2, size // 2), Image.LANCZOS)
Image.fromarray(by(srgb(img[..., :3]))).save(out / f'{name}-colour.jpg', quality=88, subsampling=0, optimize=True)
Image.fromarray(by(np.dstack([img[..., 3] * .5 + .5, img[..., 4] * .5 + .5, img[..., 7]]))).save(out / f'{name}-relief.jpg', quality=90, subsampling=0, optimize=True)
half(Image.fromarray(by(np.dstack([img[..., 5], img[..., 6], img[..., 7]])))).save(out / f'{name}-gloss.jpg', quality=86, subsampling=0, optimize=True)
quant = lambda x: np.round((x - lo) / (hi - lo) * 65535).astype('u2'); sec, blob = {}, b''
def put(k, a):
    global blob
    blob += b'\0' * (-len(blob) % 4); sec[k] = [len(blob), int(a.size), {'uint16': 'u2', 'int8': 'i1', 'uint8': 'u1', 'uint32': 'u4'}[a.dtype.name]]; blob += a.tobytes()
pad = lambda a: np.hstack([a, np.zeros((len(a), 1), a.dtype)])
put('position', pad(quant(P2))); put('normal', pad(np.round(N2 * 127).astype('i1'))); put('uv', np.round(np.clip(UV, 0, 1) * 65535).astype('u2')); put('ao', pad(np.dstack([by(ao[VM])] * 1 + [m[VM].astype('u1')] * 2)[0])); put('joint', J[VM]); put('share', W[VM]); put('index', T.ravel().astype('u2' if len(VM) < 65536 else 'u4'))
put('shadow.position', pad(quant(q))); put('shadow.joint', J2); put('shadow.share', W2); put('shadow.index', s.ravel().astype('u2'))
head = json.dumps({'min': lo.tolist(), 'max': hi.tolist(), 'bones': BONES, 'sections': sec}).encode(); head += b' ' * (-len(head) % 4)
(out / f'{name}.bin').write_bytes(b'EBSC' + len(head).to_bytes(4, 'little') + head + blob); say('written', len(blob) // 1024, 'KB')
