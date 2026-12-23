import type { Plan } from '../front/mosaic';
import { links } from '../dungeon/web';

const X = 21, Y = 17, NS = 'http://www.w3.org/2000/svg';
/** The house in thin printed lines, under the goal: where she is, where she has been, what else is open. Tapped, it is the map. */
export function drawWeb(svg: SVGElement, p: Plan) {
  const at = (id: Parameters<Plan['knows']>[0]): [number, number] => { const s = p.web.get(id)!; return [9 + s.col * X, 9 + s.row * Y]; }, make = (tag: string, cls: string, a: Record<string, number>) => { const e = document.createElementNS(NS, tag); e.setAttribute('class', cls); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v.toFixed(1)); return e; }, out: SVGElement[] = [];
  for (const [a, b] of links(p.web)) { const sa = p.seen.includes(a), sb = p.seen.includes(b); if (!sa && !sb) continue; const [x0, y0] = at(a), [x1, y1] = at(b), d = Math.hypot(x1 - x0, y1 - y0), u = (x1 - x0) / d * 5.5, v = (y1 - y0) / d * 5.5; out.push(make('line', `${sa && sb ? 'went' : ''}${p.web.get(a)!.on === b ? '' : ' aside'}`, { x1: x0 + u, y1: y0 + v, x2: x1 - u, y2: y1 - v })); }
  for (const s of p.web.values()) { if (!p.knows(s.id)) continue; const [x, y] = at(s.id), been = p.seen.includes(s.id), R = p.rooms.get(s.id)!; if (s.id === p.at) out.push(make('circle', 'ring', { cx: x, cy: y, r: 6.6 })); out.push(make('circle', `${been ? 'been' : 'heard'}${s.id === p.at ? ' here' : ''}${been && R.foes ? ' foes' : ''}`, { cx: x, cy: y, r: s.id === 'drain' ? 4.6 : 3.5 })); }
  svg.replaceChildren(...out);
}
