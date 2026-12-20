/* The second half of the transition, measured frame by frame from the
 * reference recording: the wireframe phone fills in with the Deep Sleep
 * screen from the bottom up, the camera closes in, the run screen replaces
 * it, then the dark page shrinks into a card on a light page.
 * Scene coordinates are the 1920 x 1008 web stage. The phone is drawn in the
 * handset's own 842 x 1746 units; its display is 774 x 1678 at (34, 34).
 */
'use strict';
const Finale=(()=>{
  const W=842,H=1746,pad=24,SX=34,SY=34,SW=774,SH=1678;
  const FROM=150, END=304;
  const clamp=t=>Math.max(0,Math.min(1,t));
  const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
  const smoother=t=>{t=clamp(t);return t*t*t*(t*(t*6-15)+10)};
  const out=t=>{t=clamp(t);return 1-(1-t)**3};
  const art={};
  const names=['screen-a','screen-a-wire','screen-b','screen-b-route','screen-b-dim','screen-b-text'];
  async function load(path){
    await Promise.all(names.map(async n=>{
      const im=new Image();im.src=path('art/'+n+'.png');await im.decode();art[n]=im;
    }));
  }
  // Monotone cubic through measured [frame, value] pairs.
  function curve(points){
    const n=points.length,xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
    const d=[],m=[];
    for(let i=0;i<n-1;i++)d.push((ys[i+1]-ys[i])/(xs[i+1]-xs[i]));
    m[0]=d[0];m[n-1]=d[n-2];
    for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:3*(d[i-1]+d[i])/((2*d[i]+d[i-1])/d[i-1]+(d[i]+2*d[i-1])/d[i]);
    return f=>{
      if(f<=xs[0])return ys[0];
      if(f>=xs[n-1])return ys[n-1];
      let i=0;while(xs[i+1]<f)i++;
      const h=xs[i+1]-xs[i],t=(f-xs[i])/h,t2=t*t,t3=t2*t;
      return (2*t3-3*t2+1)*ys[i]+(t3-2*t2+t)*h*m[i]+(-2*t3+3*t2)*ys[i+1]+(t3-t2)*h*m[i+1];
    };
  }
  // Outer width of the phone on screen, measured from the recording.
  const width=curve([[150,478],[156,468],[160,458],[166,453],[172,458],[178,464],[184,485],
    [188,509],[192,539],[196,582],[200,620],[204,656],[208,703],[212,740],[216,772],[220,792],
    [224,803],[228,812],[232,819],[240,821],[252,821],[256,820],[304,806]]);
  // Top edge of the phone in scene coordinates.
  const lift=curve([[256,86],[264,84],[268,79],[272,62],[276,38],[280,-3],[284,-80],[288,-180],
    [292,-290],[296,-405],[300,-520],[304,-575]]);
  // Scale of the dark page, which becomes a card on the light page.
  const card=curve([[252,1],[256,.9969],[260,.9927],[264,.9864],[268,.9823],[272,.976],[276,.9677],
    [280,.9551],[284,.941],[288,.912],[292,.877],[296,.834],[300,.786],[304,.7736]]);
  const CY=502.5;
  // Bottom edge of the dark hero section above the card as the page scrolls.
  const band=f=>f<252?1008:f>=290?0:curve([[252,252],[256,228],[260,204],[264,180],[268,165],[272,146],
    [276,123],[280,95],[284,66],[286,47],[288,13],[290,0]])(f);
  // Phone layout: the same story in a 768 x 1008 view centred on x = 0.
  // Narrow phones show only the middle of the 768-wide view, so the device
  // stays inside it.
  const tall=curve([[147,330],[155,315],[162,311],[170,316],[180,334],[192,370],[200,395],[208,415],
    [216,428],[224,434],[232,436],[256,436],[304,430]]);
  const rise=curve([[147,162],[155,177],[162,182],[170,176],[180,158],[192,123],[200,100],[208,82],[216,70],[232,62],[256,62]]);
  function upright(f){
    const w=tall(f);
    const top=f<256?rise(f):62+(lift(f)-86)*436/820;
    return {cx:0,top,w};
  }
  // The card shrinks further on phones so its edges stay in view.
  const narrow=f=>1-(1-card(f))*1.95;
  function geometry(f){
    const w=width(f);
    const top=f<256?-24.6+.1351*w:lift(f);
    return {cx:958,top,w};
  }
  function surface(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d');
  }
  const phone=surface(W+2*pad,H+2*pad), scratch=surface(W+2*pad,H+2*pad), shell=surface(W+2*pad,H+2*pad), wire=surface(W+2*pad,H+2*pad);
  for(const c of [phone,scratch,shell,wire])c.translate(pad,pad);
  function round(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
  const buttons=[[-6,320,66],[-6,445,124],[-6,611,126],[W,523,192]];
  // The finished device: a black body with a thin mint aluminium rim.
  (function teal(c){
    for(const [x,y,h] of buttons){
      const g=c.createLinearGradient(x,0,x+6,0);
      g.addColorStop(0,'#1c3a34');g.addColorStop(.5,'#7fdcc8');g.addColorStop(1,'#1c3a34');
      round(c,x,y,6,h,3);c.fillStyle=g;c.fill();
    }
    round(c,0,0,W,H,147);c.fillStyle='#163a33';c.fill();
    const rim=c.createLinearGradient(0,0,W,H);
    rim.addColorStop(0,'#bff7ea');rim.addColorStop(.3,'#8fe7d3');rim.addColorStop(.55,'#b3f4e5');rim.addColorStop(.8,'#79d5c1');rim.addColorStop(1,'#a9efdf');
    round(c,1.5,1.5,W-3,H-3,145.5);c.fillStyle=rim;c.fill();
    round(c,6,6,W-12,H-12,141);c.fillStyle='#10201d';c.fill();
    round(c,8,8,W-16,H-16,139);c.fillStyle='#030404';c.fill();
    round(c,SX,SY,SW,SH,118);c.globalCompositeOperation='destination-out';c.fill();
    c.globalCompositeOperation='source-over';
  })(shell);
  // The wireframe device: outlines only.
  (function outline(c){
    c.strokeStyle='#d3d8ef';c.lineWidth=2.6;
    round(c,0,0,W,H,147);c.stroke();
    c.lineWidth=1.8;c.globalAlpha=.75;
    round(c,9,9,W-18,H-18,138);c.stroke();
    for(const [x,y,h] of buttons){round(c,x,y,6,h,3);c.stroke()}
    c.globalAlpha=1;
  })(wire);
  // Reveal sweeps upward through the device. 1 means fully revealed.
  function sweep(f){return f<166?1.2:.6-(f-180)/42-.25*smooth((f-202)/10)}
  function masked(target,source,line,edge,keepAbove){
    // Draw the part of the layer below (or above) the moving line.
    scratch.clearRect(-pad,-pad,W+2*pad,H+2*pad);
    scratch.drawImage(source,-pad,-pad);
    const y=line*H,g=scratch.createLinearGradient(0,y-edge,0,y+edge);
    g.addColorStop(0,keepAbove?'#000':'#0000');g.addColorStop(1,keepAbove?'#0000':'#000');
    scratch.globalCompositeOperation='destination-in';scratch.fillStyle=g;
    scratch.fillRect(-pad,-pad,W+2*pad,H+2*pad);scratch.globalCompositeOperation='source-over';
    target.drawImage(scratch.canvas,-pad,-pad);
  }
  const display=surface(SW,SH+2*pad);
  function screen(f){
    const c=display;
    c.clearRect(0,0,SW,SH+2*pad);
    // The Deep Sleep screen, then the run screen.
    const a=1-smooth((f-226)/4), b=smooth((f-226.5)/3.5);
    if(a>0){c.globalAlpha=a;c.drawImage(art['screen-a'],0,0,SW,SH)}
    if(b>0){
      const scroll=10*smooth((f-250)/16)*2;
      c.globalAlpha=b;c.fillStyle='#000';c.fillRect(0,0,SW,SH);
      c.drawImage(art['screen-b'],0,-scroll,SW,2000);
      c.globalAlpha=b*smooth((f-229)/9);c.drawImage(art['screen-b-route'],0,-scroll,SW,2000);
      const full=smooth((f-252)/12),dim=smooth((f-232)/8)*(1-full);
      if(dim>0){c.globalAlpha=dim;c.drawImage(art['screen-b-dim'],0,-scroll,SW,2000)}
      if(full>0){c.globalAlpha=full;c.drawImage(art['screen-b-text'],0,-scroll,SW,2000)}
    }
    c.globalAlpha=1;
    return c.canvas;
  }
  function device(f){
    const c=phone;
    c.clearRect(-pad,-pad,W+2*pad,H+2*pad);
    const line=sweep(f), edge=300;
    // Display contents, clipped to the rounded screen.
    c.save();round(c,SX,SY,SW,SH,118);c.clip();
    if(line>-.2){
      // Before the sweep has passed, the wireframe shows; behind the sweep, the screen.
      scratch.clearRect(-pad,-pad,W+2*pad,H+2*pad);
      const content=screen(f);
      const filled=surface(W+2*pad,H+2*pad);filled.translate(pad,pad);
      filled.fillStyle='#131314';round(filled,SX,SY,SW,SH,118);filled.fill();
      filled.drawImage(content,SX,SY);
      masked(c,filled.canvas,line,edge,false);
      const sketch=surface(W+2*pad,H+2*pad);sketch.translate(pad,pad);
      sketch.drawImage(art['screen-a-wire'],SX,SY,SW,SH);
      masked(c,sketch.canvas,line,edge,true);
    }else{
      c.fillStyle='#131314';c.fillRect(SX,SY,SW,SH);
      c.drawImage(screen(f),SX,SY);
    }
    c.restore();
    if(line>-.2){
      masked(c,shell.canvas,line,edge*.8,false);
      masked(c,wire.canvas,line,edge*.8,true);
    }else c.drawImage(shell.canvas,-pad,-pad);
    return c.canvas;
  }
  // Draw the phone, the black fade and the wireframe hand-over into the scene.
  function scene(ctx,f,portrait=false){
    if(f<FROM)return;
    // The sky fades to black as the camera closes in on the phone.
    const night=smooth((f-186)/22);
    if(night>0){ctx.fillStyle='rgba(0,0,0,'+night+')';ctx.fillRect(portrait?-384:0,0,portrait?768:1920,1008)}
    const {cx,top,w}=portrait?upright(f):geometry(f), scale=w/W;
    const appear=smooth((f-147)/8);
    ctx.save();ctx.globalAlpha=appear;
    ctx.translate(cx,top);ctx.scale(scale,scale);
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    ctx.drawImage(device(f),-W/2-pad,-pad);
    ctx.restore();
  }
  // The recorded wireframe strokes hand over to the drawn wireframe.
  function strokes(f){return 1-smooth((f-149)/10)}
  return {load,scene,strokes,card,narrow,band,CY,FROM,END,geometry};
})();
