import json
d=json.load(open('vec.json')); m=json.load(open('meta.json'))
wood=[l for l in d['layers'] if l[0].startswith('w')]
leaves=[l for l in d['layers'] if l[0].startswith('leaf')]
L=[]
for (_,c,p),g,mt in zip(leaves,d['grads'],m['leaves']):
  L.append(dict(d=p,f=c,g=g,b=mt['b'],t=mt['t'],c=mt['c'],len=mt['len'],wid=mt['wid'],edge=mt['edge'],bw=mt['bw']))
C=[dict(x=c['x'],y=c['y'],r=round(c['r']+1.6,2),f=c['fill'],s=c['stroke']) for c in d['circles']]
pl=[dict(x=730,y=2031,w=155,h=44)]+m['plaques']
out=dict(W=d['W'],H=d['H'],wood=dict(f=wood[0][1],d=wood[0][2],bands=[[c,p] for _,c,p in wood[1:]]),
  leaves=L,circles=C,plaquePath=d['banner'],plaques=pl,allowed=m['allowed'],templates=m['templates'])
s='window.TREE='+json.dumps(out,separators=(',',':'))+';\n'
open('../data.js','w').write(s)
print(len(s), len(L), sum(1 for x in L if not x['edge']))
