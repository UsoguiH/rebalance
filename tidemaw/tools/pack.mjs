// Packs the binary assets (HDR sky, glTF geometry) into assets/pack.js as base64 so the
// game can be served from hosts that only serve web file types. Models become GLB
// (JSON + geometry) that still reference their .jpg textures next to them.
import fs from 'node:fs';
const MODELS = ['treasure_chest', 'namaqualand_boulder_02', 'lambis_shell'];
const pad = (b, fill) => { const n = (4 - (b.length % 4)) % 4; return n ? Buffer.concat([b, Buffer.alloc(n, fill)]) : b; };
function glb(name) {
  const dir = `assets/models/${name}/`;
  const j = JSON.parse(fs.readFileSync(dir + name + '.gltf', 'utf8'));
  if (j.buffers.length !== 1) throw new Error(name + ': expected one buffer');
  const bin = pad(fs.readFileSync(dir + j.buffers[0].uri), 0);
  delete j.buffers[0].uri; j.buffers[0].byteLength = bin.length;
  const js = pad(Buffer.from(JSON.stringify(j)), 0x20);
  const head = Buffer.alloc(12), jh = Buffer.alloc(8), bh = Buffer.alloc(8);
  head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + js.length + 8 + bin.length, 8);
  jh.writeUInt32LE(js.length, 0); jh.writeUInt32LE(0x4e4f534a, 4);
  bh.writeUInt32LE(bin.length, 0); bh.writeUInt32LE(0x004e4942, 4);
  return Buffer.concat([head, jh, js, bh, bin]).toString('base64');
}
const pack = { sky: fs.readFileSync('assets/sky_1k.hdr').toString('base64'), models: {} };
for (const m of MODELS) pack.models[m] = glb(m);
fs.writeFileSync('assets/pack.js', 'window.TIDEMAW_PACK=' + JSON.stringify(pack) + ';\n');
console.log('assets/pack.js', (fs.statSync('assets/pack.js').size / 1e6).toFixed(1) + ' MB');
