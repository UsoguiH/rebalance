/* Render tools/screens.html to site/art/screen-*.png, the app screens inside the phone. */
const {chromium}=require('playwright'),path=require('node:path');
const layers={a:839,'a-wire':839,b:1000,'b-route':1000,'b-dim':1000,'b-text':1000};
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
  for(const [layer,height] of Object.entries(layers)){
    const page=await browser.newPage({viewport:{width:387,height},deviceScaleFactor:2});
    await page.goto('file://'+path.resolve(__dirname,'screens.html')+'?layer='+layer);
    await page.evaluate(()=>document.fonts.ready);
    await page.screenshot({path:path.resolve(__dirname,'../site/art/screen-'+layer+'.png'),omitBackground:true});
    await page.close();
    console.log('Saved site/art/screen-'+layer+'.png');
  }
  await browser.close();
})();
