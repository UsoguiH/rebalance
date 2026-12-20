/* Scroll-driven film: every frame of the transition is a still image in
 * seq/<layout>/<frame>.webp, and the scroll position chooses which one shows.
 * Nothing plays by itself.
 *
 * sequence-data.js (window.sequence) lists, for each layout, the image used by
 * each of the 360 film frames (held frames reuse an image) and the rectangle of
 * the stage the image covers. Mobile images keep only the centre strip that a
 * phone shows; the stage still uses the 1280 × 1680 design coordinates.
 *
 * All images of the active layout are downloaded in film order as soon as the
 * page opens. They are decoded off the main thread (createImageBitmap) into a
 * small cache around the scroll position; while a frame is still decoding the
 * nearest decoded frame is shown, so fast flings never stall. */
'use strict';
window.Sequence = window.sequence && (() => {
  const {type, layouts, start} = window.sequence;
  const CAPACITY = 36, AHEAD = 14, DECODING = 4, DOWNLOADING = 6;
  const blobs = new Map(), downloads = new Map(), cache = new Map(), pending = new Set();
  let layout = null, ctx = null, canvas = null, want = 0, direction = 1, shownKey = null;

  const keyOf = (name, n) => {
    const id = layouts[name]?.map[n];
    return id == null ? null : 'seq/' + name + '/' + id + '.webp';
  };
  function bytes(url) {
    const text = atob(url.slice(url.indexOf(',') + 1)), out = new Uint8Array(text.length);
    for (let i = 0; i < text.length; i++) out[i] = text.charCodeAt(i);
    return out;
  }
  // Encoded image bytes: embedded in a single-file build, else fetched.
  function blob(key) {
    if (blobs.has(key)) return Promise.resolve(blobs.get(key));
    if (window.files?.[key]) {
      const b = new Blob([bytes(window.files[key])], {type});
      blobs.set(key, b);
      return Promise.resolve(b);
    }
    if (!downloads.has(key)) {
      downloads.set(key, fetch(key).then(r => {
        if (!r.ok) throw Error(key + ' ' + r.status);
        return r.blob();
      }).then(b => { blobs.set(key, b); return b; }, e => { downloads.delete(key); throw e; }));
    }
    return downloads.get(key);
  }
  // Download every image of a layout in film order, a few at a time.
  function download(name) {
    if (window.files || !layouts[name]) return;
    const keys = [...new Set(layouts[name].map.slice(start).map(id => 'seq/' + name + '/' + id + '.webp'))];
    let i = 0;
    const next = () => {
      if (i >= keys.length) return;
      blob(keys[i++]).catch(() => {}).then(next);
    };
    for (let k = 0; k < DOWNLOADING; k++) next();
  }
  async function decode(key) {
    const b = await blob(key);
    if (window.createImageBitmap) return createImageBitmap(b);
    const img = new Image();
    img.src = URL.createObjectURL(b);
    await img.decode();
    return img;
  }
  function request(key) {
    if (!key || cache.has(key) || pending.has(key) || pending.size >= DECODING) return;
    pending.add(key);
    decode(key).then(bitmap => {
      pending.delete(key);
      if (!key.startsWith('seq/' + layout + '/')) { bitmap.close?.(); return; }
      cache.set(key, bitmap);
      evict();
      paint();
    }, () => pending.delete(key));
  }
  function evict() {
    if (cache.size <= CAPACITY) return;
    const keep = new Set();
    for (let d = -AHEAD; d <= AHEAD; d++) keep.add(keyOf(layout, want + d));
    for (const [key, bitmap] of cache) {
      if (cache.size <= CAPACITY) break;
      if (keep.has(key)) continue;
      cache.delete(key);
      bitmap.close?.();
    }
  }
  function nearest() {
    const length = layouts[layout].map.length;
    for (let d = 1; d < length; d++) {
      for (const n of [want - d * direction, want + d * direction]) {
        const key = keyOf(layout, n);
        if (key && cache.has(key)) return key;
      }
    }
    return null;
  }
  function paint() {
    if (!ctx) return;
    const key = keyOf(layout, want);
    // The exact frame first, then the frames the scroll is heading into.
    request(key);
    for (let d = 1; d <= AHEAD; d++) {
      request(keyOf(layout, want + d * direction));
      if (d <= AHEAD / 3) request(keyOf(layout, want - d * direction));
    }
    const show = cache.has(key) ? key : nearest();
    if (!show || show === shownKey) return;
    const bitmap = cache.get(show);
    cache.delete(show); cache.set(show, bitmap);
    const [x, y, w, h] = layouts[layout].rect;
    if (w < canvas.width || h < canvas.height) {
      ctx.fillStyle = layouts[layout].fill || '#000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(bitmap, x, y, w, h);
    shownKey = show;
  }
  function use(name) {
    if (layout === name) return;
    layout = name;
    for (const bitmap of cache.values()) bitmap.close?.();
    cache.clear();
    shownKey = null;
    download(name);
  }
  return {
    scene(stage, name) {
      use(name);
      canvas = stage;
      ctx = canvas.getContext('2d', {alpha: false});
      shownKey = null;
      return {
        draw(n) {
          const next = Math.max(0, Math.min(layouts[layout].map.length - 1, n | 0));
          if (next !== want) direction = next > want ? 1 : -1;
          want = next;
          paint();
        }
      };
    },
    // Start downloading and decode the first frames of the rise while the hero is idle.
    warm(name) {
      use(name);
      want = start;
      for (let d = 0; d < AHEAD; d++) request(keyOf(name, start + d));
    },
    has: name => !!layouts[name]
  };
})();
