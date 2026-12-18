// Makes the pictures of the components the app ships with, ahead of time.
// Run:  node scripts/bake-posters.cjs   (needs Playwright with Chromium)
// It builds the app with no ready-made pictures, opens it on a fresh library, lets it make every
// picture, writes them to public/posters/ plus the list in src/lib/prebaked.ts, and builds again.
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const { execSync } = require("child_process");

const root = path.join(__dirname, "..");
const dist = path.join(root, "dist");
const out = path.join(root, "public", "posters");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".webp": "image/webp" };

const server = http.createServer((q, r) => {
  let p = path.join(dist, decodeURIComponent(q.url.split("?")[0]));
  if (p.endsWith("/")) p += "index.html";
  fs.readFile(p, (e, d) => {
    if (e) return r.writeHead(404), r.end();
    r.writeHead(200, { "content-type": types[path.extname(p)] || "application/octet-stream" });
    r.end(d);
  });
});

const listFile = path.join(root, "src", "lib", "prebaked.ts");
const writeList = (list) =>
  fs.writeFileSync(listFile, fs.readFileSync(listFile, "utf8").replace(/export const PREBAKED[^;]*;/s, `export const PREBAKED: Record<string, Crop> = ${JSON.stringify(list, null, 2)};`));
const build = () => execSync("npm run build", { cwd: root, stdio: "ignore" });

(async () => {
  writeList({}); // so every picture is made fresh, not read back from the last bake
  build();
  await new Promise((res) => server.listen(0, res));
  const url = `http://localhost:${server.address().port}/`;
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  // full-size pictures (not the small ones fast mode makes)
  await ctx.addInitScript(() => { try { if (window === window.top) localStorage.setItem("atlas.lite", "0"); } catch {} });
  const p = await ctx.newPage();
  await p.goto(url);
  const read = () => p.evaluate(() => new Promise((res) => {
    const out = {};
    const a = indexedDB.open("component-atlas");
    a.onsuccess = () => {
      const q = a.result.transaction("items").objectStore("items").getAll();
      q.onsuccess = () => {
        out.items = q.result.map((i) => ({ id: i.id, hash: i.hash, viewport: i.viewport, name: i.name }));
        const c = indexedDB.open("component-atlas-posters");
        c.onsuccess = () => {
          const st = c.result.transaction("posters").objectStore("posters");
          const ks = st.getAllKeys(), vs = st.getAll();
          vs.onsuccess = async () => {
            out.posters = [];
            for (let i = 0; i < vs.result.length; i++) {
              const buf = new Uint8Array(await vs.result[i].blob.arrayBuffer());
              let bin = ""; for (const x of buf) bin += String.fromCharCode(x);
              out.posters.push({ key: ks.result[i], crop: vs.result[i].crop, data: btoa(bin) });
            }
            res(out);
          };
        };
      };
    };
  }));
  // every component's picture: the ones on screen first, the rest while the app sits idle
  let d;
  for (let n = 0; n < 60; n++) {
    await p.waitForTimeout(1000);
    d = await read();
    if (d.items.length && d.items.every((it) => d.posters.some((x) => x.key.startsWith(`${it.id}:${it.hash}:`)))) break;
  }
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  const list = {};
  for (const x of d.posters) {
    const [id, hash, viewport, bg] = x.key.split(":");
    if (!d.items.some((it) => it.id === id && it.hash === hash)) continue;
    fs.writeFileSync(path.join(out, `${hash}-${viewport}-${bg}.webp`), Buffer.from(x.data, "base64"));
    list[`${hash}:${viewport}:${bg}`] = x.crop;
    console.log("baked", d.items.find((it) => it.id === id).name, viewport, bg);
  }
  writeList(list);
  await b.close();
  server.close();
  build();
})();
