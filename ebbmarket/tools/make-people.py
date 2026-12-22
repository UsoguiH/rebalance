#!/usr/bin/env python3
"""Builds the townspeople's heads and hands from MakeHuman's CC0 base mesh and shape targets.

Usage: python3 -I tools/make-people.py <anny/data/mpfb2> <ara3d-data/assets>
Sources are the same two CC0 packages as tools/make-head.py. Writes src/crowd/people.bin:
several heads and one hand, each in three weights, with colour kept per vertex so that no textures are needed.
Every mix below is invented. Needs numpy and Pillow.
"""
import gzip, heapq, json, os, struct, sys
import numpy as np
from PIL import Image

MP, AR = sys.argv[1], sys.argv[2]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'crowd')
def both(name, w): return {'l-' + name: w, 'r-' + name: w * .8}

# name: sex, age (0 young, 1 old), ancestry (african, asian, caucasian), build, skin photo, extra shapes, hair colour, beard length, brow weight
HEADS = {
  'salt':   ('male', .9, (.15, .15, .70), 'minweight', 'old_caucasian_male', {'head': {'head-rectangular': .5}, 'nose': {'nose-hump-incr': .6, 'nose-scale-vert-incr': .4}, 'cheek': both('cheek-volume-decr', .6), 'eyebrows': {'eyebrows-trans-down': .3}}, (.40, .37, .33), .034, 1.1),
  'cooper': ('male', .45, (.20, .20, .60), 'maxweight', 'middleage_caucasian_male', {'head': {'head-round': .6, 'head-fat-incr': .5}, 'nose': {'nose-volume-incr': .5}, 'chin': {'chin-width-incr': .4}}, (.10, .06, .035), .014, 1.2),
  'pilot':  ('male', .35, (.80, .10, .10), 'averageweight', 'middleage_african_male', {'head': {'head-square': .4}, 'cheek': both('cheek-bones-incr', .5), 'mouth': {'mouth-lowerlip-volume-incr': .3}}, (.035, .03, .028), .009, 1.),
  'deck':   ('male', .1, (.15, .60, .25), 'averageweight', 'young_asian_male', {'head': {'head-diamond': .4}, 'nose': {'nose-width2-incr': .3}}, (.03, .024, .02), 0, .9),
  'gran':   ('female', 1., (.25, .40, .35), 'averageweight', 'old_asian_female', {'head': {'head-round': .4}, 'nose': {'nose-point-down': .5}, 'chin': {'chin-prominent-incr': .4}, 'cheek': both('cheek-trans-down', .5)}, (.42, .40, .37), 0, .5),
  'cook':   ('female', .5, (.70, .05, .25), 'maxweight', 'middleage_african_female', {'head': {'head-oval': .4, 'head-fat-incr': .35}, 'cheek': both('cheek-volume-incr', .4)}, (.03, .025, .022), 0, .8),
  'dyer':   ('female', .25, (.10, .15, .75), 'averageweight', 'middleage_caucasian_female', {'head': {'head-invertedtriangular': .4}, 'nose': {'nose-hump-decr': .3, 'nose-scale-vert-decr': .2}, 'eyebrows': {'eyebrows-trans-up': .2}}, (.16, .075, .035), 0, .7),
}
IRIS = {'salt': (.16, .20, .20), 'cooper': (.10, .055, .025), 'pilot': (.05, .025, .012), 'deck': (.05, .028, .015), 'gran': (.06, .035, .02), 'cook': (.055, .028, .015), 'dyer': (.09, .10, .05)}
BUDGET = (2100, 620, 150)
HAND = (820, 260, 64)

V, VT, F, FT, grp, cur = [], [], [], [], [], ''
for ln in open(f'{MP}/3dobjs/base.obj'):
    p = ln.split()
    if not p: continue
    if p[0] == 'v': V.append([float(x) for x in p[1:4]])
    elif p[0] == 'vt': VT.append([float(x) for x in p[1:3]])
    elif p[0] == 'g': cur = p[1]
    elif p[0] == 'f':
        q = [x.split('/') for x in p[1:5]]; a = [int(x[0]) - 1 for x in q]; b = [int(x[1]) - 1 if len(x) > 1 and x[1] else 0 for x in q]
        F.append((a + [a[-1]])[:4]); FT.append((b + [b[-1]])[:4]); grp.append(cur)
V, VT, F, FT, grp = np.array(V), np.array(VT), np.array(F), np.array(FT), np.array(grp); N0 = len(V); body = grp == 'body'
def target(path):
    d = np.zeros((N0, 3))
    for ln in gzip.open(path, 'rt'):
        if ln[0] == '#' or not ln.strip(): continue
        i, x, y, z = ln.split()[:4]; d[int(i)] = [float(x), float(y), float(z)]
    return d
def joint(p, name): return p[np.unique(F[grp == 'joint-' + name])].mean(0)
def person(sex, age, anc, build, extra):
    p = V.copy()
    for a, w in (('young', 1 - age), ('old', age)):
        if w <= 0: continue
        for r, k in zip(('african', 'asian', 'caucasian'), anc): p += w * k * target(f'{MP}/targets/macrodetails/{r}-{sex}-{a}.target.gz')
        p += w * target(f'{MP}/targets/macrodetails/universal-{sex}-{a}-averagemuscle-{build}.target.gz')
    for folder, m in extra.items():
        for k, w in m.items(): p += w * target(f'{MP}/targets/{folder}/{k}.target.gz')
    return p
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def normals(p, t):
    n = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]); o = np.zeros_like(p); np.add.at(o, t.reshape(-1), np.repeat(n, 3, 0)); return o / np.maximum(np.linalg.norm(o, axis=1, keepdims=True), 1e-12)
def linear(c): return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def tris(q): t = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); return t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]

def thin(p, c, k, t, budget, colour=.0022):
    """Edge collapse by quadric error; colour differences count as if they were distance, so brows and lips survive."""
    p, c, k = p.astype('f8').copy(), c.astype('f8').copy(), k.copy(); T = [tuple(int(v) for v in x) for x in t]; live = len(T); dead = [False] * len(T)
    Q = np.zeros((len(p), 4, 4)); at = [set() for _ in p]; edges = {}
    n = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]); ar = np.linalg.norm(n, axis=1); n = n / np.maximum(ar, 1e-15)[:, None]; pl = np.concatenate([n, -(n * p[t[:, 0]]).sum(1)[:, None]], 1)
    for i, f in enumerate(T):
        q = np.outer(pl[i], pl[i]) * ar[i]
        for v in f: Q[v] += q; at[v].add(i)
        for a, b in ((f[0], f[1]), (f[1], f[2]), (f[2], f[0])): edges.setdefault((min(a, b), max(a, b)), []).append(i)
    for (a, b), fs in edges.items():
        if len(fs) == 1: # rims stay where they are
            e = p[b] - p[a]; m = np.cross(e, n[fs[0]]); L = np.linalg.norm(m)
            if L > 0: m /= L; q = np.outer(np.r_[m, -m @ p[a]], np.r_[m, -m @ p[a]]) * (e @ e) * 6; Q[a] += q; Q[b] += q
    stamp = [0] * len(p)
    def cost(a, b):
        q = Q[a] + Q[b]; best = None
        for w in (.5, 0., 1.):
            x = p[a] * (1 - w) + p[b] * w; h = np.r_[x, 1]; e = h @ q @ h
            if best is None or e < best[0]: best = (e, w)
        L2 = ((p[a] - p[b]) ** 2).sum(); dc = ((np.sqrt(c[a]) - np.sqrt(c[b])) ** 2).sum() + (.5 if k[a] != k[b] else 0)
        return best[0] + (dc * colour ** 2 + 1e-9) * L2 ** .5 * 20 + L2 * L2 * 1e-2, best[1]
    h = []
    def push(a, b): e, w = cost(a, b); heapq.heappush(h, (e, a, b, w, stamp[a], stamp[b]))
    for a, b in edges: push(a, b)
    while live > budget and h:
        e, a, b, w, sa, sb = heapq.heappop(h)
        if stamp[a] != sa or stamp[b] != sb: continue
        x = p[a] * (1 - w) + p[b] * w; both_ = at[a] & at[b]; ok = True
        for v in (a, b):
            for i in at[v] - both_:
                f = T[i]; o = [p[u] for u in f]; m = [x if u == v else p[u] for u in f]; n0 = np.cross(o[1] - o[0], o[2] - o[0]); n1 = np.cross(m[1] - m[0], m[2] - m[0])
                if n0 @ n1 < .25 * np.linalg.norm(n0) * np.linalg.norm(n1): ok = False; break
            if not ok: break
        if ok:
            na = {u for i in at[a] for u in T[i]}; nb = {u for i in at[b] for u in T[i]}
            if len(na & nb) - 2 > len(both_): ok = False
        if not ok: continue
        p[a] = x; c[a] = c[a] * (1 - w) + c[b] * w; k[a] = k[a] if w <= .5 else k[b]; Q[a] = Q[a] + Q[b]
        for i in both_:
            dead[i] = True; live -= 1
            for u in T[i]: at[u].discard(i)
        for i in list(at[b]): T[i] = tuple(a if u == b else u for u in T[i]); at[a].add(i)
        at[b] = set(); stamp[a] += 1; stamp[b] += 1
        for u in {u for i in at[a] for u in T[i]} - {a}: push(min(a, u), max(a, u))
    t = np.array([f for i, f in enumerate(T) if not dead[i]]); u, inv = np.unique(t, return_inverse=True)
    return p[u], c[u], k[u], inv.reshape(-1, 3)

def eye(c, r, iris, fine):
    """Front of an eyeball in rings: pupil, iris, white."""
    deg, seg = (([0, 9, 10.5, 21, 23.5, 44, 72], 10) if fine else ([0, 21, 24, 70], 7)); P, C, T = [], [], []; iris = np.array(iris); white = np.array([.50, .43, .37])
    for i, a in enumerate(np.radians(deg)):
        d = deg[i]; col = np.array([.008] * 3) if fine and d < 10 else iris * .55 if not fine and d == 0 else iris * (1.5 if d < 15 else .6) if d < 22 else white * (1 if d < 50 else .7)
        for j in range(seg): b = 2 * np.pi * j / seg; P.append(c + r * np.array([np.sin(a) * np.cos(b), np.sin(a) * np.sin(b), np.cos(a)])); C.append(col)
        if i:
            for j in range(seg): k = (j + 1) % seg; o = (i - 1) * seg; T += [[o + j, o + seg + j, o + seg + k], [o + j, o + seg + k, o + k]]
    P = np.array(P); return P, np.array(C), np.full(len(P), 2), np.array(T)[seg if False else 0:]

sections, blob = {}, b''
def put(name, a, t):
    global blob
    a = np.ascontiguousarray(np.asarray(a).astype(t)); blob += b'\0' * (-len(blob) % 4); sections[name] = [len(blob), int(a.size), a.dtype.str[1:]]; blob += a.tobytes()
def save(name, p, c, k, t):
    # Positions to a tenth of a millimetre, colour as the square root of linear light, kind in the fourth byte.
    n = normals(p, t); put(name + '.p', np.round(p * 10000 if abs(p).max() < 3 else p, 0), '<i2'); put(name + '.n', np.round(np.c_[n, np.zeros(len(n))] * 127), 'i1'); put(name + '.c', np.c_[np.round(np.sqrt(np.clip(c, 0, 1)) * 255), k], 'u1'); put(name + '.i', t, '<u2')
    return len(t)

def proxy_points(p, name):
    d = gzip.open(f'{AR}/proxies/{name}.pack').read(); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); b = d[8 + n:]
    a = {x['name']: np.frombuffer(b, {'Uint32Array': '<u4', 'Float32Array': '<f4', 'Uint8Array': 'u1'}[x['type']], x['length'], x['offset']) for x in h['arrays']}
    r = a['refs'].reshape(-1, 3); w = a['weights'].reshape(-1, 3); k = np.array([abs(p[i][ax] - p[j][ax]) / den for ax, (i, j, den) in enumerate(h['meta']['scale'])]); return (p[r] * w[..., None]).sum(1) + a['offsets'].reshape(-1, 3) * k

names = []
for name, (sex, age, anc, build, photo, extra, hair, beard, brow) in HEADS.items():
    p = person(sex, age, anc, build, extra); bv = np.unique(F[body]); top = p[bv][:, 1].max()
    eyes = [np.unique(F[grp == g]) for g in ('helper-l-eye', 'helper-r-eye')]; cL, cR = (p[e].mean(0) for e in eyes); mid = (cL + cR) / 2
    S = (.224 if sex == 'male' else .218) / ((top - mid[1]) * 2.02)
    zf = (p[bv] - mid) * S; zf = zf[(abs(zf[:, 0]) < .02) & (zf[:, 1] > -.022) & (zf[:, 1] < .008)][:, 2].max(); off = np.array([0, 1.592, .106 - zf])
    fit = lambda q: (q - mid) * S + off
    P = fit(p); cq = P[F]; r = np.hypot(cq[..., 0], cq[..., 2] + .015).max(1); keep = body & (cq[..., 1].min(1) > 1.385) & ((cq[..., 1].min(1) > 1.47) | (r < .078)); f, ft = F[keep], FT[keep]
    # Nothing inside the mouth or behind the eyes is ever seen.
    n = np.cross(P[f[:, 2]] - P[f[:, 0]], P[f[:, 3]] - P[f[:, 1]]); m = P[f].mean(1); mouthc = P[bv]; lip = P[[int(i) for i in bv if False]] if False else None
    inside = (abs(m[:, 0]) < .03) & (m[:, 2] < .070) & (m[:, 1] > 1.50) & (m[:, 1] < 1.545) & (m[:, 2] > .0); f, ft = f[~inside], ft[~inside]
    used, inv = np.unique(f, return_inverse=True); f = inv.reshape(-1, 4); q = P[used]
    uv = np.zeros((len(used), 2)); uv[f.reshape(-1)] = VT[ft.reshape(-1)]
    im = Image.open(f'{AR}/textures/skin_{photo}_bare.jpg').convert('RGB'); im = np.asarray(im.resize((512, 512), Image.BOX)).astype('f4') / 255; col = linear(im[np.clip(((1 - uv[:, 1]) * 511).round().astype(int), 0, 511), np.clip((uv[:, 0] * 511).round().astype(int), 0, 511)])
    t = tris(f); nn = normals(q, t); kind = np.zeros(len(q), int); x, y, z = q.T
    # Brows, from where MakeHuman would put them.
    b = fit(proxy_points(p, 'eyebrows_eyebrow012')); d = np.sqrt(((q[:, None] - b[None]) ** 2).sum(2)).min(1); w = (1 - step(.002, .0075, d)) * .85 * min(1, brow); hc = np.array(hair); col = col * (1 - w[:, None]) + hc * w[:, None]; q = q + nn * (.0022 * brow * w)[:, None]
    # Lips and the socket shade that a photo without light does not have.
    for e in (0, 1): ec = fit(p[eyes[e]]).mean(0); d = np.sqrt((((q - ec) * [1, 1.25, 1]) ** 2).sum(1)); col *= (1 - .40 * (1 - step(.013, .026, d)))[:, None]
    # Hair: the scalp itself is raised and coloured. Most of it goes under a hat.
    ang = np.arctan2(x, z + .005); line = np.interp(abs(ang), [0, .5, .95, 1.3, 1.62, 1.9, 2.4, 3.2], [1.668, 1.662, 1.640, 1.585, 1.575, 1.545, 1.500, 1.490]) + (.018 * age if sex == 'male' else 0) * np.cos(ang).clip(0)
    ear = (abs(x) > .066) & (abs(z + .002) < .024) & (y < 1.615) & (y > 1.535); w = step(-.004, .006, y - line) * ~ear; wob = .5 + .5 * np.sin(ang * 23 + y * 160) * np.sin(y * 90 + ang * 7)
    q = q + nn * (w * (.005 + .006 * wob + (.004 if sex == 'female' else 0)))[:, None]; col = col * (1 - w[:, None]) + (hc * (.7 + .6 * wob[:, None])) * w[:, None]; kind[w > .5] = 1
    if beard:
        chin = q[(abs(x) < .012) & (z > .03) & (y < 1.545)]; cy = chin[:, 1][chin[:, 2].argmax()] - .012 if len(chin) else 1.49; my = 1.592 - .068
        low = 1.592 - .078; edge = np.interp(abs(ang), [0, .22, .45, .8, 1.15, 1.5], [low + .024, low + .022, low + .004, low + .006, low + .030, low + .075]); d = edge - y; lipz = (abs(x) < .026) & (abs(y - (1.592 - .069)) < .0085) & (z > .06)
        w = step(-.003, .006, d) * step(1.75, 1.45, abs(ang)) * step(1.468, 1.484, y + .30 * np.maximum(0, .05 - z) * 0) * ~lipz; w = np.where((y < 1.475) & (z < .045), 0, w)
        long = beard * step(.0, .055, d) * (.7 + .5 * wob) + .004; q = q + nn * (w * long * .55)[:, None] + np.array([0, -1, .18]) * (w * long * step(.02, .06, d) * .9)[:, None]
        col = col * (1 - w[:, None]) + hc * (.7 + .7 * wob[:, None]) * w[:, None]; kind[w > .5] = 1
    sizes = []
    for i, n in enumerate(BUDGET):
        a = thin(q, col, kind, t, n)
        if i < 2:
            for e in (0, 1):
                g = fit(p[eyes[e]]); c = (g.max(0) + g.min(0)) / 2; E = eye(c, (g.max(0) - g.min(0))[:2].mean() / 2 * .995, IRIS[name], i == 0); a = (np.r_[a[0], E[0]], np.r_[a[1], E[1]], np.r_[a[2], E[2]], np.r_[a[3], E[3] + len(a[0])])
        sizes.append(save(f'{name}.{i}', *a))
    names.append(name); print(name, 'S %.4f' % S, 'top %.3f' % q[:, 1].max(), sizes, flush=True)

# One left hand: origin at the wrist, -Y to the fingertips, +Z the thumb, -X the palm.
p = person('male', .4, (.2, .3, .5), 'averageweight', {'hands': {'l-hand-fingers-distance-decr': .5}})
w, mk, ik, pk, tip, th = (joint(p, 'l-' + n) for n in ('hand', 'finger-3-1', 'finger-2-1', 'finger-5-1', 'finger-3-4', 'finger-1-3'))
Y = w - mk; Y /= np.linalg.norm(Y); Z = ik - pk; Z -= Y * (Z @ Y); Z /= np.linalg.norm(Z); X = np.cross(Y, Z)
B = np.stack([X, Y, Z], 1); S = .102; h = (p - w) @ B * S; near = (np.linalg.norm(p - w, axis=1) * S < .24) & (h[:, 1] < .034); keep = body & near[F].all(1); f, ft = F[keep], FT[keep]
used, inv = np.unique(f, return_inverse=True); f = inv.reshape(-1, 4); q = h[used]; uv = np.zeros((len(used), 2)); uv[f.reshape(-1)] = VT[ft.reshape(-1)]
print('hand', len(used), 'thumb', np.round((th - w) @ B * S, 3), 'knuckle', np.round((mk - w) @ B * S, 3), 'tip', np.round((tip - w) @ B * S, 3))
# Fingers at rest curl toward the palm: bent evenly past the knuckles. The thumb keeps its own line.
kn = -((mk - w) @ B * S)[1]; ln = kn - ((tip - w) @ B * S)[1] - 2 * kn; thumb = step(.030, .044, q[:, 2]) * (q[:, 1] > -kn - .035); d = np.maximum(0, -q[:, 1] - kn) * (1 - thumb); a = d / ln * 1.15; R = np.where(d > 0, ln / 1.15, 1); flat = q[:, 0].copy()
bend = d > 0; q[bend, 0] = (flat * np.cos(a) - R * (1 - np.cos(a)))[bend]; q[bend, 1] = (-kn - R * np.sin(a) - flat * np.sin(a))[bend]
im = np.asarray(Image.open(f'{AR}/textures/skin_middleage_caucasian_male_bare.jpg').convert('RGB').resize((512, 512), Image.BOX)).astype('f4') / 255; col = linear(im[np.clip(((1 - uv[:, 1]) * 511).round().astype(int), 0, 511), np.clip((uv[:, 0] * 511).round().astype(int), 0, 511)]); col /= np.median(col, 0) # only the variation: the tone comes from the person
print('hand', [save(f'hand.{i}', *thin(q, np.clip(col * .4, 0, 1), np.zeros(len(q), int), tris(f), n)) for i, n in enumerate(HAND)])
tone = {n: None for n in names}
h = json.dumps({'sections': sections, 'heads': names, 'knuckle': round(float(kn), 4)}).encode(); h += b' ' * (-len(h) % 4)
os.makedirs(OUT, exist_ok=True); open(f'{OUT}/people.bin', 'wb').write(struct.pack('<4sI', b'EBP1', len(h)) + h + blob); print('people.bin', 8 + len(h) + len(blob))
