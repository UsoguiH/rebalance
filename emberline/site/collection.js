'use strict';
const Collection=(()=>{
 const {services,plans}=Dialogue;
 const paths={
   left:'M14.5 5.5 8 12l6.5 6.5',right:'M9.5 5.5 16 12l-6.5 6.5',
   diagonal:'M5 19 19 5M6 5h13v13',
   grid:'M4 3h5v6H3V4q0-1 1-1Zm11 0h5q1 0 1 1v5h-6ZM3 15h6v6H4q-1 0-1-1Zm12 0h6v5q0 1-1 1h-5Z',
   layers:'m12 2 10 5-10 5L2 7Zm-10 10 10 5 10-5M2 17l10 5 10-5',
   tag:'M3.5 5a1.5 1.5 0 0 1 1.5-1.5h7l9.1 9.1a1.5 1.5 0 0 1 0 2.1l-6.4 6.4a1.5 1.5 0 0 1-2.1 0L3.5 12ZM9.2 8A1.2 1.2 0 1 1 6.8 8a1.2 1.2 0 0 1 2.4 0',
   bag:'M4 7h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V9q0-2 2-2ZM8 7V5q0-2 2-2h4q2 0 2 2v2M2 11a24 24 0 0 0 20 0M12 12v3',
   call:'M4.8 3h3l2.3 5-2 2a15 15 0 0 0 5.9 5.9l2-2 5 2.3v3c0 1.4-1.2 2.2-2.5 2.1A18 18 0 0 1 2.7 5.5C2.6 4.1 3.4 3 4.8 3Z',
   audit:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-2 6 5 5m-15-11 3 3 5-6',
   copy:'M8 10q0-2 2-2h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2ZM4.5 16H4q-1.5 0-1.5-2V5q0-2.5 2.5-2.5h9q2 0 2 2V5',
   yes:'M7 10 11 6l1-4c1-1 4 0 3.5 3.3L15 9h4.2q3.1 0 2.5 3L20 19q-.5 2-3 2H7Zm-5 0h5v11H2Z',
   no:'M17 14l-4 4-1 4c-1 1-4 0-3.5-3.3L9 15H4.8q-3.1 0-2.5-3L4 5q.5-2 3-2h10Zm5 0h-5V3h5Z',
   play:'M6 4.5Q6 2.5 8 3.7l12 7.2q2 1.1 0 2.2L8 20.3q-2 1.2-2-.8Z'
 };
 const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
 function rail(keys,box){
   box.innerHTML=keys.map((key,i)=>{
     const [label,,path]=Dialogue.topics[key];
     return '<button data-topic="'+key+'" style="--delay:'+i*40+'ms">'+icon(path)+label+'</button>';
   }).join('');
   box.scrollLeft=0;
 }
 function art(key){
   const uri='art/service-'+key+'.webp';
   return '<img draggable="false" alt="" src="'+(window.files?.[uri]||uri)+'">';
 }
 function cards(){
   const items=Object.entries(services).map(([key,[name,tint]],i)=>
     '<button class="service" data-service="'+key+'" style="--tint:'+tint+';--delay:'+i*58+'ms"><span class="sculpture">'+art(key)+'</span><span class="caption">'+name+icon('diagonal')+'</span></button>').join('');
   return '<div class="catalog"><div class="gallery" role="group" aria-label="Services">'+items+'</div><div class="card-detail" hidden></div></div>';
 }
 function actions(isGallery){
   const paging='<div class="progress" aria-hidden="true"></div><div class="paging"><button aria-label="Previous services" class="tool" data-move="-1">'+icon('left')+'</button><button aria-label="Next services" class="tool" data-move="1">'+icon('right')+'</button></div>';
   return '<div class="actions"><div class="tools">'+[['copy','Copy answer'],['yes','Helpful'],['no','Not helpful']].map(([name,label])=>'<button title="'+label+'" aria-label="'+label+'" class="tool" data-tool="'+name+'" '+(name==='copy'?'':'aria-pressed="false"')+'>'+icon(name)+'</button>').join('')+'</div>'+(isGallery?paging:'')+'</div>';
 }
 function info(i){
   return '<div class="amount">$'+plans[i][1]+'<small> / month</small></div><p>'+plans[i][2]+'</p>';
 }
 function prices(){
   return '<div class="price-box"><div class="plan-tabs" role="group" aria-label="Monthly plan">'+plans.map(([name],i)=>'<button data-plan="'+i+'" aria-pressed="'+(i===0)+'">'+name+'</button>').join('')+'</div><div class="plan-info" aria-live="polite">'+info(0)+'</div></div>';
 }
 function extra(key){
   if(key==='services')return cards();
   if(key==='retainer'||key==='pricing')return prices();
   if(key==='work')return '<button class="watch" data-tool="watch">'+icon('play')+'Play the launch</button>';
   return '';
 }
 function details(catalog,key,reduced){
   const detail=catalog.querySelector('.card-detail');
   if(!key){
     const original=catalog.querySelector('[data-service="'+detail.dataset.current+'"]');
     detail.hidden=true;catalog.classList.remove('focused');
     original?.focus({preventScroll:true});
     if(!reduced)catalog.firstElementChild.animate([{opacity:.25,transform:'scale(.97)'},{opacity:1,transform:'scale(1)'}],{duration:290});
     return;
   }
   const el=catalog.querySelector('[data-service="'+key+'"] img');
   const from=el.getBoundingClientRect(),[label,tint,body]=services[key];
   detail.dataset.current=key;
   detail.innerHTML=art(key)+'<div class="card-copy"><strong>'+label+'</strong>'+body+'<br><button class="back" data-tool="back">'+icon('left')+'All services</button></div>';
   detail.style.setProperty('--tint',tint);
   catalog.classList.add('focused');detail.hidden=false;
   const pic=detail.firstChild,to=pic.getBoundingClientRect();
   if(!reduced){
     const scale=Math.min(from.width,from.height)/to.width;
     const dx=from.x+from.width/2-to.x-to.width/2,dy=from.y+from.height/2-to.y-to.height/2;
     pic.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')'},{transform:'none'}],{duration:499,easing:'cubic-bezier(.17,.95,.24,1.09)'});
   }
   detail.querySelector('.back').focus({preventScroll:true});
 }
 return {rail,extra,actions,info,details};
})();
