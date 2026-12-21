// Every closed kit piece must have outward faces (positive signed volume). Run: NM=... node tools/check-geo.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import os from 'node:os';
const d = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src'), three = pathToFileURL(path.join(process.env.NM, 'three/build/three.module.js')).href;
const f = path.join(os.tmpdir(), `geo-${process.pid}.mjs`), src = ['01-config.js', '02-util.js', '06-geo.js', '07-kit.js'].map(n => fs.readFileSync(path.join(d, n), 'utf8')).join('\n').replace(/^import .*$/gm, '');
fs.writeFileSync(f, `import * as THREE from '${three}';\n${src}
const vol=g=>{let v=0;const p=g.p,t=g.i;for(let k=0;k<t.length;k+=3){const a=t[k]*3,b=t[k+1]*3,c=t[k+2]*3;v+=p[a]*(p[b+1]*p[c+2]-p[b+2]*p[c+1])-p[a+1]*(p[b]*p[c+2]-p[b+2]*p[c])+p[a+2]*(p[b]*p[c+1]-p[b+1]*p[c]);}return v/6};
const T={block:block(1,1,1,{chips:3}),lathe:lathe([[.01,0],[1,0],[1,1],[.01,1]]),tube:tube([V3(),V3(0,.5,0),V3(0,1,0)],.5),tubeX:tube([V3(),V3(.5,0,0),V3(1,.1,0)],.5),boulder:boulder(1,2),column:column(4,.4),arch:archRing(2,.5,1,15),mesaCW:mesa([[0,0],[10,0],[10,10],[0,10]],0,10,{amp:0}),mesaCCW:mesa([[0,0],[0,10],[10,10],[10,0]],0,10,{amp:0}),jar:jar(1,1),boat:null,trunk:palmTrunk(5,1,1,1)};
let bad=0;for(const k in T){if(!T[k])continue;const v=vol(T[k]);if(!(v>0))bad++;console.log(k.padEnd(9),v.toFixed(3),T[k].count+' verts',v>0?'ok':'INSIDE OUT');}process.exitCode=bad?1:0;`);
await import(pathToFileURL(f).href); fs.unlinkSync(f);
