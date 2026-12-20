// A live hero behind the conversation. Keep the film's camera and lettering,
// but render the horizon independently so it can move for any length of time.
'use strict';
function createHorizon(blue,reduced){
  const root=document.querySelector('#still'),wave=root.querySelector('#tide'),text=root.querySelector('#type');
  const figures=document.createElement('canvas');
  figures.hidden=true;root.append(figures);
  const gfx=wave.getContext('2d',{alpha:false});
  const ridge=Hero.curve([4069,4065,4060,4054,4049,4044,4038,4033,4028,4022,4017,4012,4006,4001,3996,3990,3986,3986,3981,3972,3961,3950,3939,3926,3914,3901,3888,3875,3862,3848,3834,3820,3806,3792,3777,3763,3749,3735,3720,3706,3693,3679,3666,3653,3641,3629,3618,3607,3596,3587,3578,3570,3562,3555,3550,3545,3541,3538,3535,3534,3535,3535,3536,3539,3543,3547,3552,3558,3566,3573,3582,3591,3601,3612,3623,3635,3647,3660,3673,3686,3700,3715,3729,3744,3759,3773,3788,3803,3818,3832,3847,3861,3875,3888,3902,3915,3927,3940,3952,3964,3975,3984,3986,3989,3995,4002,4008,4015,4022,4028,4035,4042,4048,4055,4062,4068,4075,4082,4088,4095,4100]);
  // Measured colour vs signed distance from the leading edge of the light.
  const stops=blue?
    [[-425,0x070a11],[-282,0x080b14],[-178,0x0c0d21],[-90,0x111950],[-50,0x1e2776],[-24,0x2f40a3],[-10,0x495bc4],[-4,0x566dd5],[-2,0x98aeff],[0,0xdddafa],[4,0xcbbaef],[16,0xb8a9ec],[36,0x9093eb],[70,0x4d63b9],[110,0x24316c],[170,0x090e29],[300,0x070a11]]:
    [[-425,0x191414],[-235,0x191414],[-150,0x241612],[-95,0x341a11],[-60,0x5b210f],[-36,0x8e2b11],[-24,0xbe3812],[-16,0xe34816],[-8,0xfd5221],[-4,0xff702c],[-2,0xffcc79],[0,0xffefc4],[5,0xffd69b],[16,0xffba6d],[35,0xff9c44],[52,0xff7d2e],[71,0xfe581f],[90,0xdc3f16],[115,0x962c10],[153,0x351912],[190,0x1c1513],[300,0x191414]];
  const lut=new Uint32Array(8192);
  for(let i=0,j=0;i<lut.length;i++){
    const d=i/8-640;
    while(j<stops.length-2&&d>stops[j+1][0])j++;
    const [a,ca]=stops[j],[b,cb]=stops[j+1];
    const u=Math.max(0,Math.min(1,(d-a)/(b-a)));
    const channel=n=>Math.round((ca>>n&255)*(1-u)+(cb>>n&255)*u);
    lut[i]=0xff000000+channel(16)+(channel(8)<<8)+(channel(0)<<16);
  }
  let mobile,buffer,pixels,raf,origin=0,wide,clock=0,lastPaint=-Infinity;
  const overlay=document.getElementById('chat');
  function lettering(){
    text.width=mobile?1280:1920;text.height=mobile?1680:1008;
    Hero.letterpress(text,mobile,blue);
    figures.hidden=!mobile;
    if(mobile){
      // On short phones the cap needs a little clearance below the figures.
      // Keep them on a separate layer so the title and nav stay stationary.
      figures.width=text.width;figures.height=text.height;
      figures.getContext('2d').drawImage(text,0,1150,1280,290,0,1150,1280,290);
      text.getContext('2d').clearRect(0,1150,1280,290);
    }
  }
  function render(t){
    const z=Glow.profile(0,ridge,mobile,t);
    if(blue)for(let x=0;x<1920;x++){
      const u=x/960-1,c=Math.cos((x-960)/960*Math.PI);
      z[x]=951.5-67.5*c+Math.sin(t*1.75)*4+Math.sin(t*1.2)*u*(1-u*u)*26;
    }
    const w=wave.width,h=wave.height,pitch=wide/w,x0=960-wide/2;
    // Render only the bottom band. The table has eight samples per design pixel.
    const y0=1008-504,step=504/h;
    for(let x=0;x<w;x++){
      const x1=x0+x*pitch,xi=Math.floor(x1);
      const lip=z[xi]+((z[xi+1]??z[xi])-z[xi])*(x1-xi);
      let at=(y0+640-lip)*8;
      for(let y=0,i=x;y<h;y++,i+=w,at+=step*8)pixels[i]=lut[at|0];
    }
    gfx.putImageData(buffer,0,0);
    gfx.setTransform(1/pitch,0,0,1/step,-x0/pitch,-y0/step);
    if(!blue)Glow.paint(gfx,z,0,mobile,t);
  }
  function loop(now){
    if(root.hidden)return;
    clock=reduced.matches?0:(now-origin)/1000;
    const onTop=overlay.classList.contains('live');
    if(!onTop||reduced.matches||now-lastPaint>=31){
      render(clock);lastPaint=now;
    }
    if(!reduced.matches)raf=requestAnimationFrame(loop);
  }
  function show(view,frame){
    const m=view==='mobile';
    if(!root.hidden&&m===mobile)return;
    cancelAnimationFrame(raf);
    mobile=m;wide=1920;
    wave.width=m?960:1536;wave.height=m?504:404;
    buffer=gfx.createImageData(wave.width,wave.height);pixels=new Uint32Array(buffer.data.buffer);
    lettering();
    root.hidden=false;
    lastPaint=-Infinity;origin=performance.now()-frame*1000/60;
    loop(performance.now());
  }
  function hide(){cancelAnimationFrame(raf);root.hidden=true}
  document.fonts.load('43px Geist').then(()=>{if(!root.hidden)lettering()});
  reduced.addEventListener('change',()=>{if(!root.hidden){cancelAnimationFrame(raf);loop(performance.now())}});
  function lift(pixels){
    if(mobile)figures.style.transform='translate3d(0,'+(-pixels)+'px,0)';
  }
  return {show,hide,lift};
}
