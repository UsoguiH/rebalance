/* Device shell and camera. A moving alpha mask develops the same phone
 * from its wireframe, with the splash rendered directly into its screen. */
'use strict';
const Handset=(()=>{
  const W=842,H=1746,pad=22;
  const clamp=a=>Math.max(0,Math.min(1,a));
  const ease=t=>t*t*t*(t*(t*6-15)+10);
  // Measured outer contour width and top, in the design's coordinate system.
  const approach=[
    [80,615,-161],[82,600,-146],[85,557,-81],[87,544,-60],[88,505,-15],
    [90,489,1],[92,482,10],[94,473,22],[96,464,34],[98,457,41],
    [100,451,46],[103,447,48],[105,448,48],[109,456,46],[113,461,47],
    [116,469,48],[119,478,51],[121,488,52],[123,499,53],[126,519,55],
    [128,532,56],[130,547,58],[132,566,61],[135,598,65],[138,630,68],
    [140,654,71],[143,685,75],[145,705,78],[148,728,81]
  ];
  function geometry(frame,k,pose,timeline){
    let [width,top]=pose.rim?[pose.rim[2],pose.rim[1]]:AppLaunch.sample(approach,k);
    const [from,to]=timeline.pullback;
    const retreat=ease(clamp((frame-from)/(to-from)));
    width+=(441-width)*retreat;
    top+=(61-top)*retreat;
    return [958+2*retreat,top,width];
  }
  function layer(){
    const canvas=document.createElement('canvas');
    canvas.width=W+pad*2;canvas.height=H+pad*2;
    const c=canvas.getContext('2d');c.translate(pad,pad);
    return c;
  }
  function round(c,x,y,w,h,r,fill){
    c.beginPath();c.roundRect(x,y,w,h,r);
    if(fill){c.fillStyle=fill;c.fill()}
  }
  function gradient(c,x,y,u,v,stops){
    const g=c.createLinearGradient(x,y,u,v);
    stops.forEach(([n,s])=>g.addColorStop(n,s));
    return g;
  }
  function hardware(c) {
    const metal=gradient(c,0,0,W,H,[[0,'#73351c'],[.038,'#ffc296'],[.09,'#ff7436'],[.155,'#792a0c'],[.20,'#ffd7bb'],[.26,'#f16a32'],[.38,'#ec6222'],[.6,'#823214'],[.75,'#ff6929'],[.81,'#ffe0bb'],[.9,'#cc481b'],[.96,'#ffbb91'],[1,'#7c351b']]);
    for(const [x,y,h] of [[-11,320,66],[-11,445,124],[-11,611,126],[W-4,523,192]]){
      const key=gradient(c,x,y,x+15,y,[[0,'#471e14'],[.16,'#ff8752'],[.47,'#823415'],[.87,'#ff9c69'],[1,'#63301b']]);
      round(c,x,y,15,h,5,key);
    }
    round(c,0,0,W,H,147,'#66230e');
    round(c,1,1,W-2,H-2,146,metal);
    round(c,4,4,W-8,H-8,143,'#ffb087');
    round(c,6,6,W-12,H-12,141,'#35211c');
    round(c,9,9,W-18,H-18,138,'#090706');
    round(c,16,16,W-32,H-32,131,'#100d0b');
    round(c,18,18,W-36,H-36,129,'#030303');
    for(const y of [212,1526]){
      c.fillStyle='#3f211ac7';c.fillRect(0,y,7,9);c.fillRect(W-7,y,7,9);
    }
    round(c,322,11,198,6,3,'#2a231f');
    round(c,325,12,192,4,2,'#100c0a');
  }
  function status(c,ms){
    const light=clamp((ms-985)/212);
    const ink='rgb('+Math.round(16+239*light)+','+Math.round(13+242*light)+','+Math.round(11+244*light)+')';
    c.save();
    c.fillStyle=ink;c.font='600 31px Arial, sans-serif';c.textAlign='center';c.fillText('9:41',145,63);
    round(c,274,20,226,65,34,'#040404');
    const lens=c.createRadialGradient(464,47,1,467,52,15);
    lens.addColorStop(0,'#292b39');lens.addColorStop(.5,'#13131b');lens.addColorStop(1,'#09090d');
    round(c,453,38,28,28,14,lens);
    for(let i=0;i<4;i++)round(c,550+i*11,55-i*5,7.5,9+i*5,2,ink);
    c.strokeStyle=ink;c.lineWidth=5.4;c.lineCap='butt';
    for(const r of [26,17,8]){
      c.beginPath();c.arc(620,63,r,1.21*Math.PI,1.79*Math.PI);c.stroke();
    }
    round(c,617.2,58.2,5.6,5.6,2.8,ink);
    c.globalAlpha=.56;c.lineWidth=1.8;
    round(c,652,39,49,23,6);c.stroke();round(c,703,47,3,7,1.5,ink);
    c.globalAlpha=1;round(c,655,42,43,17,3.5,ink);
    round(c,248,1653,278,9,5,'#0b0909');
    c.restore();
  }
  function make(timeline){
    const phone=layer(),reveal=layer();
    hardware(phone);
    let previously=-1;
    function screen(ms){
      if(ms===previously)return;
      previously=ms;
      // Reset the antialiased display edge before painting a new pose.
      round(phone,30,30,782,1686,122,"#030303");
      phone.save();phone.translate(34,34);
      round(phone,0,0,774,1678,118);phone.clip();
      AppLaunch.paint(phone,ms);
      status(phone,ms);
      phone.restore();
    }
    return (ctx,k,p,frame)=>{
      if(k<82)return;
      const [cx,top,w]=geometry(frame,k,p,timeline);
      const ms=Math.min(AppLaunch.DURATION,Math.max(0,(frame-timeline.launchAt)*1000/60));
      screen(ms);
      let source=phone.canvas;
      if(frame<164){
        const fraction=clamp((frame-137)/27);
        const line=H*(1.20-1.45*fraction);
        reveal.clearRect(-pad,-pad,W+2*pad,H+2*pad);
        reveal.drawImage(source,-pad,-pad);
        reveal.save();
        // The leading light is broad and soft. It sweeps upward, leaving
        // the fully opaque phone and its moving app content beneath it.
        reveal.globalCompositeOperation='source-atop';
        reveal.fillStyle=gradient(reveal,0,line-210,0,line+210,[[0,'#ffd29500'],[.42,'#ffd798aa'],[1,'#ff9a4400']]);
        reveal.fillRect(-pad,-pad,W+2*pad,H+2*pad);
        reveal.globalCompositeOperation='destination-in';
        reveal.fillStyle=gradient(reveal,0,line-333,0,line+335,[[0,'#0000'],[.24,'#0002'],[.5,'#0008'],[.76,'#000e'],[1,'#000']]);
        reveal.fillRect(-pad,-pad,W+2*pad,H+2*pad);
        reveal.restore();
        source=reveal.canvas;
      }
      const scale=w/W;
      ctx.save();
      ctx.translate(cx,top);ctx.scale(scale,scale);
      ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
      ctx.drawImage(source,-W/2-pad,-pad);
      ctx.restore();
    };
  }
  return {make,geometry};
})();
