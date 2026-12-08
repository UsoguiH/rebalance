"""Layered per-frame decomposition of the reference clip.

Each 30fps frame k becomes a background (flat fill / row gradient / column gradient /
scene plate) plus opaque 16-px-aligned patches cut from the frame where it differs from
that background. Unchanged or identical patches are stored once. Patches are packed into
JPEG atlas sheets; timeline.json says what to draw where for every frame.
"""
import numpy as np, cv2, json, os, sys, hashlib
# reference frames: ffmpeg -i clip.mp4 -vf "crop=884:497:0:712,fps=30" -start_number 0 frames/f_%03d.png
FRAMES = os.environ.get('FRAMES', 'frames')
H, W, N = 496, 884, 354
TOL = int(os.environ.get('TOL', 6))
OUT = sys.argv[1] if len(sys.argv) > 1 else 'assets/frames'
os.makedirs(OUT, exist_ok=True)


def frame(k):
    return cv2.imread(f'{FRAMES}/f_{k:03d}.png')[:H]


def solid_bg(I):
    small = (I[::4, ::4].reshape(-1, 3) // 4).astype(np.int32)
    key = small[:, 0] << 12 | small[:, 1] << 6 | small[:, 2]
    v, c = np.unique(key, return_counts=True)
    m = v[c.argmax()]
    q = np.array([m >> 12, (m >> 6) & 63, m & 63]) * 4 + 2
    sel = np.abs(I.astype(np.int32) - q).max(2) <= 8
    col = np.median(I[sel], 0) if sel.any() else q
    return np.round(col).astype(np.uint8)


def profile(I, axis):
    # robust per-row (axis=1) or per-column (axis=0) colour: median along the other axis
    return np.median(I, axis=axis).round().astype(np.uint8)


def bg_from(kind, val):
    if kind == 'solid':
        return np.broadcast_to(val, (H, W, 3))
    if kind == 'rows':
        return np.broadcast_to(val[:, None, :], (H, W, 3))
    return np.broadcast_to(val[None, :, :], (H, W, 3))


def match(I, B):
    return (np.abs(I.astype(np.int16) - B.astype(np.int16)).max(2) <= TOL)


def boxes_from_mask(m):
    m8 = cv2.dilate(m.astype(np.uint8), np.ones((9, 9), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m8, 8)
    bx = [list(st[i, :4]) for i in range(1, n)]
    # merge overlapping / near boxes until stable
    changed = True
    while changed:
        changed = False
        out = []
        while bx:
            a = bx.pop()
            ax0, ay0, ax1, ay1 = a[0], a[1], a[0] + a[2], a[1] + a[3]
            i = 0
            while i < len(bx):
                b = bx[i]
                bx0, by0, bx1, by1 = b[0], b[1], b[0] + b[2], b[1] + b[3]
                ux0, uy0, ux1, uy1 = min(ax0, bx0), min(ay0, by0), max(ax1, bx1), max(ay1, by1)
                inter = not (bx0 > ax1 + 4 or bx1 < ax0 - 4 or by0 > ay1 + 4 or by1 < ay0 - 4)
                # merge if overlapping, or if the union costs little extra area
                ua = (ux1 - ux0) * (uy1 - uy0)
                if inter or ua < 1.15 * ((ax1 - ax0) * (ay1 - ay0) + (bx1 - bx0) * (by1 - by0)) + 400:
                    ax0, ay0, ax1, ay1 = ux0, uy0, ux1, uy1
                    bx.pop(i)
                    changed = True
                    i = 0
                else:
                    i += 1
            out.append([ax0, ay0, ax1 - ax0, ay1 - ay0])
        bx = out
    return bx


SEGS=[(0,53),(54,66),(67,79),(80,91),(92,105),(106,112),(113,136),(137,165),(166,177),(177,211),(212,216),(217,250),(251,260),(261,288),(289,353)]
def seg_of(k):
    for i,(a,b) in enumerate(SEGS):
        if a<=k<=b: return i
plates={}
for i,(a,b) in enumerate(SEGS):
    st=np.stack([frame(k) for k in range(a,b+1)])
    plates[i]=np.median(st,0).round().astype(np.uint8)
T=16
def tile_rects(miss):
    gh,gw=(H+T-1)//T,(W+T-1)//T
    pad=np.zeros((gh*T,gw*T),np.uint8); pad[:H,:W]=miss
    cnt=pad.reshape(gh,T,gw,T).sum((1,3))
    on=cnt>=3
    on=cv2.dilate(on.astype(np.uint8),np.ones((3,3),np.uint8)).astype(bool) & (cv2.dilate(on.astype(np.uint8),np.ones((3,3),np.uint8))>0)
    rects=[]
    runs_prev={}
    for r in range(gh):
        runs=[];c=0
        while c<gw:
            if on[r,c]:
                c0=c
                while c<gw and on[r,c]: c+=1
                runs.append((c0,c))
            else: c+=1
        cur={}
        for run in runs:
            if run in runs_prev:
                rect=runs_prev[run]; rect[3]+=1; cur[run]=rect
            else:
                rect=[run[0],r,run[1]-run[0],1]; rects.append(rect); cur[run]=rect
        runs_prev=cur
    out=[]
    for c,r,w,h in rects:
        x,y=c*T,r*T; w,h=min(w*T,W-x),min(h*T,H-y)
        out.append([x,y,w,h])
    return out
profiles = {}
patches = {}
plate_used=set()
frames = []
prev={}
stats=[]
for k in range(N):
    I = frame(k)
    si=seg_of(k)
    cands=[('solid', solid_bg(I)),('rows', profile(I, 1)),('cols', profile(I, 0)),('plate',si)]
    best=None
    for kind,val in cands:
        B=plates[val] if kind=='plate' else bg_from(kind,val)
        mm=match(I,B)
        fr=mm.mean()-(0.02 if kind=='plate' else 0.0)
        if best is None or fr>best[0]: best=(fr,kind,val,mm)
    _,kind,val,mm=best
    bx=tile_rects(~mm)
    fe={}
    if kind == 'solid':
        fe['bg'] = '#%02x%02x%02x' % tuple(int(x) for x in val[::-1])
    elif kind in ('rows', 'cols'):
        arr = val[:, ::-1].astype(int).tolist()
        h = hashlib.md5(json.dumps(arr).encode()).hexdigest()[:10]
        profiles[h] = arr
        fe['bg'] = {'t': kind, 'p': h}
    else:
        hsh='plate%02d'%val; patches.setdefault(hsh,plates[val]); fe['bg']={'t':'img','h':hsh}
    ps=[]; cur={}
    for (x,y,w,h) in bx:
        crop=np.ascontiguousarray(I[y:y+h,x:x+w])
        key=(x,y,w,h)
        if key in prev and np.abs(prev[key][1].astype(np.int16)-crop).max()<=TOL:
            hsh,crop=prev[key]
        else:
            hsh=hashlib.md5(crop.tobytes()+bytes(str((w,h)),'ascii')).hexdigest()[:12]
            patches.setdefault(hsh,crop)
        cur[key]=(hsh,crop)
        ps.append([hsh,int(x),int(y)])
    prev=cur
    fe['p']=ps
    frames.append(fe)
    cov=sum(b[2]*b[3] for b in bx)*100//(W*H)
    stats.append((k,kind,cov))
    print(k, kind, round(float(mm.mean()),3), len(bx), cov, '%', flush=True)
# ---- pack patches into sheets: shelf packer on a 16-px grid, so every 8x8
# compression block of a sheet belongs to exactly one patch (no bleeding) ----
SW, SH_MAX, G = 2048, 4096, 16
up = lambda v: (v + G - 1) // G * G
items = sorted(patches.items(), key=lambda kv: (-up(kv[1].shape[0]), -kv[1].shape[1]))
sheets, place = [], {}
def new_sheet():
    return {'shelves': [], 'h': 0, 'imgs': []}
cur = new_sheet(); sheets.append(cur)
for hsh, img in items:
    h, w = img.shape[:2]; ph, pw = up(h), up(w)
    put = None
    for sh in cur['shelves']:
        if sh['h'] == ph and sh['x'] + pw <= SW:
            put = (sh['x'], sh['y']); sh['x'] += pw; break
    if put is None:
        if cur['h'] + ph > SH_MAX:
            cur = new_sheet(); sheets.append(cur)
        sh = {'y': cur['h'], 'h': ph, 'x': pw}
        cur['shelves'].append(sh); put = (0, sh['y']); cur['h'] += ph
    cur['imgs'].append((hsh, put, img))
    place[hsh] = (len(sheets) - 1, put[0], put[1], w, h)

Q = int(os.environ.get('Q', 88))
FMT = os.environ.get('FMT', 'jpg')
names = []
from PIL import Image
for i, sh in enumerate(sheets):
    canvas = np.zeros((sh['h'], SW, 3), np.uint8)
    for hsh, (x, y), img in sh['imgs']:
        h, w = img.shape[:2]
        canvas[y:y + up(h), x:x + up(w)] = cv2.copyMakeBorder(img, 0, up(h) - h, 0, up(w) - w, cv2.BORDER_REPLICATE)
    name = f'sheet{i}.{FMT}'
    if FMT == 'jpg':
        Image.fromarray(canvas[:, :, ::-1]).save(f'{OUT}/{name}', 'JPEG', quality=Q, subsampling=0, optimize=True)
    else:
        cv2.imwrite(f'{OUT}/{name}', canvas, [cv2.IMWRITE_WEBP_QUALITY, Q])
    names.append(name)

out_frames = []
for fe in frames:
    o = {}
    if 'bg' in fe:
        o['bg'] = fe['bg']
        if isinstance(fe['bg'],dict) and fe['bg'].get('t')=='img': o['bg']={'t':'img','r':list(place[fe['bg']['h']])}
    o['p'] = [list(place[h]) + [x, y] for h, x, y in fe['p']]
    out_frames.append(o)
json.dump({'w': W, 'h': H, 'fps': 30, 'sheets': names, 'profiles': profiles, 'frames': out_frames},
          open(f'{OUT}/timeline.json', 'w'), separators=(',', ':'))
tot = sum(os.path.getsize(f'{OUT}/{n}') for n in names)
print('patches', len(patches), 'sheets', len(sheets), 'bytes', tot, 'json', os.path.getsize(f'{OUT}/timeline.json'))
