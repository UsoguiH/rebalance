# Act B, shot 1 (0 - 2.24 s): the wordmark. Per source frame: the ball (outline + eyes) and each glyph of
# "Grok B t" (centre, size, darkness), in film px.
from trk import *
import json
ACT = 'B'; k_ = scale(ACT)
def F(x, y): return film_xy(ACT, x, y)
def path_str(pts):
    return 'M' + 'L'.join(f'{a:.1f} {b:.1f}' for a, b in (F(x, y) for x, y in pts)) + 'Z'
NAMES = ['G', 'r', 'o', 'k', 'B', 't']
T, BALL, GL = [], [], []
last = None; prevball = None
for i, t, f in frames(VB, 0, 2.245):
    c8 = crop(ACT, f)
    sm = cv2.resize(c8, (289, 174), interpolation=cv2.INTER_AREA).astype(np.int16)
    if last is not None and np.abs(sm - last).mean() < .35: continue
    last = sm
    c = c8.astype(np.int32); B_, G_, R_ = c[..., 0], c[..., 1], c[..., 2]
    mx, mn = c.max(2), c.min(2); lum = (R_ * 299 + G_ * 587 + B_ * 114) // 1000
    bg = np.percentile(lum[:, :40], 90) if t < .6 else 252
    T.append(round(t, 4))
    dark0 = (mx < 90).astype(np.uint8)
    kz = int(np.clip(.42 * prevball[2], 11, 41)) if prevball else 21
    op = cv2.morphologyEx(dark0, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (kz, kz)))
    cs0, lab0 = comps(op, 60)
    ball = None; best = None
    for kk, st, cen in cs0:
        x, y, w, h, a = st
        fill = a / (np.pi * w * h / 4)
        if fill < .6 or not (.6 < w / max(h, 1) < 1.6): continue
        sc = -a if prevball is None else np.hypot(cen[0] - prevball[0], cen[1] - prevball[1]) + 150 * abs(np.log(w / prevball[2]))
        if prevball is not None and np.hypot(cen[0] - prevball[0], cen[1] - prevball[1]) > 120 + 2 * prevball[2]: continue
        if best is None or sc < best[0]: best = (sc, kk, st, cen)
    if best:
        _, kk, st, cen = best
        om = (lab0 == kk).astype(np.uint8); oc, _ = cv2.findContours(om, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        (ex, ey), (ea, eb), eang = cv2.fitEllipse(max(oc, key=cv2.contourArea))
        reg = np.zeros_like(om); cv2.ellipse(reg, ((ex, ey), (ea * 1.07 + 4, eb * 1.07 + 4), eang), 1, -1)
        bm0 = dark0 & reg
        cnts, hier = cv2.findContours(bm0, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
        j = max([q for q in range(len(cnts)) if hier[0][q][3] == -1], key=lambda q: cv2.contourArea(cnts[q]))
        cn = cnts[j]; holes = [cnts[q] for q in range(len(cnts)) if hier[0][q][3] == j and cv2.contourArea(cnts[q]) > 4]
        x, y, w, h = cv2.boundingRect(cn)
        ball = {'b': path_str(smooth_contour(cn, 1.2, .35)), 'y': [path_str(smooth_contour(hh, 1.0, .3)) for hh in holes],
                'box': [round(v, 1) for v in (*F(x, y), *F(x + w, y + h))]}
        prevball = (cen[0], cen[1], max(st[2], st[3]) + 4)
        bm = np.zeros_like(dark0); cv2.drawContours(bm, [cn], -1, 1, -1)
    BALL.append(ball)
    # glyphs: ink components other than the ball, left to right
    lbg = cv2.dilate(lum.astype(np.uint8), np.ones((41, 41), np.uint8)).astype(np.int32)
    ink = ((lum < lbg - 25) & (mx - mn < 60)).astype(np.uint8)
    if ball: ink[cv2.dilate(bm, np.ones((5, 5), np.uint8)) > 0] = 0
    ink[int(.92 * ink.shape[0]):] = 0                     # the player's corner badges
    cs, lab = comps(ink, 25)
    gl = []
    for kk, st, cen in cs:
        x, y, w, h, a = st
        if h > .5 * ink.shape[0] or w > .5 * ink.shape[1]: continue
        if ball:
            bx0, by0 = (ball['box'][0] / k_), (ball['box'][1] + 36) / k_; bx1, by1 = ball['box'][2] / k_, (ball['box'][3] + 36) / k_
            ox = min(x + w, bx1) - max(x, bx0); oy = min(y + h, by1) - max(y, by0)
            if ox > .5 * w and oy > .5 * h: continue
        m = lab[y:y + h, x:x + w] == kk
        dk = np.percentile(lum[y:y + h, x:x + w][m], 10)
        (x0, y0), (x1, y1) = F(x, y), F(x + w, y + h)
        gl.append([round((x0 + x1) / 2, 1), round((y0 + y1) / 2, 1), round(x1 - x0, 1), round(y1 - y0, 1), round(float(clamp01((bg - dk) / bg)), 3)] if False else
                  [round((x0 + x1) / 2, 1), round((y0 + y1) / 2, 1), round(x1 - x0, 1), round(y1 - y0, 1), round(float(min(1, max(0, (bg - dk) / (bg - 12)))), 3), int(a)])
    gl.sort()
    gl = [g for g in gl if g[4] > .04]
    inline = ball and gl and abs((ball['box'][1] + ball['box'][3]) / 2 - np.median([g[1] for g in gl])) < 12 * 4.8
    bx = (ball['box'][0] + ball['box'][2]) / 2 if inline else 1e9
    left = [g for g in gl if g[0] < bx]; right = [g for g in gl if g[0] >= bx]
    words = []
    for g in left:
        if words and (g[0] - g[2] / 2) - words[-1][-1][0] - words[-1][-1][2] / 2 < .3 * max(g[3], words[-1][-1][3]): words[-1].append(g)
        else: words.append([g])
    def box(gs):
        if not gs: return None
        x0 = min(g[0] - g[2] / 2 for g in gs); x1 = max(g[0] + g[2] / 2 for g in gs)
        y0 = min(g[1] - g[3] / 2 for g in gs); y1 = max(g[1] + g[3] / 2 for g in gs)
        return [round(x0, 1), round(y0, 1), round(x1, 1), round(y1, 1), max(g[4] for g in gs), len(gs)]
    hasB = t > .47 and len(words) >= 2
    GL.append({'grok': box(sum(words[:-1], []) if hasB else left), 'B': box(words[-1]) if hasB else None, 't': box(right)})
json.dump({'t': T, 'ball': BALL, 'gl': GL}, open('/tmp/claude-0/s/955908676287/scratchpad/trk/expB1.json', 'w'), separators=(',', ':'))
c = lambda v: v and [round(q / 4.8, 1) for q in v[:4]] + v[4:]
for t, b, g in zip(T, BALL, GL):
    print(t, 'ball', b and [round(v / 4.8) for v in b['box']], len(b['y']) if b else '', '|', c(g['grok']), c(g['B']), c(g['t']))
