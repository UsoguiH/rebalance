/** Where she can go by chart. `at` and `look` are street coordinates (metres along, metres across); `seal` is the mark printed on the chart. */
export interface Place { id: string; name: string; short: string; tell: string; at: [number, number]; look: [number, number]; seal: [number, number]; side: -1 | 1; shut?: string; door?: [number, number] }
/** The two lines the chart was drawn with (tools/chart/chart.py): street metres to a point on the paper, 0 to 1. */
export function onChart(s: number, t: number): [number, number] { const b = Math.max(0, s - 12), k = -0.0052 * b, l = Math.hypot(1, k); return [(846 + (-0.0026 * b * b + t / l) * 30) / 1536, (1790 + (-s + (t * k) / l) * 30) / 2280]; }
const on = (s: number, t: number) => onChart(s, t);
export const PLACES: Place[] = [
  { id: 'marrow', name: 'Old Marrow', short: 'Old Marrow', tell: 'The way down, into the bones of the great beast. Hunters only.', at: [3.5, 0.5], look: [5.5, 3.4], seal: on(5.45, 7.2), side: -1 },
  { id: 'home', name: 'Venn & Daughter', short: 'Home', tell: 'Your shop. What comes up from below is cleaned and sold here.', at: [-1.2, 0.5], look: [1.6, 3.5], seal: on(1.4, 7), side: -1 },
  { id: 'forge', name: 'The Forge', short: 'Forge', tell: 'Under the net loft. Poles straightened, blades given an edge.', at: [27.6, -0.6], look: [26.9, 3.6], seal: on(25.7, 7), side: 1, shut: 'The fires are not lit yet', door: [26.9, 3.3] },
  { id: 'witch', name: 'The Saltwitch', short: 'Saltwitch', tell: 'Above the lantern glass. She makes you stronger, and gives things away for a price.', at: [12.6, 0.3], look: [14.5, 3.5], seal: on(14.45, 7), side: -1, shut: 'Nobody answers. Not yet', door: [14.5, 3.3] },
  { id: 'bridge', name: 'The Footbridge', short: 'Footbridge', tell: 'Tower on one side, net loft on the other. The far end of Saltside.', at: [18.2, 0.2], look: [25, 0], seal: on(24.2, -0.1), side: -1 },
  { id: 'fire', name: 'The Soup Fire', short: 'Soup fire', tell: 'Where the quay crews warm their hands and trade news.', at: [18.6, -0.9], look: [21.4, -3.2], seal: on(19.4, -8.4), side: -1 },
  { id: 'parapet', name: 'The Parapet', short: 'Parapet', tell: 'The whole basin, dry to the gates.', at: [7.0, -4.3], look: [7.8, -14], seal: on(7.45, -8.4), side: -1 },
];
