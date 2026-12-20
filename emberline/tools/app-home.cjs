/* Render tools/app-home.html to site/art/app-home.png, the screen inside the phone. */
const {chromium}=require('playwright'),path=require('node:path');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:3});
  await page.goto('file://'+path.resolve(__dirname,'app-home.html'));
  await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:path.resolve(__dirname,'../site/art/app-home.png')});
  await browser.close();
  console.log('Saved site/art/app-home.png');
})();
