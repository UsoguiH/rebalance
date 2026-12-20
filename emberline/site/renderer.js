/* The unit system is the 1920 × 1008 design canvas. The small crop in
   present() is the measured viewport of the phone recording. */
'use strict';
const Hero = (() => {
  const W = 1920, H = 1008;
  const clamp = t => Math.max(0, Math.min(1, t));
  const surface = (w,h,flags={}) => {
    const c = Object.assign(document.createElement('canvas'),{width:w,height:h});
    return c.getContext('2d',flags);
  };
  function box(ctx,x,y,w,h,r,fill) {
    ctx.beginPath(); ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();
  }
  function type(ctx,txt,center,y,size,width,color,spacing=0) {
    ctx.save();ctx.textBaseline='alphabetic';
    ctx.font=size+'px Geist, Arial, sans-serif';
    ctx.letterSpacing=spacing+'px';
    const m=ctx.measureText(txt);
    ctx.fillStyle=color;
    ctx.translate(center,y);
    // A null width keeps the text at its natural width.
    if(width)ctx.scale(width/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),1);
    ctx.fillText(txt,(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,0);
    ctx.restore();
  }
  function nav(ctx,idle=false,blue=true,light=false) {
    const white=light?'#1d1e22':'#fffdfb';
    for(const [name,x,w,arrow] of [
      ['Work',273,38,324],['Services',392,62,468],['Industries',535,71,619],
      ['AI Startups',686,82],['Pricing',1078,49,1141],['Resources',1232,71,1322],
      ['Company',1414,70,1497],['Contact',1589,58]
    ]){
      type(ctx,name,x+w/2,35,16.5,w,white,-.5);
      if(arrow){
        ctx.strokeStyle=white;ctx.lineWidth=1;ctx.beginPath();
        ctx.moveTo(arrow-3.4,27);ctx.lineTo(arrow,30.45);ctx.lineTo(arrow+3.4,27);ctx.stroke();
      }
    }
    box(ctx,774,18.5,68.2,20,11,light?'#e2e4ff':blue?'#232549':'rgba(32,82,255,.2)');
    type(ctx,'15% OFF',807.7,33,13.4,52,light?'#4b50e8':blue?'#b9bdff':'#889bff',-.15);
    ctx.fillStyle=white;
    // Emberline mark: a sun rising over the horizon line.
    ctx.fill(new Path2D('M949 28A11 11 0 0 1 971 28ZM944 31.6H976V35H944ZM952 38H968V41.4H952Z'));
    if(idle)return;
    // The stationary arrow in the capture is part of the recorded composition.
    const ptr=new Path2D('M95.7 90.5Q95.8 89.2 97.1 90.1L106.9 99.1Q108 100 106.5 100.4L102.7 100.7L105.3 106.3L102.7 107.7L100 102.2L97.1 105.1Q95.7 106.1 95.7 104.8Z');
    ctx.strokeStyle=light?'#ffffff':'#d4d7e2';ctx.lineWidth=1.1;ctx.fillStyle=light?'#111111':'#080a11';ctx.fill(ptr);ctx.stroke(ptr);
  }
  function ask(ctx,x,y,w,h) {
    ctx.save();ctx.translate(x,y);ctx.scale(w/171,h/48);
    const shine=ctx.createLinearGradient(0,40,168,0);
    for(const [stop,color] of [[0,'#cfdcff'],[.13,'#285aff'],[.23,'#ccd5ff'],[.45,'#6c6cff'],[.70,'#1943de'],[.88,'#dbe4ff'],[1,'#4155f8']])shine.addColorStop(stop,color);
    ctx.shadowColor='#2452ff77';ctx.shadowBlur=21;ctx.shadowOffsetY=8;
    box(ctx,0,0,171,48,24,shine);ctx.shadowColor='transparent';
    box(ctx,4.1,4.1,162.8,39.8,20,'#0a0604');
    ctx.restore();
    // Keep the glass circular even on the smaller corner button.
    const size=Math.min(h*.675,w*.213);
    Orb.mark(ctx,x+w*.322,y+h*.5,size);
    type(ctx,'Ask AI',x+w*.63,y+h*.615,Math.min(18.5,w*.12),w*.314,'#f5f5ff',-.42);
  }
  function copy(ctx,idle=false,blue=true) {
    type(ctx,'We design and build digital products.',960,384.5,43,null,'#fffdfb',-1.7);
    box(ctx,781,423.5,178,48.7,25,'#fffdfb');
    type(ctx,'Book a call',870,453.4,17.7,81,'#0d0f17',-.48);
    if(!idle)ask(ctx,967.8,424,171,48);
    for(const [x,stat,text] of [[754,'6','core services'],[953,'1','team, idea to launch'],[1159,'48h','design update cycle']]){
      type(ctx,stat,x,779,25,null,blue?'#f2f3ff':'#e2e3ff',-1.1);
      type(ctx,text,x,806,15.2,null,blue?'#acafd3':'#cab6a6',-.1);
    }
    for(const x of [857,1048])box(ctx,x,754,1.15,60,0,blue?'#9aabf43b':'#424ea766');
  }
  function curve(quarterPixels) {
    // Subpixel Catmull-Rom reconstruction across 121 measured control points.
    const height=new Float32Array(W);
    for(let i=0;i<120;i++){
      const b=quarterPixels[i],d=quarterPixels[i+1];
      const a=quarterPixels[i-1]??(2*b-d),e=quarterPixels[i+2]??(2*d-b);
      for(let j=0;j<16;j++){
        const t=j/16;
        height[16*i+j]=.25*(b+t*.5*((d-a)+t*(2*a-5*b+4*d-e+t*(3*(b-d)+e-a))));
      }
    }
    return height;
  }
  function mix(a,b,t) {
    const q=256-t;
    const rb=(((a&0xff00ff)*q+(b&0xff00ff)*t)>>>8)&0xff00ff;
    const g=(((a&0xff00)*q+(b&0xff00)*t)>>>8)&0xff00;
    return 0xff000000|rb|g;
  }
  // Use the measured intensities of the light as a material map. Map
  // the shoulder to brand orange and reserve the peak for the hot rim.
  function amber(source){
    const stops=[
      [0,3,2,2],[8,7,5,4],[19,17,13,12],[27,25,20,20],[30,28,21,19],
      [41,51,26,18],[57,86,34,17],[84,151,47,17],[113,221,65,21],
      [134,255,80,40],[150,255,110,39],[174,255,151,62],
      [193,255,180,99],[211,255,210,151],[226,255,239,206],[242,255,253,243],[255,255,255,255]
    ];
    const c=surface(source.width,source.height,{willReadFrequently:true});
    c.drawImage(source,0,0);
    const img=c.getImageData(0,0,source.width,source.height),d=img.data;
    const ramp=new Uint8ClampedArray(4096*3);
    let j=0;
    for(let i=0;i<4096;i++){
      const l=i/16;
      while(j<stops.length-2&&l>stops[j+1][0])j++;
      const a=stops[j],b=stops[j+1];
      for(let n=1;n<=3;n++)ramp[3*i+n-1]=a[n]+(b[n]-a[n])*(l-a[0])/(b[0]-a[0]);
    }
    for(let i=0;i<d.length;i+=4){
      const l=(5*d[i]+7*d[i+1]+4*d[i+2])*3;
      d[i]=ramp[l];d[i+1]=ramp[l+1];d[i+2]=ramp[l+2];
    }
    c.putImageData(img,0,0);
    return c.canvas;
  }
  function make(canvas, motion, assets, strokes, portrait=false) {
    const ctx=surface(W,H,{alpha:false,willReadFrequently:true});
    const main=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
    const header=surface(W,132);nav(header);
    const inked=surface(W,132);nav(inked,false,true,true);
    const page=surface(W,H);
    const content=surface(W,850);copy(content);
    const levels=motion.bands;
    const colors=surface(W,levels.length,{willReadFrequently:true});
    const height=new Map();
    const bins=new Uint8Array(512), increments=new Uint8Array(512);
    for(let s=0,i=0;s<512;s++){
      while(i<levels.length-2 && levels[i+1]<=s-320)i++;
      bins[s]=i;increments[s]=levels[i+1]-levels[i];
    }
    for(const [id,p] of Object.entries(motion.poses))if(p.ridge)height.set(+id,curve(p.ridge));
    function background(p){
      const u=(p.frame%10)*72,v=Math.floor(p.frame/10)*44;
      ctx.drawImage(assets.sky,u+.5,v+.5,71,43,0,0,W,H);
    }
    function light(p,z,pixels){
      // The material is a table of irradiance profiles in local coordinates.
      // Pull the material through the changing cross-section of the wave.
      const u=(p.frame%10)*120,v=Math.floor(p.frame/10)*levels.length;
      colors.drawImage(assets.light,u+.5,v,119,levels.length,0,0,W,levels.length);
      const rgb=new Uint32Array(colors.getImageData(0,0,W,levels.length).data.buffer);
      const sky=0xff110a07;
      for(let x=0;x<W;x++){
        const lip=z[x];
        const lower=Math.min(H,Math.ceil(lip+190)), upper=Math.max(0,Math.ceil(lip-318));
        const index0=320-Math.ceil(lip);
        const frac=Math.ceil(lip)-lip;
        if(upper>0)for(let i=x;i<upper*W;i+=W)pixels[i]=sky;
        for(let y=upper,i=x+y*W;y<lower;y++,i+=W){
          const key=y+index0;
          const level=bins[key],s=x+level*W;
          const a=(256*(key+frac-320-levels[level])/increments[key])|0;
          let sample=mix(rgb[s],rgb[s+W],a);
          if(p.frame===0 && key>360)sample=mix(sample,Glow.underside[key],Math.min(256,(key-360)*8));
          if(key<96)sample=mix(sky,sample,(key*256/96)|0);
          if(key>470)sample=mix(sample,pixels[i],Math.min(256,((key-470)*6.4)|0));
          pixels[i]=sample;
        }
      }
    }
    function circuitry([start,length],buffer,gain=1){
      // Delta-coded scan lines carry opacity only. Accumulate the thin
      // blueprint strokes over the sky, preserving the glow through them.
      let pixel=-1;
      for(let n=start,end=start+length;n<end;){
        let jump=strokes[n++];const strength=strokes[n++]*gain;
        if(jump===255)jump=strokes[n++]|(strokes[n++]<<8)|(strokes[n++]<<16);
        pixel+=jump+1;
        const i=pixel<<2;
        buffer[i]+=strength;buffer[i+1]+=strength*.89;buffer[i+2]+=strength*.77;
      }
    }
    function hero(p,z){
      if(!z||p.drift<=-130)return;
      ctx.save();ctx.beginPath();ctx.moveTo(0,0);
      for(let x=0;x<W;x+=4)ctx.lineTo(x,z[x]-.65);
      ctx.lineTo(W,0);ctx.closePath();ctx.clip();
      // Every piece of copy drifts together, then is eclipsed independently.
      const d=p.drift;
      ctx.globalAlpha=clamp((z[960]-d-198)/127);
      ctx.drawImage(content.canvas,0,310,W,104,0,310+d,W,104);
      ctx.globalAlpha=clamp((z[960]-d-380)/132);
      ctx.drawImage(content.canvas,0,414,W,108,0,414+d,W,108);
      ctx.globalAlpha=clamp((z[960]-d-762)/80);
      ctx.drawImage(content.canvas,0,714,W,130,0,714+d,W,130);
      ctx.restore();
    }
    const phone=null;
    const vertical=portrait && Portrait.create({main,ctx,surface,box,type,ask,circuitry,motion,phone});
    const plane = ctx.createImageData(W,H);
    const packed = new Uint32Array(plane.data.buffer);
    let prev=-1;
    function draw(frame){
      const k=motion.timing[frame];
      // The phone clock keeps advancing even during a held or duplicated
      // wave pose. After the pullback, the store settles on one frame.
      const key=frame<126 ? frame : frame<138 ? 'wave'+k : frame;
      if(prev===key)return;
      const p=motion.poses[k],z=height.get(k);prev=key;
      if(k<=78){
        packed.fill(0xff110a07);
        light(p,z,packed);
        if(!portrait && p.points)circuitry(p.points,plane.data,Finale.strokes(frame));
        ctx.putImageData(plane,0,0);
      }else{
        background(p);
        if(z||p.points){
          const image=ctx.getImageData(0,0,W,H);
          if(z)light(p,z,new Uint32Array(image.data.buffer));
          if(!portrait && p.points)circuitry(p.points,image.data,Finale.strokes(frame));
          ctx.putImageData(image,0,0);
        }
      }
      if(portrait)return vertical(frame,k,p,z);
      hero(p,z);
      Finale.scene(ctx,frame);
      // The dark page shrinks into a card on the light page below the hero.
      let out=ctx;
      if(frame>=252){
        const s=Finale.card(frame),cy=Finale.CY,band=Finale.band(frame);
        const g=page.createLinearGradient(0,0,0,H);
        g.addColorStop(0,'#f4f4f4');g.addColorStop(.68,'#f4f4f4');g.addColorStop(1,'#e2e2e3');
        page.fillStyle=g;page.fillRect(0,0,W,H);
        // The dark hero section above scrolls away behind the card.
        if(band>0){page.fillStyle='#090a0d';page.fillRect(0,0,W,band)}
        page.save();
        page.beginPath();page.roundRect(960-960*s,cy-cy*s,W*s,H*s,6);page.clip();
        page.setTransform(s,0,0,s,960*(1-s),cy*(1-s));
        page.drawImage(ctx.canvas,0,0);
        page.restore();
        out=page;
      }
      out.drawImage(frame>=288?inked.canvas:header.canvas,0,0);
      if(frame>=226){
        const t=Math.min(1,(frame-226)/14),y=1003-72*(1-(1-t)**3);
        ask(out,22,y,127,58);
      }
      main.drawImage(out.canvas,3.06,2.17,1913.85,1002.3,0,0,W,H);
    }
    return {draw};
  }
  function letterpress(canvas,mobile,blue){
    const c=canvas.getContext('2d');
    if(mobile){
      const {bar,title}=Portrait.artwork({surface,box,type,ask:()=>{}});
      c.drawImage(title.canvas,0,0);c.drawImage(bar.canvas,0,0);
    }else{
      c.setTransform(1920/1913.85,0,0,1008/1002.3,-3.07,-2.18);
      nav(c,true,blue);copy(c,true,blue);
    }
  }
  return {make,letterpress,curve};
})();
