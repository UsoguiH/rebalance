"""Measure branch thickness: skeleton of the brown mask + distance transform.
Reports thickness histogram, thickness change along branches, and twig widths."""
import cv2, numpy as np, sys
from skimage.morphology import skeletonize
img = cv2.imread(sys.argv[1]); hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV).astype(int)
H, W = img.shape[:2]
brown = ((hsv[:,:,0] < 24) & (hsv[:,:,1] > 90) & (hsv[:,:,2] < 175) & (hsv[:,:,2] > 25)).astype(np.uint8)
brown = cv2.morphologyEx(brown, cv2.MORPH_CLOSE, np.ones((3,3), np.uint8))
brown[1225:, :] = 0                      # canopy only (trunk measured separately)
dist = cv2.distanceTransform(brown, cv2.DIST_L2, 5)
sk = skeletonize(brown > 0)
w = dist[sk] * 2
print("skeleton px:", sk.sum())
hist = np.histogram(w, bins=[0,3,4,5,6,7,8,10,12,15,20,25,30,40,60])
for a, b, c in zip(hist[1][:-1], hist[1][1:], hist[0]): print(f"  width {a:>4.0f}-{b:<4.0f} {c:6d} px of skeleton")
# twig vs branch colour
print("brown median rgb", np.median(img[brown > 0][:, ::-1], 0))
# edge vs centre colour on thick branches
thick = dist > 8
edge = (dist > 0.5) & (dist < 2) & (cv2.dilate(thick.astype(np.uint8), np.ones((19,19))) > 0)
print("thick-branch centre rgb", np.median(img[thick][:, ::-1], 0), " edge rgb", np.median(img[edge][:, ::-1], 0))
np.save(sys.argv[2], dist * sk)
