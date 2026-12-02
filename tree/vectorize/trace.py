import cv2, numpy as np, json, sys
from skimage import measure
SRC=sys.argv[1] if len(sys.argv)>1 else 'source.jpg'
im=cv2.imread(SRC); Hh,Ww=im.shape[:2]
rgb=im[...,::-1].astype(np.float32)
M=np.load('masks.npy',allow_pickle=True).item()
leaf,wood,banner=M['leaf'],M['wood'],M['banner']
circles=json.load(open('circles.json'))
k3=np.ones((3,3),np.uint8)

def hexc(c): return '#%02x%02x%02x'%tuple(int(round(v)) for v in c)

def path_of(mask,sigma=1.0,eps=0.45,minlen=12,prec=1):
  m=np.pad(mask.astype(np.float32),2)
  if sigma>0: m=cv2.GaussianBlur(m,(0,0),sigma)
  cs=measure.find_contours(m,0.5)
  out=[]
  for c in cs:
    if len(c)<minlen: continue
    pts=np.stack([c[:,1]-2,c[:,0]-2],1).astype(np.float32)
    ap=cv2.approxPolyDP(pts.reshape(-1,1,2),eps,True).reshape(-1,2)
    if len(ap)<3: continue
    f=(lambda v:('%.1f'%v).rstrip('0').rstrip('.')) if prec else (lambda v:'%d'%round(v))
    out.append('M'+' '.join(f(x)+' '+f(y) for x,y in ap)+'Z')
  return ''.join(out)

layers=[]
# ---------- wood ----------
V=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)[...,2].astype(np.float32)
Vb=cv2.GaussianBlur(V,(0,0),1.2)
inner=cv2.erode(wood,k3,iterations=2)>0
wb=wood>0
base=np.median(rgb[wb&(Vb>=104)&(Vb<110)],0)
layers.append(('wood',hexc(base),path_of(wood,1.0)))
bands=[(0,62)]+[(v,v+6) for v in range(62,104,6)]+[(v,v+6) for v in range(110,158,6)]+[(158,210)]
wb=wb&(M['cmask']==0)
bands=sorted([b for b in bands if b[1]<=104],key=lambda b:-b[1])+[b for b in bands if b[1]>104]
for lo,hi in bands:
  sel=(wb&(Vb<hi)) if hi<=104 else (wb&(Vb>=lo))
  band=wb&(Vb>=lo)&(Vb<hi)
  if lo>=110: sel&=inner
  sel=cv2.morphologyEx(sel.astype(np.uint8),cv2.MORPH_OPEN,k3)
  n,lab,st,_=cv2.connectedComponentsWithStats(sel,8)
  small=np.isin(lab,np.where(st[:,4]<14)[0]); sel[small]=0
  if sel.sum()<50: continue
  col=np.median(rgb[band&(sel>0)],0) if (band&(sel>0)).any() else np.median(rgb[sel>0],0)
  layers.append(('w%d'%lo,hexc(col),path_of(sel,0.8,0.7,8,0)))
  print('wood band',lo,hi,hexc(col),int(sel.sum()),file=sys.stderr)

# ---------- leaves: one flat colour per leaf ----------
n,lab,st,_=cv2.connectedComponentsWithStats(leaf,4)
med=np.median(st[1:,4][st[1:,4]>300])
pieces=[]
for i in range(1,n):
  x,y,w,h,a=st[i]
  if a<30: continue
  x0,y0=max(0,x-3),max(0,y-3); x1,y1=min(Ww,x+w+3),min(Hh,y+h+3)
  m=(lab[y0:y1,x0:x1]==i).astype(np.uint8)
  subs=[m]
  if a>1.6*med:
    for it in range(1,12):
      e=cv2.erode(m,k3,iterations=it)
      k,el=cv2.connectedComponents(e,connectivity=4)
      if k>2:
        mk=el.astype(np.int32); mk[(m==0)]=k  # background marker
        ws=cv2.watershed(np.ascontiguousarray(im[y0:y1,x0:x1]),mk.copy())
        subs=[((ws==j)&(m>0)).astype(np.uint8) for j in range(1,k)]
        # watershed boundary pixels (-1): give to dilated pieces
        break
  for s in subs:
    if s.sum()<20: continue
    full=np.zeros((Hh,Ww),np.uint8); full[y0:y1,x0:x1]=s
    core=cv2.erode(s,k3,iterations=2)
    pick=core if core.sum()>30 else s
    ys,xs=np.nonzero(pick); C=rgb[y0:y1,x0:x1][ys,xs]
    X=np.stack([np.ones_like(xs),xs-xs.mean(),ys-ys.mean()],1).astype(np.float64)
    coef,*_=np.linalg.lstsq(X,C,rcond=None)
    gl=coef[1:].mean(1)  # luminance gradient direction
    nrm=np.hypot(*gl)
    cx,cy=xs.mean()+x0,ys.mean()+y0
    if nrm<1e-6: g=None
    else:
      u=gl/nrm; proj=(xs-xs.mean())*u[0]+(ys-ys.mean())*u[1]
      lo,hi=np.percentile(proj,2),np.percentile(proj,98)
      c0=coef[0]+coef[1]*u[0]*lo+coef[2]*u[1]*lo; c1=coef[0]+coef[1]*u[0]*hi+coef[2]*u[1]*hi
      g=(round(cx+u[0]*lo,1),round(cy+u[1]*lo,1),round(cx+u[0]*hi,1),round(cy+u[1]*hi,1),hexc(np.clip(c0,0,255)),hexc(np.clip(c1,0,255)))
    col=np.median(C,0)
    pieces.append((hexc(col),full,g))
print('leaf pieces',len(pieces),file=sys.stderr)
grads=[]
for j,(c,full,g) in enumerate(pieces):
  layers.append(('leaf%d'%j,c,path_of(full,0.8,0.4,8))); grads.append(g)
# ---------- banners ----------
bpath=path_of(banner,1.2,0.5)
# ---------- interaction metadata ----------
woodfar=cv2.distanceTransform((wood==0).astype(np.uint8),cv2.DIST_L2,5)
can=((leaf>0)|(M['cmask']>0)|(wood>0)).astype(np.uint8); can[1950:]=0
can=cv2.morphologyEx(can,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(81,81)))
cs_,_=cv2.findContours(can,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); hull=max(cs_,key=cv2.contourArea)
hullfill=np.zeros_like(can); cv2.drawContours(hullfill,[hull],-1,1,-1)
edgedist=cv2.distanceTransform(hullfill,cv2.DIST_L2,5)
allowed=cv2.erode(hullfill,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(31,31)))
ac,_=cv2.findContours(allowed,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); ac=max(ac,key=cv2.contourArea)
ap=cv2.approxPolyDP(ac,1.0,True).reshape(-1,2)
leafmeta=[]
for j,(c,full,g) in enumerate(pieces):
  ys,xs=np.nonzero(full)
  P=np.stack([xs,ys],1).astype(np.float64); mu=P.mean(0)
  w,v=np.linalg.eigh(np.cov((P-mu).T)); u=v[:,1]
  pr=(P-mu)@u; e1=mu+u*pr.min(); e2=mu+u*pr.max()
  d1=woodfar[int(np.clip(e1[1],0,Hh-1)),int(np.clip(e1[0],0,Ww-1))]; d2=woodfar[int(np.clip(e2[1],0,Hh-1)),int(np.clip(e2[0],0,Ww-1))]
  base,tip=(e1,e2) if d1<=d2 else (e2,e1)
  edge=bool(edgedist[ys,xs].min()<14)
  leafmeta.append(dict(b=[round(base[0],1),round(base[1],1)],t=[round(tip[0],1),round(tip[1],1)],c=[round(mu[0],1),round(mu[1],1)],
     len=round(float(pr.max()-pr.min()),1),wid=round(float(4*np.sqrt(w[0])),1),edge=edge,area=int(len(xs)),bw=round(float(min(d1,d2)),1)))
# templates: isolated typical leaves, normalised base->origin, tip on +x
areas=np.array([m['area'] for m in leafmeta]); med=np.median(areas)
cands=[j for j,m in enumerate(leafmeta) if abs(m['area']-med)<0.15*med and m['bw']<6]
templates=[]
rng=np.random.default_rng(3)
for j in rng.choice(cands,min(8,len(cands)),replace=False):
  m=leafmeta[j]; full=pieces[j][1]
  cs2,_=cv2.findContours(full,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); cc=max(cs2,key=cv2.contourArea).reshape(-1,2).astype(np.float64)
  b=np.array(m['b']); t=np.array(m['t']); ax=(t-b)/np.linalg.norm(t-b); nx=np.array([-ax[1],ax[0]])
  loc=np.stack([(cc-b)@ax,(cc-b)@nx],1)
  sm=cv2.approxPolyDP(loc.astype(np.float32).reshape(-1,1,2),0.6,True).reshape(-1,2)
  g=pieces[j][2]
  if g:
    g0=(np.array(g[:2])-b); g1=(np.array(g[2:4])-b)
    gg=[round(float(g0@ax),1),round(float(g0@nx),1),round(float(g1@ax),1),round(float(g1@nx),1),g[4],g[5]]
  else: gg=None
  templates.append(dict(pts=[[round(float(x),1),round(float(y),1)] for x,y in sm],grad=gg,fill=pieces[j][0]))
# plaque boxes
nb,lb,stb,_=cv2.connectedComponentsWithStats(banner,8)
plaques=[dict(x=int(s[0]),y=int(s[1]),w=int(s[2]),h=int(s[3])) for s in stb[1:] if s[4]>3000]
plaques.sort(key=lambda p:p['y'])
json.dump(dict(leaves=leafmeta,templates=templates,allowed=ap.tolist(),plaques=plaques),open('meta.json','w'))
print('edge leaves',sum(m['edge'] for m in leafmeta),'templates',len(templates),'plaques',plaques,file=sys.stderr)

json.dump(dict(grads=grads,layers=layers,circles=circles,banner=bpath,W=Ww,H=Hh),open('vec.json','w'))
print('total chars',sum(len(l[2]) for l in layers),file=sys.stderr)
