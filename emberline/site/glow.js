/* A travelling displacement field for the initial held pose. Positions,
   highlights and the eclipse of the type sample the same surface. */
'use strict';
const Glow=(()=>{
  const smooth=t=>t<0?0:t>1?1:t*t*(3-2*t);
  const W=1920;
  const end=126;
  function profile(frame,z,portrait,clock=frame/60){
    if(!z||frame>=90)return z;
    const time=clock*(portrait ? 0.58:1);
    const amplitude=(1-smooth((frame-58)/32))*(portrait ? 0.36:1);
    const sweep=204*Math.sin(4.46*time-.94);
    const lift=frame<73?16.25*smooth((frame-65)/8):0;
    // Portrait shows the center of the curve at a much larger scale.
    const soften=portrait ? 0.205*(1-smooth((frame-65)/36)):0;
    const a=new Float32Array(W);
    for(let x=0;x<W;x++){
      const u=x/960-1;
      const origin=x-sweep*(1-u*u);
      const i=Math.floor(origin);
      const base=z[i]+(origin-i)*((z[i+1]??z[i])-z[i]);
      const swell=15*Math.cos(6.1*time-.66)+11*Math.sin(u*5.2+time*4.25-2.4);
      const ripple=6*Math.sin(u*8.7-time*6.4-.3);
      a[x]=z[x]+amplitude*(base-z[x]+swell+ripple)-lift-soften*(z[x]-z[960]);
    }
    return a;
  }
  function paint(c,z,frame,portrait,clock=frame/60){
    if(!z||frame>=end)return;
    const time=clock*(portrait ? 0.58:1);
    const amount=(1-smooth((frame-72)/(end-72)))*(portrait ? 0.53:1);
    const hotX=960+Math.sin(4*time-1.14)*(portrait?231:728);
    const energy=.68+.32*Math.cos(time*6-2);
    c.save();
    c.globalCompositeOperation='lighter';
    // The hot part of the ribbon casts amber light above the rising arc.
    function pool(x,y,rx,ry,color,alpha){
      c.save();c.translate(x,y);c.scale(rx,ry);
      const g=c.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,color+'ff');g.addColorStop(.16,color+'b2');
      g.addColorStop(.47,color+'41');g.addColorStop(1,color+'00');
      c.globalAlpha=alpha*amount;c.fillStyle=g;
      c.fillRect(-1,-1,2,2);c.restore();
    }
    const hotY=z[Math.round(hotX)];
    pool(hotX,hotY-29,815,300,'#ff450c',.112+.108*energy);
    pool(1920-hotX,z[1919-Math.round(hotX)],590,188,'#ff3408',.11);
    const path=new Path2D(),lead=new Path2D(),tail=new Path2D(),filament=new Path2D();
    const spread=(1-smooth((frame-58)/39))*(portrait ? 0.49:1);
    for(let x=0;x<W;x+=2){
      const u=x/960-1;
      const d=(Math.sin(u*5.65+time*5.35-.66)*14+Math.sin(8.2*u-3*time)*9)*spread;
      const q=spread*(18-31*Math.cos(u*4.83-time*5.16));
      path.lineTo(x,z[x]+.1);
      lead.lineTo(x,z[x]+d-2);
      filament.lineTo(x,z[x]+d*1.33+2);
      tail.lineTo(x,z[x]+q+5);
    }
    function stripe(center,w,colors){
      const ramp=c.createLinearGradient(center-w,0,center+w,0);
      for(const [stop,hex] of colors)ramp.addColorStop(stop,hex);
      return ramp;
    }
    const ribbon=stripe(hotX,850,[[0,'#ff410000'],[.26,'#ff4d1077'],[.5,'#ffb852ff'],[.74,'#ff5a1077'],[1,'#ff430000']]);
    const thread=stripe(960-320*Math.sin(time*3.9),930,[[0,'#ff370000'],[.24,'#ff5513be'],[.57,'#ff9638bb'],[.84,'#ff450055'],[1,'#ff480000']]);
    function stroke(shape,color,width,alpha){
      c.globalAlpha=amount*alpha;c.lineWidth=width;c.strokeStyle=color;c.stroke(shape);
    }
    // Soft flares and gossamer edge reflections follow the actual crest.
    for(const [w,a] of [[34,.044],[21,.055],[12,.082],[7,.155],[3.6,.38],[1.85,.90]])stroke(path,ribbon,w,a);
    stroke(path,'#ffc372',1.25,.66);
    stroke(lead,thread,6,.065*spread);
    stroke(lead,thread,1.32,.77*spread);
    stroke(filament,thread,.88,.38*spread);
    stroke(tail,ribbon,1.45,.48*spread);
    c.translate(hotX,hotY);
    const x=Math.round(hotX);
    c.rotate(Math.atan((z[x+12]-z[x-12])/24));
    pool(0,0,290,72,'#ff620b',.33+.19*energy);
    pool(0,0,165,16,'#ffa638',.42);
    pool(0,0,83,5,'#fff0be',.79);
    pool(0,0,25,23,'#ffc673',.33);
    c.restore();
  }
  // The first lighting sample ends at the edge of the original crop.
  // Continue its falloff as the new animated crest exposes more surface.
  const stops=[[40,255,147,59],[58,255,112,39],[79,249,74,30],[100,194,55,18],[128,101,35,16],[153,53,25,18],[181,28,21,19],[192,28,21,19]];
  const underside=new Uint32Array(512);
  for(let d=40,j=0;d<192;d++){
    if(d>stops[j+1][0])j++;
    const a=stops[j],b=stops[j+1],t=(d-a[0])/(b[0]-a[0]);
    const sample=n=>Math.round(a[n]+t*(b[n]-a[n]));
    underside[d+320]=0xff000000|sample(1)|(sample(2)<<8)|(sample(3)<<16);
  }
  return {profile,paint,end,underside};
})();
