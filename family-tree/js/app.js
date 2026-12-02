/* Interactive family tree over a fixed illustration.
   The picture stays exactly as drawn; name slots sit on top of its medallions. */
(() => {
  "use strict";

  const IMG_W = 984, IMG_H = 1598;
  const FIT_BOX = { x: 20, y: 300, w: 944, h: 1220 };   // the tree inside the picture
  const STORE_KEY = "family-tree-v1";
  const NS = "http://www.w3.org/2000/svg";
  const TONES = {
    orange: { label: "الجيل الأول", color: "#f4a07c" },
    yellow: { label: "الجيل الثاني", color: "#f7cf6a" },
    green:  { label: "الجيل الثالث", color: "#98dc6a" },
    teal:   { label: "الجيل الرابع", color: "#5cc08a" },
    white:  { label: "دائرة إضافية", color: "#ffffff" },
  };
  // the four name plaques on the trunk, top to bottom (top = nearest ancestor)
  const PLAQUES = [
    { id: "p1", x: 446, y: 1239, w: 86, h: 24 },
    { id: "p2", x: 442, y: 1293, w: 94, h: 25 },
    { id: "p3", x: 441, y: 1347, w: 98, h: 25 },
    { id: "p4", x: 427, y: 1405, w: 129, h: 25 },
  ];

  // ---------- state ----------
  const blank = () => ({
    version: 1, title: "شجرة العائلة",
    slots: JSON.parse(JSON.stringify(window.DEFAULT_SLOTS || [])),
    people: {},   // slotOrPlaqueId -> {name, father, born, died, notes}
    nextSlot: (window.DEFAULT_SLOTS || []).length + 1,
  });
  let state = load() || blank();
  let selected = null, editing = false, picking = false, query = "";

  function load() {
    try { const s = JSON.parse(localStorage.getItem(STORE_KEY)); return s && s.slots ? s : null; }
    catch { return null; }
  }
  let saveTimer;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* storage off */ }
    }, 250);
  }

  // ---------- helpers ----------
  const $ = (id) => document.getElementById(id);
  const el = (tag, attrs = {}) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  };
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const person = (id) => state.people[id];
  const nameOf = (id) => (person(id)?.name || "").trim();
  const firstName = (id) => nameOf(id).split(/\s+/)[0] || "";
  const isPlaque = (id) => /^p\d$/.test(id);
  const slotById = (id) => state.slots.find((s) => s.id === id);
  const centerOf = (id) => {
    if (isPlaque(id)) { const p = PLAQUES.find((q) => q.id === id); return { x: p.x + p.w / 2, y: p.y + p.h / 2 }; }
    const s = slotById(id); return s ? { x: s.x, y: s.y } : null;
  };
  // father of a plaque is the plaque below it; father of a slot is whatever the user chose
  function fatherOf(id) {
    if (isPlaque(id)) {
      const i = PLAQUES.findIndex((p) => p.id === id);
      const below = PLAQUES[i + 1];
      return below && nameOf(below.id) ? below.id : null;
    }
    const f = person(id)?.father;
    return f && (slotById(f) || isPlaque(f)) ? f : null;
  }
  function chain(id) {           // id, father, grandfather, ...
    const out = [], seen = new Set();
    for (let c = id; c && !seen.has(c); c = fatherOf(c)) { seen.add(c); out.push(c); }
    return out;
  }
  function childrenOf(id) {
    const kids = Object.keys(state.people).filter((k) => !isPlaque(k) && person(k)?.father === id && slotById(k));
    if (isPlaque(id)) {
      const i = PLAQUES.findIndex((p) => p.id === id);
      if (i > 0 && nameOf(PLAQUES[i - 1].id)) kids.unshift(PLAQUES[i - 1].id);
    }
    return kids;
  }
  function nasab(id) {
    return chain(id).map(nameOf).filter(Boolean).join(" بن ");
  }

  // ---------- view (pan / zoom via viewBox) ----------
  const svg = $("tree");
  let view = { ...FIT_BOX };
  function fit() {
    const r = svg.getBoundingClientRect();
    const ar = r.width / r.height, bar = FIT_BOX.w / FIT_BOX.h;
    if (ar > bar) { const w = FIT_BOX.h * ar; view = { x: FIT_BOX.x - (w - FIT_BOX.w) / 2, y: FIT_BOX.y, w, h: FIT_BOX.h }; }
    else { const h = FIT_BOX.w / ar; view = { x: FIT_BOX.x, y: FIT_BOX.y - (h - FIT_BOX.h) / 2, w: FIT_BOX.w, h }; }
    applyView();
  }
  function applyView() { svg.setAttribute("viewBox", `${view.x} ${view.y} ${view.w} ${view.h}`); }
  function toWorld(cx, cy) {
    const r = svg.getBoundingClientRect();
    const s = Math.max(view.w / r.width, view.h / r.height);
    const ox = view.x + (view.w - r.width * s) / 2, oy = view.y + (view.h - r.height * s) / 2;
    return { x: ox + (cx - r.left) * s, y: oy + (cy - r.top) * s, s };
  }
  function zoomAt(cx, cy, k) {
    const minW = 60, maxW = IMG_W * 2.2;
    const nw = Math.min(maxW, Math.max(minW, view.w / k));
    k = view.w / nw;
    const p = toWorld(cx, cy);
    view = { x: p.x - (p.x - view.x) / k, y: p.y - (p.y - view.y) / k, w: view.w / k, h: view.h / k };
    applyView();
  }
  function zoomCenter(k) { const r = svg.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, k); }

  svg.addEventListener("wheel", (e) => { e.preventDefault(); zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * 0.0015)); }, { passive: false });

  const pointers = new Map();
  let drag = null;   // {kind:'pan'|'slot', ...}
  svg.addEventListener("pointerdown", (e) => {
    svg.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const target = e.target.closest(".slot, .plaque");
    if (pointers.size === 2) { drag = { kind: "pinch", d: pinchDist(), moved: true }; return; }
    drag = { kind: "pan", sx: e.clientX, sy: e.clientY, view: { ...view }, moved: false, target };
    if (editing && target?.classList.contains("slot")) {
      const s = slotById(target.dataset.id); const w = toWorld(e.clientX, e.clientY);
      drag = { kind: "slot", slot: s, dx: s.x - w.x, dy: s.y - w.y, sx: e.clientX, sy: e.clientY, moved: false, target };
    }
  });
  svg.addEventListener("pointermove", (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!drag) return;
    if (drag.kind === "pinch" && pointers.size === 2) {
      const d = pinchDist(), [a, b] = [...pointers.values()];
      zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, d / drag.d); drag.d = d; return;
    }
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 5) drag.moved = true;
    if (!drag.moved) return;
    if (drag.kind === "pan") {
      const s = toWorld(0, 0).s;
      view = { ...drag.view, x: drag.view.x - (e.clientX - drag.sx) * s, y: drag.view.y - (e.clientY - drag.sy) * s };
      svg.classList.add("panning"); applyView();
    } else if (drag.kind === "slot") {
      const w = toWorld(e.clientX, e.clientY);
      drag.slot.x = Math.round((w.x + drag.dx) * 10) / 10; drag.slot.y = Math.round((w.y + drag.dy) * 10) / 10;
      renderSlots(); renderLineage();
    }
  });
  const endPointer = (e) => {
    pointers.delete(e.pointerId);
    svg.classList.remove("panning");
    if (!drag) return;
    const d = drag; drag = pointers.size ? { kind: "none", moved: true } : null;
    if (d.kind === "slot" && d.moved) { save(); return; }
    if (d.moved || d.kind === "pinch" || d.kind === "none" || e.type === "pointercancel") return;
    onTap(d.target, e);
  };
  svg.addEventListener("pointerup", endPointer);
  svg.addEventListener("pointercancel", endPointer);
  function pinchDist() { const [a, b] = [...pointers.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; }

  function onTap(target, e) {
    const id = target?.dataset.id || null;
    if (picking) {
      if (id && id !== selected) {
        if (chain(id).includes(selected)) { flash("لا يمكن: هذا من ذرّيته"); return; }
        if (!nameOf(id)) { flash("اكتب اسم الأب في دائرته أولاً"); return; }
        state.people[selected] = { ...(person(selected) || {}), father: id }; save();
      }
      setPicking(false); select(selected); return;
    }
    if (editing && !id) {           // add a new circle where tapped
      const w = toWorld(e.clientX, e.clientY);
      const near = state.slots.reduce((b, s) => (Math.hypot(s.x - w.x, s.y - w.y) < Math.hypot(b.x - w.x, b.y - w.y) ? s : b), state.slots[0] || { x: 0, y: 0, r: 11, tone: "green" });
      const s = { id: "s" + state.nextSlot++, x: Math.round(w.x), y: Math.round(w.y), r: near.r || 11, tone: near.tone || "green" };
      state.slots.push(s); save(); select(s.id); return;
    }
    select(id);
  }

  // ---------- rendering ----------
  const gSlots = $("slots"), gPlaques = $("plaques"), gLine = $("lineage");
  const measureCanvas = document.createElement("canvas").getContext("2d");
  function fitFont(text, maxW, maxSize) {
    let size = maxSize;
    measureCanvas.font = `700 ${size}px ${getComputedStyle(document.body).fontFamily}`;
    const w = measureCanvas.measureText(text).width;
    if (w > maxW) size = Math.max(3, size * maxW / w);
    return size;
  }

  function classesFor(id) {
    const c = [];
    if (nameOf(id)) c.push("filled");
    if (id === selected) c.push("sel");
    else if (selected && lineSet.has(id)) c.push("line");
    else if (selected && kidSet.has(id)) c.push("kid");
    if (query && matchSet.has(id)) c.push("match");
    else if (query && !matchSet.has(id) && nameOf(id)) c.push("dim");
    return c.join(" ");
  }
  let lineSet = new Set(), kidSet = new Set(), matchSet = new Set();
  function computeSets() {
    lineSet = new Set(selected ? chain(selected) : []);
    kidSet = new Set(selected ? childrenOf(selected) : []);
    matchSet = new Set();
    if (query) for (const id in state.people) if (nameOf(id).includes(query)) matchSet.add(id);
  }

  function renderSlots() {
    gSlots.replaceChildren();
    for (const s of state.slots) {
      const g = el("g", { class: "slot " + classesFor(s.id), "data-id": s.id });
      g.append(el("circle", { class: "hit", cx: s.x, cy: s.y, r: s.r + 1.5 }));
      const n = firstName(s.id);
      if (n) {
        const t = el("text", { x: s.x, y: s.y + 0.5, "font-size": fitFont(n, s.r * 1.7, s.r * 0.75).toFixed(2) });
        t.textContent = n; g.append(t);
      }
      const full = nasab(s.id);
      if (full) { const ti = el("title"); ti.textContent = full; g.append(ti); }
      gSlots.append(g);
    }
  }
  function renderPlaques() {
    gPlaques.replaceChildren();
    for (const p of PLAQUES) {
      const g = el("g", { class: "plaque " + classesFor(p.id), "data-id": p.id });
      g.append(el("rect", { class: "hit", x: p.x, y: p.y, width: p.w, height: p.h, rx: 4 }));
      const n = nameOf(p.id);
      if (n) {
        const t = el("text", { x: p.x + p.w / 2, y: p.y + p.h / 2 + 0.5, "font-size": fitFont(n, p.w - 10, p.h * 0.62).toFixed(2) });
        t.textContent = n; g.append(t);
      }
      gPlaques.append(g);
    }
  }
  function renderLineage() {
    gLine.replaceChildren();
    if (!selected) return;
    const pts = chain(selected).map(centerOf).filter(Boolean);
    if (pts.length < 2) return;
    let d = `M${pts[0].x},${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], mx = (a.x + b.x) / 2;
      d += ` Q${mx},${a.y} ${b.x},${b.y}`;
    }
    gLine.append(el("path", { d }));
  }
  function renderStats() {
    const named = state.slots.filter((s) => nameOf(s.id)).length;
    $("stats").textContent = `${named} من ${state.slots.length} دائرة مسمّاة`;
  }
  function render() {
    computeSets(); renderSlots(); renderPlaques(); renderLineage(); renderStats();
    $("searchCount").textContent = query ? `${matchSet.size} نتيجة` : "";
  }

  // ---------- panel ----------
  const panel = $("panel"), body = $("panelBody");
  function select(id) {
    selected = id;
    render();
    if (!id) { panel.hidden = true; return; }
    panel.hidden = false;
    const p = person(id) || {};
    const plaque = isPlaque(id);
    const s = plaque ? null : slotById(id);
    const tone = s ? TONES[s.tone] || TONES.white : null;
    const f = fatherOf(id);
    const kids = childrenOf(id);
    const title = plaque ? `لوحة الجذع ${PLAQUES.findIndex((q) => q.id === id) + 1}` : (p.name ? esc(p.name) : "دائرة فارغة");
    let html = `<h2>${title}</h2>`;
    if (tone) html += `<div class="tone"><i style="background:${tone.color}"></i>${tone.label}</div>`;
    else html += `<div class="tone">الأجداد على الجذع، من الأقرب (أعلى) إلى الأقدم (أسفل)</div>`;
    html += `<label for="fName">الاسم</label><input id="fName" type="text" value="${esc(p.name)}" placeholder="اكتب الاسم">`;
    if (!plaque) {
      html += `<label>الأب</label><div class="father">
        ${f ? `<b>${esc(nameOf(f))}</b>` : `<span style="color:var(--muted)">غير محدد</span>`}
        <button id="pickFather">${f ? "تغيير" : "اختر من الشجرة"}</button>
        ${f ? `<button id="clearFather">إزالة</button>` : ""}
      </div>
      <div class="row">
        <div><label for="fBorn">الميلاد</label><input id="fBorn" type="text" value="${esc(p.born)}" placeholder="مثال: 1380هـ"></div>
        <div><label for="fDied">الوفاة</label><input id="fDied" type="text" value="${esc(p.died)}" placeholder="—"></div>
      </div>
      <label for="fNotes">ملاحظات</label><textarea id="fNotes" placeholder="معلومات إضافية">${esc(p.notes)}</textarea>`;
    }
    if (kids.length) html += `<label>الأبناء</label><div class="kids">${kids.map((k) => `<button data-go="${k}">${esc(firstName(k))}</button>`).join("")}</div>`;
    const ns = nasab(id);
    if (ns && ns.includes(" بن ")) html += `<div class="nasab">${esc(ns)}</div>`;
    html += `<div class="actions">`;
    if (p.name) html += `<button id="clearPerson" class="danger">مسح الاسم</button>`;
    if (editing && s) {
      html += `<select id="fTone">${Object.entries(TONES).map(([k, v]) => `<option value="${k}"${k === s.tone ? " selected" : ""}>${v.label}</option>`).join("")}</select>
        <button id="growSlot">أكبر</button><button id="shrinkSlot">أصغر</button>
        <button id="deleteSlot" class="danger">حذف الدائرة</button>`;
    }
    html += `</div>`;
    body.innerHTML = html;

    const upd = (key) => (ev) => {
      state.people[id] = { ...(person(id) || {}), [key]: ev.target.value };
      if (!Object.values(state.people[id]).some(Boolean)) delete state.people[id];
      save(); render();
      if (key === "name" && !plaque) body.querySelector("h2").textContent = ev.target.value || "دائرة فارغة";
    };
    $("fName").addEventListener("input", upd("name"));
    if (!plaque) {
      $("fBorn").addEventListener("input", upd("born"));
      $("fDied").addEventListener("input", upd("died"));
      $("fNotes").addEventListener("input", upd("notes"));
      $("pickFather").onclick = () => {
        if (!nameOf(id)) { flash("اكتب الاسم أولاً"); $("fName").focus(); return; }
        setPicking(true);
      };
      if ($("clearFather")) $("clearFather").onclick = () => { state.people[id].father = null; save(); select(id); };
    }
    body.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => select(b.dataset.go)));
    if ($("clearPerson")) $("clearPerson").onclick = () => {
      if (!confirm(`مسح "${p.name}"؟`)) return;
      delete state.people[id];
      for (const k in state.people) if (state.people[k].father === id) state.people[k].father = null;
      save(); select(id);
    };
    if ($("fTone")) {
      $("fTone").onchange = (ev) => { s.tone = ev.target.value; save(); select(id); };
      $("growSlot").onclick = () => { s.r = Math.min(30, s.r + 1); save(); render(); };
      $("shrinkSlot").onclick = () => { s.r = Math.max(5, s.r - 1); save(); render(); };
      $("deleteSlot").onclick = () => {
        state.slots = state.slots.filter((x) => x !== s);
        delete state.people[id];
        for (const k in state.people) if (state.people[k].father === id) state.people[k].father = null;
        save(); select(null);
      };
    }
    if (!p.name && !("ontouchstart" in window)) $("fName").focus();
  }
  $("closePanel").onclick = () => { setPicking(false); select(null); };

  function setPicking(on) {
    picking = on;
    document.body.classList.toggle("picking", on);
    hint(on ? "اضغط على دائرة الأب في الشجرة (أو على لوحة في الجذع)" : "");
  }
  function hint(text) { const h = $("hint"); h.textContent = text; h.hidden = !text; }
  let flashTimer;
  function flash(text) { hint(text); clearTimeout(flashTimer); flashTimer = setTimeout(() => hint(picking ? "اضغط على دائرة الأب في الشجرة (أو على لوحة في الجذع)" : (editing ? editHint : "")), 1800); }
  const editHint = "وضع التعديل: اسحب الدائرة لتحريكها، اضغط مكاناً فارغاً لإضافة دائرة";

  // ---------- toolbar ----------
  $("editMode").onclick = () => {
    editing = !editing;
    $("editMode").classList.toggle("on", editing);
    document.body.classList.toggle("editing", editing);
    hint(editing ? editHint : "");
    if (selected) select(selected); else render();
  };
  $("search").addEventListener("input", (e) => {
    query = e.target.value.trim(); render();
    if (query && matchSet.size === 1) { const id = [...matchSet][0]; focusOn(id); }
  });
  $("search").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && matchSet.size) { const id = [...matchSet][0]; focusOn(id); select(id); }
  });
  function focusOn(id) {
    const c = centerOf(id); if (!c) return;
    const w = Math.min(view.w, 320), h = view.h * (w / view.w);
    view = { x: c.x - w / 2, y: c.y - h / 2, w, h }; applyView();
  }
  $("zoomIn").onclick = () => zoomCenter(1.4);
  $("zoomOut").onclick = () => zoomCenter(1 / 1.4);
  $("zoomFit").onclick = fit;

  const titleEl = $("title");
  titleEl.textContent = state.title || "شجرة العائلة";
  document.title = titleEl.textContent;
  titleEl.addEventListener("input", () => { state.title = titleEl.textContent.trim(); document.title = state.title || "شجرة العائلة"; save(); });
  titleEl.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); titleEl.blur(); } });

  function download(name, blob) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  const fileBase = () => (state.title || "family-tree").replace(/[\\/:*?"<>|]/g, "").trim() || "family-tree";
  $("exportJson").onclick = () => download(fileBase() + ".json", new Blob([JSON.stringify(state, null, 1)], { type: "application/json" }));
  $("importJson").onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!Array.isArray(data.slots) || typeof data.people !== "object") throw new Error();
      state = data; state.nextSlot ||= state.slots.length + 1;
      titleEl.textContent = state.title || "شجرة العائلة";
      save(); select(null);
    } catch { alert("الملف غير صالح"); }
    e.target.value = "";
  };
  $("resetAll").onclick = () => {
    if (!confirm("مسح كل الأسماء وإرجاع الدوائر لوضعها الأصلي؟ احفظ ملفاً أولاً إن أردت الاحتفاظ بها.")) return;
    state = blank(); titleEl.textContent = state.title; save(); select(null);
  };
  $("printBtn").onclick = () => { const s = selected; select(null); const q = query; query = ""; render(); fit();
    setTimeout(() => { window.print(); query = q; select(s); }, 100); };

  // PNG at 3x resolution, names drawn the same way as on screen
  $("exportPng").onclick = () => {
    const scale = 3, box = FIT_BOX;
    const c = document.createElement("canvas");
    c.width = box.w * scale; c.height = box.h * scale;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
    ctx.setTransform(scale, 0, 0, scale, -box.x * scale, -box.y * scale);
    ctx.drawImage(baseImg, 0, 0, IMG_W, IMG_H);
    const fam = getComputedStyle(document.body).fontFamily;
    ctx.fillStyle = "#2b1d10"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = "rtl";
    for (const s of state.slots) {
      const n = firstName(s.id); if (!n) continue;
      ctx.font = `700 ${fitFont(n, s.r * 1.7, s.r * 0.75)}px ${fam}`; ctx.fillText(n, s.x, s.y + 0.5);
    }
    for (const p of PLAQUES) {
      const n = nameOf(p.id); if (!n) continue;
      ctx.font = `700 ${fitFont(n, p.w - 10, p.h * 0.62)}px ${fam}`; ctx.fillText(n, p.x + p.w / 2, p.y + p.h / 2 + 0.5);
    }
    try { c.toBlob((b) => download(fileBase() + ".png", b), "image/png"); }
    catch { alert("لحفظ الصورة افتح الملف family-tree.html (النسخة المجمّعة)"); }
  };

  // legend
  $("legend").innerHTML = Object.entries(TONES).filter(([k]) => k !== "white")
    .map(([, v]) => `<span><i style="background:${v.color}"></i>${v.label}</span>`).join("");

  // ---------- boot ----------
  const src = window.TREE_IMAGE_SRC || "assets/tree.png";
  const baseImg = new Image(); baseImg.src = src;
  const imgEl = $("treeImg");
  imgEl.setAttribute("href", src); imgEl.setAttribute("width", IMG_W); imgEl.setAttribute("height", IMG_H);
  window.addEventListener("resize", fit);
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") { if (picking) setPicking(false); else select(null); } });
  fit(); render();
})();
