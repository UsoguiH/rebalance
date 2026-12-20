/* The character has its own clock. Playing a reaction holds the
   presentation at its current frame and never advances the seek bar. */
'use strict';
const Reactions=(()=>{
  const clamp=n=>Math.max(0,Math.min(n,1));
  const ease=n=>{n=clamp(n);return n*n*(3-2*n)};
  const pi=Math.PI;
  function path(c,d,fill,stroke,width=1){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.lineCap='round';c.lineJoin='round';c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}
  }
  function sparkle(c,x,y,size,angle){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
    Orb.glow(c,0,0,2,2,'#ff9140',.52);
    path(c,'M0 -1.38 Q.1 -.12 1 0 Q.11 .12 0 1.38 Q-.11 .12 -1 0 Q-.1 -.12 0 -1.38','#fff9cf');
    c.restore();
  }
  function sunglasses(c,time){
    const hit=clamp((time-540)/170);
    const arrive=clamp((time-274)/266);
    const leave=ease((time-1540)/210);
    const y=-116*(1-arrive*arrive)+Math.sin(hit*pi)*5-116*leave;
    const wink=ease((time-485)/68)*(1-ease((time-1540)/50));
    const swagger=ease((time-570)/190)*(1-ease((time-1440)/250));
    Orb.eyes(c,wink,swagger*3);
    if(swagger>0){
      c.save();c.globalAlpha=swagger;
      path(c,'M-8 18 Q5 26 16 12',null,'#742c18',4);
      path(c,'M11 11 L18 13',null,'#742c18',2.5);
      c.restore();
    }
    c.save();c.translate(0,y-4);c.rotate((1-arrive)*.24);
    c.globalAlpha=clamp(arrive*4)*(1-leave);
    const shades='M-53 -12 H52 V-5 H47 V6 H43 V11 H38 V15 H14 V11 H9 V6 H5 V-4 H-6 V6 H-10 V11 H-15 V15 H-39 V11 H-44 V6 H-48 V-5 H-53Z';
    path(c,shades,'#0c0910','#24161b',.8);
    for(const x of [-41,12]){
      c.fillStyle='#f9f8ff';
      for(let j=0;j<4;j++)c.fillRect(x+4*j,-8+j*4,4.2,4.2);
      for(let j=0;j<3;j++)c.fillRect(x+9+4*j,-8+j*4,4.2,4.2);
    }
    // A reflection travels across the pixel lenses.
    c.clip(new Path2D(shades));c.translate(-100+200*clamp((time-726)/441),0);c.rotate(.36);
    c.fillStyle='#d8f5ff50';c.fillRect(-6,-33,12,66);c.fillRect(10,-33,3,66);
    c.restore();
    for(const [x0,y0,size,at] of [[45,-17,13,688],[-62,10,9,847],[55,30,6,1010],[-42,-19,9,1220],[44,-17,8,1380]]){
      const p=clamp((time-at)/374);
      if(p>0&&p<1)sparkle(c,x0,y0-6*p,size*Math.sin(p*pi),p*.8-.32);
    }
  }
  function drop(c,x,y,size,angle){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
    const water=c.createLinearGradient(-6,-5,7,7);
    water.addColorStop(0,'#e3feff');water.addColorStop(.35,'#70dfff');water.addColorStop(1,'#1a96ff');
    path(c,'M1 -12 C-1 -5 -9 2 -6 8 C-2 16 10 10 7 2 Q4 -7 1 -12',water,'#ccf9ff',.8);
    Orb.oval(c,-2,5,1.4,2.3,'#ffffff');c.restore();
  }
  function laughter(c,time){
    const laugh=ease((time-267)/161)*(1-ease((time-1420)/243));
    const cycle=(Math.sin((time-350)*.029)+1)/2;
    if(laugh<1){
      c.save();c.globalAlpha=1-laugh;Orb.eyes(c,laugh,.5-6*ease((time-100)/130));c.restore();
    }
    if(laugh<=0)return;
    c.save();c.globalAlpha=clamp(laugh*1.3);
    Orb.glow(c,-31,7,16,10,'#ff5579',.72);Orb.glow(c,31,7,16,10,'#ff5579',.72);
    c.save();c.translate(0,4-2*cycle);
    path(c,'M-34 -17 Q-23 -21 -12 -8 Q-22 -11 -32 -4 M34 -17 Q23 -21 12 -8 Q22 -11 32 -4',null,'#824129',5.2);
    c.restore();
    c.save();c.translate(0,10);c.scale(.9+.1*cycle,laugh*(.76+.31*cycle));
    const mouth=new Path2D('M-23 -3 Q-26 -7 -19 -6 Q0 -2 19 -6 Q26 -7 23 -2 C19 27 -17 28 -23 -3');
    c.fillStyle='#572029';c.fill(mouth);c.clip(mouth);
    Orb.oval(c,3,19,16,9,'#ff758f');
    path(c,'M-24 -8 H24 Q25 2 0 2 Q-25 2 -24 -8','#fffef5');
    c.restore();c.restore();
    for(const sign of [-1,1]){
      for(let i=0;i<6;i++){
        const t=(time-366-168*i-(sign>0?48:0))/465;
        if(t<=0||t>=1)continue;
        const x=sign*(28+t*(43+i%3*13));
        const y=1-97*t+142*t*t+6*Math.sin(i*2);
        const size=(i%2?.71:1.03)*Math.sin(t*pi)**.62;
        drop(c,x,y,size,sign*(1.08+1.4*t));
        drop(c,x*.92,y-9,size*.37,sign*1.52);
      }
    }
  }
  function perform(c,t,kind){
    const bounce=Math.sin(pi*clamp((t-530)/187));
    const smug=ease((t-590)/210)*(1-ease((t-1430)/270));
    const joy=ease((t-255)/170)*(1-ease((t-1410)/270));
    const squash=kind===0?.105*bounce:joy*.075*Math.cos(t*.029);
    c.save();
    if(kind===0){
      c.translate(-4*smug,6*bounce-4*smug);
      c.rotate(-.185*smug+.036*Math.sin(.012*t));
    }else{
      c.translate(joy*4*Math.cos(t*.023),joy*(7*Math.sin(t*.029)-3));
      c.rotate(joy*(.29*Math.sin(t*.013)-.135));
    }
    c.scale(1+squash,1-squash);
    Orb.body(c);
    if(kind===0)sunglasses(c,t);else laughter(c,t);
    c.restore();
  }
  return {perform};
})();
