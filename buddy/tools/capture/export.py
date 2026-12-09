# Export motion clips (radii units, relative to each clip's end anchor) to buddy/motion-data.js
import json, math, sys
import numpy as np
from scipy.spatial.transform import Rotation as Rot, Slerp

S = json.load(open(sys.argv[1]))
cap = {r['i']: r for r in json.load(open(sys.argv[2])) if 'x' in r}
A0 = 72.0
fr = {r['f']: r for r in S['frames']}

def eye_open(i, a):
    e = cap[i]['eyes']
    if not e: return 0.0
    h = np.mean([x['h'] for x in e])
    return float(min(1.0, h / (40.0 * a / A0)))

def clip(f0, f1, anchor, blink=None, override=None, scale_norm=None):
    ids = [f for f in sorted(fr) if f0 <= f <= f1]
    ax, ay = fr[anchor]['x'], fr[anchor]['y']
    rows = []
    prev_ang = None; prev_q = None
    for f in ids:
        r = dict(fr[f])
        if override and f in override: r.update(override[f])
        ang = r['ang']
        if prev_ang is not None:
            while ang - prev_ang > 90: ang -= 180
            while ang - prev_ang < -90: ang += 180
        prev_ang = ang
        q = r.get('q')
        if q is not None:
            q = np.array(q)
            if prev_q is not None and np.dot(q, prev_q) < 0: q = -q
            prev_q = q
        cs = 0.0
        if r['c'] >= 2 and r.get('cap') is not None: cs = 1.0 if r['cap'] > 0 else -1.0
        op = 1.0
        if blink and blink[0] <= f <= blink[1]: op = eye_open(f, r['a'])
        rows.append([(f - f0) / 60, (r['x'] - ax) / A0, (r['y'] - ay) / A0, r['a'] / A0, r['c'] / A0, ang, cs, None if q is None else list(q), op])
    # fill missing rotations by slerp
    known = [k for k, row in enumerate(rows) if row[7] is not None]
    for k, row in enumerate(rows):
        if row[7] is None:
            lo = max([j for j in known if j < k], default=None); hi = min([j for j in known if j > k], default=None)
            if lo is None: row[7] = rows[hi][7]
            elif hi is None: row[7] = rows[lo][7]
            else:
                t = (row[0] - rows[lo][0]) / (rows[hi][0] - rows[lo][0])
                sl = Slerp([0, 1], Rot.from_quat([rows[lo][7], rows[hi][7]]))
                row[7] = list(sl([t]).as_quat()[0])
    if scale_norm:
        # divide the size (and offsets) by a ramp so the clip ends at the rest size
        t0, t1, end = scale_norm
        for row in rows:
            k = 1 + (end - 1) * min(1, max(0, (row[0] - t0) / (t1 - t0)))
            row[1] /= k; row[2] /= k; row[3] /= k; row[4] /= k
    out = []
    for row in rows:
        t, x, y, s, c, ang, cs, q, op = row
        out.append([round(t, 4), round(x, 4), round(y, 4), round(s, 4), round(c, 4), round(ang, 2), cs] + [round(float(v), 5) for v in q] + [round(op, 3)])
    return out

# arrive: frames 44/46 are clipped by the top of the screen: keep their position, borrow shape/rotation from 48
ov = {f: {k: fr[48][k] for k in ('a', 'c', 'ang', 'q', 'cap')} for f in (44, 46)}
arrive = clip(44, 131, 131, override=ov)
blink = clip(131, 147, 131, blink=(131, 147))
for row in blink:  # blink is eyes only
    row[1] = row[2] = 0.0; row[3] = 1.0; row[4] = 0.0; row[7:11] = [0, 0, 0, 1]
last = blink[-1][:]; last[0] = round(last[0] + 1 / 30, 4); last[11] = 1.0; blink.append(last)
catch = clip(141, 250, 250, blink=(181, 203), scale_norm=((174 - 141) / 60, (250 - 141) / 60, fr[250]['a'] / A0))
# rotations of 'catch' relative to its end pose (so it starts and ends on the rest face)
def rel_end(rows):
    qe = Rot.from_quat(rows[-1][7:11]).inv()
    for row in rows:
        q = (Rot.from_quat(row[7:11]) * qe).as_quat()
        row[7:11] = [round(float(v), 5) for v in q]
rel_end(catch)
# after the impact the measured outline includes the headset: no real smear there
for row in catch:
    if row[0] >= (174 - 141) / 60: row[4] = 0.0; row[6] = 0.0
# start and end on the rest point / rest face: remove the linear drift between the two ends
T = catch[-1][0]; x0, y0 = catch[0][1], catch[0][2]; q0 = Rot.from_quat(catch[0][7:11])
sl = Slerp([0, T], Rot.concatenate([q0, Rot.identity()]))
for row in catch:
    k = row[0] / T
    row[1] = round(row[1] - x0 * (1 - k), 4); row[2] = round(row[2] - y0 * (1 - k), 4)
    q = (Rot.from_quat(row[7:11]) * sl([row[0]])[0].inv()).as_quat()
    row[7:11] = [round(float(v), 5) for v in q]
data = {
    'fps': 60, 'restRadiusPx': A0, 'videoSplitDeg': round(S['split'], 3),
    'fields': ['t', 'x', 'y', 'scale', 'smear', 'smearAngle', 'capSide', 'qx', 'qy', 'qz', 'qw', 'eyeOpen'],
    'clips': {
        'arrive': {'from': 44, 'to': 131, 'swoopEnd': 87, 'samples': arrive},
        'blink': {'from': 131, 'to': 147, 'samples': blink},
        'catch': {'from': 141, 'to': 250, 'samples': catch},
    },
}
js = '// Motion capture of the reference animation (60 fps screen recording), measured frame by frame\n'
js += '// with buddy/tools/capture/*.py. Units: body radii; positions are relative to each clip\'s final rest\n'
js += '// point; q is the rotation of the face sphere relative to its rest orientation.\n'
js += 'window.BUDDY_MOTION = ' + json.dumps(data, separators=(',', ':')) + ';\n'
open(sys.argv[3], 'w').write(js)
print({k: len(v['samples']) for k, v in data['clips'].items()}, len(js))
