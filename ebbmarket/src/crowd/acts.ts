import { mix, smooth } from '../player/motion';
import { toWorld } from '../world/street';
import { C } from './figure';
import type { ItemName } from './looks';
import type { Act, Person, Stop } from './person';

const W = (s: number, t: number, y: number) => { const [x, z] = toWorld(s, t); return { x, y, z }; };
/** 0 to 1 to 0 across a stretch of a cycle, with soft ends. */
const pulse = (u: number, a: number, b: number, soft = 0.12) => smooth(a, a + soft, u) * smooth(b, b - soft, u);

/** Hands and head while talking. Each gesture is held for a moment, then dropped for another. */
function chatter(p: Person, lively: number) {
  const w = p.fig.want, r = p.rng;
  if (p.turn(0.9, 3.4)) { const speaking = r.chance(0.55 * lively + 0.15); p.beat = speaking ? r.i(1, 7) : r.pick([0, 0, 8, 9, 10]); if (p.beat === 7) p.noise('laugh', 0.6); }
  const g = p.beat, wob = p.drift(1.1, 7), tap = Math.max(0, Math.sin(p.beatT * 9 + p.voice * 6)) * smooth(0, 0.3, p.beatT);
  p.talks.on = g >= 1 && g <= 6 ? 1 : 0;
  if (p.talks.on) { w[C.npit]! += 0.035 * tap; w[C.cpit]! += 0.02 * tap; }
  if (g === 1) p.hand(1, 0.05, 1.10 + 0.05 * wob + 0.03 * tap, 0.30, 0.15, -0.5, -0.1, 0.25);
  if (g === 2) p.hand(0, 0.07, 1.14 + 0.04 * wob + 0.03 * tap, 0.28, 0.15, -0.5, -0.1, 0.25);
  if (g === 3) { p.hand(0, 0.12, 1.02 + 0.04 * tap, 0.30, 0.2, -1.0, 0, 0.15); p.hand(1, 0.12, 1.02 + 0.04 * tap, 0.30, 0.2, -1.0, 0, 0.15); }
  if (g === 4) { p.hand(1, 0.02, 1.26 + 0.04 * tap, 0.40, 0.25, 0.7, 0, 0.9); w[C.cyaw]! += 0.10; }
  if (g === 5) { p.reach(0, 0.02, 1.10, 0.27, 0.3, -0.8, 0.05, 0.3); p.reach(1, -0.05, 1.15 + 0.045 * tap, 0.29, 0.35, 0.6, 0.3, 0.6); }
  if (g === 6) { p.hand(0, 0.16, 1.16, 0.20, 0.3, -1.1, -0.2, 0.2); p.hand(1, 0.16, 1.16, 0.20, 0.3, -1.1, -0.2, 0.2); w[C.crol]! += 0.05 * wob; w[C.nrol]! += 0.10; }
  if (g === 7) { w[C.cpit]! -= 0.12; w[C.npit]! -= 0.18; w[C.hy]! += 0.006 * Math.sin(p.beatT * 24) * Math.exp(-p.beatT); p.reach(1, -0.04, 1.08, 0.17, 0.35, 0.8, 0.2, 0.4); }
  if (g === 8) p.folded();
  if (g === 9) { p.hand(0, 0.085, 0.985, -0.015, 0.95, -1.0, 0.25, 0.5); }
  if (g === 10) { p.reach(1, -0.035, 1.385, 0.175, 0.4, -1.1, 0.2, 0.9); p.reach(0, -0.09, 1.10, 0.22, 0.5, -0.2, 0.6, 0.5); w[C.npit]! += 0.08; }
}

/** Two or three people passing the time. */
export function talk(cs: number, ct: number, lively = 0.8): Act {
  return (p) => {
    p.stand(); const others = p.around.people.filter((o) => o !== p && Math.hypot(o.spot.x - p.spot.x, o.spot.z - p.spot.z) < 1.9 && !o.way), who = others[Math.floor(p.t / (3.4 + 3.1 * p.voice) + p.voice * 9) % Math.max(1, others.length)];
    p.look = who ? who.fig.head : W(cs, ct, 1.5); chatter(p, lively);
  };
}

/** A buyer working on a price: pointing at the goods, counting it out, walking half away from it. */
export function haggle(goods: [number, number, number], keeper: () => Person | undefined): Act {
  const g = W(...goods);
  return (p) => {
    p.stand(); const w = p.fig.want, k = keeper(), u = p.t % 1e9;
    if (p.turn(1.2, 3.6)) { p.beat = p.rng.pick([0, 1, 2, 3, 4, 5, 6, 3, 2]); if (p.beat === 6) p.noise('laugh', 0.5); }
    p.look = p.beat === 1 || p.beat === 4 ? g : k ? k.fig.head : g; const tap = Math.max(0, Math.sin(u * 8.3));
    p.talks.on = p.beat === 2 || p.beat === 3 || p.beat === 5 ? 1 : 0;
    if (p.beat === 1) { p.hand(1, 0.02, 1.20 + 0.03 * tap, 0.44, 0.2, 0.6, 0, 0.95); w[C.cpit]! += 0.12; w[C.hz]! += 0.02; }
    if (p.beat === 2) { p.reach(0, 0.02, 1.08, 0.27, 0.3, -0.8, 0.05, 0.3); p.reach(1, -0.05, 1.13 + 0.05 * tap, 0.29, 0.35, 0.6, 0.3, 0.6); }
    if (p.beat === 3) { p.hand(0, 0.20, 1.15 + 0.04 * tap, 0.24, 0.35, -1.1, -0.2, 0.15); p.hand(1, 0.20, 1.15 + 0.04 * tap, 0.24, 0.35, -1.1, -0.2, 0.15); w[C.cpit]! -= 0.05; }
    if (p.beat === 4) { p.reach(1, -0.12, 0.98, 0.42, 0.1, 0.9, 0.2, 0.7); p.reach(0, 0.14, 0.98, 0.40, 0.1, 0.9, 0.2, 0.6); w[C.hpit]! += 0.12; w[C.cpit]! += 0.30; }
    if (p.beat === 5) { w[C.nyaw]! += 0.30 * Math.sin(p.beatT * 6.5) * Math.exp(-p.beatT * 0.8); p.hand(1, 0.02, 1.18, 0.33, 0.2, 0.9, -0.6, 0.1); }
    if (p.beat === 6) { p.hand(0, 0.085, 0.985, -0.015, 0.95, -1.0, 0.25, 0.5); p.hand(1, 0.085, 0.985, -0.015, 0.95, -1.0, 0.25, 0.5); w[C.cpit]! -= 0.10; }
  };
}

/** Behind the table: setting out stock, calling the price down the street, answering whoever stops. */
export function keep(buyer: () => Person | undefined): Act {
  let gx = 0;
  return (p) => {
    p.fixed = true; p.stand(); const w = p.fig.want, b = buyer(), r = p.rng, busy = !!b && !b.way && Math.hypot(b.fig.x - p.fig.x, b.fig.z - p.fig.z) < 3.8;
    if (p.turn(1.4, 4.4)) { p.beat = busy ? r.pick([2, 3, 4, 5, 3, 6, 0]) : r.pick([0, 0, 1, 1, 5, 6, 7]); gx = r.f(-0.26, 0.26); if (p.beat === 1 && r.chance(0.5)) p.noise('call', 0.8); if (p.beat === 0) p.noise('clink', 0.3); }
    const tap = Math.max(0, Math.sin(p.t * 7.7)), u = p.beatT; p.look = busy ? b!.fig.head : null; p.talks.on = busy && (p.beat === 2 || p.beat === 3) ? 1 : 0;
    if (p.beat === 0) { // Sets out stock on the table.
      const dip = 0.5 + 0.5 * Math.sin(u * 3.1); w[C.hpit]! += 0.14; w[C.cpit]! += 0.28; w[C.npit] = 0.45; p.look = null; w[C.nyaw] = gx; w[C.cyaw]! += gx * 0.5;
      p.reach(0, gx + 0.13, 0.99 + 0.07 * dip, 0.40, 0.2, 0.9, 0.2, 0.6); p.reach(1, gx - 0.13, 0.99 + 0.07 * (1 - dip), 0.42, 0.2, 0.9, 0.2, 0.6);
    }
    if (p.beat === 1) { p.reach(1, -0.075, 1.475, 0.165, 0.5, -0.7, 0.25, 0.3); w[C.npit] = -0.08; w[C.nyaw] = gx * 2.6; w[C.cpit]! -= 0.06; p.hand(0, 0.10, 1.00, 0.30, 0.3, 0.9, -0.3, 0.3); p.look = null; }
    if (p.beat === 2) { p.hand(0, 0.10, 1.08 + 0.04 * tap, 0.32, 0.2, -1.0, 0, 0.15); p.hand(1, 0.10, 1.08 + 0.04 * tap, 0.32, 0.2, -1.0, 0, 0.15); }
    if (p.beat === 3) { w[C.nyaw]! += 0.30 * Math.sin(u * 7) * Math.exp(-u * 0.7); p.folded(); }
    if (p.beat === 4) { p.hand(1, 0.0, 1.16, 0.42, 0.2, -0.9, 0, 0.3); p.hand(0, 0.08, 1.0, 0.36, 0.2, 1.0, -0.4, 0.2); w[C.cpit]! += 0.14; }
    if (p.beat === 5) { p.reach(0, 0.27, 0.985, 0.36, 0.1, 1.0, -0.6, 0.1); p.reach(1, -0.27, 0.985, 0.36, 0.1, 1.0, -0.6, 0.1); w[C.hpit]! += 0.10; w[C.cpit]! += 0.20; }
    if (p.beat === 6) p.folded();
    if (p.beat === 7) { const wave = Math.sin(u * 8); p.hand(1, 0.16 + 0.05 * wave, 1.50, 0.26, 0.6, -0.2, -0.1, 0.1); w[C.nyaw] = gx * 2; }
  };
}

/** Broom work: short pushes, a longer one to clear, then a few steps on. */
export function sweep(span: number): Act {
  let sx = 0, sz = 0, base: [number, number] | null = null, stroke = 0;
  return (p, dt) => {
    base ??= [p.spot.x, p.spot.z]; p.stand(); p.take('broom', { at: 'body', grips: [[0.006, 0.98, 0], [0, 1.30, 0]], wrap: true }); p.quiet = p.notice < 0.4;
    if (p.turn(4, 9)) { sx = p.rng.j(span); sz = p.rng.j(span * 0.45); p.facing += p.rng.j(0.7); }
    p.spot.x += (base[0] + sx - p.spot.x) * Math.min(1, dt * 0.8); p.spot.z += (base[1] + sz - p.spot.z) * Math.min(1, dt * 0.8);
    const w = p.fig.want, was = stroke; stroke += dt * mix(0.62, 0.92, 0.5 + 0.5 * p.drift(0.13, 8)) * p.fig.tempo; const u = stroke % 1, rest = pulse((p.t * 0.043 + p.voice) % 1, 0.86, 1, 0.03);
    if (Math.floor(stroke + 0.86) !== Math.floor(was + 0.86) && rest < 0.5) p.noise('broom', 0.6, [p.fig.x + Math.sin(p.fig.yaw) * 0.6, p.fig.y, p.fig.z + Math.cos(p.fig.yaw) * 0.6]);
    const x = mix(u < 0.38 ? mix(-0.30, 0.30, smooth(0, 0.38, u)) : mix(0.30, -0.30, smooth(0.38, 1, u)), 0.16, rest), up = (u > 0.42 ? 0.05 * Math.sin(((u - 0.42) / 0.58) * Math.PI) : 0) * (1 - rest);
    // Far enough out that the handle clears his chest and both hands show.
    p.holdAt(x * 0.9 + 0.05, 0.02 + up, mix(0.78, 0.52, rest) + 0.06 * Math.cos(u * 6.28), mix(-0.36, -0.14, rest), 0.2, x * 0.62 * (1 - rest) + 0.05);
    w[C.hyaw]! += x * 0.7; w[C.cyaw]! += x * 1.1; w[C.hx]! += x * 0.12; w[C.cpit]! += mix(0.24, 0.04, rest); w[C.hpit]! += 0.08 * (1 - rest); w[C.npit] = mix(0.42, 0.05, rest); w[C.nyaw] = x * 0.6;
    p.fig.free[0] = p.fig.free[1] = 0; p.fig.home[0]![1] = 0.12; p.fig.home[1]![1] = -0.12; p.fig.home[0]![0] = 0.14; p.fig.home[1]![0] = -0.14; p.reach(0, 0.05, 0.9, 0.3, 0.25, 0.6, 0.2, 1.45); p.reach(1, 0.0, 1.2, 0.2, 0.55, 0.3, 0.2, 1.45);
  };
}

/** Net over the knees, needle through, long pull, knot. */
export function mend(seat: number): Act {
  let u = 0, rate = 0.5;
  return (p, dt) => {
    p.sit(seat, 0.30); p.quiet = p.notice < 0.5; p.take('net', { at: 'body', grips: [null, null] }); p.holdAt(0, p.fig.want[C.hy]! + 0.075, 0.13);
    const was = Math.floor(u); u += dt * rate; if (Math.floor(u) !== was) rate = p.rng.f(0.30, 0.62); const k = u % 1, pull = pulse(k, 0.28, 0.74, 0.2), dip = pulse(k, 0.0, 0.26, 0.09), w = p.fig.want, h = w[C.hy]!;
    p.reach(0, 0.10 + 0.015 * p.drift(0.6, 3), h + 0.20 + 0.02 * dip, 0.30, 0.3, 0.9, 0.3, 0.9); p.reach(1, -0.05 - 0.30 * pull, h + 0.20 - 0.04 * dip + 0.26 * pull, 0.31 - 0.04 * pull, 0.3 + 0.3 * pull, 0.8 - 0.6 * pull, 0.2, 1.0);
    w[C.npit] = 0.55 - 0.14 * pull; w[C.nyaw] = -0.05 - 0.18 * pull; w[C.cyaw] = -0.10 * pull;
    if (pulse((p.t * 0.031 + p.voice) % 1, 0.9, 1, 0.03) > 0.4) { w[C.cpit]! -= 0.24; w[C.npit] = -0.05; w[C.nyaw] = 0.35; }
  };
}

/** On a bench: elbows on knees, back against the wall, a cup now and then. */
export function bench(seat: number, cup: boolean): Act {
  return (p) => {
    if (p.turn(3.5, 11)) p.beat = p.rng.pick(cup ? [0, 1, 2, 2, 3] : [0, 1, 1, 3, 4]);
    const g = p.beat, w = p.fig.want; p.sit(seat, g === 1 ? 0.52 : g === 0 ? 0.02 : 0.10); const h = w[C.hy]!; if (cup) p.take('cup', { at: 'right', grips: [null, null] });
    if (g === 0) { w[C.hpit] = -0.16; w[C.hz] = -0.02; p.fig.home[0]![1] = 0.56; p.fig.home[1]![1] = 0.50; }
    if (g === 1) { p.reach(0, 0.09, h + 0.13, 0.46, 0.5, 0.6, 0.2, 0.7); p.reach(1, -0.07, h + 0.14, 0.45, 0.5, 0.6, 0.1, 1.0); w[C.npit] = 0.10; }
    if (g === 2) { const sip = pulse((p.beatT * 0.2) % 1, 0.15, 0.55, 0.14); p.reach(1, -0.17 + 0.13 * sip, h + 0.24 + 0.30 * sip, 0.34 - 0.13 * sip, 0.3 + 0.2 * sip, 0.0, 0.1, 1.1); w[C.npit]! -= 0.20 * sip; }
    else if (cup) p.fig.want[C.r + 6] = 1.1;
    if (g === 3) { p.folded(); p.fig.want[C.l + 1]! -= 0.93 - h; p.fig.want[C.r + 1]! -= 0.93 - h; w[C.hpit] = -0.12; }
    if (g === 4) { w[C.nrol] = 0.16; w[C.npit] = 0.42; w[C.cpit] = 0.16; } // nodding off
  };
}

/** Dice on a barrel head. */
export function dice(seat: number, bs: number, bt: number, top: number, sitting: boolean): Act {
  const board = W(bs, bt, top);
  return (p) => {
    if (sitting) p.sit(seat, 0.22); else { p.fixed = true; p.stand(); p.fig.want[C.cpit]! += 0.22; p.fig.want[C.hpit]! += 0.08; }
    const w = p.fig.want, h = w[C.hy]!, lift = sitting ? 0 : 0.10; if (p.turn(1.6, 4.2)) p.beat = p.rng.pick([0, 0, 1, 2, 3, 4]); const u = p.beatT; p.look = board;
    p.reach(0, 0.16, h + 0.32 + lift * 0.2, 0.33, 0.35, 0.9, 0.2, 0.4);
    if (p.beat === 1) { const shake = u < 1.0, thr = smooth(1.0, 1.18, u); p.fig.quick = 1.9; p.reach(1, -0.12 + (shake ? 0.035 * Math.sin(u * 26) : 0), h + mix(0.52 + (shake ? 0.03 * Math.cos(u * 23) : 0), 0.44, thr), mix(0.24, 0.50, thr), 0.4, mix(-0.2, 1.1, thr), 0.1, mix(1.2, 0.1, thr)); if (u > 1.1 && u - 0.04 < 1.13) p.noise('dice', 0.8, [board.x, board.y, board.z]); }
    if (p.beat === 2) { p.hand(0, 0.16, h + 0.62, 0.24, 0.3, -1.1, -0.2, 0.2); p.hand(1, 0.16, h + 0.62, 0.24, 0.3, -1.1, -0.2, 0.2); w[C.cpit]! -= 0.24; w[C.npit]! -= 0.10; if (u < 0.05) p.noise('laugh', 0.8); }
    if (p.beat === 3) { p.reach(1, -0.04, h + 0.485, 0.18, 0.4, -1.1, 0.2, 0.9); w[C.cpit]! += 0.10; }
    p.talks.on = p.beat === 0 || p.beat === 2 ? 0.7 : 0;
  };
}

/** At the basin or the tub: scrub, wring, wipe the brow. */
export function wash(rim: number, ahead: number, low: boolean): Act {
  let u = 0;
  return (p, dt) => {
    p.fixed = true; p.stand(); p.quiet = p.notice < 0.4; const w = p.fig.want; if (p.turn(2.4, 6)) p.beat = p.rng.pick([0, 0, 0, 1, 2]);
    u += dt * (0.9 + 0.4 * p.drift(0.2, 5)); const a = u * 7.2, c = Math.cos(a), s = Math.sin(a), y = rim / p.fig.scale;
    if (low) { w[C.hy] = 0.66; w[C.hz] = -0.16; w[C.hpit] = 0.50; w[C.cpit] = 0.80; p.fig.home[0]![0] = 0.20; p.fig.home[1]![0] = -0.20; p.fig.home[0]![1] = 0.10; } else { w[C.hz] = -0.07; w[C.hpit] = 0.20; w[C.cpit] = 0.44; }
    w[C.npit] = 0.62; w[C.nyaw] = 0; p.fig.quick = 1.4;
    if (p.beat === 0) { p.reach(0, 0.085 + 0.02 * s, y + 0.10 + 0.05 * c, ahead + 0.05 * s, 0.35, 0.8, 0.4, 0.9); p.reach(1, -0.085 + 0.02 * s, y + 0.10 - 0.05 * c, ahead - 0.05 * s, 0.35, 0.8, 0.4, 0.9); w[C.cpit]! += 0.02 * c; if (Math.floor(u * 1.146) !== Math.floor((u - dt) * 1.146)) p.noise('splash', 0.35, [p.fig.x + Math.sin(p.fig.yaw) * ahead, p.fig.y + rim, p.fig.z + Math.cos(p.fig.yaw) * ahead]); }
    if (p.beat === 1) { const k = Math.sin(p.beatT * 3); p.reach(0, 0.11, y + 0.34, ahead - 0.04, 0.4, 0.6 + 0.7 * k, 0.2, 1.3); p.reach(1, -0.11, y + 0.34, ahead - 0.04, 0.4, 0.6 - 0.7 * k, 0.2, 1.3); w[C.cpit]! -= 0.16; }
    if (p.beat === 2) { w[C.hpit] = 0.05; w[C.cpit] = 0.08; w[C.npit] = 0; w[C.hy] = low ? 0.80 : 0.905; p.reach(1, -0.04, low ? 1.36 : 1.47, 0.165, 0.7, -0.8, 0.2, 0.5); p.reach(0, 0.18, y + 0.14, ahead - 0.12, 0.3, 1, 0.5, 0.3); }
  };
}

/** Hanging out washing: down to the basket, up to the line, along a little. */
export function pegs(line: number): Act {
  let u = 0, rate = 0.13, side = 0, base: [number, number] | null = null;
  return (p, dt) => {
    base ??= [p.spot.x, p.spot.z]; p.stand(); p.fig.free[0] = p.fig.free[1] = 0; const was = Math.floor(u); u += dt * rate; if (Math.floor(u) !== was) { rate = p.rng.f(0.10, 0.17); side = side > 0.1 ? p.rng.f(-0.45, -0.1) : p.rng.f(0.1, 0.45); }
    const k = u % 1, down = pulse(k, 0.0, 0.30, 0.13), up = pulse(k, 0.36, 0.98, 0.12), w = p.fig.want, y = line / p.fig.scale, fx = Math.sin(p.facing), fz = Math.cos(p.facing);
    p.spot.x = base[0] + fz * side; p.spot.z = base[1] - fx * side; p.take('cloth', { at: 'right', grips: [null, null] }); p.itemOn = k > 0.18 && k < 0.86; p.quiet = up > 0.5 || down > 0.5;
    w[C.hpit]! += 0.55 * down - 0.05 * up; w[C.cpit]! += 0.95 * down - 0.08 * up; w[C.hy]! -= 0.24 * down; w[C.hz]! -= 0.14 * down; w[C.npit] = 0.6 * down - 0.42 * up; w[C.nyaw] = 0.3 * down; w[C.cyaw]! += 0.35 * down;
    const peg = up * 0.03 * Math.sin(p.t * 5.3);
    p.reach(0, mix(0.20, 0.13, up) + 0.12 * down, mix(1.05, y - 0.10, up) - 0.62 * down + peg, mix(0.24, 0.26, up) + 0.16 * down, 0.35, mix(0.5, -0.1, up), 0, 0.9); p.reach(1, mix(-0.20, -0.13, up) + 0.20 * down, mix(1.05, y - 0.10, up) - 0.62 * down - peg, mix(0.24, 0.26, up) + 0.18 * down, 0.35, mix(0.5, -0.1, up), 0, 0.9);
    if (k > 0.86 && k - dt * rate <= 0.86) p.noise('flap', 0.5);
  };
}

/** Back to the wall, one foot up on it, watching the street. */
export function lean(raised: boolean): Act {
  return (p) => {
    p.fixed = true; p.stand(); const w = p.fig.want, h = p.fig.home; if (p.turn(6, 16)) p.beat = p.rng.pick([0, 0, 1, 2, 3]);
    w[C.hx] = 0.02 * p.drift(0.05, 1); w[C.hy] = 0.885; w[C.hz] = -0.06; w[C.hpit] = -0.16; w[C.cpit] = -0.10; w[C.hrol] = raised ? 0.05 : 0; w[C.npit] = 0.10; w[C.nyaw] = 0.55 * p.drift(0.045, 3);
    h[0]![1] = 0.26; h[0]![0] = 0.09; if (raised) { h[1]![1] = -0.13; h[1]![3] = 0.27; h[1]![4] = 0.55; h[1]![0] = -0.12; h[1]![2] = -0.1; } else h[1]![1] = 0.20;
    if (p.beat === 0) p.folded(); if (p.beat === 1) { p.hand(0, 0.06, 0.90, 0.09, 0.4, 0.2, 0.1, 0.8); p.hand(1, 0.06, 0.90, 0.09, 0.4, 0.2, 0.1, 0.8); }
    if (p.beat === 2) { p.reach(1, -0.05, 1.385, 0.175, 0.4, -1.1, 0.2, 0.9); p.reach(0, -0.09, 1.10, 0.22, 0.5, -0.2, 0.6, 0.5); } if (p.beat === 3) { p.folded(); w[C.npit] = 0.36; w[C.nyaw] = 0.1; }
  };
}

/** Round the brazier: palms out, rub them, turn the other side to it. */
export function warm(cs: number, ct: number, y: number): Act {
  const fire = W(cs, ct, y); let home = 0, set = false;
  return (p) => {
    if (!set) { set = true; home = p.facing; } p.stand(); const w = p.fig.want; if (p.turn(2.6, 8)) { p.beat = p.rng.pick([0, 0, 1, 2, 3, 4]); p.facing = home + (p.beat === 4 ? Math.PI * 0.8 * (p.voice > 0.5 ? 1 : -1) : p.rng.j(0.2)); }
    p.look = p.beat === 4 ? null : p.beat === 3 ? (p.around.people.find((o) => o !== p && Math.hypot(o.spot.x - fire.x, o.spot.z - fire.z) < 1.5)?.fig.head ?? fire) : fire; const rub = Math.sin(p.beatT * 13);
    if (p.beat === 0 || p.beat === 2) { p.hand(0, 0.0 + 0.02 * p.drift(0.3, 2), 1.02, 0.40, 0.2, 1.0, -0.75, 0.05); p.hand(1, 0.0 + 0.02 * p.drift(0.3, 4), 1.00, 0.41, 0.2, 1.0, -0.75, 0.05); w[C.cpit]! += 0.12; }
    if (p.beat === 1) { p.fig.quick = 1.8; p.reach(0, 0.05, 1.10, 0.30 + 0.04 * rub, 0.35, 0.1, 0.1, 0.15); p.reach(1, -0.05, 1.10, 0.30 - 0.04 * rub, 0.35, 0.1, 0.1, 0.15); w[C.cpit]! += 0.06; }
    if (p.beat === 3) { chatter(p, 0.9); } if (p.beat === 4) { p.reach(0, 0.07, 0.96, -0.20, 0.5, -0.6, -0.3, 0.2); p.reach(1, -0.07, 0.96, -0.20, 0.5, -0.6, -0.3, 0.2); }
  };
}

/** Arms on the parapet, looking out over the mud. */
export function gaze(top: number): Act {
  return (p) => {
    p.fixed = true; p.stand(); const w = p.fig.want, y = top / p.fig.scale; if (p.turn(5, 14)) p.beat = p.rng.pick([0, 0, 1, 2]);
    w[C.hz] = -0.20; w[C.hy] = 0.87; w[C.hpit] = 0.36; w[C.cpit] = 0.60; w[C.npit] = 0.06 + 0.1 * p.drift(0.05, 2); w[C.nyaw] = 0.5 * p.drift(0.04, 1); p.reach(0, 0.02, y + 0.05, 0.42, 0.7, 1.0, 0.1, 0.3); p.reach(1, -0.06, y + 0.07, 0.40, 0.7, 1.0, 0.1, 0.3); p.fig.home[0]![1] = -0.20; p.fig.home[1]![1] = -0.34;
    if (p.beat === 1) { w[C.cpit] = 0.40; p.reach(1, -0.06, 1.26, 0.38, 0.6, 0.3, 0.4, 0.8); w[C.npit] = 0.16; } if (p.beat === 2) { w[C.hpit] = 0.10; w[C.cpit] = 0.16; w[C.hz] = -0.08; p.reach(0, 0.26, y + 0.07, 0.28, 0.2, 1.0, -0.6, 0.1); p.reach(1, -0.26, y + 0.07, 0.28, 0.2, 1.0, -0.6, 0.1); }
  };
}

/** Driving oakum into a seam: a run of taps, a look along the plank, a shuffle on. */
export function caulk(): Act {
  let u = 0, rate = 1.7;
  return (p, dt) => {
    p.fixed = true; p.stand(); p.quiet = p.notice < 0.5; p.take('mallet', { at: 'right', grips: [null, null] }); const w = p.fig.want; if (p.turn(2.5, 6)) { p.beat = p.rng.pick([0, 0, 0, 1]); rate = p.rng.f(1.45, 2.0); }
    w[C.hy] = 0.70; w[C.hz] = -0.14; w[C.hpit] = 0.36; w[C.cpit] = 0.60; w[C.npit] = 0.50; p.fig.home[0]![1] = 0.26; p.fig.home[0]![0] = 0.17; p.fig.home[1]![1] = -0.22; p.fig.home[1]![0] = -0.17; p.fig.home[1]![4] = 0.5; p.fig.quick = 2.4;
    p.reach(0, 0.05, 0.64, 0.50, 0.3, 0.5, 0.1, 1.2); w[C.nyaw] = 0.12;
    if (p.beat === 0) { const was = u; u += dt * rate; const k = u % 1, hit = k < 0.24 ? smooth(0, 0.24, k) : 1 - smooth(0.24, 0.9, k); p.reach(1, -0.12, mix(0.98, 0.72, hit), mix(0.32, 0.42, hit), 0.55, 0.1, mix(-0.5, 0.35, hit), 1.3); w[C.cpit]! += 0.05 * hit; if (Math.floor(was + 0.74) !== Math.floor(u + 0.74)) p.noise('tap', 0.8, [p.fig.x + Math.sin(p.fig.yaw) * 0.5, p.fig.y + 0.65, p.fig.z + Math.cos(p.fig.yaw) * 0.5]); }
    else { p.reach(1, -0.24, 0.62, 0.22, 0.4, 0.3, 0.1, 1.3); p.reach(0, 0.10 + 0.14 * Math.sin(p.beatT * 1.7), 0.66, 0.50, 0.3, 0.9, 0.3, 0.2); w[C.nyaw] = 0.3 * Math.sin(p.beatT * 1.7); }
  };
}

const LOADS: Partial<Record<ItemName, (p: Person) => void>> = {
  crate: (p) => { p.take('crate', { at: 'body', grips: [[0.27, 0.05, 0.02], [-0.27, 0.05, 0.02]] }); p.holdAt(0, 0.98, 0.33, 0, 0, 0.02 * p.drift(0.3, 1)); p.fig.want[C.cpit]! -= 0.10; p.fig.want[C.hz]! += 0.02; },
  gourds: (p) => { p.take('gourds', { at: 'body', grips: [[0.27, 0.04, 0.02], [-0.27, 0.04, 0.02]] }); p.holdAt(0, 0.94, 0.34, 0.06, 0, 0.02 * p.drift(0.3, 1)); p.fig.want[C.cpit]! -= 0.12; },
  basket: (p) => { p.take('basket', { at: 'body', grips: [[0.20, 0.11, 0.05], [-0.20, 0.11, 0.05]] }); p.holdAt(0.02, 0.94, 0.29, 0.04, 0, 0); p.fig.want[C.cpit]! -= 0.06; },
  sack: (p) => { p.take('sack', { at: 'body', grips: [null, [0.16, -0.02, 0.10]] }); p.holdAt(-0.20, 1.52, -0.02, 0, -Math.PI / 2 + 0.12, 0.04); const w = p.fig.want; w[C.crol]! += 0.09; w[C.cpit]! += 0.16; w[C.nyaw]! += 0.10; w[C.nrol]! += 0.12; w[C.hrol]! -= 0.02; p.fig.want[C.r + 3] = 0.6; p.fig.want[C.r + 6] = 0.8; p.fig.free[1] = 0; },
  yoke: (p) => { p.take('yoke', { at: 'body', grips: [[0.40, 0.0, 0.02], [-0.40, 0.0, 0.02]] }); p.holdAt(0, 1.435, -0.075, 0, 0.05 * p.drift(0.3, 2), 0.02 * p.drift(0.5, 1)); const w = p.fig.want; w[C.cpit]! += 0.12; w[C.npit]! += 0.04; for (const c of [C.l, C.r]) { w[c + 3] = 0.8; w[c + 4] = 0.2; w[c + 6] = 1.2; } p.fig.free[0] = p.fig.free[1] = 0; },
  fishBasket: (p) => { p.take('fishBasket', { at: 'body', grips: [[0.27, 0.05, 0.04], null] }); p.holdAt(0, 1.705, -0.01, 0, 0.3, 0.012 * p.drift(0.4, 1)); const w = p.fig.want; w[C.cpit] = 0; w[C.npit] = 0; w[C.nrol] = 0; w[C.l + 3] = 0.7; w[C.l + 6] = 0.7; p.fig.free[0] = 0; p.quiet = true; },
  lantern: (p) => { p.take('lantern', { at: 'hang-right', grips: [null, null] }); p.hand(1, 0.08, 0.96, 0.14, 0.1, 0.2, 0, 1.3); p.fig.free[1] = 0.35; },
  pole: (p) => { p.take('pole', { at: 'body', grips: [null, [0, -0.30, 0]], wrap: true }); p.holdAt(-0.17, 1.44, -0.05, -1.05, 0.1, 0); p.fig.want[C.r + 3] = 0.2; p.fig.want[C.r + 6] = 1.2; p.fig.free[1] = 0; },
};

/** Somebody with somewhere to be. Walks to a stop, spends a while there, picks another. */
export function errand(load: ItemName | null, stops: Stop[], turnToPlan: (p: Person) => boolean): Act {
  let wait = 0;
  return (p, dt) => {
    p.stand(); const w = p.fig.want, r = p.rng;
    if (p.way) {
      w[C.cpit]! += 0.035; w[C.hyaw] = w[C.cyaw] = 0; w[C.nyaw]! *= 0.7; w[C.hx] = 0; w[C.hrol] = 0;
      if (p.walk(dt)) { wait = p.stop?.kind === 'rest' ? r.f(3, 7) : r.f(5, 15); p.beatEnd = 0; }
      else if (p.stuck > 1.6) { p.stuck = 0; p.way = null; if (p.stop?.by === p) p.stop.by = null; p.stop = null; wait = r.f(0.4, 1.6); }
    } else {
      wait -= dt; const s = p.stop;
      if (s) {
        p.facing = s.yaw; const at = { x: s.at[0], y: s.at[1], z: s.at[2] }; p.look = at;
        if (s.kind === 'browse' && !load) { if (p.turn(1.5, 4)) p.beat = r.pick([0, 1, 2, 3, 3]); if (p.beat === 1) { p.hand(1, 0, 1.12, 0.42, 0.2, 0.7, 0, 0.5); w[C.hpit]! += 0.10; w[C.cpit]! += 0.24; } if (p.beat === 2) { p.reach(0, 0.07, 1.20, 0.26, 0.3, -0.5, 0.1, 0.7); p.reach(1, -0.07, 1.20, 0.26, 0.3, -0.5, 0.1, 0.7); w[C.npit] = 0.35; p.look = null; } if (p.beat === 3) { p.reach(1, -0.035, 1.385, 0.175, 0.4, -1.1, 0.2, 0.9); p.reach(0, -0.09, 1.10, 0.22, 0.5, -0.2, 0.6, 0.5); } }
        if (s.kind === 'chat' && !load) chatter(p, 0.8);
      }
      if (wait <= 0 && turnToPlan(p)) {
        const [s0] = p.street(), open = stops.filter((q) => !q.by && q !== s && Math.abs(q.s - s0) > 5 && Math.abs(q.s - s0) < 34), q = open.length ? r.pick(open) : null, ok = q && p.around.nav.way(p.fig.x, p.fig.z, q.s, q.t, p.lane * (q.s > s0 ? 1 : -1));
        if (q && ok) { if (s) s.by = null; q.by = p; p.stop = q; p.way = ok; p.leg = 1; p.speed = 0; p.pace = r.f(1.02, 1.42) * (load === 'yoke' || load === 'sack' ? 0.86 : load ? 0.94 : 1) * (p.outfit.name === 'gran' ? 0.72 : 1); }
        else wait = r.f(0.8, 2.5);
      }
    }
    if (load) LOADS[load]!(p);
    else if (p.way && Math.sin(p.voice * 40) > 0.6) { p.reach(0, 0.04, 0.95, -0.19, 0.5, -0.4, 0, 0.7); p.reach(1, -0.03, 0.93, -0.20, 0.5, -0.4, 0, 0.7); p.fig.free[0] = p.fig.free[1] = 0; } // hands behind the back
  };
}
