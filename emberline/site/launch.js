/* The app launch inside the phone: the Emberline tile flips, the studio's
 * service objects fly out, and the app's home screen fades in.
 * It is rendered on the phone's own clock.
 * Source coordinates are 774 x 1678, independent of the camera zoom.
 */
'use strict';
const AppLaunch = (() => {
const orange='#ff5028', ink='#211e21', white='#fff', DEG=Math.PI/180;
const DURATION=1226;
const clamp = t => Math.min(1,Math.max(0,t));
const lerp = (a,b,t) => a+(b-a)*t;
const between = (f,begin,end) => clamp((f-begin)/(end-begin));
const smooth = t => t*t*(3-2*t);
const out = t => t*(2-t);
const stock={};
const yellow=false, bg=orange;
// Each flight slot of the measured animation carries one of the six original
// service illustrations (art/service-*.webp).
const slots = {air:'website',phone:'product',switch:'development',hoodie:'branding',cap:'ai',bag:'video',
  oud:'development',afeef:'ai',asad:'website',yara:'branding',coffee:'product',plant:'video',shoe:'website'};
const files = [...new Set(Object.values(slots))].map(k=>'service-'+k);

async function load(path){
  await Promise.all([...files,'app-home'].map(async key=>{
    const im=new Image();
    im.src=path('art/'+key+(key==='app-home'?'.png':'.webp'));
    await im.decode();
    stock[key]=im;
  }).concat(document.fonts.load('800 30px Tajawal')));
}
// Monotone cubic Hermite interpolation. Flat extrema give a still moment at the apex.
function sample(keys,f) {
  if(f<=keys[0][0])return keys[0].slice(1);
  if(f>=keys.at(-1)[0])return keys.at(-1).slice(1);
  let i=1;
  while(keys[i][0]<f)i++;
  const a=keys[i-1], b=keys[i], h=b[0]-a[0], u=(f-a[0])/h;
  const slope=(i,j)=>(keys[i+1][j]-keys[i][j])/(keys[i+1][0]-keys[i][0]);
  function tangent(i,j){
    if(i===0)return slope(0,j);
    if(i===keys.length-1)return slope(i-1,j);
    const l=slope(i-1,j),r=slope(i,j);
    return l*r>0?2*l*r/(l+r):0;
  }
  return b.slice(1).map((val,k)=>{
    const j=k+1;
    return lerp(a[j],val,smooth(u))+h*u*(1-u)*((1-u)*tangent(i-1,j)-u*tangent(i,j));
  });
}
function rect(c,x,y,w,h,r,fill,stroke,sw=1){
  c.beginPath(); c.roundRect(x,y,w,h,r);
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=sw;c.stroke()}
}
function dot(c,x,y,r,fill){
  c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();
}
function line(c,path,width=7,color=ink){
  c.lineWidth=width;c.strokeStyle=color;c.stroke(new Path2D(path));
}
function arabic(c,str,x,y,size,weight=700,color=ink){
  c.font=weight+' '+size+'px Tajawal';
  c.direction='rtl';c.textAlign='center';c.textBaseline='alphabetic';
  const bounds=c.measureText(str);
  c.fillStyle=color;
  c.fillText(str,x,y+(bounds.actualBoundingBoxAscent-bounds.actualBoundingBoxDescent)/2);
}

// Project the photographed motion on the tile's two faces. The signed horizontal
// axis goes through zero. Only the rim is visible at the edge-on pose.
const sections = Array.from({length:192},(_,i)=>{
  const angle=i*Math.PI/96;
  return [Math.cos(angle),Math.sin(angle)];
});
function profile(cx,cy,ax,ay,bx,by,kx,ky,n){
  const path=new Path2D();
  for(const [u,v] of sections){
    const invZ=1/(2*(Math.abs(u)**n+Math.abs(v)**n)**(1/n)+kx*u+ky*v);
    path.lineTo(cx+(ax*u+bx*v)*invZ,cy+(ay*u+by*v)*invZ);
  }
  path.closePath();
  return path;
}
function projectPin(c,pose,mark,color){
  const [,,a,b,d,e,kx,ky]=pose;
  const [x,y,span,stretch]=mark;
  if(span<.4 || Math.abs(a)<.8)return;
  // The two symbols have different aspect ratios. Preserve the mark's shape
  // while matching the measured width, projected center and spring movement.
  const s=Math.min(.89,span/Math.abs(a));
  const path=new Path2D();
  let l=Infinity, r=-Infinity, top=Infinity, bottom=-Infinity;
  let lastX=0,lastY=0;
  function include(x,y){
    l=Math.min(l,x);r=Math.max(r,x);
    top=Math.min(top,y);bottom=Math.max(bottom,y);
  }
  for(const [op,...p] of pinDrawing){
    for(let j=0;j<p.length;j+=2) {
      const u=p[j]*s,v=p[j+1]*s*stretch;
      const z=1+kx*u+ky*v;
      const xx=(a*u+d*v)/z, yy=(b*u+e*v)/z;
      p[j]=xx;p[j+1]=yy;
    }
    if(op==='C'){
      path.bezierCurveTo(...p);
      // Measure the curve instead of the wider control polygon.
      for(let step=1;step<12;step++){
        const t=step/12,u=1-t;
        const a=u*u*u,b=3*u*u*t,d=3*u*t*t,e=t*t*t;
        include(a*lastX+b*p[0]+d*p[2]+e*p[4],a*lastY+b*p[1]+d*p[3]+e*p[5]);
      }
    }
    else if(op==='M')path.moveTo(...p);
    else if(op==='L')path.lineTo(...p);
    else path.closePath();
    if(p.length){lastX=p.at(-2);lastY=p.at(-1);include(lastX,lastY)}
  }
  const size=span/(r-l);
  c.save();
  c.translate(x,y);
  c.scale(size,size);
  c.translate(-(l+r)/2,-(top+bottom)/2);
  c.fillStyle=color;
  c.fill(path,'evenodd');
  c.restore();
}
function logo(c,ms,f){
  if(ms<tileKeys[0][0]||f>=106)return;
  const pose=sample(tileKeys,ms), mark=sample(markKeys,ms);
  const [x,y,a,b,d,e,kx,ky,n]=pose;
  const angleFactor=clamp(1-Math.abs(a)/Math.hypot(d,e));
  const side=Math.sign(a)||1;
  const rim=10.5*angleFactor**1.32;
  const depth=clamp(1-Math.abs(a)/52);
  const faceTint=yellow?orange:white;
  c.save();
  c.translate(387,839);c.scale(774/672,774/672);c.translate(-301,-324);

  // The edge moves from right to left across the viewer. Sample the top and
  // bottom of the narrow rim separately, even if the presentation rate is low.
  const outer=profile(x,y,a+side*rim*depth,b,d,e,kx,ky,n+(18-n)*depth**3);
  c.fillStyle=yellow?'#d93713':'#ffd5c7';c.fill(outer);
  c.clip(outer);
  const frontWidth=a-side*rim*(1-depth);
  const face=profile(x-side*rim/2,y,frontWidth,b,d,e,kx,ky,n);
  if(rim>.12){
    const edgeLight=c.createLinearGradient(x-9,y-e*.52,x+9,y+e*.52);
    edgeLight.addColorStop(0,yellow?'#ff673f':'#fff7ed');
    edgeLight.addColorStop(.47,yellow?'#dd3813':'#ffdcce');
    edgeLight.addColorStop(1,yellow?'#c52c0b':'#f5b399');
    c.fillStyle=edgeLight;c.fill(outer);
  }
  if(Math.abs(a)>.6){
    c.fillStyle=faceTint;c.fill(face);
    if(rim>.1){
      c.save();c.clip(face);
      const tilt=c.createLinearGradient(x-a*.5,y-b*.5,x+a*.5,y+b*.5);
      tilt.addColorStop(0,'rgba(140,42,6,'+(.17*angleFactor**2)+')');
      tilt.addColorStop(.88,'rgba(180,57,22,0)');
      c.fillStyle=tilt;c.fill(face);
      c.restore();
    }
    c.clip(face);
    projectPin(c,pose,mark,yellow?white:orange);
  }
  c.restore();
}

// Register the higher-resolution product tracks against the complete replay.
const sync=[[0,29],[98,35],[115,36],[131,37],[146,39],[162,40],
 [194,42],[244,45],[292,48],[326,50],[408,55],[457,58],[505,60],
 [584,65],[681,71],[728,75],[793,79],[826,81],[857,83],[874,84],
 [906,85],[937,87],[970,89],[1018,92],[1050,94],[1146,100],
 [1194,104],[1226,106],[1306,110],[1692,134],[2174,164]];

// Rounded line icons remain independent of the products while the field expands.
function smallIcon(c,key,aspect){
  c.scale(1/100,1/100);
  switch(key){
   case 'chat':
    line(c,'M-27 -42H27Q46 -42 46 -24V14Q46 31 29 31H14L-5 48Q-13 54 -13 43V31H-27Q-46 31 -46 14V-24Q-46 -42 -27 -42Z',9);break;
   case 'bolt':
    line(c,'M9 -60L-43 4Q-49 12 -38 12H-9V55Q-9 68 0 59L45 -2Q51 -11 41 -11H17V-54Q17 -65 9 -60Z',10);break;
   case 'heart':
    line(c,'M0 38C-13 29 -45 6 -45 -14C-45 -36 -19 -47 0 -24C19 -47 45 -36 45 -14C45 6 13 29 0 38Z',8);break;
   case 'save':
    line(c,'M-42 48V-41Q-42 -58 -22 -58H22Q42 -58 42 -41V48Q42 62 31 55L0 25L-31 55Q-42 62 -42 48Z',10);break;
   case 'globe':
    c.scale(aspect,1);c.lineWidth=7;c.strokeStyle=ink;
    for (let r of [46,21]) {c.beginPath();c.ellipse(0,0,r,46,0,0,Math.PI*2);c.stroke()}
    line(c,'M-42 -17H42M-42 17H42');break;
   case 'check':
    c.beginPath();
    for(let k=0;k<100;k++){
      const a=k*Math.PI/50, r=43+2.55*Math.cos(10*a);
      c.lineTo(r*Math.cos(a),r*Math.sin(a));
    }
    c.closePath();c.lineWidth=7;c.strokeStyle=ink;c.stroke();
    line(c,'M-17 0L-4 12L18 -12');break;
  }
}
function token(c,p){
  const sign=Math.cos(Math.PI*p);
  const w=Math.max(.026,Math.abs(sign));
  c.scale(.01,.01);
  const d=Math.sqrt(1-w*w)*10;
  c.scale(w,1);
  dot(c,0,d*.65,49,'#71172a');dot(c,0,-d*.3,49,sign>0?'#ac1426':'#f61a2c');
  if(p>.5&&p<1.5){
    for(const [i,h] of [[-19,29],[0,46],[19,23]])rect(c,i-6,16-h,12,h,6,white);
  }
}
function diamond(c) {
  c.scale(.01,.01);
  const palette=['#a29d97','#fff','#878886','#f9f8f6','#e8e7e0','#b4b7b5','#e3dbd0','#dddcd7','#fefefe','#858a8b','#c9c6be'];
  const point=(n,r)=>[r*Math.cos(n*Math.PI/10),r*Math.sin(n*Math.PI/10)];
  dot(c,0,0,50,'#9b958d');
  for(let i=0;i<20;i++){
    const a=point(i,48),b=point(i+1,48),d=point(i+.5,30),e=point(i-.5,30);
    [[a,b,d],[a,d,e],[d,e,[0,0]]].forEach(([p,q,r],j)=>{
      c.beginPath();c.moveTo(...p);c.lineTo(...q);c.lineTo(...r);c.closePath();
      c.fillStyle=palette[(i*7+j*3+Math.floor(i/4))%palette.length];c.fill();
    });
  }
  dot(c,0,0,18,'#f3f1ea88');
}
function bid(c,f) {
  c.scale(1/330,1/330);
  rect(c,-165,-34,330,68,34,'rgba(45,18,8,.48)');
  rect(c,-118,-34,283,68,34,bg, 'rgba(40,16,12,.31)',1.6);
  c.save();
  rect(c,-56,-34,196,68,24,null);c.clip();
  label(c,'Start now',49+114*(1-out(between(f,41,48))),-1,27,'#1a1716');
  c.restore();
  line(c,'M-64 -10L-75 0L-64 10M-45 -10L-56 0L-45 10',5.4);
}
function label(c,str,x,y,size,color){
  c.font='600 '+size+'px Geist, Arial, sans-serif';
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;
  c.fillText(str,x,y+1);
}
function drawPhoto(c,key) {
  const source=stock[key], h=source.height/source.width;
  c.drawImage(source,-.5,-h*.5,1,h);
}
function products(c,f) {
  for(const [key,keys] of Object.entries(flight)){
    if(f<=keys[0][0] || f>=keys.at(-1)[0])continue;
    const [x,y,w,r,p]=sample(keys,f);
    if(w<.1)continue;
    c.save();c.translate(x,y);c.rotate(r*DEG);c.scale(w,w);
    if(key==='globe')c.translate(0,-.42*smooth(between(f,49,60))*(1-smooth(between(f,78,86))));
    if(key==='token')token(c,p);
    else if(key==='gem')diamond(c);
    else if(key==='bid')bid(c,f);
    else if(slots[key]){c.scale(1.08,1.08);drawPhoto(c,'service-'+slots[key])}
    else smallIcon(c,key,p);
    c.restore();
  }
}

function transition(f){
  return sample([[86,0],[89,.015],[91,.07],[92,.11],[93,.16],[94,.23],[95,.31],[96,.4],[97,.49],[98,.59],[99,.69],[100,.77],[101,.84],[102,.9],[104,.974],[106,1]],f)[0];
}

// Time is sampled on the original animation's millisecond scale. The
// home screen blends in once, without producing another splash cycle.
function paint(c,ms){
  const time=Math.min(DURATION,Math.max(0,ms));
  const f=sample(sync,time)[0];
  c.save();
  c.lineJoin='round';c.lineCap='round';
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  if(time<DURATION){
    c.fillStyle=bg;c.fillRect(-1,-1,776,1680);
    if(f>36&&f<94)products(c,f);
    if(f<106)logo(c,time,f);
  }
  if(f>=86){
    c.globalAlpha*=transition(f);
    c.drawImage(stock['app-home'],-.5,-.5,775,1679);
  }
  c.restore();
}
return {load,paint,sample,DURATION};
})();
