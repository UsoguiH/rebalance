// Local preview for the static site. Tests use an ephemeral port.
const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs');
const { once } = require('node:events');
const site = path.resolve(__dirname, '../site');
const types = {
  html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8', json: 'application/json', gz: 'application/gzip',
  svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp', mp4: 'video/mp4',
  woff2: 'font/woff2', ttf: 'font/ttf', txt: 'text/plain; charset=utf-8'
};
async function serve(req, res) {
  if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end();
  try {
    const uri = new URL(req.url, 'http://localhost');
    let name = decodeURIComponent(uri.pathname);
    if (name.endsWith('/')) name += 'index.html';
    const file = await fs.promises.realpath(path.resolve(site, '.' + name));
    if (!file.startsWith(site + path.sep)) return res.writeHead(404).end();
    const stat = await fs.promises.stat(file);
    if (stat.isDirectory()) {
      const dest = '/' + uri.pathname.replace(/^\/+/, '') + '/' + uri.search;
      return res.writeHead(302, { Location: dest }).end();
    }
    if (!stat.isFile()) return res.writeHead(404).end();
    res.writeHead(200, {
      'Content-Type': types[path.extname(file).slice(1)] || 'application/octet-stream',
      'Content-Length': stat.size, 'Cache-Control': 'no-cache'
    });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
  } catch {
    res.writeHead(404).end('File unavailable');
  }
}
async function start(port = 0, host = '127.0.0.1') {
  const server = http.createServer(serve);
  server.listen(port, host);
  await once(server, 'listening');
  return { server, url: 'http://127.0.0.1:' + server.address().port + '/' };
}
module.exports = { start };
if (require.main === module) {
  start(Number(process.env.PORT || 8080), process.env.HOST || '127.0.0.1')
    .then(({url}) => console.log('Mobile  ' + url + '?mobile&hero\nDesktop ' + url + '?web&hero'))
    .catch(err => { console.error(err.message); process.exitCode = 1; });
}
