'use strict';
function createMascot({stage,hint,onStart,onEnd,onAsk,reference}){
  const button=document.getElementById('ask-orb');
  const icon=document.getElementById('orb-icon'),portrait=icon.getContext('2d');
  const fx=document.getElementById('orb-pop'),c=fx.getContext('2d');
  const veil=document.getElementById('orb-veil');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  // Reference coordinates on the two camera tracks. The height of the
  // portrait stage determines the zoom because its lateral bleed is cropped.
  const drift=[0,-3.29,-5,-7.2,-9.42,-9.42,-11.69,-14.42,-18.89,-22.18,-25.53,-28.89,-33.89,-37.15,-40.53,-43.89,-47.14,-56.64,-59.96,-63.25,-66.05,-69.95,-72.13,-73.85,-76.03,-77.75,-79.36,-80.5,-80.5,-82.75];
  const rise=[1003,993,983,974,965,955,949,944,940,937,934,931];
  const clamp=t=>Math.min(1,Math.max(0,t));
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  const mix=(a,b,t)=>a+(b-a)*t;
  let mode,n=0,loading=true,area,home,onHero=false,next=0,act,raf=0,pupil=0,hover=false,prev='';
  function layout(){
    const mob=mode==='mobile',key=mode+'/'+Math.max(72,Math.min(n,229))+'/'+loading;
    if(key===prev)return;
    prev=key;
    button.hidden=loading;
    if(loading)return;
    const {left,top,width,height}=area;
    onHero=n<102;
    const dock=!onHero&&(mob||n<224);
    let x,y,w,h,size,cx,alpha=1;
    if(!act)button.setAttribute('aria-label',n<92?'Ask AI':'Play a character reaction');
    if(dock){
      // Once the hero has scrolled away the floating control is not shown.
      button.hidden=true;home=null;return;
    }else{
      const [bx,by,bw,bh]=onHero?
        (mob?[5,431,154,49]:[967.8,424,171,48]):[22,rise[Math.min(11,n-218)],127,58];
      const sx=mob?height/1008:width/1913.85,sy=mob?sx:height/1002.3;
      const driftY=onHero?drift[Math.max(0,n-72)]:0;
      const leftEdge=left+(mob?width*.5:0)+(bx-(mob?0:3.06))*sx;
      x=leftEdge+bw*sx/2;
      cx=leftEdge+bw*.322*sx;
      y=top+(by+bh*.5+driftY-(mob?0:2.17))*sy;
      size=Math.min(bh*.675,bw*.213)*sx;
      w=Math.max(44,bw*sx);h=Math.max(44,bh*sy);
      if(onHero)alpha=1-smooth((n-91)/10);
    }
    home={x:cx,y,size};
    button.style.cssText='left:'+(x-w/2)+'px;top:'+(y-h/2)+'px;width:'+w+'px;height:'+h+'px;opacity:'+alpha;
    const side=size*1.4;
    icon.style.cssText='left:'+(cx-x+w/2-side/2)+'px;top:'+((h-side)/2)+'px;width:'+side+'px;height:'+side+'px';
    if(!act)rest(performance.now());
  }
  function reflow(){
    area=stage.getBoundingClientRect();prev='';layout();
  }
  function sync(frame,view,busy){
    n=frame;loading=busy;
    if(view!==mode||!area||(!loading&&button.hidden)){
      mode=view;reflow();
    }else layout();
  }
  function rest(now){
    if(loading||!home||act||document.hidden)return;
    const blink=reduced.matches?0:Math.max(0,1-Math.abs((now%2610)-2160)/80);
    portrait.setTransform(1,0,0,1,0,0);portrait.clearRect(0,0,224,224);
    portrait.setTransform(1.6,0,0,1.6,112,112);
    portrait.rotate(hover?-.115:0);
    Orb.body(portrait);Orb.eyes(portrait,blink,hover?pupil:0);
  }
  function stop(){
    if(!act)return false;
    const wasPlaying=act.resume;
    act=null;cancelAnimationFrame(raf);
    fx.hidden=true;veil.hidden=true;
    button.removeAttribute('data-reaction');
    button.classList.remove('reacting');
    button.setAttribute('aria-label',onHero?'Ask AI':'Play a character reaction');
    prev='';layout();
    return wasPlaying;
  }
  function step(now){
    if(!act)return;
    const t=Math.max(0,now-act.time);
    if(t>=2030){
      const resume=stop();onEnd(resume);return;
    }
    const {top,left,width,height}=area;
    const generous=onHero&&n<79&&height>=420;
    const endSize=Math.min(width*.34,Math.min(145,Math.max(82,height*(generous?.155:.21))));
    const endX=left+width/2,endY=top+height*(generous?.594:.5);
    const inT=act.again?1:smooth(t/316),outT=smooth((t-1660)/370);
    const progress=inT*(1-outT);
    const move=reduced.matches?1:progress;
    const x=mix(home.x,endX,move),y=mix(home.y,endY,move);
    const squash=t<145&&!act.again?Math.sin(t/145*Math.PI):0;
    const jump=reduced.matches||act.again?0:Math.max(0,Math.sin((t-235)/218*Math.PI))*(t>235&&t<453?.115:0);
    const size=mix(home.size,endSize,move)*(1+jump);
    const side=size*3.46;
    const pathY=reduced.matches?0:Math.sin(progress*Math.PI)*-Math.min(38,height*.07);
    fx.style.cssText='width:'+side+'px;height:'+side+'px;left:'+(x-side*.5)+'px;top:'+(y+pathY-side*.5)+'px;opacity:'+(reduced.matches?progress:1);
    veil.style.opacity=(generous?.07:.62)*progress;
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,720,720);
    const scale=720/346;
    c.setTransform(scale*(1+.12*squash),0,0,scale*(1-.10*squash),360,360);
    Orb.glow(c,0,16,95,76,'#fd5b16',.19*progress);
    Reactions.perform(c,reduced.matches?950:t,act.kind);
    act.hit={x,y:y+pathY,r:size*.67};
    raf=requestAnimationFrame(step);
  }
  function trigger(){
    if(loading||!home)return;
    const again=!!act;
    const resume=again?act.resume:onStart();
    if(again)cancelAnimationFrame(raf);
    act={resume,again,time:performance.now(),kind:next};
    next=1-next;
    button.dataset.reaction=act.kind?'laugh':'shades';
    button.classList.add('reacting');
    button.setAttribute('aria-label','Ask AI · Play the next reaction');
    fx.hidden=false;veil.hidden=false;
    prev='';layout();step(performance.now());
  }
  function hit(x,y){
    const target=act?.hit;
    return target&&Math.hypot(x-target.x,y-target.y)<target.r;
  }
  // A normal tap on the hero opens the chat. Holding the same button
  // retains the two character reactions, as does tapping the film dock.
  let timer=0,held=false;
  function cancelHold(){clearTimeout(timer)}
  button.addEventListener('pointerdown',e=>{
    held=false;cancelHold();
    if(e.button===0&&!reference&&n<92&&!act)timer=setTimeout(()=>{held=true;trigger()},515);
  });
  for(const event of ['pointerleave','pointerup','pointercancel'])button.addEventListener(event,cancelHold);
  button.addEventListener('contextmenu',e=>e.preventDefault());
  button.addEventListener('click',e=>{
    if(held&&e.detail){held=false;return}
    held=false;
    if(act||n>=92||(!reference&&e.shiftKey))trigger();else onAsk();
  });
  button.addEventListener('pointermove',e=>{
    if(!home||e.pointerType==='touch')return;
    hover=true;pupil=clamp((e.clientX-home.x)/home.size+.5)*9-4;rest(performance.now());
  });
  button.addEventListener('pointerleave',()=>{hover=false;rest(performance.now())});
  new ResizeObserver(reflow).observe(stage);
  window.addEventListener('resize',reflow);
  if(document.fonts)document.fonts.ready.then(reflow);
  setInterval(()=>{if(!act)rest(performance.now())},56);
  return {sync,stop,trigger,hit,get active(){return !!act}};
}
