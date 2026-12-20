/* Run npm start, then npm run export:web or npm run export:mobile. */
const {chromium}=require('playwright'),fs=require('node:fs');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const mobile=process.argv.includes('--mobile') || Boolean(process.env.MOBILE);
const target=process.argv[3]||'build/transition.mp4';
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:['--force-color-profile=srgb']});
  try{
    const page=await browser.newPage({viewport:{width:1920,height:1008}});
    page.on('pageerror',e=>console.error(e));
    await page.goto((process.argv[2]||'http://127.0.0.1:8080/')+(mobile?'?mobile&manual':'?desktop&manual'));
    await page.evaluate(()=>window.transition.ready);
    const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate','60','-vcodec','png','-i','-','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-crf',mobile?'15':'12','-preset','fast','-threads','3','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-movflags','+faststart','-an',target],{stdio:['pipe','inherit','inherit']});
    const result=once(ff,'close');
    let raw,prev=-1;
    const total=await page.evaluate(()=>window.transition.frames);
    const timing=await page.evaluate(n=>fetch('motion.json').then(r=>r.json()).then(m=>m.timing.slice(0,n)),total);
    if(process.env.DUMPDIR)fs.mkdirSync(process.env.DUMPDIR,{recursive:true});
    for(let n=0;n<timing.length;n++){
      if(n<126 || prev!==timing[n] || n>=138){
        const data=await page.evaluate(i=>{
          window.transition.seek(i);
          return document.querySelector('#stage').toDataURL('image/png').split(',')[1];
        },n);
        raw=Buffer.from(data,'base64');
        prev=timing[n];
        if(process.env.DUMPDIR)fs.writeFileSync(process.env.DUMPDIR+'/'+n+'.png',raw);
      }
      if(!ff.stdin.write(raw))await once(ff.stdin,'drain');
      if(n%40===0)console.log('frame',n);
    }
    ff.stdin.end();const [code]=await result;
    if(code!==0)throw Error('Encoding failed '+code);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
