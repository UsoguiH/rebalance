"""Redraw the traced branch paths using only the thickness rule (w = 6.5 + 0.047·reach) and compare with the picture."""
import cv2, numpy as np, json, sys
img = cv2.imread(sys.argv[1]); tr = json.load(open(sys.argv[2])); out = sys.argv[3]
H, W = img.shape[:2]
mine = np.full_like(img, 255)
hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV).astype(int)
brown = ((hsv[:,:,0] < 24) & (hsv[:,:,1] > 90) & (hsv[:,:,2] < 175) & (hsv[:,:,2] > 25))
ref = np.full_like(img, 255); ref[brown] = (13, 54, 106)
err = []
for t in tr:
    for L, b, w, x, y in t["rec"]:
        if y > 1180: continue
        model = 6.5 + 0.047 * L
        cv2.circle(mine, (x, y), max(1, int(round(model / 2))), (13, 54, 106), -1, cv2.LINE_AA)
        err.append(model - w)
err = np.array(err)
print("model minus measured width: median %.1f px, middle 80%% within %.1f..%.1f px" % (np.median(err), np.percentile(err, 10), np.percentile(err, 90)))
box = (60, 380, 940, 1200)
a = ref[box[1]:box[3], box[0]:box[2]]; m = mine[box[1]:box[3], box[0]:box[2]]
cv2.imwrite(out, np.hstack([a, np.full((a.shape[0], 20, 3), 255, np.uint8), m]))
