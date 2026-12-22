// Two minutes of Oda's face, standing and sprinting: blinks, where her eyes go, expressions within range.
// Usage: node tools/face.mjs   (needs npm run preview)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist','--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport:{width:320,height:200} });
p.on('pageerror',e=>console.log(e.stack)); await p.goto('http://localhost:4173/?manual&q=low'); await p.waitForFunction(()=>window.ebb,null,{timeout:80000});
const r = await p.evaluate(()=>{ const e=ebb; e.free(false); e.begin(false); const f=e.hero.face, r={}; for(const mode of ['stand','sprint']){ let blinks=0,shut=false,longest=0,run=0,gx=[9,-9],gy=[9,-9],bad=0,darts=0,px=0;
 for(let i=0;i<3600;i++){ const dt=1/60; e.U.uTime.value+=dt; e.hero.update(dt,mode==='stand'?{x:0,z:0,pace:0,dodge:false}:{x:Math.sin(i/300),z:Math.cos(i/300),pace:6.2,dodge:false}); const s=f.now.blinkL>.85; if(s&&!shut)blinks++; run=s?run+1:0; longest=Math.max(longest,run); shut=s; gx=[Math.min(gx[0],f.gaze.x),Math.max(gx[1],f.gaze.x)]; gy=[Math.min(gy[0],f.gaze.y),Math.max(gy[1],f.gaze.y)]; if(Math.abs(f.gaze.x-px)>.08)darts++; px=f.gaze.x; for(const k in f.now) if(!(f.now[k]>=0&&f.now[k]<=1)) bad++; }
 r[mode]={blinksPerMinute:blinks,longestShutMs:Math.round(longest*16.7),gx,gy,dartFrames:darts,bad}; } return r; }); await b.close();
let fail = 0; for (const [k, m] of Object.entries(r)) { const ok = m.blinksPerMinute >= 10 && m.blinksPerMinute <= 35 && m.longestShutMs < 200 && m.dartFrames > 20 && !m.bad; fail += !ok; console.log(ok ? 'ok ' : 'BAD', k.padEnd(7), `${m.blinksPerMinute} blinks a minute, shut ${m.longestShutMs} ms at most, eyes ${m.gx.map((x) => x.toFixed(2)).join(' to ')} rad across, ${m.gy.map((x) => x.toFixed(2)).join(' to ')} up and down`); }
process.exit(fail ? 1 : 0);
