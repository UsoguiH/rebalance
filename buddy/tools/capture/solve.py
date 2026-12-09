# Turn the capture (cap.json) into motion clips: position, scale, smear, smear angle, sphere roll, eye openness.
import json, math, sys
import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Rot

cap = {r['i']: r for r in json.load(open(sys.argv[1])) if 'x' in r}
A0 = 72.0  # rest cap radius (px) = W/2 at rest

def eye_local(sig, side):
    return np.array([math.sin(sig * side), 0.0, math.cos(sig * side)])

def centers(r):
    a = r['W'] / 2; c = max(0.0, (r['L'] - r['W']) / 2)
    u = np.array([math.cos(math.radians(r['ang'])), math.sin(math.radians(r['ang']))])
    return a, c, u

def predict(w, sig, a):
    R = Rot.from_rotvec(w).as_matrix()
    return [R @ eye_local(sig, s) * a for s in (-1, 1)]

def fit(r, sig, w0, cap_choice=None):
    a, c, u = centers(r)
    eyes = r['eyes']
    best = None
    opts = [0.0] if c < 2 else [c, -c]
    perms = [eyes] if len(eyes) < 2 else [eyes, eyes[::-1]]
    for off in opts:
        for pe in perms:
            cc = u * off
            obs = [np.array([e['x'], e['y']]) - cc for e in pe]
            def res(w, obs=obs):
                P = predict(w, sig, a)
                out = []
                if len(obs) == 2:
                    for k in range(2): out += list((P[k][:2] - obs[k]) / a)
                elif len(obs) == 1:
                    d = [np.linalg.norm(P[k][:2] - obs[0]) for k in range(2)]
                    k = int(np.argmin(d)); out += list((P[k][:2] - obs[0]) / a)
                out += list((w - w0) * 0.05)  # continuity with the previous frame
                for k in range(2): out.append(max(0.0, 0.05 - P[k][2] / a) * 4)  # visible eyes face the camera
                return out
            sol = least_squares(res, w0, method='lm')
            if best is None or sol.cost < best[0]: best = (sol.cost, sol.x, off)
    return best

# 1) video rest: fit split + rotation on frames 123..131
rest = [cap[i] for i in range(123, 132)]
def res_rest(p):
    sig, w = p[0], p[1:]
    out = []
    for r in rest:
        a, c, u = centers(r)
        P = predict(w, sig, a)
        for k in range(2): out += list((P[k][:2] - np.array([r['eyes'][k]['x'], r['eyes'][k]['y']])) / a)
    return out
sol = least_squares(res_rest, [0.3, 0.0, 0.0, 0.0], method='lm')
SIG = sol.x[0]; W_REST = sol.x[1:]
print('video split deg', math.degrees(SIG), 'rest rotvec', W_REST, 'resid', sol.cost, file=sys.stderr)
R_REST = Rot.from_rotvec(W_REST)

# 2) every frame (unique), continuity from frame 131 backwards and forwards
lo, hi = int(sys.argv[3]), int(sys.argv[4])
idxs = [i for i in range(lo, hi + 1) if i in cap]
uniq = []
for i in idxs:
    r = cap[i]
    if uniq:
        q = cap[uniq[-1]]
        if abs(q['x'] - r['x']) < 0.01 and abs(q['y'] - r['y']) < 0.01 and abs(q['L'] - r['L']) < 0.01 and len(q['eyes']) == len(r['eyes']) and all(abs(e['x'] - f['x']) < 0.6 and abs(e['y'] - f['y']) < 0.6 for e, f in zip(q['eyes'], r['eyes'])):
            continue
    uniq.append(i)
sol_w = {}
anchor = 131 if 131 in uniq else uniq[-1]
order_back = [i for i in reversed(uniq) if i <= anchor]
order_fwd = [i for i in uniq if i > anchor]
for order in (order_back, order_fwd):
    w = W_REST.copy()
    for i in order:
        r = cap[i]
        if len(r['eyes']) == 0:
            sol_w[i] = None; continue
        b = fit(r, SIG, w)
        w = b[1]; sol_w[i] = (w.copy(), b[2], b[0])
out = []
for i in uniq:
    r = cap[i]
    a, c, u = centers(r)
    s = sol_w.get(i)
    rec = {'f': i, 'x': r['x'], 'y': r['y'], 'a': a, 'c': c, 'ang': r['ang'], 'n': len(r['eyes'])}
    if s:
        d = Rot.from_rotvec(s[0]) * R_REST.inv()
        q = d.as_quat()  # x y z w
        rec.update({'q': [round(float(v), 5) for v in q], 'cap': round(float(s[1]), 2), 'err': round(float(s[2]), 5)})
    # eye openness: long-axis length vs the predicted length of an eye at this pose (rest eye len 39.3 at a=72)
    if r['eyes']:
        rec['elen'] = [e['len'] for e in r['eyes']]; rec['ewid'] = [e['wid'] for e in r['eyes']]
    out.append(rec)
json.dump({'split': math.degrees(SIG), 'rest': list(W_REST), 'A0': A0, 'frames': out}, open(sys.argv[2], 'w'))
prevq = None
for rec in out:
    step = None
    if 'q' in rec:
        if prevq is not None: step = round(math.degrees((Rot.from_quat(rec['q']) * Rot.from_quat(prevq).inv()).magnitude()), 1)
        prevq = rec['q']
    eu = Rot.from_quat(rec['q']).as_euler('xyz', degrees=True).round(0) if 'q' in rec else None
    print(rec['f'], round(rec['x']), round(rec['y']), 'a', round(rec['a']), 'c', round(rec['c']), 'ang', round(rec['ang']), 'cap', rec.get('cap'), 'err', rec.get('err'), 'euler', eu, 'step', step)
