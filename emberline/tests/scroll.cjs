/* npm test: the hero, Ask AI and the scroll-driven transition on a phone and a desktop. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const {server,url}=await require('../tools/serve.cjs').start();
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined});
try{
  for(const [view,viewport,touch] of [['mobile',{width:393,height:852},true],['web',{width:1440,height:900},false]]){
    const context=await browser.newContext({viewport,isMobile:touch,hasTouch:touch});
    const page=await context.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
    await page.goto(url);
    await page.evaluate(()=>transition.ready);
    assert.equal(await page.evaluate(()=>transition.view),view);
    assert.equal(await page.evaluate(()=>transition.frame),0);
    // Ask AI opens the chat over the hero and holds the page still.
    await page.click('#ask-orb');
    await page.waitForFunction(()=>document.querySelector('#chat').dataset.phase==='open');
    await page.mouse.wheel(0,600);await page.waitForTimeout(300);
    assert.equal(await page.evaluate(()=>scrollY),0);
    await page.click('#close-chat');
    await page.waitForFunction(()=>document.querySelector('#chat').hidden||document.querySelector('#chat').dataset.phase==='idle');
    // Scrolling moves the film with the page, both ways, frame by frame.
    const cdp=await context.newCDPSession(page);
    const scroll=async dy=>{
      if(!touch){await page.mouse.wheel(0,dy);return}
      const y0=dy>0?viewport.height-100:100;
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:200,y:y0}]});
      for(let i=1;i<=10;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:200,y:y0-dy*i/10}]});await page.waitForTimeout(16)}
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    };
    let previous=0;
    for(let k=0;k<4;k++){
      await scroll(500);await page.waitForTimeout(700);
      const frame=await page.evaluate(()=>transition.frame);
      assert.ok(frame>previous,'frame advances with scroll: '+previous+' -> '+frame);
      previous=frame;
    }
    await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));await page.waitForTimeout(700);
    assert.equal(await page.evaluate(()=>transition.frame),359);
    await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(700);
    assert.equal(await page.evaluate(()=>transition.frame),0);
    assert.deepEqual(errors,[]);
    console.log('Passed',view);
    await context.close();
  }
}finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
