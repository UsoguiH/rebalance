/* Portrait camera. Keep the device and its wireframe on the same transform.
   The 768 x 1008 view has side bleed for different phone and tablet widths. */
'use strict';
const Portrait=(()=>{
  const width=1280,height=1680;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
  function artwork({surface,box,type,ask}){
    const scale=height/1008;
    const cream='#fffdfb';
    const title=surface(width,height);
    title.translate(width/2,0);title.scale(scale,scale);
    type(title,'We design and build',0,342,41,null,cream,-1.9);
    type(title,'digital products.',0,387,41,null,cream,-1.9);
    box(title,-159,431,155,49,25,cream);
    type(title,'Book a call',-81.5,461.5,18,84,'#17100d',-.48);
    ask(title,5,431,154,49);
    for(const [x,v,subtitle] of [[-135,'6','core services'],[0,'1','idea to launch'],[135,'48h','update cycle']]){
      type(title,v,x,765,28,null,'#e7e9ff',-1.2);
      type(title,subtitle,x,792,15.6,null,'#c4c6df',-.44);
    }
    for(const x of [-66,66])box(title,x,741,1,58,0,'#4d5aba69');
    const bar=surface(width,Math.round(120*scale));
    bar.translate(width/2,0);bar.scale(scale,scale);
    type(bar,'Work',-167,61.5,17.3,40,cream,-.45);
    bar.strokeStyle=cream;bar.lineWidth=1.3;bar.lineCap='round';
    bar.beginPath();bar.moveTo(-139,54);bar.lineTo(-135,58);bar.lineTo(-131,54);bar.stroke();
    type(bar,'Contact',154,61.5,17.3,64,cream,-.45);
    bar.fillStyle=cream;bar.translate(-960,25);
    bar.fill(new Path2D('M949 28A11 11 0 0 1 971 28ZM944 31.6H976V35H944ZM952 38H968V41.4H952Z'));
    return {bar,title};
  }
  function create({main,ctx,surface,box,type,ask,circuitry,motion,phone}){
    const scale=height/1008;
    const wire=surface(1920,1008,{willReadFrequently:true});
    const data=wire.createImageData(1920,1008);
    const packed=new Uint32Array(data.data.buffer);
    const shade=wire.createLinearGradient(0,842,0,1008);
    shade.addColorStop(0,'black');shade.addColorStop(1,'transparent');
    const {title,bar}=artwork({surface,box,type,ask});
    function layer(head,tail,alpha,dy){
      if(alpha<=0)return;
      main.globalAlpha=clamp(alpha);
      main.drawImage(title.canvas,0,head*scale,width,(tail-head)*scale,-384,head+dy,768,tail-head);
    }
    function copy(p,z){
      if(!z||p.drift<=-130)return;
      const d=p.drift;
      main.save();
      main.beginPath();main.moveTo(-385,0);
      for(let x=0;x<1920;x+=4)main.lineTo((x-960)*.4,z[x]-1);
      main.lineTo(385,0);main.closePath();main.clip();
      layer(281,409,(z[960]-d-256)/126,d);
      layer(410,551,(z[960]-d-383)/129,d);
      layer(710,817,(z[960]-d-742)/79,d);
      main.restore();
    }
    function camera(frame,k,p){
      // Let the outline narrow, then approach the glass without cutting
      // off the logo flip. Finish with the entire handset in view.
      if(k<80){
        const t=ease((frame-90)/46);
        const s=.424+.156*t;
        return [s,221*t,960];
      }
      const [cx,top,w]=Handset.geometry(Math.min(frame,Finale.FROM),k,p,motion);
      const target=AppLaunch.sample([[135,362],[138,356],[147,330],[155,315],[162,311],[170,316],[180,334],[193,389],[211,422],[229,433],[232,433],[297,384]],frame)[0];
      const center=504+31*ease((frame-252)/45);
      const s=target/w;
      const offset=center-1.03682*target-top*s;
      const blend=ease((frame-137)/17);
      return [s,221+(offset-221)*blend,cx];
    }
    function device(frame,k,p,z){
      if(!p.points||frame>=Finale.FROM+12)return;
      const [s,y,cx]=camera(frame,k,p);
      main.save();
      if(p.points){
        packed.fill(0xff000000);
        circuitry(p.points,data.data,Finale.strokes(frame));
        wire.putImageData(data,0,0);
        wire.globalCompositeOperation='destination-in';wire.fillStyle=shade;wire.fillRect(0,0,1920,1008);
        wire.globalCompositeOperation='source-over';
        main.save();
        if(z){
          main.beginPath();main.moveTo(-385,1008);
          for(let x=0;x<1920;x+=4)main.lineTo((x-960)*.4,z[x]+42);
          main.lineTo(385,1008);main.closePath();main.clip();
        }
        main.globalCompositeOperation='lighter';
        // For the first few poses anchor the leading line to the crest.
        const start=k<80?Math.max(0,(z[960]+90)*(1-s)-y):0;
        main.drawImage(wire.canvas,-cx*s,y+start,1920*s,1008*s);
        main.restore();
      }
      main.restore();
    }
    const held=surface(width,height);
    const ink=surface(width,Math.round(120*scale));
    ink.filter='invert(1)';ink.drawImage(bar.canvas,0,0);
    return function render(frame,k,p,z){
      main.setTransform(scale,0,0,scale,width/2,0);
      main.drawImage(ctx.canvas,-384,0,768,1008);
      copy(p,z);
      device(frame,k,p,z);
      Finale.scene(main,frame,true);
      if(frame>=252){
        // The dark page shrinks into a card on the light page, as on the web.
        const s=Finale.narrow(frame),cy=Finale.CY,band=Finale.band(frame);
        held.drawImage(main.canvas,0,0);
        main.setTransform(1,0,0,1,0,0);
        const g=main.createLinearGradient(0,0,0,height);
        g.addColorStop(0,'#f4f4f4');g.addColorStop(.68,'#f4f4f4');g.addColorStop(1,'#e2e2e3');
        main.fillStyle=g;main.fillRect(0,0,width,height);
        if(band>0){main.fillStyle='#090a0d';main.fillRect(0,0,width,band*scale)}
        main.save();
        const x=width/2*(1-s),y=cy*scale*(1-s);
        main.beginPath();main.roundRect(x,y,width*s,height*s,10);main.clip();
        main.setTransform(s,0,0,s,x,y);main.drawImage(held.canvas,0,0);
        main.restore();
        main.setTransform(scale,0,0,scale,width/2,0);
      }
      main.globalAlpha=clamp(1-ease((frame-174)/22)+ease((frame-283)/7));
      main.drawImage(frame>=288?ink.canvas:bar.canvas,-384,0,768,120);
      main.globalAlpha=1;
    };
  }
  return {create,width,height,artwork};
})();
