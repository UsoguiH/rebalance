# shared tracking helpers: frames with timestamps, colour masks, blob + ellipse + eye measurements
import cv2, numpy as np, json, sys
U = __import__('os').environ.get('REF_DIR', '/root/.claude/uploads/ace86398-3386-58b7-955e-8a736c3cbf15') + '/'
VA = U + 'caac32a5-Screenrecorder-2026-12-08-19-24-31-308.mp4'
VB = U + 'b43465ab-Screenrecorder-2026-12-08-18-36-57-634.mp4'
# content rects (x0, y0, w, h) and the film scale (film px per source px)
RECT = {'A': (227, 0, 2055, 1156), 'B': (0, 1101, 1156, 694), 'C': (0, 405, 1156, 696)}
def film_xy(act, x, y):
    x0, y0, w, h = RECT[act]
    if act == 'A': k = 1920 / w; return (x) * k, (y) * k
    k = 1920 / w                                   # 400 cells across → 1920 px; the 240-cell height is cropped by 36 px
    return x * k, y * (240 * 4.8 / h) - 36
def scale(act):
    return 1920 / RECT[act][2]
def frames(path, t0=0, t1=99, step=1):
    cap = cv2.VideoCapture(path); i = 0
    while True:
        ok, f = cap.read()
        if not ok: break
        t = cap.get(cv2.CAP_PROP_POS_MSEC) / 1000
        if t0 <= t <= t1 and i % step == 0: yield i, t, f
        i += 1
        if t > t1: break
def crop(act, f):
    x0, y0, w, h = RECT[act]; return f[y0:y0 + h, x0:x0 + w]
def comps(mask, min_area=30):
    n, lab, st, cen = cv2.connectedComponentsWithStats(mask.astype(np.uint8), 8)
    return [(i, st[i], cen[i]) for i in range(1, n) if st[i][4] >= min_area], lab
def ellipse_of(mask_pts):
    if len(mask_pts) < 5: return None
    (cx, cy), (a, b), ang = cv2.fitEllipse(mask_pts.astype(np.float32))
    return cx, cy, a, b, ang
def moments_ellipse(m):
    ys, xs = np.nonzero(m)
    if len(xs) < 5: return None
    cx, cy = xs.mean(), ys.mean()
    cov = np.cov(np.vstack([xs - cx, ys - cy]))
    ev, evec = np.linalg.eigh(cov)
    a, b = 4 * np.sqrt(max(ev[1], 1e-6)), 4 * np.sqrt(max(ev[0], 1e-6))   # full axes of the equivalent ellipse
    ang = np.degrees(np.arctan2(evec[1, 1], evec[0, 1]))
    return cx, cy, a, b, ang
def save(name, obj):
    json.dump(obj, open(name, 'w'), separators=(',', ':'))
def smooth_contour(cnt, sigma=1.6, eps=.45):
    """contour (N,1,2) int → smoothed, simplified float points"""
    p = cnt[:, 0, :].astype(np.float64)
    n = len(p)
    if n < 8: return p
    r = int(3 * sigma) + 1; k = np.exp(-np.arange(-r, r + 1) ** 2 / (2 * sigma ** 2)); k /= k.sum()
    q = np.vstack([np.convolve(np.r_[p[-r:, j], p[:, j], p[:r, j]], k, 'valid') for j in (0, 1)]).T
    a = cv2.approxPolyDP(q.astype(np.float32).reshape(-1, 1, 2), eps, True)[:, 0, :]
    return a
def path_of(pts, k, ox=0., oy=0.):
    return [round(float(v), 1) for xy in pts for v in ((xy[0] * k + ox), (xy[1] * k + oy))]
