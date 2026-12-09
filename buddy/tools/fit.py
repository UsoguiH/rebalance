# Solve the sphere gaze (yaw, pitch, roll, split) that puts both eyes on their pivots.
# usage: python3 fit.py <left_x> <left_y> <right_x> <right_y>   (pivots relative to the body centre, in radii)
#   e.g. python3 fit.py -0.018129 -0.19288 0.494564 -0.19288
import math, numpy as np
from itertools import product
def ls(e,t,n):
    r,i=math.cos(n),math.sin(n)
    return [e[k]*r+t[k]*i for k in range(3)],[t[k]*r-e[k]*i for k in range(3)]
def us(yaw,pitch,roll,split):
    r=[0,0,1];i=[1,0,0];a=[0,1,0]
    r,i=ls(r,i,math.radians(yaw)); a,r=ls(a,r,math.radians(pitch)); i,a=ls(i,a,math.radians(roll))
    out=[]
    for s in(-1,1):
        o,_=ls(r,i,math.radians(split*s)); out.append((o[0],o[1],o[2]))
    return out
import sys; T=[tuple(map(float,sys.argv[1:3])),tuple(map(float,sys.argv[3:5]))]
def err(p):
    e=us(*p); return sum((e[k][0]-T[k][0])**2+(e[k][1]-T[k][1])**2 for k in range(2))
best=None
for y,p,r,s in product(range(-40,41,2),range(-40,41,2),range(-20,21,2),range(8,24,1)):
    v=err((y,p,r,s))
    if best is None or v<best[0]: best=(v,(y,p,r,s))
p=np.array(best[1],float);step=1.0
while step>1e-4:
    imp=False
    for k in range(4):
        for d in(-step,step):
            q=p.copy();q[k]+=d
            if err(q)<err(p): p=q;imp=True
    if not imp: step/=2
print(p.round(4).tolist(), err(p), us(*p))
