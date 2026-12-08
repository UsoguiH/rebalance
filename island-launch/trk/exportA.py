# Act A: one pass over the reference, every unique source frame, every moving element measured
# and written out in film px (1920x1080) so the film can replay it frame for frame.
from trk import *
import json
k_ = scale('A'); C = 4.8 / k_            # source px per reference cell
def P(v): return round(float(v) * k_, 1)
def ell_rec(e): return [P(e[0]), P(e[1]), P(e[2]), P(e[3]), round(float(e[4]), 1)]
def path_str(pts):
    a = [f'{xy[0] * k_:.1f} {xy[1] * k_:.1f}' for xy in pts]
    return 'M' + 'L'.join(a) + 'Z'
def contour_path(mask, sigma=1.6, eps=.45):
    cs, _ = cv2.findContours(mask.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    if not cs: return None
    return path_str(smooth_contour(max(cs, key=cv2.contourArea), sigma, eps))
def circ(st):
    x, y, w, h = [float(v) for v in st[:4]]; return [P(x + w / 2), P(y + h / 2), P((w + h) / 2)]

T = []; REC = {n: [] for n in ['bot', 'av', 'isl', 'ph', 'deny', 'allow', 'wave', 'itx', 'words', 'pill', 'bub', 'bubin', 'chat', 'chatx', 'card', 'reply', 'rdots']}
last = None; prev = None; miss = 0; lastraw = None
for i, t, f in frames(VA, .62, 12.45):
    c8 = crop('A', f)
    small = cv2.resize(c8, (514, 289), interpolation=cv2.INTER_AREA).astype(np.int16)
    if last is not None and np.abs(small - last).mean() < .35: continue   # a repeated (30 fps) frame
    cut = any(lt is not None and lt < ct <= t for ct in (10.36, 11.45) for lt in [T[-1] if T else None])
    last = small; lastraw = small
    c = c8.astype(np.int32)
    B, G, R = c[..., 0], c[..., 1], c[..., 2]
    mx, mn = np.maximum(np.maximum(R, G), B), np.minimum(np.minimum(R, G), B)
    lum = (R * 299 + G * 587 + B * 114) // 1000
    dark = mx < 70
    green = (G > R + 40) & (G > B + 10)
    T.append(round(t, 4))
    rec = {n: None for n in REC}
    if cut: prev = None
    # ------------------------------------------------ the bot (black)
    cs, lab = comps(dark, 1200)
    botlab = None
    if t < 7.945 or t > 10.36:
        best = None
        for kk, st, cen in cs:
            x, y, w, h, a = st
            if a / (w * h) < .45 or w > 120 * C or h > 120 * C: continue
            if t > 12.0 and cen[0] > 250 * C: continue                 # the black reply bubble
            if prev is None: score = a
            else:
                dist = np.hypot(cen[0] - prev[0], cen[1] - prev[1]); ratio = abs(np.log(a / prev[2]))
                if dist > 420 or ratio > 1.6: continue
                score = -dist - 300 * ratio
            if best is None or score > best[0]: best = (score, kk, st, cen)
        if best is None:
            miss += 1
            if miss > 6: prev = None
        else:
            miss = 0
            _, kk, st, cen = best; botlab = kk
            body = (lab == kk).astype(np.uint8)
            cnts, _ = cv2.findContours(body, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
            cnt = max(cnts, key=cv2.contourArea)
            solid = np.zeros_like(body); cv2.drawContours(solid, [cnt], -1, 1, -1)
            gd = cv2.dilate(green.astype(np.uint8), np.ones((9, 9), np.uint8))
            pts = cnt[:, 0, :]; vis = pts[gd[pts[:, 1], pts[:, 0]] == 0]
            occl = 1 - len(vis) / len(pts)
            ell = ellipse_of(vis) if occl > .04 and len(vis) > 30 else ellipse_of(pts)
            emask = np.zeros_like(body); cv2.ellipse(emask, ((ell[0], ell[1]), (ell[2] * .995, ell[3] * .995), ell[4]), 1, -1)
            region = (solid | emask) if occl <= .04 else emask
            eye = ((mn > 120) & (mx - mn < 40) & (region > 0)).astype(np.uint8)
            ecs, elab = comps(eye, 14)
            eyes = []
            for e_k, est, ecen in sorted(ecs, key=lambda q: -q[1][4]):
                m = (elab == e_k).astype(np.uint8)
                if t < .92:                                              # the player overlay's icons sit on the orb here
                    ys, xs = np.nonzero(m); (rc, (rw, rh), ra) = cv2.minAreaRect(np.column_stack([xs, ys]).astype(np.float32))
                    if max(rw, rh) / max(min(rw, rh), 1) < 1.5 or ecen[1] > 75 and ecen[1] < 100 and est[4] > 300: continue
                ec, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
                eyes.append(path_str(smooth_contour(max(ec, key=cv2.contourArea), 1.2, .35)))
                if len(eyes) == 2: break
            r_ = {'e': ell_rec(ell), 'y': eyes}
            if occl <= .04:
                sil = cv2.morphologyEx((solid | eye).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
                r_['b'] = contour_path(sil)
            rec['bot'] = r_
            prev = (cen[0], cen[1], st[4])
    # ------------------------------------------------ the device: bezel top, island, its contents
    if 6.8 < t < 10.37:
        big = max([q for q in cs if q[1][2] > 280 * C], key=lambda q: q[1][4], default=None)
        isl = None
        for kk, st, cen in cs:
            x, y, w, h, a = st
            if kk == botlab or (big and kk == big[0]): continue
            if 14 * C < w < 270 * C and (4 * C < h < 75 * C or w > 200 * C and h < 125 * C) and w > 1.5 * h and a > 600:
                if isl is None or a > isl[1][4]: isl = (kk, st)
        if isl:
            x, y, w, h, a = isl[1]; rec['isl'] = [P(x), P(y), P(x + w), P(y + h)]
        if big and big[1][4] > 20000: rec['ph'] = P(big[1][1])
        if isl and isl[1][2] > 110 * C:
            x, y, w, h, a = isl[1]
            inside = np.zeros(dark.shape, bool); inside[y:y + h, x:x + w] = True
            hm = (lab == isl[0]).astype(np.uint8); hull = np.zeros_like(hm)
            hcn, _ = cv2.findContours(hm, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cv2.drawContours(hull, [max(hcn, key=cv2.contourArea)], -1, 1, -1)
            hull = hull > 0
            inside &= hull
            red = (R > 180) & (G < 130) & (B < 120) & inside
            bg = (G > 150) & (G > R + 50) & inside
            rc_, _ = comps(red, 120)
            if rc_:
                st = max(rc_, key=lambda q: q[1][4])[1]; rec['deny'] = circ(st)
            gc_, _ = comps(bg, 12)
            bars = []
            for kk, st, cen in gc_:
                if st[2] > 12 * C and abs(st[2] - st[3]) < .25 * st[2]:
                    if rec['allow'] is None or st[4] > rec['allow'][3]: rec['allow'] = circ(st) + [int(st[4])]
                elif st[2] < 3 * C: bars.append([P(cen[0]), P(st[1]), P(st[1] + st[3]), P(st[2])])
            if rec['allow']: rec['allow'] = rec['allow'][:3]
            rec['wave'] = sorted(bars) or None
            # avatar: a light disc at the island's left (the person, then the white bot)
            ax1 = x + int(48 * C)
            lite = np.zeros(dark.shape, bool); lite[y:y + h, x:ax1] = (lum[y:y + h, x:ax1] > 110)
            lite &= inside
            lc, llab = comps(lite, 200)
            if lc:
                kk, st, cen = max(lc, key=lambda q: q[1][4])
                m = (llab == kk).astype(np.uint8)
                cn, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cn = max(cn, key=cv2.contourArea)
                gd2 = cv2.dilate((green & inside).astype(np.uint8), np.ones((7, 7), np.uint8))
                pts = cn[:, 0, :]; vis = pts[gd2[pts[:, 1], pts[:, 0]] == 0]
                e = ellipse_of(vis if len(vis) > 30 else pts)
                em = np.zeros_like(m); cv2.ellipse(em, ((e[0], e[1]), (e[2] * .97, e[3] * .97), e[4]), 1, -1)
                pupils = ((mx < 90) & (em > 0)).astype(np.uint8)
                pc, plab = comps(pupils, 10)
                ey = []
                isbot = t > 7.95 and float(m[pupils > 0].sum() if False else 1) and np.mean(mn[m > 0]) > 200
                if isbot:
                    for p_k, pst, pcen in sorted(pc, key=lambda q: -q[1][4])[:2]:
                        pcn, _ = cv2.findContours((plab == p_k).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
                        ey.append(path_str(smooth_contour(max(pcn, key=cv2.contourArea), 1.0, .3)))
                rec['av'] = {'e': ell_rec(e), 'y': ey, 'k': 'b' if isbot else 'p'}
            # the two lines of text between the avatar and the buttons
            tx1 = x + w - int(95 * C)
            txt = np.zeros(dark.shape, bool); txt[y:y + h, ax1:tx1] = (lum[y:y + h, ax1:tx1] > 70) & ((mx - mn)[y:y + h, ax1:tx1] < 40)
            txt &= inside
            ys, xs = np.nonzero(txt)
            if len(xs) > 30: rec['itx'] = [P(xs.min()), P(ys.min()), P(xs.max()), P(ys.max()), int(len(xs))]
    # ------------------------------------------------ the words (glyph-sized grey/black ink in the text lines)
    if 3.3 < t < 11.48:
        ink = (lum < 232) & (mx - mn < 30)
        if rec['bot']:
            e = rec['bot']['e']; msk = np.zeros(ink.shape, np.uint8)
            cv2.ellipse(msk, ((e[0] / k_, e[1] / k_), (e[2] / k_ * 1.35, e[3] / k_ * 1.35), e[4]), 1, -1); ink &= msk == 0
        ink &= ~(cv2.dilate(green.astype(np.uint8), np.ones((15, 15), np.uint8)) > 0)
        ink[int(150 * C):] = False
        gc, glab = comps(ink, 4)
        keep = np.zeros(ink.shape, bool)
        for kk, st, cen in gc:
            if st[3] < 26 * C and st[2] < 40 * C and st[1] > 30 * C: keep |= glab == kk
        prof = keep.any(0)
        xs = np.nonzero(prof)[0]
        segs = []
        if len(xs):
            s0 = xs[0]; p_ = xs[0]
            for xx in list(xs[1:]) + [10 ** 9]:
                if xx - p_ > 2.2 * C:
                    m = keep[:, s0:p_ + 1]; ys_, xs_ = np.nonzero(m)
                    wgt = (247 - lum[:, s0:p_ + 1][m]).clip(0)
                    if wgt.sum() > 400:
                        segs.append([P(s0), P(p_ + 1), P((ys_ * wgt).sum() / wgt.sum()), P(ys_.min()), P(ys_.max()), int(wgt.sum())])
                    s0 = xx
                p_ = xx
        rec['words'] = segs or None
        # the pill between the words of line 2
        if 5.5 < t < 7.0:
            gc2, _ = comps(green, 30)
            gc2 = [q for q in gc2 if q[1][1] + q[1][3] < 90 * C and q[1][3] < 25 * C]
            if gc2:
                st = max(gc2, key=lambda q: q[1][4])[1]
                rec['pill'] = [P(st[0]), P(st[1]), P(st[0] + st[2]), P(st[1] + st[3])]
    # ------------------------------------------------ beat 2: the speech bubble
    if 10.36 < t < 11.48:
        gc2, glab = comps(green, 60)
        gc2 = [q for q in gc2 if q[1][0] > 170 * C]
        if gc2:
            kk, st, cen = max(gc2, key=lambda q: q[1][4])
            m = (glab == kk).astype(np.uint8)
            solid = np.zeros_like(m); cn, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
            cv2.drawContours(solid, [max(cn, key=cv2.contourArea)], -1, 1, -1)
            rec['bub'] = [contour_path(solid, 1.2, .4)] + [P(v) for v in (st[0], st[1], st[0] + st[2], st[1] + st[3])]
            wi = ((mn > 200) & (solid > 0)).astype(np.uint8)
            wc, _ = comps(wi, 8)
            rec['bubin'] = [circ(s) + [int(s[4])] for _, s, _ in wc] or None
    # ------------------------------------------------ beat 3: the chat, the card, the reply
    if t > 11.4:
        gc2, glab = comps(green, 200)
        top = [q for q in gc2 if q[1][1] < 110 * C and q[1][2] > 45 * C]
        if top:
            kk, st, cen = min(top, key=lambda q: q[1][1])
            m = (glab == kk).astype(np.uint8); solid = np.zeros_like(m)
            cn, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cv2.drawContours(solid, [max(cn, key=cv2.contourArea)], -1, 1, -1)
            rec['chat'] = [P(st[0]), P(st[1]), P(st[0] + st[2]), P(st[1] + st[3])]
            wi = (mn > 190) & (solid > 0); ys, xs = np.nonzero(wi)
            if len(xs) > 20: rec['chatx'] = [P(xs.min()), P(xs.max()), int(len(xs))]
            # the card below the bubble: everything that differs from the page
            y0 = st[1] + st[3] + 3
            diff = (np.abs(c - np.array([253, 248, 247])).sum(2) > 18)
            diff[:y0] = False; diff[:, :int(st[0] - 4 * C)] = False; diff[:, int(st[0] + 140 * C):] = False
            if botlab is not None: diff &= lab != botlab
            ys, xs = np.nonzero(diff)
            if len(xs) > 500:
                dd = np.abs(c - np.array([253, 248, 247])).sum(2)[diff]
                rec['card'] = [P(np.percentile(xs, .5)), P(np.percentile(ys, .5)), P(np.percentile(xs, 99.5)), P(np.percentile(ys, 99.5)), int(dd.sum() // 1000)]
        if t > 12.0:
            rc_ = [q for q in cs if q[1][0] > 250 * C and q[0] != botlab]
            if rc_:
                kk, st, cen = max(rc_, key=lambda q: q[1][4])
                m = (lab == kk).astype(np.uint8); solid = np.zeros_like(m)
                cn, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cv2.drawContours(solid, [max(cn, key=cv2.contourArea)], -1, 1, -1)
                rec['reply'] = contour_path(solid, 1.2, .4)
                wc, _ = comps(((mn > 150) & (solid > 0)).astype(np.uint8), 6)
                rec['rdots'] = [circ(s) for _, s, _ in wc] or None
    for n in REC: REC[n].append(rec[n])
out = {'t': T, **REC}
json.dump(out, open('expA.json', 'w'), separators=(',', ':'))
print(len(T), {n: sum(v is not None for v in REC[n]) for n in REC})
