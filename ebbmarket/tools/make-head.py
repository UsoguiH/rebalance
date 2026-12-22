#!/usr/bin/env python3
"""Builds Oda's head from MakeHuman's CC0 base mesh and shape targets.

Usage: python3 tools/make-head.py <anny/data/mpfb2> <ara3d-data/assets> [mesh|skin|all]
  <anny/data/mpfb2>    from the PyPI wheel "anny" (base.obj and shape targets, CC0 1.0)
  <ara3d-data/assets>  from the npm package "ara3d-data" (skins, lashes, brows, hair, CC0 1.0)
Writes src/player/face/head.bin and the textures beside it. Needs numpy and Pillow.
The mix below is Oda's own: nobody's scan and none of the preset people.
"""
import gzip, json, os, struct, sys
import numpy as np
from PIL import Image

MP, AR = sys.argv[1], sys.argv[2]
WHAT = sys.argv[3] if len(sys.argv) > 3 else 'all'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'player', 'face')

# ---------------------------------------------------------------- the person
MACRO = {'caucasian-female-young': .33, 'african-female-young': .27, 'asian-female-young': .20, 'caucasian-female-old': .10, 'african-female-old': .06, 'asian-female-old': .04,
         'universal-female-young-averagemuscle-averageweight': .55, 'universal-female-young-averagemuscle-minweight': .25, 'universal-female-old-averagemuscle-averageweight': .20}
def both(name, w, dr=0.): return {'l-' + name: w, 'r-' + name: w + dr}
MIX = {
  'head': {'head-oval': .46, 'head-diamond': .20, 'head-fat-decr': .18, 'head-scale-horiz-decr': .12},
  'forehead': {'forehead-temple-decr': .10, 'forehead-scale-vert-decr': .15},
  'cheek': {**both('cheek-bones-incr', .55, .06), **both('cheek-volume-decr', .32), **both('cheek-inner-decr', .10)},
  'chin': {'chin-jaw-drop-decr': .10, 'chin-prominent-incr': .22, 'chin-width-decr': .30, 'chin-bones-incr': .10},
  'nose': {'nose-hump-incr': .30, 'nose-width2-incr': .12, 'nose-point-width-decr': .10, 'nose-nostrils-width-incr': .10, 'nose-scale-depth-incr': .12, 'nose-base-up': .10},
  'mouth': {'mouth-lowerlip-volume-incr': .22, 'mouth-upperlip-volume-incr': .16, 'mouth-cupidsbow-incr': .20, 'mouth-scale-horiz-incr': .16, 'mouth-angles-down': .06},
  'eyes': {**both('eye-scale-incr', .16), **both('eye-corner2-up', .22, -.05), **both('eye-eyefold-down', .22, .08), **both('eye-bag-incr', .16), **both('eye-height2-decr', .10, .04)},
  'eyebrows': {'eyebrows-trans-down': .04, 'eyebrows-trans-forward': .10},
  'ears': {**both('ear-wing-decr', .35), **both('ear-scale-decr', .20)},
  # Nobody is symmetrical.
  'asym': {'asym-nose-1-l': .10, 'asym-mouth-1-r': .14, 'asym-brown-1-l': .22, 'asym-jaw-1-r': .12, 'asym-eye-1-l': .10, 'asym-cheek-1-r': .12},
  'neck': {'neck-scale-horiz-decr': .20, 'neck-scale-depth-decr': .10},
}
# Shapes that move at run time.
EXPR = {
  'blinkL': {'eye-left-closure': 1.}, 'blinkR': {'eye-right-closure': 1.},
  'wide': {'eye-left-opened-up': 1., 'eye-right-opened-up': 1.}, 'squint': {'eye-left-slit': 1., 'eye-right-slit': 1.},
  'browUp': {'eyebrows-left-inner-up': .7, 'eyebrows-right-inner-up': .6, 'eyebrows-left-up': .5, 'eyebrows-right-up': .6}, 'browDown': {'eyebrows-left-down': 1., 'eyebrows-right-down': 1.},
  'smile': {'mouth-corner-puller': .85, 'mouth-dimple': 0}, 'part': {'mouth-part-later': .0, 'mouth-open': .22}, 'press': {'mouth-compression': .9},
}

# ---------------------------------------------------------------- reading
V, VT, F, FT, grp, cur = [], [], [], [], [], ''
for ln in open(f'{MP}/3dobjs/base.obj'):
    p = ln.split()
    if not p: continue
    if p[0] == 'v': V.append([float(x) for x in p[1:4]])
    elif p[0] == 'vt': VT.append([float(x) for x in p[1:3]])
    elif p[0] == 'g': cur = p[1]
    elif p[0] == 'f':
        q = [x.split('/') for x in p[1:5]]; F.append([int(x[0]) - 1 for x in q]); FT.append([int(x[1]) - 1 if len(x) > 1 and x[1] else 0 for x in q]); grp.append(cur)
V = np.array(V); VT = np.array(VT); grp = np.array(grp); N0 = len(V)
F = [f if len(f) == 4 else f + [f[-1]] for f in F]; FT = [f if len(f) == 4 else f + [f[-1]] for f in FT]
F = np.array(F); FT = np.array(FT)
def target(path):
    d = np.zeros((N0, 3))
    for ln in gzip.open(path, 'rt'):
        if ln[0] == '#' or not ln.strip(): continue
        i, x, y, z = ln.split()[:4]; d[int(i)] = [float(x), float(y), float(z)]
    return d
base = V.copy()
for k, w in MACRO.items(): base += w * target(f'{MP}/targets/macrodetails/{k}.target.gz')
for folder, m in MIX.items():
    for k, w in m.items():
        f = f'{MP}/targets/{folder}/{k}.target.gz'
        if not os.path.exists(f): sys.exit('missing ' + f)
        base += w * target(f)
RACE = {'african': .36, 'asian': .22, 'caucasian': .42}
def expr(m):
    d = np.zeros((N0, 3))
    for k, w in m.items():
        if not w: continue
        for r, rw in RACE.items():
            f = f'{MP}/targets/expression/units/{r}/{k}.target.gz'
            if os.path.exists(f): d += w * rw * target(f)
            else: sys.exit('missing ' + f)
    return d
names = list(EXPR); shapes = [base] + [base + expr(EXPR[n]) for n in names]

# ---------------------------------------------------------------- placing it on her neck
body = grp == 'body'
top = base[np.unique(F[body])][:, 1].max()
eyeL, eyeR = (np.unique(F[grp == g]) for g in ('helper-l-eye', 'helper-r-eye'))
cL, cR = base[eyeL].mean(0), base[eyeR].mean(0)
# Metres, facing +Z, her left +X. Eyes at the height the cap and the neck cloth were cut for.
SCALE = .222 / ((top - (cL[1] + cR[1]) / 2) * 2.02)
EYE = np.array([0, 1.592, 0]); mid = (cL + cR) / 2
def place(p): q = (p - mid) * SCALE; q[:, 1] += EYE[1]; return q
zf = place(base)[np.unique(F[body])]; zf = zf[(np.abs(zf[:, 0]) < .02) & (zf[:, 1] > 1.57) & (zf[:, 1] < 1.60)][:, 2].max()
OFFZ = .108 - zf  # bridge of the nose where the old one was
def fit(p): q = place(p); q[:, 2] += OFFZ; return q
S = [fit(s) for s in shapes]
print('scale %.4f m per dm, head top %.3f, chin/neck' % (SCALE, S[0][np.unique(F[body])][:, 1].max()))

# ---------------------------------------------------------------- head and neck only, smoothed once
ycut = 1.372
c0 = S[0][F]; r0 = np.hypot(c0[:, :, 0], c0[:, :, 2] + .015).max(1); keep = body & (c0[:, :, 1].min(1) > ycut) & ((c0[:, :, 1].min(1) > 1.47) | (r0 < .070)) # the coat covers her shoulders
hf, hft = F[keep], FT[keep]
def subdivide(face, ftex, P, uv):
    """One Catmull-Clark step on many shapes at once; texture coordinates are split linearly."""
    nV = P[0].shape[0]; e = np.concatenate([np.stack([face[:, i], face[:, (i + 1) % 4]], 1) for i in range(4)]); es = np.sort(e, 1)
    ue, inv, cnt = np.unique(es, axis=0, return_inverse=True, return_counts=True); inv = inv.reshape(-1); nE, nF = len(ue), len(face)
    fid = np.tile(np.arange(nF), 4); edge = cnt == 1
    out = []
    val = np.bincount(face.reshape(-1), minlength=nV)
    be = ue[edge]; onb = np.zeros(nV, bool); onb[be.reshape(-1)] = True
    ev = np.bincount(ue.reshape(-1), minlength=nV)
    for p in P:
        fp = p[face].mean(1)
        fs = np.zeros((nE, 3)); np.add.at(fs, inv, fp[fid])
        m = p[ue].mean(1); ep = np.where(edge[:, None], m, (m * 2 + fs) / 4)
        fv = np.zeros((nV, 3)); np.add.at(fv, face.reshape(-1), np.repeat(fp, 4, 0)); mv = np.zeros((nV, 3)); np.add.at(mv, ue[:, 0], m); np.add.at(mv, ue[:, 1], m)
        n = np.maximum(val, 1)[:, None]; ins = (fv / n + 2 * mv / np.maximum(ev, 1)[:, None] + (n - 3) * p) / n
        bv = np.zeros((nV, 3)); np.add.at(bv, be[:, 0], p[be[:, 1]]); np.add.at(bv, be[:, 1], p[be[:, 0]])
        np_ = np.where(onb[:, None], p * .75 + bv * .125, ins); np_[val == 0] = p[val == 0]
        out.append(np.concatenate([np_, ep, fp]))
    te = np.concatenate([np.stack([ftex[:, i], ftex[:, (i + 1) % 4]], 1) for i in range(4)]); ut, it = np.unique(np.sort(te, 1), axis=0, return_inverse=True); it = it.reshape(-1)
    nt = len(uv); uv2 = np.concatenate([uv, uv[ut].mean(1), uv[ftex].mean(1)])
    E = inv.reshape(4, nF).T + nV; C = np.arange(nF) + nV + nE; ET = it.reshape(4, nF).T + nt; CT = np.arange(nF) + nt + len(ut)
    q = np.concatenate([np.stack([face[:, i], E[:, i], C, E[:, (i + 3) % 4]], 1) for i in range(4)]); qt = np.concatenate([np.stack([ftex[:, i], ET[:, i], CT, ET[:, (i + 3) % 4]], 1) for i in range(4)])
    return q, qt, out, uv2
used, back = np.unique(hf, return_inverse=True); hf = back.reshape(hf.shape); P = [s[used] for s in S]
f1, t1, P1, uv1 = subdivide(hf, hft, P, VT)
def normals(p, f):
    a = p[f]; n = np.cross(a[:, 2] - a[:, 0], a[:, 3] - a[:, 1]); o = np.zeros_like(p); np.add.at(o, f.reshape(-1), np.repeat(n, 4, 0)); return o / np.maximum(np.linalg.norm(o, axis=1, keepdims=True), 1e-12)
# The window of the skin texture that holds the face, ears and neck front.
WIN = (1480, 660, 2048, 1360)
def window(uv): x = uv[:, 0] * 2048; y = (1 - uv[:, 1]) * 2048; return np.stack([(x - WIN[0]) / (WIN[2] - WIN[0]), (y - WIN[1]) / (WIN[3] - WIN[1])], 1)
def weld(face, ftex, P, uv, tri=True):
    key = face.reshape(-1).astype(np.int64) * 1000003 + ftex.reshape(-1); u, first, inv = np.unique(key, return_index=True, return_inverse=True)
    vi, ti = face.reshape(-1)[first], ftex.reshape(-1)[first]; q = inv.reshape(face.shape)
    n = [normals(p, face)[vi] for p in P]; weld.src = vi
    return q, [p[vi] for p in P], n, uv[ti]
def tris(q): t = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]], 1).reshape(-1, 3); return t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]

def occlusion(face, p):
    """How much open sky each point sees, from every other face treated as a small disc."""
    a = p[face]; c = a.mean(1).astype('f4'); n = np.cross(a[:, 2] - a[:, 0], a[:, 3] - a[:, 1]) / 2; ar = np.linalg.norm(n, axis=1); n = (n / np.maximum(ar, 1e-12)[:, None]).astype('f4'); ar = ar.astype('f4')
    pn = normals(p, face).astype('f4'); q = p.astype('f4') + pn * .0006; out = np.zeros(len(p), 'f4')
    for i in range(0, len(p), 400):
        d = c[None] - q[i:i + 400, None]; r2 = (d * d).sum(2) + 1e-9; r = np.sqrt(r2); up = np.maximum((d * pn[i:i + 400, None]).sum(2) / r, 0); fc = np.maximum((d * n[None]).sum(2) / r, 0) # back faces block; front faces of the same surface do not
        fc2 = np.maximum(-(d * n[None]).sum(2) / r, 0); out[i:i + 400] = (ar * up * np.maximum(fc, fc2) / (np.pi * r2 + ar) * np.exp(-r / .09)).sum(1)
    return np.clip(np.exp(-1.25 * out), .06, 1)

# ---------------------------------------------------------------- lashes, brows and hair, fitted the way MakeHuman does it
def pack(path):
    d = gzip.open(path).read(); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); b = d[8 + n:]
    a = {x['name']: np.frombuffer(b, {'Uint32Array': '<u4', 'Float32Array': '<f4', 'Uint8Array': 'u1'}[x['type']], x['length'], x['offset']) for x in h['arrays']}
    return h['meta'], a
def proxy(name, reach=1.):
    m, a = pack(f'{AR}/proxies/{name}.pack'); r = a['refs'].reshape(-1, 3); w = a['weights'].reshape(-1, 3); o = a['offsets'].reshape(-1, 3); out = []
    for s in shapes:
        k = np.array([abs(shapes[0][i][ax] - shapes[0][j][ax]) / den for ax, (i, j, den) in enumerate(m['scale'])])
        out.append(fit((s[r] * w[..., None]).sum(1) + o * k * reach))
    if len(set(a['faceSizes'])) > 1: raise SystemExit('mixed faces in ' + name)
    n = int(a['faceSizes'][0]); f = a['faceVerts'].reshape(-1, n); t = a['faceUVs'].reshape(-1, n)
    if n == 3: f = np.c_[f, f[:, 2]]; t = np.c_[t, t[:, 2]]
    uv = a['uvs'].reshape(-1, 2).copy(); uv[:, 1] = 1 - uv[:, 1]
    return f, t, out, uv

if WHAT in ('mesh', 'all'):
    head = weld(f1, t1, P1, window(uv1))
    shade = occlusion(f1, P1[0])[weld.src]
    low = hf  # coarse faces reuse the first vertices of the smoothed mesh
    sections, blob = {}, b''
    def put(name, arr, t):
        global blob
        a = np.asarray(arr).astype(t); blob += b'\0' * (-len(blob) % 4); sections[name] = [len(blob), int(a.size), a.dtype.str[1:]]; blob += a.tobytes()
    def mesh(name, q, P, n, uv, morph=True):
        idx = tris(q); used = np.unique(idx); print(name, len(used), 'vertices', len(idx), 'triangles')
        put(name + '.position', P[0], '<f4'); put(name + '.normal', np.round(n[0] * 32767), '<i2'); put(name + '.uv', uv, '<f4'); put(name + '.index', idx, '<u4')
        for i, k in enumerate(names):
            if not morph: break
            d = P[i + 1] - P[0]; dn = n[i + 1] - n[0]; hit = np.nonzero(np.abs(d).max(1) > 2e-6)[0]
            if not len(hit): continue
            put(f'{name}.{k}.at', hit, '<u4'); put(f'{name}.{k}.d', np.round(np.clip(d[hit] / .03, -1, 1) * 32767), '<i2'); put(f'{name}.{k}.n', np.round(np.clip(dn[hit] / 2, -1, 1) * 32767), '<i2')
    q, Pn, nn, uv = head
    mesh('skin', *head); put('skin.ao', np.round(shade * 255), 'u1')
    # Coarse version for phones and distance: the same vertices, every other edge skipped.
    lut = {}; fl = f1.reshape(-1); ql = q.reshape(-1); tl = t1.reshape(-1)
    for a, t, b in zip(fl, tl, ql): lut[(a, t)] = b
    ql0 = np.array([[lut[(a, t)] for a, t in zip(fa, ta)] for fa, ta in zip(hf, hft)]); put('skin.coarse', tris(ql0), '<u4'); print('coarse', len(tris(ql0)))
    # Lashes and brows go together: both are painted on thin cards.
    P2, F2, T2, U2 = [[] for _ in shapes], [], [], []; nv = nt = 0; kind = []
    for k, (src, short) in enumerate((('eyelashes_eyelashes02', .66), ('eyebrows_eyebrow012', 1.))):
        f, t, Pp, uvp = proxy(src, short); F2.append(f + nv); T2.append(t + nt); U2.append(uvp * [.5, 1] + [.5 * k, 0]); nv += len(Pp[0]); nt += len(uvp)
        for i, q in enumerate(Pp): P2[i].append(q)
    mesh('fringe', *weld(np.concatenate(F2), np.concatenate(T2), [np.concatenate(x) for x in P2], np.concatenate(U2)))
    # Hair drawn back under the cap: whatever the cap or the scarf would hide is left out.
    f, t, Pp, uvp = proxy('hair_ponytail01'); q = Pp[0]; q = q * [1, 1, 1]; c = q[f]; ok = (c[..., 1].min(1) < 1.675) & (c[..., 1].min(1) > 1.42) & (c[..., 2].min(1) > -.118); f, t = f[ok], t[ok]
    rng = np.random.default_rng(5); extra = [[], [], []]; nv, nt = len(q), len(uvp)
    def lock(path, wide, rect, twist):
        """A loose strand: a narrow ribbon along a curve, facing away from the head."""
        global nv, nt
        path = np.array(path); n = 14; tt = np.linspace(0, 1, n + 1); k = np.linspace(0, 1, len(path)); w = np.linalg.pinv(np.vander(k, 4)) @ path; c = np.vander(tt, 4) @ w; d = np.gradient(c, axis=0); out = c - [0, 1.58, .005]; out[:, 1] = 0; sd = np.cross(d, out); sd /= np.linalg.norm(sd, axis=1)[:, None]; o2 = np.cross(sd, d); o2 /= np.linalg.norm(o2, axis=1)[:, None]
        an = twist * tt; sd = sd * np.cos(an)[:, None] + o2 * np.sin(an)[:, None]; hw = wide * (.55 + .45 * np.sin(np.pi * np.clip(tt * 1.1, 0, 1)))[:, None] * np.sqrt(np.clip(1.02 - tt ** 3, 0, 1))[:, None] / 2
        extra[0].append(np.stack([c - sd * hw, c + sd * hw], 1).reshape(-1, 3)); extra[2].append(np.stack([np.c_[np.full(n + 1, rect[0]), rect[1] + (rect[3] - rect[1]) * tt], np.c_[np.full(n + 1, rect[2]), rect[1] + (rect[3] - rect[1]) * tt]], 1).reshape(-1, 2))
        i = np.arange(n) * 2; fc = np.stack([i, i + 1, i + 3, i + 2], 1); extra[1].append((fc + nv, fc + nt)); nv += 2 * n + 2; nt += 2 * n + 2
    R = [(.018, .53, .105, .95), (.108, .58, .182, .93), (.80, .56, .84, .93), (.862, .56, .915, .94), (.925, .55, .985, .96)]
    for s in (1, -1):
        for i in range(22):
            z = rng.uniform(.012, .056); cx = .080 * (1 - ((z + .003) / .0985) ** 2) ** .5; l = rng.uniform(.04, .125) * rng.uniform(.6, 1); o = rng.uniform(.001, .010)
            lock([[s * cx * .90, 1.655, z * .97], [s * cx * .955, 1.625, z], [s * max(cx + .003 + o, .079), 1.625 - l * .55, z + rng.uniform(-.012, .012)], [s * max(cx + o * 1.3, .078), 1.625 - l, z + rng.uniform(-.026, .020)]], rng.uniform(.0016, .0052), R[rng.integers(len(R))], rng.uniform(-.9, .9))
        for i in range(34):
            th = rng.uniform(.05, 1.6); x, z = s * .072 * np.sin(th), -.003 - .089 * np.cos(th); l = rng.uniform(.05, .125) * rng.uniform(.6, 1); k = rng.uniform(1.0, 1.12)
            lock([[x, 1.63, z], [x * 1.04 * k, 1.60, z * 1.05], [x * .98 * k, 1.60 - l * .6, z * 1.05 * k], [x * .86 * k, 1.60 - l, z * 1.02 * k]], rng.uniform(.0022, .0062), R[rng.integers(len(R))], rng.uniform(-.6, .6))
    # Baby hairs along the edge of the cap.
    for i in range(16):
        th = rng.uniform(-1.15, 1.15); x, z = .065 * np.sin(th), .002 + .083 * np.cos(th); l = rng.uniform(.010, .026); lock([[x, 1.668, z], [x * 1.01, 1.655, z * 1.03], [x * 1.03 + .006 * np.sign(x), 1.655 - l * .5, z * 1.045], [x * 1.04 + .012 * np.sign(x), 1.655 - l, z * 1.03]], rng.uniform(.002, .0045), R[rng.integers(2, len(R))], rng.uniform(-.8, .8))
    f = np.concatenate([f] + [a for a, _ in extra[1]]); t = np.concatenate([t] + [b for _, b in extra[1]]); q = np.concatenate([q] + extra[0]); uvp = np.concatenate([uvp] + [e + [2, 0] for e in extra[2]]) # loose strands are marked by a shift the shader takes off again
    mesh('hair', *weld(f, t, [q], uvp), morph=False)
    a = Image.open(f'{AR}/textures/hair_ponytail01.png').convert('RGBA').resize((1024, 1024), Image.LANCZOS); l = np.asarray(Image.open(f'{AR}/textures/hair_ponytail01_dye.png').convert('RGBA').resize((1024, 1024), Image.LANCZOS)); Image.merge('LA', (Image.fromarray(l[..., 0]), a.split()[3])).save(f'{OUT}/hair.png', optimize=True)
    both_ = Image.new('L', (1024, 512)); both_.paste(Image.open(f'{AR}/textures/eyelashes_eyelashes02.png').convert('RGBA').split()[3], (0, 0)); both_.paste(Image.open(f'{AR}/textures/eyebrows_eyebrow012.png').convert('RGBA').split()[3], (512, 0)); both_.save(f'{OUT}/fringe.png', optimize=True)
    # Eyeballs: centre and radius from the helper spheres.
    ball = []
    for g in (eyeL, eyeR): e = S[0][g]; c = (e.max(0) + e.min(0)) / 2; ball += [*c, (e.max(0) - e.min(0))[:2].mean() / 2]
    print('eyes', np.round(ball, 4), 'chin', S[0][used][:, 1].min())
    h = json.dumps({'sections': sections, 'morphs': names, 'eyes': [round(float(x), 5) for x in ball]}).encode(); h += b' ' * (-len(h) % 4)
    os.makedirs(OUT, exist_ok=True); open(f'{OUT}/head.bin', 'wb').write(struct.pack('<4sI', b'EBH1', len(h)) + h + blob); print('head.bin', os.path.getsize(f'{OUT}/head.bin'))

# ---------------------------------------------------------------- skin
if WHAT in ('skin', 'all'):
    rng = np.random.default_rng(11); W, H = 1536, 1896
    def load(p, mode='RGB'): return Image.open(p).convert(mode).crop(WIN)
    def big(im): return np.asarray(im.resize((W, H), Image.LANCZOS)).astype('f4') / 255
    def tone(n): return big(load(f'{AR}/textures/skin_{n}_bare.jpg'))
    def blur(a, r):
        """Three box passes, close to a Gaussian."""
        a = a.astype('f4')
        for _ in range(3):
            for ax in (0, 1):
                k = max(1, int(r)); q = np.concatenate([np.repeat(a.take([0], ax), k + 1, ax), a, np.repeat(a.take([-1], ax), k, ax)], ax).cumsum(ax, dtype='f8'); n = a.shape[ax]
                a = ((q.take(range(2 * k + 1, 2 * k + 1 + n), ax) - q.take(range(0, n), ax)) / (2 * k + 1)).astype('f4')
        return a
    def noise(cell, seed):
        g = np.random.default_rng(seed).random((int(H / cell) + 3, int(W / cell) + 3)).astype('f4')
        return np.asarray(Image.fromarray(g).resize((int(g.shape[1] * cell), int(g.shape[0] * cell)), Image.BICUBIC))[:H, :W].clip(0, 1)
    def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
    # Where on the head each texel lies.
    w, h = W // 3, H // 3; pos = np.zeros((h, w, 3), 'f4'); got = np.zeros((h, w), bool); uvw = window(uv1) * [w, h]
    for fa, ta in zip(f1, t1):
        for k in ((0, 1, 2), (0, 2, 3)):
            a, b, c = uvw[ta[list(k)]]; x0, y0 = np.floor(np.minimum(np.minimum(a, b), c)).astype(int); x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c)).astype(int)
            x0, y0, x1, y1 = max(0, x0), max(0, y0), min(w - 1, x1), min(h - 1, y1)
            if x1 < x0 or y1 < y0: continue
            d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
            if abs(d) < 1e-9: continue
            yy, xx = np.mgrid[y0:y1 + 1, x0:x1 + 1]; u = ((xx + .5 - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (yy + .5 - a[1])) / d; v = ((b[0] - a[0]) * (yy + .5 - a[1]) - (xx + .5 - a[0]) * (b[1] - a[1])) / d
            ok = (u >= -.02) & (v >= -.02) & (u + v <= 1.02); P3 = P1[0][fa[list(k)]]
            q = P3[0] + u[..., None] * (P3[1] - P3[0]) + v[..., None] * (P3[2] - P3[0]); pos[y0:y1 + 1, x0:x1 + 1][ok] = q[ok]; got[y0:y1 + 1, x0:x1 + 1] |= ok
    # Grow into the gaps so that nothing bleeds at the seams.
    f, g = pos.copy(), got.astype('f4')
    for r in (2, 8, 40, 200): m = blur(g, r); fill = np.stack([blur(f[..., i] * g, r) for i in range(3)], 2) / np.maximum(m, 1e-6)[..., None]; hole = (g < .5) & (m > 1e-4); f[hole] = fill[hole]; g[hole] = 1
    X, Y, Z = (np.asarray(Image.fromarray(f[..., i]).resize((W, H), Image.BILINEAR)) for i in range(3)); ax = np.abs(X)
    lips = big(load(f'{MP}/textures/mpfb_lips.jpg', 'L')); lids = big(load(f'{MP}/textures/mpfb_eyelids.jpg', 'L')); ears = big(load(f'{MP}/textures/mpfb_ears.jpg', 'L'))
    e = fit(shapes[0][np.r_[eyeL]]).mean(0); lipY = Y[lips > .6].mean(); nose_tip = P1[0][np.argmax(P1[0][:, 2] - 9 * (np.abs(P1[0][:, 0]) > .01))]
    print('lips at', lipY, 'nose tip', nose_tip, 'eye', e)
    B = lambda x, y, sx, sy: np.exp(-((ax - x) / sx) ** 2 - ((Y - y) / sy) ** 2)
    front = step(.03, .075, Z)
    cheek = B(.045, nose_tip[1] + .012, .022, .016) * front; bridge = B(0, nose_tip[1] + .018, .014, .026) * front; tip = B(0, nose_tip[1] + .002, .016, .013) * front; brow = step(e[1] + .022, e[1] + .045, Y) * front; chin = B(0, lipY - .030, .022, .014) * front; under = B(e[0], e[1] - .014, .017, .0065) * front

    # Colour: a blend of several skins in log space, so no single one shows.
    parts = [('middleage_caucasian_female', .30), ('middleage_african_female', .20), ('young_african_female', .18), ('young_asian_female', .20), ('middleage_asian_female', .12)]
    lg = sum(k * np.log(np.maximum(tone(n), .02)) for n, k in parts)
    # The painted-in light of the photographs goes; colour variation stays.
    soft = np.stack([blur(lg[..., i], 90) for i in range(3)], 2); flat = lg - .75 * soft + .75 * np.log(np.array([.655, .445, .325]))
    m = (lips > .3)[..., None]; flat = np.where(m, flat * .6 + .4 * lg, flat)
    red = .55 * cheek + .75 * tip + .35 * bridge + .55 * ears + .25 * chin + .5 * B(e[0], e[1], .020, .010) * front; red *= .75 + .5 * noise(60, 3)
    flat += red[..., None] * np.array([.05, -.10, -.11])
    sun_ = (.55 * bridge + .45 * cheek + .35 * brow) * (.7 + .6 * noise(110, 5)); flat -= sun_[..., None] * np.array([.10, .15, .19])
    flat -= under[..., None] * np.array([.13, .15, .10]); flat += lids[..., None] * np.array([-.04, -.07, -.07])
    flat += ((noise(26, 7) - .5) * .07 + (noise(9, 8) - .5) * .05)[..., None] * np.array([.6, 1, 1.1]) + ((noise(150, 9) - .5) * .12)[..., None] * np.array([.3, 1, .9])
    lipk = step(.15, .75, lips); flat += lipk[..., None] * (np.log(np.array([.50, .265, .230])) - np.log(np.array([.655, .445, .325]))) * .62
    # Freckles: thick over the nose and cheekbones, thinning out to the jaw and brow; a few moles.
    fr = np.zeros((H, W), 'f4'); dens = np.clip(1.15 * bridge + 1.1 * cheek + .30 * brow + .5 * B(.02, nose_tip[1] + .02, .03, .02) * front + .05 * front, 0, 1); n = 0
    def spot(x, y, r, a, rough=.35):
        R = int(r * 2.6) + 2; yy, xx = np.mgrid[-R:R + 1, -R:R + 1]; x, y = int(x), int(y)
        if x - R < 0 or y - R < 0 or x + R >= W or y + R >= H: return
        th = np.arctan2(yy, xx); k = r * (1 + rough * (np.sin(th * 2 + a * 40) * .5 + np.sin(th * 3 + a * 71) * .4)); fr[y - R:y + R + 1, x - R:x + R + 1] = np.maximum(fr[y - R:y + R + 1, x - R:x + R + 1], a * (1 - step(.45, 1.35, np.hypot(xx, yy) / k)))
    while n < 1500:
        x, y = rng.random() * W, rng.random() * H
        if rng.random() < dens[int(y), int(x)] and lips[int(y), int(x)] < .1: spot(x, y, rng.gamma(2.6, .8) + 1.3, rng.uniform(.06, .30)); n += 1
    for mx, my, r in ((.034, lipY + .010, 6.5), (-.052, nose_tip[1] - .004, 5.), (.058, e[1] - .034, 4.5)):
        i = np.argmin(((X - mx) ** 2 + (Y - my) ** 2) + 9 * (Z < .03)); spot(i % W, i // W, r, .95, .12)
    fr = blur(fr, 1) * (1 - lipk); flat -= fr[..., None] * np.array([.36, .58, .74])

    # Relief, in rough millimetres: pores, lines, lip creases, and the wrinkles the older skins were painted with.
    old = sum(k * tone(n).mean(2) for n, k in (('old_caucasian_female', .5), ('middleage_caucasian_female', .5))); fine = np.log(np.maximum(old, .05)); fine = np.clip(blur(fine, 1) - blur(fine, 13), -.16, .10)
    def pores(cell, seed):
        r = np.random.default_rng(seed); gh, gw = int(H / cell) + 2, int(W / cell) + 2; px = (np.arange(gw)[None] + r.random((gh, gw)) * .9) * cell; py = (np.arange(gh)[:, None] + r.random((gh, gw)) * .9) * cell; s = r.uniform(.35, 1, (gh, gw)); out = np.zeros((H, W), 'f4'); R = int(cell * .55) + 1
        for oy in range(-R, R + 1):
            for ox in range(-R, R + 1):
                ix, iy = np.clip(np.round(px).astype(int) + ox, 0, W - 1), np.clip(np.round(py).astype(int) + oy, 0, H - 1); d = np.hypot(ix - px, iy - py) / (cell * .30 * (.6 + .6 * s)); np.maximum.at(out, (iy, ix), (s * np.exp(-d * d)).astype('f4'))
        return out
    pore = pores(7.5, 21) * .75 + pores(5, 22) * .45; amt = .30 + .75 * tip + .55 * bridge + .70 * cheek + .30 * chin + .20 * brow; amt = amt * (1 - lipk) * (1 - .8 * lids) * front.clip(.35)
    ang = noise(40, 31) * 9; grain = noise(3.2, 32) * .5 + noise(6, 33) * .5 - .5
    height = -.55 * pore * amt + .34 * grain * (1 - .5 * lipk) + 5.5 * fine * (.45 + .55 * (1 - lipk))
    # Brow lines and the fan at the outer corner of each eye, earned squinting at bright water.
    fy = (Y - e[1] - .032) / .0095 + .55 * np.sin(X * 60) * .3 + (noise(90, 41) - .5) * .8; height -= .6 * np.exp(-((fy - np.round(fy)) / .10) ** 2) * brow * step(.052, .03, ax) * step(e[1] + .075, e[1] + .055, Y) * (.3 + .9 * noise(70, 42))
    dx, dy = ax - (e[0] + .0165), Y - (e[1] - .001); rad = np.hypot(dx, dy); th = np.arctan2(dy, dx) / .30 + (noise(60, 43) - .5) * .7; fan = np.exp(-((th - np.round(th)) / .13) ** 2) * step(.001, .005, rad) * step(.019, .008, rad) * (np.abs(np.arctan2(dy, dx)) < .95) * front; height -= .20 * fan; flat -= (.02 * fan)[..., None]
    # Lips: fine upright creases, drier toward the edges.
    lip = noise(5, 51); u = X * 2600 + (noise(24, 52) - .5) * 5; crease = np.abs(np.sin(u * .5)) ** .5 * .5 + np.abs(np.sin(u * .83 + 1)) ** .5 * .5; height += lipk * (crease - .5) * 2.4 + lipk * (lip - .5) * .7; flat += (lipk * (crease - .75) * .16)[..., None]
    # An old scar across the left cheekbone, and a nick through the right brow.
    def scar(x0, y0, x1, y1, wd):
        t = ((X - x0) * (x1 - x0) + (Y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2); d = np.hypot(X - x0 - t * (x1 - x0), Y - y0 - t * (y1 - y0) + .0009 * np.sin(t * 7)); return np.exp(-(d / (wd * (.55 + .45 * np.sin(np.clip(t, 0, 1) * np.pi)))) ** 2) * step(-.04, .10, t) * step(1.04, .9, t) * front
    sc = scar(.036, e[1] - .024, .060, e[1] - .040, .0009); height += 2.2 * scar(.036, e[1] - .024, .060, e[1] - .040, .0004) - 1.6 * sc; flat += sc[..., None] * np.array([.12, .20, .22]); fr *= 1 - sc
    # Roots: the scalp darkens where hair grows, so the hairline has no edge.
    root = step(.040, .012, Z - .45 * (Y - 1.60)) * step(1.555, 1.585, Y + .35 * np.maximum(0, .02 - Z)); root = np.maximum(root, step(1.655, 1.672, Y)); root *= .55 + .9 * noise(7, 71) * noise(4, 72) ** .5; root = np.clip(root, 0, 1) * (1 - step(.1, .5, ears)); flat += root[..., None] * (np.log(np.array([.16, .105, .075])) - flat) * .80
    flat -= (.22 * pore * amt)[..., None] * np.array([.45, .8, .9])
    alb = np.clip(np.exp(flat), 0, 1); Image.fromarray((alb * 255 + .5).astype('u1')).save(f'{OUT}/skin.jpg', quality=90, subsampling=0)
    h2 = height; gx = np.gradient(h2, axis=1); gy = np.gradient(h2, axis=0); k = 1.0; nz = 1 / np.sqrt(1 + (gx * k) ** 2 + (gy * k) ** 2); nx, ny = -gx * k * nz, -gy * k * nz
    rough = .56 - .15 * tip - .12 * bridge - .07 * brow - .05 * cheek - .05 * chin - .16 * lipk - .10 * lids + .06 * (noise(18, 61) - .5) + .10 * pore * amt - .04 * sc
    Image.fromarray((np.stack([nx * .5 + .5, ny * .5 + .5, np.clip(rough, .2, .9)], 2) * 255 + .5).astype('u1')).save(f'{OUT}/skin-relief.jpg', quality=88, subsampling=0)
    print('skin', os.path.getsize(f'{OUT}/skin.jpg'), os.path.getsize(f'{OUT}/skin-relief.jpg'))
