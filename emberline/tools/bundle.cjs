/* npm run build: one offline HTML file with every image, font and script inside.
 *   node tools/bundle.cjs [output.html] [--only=mobile|web]
 * --only keeps the frames of one layout (a smaller file) and always shows that layout.
 * The deployable site is the site/ folder itself; this file is only for previews. */
const fs=require('node:fs'),path=require('node:path');
const site=path.resolve(__dirname,'../site');
const read=name=>fs.readFileSync(path.join(site,name));
const args=process.argv.slice(2);
const only=(args.find(a=>a.startsWith('--only='))||'').slice(7)||null;
const output=path.resolve(args.find(a=>!a.startsWith('--'))||'build/Emberline.html');
// Only the frame exporter (?manual) draws the film live; previews never need its data.
const liveOnly=/^(lines\.gz|light|sky|app-home)(\.webp)?$/;
const types={json:'application/json',webp:'image/webp',gz:'application/gzip',woff2:'font/woff2',ttf:'font/ttf'};
const files={};
const embed=name=>{files[name]='data:'+types[name.split('.').pop()]+';base64,'+read(name).toString('base64')};
for (const name of fs.readdirSync(path.join(site,'art')))
  if(/\.(woff2|webp|ttf)$/.test(name)&&!liveOnly.test(name))embed('art/'+name);
for (const layout of ['web','mobile']){
  if(only&&layout!==only)continue;
  for (const name of fs.readdirSync(path.join(site,'seq',layout)))embed('seq/'+layout+'/'+name);
}
const html=String(read('index.html'))
 .replace('<head>','<head>\n<script>window.offline='+JSON.stringify(only?{view:only}:{})+'</script>')
 .replace(/<link rel="preload"[^>]*>/g,'')
 .replace('url(art/800.ttf)','url('+files['art/800.ttf']+')')
 .replace('url(art/geist.woff2)','url('+files['art/geist.woff2']+')')
 .replace('url(art/mobile.webp)','url('+files['art/mobile.webp']+')')
 .replace('url(art/cover.webp)','url('+files['art/cover.webp']+')')
 .replace(/<script src="([^"]+?\.js)(?:\?[^"]*)?"><\/script>/g,(_,file)=>{
   const assets=file==='pin.js'?'/* '+read('art/OFL.txt')+'\n'+read('art/Tajawal-LICENSE.txt')+' */\nwindow.files='+JSON.stringify(files)+';\n':'';
   return '<script>\n'+assets+read(file)+'\n</script>';
 });
if (/<script[^>]+src=/.test(html)) throw Error('External scripts remain in bundle');
fs.mkdirSync(path.dirname(output), {recursive:true});
fs.writeFileSync(output, html);
console.log('Offline copy saved to '+output+' ('+(html.length/1e6).toFixed(1)+' MB)');
