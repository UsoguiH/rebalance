/* The exact tree (traced from the picture, js/tree-exact.js) made interactive:
   name every medallion, follow a lineage, and grow NEW branches with new leaves
   for children the drawing has no room for — drawn with the measured parts. */
(() => {
  "use strict";
  const T = window.TREE_EXACT, P = window.TreeParts, K = T.K;
  const NS = "http://www.w3.org/2000/svg", STORE = "family-tree-exact-v1";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const f1 = (v) => Math.round(v * 10) / 10;
  const norm = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };

  // ---------- generation look (measured from the picture's medallions) ----------
  const GEN = [
    { tone: "orange", label: "الجيل الأول" }, { tone: "yellow", label: "الجيل الثاني" },
    { tone: "green", label: "الجيل الثالث" }, { tone: "teal", label: "الجيل الرابع" }, { tone: "green", label: "الجيل الخامس وما بعده" }];
  const toneLook = {};
  for (const t of ["orange", "yellow", "green", "teal"]) {
    const bs = T.beads.filter((b) => b.tone === t);
    const avg = [0, 1, 2].map((i) => Math.round(bs.reduce((s, b) => s + parseInt(b.fill.slice(1 + 2 * i, 3 + 2 * i), 16), 0) / bs.length));
    toneLook[t] = { fill: "#" + avg.map((v) => v.toString(16).padStart(2, "0")).join(""), ring: bs[0].ring };
  }
  const BEAD_R = (() => { const r = T.beads.filter((b) => b.tone !== "orange").map((b) => b.r).sort((a, b) => a - b); return r[r.length >> 1]; })();
  const BARK_MID = T.bark[0].fill;
  const plaqueTop = T.plaques[0];
  const TT = { x: T.trunkTop[0], y: T.trunkTop[1] };

  // ---------- state ----------
  const blank = () => ({ v: 1, title: "شجرة العائلة", names: {}, plaques: ["", "", "", ""], added: [], next: 1 });
  let state = load() || blank();
  function load() { try { const s = JSON.parse(localStorage.getItem(STORE)); return s && s.names ? s : null; } catch { return null; } }
  let saveT; const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch { /* off */ } }, 200); };

  // all medallions: the picture's + grown ones
  const beads = () => [...T.beads, ...state.added];
  const byId = (id) => T.beads.find((b) => b.id === id) || state.added.find((b) => b.id === id);
  const kidsOf = (id) => beads().filter((b) => b.father === id);          // id === null -> founder's children
  const nameOf = (id) => (state.names[id]?.name || "").trim();
  const firstName = (id) => nameOf(id).split(/\s+/)[0] || "";
  const genOf = (id) => { let n = 1, b = byId(id); while (b && b.father) { b = byId(b.father); n++; } return n; };
  const chain = (id) => { const c = []; for (let b = byId(id); b; b = b.father ? byId(b.father) : null) c.push(b.id); return c; };
  const plaqueName = (i) => (state.plaques[i] || "").trim();
  function nasab(id) {
    const parts = chain(id).map(nameOf);
    for (let i = 0; i < T.plaques.length; i++) parts.push(plaqueName(i));
    while (parts.length && !parts[parts.length - 1]) parts.pop();
    return parts.filter(Boolean).length > 1 ? parts.map((p) => p || "…").join(" بن ") : "";
  }

  // ---------- leaf geometry (for no-overlap tests): 7 discs along the leaf ----------
  const PROF = P.LEAF_PROFILE;
  const discsOf = (l) => {
    const out = [], s = Math.sin(l.ang), c = Math.cos(l.ang);
    for (let j = 0; j < 7; j++) {
      const t = (j + 0.5) / 7, fi = t * PROF.length - 0.5, i0 = Math.max(0, Math.floor(fi)), i1 = Math.min(PROF.length - 1, i0 + 1);
      const w = PROF[i0] + (PROF[i1] - PROF[i0]) * Math.max(0, fi - i0);
      out.push({ x: l.bx + s * l.L * t, y: l.by - c * l.L * t, r: w * l.W / 2, t });
    }
    return out;
  };
  const staticDiscs = T.leaves.map(discsOf);
  const hiddenSet = () => { const h = new Set(); for (const a of state.added) for (const i of a.hide) h.add(i); return h; };

  // ---------- polygon helpers ----------
  const SIL = T.silhouette;
  const inPoly = (x, y) => { let c = false; for (let i = 0, j = SIL.length - 1; i < SIL.length; j = i++) {
    const [xi, yi] = SIL[i], [xj, yj] = SIL[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const segDist = (px, py, ax, ay, bx, by) => { const vx = bx - ax, vy = by - ay, l = vx * vx + vy * vy || 1;
    const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / l)); return Math.hypot(px - ax - vx * t, py - ay - vy * t); };
  const edgeDist = (x, y) => { let d = Infinity; for (let i = 0, j = SIL.length - 1; i < SIL.length; j = i++) d = Math.min(d, segDist(x, y, SIL[i][0], SIL[i][1], SIL[j][0], SIL[j][1])); return d; };

  // ---------- grow a new branch with a new medallion and leaves ----------
  function growBranch(fatherId) {
    const F = fatherId ? byId(fatherId) : { x: TT.x, y: TT.y, r: 0 };
    const out = Math.atan2(F.x - TT.x, TT.y - F.y) || 0;
    const all = beads(), r = BEAD_R, GAPB = 10 * K, hid = hiddenSet();
    let best = null;
    for (const stage of [0, 1, 2]) {
      for (let dd = 0; dd <= 115; dd += 8) for (const sgn of dd ? [1, -1] : [1]) {
        const a = (fatherId ? out : 0) + sgn * dd * Math.PI / 180;
        if (Math.cos(a) < -0.15) continue;                                  // branches don't grow downwards
        for (const k of [1, 1.2, 1.45, 1.75, 2.1, 2.5]) {
          const L = 45 * K * k + F.r, x = F.x + Math.sin(a) * L, y = F.y - Math.cos(a) * L;
          if (y > plaqueTop.y - 40) continue;
          const ins = inPoly(x, y), ed = edgeDist(x, y);
          if (stage === 0 && !(ins && ed > r + 14 * K)) continue;          // first: inside the canopy
          if (stage === 1 && !(ins || ed < 70 * K)) continue;              // then: just past its edge
          let clear = Infinity, segOK = true;
          for (const b of all) {
            if (b === F) continue;
            clear = Math.min(clear, Math.hypot(b.x - x, b.y - y) - b.r - r);
            if (segDist(b.x, b.y, F.x, F.y, x, y) < b.r + 9 * K) segOK = false;
          }
          if (clear < (stage === 0 ? 28 * K : GAPB) || !segOK) continue;   // inside only where there is real room
          // leaves already under the new medallion would have to go: fewer is better
          let cover = 0;
          for (let i = 0; i < staticDiscs.length; i++) if (!hid.has(i)) for (const d of staticDiscs[i]) if (Math.hypot(d.x - x, d.y - y) < r + d.r) { cover++; break; }
          const sc = -Math.min(clear, 90 * K) + dd * 0.9 + (1 - Math.cos(a)) * 25 + Math.abs(k - 1.2) * 12 + cover * 6 + stage * 400;
          if (!best || sc < best.sc) best = { sc, a, L, x, y };
        }
      }
      if (best) break;
    }
    if (!best) return null;
    return buildBranch(fatherId, F, best);
  }

  function buildBranch(fatherId, F, { a, x, y }) {
    const r = BEAD_R, bendSide = Math.random() < 0.5 ? 1 : -1;
    const S = [F.x + Math.sin(a) * F.r * 0.2, F.y - Math.cos(a) * F.r * 0.2], E0 = [x, y];
    const L = Math.hypot(E0[0] - S[0], E0[1] - S[1]);
    // gentle measured-style curve: leaves the father along his own direction, bends a little
    const a0 = a - bendSide * 0.22, a1 = a + bendSide * 0.12, a2 = a + bendSide * 0.18;
    const c1 = [S[0] + Math.sin(a0) * L * 0.4, S[1] - Math.cos(a0) * L * 0.4];
    const c2 = [E0[0] - Math.sin(a1) * L * 0.3, E0[1] + Math.cos(a1) * L * 0.3];
    const ext = 26 * K, E = [E0[0] + Math.sin(a2) * ext, E0[1] - Math.cos(a2) * ext];
    const pts = [];
    for (let i = 0; i <= 28; i++) { const t = i / 28, m = 1 - t;
      pts.push([m * m * m * S[0] + 3 * m * m * t * c1[0] + 3 * m * t * t * c2[0] + t * t * t * E0[0], m * m * m * S[1] + 3 * m * m * t * c1[1] + 3 * m * t * t * c2[1] + t * t * t * E0[1]]); }
    for (let i = 1; i <= 8; i++) { const t = i / 8; pts.push([E0[0] + (E[0] - E0[0]) * t, E0[1] + (E[1] - E0[1]) * t]); }
    const arc = [0]; for (let i = 1; i < pts.length; i++) arc.push(arc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const tot = arc[arc.length - 1], cut = arc[28];
    // thickness = 6.5 + 0.047·(branch still to come), in picture px; the tip tapers to a 4.5 px stem
    const w = arc.map((s) => s <= cut ? P.branchWidth((tot - s) / K) * K : (P.branchWidth(ext / K) * K + (P.BRANCH.stem * K - P.branchWidth(ext / K) * K) * ((s - cut) / (tot - cut))));
    const left = [], right = [];
    for (let i = 0; i < pts.length; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(pts.length - 1, i + 1)];
      const [nx, ny] = norm(-(p1[1] - p0[1]), p1[0] - p0[0]), h = w[i] / 2;
      left.push(`${f1(pts[i][0] + nx * h)} ${f1(pts[i][1] + ny * h)}`); right.push(`${f1(pts[i][0] - nx * h)} ${f1(pts[i][1] - ny * h)}`);
    }
    const h0 = w[0] / 2;
    const barkD = `M${left.join("L")}L${right.reverse().join("L")}Z M${f1(S[0] - h0)} ${f1(S[1])}a${f1(h0)} ${f1(h0)} 0 1 0 ${f1(h0 * 2)} 0a${f1(h0)} ${f1(h0)} 0 1 0 ${f1(-h0 * 2)} 0Z`;
    const centerD = `M${f1(S[0])} ${f1(S[1])}C${f1(c1[0])} ${f1(c1[1])} ${f1(c2[0])} ${f1(c2[1])} ${f1(E0[0])} ${f1(E0[1])}L${f1(E[0])} ${f1(E[1])}`;

    // old leaves under the new branch or medallion step aside
    const hide = [], hid = hiddenSet();
    staticDiscs.forEach((ds, i) => {
      if (hid.has(i)) return;
      for (const d of ds) {
        if (Math.hypot(d.x - x, d.y - y) < r + d.r + 3 * K) { hide.push(i); return; }
        for (let k = 0; k < pts.length; k += 2) if (Math.hypot(d.x - pts[k][0], d.y - pts[k][1]) < w[k] / 2 + d.r + 1.5 * K) { hide.push(i); return; }
      }
    });
    const hideSet = new Set([...hid, ...hide]);   // (more may join below, as new leaves take old leaves' places)

    // new leaves: a fork at the tip and a leafy twig or two along the branch — never touching any leaf
    const LEAF_GAP = 2.5 * K;
    const placed = [];
    const blockers = [];                       // discs of every leaf that stays; si = index of a drawing leaf
    staticDiscs.forEach((ds, i) => { if (!hideSet.has(i)) for (const d of ds) blockers.push({ ...d, si: i }); });
    for (const ad of state.added) for (const l of ad.leaves) for (const d of discsOf(l)) blockers.push({ ...d, si: -1 });
    const allB = [...beads(), { x, y, r }];
    let stemD = "";
    // a new leaf may take the place of up to two old leaves in its way (they fade out); it never
    // overlaps any leaf that stays, any medallion, or the new branch
    const tryLeaf = (bx, by, ang, maxDisplace = 2) => {
      const sc = 0.97 + Math.random() * 0.05, l = { bx, by, ang, L: P.LEAF.L * K * sc, W: P.LEAF.W * K * sc };
      const ds = discsOf(l), displaced = new Set();
      for (const d of ds) {
        for (const b of allB) if (Math.hypot(b.x - d.x, b.y - d.y) < b.r + 2 * K + d.r) return false;
        if (d.t > 0.3) for (let k = 0; k < pts.length; k += 2) if (Math.hypot(d.x - pts[k][0], d.y - pts[k][1]) < w[k] / 2 + d.r + 1.5 * K) return false;
        for (const o of blockers) if (Math.hypot(o.x - d.x, o.y - d.y) < o.r + d.r + LEAF_GAP) { if (o.si < 0) return false; displaced.add(o.si); }
      }
      if (displaced.size > maxDisplace) return false;
      for (const i of displaced) { hide.push(i); for (let k = blockers.length - 1; k >= 0; k--) if (blockers[k].si === i) blockers.splice(k, 1); }
      l.fill = P.leafColor(Math.random()); l.d = P.leafD(bx, by, ang, K * sc);
      for (const d of ds) blockers.push({ ...d, si: -1 }); placed.push(l); return true;
    };
    const fork = (fx, fy, fa) => {
      tryLeaf(fx, fy, fa + (Math.random() - 0.5) * 0.2);
      for (const s of [-1, 1]) {
        const sa = fa + s * (0.62 + Math.random() * 0.2), sl = (8 + Math.random() * 4) * K;
        const sx = fx + Math.sin(sa) * sl, sy = fy - Math.cos(sa) * sl;
        if (tryLeaf(sx, sy, sa + s * 0.1)) stemD += `M${f1(fx)} ${f1(fy)}L${f1(sx)} ${f1(sy)}`;
      }
    };
    fork(E[0], E[1], a2);
    let side = bendSide;
    for (const at of [0.3, 0.5, 0.7, 0.88]) {          // leafy side twigs, alternating sides (as measured)
      const i = Math.round(at * 28), p0 = pts[i - 1], p1 = pts[i + 1];
      const head = Math.atan2(p1[0] - p0[0], p0[1] - p1[1]), ta = head + side * (0.75 + Math.random() * 0.25); side = -side;
      if (Math.cos(ta) < -0.35) continue;
      const tl = (20 + Math.random() * 14) * K, bx = pts[i][0] + Math.sin(ta) * w[i] * 0.35, by = pts[i][1] - Math.cos(ta) * w[i] * 0.35;
      const ex = bx + Math.sin(ta) * tl, ey = by - Math.cos(ta) * tl;
      const before = placed.length; fork(ex, ey, ta);
      if (placed.length > before) stemD += `M${f1(bx)} ${f1(by)}L${f1(ex)} ${f1(ey)}`;
    }
    // close any bare patch the old leaves left: short stems off the new branch, never displacing more
    for (let i = 3; i < pts.length; i += 3) for (const sd of [1, -1]) {
      const p0 = pts[i - 1], p1 = pts[Math.min(pts.length - 1, i + 1)], head = Math.atan2(p1[0] - p0[0], p0[1] - p1[1]);
      for (const off of [1.0, 1.3, 0.7]) {
        const ta = head + sd * off; if (Math.cos(ta) < -0.5) continue;
        const sl = (6 + Math.random() * 8) * K, bx = pts[i][0] + Math.sin(ta) * (w[i] / 2 + sl), by = pts[i][1] - Math.cos(ta) * (w[i] / 2 + sl);
        if (tryLeaf(bx, by, ta + (Math.random() - 0.5) * 0.3, 0)) { stemD += `M${f1(pts[i][0] + Math.sin(ta) * w[i] * 0.35)} ${f1(pts[i][1] - Math.cos(ta) * w[i] * 0.35)}L${f1(bx)} ${f1(by)}`; break; }
      }
    }
    // old leaves that no longer touch anything new come back
    const keep = new Set(hide);
    for (const i of [...keep]) {
      const ds = staticDiscs[i]; let clash = false;
      for (const d of ds) {
        if (Math.hypot(d.x - x, d.y - y) < r + d.r + 3 * K) { clash = true; break; }
        for (let k = 0; k < pts.length && !clash; k += 2) if (Math.hypot(d.x - pts[k][0], d.y - pts[k][1]) < w[k] / 2 + d.r + 1.5 * K) clash = true;
        for (const l of placed) for (const e of discsOf(l)) if (Math.hypot(e.x - d.x, e.y - d.y) < e.r + d.r + LEAF_GAP) clash = true;
        if (clash) break;
      }
      if (!clash) keep.delete(i);
    }
    hide.length = 0; hide.push(...keep);
    const gen = fatherId ? genOf(fatherId) + 1 : 1;
    const tone = GEN[Math.min(gen, GEN.length) - 1].tone;
    return { id: "n" + state.next++, father: fatherId, x: f1(x), y: f1(y), r, tone, fill: toneLook[tone].fill, ring: toneLook[tone].ring,
      barkD, stemD, centerD, maxW: f1(w[0]), leaves: placed.map((l) => ({ ...l, bx: f1(l.bx), by: f1(l.by) })), hide };
  }

  // ---------- rendering ----------
  const svg = $("tree");
  const el = (tag, attrs = {}, html) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (html != null) n.innerHTML = html; return n; };
  function renderStatic() {
    $("gGlow").innerHTML = T.glow.map((l) => `<path d="${l.d}" fill="${l.fill}" opacity=".8"/>`).join("");
    $("gBark").innerHTML = T.bark.map((l) => `<path d="${l.d}" fill="${l.fill}" fill-rule="evenodd" opacity="${l.opacity}"/>`).join("");
    $("gLeaves").innerHTML = T.leaves.map((l, i) => `<path class="leaf" id="L${i}" d="${l.d}" fill="${l.fill}"/>`).join("");
  }
  function barkG(a) {
    return `<g data-branch="${a.id}"><path d="${a.barkD}" fill="${BARK_MID}"/></g>`;
  }
  function leafG(a, animate) {
    const stems = a.stemD ? `<path d="${a.stemD}" stroke="${BARK_MID}" stroke-width="${f1(P.BRANCH.stem * K)}" stroke-linecap="round" fill="none"/>` : "";
    return `<g data-leaves="${a.id}">${stems}${a.leaves.map((l, i) => animate
      ? `<g class="unfold" style="transform-box:view-box;transform-origin:${l.bx}px ${l.by}px;animation-delay:${950 + i * 110}ms"><path d="${l.d}" fill="${l.fill}"/></g>`
      : `<path d="${l.d}" fill="${l.fill}"/>`).join("")}</g>`;
  }
  function renderAdded() {
    $("gNewBark").innerHTML = state.added.map(barkG).join("");
    $("gNewLeaves").innerHTML = state.added.map((a) => leafG(a, false)).join("");
    const h = hiddenSet();
    T.leaves.forEach((_, i) => $("L" + i).classList.toggle("gone", h.has(i)));
  }
  const measure = document.createElement("canvas").getContext("2d");
  const fitFont = (text, maxW, maxSize) => { measure.font = `700 ${maxSize}px ${getComputedStyle(document.body).fontFamily}`;
    const w = measure.measureText(text).width; return w > maxW ? Math.max(4, maxSize * maxW / w) : maxSize; };
  let selected = null, query = "", picking = false;
  function classesFor(id, lineSet, kidSet, matchSet) {
    const c = [];
    if (id === selected) c.push("sel"); else if (lineSet.has(id)) c.push("line"); else if (kidSet.has(id)) c.push("kid");
    if (query) { if (matchSet.has(id)) c.push("match"); else if (nameOf(id)) c.push("dim"); }
    return c.join(" ");
  }
  function renderBeads() {
    const lineSet = new Set(selected && !String(selected).startsWith("p") ? chain(selected) : []);
    const kidSet = new Set(selected ? kidsOf(String(selected).startsWith("p") ? null : selected).map((b) => b.id) : []);
    if (selected === "p0") for (const b of kidsOf(null)) kidSet.add(b.id);
    const matchSet = new Set(); if (query) for (const b of beads()) if (nameOf(b.id).includes(query)) matchSet.add(b.id);
    let s = "";
    for (const b of beads()) {
      const n = firstName(b.id);
      s += `<g class="bead ${classesFor(b.id, lineSet, kidSet, matchSet)}" data-id="${b.id}"><circle class="ring" cx="${b.x}" cy="${b.y}" r="${b.r}" fill="${b.fill}" stroke="${b.ring}" stroke-width="${T.ringW}"/>` +
        (n ? `<text x="${b.x}" y="${b.y + 1}" font-size="${f1(fitFont(n, b.r * 1.66, b.r * 0.72))}">${esc(n)}</text>` : "") +
        (nasab(b.id) ? `<title>${esc(nasab(b.id))}</title>` : "") + `</g>`;
    }
    $("gBeads").innerHTML = s;
    // plaques
    let ps = "";
    T.plaques.forEach((p, i) => {
      const n = plaqueName(i), cls = (selected === "p" + i ? "sel" : (selected && lineSet.size && i >= 0 ? "line" : ""));
      ps += `<g class="plaque ${cls}" data-id="p${i}"><path d="${p.d}" fill="#fdfdfb"/><rect class="hit" x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="10"/>` +
        (n ? `<text x="${p.x + p.w / 2}" y="${p.y + p.h / 2 + 1}" font-size="${f1(fitFont(n, p.w - 30, p.h * 0.6))}">${esc(n)}</text>` : "") + `</g>`;
    });
    $("gPlaques").innerHTML = ps;
    // lineage line: medallion to medallion down to the trunk
    let d = "";
    if (selected && !String(selected).startsWith("p")) {
      const pts = chain(selected).map((id) => byId(id)).map((b) => [b.x, b.y]); pts.push([TT.x, TT.y], [plaqueTop.x + plaqueTop.w / 2, plaqueTop.y + plaqueTop.h / 2]);
      d = `M${pts[0][0]} ${pts[0][1]}` + pts.slice(1).map((p, i) => { const q = pts[i]; return `Q${f1((p[0] + q[0]) / 2 + (q[1] - p[1]) * 0.08)} ${f1((p[1] + q[1]) / 2)} ${p[0]} ${p[1]}`; }).join("");
    }
    $("gLine").innerHTML = d ? `<path d="${d}"/>` : "";
    const named = beads().filter((b) => nameOf(b.id)).length;
    $("stats").textContent = `${named} اسم · ${beads().length} دائرة` + (state.added.length ? ` · ${state.added.length} غصن جديد` : "");
    $("searchCount").textContent = query ? `${matchSet.size} نتيجة` : "";
  }
  function renderAll() { renderAdded(); renderBeads(); }

  // ---------- view: pan & zoom ----------
  const ys = SIL.map((p) => p[1]), lastP = T.plaques[T.plaques.length - 1];
  const FIT = { x: 0, y: Math.min(...ys) - 40, w: T.w, h: Math.min(T.h, lastP.y + lastP.h + 0.075 * T.h) - (Math.min(...ys) - 40) };
  let view = { ...FIT };
  const applyView = () => svg.setAttribute("viewBox", `${view.x} ${view.y} ${view.w} ${view.h}`);
  const fit = () => { view = { ...FIT }; applyView(); };
  const toWorld = (cx, cy) => { const pt = svg.createSVGPoint(); pt.x = cx; pt.y = cy; return pt.matrixTransform(svg.getScreenCTM().inverse()); };
  function zoomAt(cx, cy, k) {
    const nw = Math.min(FIT.w * 2, Math.max(FIT.w / 14, view.w / k)); k = view.w / nw;
    const p = toWorld(cx, cy);
    view = { x: p.x - (p.x - view.x) / k, y: p.y - (p.y - view.y) / k, w: view.w / k, h: view.h / k }; applyView();
  }
  const zoomCenter = (k) => { const r = svg.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, k); };
  svg.addEventListener("wheel", (e) => { e.preventDefault(); zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
  const pointers = new Map(); let drag = null;
  svg.addEventListener("pointerdown", (e) => {
    svg.setPointerCapture(e.pointerId); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; drag = { kind: "pinch", d: Math.hypot(a.x - b.x, a.y - b.y) || 1 }; return; }
    drag = { kind: "pan", sx: e.clientX, sy: e.clientY, view: { ...view }, moved: false, target: e.target.closest(".bead, .plaque"), s: view.w / svg.getBoundingClientRect().width };
  });
  svg.addEventListener("pointermove", (e) => {
    if (!pointers.has(e.pointerId) || !drag) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (drag.kind === "pinch" && pointers.size === 2) { const [a, b] = [...pointers.values()], d = Math.hypot(a.x - b.x, a.y - b.y) || 1; zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, d / drag.d); drag.d = d; return; }
    if (drag.kind !== "pan") return;
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 5) drag.moved = true;
    if (!drag.moved) return;
    const r = svg.getBoundingClientRect(), s = Math.max(drag.view.w / r.width, drag.view.h / r.height);
    view = { ...drag.view, x: drag.view.x - (e.clientX - drag.sx) * s, y: drag.view.y - (e.clientY - drag.sy) * s }; applyView();
  });
  const end = (e) => {
    pointers.delete(e.pointerId); if (!drag) return;
    const d = drag; drag = pointers.size ? { kind: "none" } : null;
    if (d.kind === "pan" && !d.moved && e.type !== "pointercancel") onTap(d.target?.dataset.id || null);
  };
  svg.addEventListener("pointerup", end); svg.addEventListener("pointercancel", end);

  // ---------- panel ----------
  const panel = $("panel"), body = $("panelBody");
  function onTap(id) { select(id); }
  function select(id) {
    selected = id; renderBeads();
    if (!id) { panel.hidden = true; return; }
    panel.hidden = false;
    if (id.startsWith("p")) return plaquePanel(+id.slice(1));
    const b = byId(id), rec = state.names[id] || {}, g = genOf(id), look = GEN[Math.min(g, GEN.length) - 1];
    const kids = kidsOf(id), fatherName = b.father ? nameOf(b.father) || "دائرة فارغة" : plaqueName(0) || "المؤسس (اللوحة العليا)";
    const ns = nasab(id), isNew = id.startsWith("n"), canDelete = isNew && !kids.length;
    const emptyKids = kids.filter((k) => !nameOf(k.id)).length;
    body.innerHTML = `
      <h2>${rec.name ? esc(rec.name) : "دائرة فارغة"}</h2>
      <div class="tone"><i style="background:${b.fill}"></i>الجيل ${g} · ${look.label}${isNew ? " · غصن جديد" : ""}</div>
      <label for="fName">الاسم</label><input id="fName" type="text" value="${esc(rec.name)}" placeholder="اكتب الاسم">
      <div class="row"><div><label for="fBorn">الميلاد</label><input id="fBorn" type="text" value="${esc(rec.born)}" placeholder="مثال: 1380هـ"></div>
        <div><label for="fDied">الوفاة</label><input id="fDied" type="text" value="${esc(rec.died)}" placeholder="—"></div></div>
      <label for="fNotes">ملاحظات</label><textarea id="fNotes">${esc(rec.notes)}</textarea>
      <label>الأب</label><div class="father"><b>${esc(fatherName)}</b>${b.father ? `<button data-go="${b.father}">عرض</button>` : ""}</div>
      ${kids.length ? `<label>الأبناء (${kids.length})</label><div class="kids">${kids.map((k) => `<button data-go="${k.id}">${esc(firstName(k.id) || "فارغة")}</button>`).join("")}</div>` : ""}
      ${ns ? `<div class="nasab">${esc(ns)}</div>` : ""}
      <label>إضافة للعائلة</label>
      <div class="grow">
        <button id="addKid" class="primary">＋ إضافة ابن / ابنة</button>
        <button id="growNew">🌱 أنبت غصناً جديداً</button>
      </div>
      <div class="sub">${emptyKids ? `لديه ${emptyKids} دائرة فارغة في الشجرة — "إضافة" تستخدمها أولاً.` : "سينبت غصن جديد بأوراقه من هذه الدائرة."}</div>
      <div class="actions">${rec.name ? `<button id="clearName" class="danger">مسح الاسم</button>` : ""}${canDelete ? `<button id="delBranch" class="danger">حذف هذا الغصن</button>` : ""}</div>`;
    const upd = (key) => (ev) => { state.names[id] = { ...(state.names[id] || {}), [key]: ev.target.value }; save(); renderBeads();
      if (key === "name") body.querySelector("h2").textContent = ev.target.value || "دائرة فارغة"; };
    $("fName").addEventListener("input", upd("name")); $("fBorn").addEventListener("input", upd("born"));
    $("fDied").addEventListener("input", upd("died")); $("fNotes").addEventListener("input", upd("notes"));
    body.querySelectorAll("[data-go]").forEach((x) => (x.onclick = () => { select(x.dataset.go); focusOn(x.dataset.go); }));
    $("addKid").onclick = () => addChild(id, false);
    $("growNew").onclick = () => addChild(id, true);
    if ($("clearName")) $("clearName").onclick = () => { delete state.names[id]; save(); select(id); };
    if ($("delBranch")) $("delBranch").onclick = () => deleteBranch(id);
    if (!rec.name && !("ontouchstart" in window)) $("fName").focus();
  }
  function plaquePanel(i) {
    const labels = ["المؤسس — الجد الذي تتفرع منه الأغصان", "والد المؤسس", "جد المؤسس", "الجد الأعلى"];
    body.innerHTML = `<h2>لوحة الجذع ${i + 1}</h2><div class="tone">${labels[i] || ""}</div>
      <label for="fName">الاسم</label><input id="fName" type="text" value="${esc(state.plaques[i])}" placeholder="اكتب الاسم">
      ${i === 0 ? `<label>أبناء المؤسس (${kidsOf(null).length})</label><div class="grow"><button id="addKid" class="primary">＋ إضافة ابن / ابنة</button><button id="growNew">🌱 أنبت غصناً جديداً</button></div>` : ""}`;
    $("fName").addEventListener("input", (ev) => { state.plaques[i] = ev.target.value; save(); renderBeads(); });
    if (i === 0) { $("addKid").onclick = () => addChild(null, false); $("growNew").onclick = () => addChild(null, true); }
  }
  $("closePanel").onclick = () => select(null);

  // ---------- adding a child: empty circle first, otherwise grow a branch ----------
  function addChild(fatherId, forceNew) {
    if (!forceNew) {
      const F = fatherId ? byId(fatherId) : TT;
      const empty = kidsOf(fatherId).filter((k) => !nameOf(k.id)).sort((a, b) => Math.hypot(a.x - F.x, a.y - F.y) - Math.hypot(b.x - F.x, b.y - F.y))[0];
      if (empty) {
        select(empty.id); focusOn(empty.id, true);
        const g = document.querySelector(`.bead[data-id="${empty.id}"]`); if (g) { g.classList.add("ready"); }
        hint("هذه دائرة الابن في الشجرة — اكتب اسمه", 2200); return;
      }
    }
    const a = growBranch(fatherId);
    if (!a) { hint("لا يوجد مكان كافٍ حول هذه الدائرة لغصن جديد", 2600); return; }
    state.added.push(a); save();
    animateGrowth(a);
  }
  function animateGrowth(a) {
    const F = a.father ? byId(a.father) : TT;
    select(a.id);                                   // panel first, so the view doesn't jump mid-growth
    { const w = Math.min(view.w, 700), h = view.h * (w / view.w), sheet = window.innerWidth <= 760 ? h * 0.27 : 0;   // phone: keep it above the bottom panel
      view = { x: (a.x + F.x) / 2 - w / 2, y: (a.y + F.y) / 2 - h / 2 + sheet, w, h }; applyView(); }
    // old leaves step aside
    for (const i of a.hide) $("L" + i)?.classList.add("gone");
    // the branch grows along its length
    const mid = "mk-" + a.id;
    const mask = el("mask", { id: mid, maskUnits: "userSpaceOnUse", x: 0, y: 0, width: T.w, height: T.h });
    const mp = el("path", { d: a.centerD, stroke: "#fff", "stroke-width": a.maxW * 2.6, fill: "none", "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": "1 1", "stroke-dashoffset": 1, class: "grow-mask" });
    mask.append(mp); $("defs").append(mask);
    const bg = el("g", { "data-branch": a.id, mask: `url(#${mid})` }, `<path d="${a.barkD}" fill="${BARK_MID}"/>`);
    $("gNewBark").append(bg);
    requestAnimationFrame(() => requestAnimationFrame(() => mp.setAttribute("stroke-dashoffset", 0)));
    // the new leaves unfold one by one
    const lg = el("g", {}, leafG(a, true)); $("gNewLeaves").append(lg);
    // the medallion pops in with a soft halo
    const g = document.querySelector(`.bead[data-id="${a.id}"]`);
    if (g) { g.classList.add("pop"); g.style.animationDelay = "780ms"; }
    const halo = el("circle", { cx: a.x, cy: a.y, r: a.r * 1.4, fill: "url(#pulse)", class: "halo", style: "animation-delay:820ms" });
    $("gLine").append(halo);
    setTimeout(() => { bg.removeAttribute("mask"); mask.remove(); halo.remove(); g?.classList.remove("pop"); }, 2400);
    setTimeout(() => { if (!state.names[a.id]?.name && !("ontouchstart" in window)) $("fName")?.focus(); }, 1300);
  }
  function deleteBranch(id) {
    const a = state.added.find((x) => x.id === id); if (!a) return;
    if (!confirm("حذف هذا الغصن الجديد وأوراقه؟")) return;
    state.added = state.added.filter((x) => x !== a); delete state.names[id]; save();
    selected = null; panel.hidden = true; renderAll();
  }
  function focusOn(id, gentle, obj) {
    const b = obj || byId(id); if (!b) return;
    const w = gentle ? Math.min(view.w, FIT.w * 0.55) : Math.min(view.w, FIT.w * 0.35), h = view.h * (w / view.w);
    view = { x: b.x - w / 2, y: b.y - h / 2, w, h }; applyView();
  }
  let hintT;
  function hint(text, ms) { const h = $("hint"); h.textContent = text; h.hidden = !text; clearTimeout(hintT); if (ms) hintT = setTimeout(() => (h.hidden = true), ms); }

  // ---------- toolbar ----------
  $("search").addEventListener("input", (e) => { query = e.target.value.trim(); renderBeads(); });
  $("search").addEventListener("keydown", (e) => { if (e.key !== "Enter" || !query) return;
    const m = beads().find((b) => nameOf(b.id).includes(query)); if (m) { select(m.id); focusOn(m.id); } });
  $("zoomIn").onclick = () => zoomCenter(1.4); $("zoomOut").onclick = () => zoomCenter(1 / 1.4); $("zoomFit").onclick = fit;
  const titleEl = $("title");
  titleEl.textContent = state.title; document.title = state.title;
  titleEl.addEventListener("input", () => { state.title = titleEl.textContent.trim() || "شجرة العائلة"; document.title = state.title; save(); });
  titleEl.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); titleEl.blur(); } });
  const fileBase = () => (state.title || "family-tree").replace(/[\\/:*?"<>|]/g, "").trim() || "family-tree";
  const download = (name, blob) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); };
  $("exportJson").onclick = () => download(fileBase() + ".json", new Blob([JSON.stringify(state)], { type: "application/json" }));
  $("importJson").onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { const d = JSON.parse(await f.text()); if (!d.names || !Array.isArray(d.added)) throw 0; state = d; titleEl.textContent = state.title; save(); select(null); renderAll(); }
    catch { alert("الملف غير صالح"); }
    e.target.value = "";
  };
  $("resetAll").onclick = () => { if (!confirm("مسح كل الأسماء والأغصان الجديدة؟ احفظ ملفاً أولاً إن أردت الاحتفاظ بها.")) return;
    state = blank(); titleEl.textContent = state.title; save(); select(null); renderAll(); };
  $("printBtn").onclick = () => { const s = selected; select(null); fit(); setTimeout(() => { window.print(); if (s) select(s); }, 120); };
  $("exportPng").onclick = () => {
    const s = selected; select(null);
    const clone = svg.cloneNode(true);
    clone.setAttribute("viewBox", `${FIT.x} ${FIT.y} ${FIT.w} ${FIT.h}`); clone.setAttribute("width", FIT.w); clone.setAttribute("height", FIT.h);
    clone.querySelectorAll(".gone").forEach((n) => n.remove());
    const fam = getComputedStyle(document.body).fontFamily;
    clone.querySelectorAll("text").forEach((t) => { t.setAttribute("font-family", fam); t.setAttribute("font-weight", "700"); t.setAttribute("text-anchor", "middle"); t.setAttribute("dominant-baseline", "central"); t.setAttribute("fill", "#2b1d10"); });
    clone.querySelectorAll(".hit").forEach((n) => n.setAttribute("fill", "none"));
    const xml = new XMLSerializer().serializeToString(clone);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas"); c.width = FIT.w * 2; c.height = FIT.h * 2;
      const ctx = c.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
      c.toBlob((b) => download(fileBase() + ".png", b), "image/png");
      if (s) select(s);
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml);
  };
  $("legend").innerHTML = GEN.slice(0, 4).map((g) => `<span><i style="background:${toneLook[g.tone].fill}"></i>${g.label}</span>`).join("");
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") select(null); });

  // ---------- boot ----------
  renderStatic(); renderAll(); fit();
  window.__tree = { growBranch, addChild, state: () => state };   // for testing
})();
