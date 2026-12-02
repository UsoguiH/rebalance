"""Leaf spacing inside the canopy and along its outer ring."""
import cv2, numpy as np, sys
img = cv2.imread(sys.argv[1]); hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV).astype(int)
g = ((hsv[:,:,0] > 28) & (hsv[:,:,0] < 85) & (hsv[:,:,1] > 80) & (hsv[:,:,2] > 120)).astype(np.uint8)
g[1250:] = 0
# split touching leaves a little
g = cv2.erode(g, np.ones((3,3), np.uint8))
n, lab, st, cen = cv2.connectedComponentsWithStats(g, 8)
C = np.array([cen[i] for i in range(1, n) if 150 < st[i][4] < 650])
D = np.hypot(*(C[:, None] - C[None]).transpose(2, 0, 1)); np.fill_diagonal(D, 1e9)
print("leaves found", len(C), " nearest-neighbour distance median %.1f px" % np.median(D.min(1)))
# canopy outline from a closed mask of everything non-white
nonwhite = (img.min(axis=2) < 225).astype(np.uint8); nonwhite[1250:] = 0
mask = cv2.morphologyEx(nonwhite, cv2.MORPH_CLOSE, np.ones((25,25), np.uint8))
cnts, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
c = max(cnts, key=cv2.contourArea); per = cv2.arcLength(c, True)
dist = np.array([abs(cv2.pointPolygonTest(c, (float(x), float(y)), True)) for x, y in C])
rim = C[dist < 22]
print("canopy outline %.0f px, area %.0f px², leaves within 22 px of edge: %d  -> one per %.1f px of outline" % (per, cv2.contourArea(c), len(rim), per / max(len(rim), 1)))
print("interior leaves %d -> one per %.0f px² of canopy" % (len(C) - len(rim), cv2.contourArea(c) / max(len(C) - len(rim), 1)))
