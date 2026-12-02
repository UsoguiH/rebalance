import json,sys
d=json.load(open('vec.json'))
W,H=d['W'],d['H']
L=[]
L.append('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" id="tree" role="img" aria-label="Family tree illustration">'%(W,H))
L.append('<rect width="%d" height="%d" fill="#fff"/>'%(W,H))
wood=[l for l in d['layers'] if l[0].startswith('w')]
leaves=[l for l in d['layers'] if l[0].startswith('leaf')]
L.append('<defs><filter id="sw" x="0" y="0" width="1" height="1"><feGaussianBlur stdDeviation="1.3"/></filter>'
  '<clipPath id="cw"><path d="%s"/></clipPath></defs>'%(wood[0][2]))
L.append('<g id="wood"><path fill="%s" d="%s"/><g clip-path="url(#cw)"><g filter="url(#sw)">'%(wood[0][1],wood[0][2])+''.join('<path fill="%s" d="%s"/>'%(c,p) for _,c,p in wood[1:])+'</g><path fill="none" stroke="#3b1906" stroke-opacity=".55" stroke-width="3.2" d="%s"/></g></g>'%wood[0][2])
gd=[];lp=[]
for j,((_,c,p),g) in enumerate(zip(leaves,d['grads'])):
  if g:
    gd.append('<linearGradient id="g%d" gradientUnits="userSpaceOnUse" x1="%g" y1="%g" x2="%g" y2="%g"><stop stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>'%(j,*g))
    lp.append('<path fill="url(#g%d)" d="%s"/>'%(j,p))
  else: lp.append('<path fill="%s" d="%s"/>'%(c,p))
L.append('<defs>'+''.join(gd)+'</defs><g id="leaves">'+''.join(lp)+'</g>')
L.append('<path id="plaques" fill="#fff" stroke="#ece4dc" stroke-width="1.6" d="%s"/>'%d['banner'])
cs=[]
for i,c in enumerate(d['circles']):
  cs.append('<circle class="n" cx="%g" cy="%g" r="%.1f" fill="%s" stroke="%s"/>'%(c['x'],c['y'],c['r']+1.6,c['fill'],c['stroke']))
L.append('<g id="nodes" stroke-width="3.4">'+''.join(cs)+'</g>')
L.append('</svg>')
open('tree.svg','w').write(''.join(L))
