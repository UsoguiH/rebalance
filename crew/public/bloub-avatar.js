// <crew-bloub>: Crew's member avatar, drawn by the bloub engine (vendor/bloub.js, MIT,
// https://github.com/jeremy-prt/bloub). The SVG structure below follows bloub's own
// BloubBot.vue template one-to-one (mask with eye holes, paper underlay, orbit arcs in
// two halves, particles, notification dot); only the Vue bindings became string output.
//
// state is any bloub state, or "busy" for the working motion below.
// Usage: <crew-bloub key="agent-id:place" state="idle" ink="#e06c47" shape="cercle"
//          expression="neutre" paper="#1a1a1a" size="40"></crew-bloub>
// Elements that share a `key` share one engine, so re-rendered markup keeps animating
// smoothly instead of restarting.
import { BotEngine, SHAPE_BY_ID, EXPRESSION_BY_ID, STATE_BY_ID, RAYON, DEMI_VIEWBOX, NOTIF_BLUE, mixHex } from './vendor/bloub.js';

const R = RAYON, VB = DEMI_VIEWBOX;
const engines = new Map();   // key -> { engine, clock, state, shape, expression, lastSeen }
const live = new Set();      // connected elements
const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
let raf = 0, last = 0, uidSeq = 0;

function entry(key, state, shape, expression) {
  let e = engines.get(key);
  if (!e) {
    const engine = new BotEngine(R, STATE_BY_ID.has(state) ? state : 'idle', SHAPE_BY_ID.get(shape)?.radii ?? null, EXPRESSION_BY_ID.get(expression) ?? null);
    e = { engine, clock: Math.random() * 2, state, shape, expression };
    engines.set(key, e);
  }
  return e;
}

function dotAttrs(dot, ink, paper) {
  const fill = dot.color ?? (dot.depth === undefined ? ink : mixHex(paper, ink, dot.depth));
  if (dot.d) return `<path fill="${fill}" opacity="${dot.opacity}" d="${dot.d}" transform="translate(${dot.x} ${dot.y}) rotate(${dot.rot ?? 0}) scale(${R})"/>`;
  return `<circle fill="${fill}" opacity="${dot.opacity}" cx="${dot.x}" cy="${dot.y}" r="${dot.r}"/>`;
}

function svgFor(frame, ink, paper, uid, size, xf = '') {
  const maskId = `bm-${uid}`;
  const eyes = frame.eyes.map(eye => `<path d="${eye.d}" transform="${eye.matrix}" opacity="${eye.alpha}" fill="#000"/>`).join('');
  const notch = frame.notch ? `<circle cx="${frame.notch.x}" cy="${frame.notch.y}" r="${frame.notch.r}" fill="#000"/>` : '';
  const grads = frame.arcs.map(arc => `<linearGradient id="${uid}-${arc.id}" gradientUnits="userSpaceOnUse" x1="${arc.grad.x1}" y1="${arc.grad.y1}" x2="${arc.grad.x2}" y2="${arc.grad.y2}">${arc.grad.stops.map((c, i) => `<stop offset="${i / (arc.grad.stops.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`).join('');
  const arcs = half => frame.arcs.map(arc => `<path d="${arc[half]}" stroke="url(#${uid}-${arc.id})" stroke-width="${arc.width}" opacity="${arc.opacity}"/>`).join('');
  const dots = frame.dots.map(d => dotAttrs(d, ink, paper)).join('');
  return `<svg width="${size}" height="${size}" viewBox="${-VB} ${-VB} ${VB * 2} ${VB * 2}" aria-hidden="true">`
    + (xf ? `<g transform="${xf}">` : '')
    + `<defs><mask id="${maskId}" maskUnits="userSpaceOnUse" x="${-VB}" y="${-VB}" width="${VB * 2}" height="${VB * 2}"><path d="${frame.bodyPath}" fill="#fff"/>${eyes}${notch}</mask>${grads}</defs>`
    + `<g fill="none" stroke-linecap="round">${arcs('back')}</g>`
    + (frame.dotsBehind ? `<g>${dots}</g>` : '')
    + `<g opacity="${frame.bodyAlpha}"><path d="${frame.bodyPath}" fill="${paper}"/><g mask="url(#${maskId})"><rect x="${-VB}" y="${-VB}" width="${VB * 2}" height="${VB * 2}" fill="${ink}"/></g></g>`
    + (frame.dotsBehind ? '' : `<g>${dots}</g>`)
    + (frame.notif ? `<circle cx="${frame.notif.x}" cy="${frame.notif.y}" r="${frame.notif.r}" fill="${NOTIF_BLUE}"/>` : '')
    + `<g fill="none" stroke-linecap="round">${arcs('front')}</g>` + (xf ? '</g>' : '') + '</svg>';
}

// "busy": the working motion from the Grok Bot app (frames pulled with ffmpeg from a screen
// recording). The body keeps turning back and forth and wobbles, the eyes dart to a new
// spot about once a second and hold there, and now and then it squashes as if it hops.
// The engine stays in its own idle state (blinks, eye fitting per shape); the darts go
// through its public setLook, the turn and squash are a transform on the drawn SVG.
const DARTS = [[0, 0], [-20, 12], [18, 10], [16, -12], [-16, -8], [-22, 2], [8, 16]];
function busyStep(e) {
  const k = e.busyK;
  if (e.busy && e.clock >= (e.nextDart || 0)) {
    let i; do { i = Math.floor(Math.random() * DARTS.length); } while (i === e.dart);
    e.dart = i;
    const [yaw, pitch] = DARTS[i];
    e.engine.setLook({ yaw, pitch, mix: 1, spin: 0, wander: 0.5 }, e.clock, 0.2);
    e.nextDart = e.clock + 0.75 + Math.random() * 0.8;
  }
  if (!k) return '';
  const t = e.clock;
  const turn = (9 * Math.sin(t * 2.6) + 4 * Math.sin(t * 6.1 + 1.3)) * k;
  const w = Math.sin(t * 9.5) * 0.03;
  const hopP = (t % 2.8) / 2.8, hop = hopP > 0.9 ? Math.sin((hopP - 0.9) / 0.1 * Math.PI) : 0;
  const sx = 1 + (w + hop * 0.09) * k, sy = 1 - (w + hop * 0.13) * k;
  return `translate(0 ${(hop * 0.05 * R * k).toFixed(2)}) rotate(${turn.toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)})`;
}
function tick(ms) {
  raf = live.size && !reduce ? requestAnimationFrame(tick) : 0;
  const dt = last ? Math.min((ms - last) / 1000, 0.064) : 0;
  last = ms;
  if (document.hidden) return;
  const advanced = new Set();
  for (const el of live) {
    const e = el._e;
    if (!e) continue;
    if (!advanced.has(e)) {
      e.clock += dt; advanced.add(e);
      e.busyK = Math.max(0, Math.min(1, (e.busyK || 0) + (e.busy ? dt : -dt) / 0.35));
      e.xf = busyStep(e);
    }
    if (el._visible === false) continue;
    // Small avatars redraw at ~30 fps; that's plenty at that size and halves the work.
    if (el._size < 36 && (el._frameSkip = !el._frameSkip)) continue;
    el._draw();
  }
}
function start() { if (!raf && !reduce) { last = 0; raf = requestAnimationFrame(tick); } }

const io = typeof IntersectionObserver === 'function' ? new IntersectionObserver(items => {
  for (const it of items) it.target._visible = it.isIntersecting;
}) : null;

// bloub punches the eyes out of the body and fills behind them with the page colour, so
// find the colour actually behind this avatar.
function surfaceColor(el) {
  for (let n = el.parentElement; n; n = n.parentElement) {
    const c = getComputedStyle(n).backgroundColor;
    const m = c && c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
    if (m && (m[4] === undefined || Number(m[4]) > 0.5)) return '#' + [m[1], m[2], m[3]].map(v => Math.round(Number(v)).toString(16).padStart(2, '0')).join('');
  }
  return '#1a1a1a';
}
class CrewBloub extends HTMLElement {
  static get observedAttributes() { return ['state', 'ink', 'shape', 'expression', 'paper', 'size']; }
  connectedCallback() {
    this._uid = 'b' + (++uidSeq).toString(36);
    this._bind();
    live.add(this); io?.observe(this);
    this._draw();
    start();
  }
  disconnectedCallback() { live.delete(this); io?.unobserve(this); }
  attributeChangedCallback() { if (this._e) { this._bind(); this._draw(); } }
  _bind() {
    const key = this.getAttribute('key') || this._uid;
    const want = this.getAttribute('state') || 'idle';
    const state = want === 'busy' ? 'idle' : want;
    const shape = this.getAttribute('shape') || 'cercle';
    const expression = this.getAttribute('expression') || 'neutre';
    const e = entry(key, state, shape, expression);
    if (e.state !== state && STATE_BY_ID.has(state)) { e.engine.setState(state, e.clock); e.state = state; }
    if (e.shape !== shape) { e.engine.setShape(SHAPE_BY_ID.get(shape)?.radii ?? null, e.clock); e.shape = shape; }
    if (e.expression !== expression) { e.engine.setExpression(EXPRESSION_BY_ID.get(expression) ?? null, e.clock); e.expression = expression; }
    if (want === 'busy' && !e.busy) { e.busy = true; e.nextDart = 0; }
    else if (want !== 'busy' && e.busy) { e.busy = false; e.engine.setLook(null, e.clock, 0.3); }
    this._e = e;
    this._ink = this.getAttribute('ink') || '#0a0a0c';
    const paper = this.getAttribute('paper');
    this._paper = /^#[0-9a-f]{6}$/i.test(paper || '') ? paper : (this._autoPaper ||= surfaceColor(this));
    this._size = Number(this.getAttribute('size')) || 40;
  }
  _draw() {
    const frame = this._e.engine.sample(this._e.clock);
    this.innerHTML = svgFor(frame, this._ink, this._paper, this._uid, this._size, this._e.xf || '');
  }
}
if (!customElements.get('crew-bloub')) customElements.define('crew-bloub', CrewBloub);

/** Shapes and rest expressions bloub offers, for pickers. */
export const BLOUB_SHAPES = ['cercle', 'galet', 'squircle', 'capsule', 'triangle', 'hexagone', 'nuage', 'goutte'];
export const BLOUB_EXPRESSIONS = ['neutre', 'attentif', 'surpris', 'excite', 'heureux', 'hilare', 'colere', 'triste', 'effraye', 'mefiant', 'confus', 'curieux', 'fier', 'timide', 'blase', 'somnolent'];
