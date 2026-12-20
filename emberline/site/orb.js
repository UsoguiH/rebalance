/* Glass mascot. All dimensions use a 100-unit diameter. */
'use strict';
const Orb=(()=>{
  const tau=Math.PI*2;
  function stops(g,values){
    for(const [offset,color] of values)g.addColorStop(offset,color);
    return g;
  }
  function oval(c,x,y,w,h,color){
    c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=color;c.fill();
  }
  function glow(c,x,y,w,h,rgb,opacity=1){
    c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha*=opacity;
    const gradient=stops(c.createRadialGradient(0,0,0,0,0,1),[[0,rgb+'ff'],[.5,rgb+'93'],[1,rgb+'00']]);
    c.fillStyle=gradient;c.fillRect(-1,-1,2,2);c.restore();
  }
  function makeGlass(){
    const layer=document.createElement('canvas');
    layer.width=layer.height=640;
    const c=layer.getContext('2d');
    c.translate(320,320);c.scale(6,6);
    const sunset=stops(c.createLinearGradient(-6,-50,5,50),[
      [0,'#f598cd'],[.105,'#ffb4e0'],[.246,'#ffe4c9'],[.39,'#ffeb88'],
      [.52,'#ffc043'],[.705,'#ff8729'],[.87,'#fa661c'],[1,'#eb5617']]);
    oval(c,0,0,49.6,49.6,sunset);
    c.save();c.beginPath();c.arc(0,0,49.7,0,tau);c.clip();
    glow(c,21,-22,30,29,'#fffdf7',.9);
    glow(c,-14,-19,38,27,'#fff3ce',.44);
    glow(c,37,0,19,24,'#fff8c3',.44);
    glow(c,-18,34,50,22,'#ff6820',.48);
    const rim=stops(c.createRadialGradient(1,-1,28,0,0,50),[
      [0,'#ffbc6c00'],[.6,'#d2520802'],[.85,'#b736102b'],[.94,'#8d19004b'],[1,'#ff98555c']]);
    oval(c,0,0,50,50,rim);
    const glint=stops(c.createLinearGradient(0,-48,0,48),[
      [0,'#ffd1f480'],[.26,'#ffffffb0'],[.5,'#fffcc857'],[.87,'#912500ae'],[1,'#a43900ce']]);
    c.beginPath();c.arc(0,0,48.1,0,tau);c.strokeStyle=glint;c.lineWidth=1.15;c.stroke();
    c.lineCap='round';c.strokeStyle='#fff3fc84';c.lineWidth=1.25;
    c.beginPath();c.arc(-1,1,44.1,3.82,4.39);c.stroke();
    c.strokeStyle='#ffffff59';c.lineWidth=.74;
    c.beginPath();c.arc(0,0,45.8,5.33,5.96);c.stroke();
    glow(c,23,-25,11,9,'#ffffff',.45);
    c.restore();
    c.beginPath();c.arc(0,0,49.32,0,tau);
    c.strokeStyle=stops(c.createLinearGradient(0,-50,0,50),[
      [0,'#ffd3f4'],[.44,'#fffbd3'],[.65,'#ffd27e'],[1,'#ffb784']]);
    c.lineWidth=1.25;c.stroke();
    return layer;
  }
  let layer;
  function body(c){
    layer??=makeGlass();
    glow(c,0,12,69,54,'#ff5718',.37);
    c.drawImage(layer,-320/6,-320/6,640/6,640/6);
  }
  function eyes(c,blink=0,look=0){
    c.save();c.translate(look-4,1);c.rotate(-.066);
    for(const [x,y,w,height] of [[-12,1,14.5,19.8],[11,-.4,16.1,25.5]]){
      const h=height*(1-blink)+blink*3.5;
      glow(c,x,y,w*.93,h*.83,'#ffffe2',.69);
      c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,Math.min(4.2,h/2));
      c.fillStyle='#fffefa';c.fill();
    }
    c.restore();
  }
  function mark(c,x,y,size){
    c.save();c.translate(x,y);c.scale(size/100,size/100);
    body(c);eyes(c);c.restore();
  }
  return {body,eyes,mark,glow,oval};
})();
