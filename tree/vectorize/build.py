import cv2, numpy as np, json, sys
SRC=sys.argv[1] if len(sys.argv)>1 else 'source.jpg'
im=cv2.imread(SRC); Hh,Ww=im.shape[:2]
rgb=im[...,::-1].astype(np.float32)
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV).astype(int)
Hc,S,V=hsv[...,0],hsv[...,1],hsv[...,2]
white=(S<45)&(V>195)
brownish=((Hc<=24)|(Hc>=170))&(V<180)&(S>60) | ((V<130)&((Hc<=32)|(Hc>=160)))
dark=V<95
fill=(~white)&(~brownish)&(~dark)
k3=np.ones((3,3),np.uint8)
fillm=cv2.morphologyEx(fill.astype(np.uint8),cv2.MORPH_OPEN,k3)

# ---------- circles ----------
n,lab,st,cen=cv2.connectedComponentsWithStats(fillm,8)
circles=[]; cmask=np.zeros((Hh,Ww),np.uint8)
for i in range(1,n):
  x,y,w,h,a=st[i]
  if a<500: continue
  m=(lab[y:y+h,x:x+w]==i).astype(np.uint8)
  cnts,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
  c=max(cnts,key=cv2.contourArea)
  (cx,cy),r=cv2.minEnclosingCircle(c)
  if a/(np.pi*r*r)>0.80 and 0.75<w/h<1.33:
    cx+=x; cy+=y
    rf=np.sqrt(a/np.pi)  # fill radius
    yy,xx=np.mgrid[int(cy-rf-12):int(cy+rf+13),int(cx-rf-12):int(cx+rf+13)]
    d=np.hypot(xx-cx,yy-cy)
    patch=rgb[yy.clip(0,Hh-1),xx.clip(0,Ww-1)]
    inner=patch[d<rf-4]
    fillc=np.median(inner,0)
    # find outline: darkest ring radius beyond rf
    L=patch.mean(-1)
    prof=[(rr,L[(d>=rr)&(d<rr+1)].mean()) for rr in np.arange(rf-2,rf+8,0.5)]
    rmin=min(prof,key=lambda t:t[1])[0]
    # outer edge: where luminance recovers halfway
    ring=patch[(d>=rmin-0.5)&(d<rmin+1)]
    strokec=np.median(ring,0)
    circles.append(dict(x=round(cx,1),y=round(cy,1),r=round(rf,2),rs=round(rmin+0.5,2),
       fill='#%02x%02x%02x'%tuple(int(v) for v in fillc),stroke='#%02x%02x%02x'%tuple(int(v) for v in strokec)))
    cv2.circle(cmask,(int(round(cx)),int(round(cy))),int(rmin+4),1,-1)
print('circles',len(circles),file=sys.stderr)

# ---------- banners: white holes enclosed by trunk below y=1960 ----------
nonwhite=(~white).astype(np.uint8)
nw_closed=nonwhite.copy()
inv=(1-nonwhite)
n2,lab2,st2,_=cv2.connectedComponentsWithStats(inv,4)
banner=np.zeros((Hh,Ww),np.uint8)
for i in range(1,n2):
  x,y,w,h,a=st2[i]
  if y>1950 and w>150 and h<90 and a>6000 and x>500 and x+w<1200:
    banner|=(lab2==i).astype(np.uint8)
banner=cv2.dilate(banner,k3,iterations=1)

# ---------- leaf layer ----------
leaf=fillm.copy(); leaf[cmask>0]=0; leaf[banner>0]=0
# include anti-alias: light colored non-brown pixels next to leaves
# ---------- wood layer ----------
core=(S>80)
leaf=(leaf>0)&core|((leaf>0)&(cv2.erode(leaf,k3,iterations=2)>0))
leaf=leaf.astype(np.uint8)
wood=((~white)&(brownish|dark)&(banner==0)).astype(np.uint8)
wood=cv2.morphologyEx(wood,cv2.MORPH_CLOSE,k3)
wood=cv2.morphologyEx(wood,cv2.MORPH_OPEN,k3)
# remove tiny bits
n3,lab3,st3,_=cv2.connectedComponentsWithStats(wood,8)
for i in range(1,n3):
  if st3[i,4]<60: wood[lab3==i]=0

np.save('masks.npy',dict(leaf=leaf,wood=wood,banner=banner,cmask=cmask),allow_pickle=True)
json.dump(circles,open('circles.json','w'))
