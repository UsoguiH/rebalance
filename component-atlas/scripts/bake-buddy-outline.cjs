// Measures Buddy's outline once (as his rig does on start) and saves it: node scripts/bake-buddy-outline.cjs src/extras/buddy-outline.json
// Run it again whenever buddy-logo/rig/geometry.js changes; his rig ignores a saved outline that no longer fits.
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.setContent('<!doctype html><body></body>');
  await p.addScriptTag({ content: fs.readFileSync(require('path').join(__dirname, '../../buddy-logo/rig/geometry.js'), 'utf8') });
  const out = await p.evaluate(() => {
    const G = window.BUDDY_GEO, NS = 'http://www.w3.org/2000/svg', N = 540, lerp = (a, b, t) => a + (b - a) * t;
    const svg = document.createElementNS(NS, 'svg'); const path = document.createElementNS(NS, 'path'); path.setAttribute('d', G.body); svg.appendChild(path); document.body.appendChild(svg);
    const L = path.getTotalLength(); const M = 4096, raw = [];
    for (let i = 0; i < M; i++) { const q = path.getPointAtLength((i / M) * L); raw.push([(q.x - G.center.x) / G.radius, (q.y - G.center.y) / G.radius]); }
    let area = 0; for (let i = 0; i < M; i++) { const a = raw[i], c = raw[(i + 1) % M]; area += a[0] * c[1] - c[0] * a[1]; } if (area < 0) raw.reverse();
    let s = 0, best = 1e9; for (let i = 0; i < M; i++) { const d = Math.hypot(raw[i][0], raw[i][1] + 1); if (d < best) { best = d; s = i; } }
    const pts = []; for (let i = 0; i < M; i++) pts.push(raw[(s + i) % M]);
    const cum = [0]; for (let i = 1; i <= M; i++) { const a = pts[i - 1], c = pts[i % M]; cum.push(cum[i - 1] + Math.hypot(c[0] - a[0], c[1] - a[1])); }
    const total = cum[M]; const theta = [], rho = []; let k = 0;
    for (let i = 0; i < N; i++) { const target = (i / N) * total; while (cum[k + 1] < target) k++; const f = (target - cum[k]) / (cum[k + 1] - cum[k] || 1); const a = pts[k], c = pts[(k + 1) % M]; const x = lerp(a[0], c[0], f), y = lerp(a[1], c[1], f); theta.push(Math.atan2(y, x)); rho.push(Math.hypot(x, y)); }
    return { body: G.body.length, theta, rho };
  });
  const r = (a) => a.map((v) => +v.toFixed(7));
  fs.writeFileSync(process.argv[2], JSON.stringify({ n: out.theta.length, bodyChars: out.body, theta: r(out.theta), rho: r(out.rho) }));
  console.log('baked', out.theta.length, 'points');
  await b.close();
})();
