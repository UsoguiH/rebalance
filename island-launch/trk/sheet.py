# python3 sheet.py ACT t0 t1 step cols out.png  -> reference frames (act's crop) on a grid, labelled
import sys, cv2, numpy as np
sys.path.insert(0, __import__('os').path.dirname(__file__))
from trk import *
act, t0, t1, st, cols, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), int(sys.argv[5]), sys.argv[6]
ims = []; nxt = t0
for i, t, f in frames(VA if act == 'A' else VB, t0, t1):
    if t + 1e-4 < nxt: continue
    nxt += st
    c = crop(act, f); c = cv2.resize(c, (400, int(400 * c.shape[0] / c.shape[1])))
    cv2.putText(c, f'{t:.3f}', (4, 16), 0, .5, (0, 0, 255), 1); ims.append(c)
while len(ims) % cols: ims.append(np.zeros_like(ims[0]))
cv2.imwrite(out, np.vstack([np.hstack(ims[i:i + cols]) for i in range(0, len(ims), cols)]))
