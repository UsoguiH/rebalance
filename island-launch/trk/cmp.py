# python3 cmp.py ACT off out.png r1 r2 ...  -> rows of [reference | film | 50% blend] at reference times r
import sys, subprocess, cv2, numpy as np
sys.path.insert(0, '/tmp/claude-0/s/955908676287/scratchpad/trk')
from trk import *
act, off, out, rs = sys.argv[1], float(sys.argv[2]), sys.argv[3], [float(v) for v in sys.argv[4:]]
FROM = {'A': -2.6, 'B': 14.8, 'C': 26.25}[act]
D = '/tmp/claude-0/s/955908676287/scratchpad/cmp'
ts = [round(r - off + FROM, 4) for r in rs]
subprocess.run(['node', '/home/user/rebalance/island-launch/render/stills.js', D] + [str(t) for t in ts], check=True)
pick = {}; prevf = None
for i, tt, f in frames(VA if act == 'A' else VB, 0, max(rs) + .1):
    for r in rs:
        if tt <= r + 1e-4: pick[r] = f
rows = []
for r, t in zip(rs, ts):
    f = pick[r]
    src = crop(act, f)
    if act != 'A':
        k = 1920 / src.shape[1]; src = cv2.resize(src, (1920, int(src.shape[0] * k)))[36:36 + 1080]
    src = cv2.resize(src, (960, 540))
    fl = cv2.imread(f'{D}/t{t:.2f}.png'); fl = cv2.resize(fl, (960, 540))
    bl = cv2.addWeighted(src, .5, fl, .5, 0)
    row = np.hstack([src, fl, bl]); cv2.putText(row, f'r={r:.3f}', (8, 28), 0, .9, (0, 0, 255), 2)
    rows.append(row)
cv2.imwrite(out, np.vstack(rows))
