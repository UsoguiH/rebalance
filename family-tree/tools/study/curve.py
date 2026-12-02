"""Heading of traced branches (degrees from vertical, + = outward) every 80 px from the trunk up."""
import json, numpy as np, sys
for t in json.load(open(sys.argv[1])):
    pts = np.array([(r[3], r[4]) for r in t["rec"]][::-1], float)   # trunk -> tip
    if len(pts) < 50: continue
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]
    side = 1 if t["tip"][0] > 488 else -1
    hd = []
    for s in range(0, int(d[-1]) - 40, 80):
        a = pts[np.searchsorted(d, s)]; b = pts[np.searchsorted(d, s + 40)]
        hd.append(round(np.degrees(np.arctan2((b[0] - a[0]) * side, a[1] - b[1]))))
    print(f"tip ({t['tip'][0]:.0f},{t['tip'][1]:.0f}) outward heading every 80px from trunk: {hd}")
