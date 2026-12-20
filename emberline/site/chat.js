'use strict';
function createChat({screen,stage,trigger,onOpen,onClose}){
  const el=id=>document.getElementById(id);
  const root=el('chat'),dock=el('dock'),sheet=el('sheet'),thread=el('thread'),aura=el('aura');
  const form=el('composer'),send=el('send'),field=el('message'),label=el('send-label');
  const cap=el('cap'),clear=el('clear-chat'),close=el('close-chat'),chips=el('chips');
  const turns=el('turns'),orb=el('passenger'),ai=el('ai');
  const avatar=el('avatar'),face=el('face'),paintFace=avatar.getContext('2d');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),idle=createHorizon(true,reduced);
  const clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t;
  const ramp=(x,a,b)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
  const px=n=>n.toFixed(3)+'px';
  const touch=matchMedia('(pointer:coarse)').matches;
  Orb.mark(orb.getContext('2d'),90,90,128.57);
  let mode,frame=0,active=false,resume=false,opening=false,geometry,tried=false;
  // Closing retraces the opening flight at the same pace, so the pill glides
  // back to its place exactly the way it came down.
  const openMs=975, closeMs=975;
  let returning=false;
  let raf=0,then=0,p=0,extent=0,target=0,velocity=0,follow=true,lastPose=-1;
  let pending=false,work=[],epoch=0,keyboardFocus=false,demonstrate=false;
  let drag=null,dragY=0,faceRaf=0,act=0,kind=1,look=0;
  const placeholder=field.placeholder;
  const startTopics=Dialogue.home;
  let topics=startTopics;
  // Advisory tap feedback. All actions work without the Vibration API.
  function haptic(ms=7){
    if(!touch||reduced.matches||!navigator.userActivation?.hasBeenActive)return;
    try{navigator.vibrate?.(ms)}catch{}
  }
  function notice(label){
    const toast=el('flash');toast.textContent=label;
    toast.getAnimations().forEach(a=>a.cancel());
    toast.animate([{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.84},{opacity:0}],{duration:1580});
  }
  function drawFace(now){
    faceRaf=0;
    if(!active||document.hidden)return;
    const t=Math.max(now-act,0);
    if(act&&t>2020){act=0;face.classList.remove('playing')}
    const bounce=act&&!reduced.matches?ramp(t,0,330)*(1-ramp(t,1580,2020)):0;
    const k=360/346*(1+.31*bounce);
    const blink=reduced.matches?0:Math.max(0,1-Math.abs(((now+180)%3720)-3250)/75);
    const dy=reduced.matches?0:2.2*Math.sin(now*.0028);
    paintFace.setTransform(1,0,0,1,0,0);paintFace.clearRect(0,0,360,360);
    paintFace.setTransform(k,0,0,k,180,180+dy+18*bounce);
    if(act)Reactions.perform(paintFace,reduced.matches?950:t,kind);
    else{
      Orb.body(paintFace);
      Orb.eyes(paintFace,blink,reduced.matches?0:look+1.8*Math.sin(now*.0016));
    }
    if(act)faceRaf=requestAnimationFrame(drawFace);
  }
  setInterval(()=>{if(!faceRaf&&active)drawFace(performance.now())},52);
  root.addEventListener('pointermove',e=>{
    if(!touch&&geometry)look=clamp((e.clientX-geometry.left)/geometry.width)*6-2;
  });
  face.addEventListener('click',()=>{
    cancelAnimationFrame(faceRaf);kind=1-kind;act=performance.now();
    face.classList.add('playing');drawFace(act);
  });
  function currentHeight(){
    return Math.min(geometry.limit,turns.offsetHeight);
  }
  function measure(){
    if(root.hidden)return;
    const mobile=mode==='mobile',r=screen.getBoundingClientRect(),vv=window.visualViewport;
    // The design stage can be larger than the screen (it covers it); measure the art on it.
    const s=stage?.getBoundingClientRect()||r;
    const sx=mobile?s.height/1008:r.width/1913.85,sy=mobile?sx:r.height/1002.3;
    const maxRight=(vv?.width||innerWidth)+(vv?.offsetLeft||0);
    const vBottom=vv?vv.height+vv.offsetTop:innerHeight;
    const edge=innerWidth<380?8:12;
    const tiny=r.height<490,landscape=innerHeight<525&&innerWidth>innerHeight;
    const useViewport=tiny||r.width<300;
    // The preview's layout switch is gone on the site: the chat may use the full height.
    const viewBounds=document.querySelector('.switcher')?.getBoundingClientRect()||{right:0,bottom:(vv?.offsetTop||0)};
    const minLeft=landscape?viewBounds.right+10:edge;
    const available=useViewport?maxRight-(vv?.offsetLeft||0)-minLeft+edge:r.width;
    const width=Math.min(available-2*edge,mobile&&!landscape?449:562);
    const left=Math.max(minLeft,Math.min(maxRight-edge-width,r.left+r.width*.5-width/2));
    const bottom=Math.min(useViewport?vBottom:r.bottom,vBottom)-edge;
    const originX=(mobile?s:r).left+(mobile?s:r).width/2+(mobile?82:93.385)*sx-left;
    const originY=(mobile?s:r).top+(mobile?455.5:445.83)*sy-bottom;
    const startWidth=(mobile?154:171)*sx,startHeight=(mobile?49:48)*sy;
    const head=3,notch=landscape?29:width>=480?32:31;
    const foot=landscape?104:width>=480?142:119;
    const controlsTop=landscape?10:viewBounds.bottom+10;
    const roomTop=Math.max((vv?.offsetTop||0)+10,useViewport?controlsTop:r.top+8);
    const limit=Math.max(55,Math.min(539,bottom-head-foot-roomTop-notch));
    const cols=width>=480?3:2;
    const tile=Math.max(137,Math.min(178,(width-40)/cols*1.025,limit-209));
    geometry={width,left,bottom,originX,originY,startHeight,startWidth,head,foot,limit,cols,landscape,roomTop,notch};
    root.classList.toggle('roomy',cols===3);
    root.classList.toggle('narrow',width<346);
    root.classList.toggle('short',landscape);
    dock.style.cssText='width:'+px(width)+';left:'+px(left)+';bottom:'+px(innerHeight-bottom)+';--head:'+px(head)+';--foot:'+px(foot)+';--notch:'+px(notch)+';--tile:'+px(tile);
    lastPose=-1;
    if(!active)extent=0;
    target=opening?currentHeight():0;
    if(keyboardFocus&&active)extent=target;
    if(active){
      turns.querySelectorAll('.gallery').forEach(g=>pageState(g));
      wake();
    }
    paint();
  }
  // Separate damped springs for the vertical motion, width and panel.
  function spring(t,start,end,damping,frequency){
    if(t<=start)return 0;
    if(t>=end)return 1;
    const u=(t-start)/(end-start);
    const y=1-Math.exp(-damping*u)*(Math.cos(frequency*u)+damping/frequency*Math.sin(frequency*u));
    return mix(y,1,ramp(u,.74,1));
  }
  // The launch pill follows one arc. Progress across the screen depends on
  // the distance already travelled, so it cannot turn a corner mid-flight.
  function arrival(t){
    function ease(start,end){
      const u=clamp((t-start)/(end-start));
      return u*u*u*(10+u*(6*u-15));
    }
    const release=spring(t,.06,.88,7.05,4.52);
    const glide=release*release*(1.42-.42*release);
    const drop=.61*glide+.39*ease(.062,.625);
    const center=drop*(.57+.43*drop);
    const unfurl=.68*spring(t,.267,.967,6.45,4.15)+.32*ease(.238,.74);
    const press=Math.sin(Math.PI*ease(0,.165));
    return {
      press, drop, center, unfurl, size:1-.056*press,
      morph:ease(.215,.535), lead:1-ease(.188,.374), shine:ease(.24,.84),
      lift:spring(t,.33,.986,6.35,4.17), sheetAlpha:ramp(t,.33,.603),
      tab:spring(t,.607,1,5.88,3.9), content:ramp(t,.54,.825)
    };
  }
  function paint(){
    if(root.hidden||!geometry)return;
    const {width,originX,originY,startHeight:H,startWidth:W,head,foot,landscape}=geometry;
    const t=p, flight=arrival(t);
    if(t!==lastPose){
      lastPose=t;
      const press=flight?flight.press:Math.sin(Math.PI*ramp(t,0,.21));
      const travel=flight?0:spring(t,.076,.83,6.6,4.25);
      const drop=flight?flight.drop:travel*travel*(1.38-.38*travel);
      const center=flight?flight.center:spring(t,.18,.92,6.1,3.8);
      const unfurl=flight?flight.unfurl:spring(t,.238,.91,6.1,4.1);
      const morph=flight?flight.morph:ramp(t,.11,.42);
      const size=flight?flight.size:1-.082*press;
      const compact=width<480||landscape,endH=landscape?50:compact?54:68,gap=compact?7:9;
      const landing=-foot+(landscape?4:7)+endH/2;
      const w=mix(W,width-gap*2,unfurl)*size,h=mix(H,endH,morph)*size;
      const x=mix(originX,width/2,center)+(flight?0:Math.sin(clamp(travel)*Math.PI)*6);
      const y=mix(originY,landing,drop)-press*H*(flight ? .062:.13);
      const rim=mix(H*.085,compact?2.4:3.35,morph)*size;
      const bw=mix((flight?W*size:w)-2*rim,compact?62:90,morph),bh=mix(h-2*rim,compact?37:44,morph);
      const pad=(compact?5.8:8.5)*morph, font=mix(H*.377,compact?14:17,morph)*size;
      const lead=flight?flight.lead:1-ramp(t,.10,.275),shine=flight?flight.shine:ramp(t,.18,.77);
      form.style.cssText='transform:translate3d('+px(x-w/2)+','+px(y+h/2+dragY)+',0);width:'+px(w)+';height:'+px(h)+';--rim:'+px(rim)+';--edge:'+(1-morph)+';--glint:'+Math.sin(shine*Math.PI)+';--shine:'+(100-100*shine)+'%;box-shadow:0 '+px(mix(H*.14,compact?5:8,shine))+' '+px(mix(H*.37,compact?14:20,shine))+' rgba(23,69,255,'+mix(.36,.22,morph)+'),0 2px 4px #18121f18';
      send.style.cssText='--bw:'+px(bw)+';--bh:'+px(bh)+';right:'+px(pad)+';font-size:'+px(font);
      ai.style.opacity=lead;
      label.style.transform='translateX('+px(mix(font*.45,.13*W*size,lead))+')';
      const side=.941*H*size;
      orb.style.cssText='width:'+px(side)+';height:'+px(side)+';left:'+px(bw*.303-side/2)+';opacity:'+lead+';transform:scale('+(lead*.55+.45)+')';
      field.style.width=px(width-2*gap-2*rim);
      field.style.clipPath='inset(0 '+px(Math.max(0,width-2*gap-w+bw+pad+2))+' 0 0)';
      field.style.opacity=flight?ramp(t,.425,.666):ramp(t,.28,.53);
      chips.style.opacity=flight?ramp(t,.51,.758):ramp(t,.40,.62);
      chips.style.transform='translateY('+px(14*(1-(flight?ramp(t,.495,.77):ramp(t,.38,.70))))+')';
      const tabLift=flight?flight.tab:spring(t,.56,1,5.9,3.6);
      cap.style.transform='translate(-50%,-100%) scaleY('+tabLift+')';
      cap.lastElementChild.style.opacity=flight?ramp(t,.69,.89):ramp(t,.62,.86);
      thread.style.opacity=flight?flight.content:ramp(t,.47,.79);
    }
    const lift=flight?flight.lift:spring(t,.204,.99,5.48,4.13);
    const total=head+foot+extent;
    sheet.style.height=px(total);
    sheet.style.transform='translate3d(0,'+px((1-lift)*(total+14)+dragY)+',0)';
    const rise=lift*(total+14)-14-dragY;
    aura.style.transform='translate3d(0,'+px(-rise-geometry.notch+2)+',0)';
    aura.style.opacity=ramp(t,.43,.87)*ramp(extent,93,265)*ramp(geometry.bottom-rise-geometry.roomTop-geometry.notch,14,122);
    sheet.style.opacity=flight?flight.sheetAlpha:ramp(t,.21,.50);
    const large=extent>134;
    screen.classList.toggle('reading',t>(flight ? .205:.26)&&!large);
    screen.classList.toggle('browsing',t>(flight ? .205:.26)&&large);
    if(follow&&turns.childElementCount)thread.scrollTop=thread.scrollHeight;
  }
  function wake(){
    if(!raf){then=performance.now();raf=requestAnimationFrame(step)}
  }
  function step(now){
    raf=0;
    const dt=Math.max(0,Math.min(66,now-then));then=now;
    p=clamp(p+(opening?1/openMs:-1/closeMs)*dt);
    if(reduced.matches){p=+opening;extent=target;velocity=dragY=0}
    else{
      const omega=opening?17.4:26;
      for(let remain=dt;remain>0;remain-=5){
        const h=Math.min(5,remain)*.001;
        velocity+=((target-extent)*omega*omega-1.84*omega*velocity)*h;
        extent=Math.max(0,extent+velocity*h);
      }
      if(!drag&&dragY&&(opening||p<.97)){
        dragY*=Math.exp(-dt/(opening?92:65));
        if(dragY<.15)dragY=0;
        lastPose=-1;
      }
    }
    if(Math.abs(target-extent)<.25&&Math.abs(velocity)<4){extent=target;velocity=0}
    paint();
    if(opening&&p>.69&&form.inert){
      form.inert=sheet.inert=false;
      if(!touch&&!demonstrate)field.focus({preventScroll:true});
    }
    if(!opening&&p<=0){finish();return}
    if(p!==+opening||extent!==target||velocity!==0||(!drag&&dragY))raf=requestAnimationFrame(step);
    else root.dataset.phase=opening?'open':'idle';
  }
  function sync(n,view,visible){
    const changed=mode!==view;
    frame=n;mode=view;
    if(!visible&&!active){idle.hide();root.hidden=true;return}
    idle.show(view,frame);
    if(changed||root.hidden||!geometry){root.hidden=false;measure()}
  }
  function updateAuthor(){
    const current=turns.lastElementChild;
    const hasMessages=!!current?.classList.contains('turn');
    cap.classList.toggle('populated',hasMessages);
    clear.inert=!hasMessages;
    current?.querySelector('.author')?.prepend(face);
  }
  function welcome(){
    turns.innerHTML='<div class="welcome"><div class="author"><span>Emberline</span></div>What would you like to explore?</div>';
    updateAuthor();topics=startTopics;
  }
  function open(topic){
    if(active)return;
    tried=true;returning=false;resume=onOpen();active=opening=true;keyboardFocus=false;
    demonstrate=topic==='services';
    if(!demonstrate)haptic(10);
    root.hidden=false;idle.show(mode,frame);
    root.classList.add('live');root.dataset.phase='opening';
    trigger.setAttribute('aria-expanded','true');
    if(!turns.childElementCount&&!demonstrate)welcome();
    else updateAuthor();
    Collection.rail(topics,chips);
    turns.style.opacity=1;follow=true;
    measure();drawFace(performance.now());wake();
    if(demonstrate)schedule(openMs+40,()=>{
      if(!demonstrate||field.value||pending)return;
      demonstrate=false;ask(Dialogue.topics.services[1],'services');
    });
  }
  function schedule(delay,fn){
    const token=epoch;
    work.push(setTimeout(()=>{if(active&&opening&&token===epoch)fn()},reduced.matches?Math.min(delay,50):delay));
  }
  function cancel(){
    epoch++;work.forEach(clearTimeout);work=[];
    pending=false;send.disabled=false;demonstrate=false;
  }
  function reset(){
    cancel();welcome();Collection.rail(topics,chips);
    field.value='';field.placeholder=placeholder;
    follow=true;fit();
  }
  function dismiss(){
    if(!opening)return;
    // A dismissal during flight retraces exactly the pose on screen.
    returning=p>=1;opening=false;root.dataset.phase='closing';
    if(pending){turns.lastElementChild?.remove();updateAuthor()}
    cancel();field.blur();sheet.inert=form.inert=true;
    turns.style.opacity=0;target=0;follow=false;
    if(extent>0)velocity=Math.min(velocity,0);
    wake();
  }
  function finish(){
    const wasPlaying=resume;
    abort();sync(frame,mode,true);paint();
    if(!touch)trigger.focus({preventScroll:true});
    onClose(wasPlaying);
  }
  function abort(){
    if(!active)return;
    cancelAnimationFrame(raf);raf=0;cancel();cancelAnimationFrame(faceRaf);faceRaf=act=0;
    face.classList.remove('playing');
    active=opening=false;target=p=extent=velocity=dragY=0;drag=null;
    field.blur();sheet.inert=form.inert=true;
    root.dataset.phase='idle';root.classList.remove('live');
    trigger.setAttribute('aria-expanded','false');
    keyboardFocus=false;follow=true;measure();
    return resume;
  }
  function resize(){if(!root.hidden)measure()}
  thread.addEventListener('scroll',()=>thread.classList.toggle('history',thread.scrollTop>7),{passive:true});
  function fit(){target=currentHeight();follow=true;wake()}
  function ask(q,key){
    if(!q||pending||!opening)return;
    if(turns.querySelector('.welcome'))turns.replaceChildren();
    demonstrate=false;field.value='';field.blur();pending=true;send.disabled=true;
    const turn=document.createElement('div');turn.className='turn';
    turn.innerHTML='<div class="question" dir="auto"></div><div class="author"><span>Emberline</span></div><div class="answer"><div class="typing"><i></i><i></i><i></i></div></div>';
    turn.firstElementChild.textContent=q;
    turns.appendChild(turn);updateAuthor();fit();
    const [text,rail]=Dialogue.response(key);
    schedule(270,()=>{
      const answer=turn.querySelector('.answer');
      answer.innerHTML=text.split(' ').map((word,i)=>'<span style="--at:'+i*10+'ms">'+word+'</span>').join(' ');
      fit();
    });
    schedule(423,()=>{
      turn.insertAdjacentHTML('beforeend',Collection.extra(key)+Collection.actions(key==='services'));
      const gallery=turn.querySelector('.gallery');
      if(gallery){
        pageState(gallery);
        gallery.addEventListener('scroll',()=>pageState(gallery),{passive:true});
        let swipeStart;
        gallery.addEventListener("click",()=>{swipeStart=null});
        gallery.addEventListener('touchstart',()=>{swipeStart=pageState(gallery).selected},{passive:true});
        gallery.addEventListener('scrollend',()=>{
          if(swipeStart!=null&&swipeStart!==pageState(gallery).selected)haptic(5);
          swipeStart=null;
        });
      }
      field.placeholder=placeholder;
      topics=rail;Collection.rail(rail,chips);pending=false;send.disabled=false;fit();
    });
  }
  function pageState(gallery){
    const groups=6/geometry.cols,turn=gallery.closest('.turn');
    const fraction=gallery.scrollLeft/Math.max(1,gallery.scrollWidth-gallery.clientWidth);
    const selected=Math.round(clamp(fraction)*(groups-1));
    turn.querySelector('[data-move="-1"]').disabled=selected===0;
    turn.querySelector('[data-move="1"]').disabled=selected===groups-1;
    const progress=turn.querySelector('.progress');
    if(progress.children.length!==groups)progress.innerHTML='<i></i>'.repeat(groups);
    Array.from(progress.children).forEach((e,i)=>e.classList.toggle('current',i===selected));
    return {selected,groups};
  }
  function moveGallery(gallery,inc){
    const {selected,groups}=pageState(gallery);
    const x=(selected+inc)*(gallery.scrollWidth-gallery.clientWidth)/(groups-1);
    gallery.scrollTo({left:x,behavior:reduced.matches?'instant':'smooth'});
  }
  function detail(turn,key){
    Collection.details(turn.querySelector('.catalog'),key,reduced.matches);
    for(const part of turn.querySelectorAll('.paging,.progress'))part.hidden=!!key;
  }
  function actOn(tool,button,turn){
    if(tool==='back'){detail(turn,null);return}
    if(tool==='watch'){abort();window.transition.play(0);return}
    if(tool==='copy'){
      const text=turn.querySelector('.answer').innerText;
      const selected=turn.querySelector('.card-detail:not([hidden]) .card-copy')||turn.querySelector('.plan-info');
      const payload=text+(selected?'\n'+selected.innerText.replace('All services',''):'');
      function fallback(){
        const range=document.createRange();range.selectNodeContents(turn.querySelector('.answer'));
        const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);
        notice('Text selected. Use Copy.');
      }
      if(navigator.clipboard?.writeText)navigator.clipboard.writeText(payload).then(()=>notice('Answer copied'),fallback);
      else fallback();
      return;
    }
    if(tool==='yes'||tool==='no'){
      const toggle=button.getAttribute('aria-pressed')!=='true';
      for(const b of button.parentElement.querySelectorAll('[aria-pressed]'))b.setAttribute('aria-pressed',String(b===button&&toggle));
      if(toggle&&tool==='yes')notice('Glad that helped!');
      if(toggle&&tool==='no'){
        Collection.rail(startTopics,chips);
        field.placeholder='What did I miss?';field.focus({preventScroll:true});
      }
    }
  }
  form.addEventListener('submit',e=>{
    e.preventDefault();const q=field.value.trim();
    if(q)ask(q,Dialogue.match(q));else field.focus();
  });
  root.addEventListener('click',event=>{
    const b=event.target.closest('button');if(!b||!opening)return;
    demonstrate=false;haptic(b===close?10:7);
    if(b===close){dismiss();return}
    if(b===clear){reset();return}
    const {topic,plan,move,tool,service}=b.dataset,turn=b.closest('.turn');
    if(topic){ask(Dialogue.topics[topic][1],topic);return}
    if(move){moveGallery(turn.querySelector('.gallery'),+move);return}
    if(service){detail(turn,service);return}
    if(tool){actOn(tool,b,turn);return}
    if(plan!=null){
      const tabs=b.parentElement;
      tabs.style.setProperty('--offset',100*Number(plan)+'%');
      for(const option of tabs.children)option.setAttribute('aria-pressed',String(option===b));
      const info=tabs.nextElementSibling;
      info.innerHTML=Collection.info(+plan);
      if(!reduced.matches)info.animate([{opacity:.35,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:290,easing:'ease-out'});
      target=currentHeight();wake();
    }
  });
  field.addEventListener('focus',()=>{keyboardFocus=true;demonstrate=false;resize()});
  field.addEventListener('blur',()=>{keyboardFocus=false;resize()});
  for(const e of ['wheel','touchstart','pointerdown'])thread.addEventListener(e,()=>{follow=false},{passive:true});
  cap.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||p<.99)return;
    drag={y:e.clientY,at:performance.now(),moved:false};
  });
  window.addEventListener('pointermove',e=>{
    if(!drag)return;
    if(!drag.moved){
      if(e.clientY-drag.y<6)return;
      drag.moved=true;cap.setPointerCapture(e.pointerId);
    }
    dragY=Math.max(0,e.clientY-drag.y)*.76;lastPose=-1;paint();
  });
  function release(e){
    if(!drag)return;
    const exit=e.type==='pointerup'&&(dragY>83||dragY>25&&dragY/(performance.now()-drag.at)>.43);
    drag=null;
    if(exit){haptic(10);dismiss()}else wake();
  }
  window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
  new ResizeObserver(resize).observe(screen);
  window.visualViewport?.addEventListener('resize',resize);
  window.visualViewport?.addEventListener('scroll',resize);
  document.fonts.ready.then(resize);
  trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-controls','chat');
  return {sync,open,dismiss,abort,get active(){return active},get tried(){return tried}};
}

