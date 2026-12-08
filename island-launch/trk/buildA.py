# expA.json (raw per-frame measurements) -> island-launch/tracks/A.js (what the film replays)
import json, math, os
d = json.load(open('expA.json'))
T = d['t']; N = len(T); CELL = 4.8
out = {'t': T}
# ---- the bot, its avatar self, the device
out['bot'] = d['bot']
out['av'] = [None if v and v['k'] == 'b' and t < 8.06 else v for t, v in zip(T, d['av'])]
enter = {6.865: 222.9, 6.881: 222.9, 6.896: 212.0, 6.913: 212.0, 6.929: 197.0, 6.945: 197.0, 6.961: 182.2, 6.977: 182.2}
for i, t in enumerate(T):   # once grown, the island is 56.4 cells tall: where the bot touches it, keep its bottom edge
    v = d['isl'][i]
    x = d['itx'][i]
    if x and (x[3] - x[1]) > 26 * CELL: d['itx'][i] = x = None
    if v and t > 7.7 and abs((v[3] - v[1]) - 56.4 * CELL) > 2 * CELL:
        if x: v[1] = round(x[1] - 20.5 * CELL, 1); v[3] = round(v[1] + 56.4 * CELL, 1)
        else: v[1] = round(v[3] - 56.4 * CELL, 1)
ph = []
for i, t in enumerate(T):
    isl = d['isl'][i]; v = None
    if t < 6.85: v = None
    elif t < 7.0: v = next((enter[k] for k in enter if abs(k - t) < .006), None)
    elif t < 7.6: v = d['ph'][i] / CELL if d['ph'][i] else None
    elif isl and t < 10.36: v = (isl[1] + isl[3]) / 2 / CELL - 42.9
    ph.append(round(v * CELL, 1) if v else None)
out['ph'] = ph
out['isl'] = [v if 6.92 < t < 10.36 else None for t, v in zip(T, d['isl'])]
for n in ['deny', 'allow', 'wave', 'itx', 'pill', 'bub', 'bubin', 'chat', 'chatx', 'card', 'reply', 'rdots']: out[n] = d[n]
# ---- words: per line, each word's [x0, x1, yc] per frame (or null)
LINES = {'L1': (3.3, 4.95, 90, 125), 'L2': (4.9, 6.95, 55, 80), 'L3': (9.25, 10.36, 55, 80), 'S2': (10.36, 11.48, 45, 75)}
W = {}
for name, (t0, t1, y0, y1) in LINES.items():
    words = []   # each: {'cx': last centre, 'tr': [None]*N}
    for i, t in enumerate(T):
        if not (t0 < t < t1) or not d['words'][i]: continue
        segs = [s for s in d['words'][i] if y0 * CELL < s[2] < y1 * CELL and s[5] > 200000 and s[1] - s[0] > 1.5 * CELL]
        used = set()
        for s in sorted(segs, key=lambda s: s[0]):
            cx = (s[0] + s[1]) / 2
            best = None
            for k, w in enumerate(words):
                if k in used: continue
                dd = abs(w['cx'] - cx)
                if dd < 22 * CELL and (best is None or dd < best[0]): best = (dd, k)
            if best is None:
                words.append({'cx': cx, 'tr': [None] * N}); k = len(words) - 1
            else: k = best[1]
            used.add(k); words[k]['cx'] = cx
            words[k]['tr'][i] = [s[0], s[1], s[2]]
    words = [w for w in words if sum(x is not None for x in w['tr']) > 3]
    words.sort(key=lambda w: next(x for x in w['tr'] if x)[0])
    W[name] = [w['tr'] for w in words]
    print(name, len(words), [next(x for x in w['tr'] if x)[:2] for w in words])
out['W'] = W
os.makedirs('/home/user/rebalance/island-launch/tracks', exist_ok=True)
js = ('// Act A, traced from the reference frame by frame (tools: trk/*.py). Film px, one entry per source frame;\n'
      '// t is the source time the frame appears (the act\'s own clock r). Generated: do not edit by hand.\n'
      'var TRK = window.TRK || {}; TRK.A = ' + json.dumps(out, separators=(',', ':')) + ';\n')
open('/home/user/rebalance/island-launch/tracks/A.js', 'w').write(js)
print(len(js) // 1024, 'KB')
