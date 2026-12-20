'use strict';
/* Scroll-driven hero.
 * The page is a tall track behind a fixed stage: scroll position picks the
 * frame of the transition, 1:1, with touch momentum, wheel, trackpad and keys.
 * Phones in portrait get the mobile layout, everything else the web layout,
 * and the layout follows rotation and resizing.
 * Scroll 0 is the live hero (idle wave, Ask AI, chat); the first scroll starts
 * the rise at frame 72 and the bottom of the page is the last frame.
 * With ?manual the film is drawn live instead (used by tools/export.cjs). */
(() => {
  const get=id=>document.getElementById(id);
  const stage=get('stage'), screen=stage.parentElement, hint=get('hint'), notice=get('notice');
  const query=queryParams, FPS=60, frames=Number(get('scrub').max)+1, last=frames-1;
  const manual=query.has('manual')||query.has('frame');
  const START=72;
  const assets=key=>window.files?.[key]||key;
  const clip=n=>Math.max(0,Math.min(last,Math.round(n)));
  let view,frame=clip(Number(query.get('frame'))||0),loading=true,scene=null,requestId=0,ready,model;

  const chat=createChat({
    screen,stage,trigger:get('ask-orb'),
    onOpen(){
      // The chat sits over the hero: return the page to the top and hold it there.
      if(frame>0)draw(0);
      scrollTo(0,0);target=shown=0;
      document.documentElement.classList.add('locked');
      return false;
    },
    onClose(){document.documentElement.classList.remove('locked');prompt()}
  });
  const mascot=createMascot({
    reference:false,onAsk:()=>chat.open(),stage,hint,
    onStart(){return false},
    onEnd(){prompt()}
  });
  function update(n){
    frame=clip(n);mascot.sync(frame,view,loading);
    syncHero();
  }
  function syncHero(){
    chat.sync(frame,view,!loading&&!manual&&frame<=START);
  }
  function prompt(){
    syncHero();
    screen.setAttribute('aria-busy',String(loading));
    screen.classList.toggle('loading',loading);
  }
  function draw(n){
    update(n);
    if(!loading&&scene)scene.draw(frame);
  }
  function seek(n){chat.abort();mascot.stop();draw(n);prompt()}

  // Live renderer, only for frame export (?manual).
  async function load(url){
    if(!url.startsWith('data:'))return (await fetch(url)).arrayBuffer();
    const text=atob(url.slice(url.indexOf(',')+1)),bytes=new Uint8Array(text.length);
    for(let i=0;i<text.length;i++)bytes[i]=text.charCodeAt(i);
    return bytes.buffer;
  }
  async function getModel(){
    const launch=typeof AppLaunch!=='undefined';
    const images={},names=launch?['sky','light']:['sky','light','scan-0','scan-1','scan-2','scan-3','health','blend','track','lower'];
    const [motion,buffer]=await Promise.all([
      load(assets('motion.json')).then(b=>JSON.parse(new TextDecoder().decode(b))),
      load(assets('art/lines.gz')),
      document.fonts.load('43px Geist'),
      launch?AppLaunch.load(assets):null,
      ...names.map(async name=>{
        const im=new Image();im.src=assets('art/'+name+'.webp');await im.decode();images[name]=im;
      })
    ]);
    if(motion.timing.length!==frames)throw Error('Timeline length mismatch');
    let points=new Uint8Array(buffer);
    if(points[0]===31&&points[1]===139){
      const stream=new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'));
      points=new Uint8Array(await new Response(stream).arrayBuffer());
    }
    return {images,motion,points};
  }

  async function change(name){
    mascot.stop();
    const id=++requestId,mobile=name==='mobile';
    view=name;loading=true;scene=null;notice.textContent='';
    document.documentElement.classList.toggle('mobile',mobile);
    stage.width=mobile?Portrait.width:1920;
    stage.height=mobile?Portrait.height:1008;
    prompt();update(frame);
    if(!manual&&window.Sequence)scene=Sequence.scene(stage,name);
    else{
      model??=getModel();
      const {motion,images,points}=await model;
      if(id!==requestId)return;
      scene=Hero.make(stage,motion,{...images},points,mobile);
    }
    loading=false;draw(frame);prompt();
  }
  function select(name){
    ready=change(name).catch(error=>{
      if(view!==name)return;
      loading=false;prompt();
      notice.textContent='Could not load the animation. Reload the page to retry.';
      console.error(error);
    });
    return ready;
  }

  stage.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    if(chat.active){chat.dismiss();return}
    if(mascot.hit(e.clientX,e.clientY))mascot.trigger();
  });

  // Scroll drives the film.
  let target=0,shown=0,follow=0;
  function progress(){
    const max=document.documentElement.scrollHeight-innerHeight;
    return max>0?Math.min(1,Math.max(0,scrollY/max)):0;
  }
  function step(){
    follow=0;
    // A short ease absorbs coarse wheel steps; touch scrolling is already smooth.
    shown+=(target-shown)*.55;
    if(Math.abs(target-shown)<.0015)shown=target;
    const n=shown<=0?0:Math.min(last,Math.round(START+shown*(last-START)));
    if(n!==frame){if(mascot.active)mascot.stop();draw(n);prompt()}
    if(shown!==target)follow=requestAnimationFrame(step);
  }
  function onScroll(){
    if(chat.active||manual)return;
    target=progress();
    if(!follow)follow=requestAnimationFrame(step);
  }
  addEventListener('scroll',onScroll,{passive:true});
  addEventListener('resize',()=>{
    const want=pickView();
    if(!manual&&want!==view){chat.dismiss?.();select(want).then(onScroll)}
  });

  document.addEventListener('keydown',e=>{
    if(chat.active&&e.code==='Escape'){e.preventDefault();chat.dismiss()}
    else if(e.code==='Escape'&&mascot.active){mascot.stop();prompt()}
    // Arrow keys, Page Up/Down, Space, Home and End scroll the page natively.
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)mascot.stop()});

  select(initialView);
  if(!manual&&window.Sequence)Sequence.warm(initialView);
  // The chat's "watch" action closes the chat and scrolls through the whole transition.
  function play(){
    chat.dismiss();
    setTimeout(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'smooth'}),450);
  }
  window.transition={get ready(){return ready},seek,play,get frame(){return frame},get view(){return view},frames,FPS};
})();
