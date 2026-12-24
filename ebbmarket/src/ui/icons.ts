/** White cut-out drawings in a square of 48. `K` marks a line cut into a shape, `L` a line of its own. */
const K = 'fill="none" stroke="#28221d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"', L = 'fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"', T = (d: string) => `<g transform="rotate(40 24 24)">${d}</g>`, p = (d: string, a = '') => `<path d="${d}" ${a}/>`, o = (x: number, y: number, r: number, a = '') => `<circle cx="${x}" cy="${y}" r="${r}" ${a}/>`;
export const ICON: Record<string, string> = {
  kettle: p('M12 20h21l4 6-3 13H11L8 27Zm22 4 9-7 2 3-8 10Z') + p('M13 19c0-15 19-15 19 0', L) + p('M10 27h25M13 33h19', K),
  float: o(24, 25, 15) + p('M11 18c8 7 18 7 26 0M10 30c9-6 19-6 28 0M24 10c-7 9-7 21 0 30M24 10c7 9 7 21 0 30', K) + p('M20 10V5h8v5', L),
  plate: p('M24 5C36 6 44 16 43 29l-9 11-10 3-10-3-9-11C4 16 12 6 24 5Z') + p('M24 41 24 13M24 41 14 15M24 41 34 15M24 41 7 25M24 41 41 25', K) + o(18, 24, 2.4, 'fill="#28221d"') + o(31, 29, 3, 'fill="#28221d"'),
  bell: T(p('M20 6h8v5c7 2 9 8 9 17l4 7H7l4-7c0-9 2-15 9-17Z') + p('M11 29h26', K) + o(24, 39, 4)),
  tap: T(p('M19 3h10v11H19ZM17 16h14v13H17ZM14 31h20v14H14Z') + p('M14 36h20M17 25h14', K)),
  scent: T(p('M8 14h32v26H8Z') + p('M18 13V8h12v5', L) + p('M24 20v14M17 27h14', 'fill="none" stroke="#28221d" stroke-width="4"')),
  basin: p('M5 25C8 12 17 7 24 7s16 5 19 18l-9 3H14ZM6 30l9 3h18l9-3c-2 8-9 12-18 12S8 38 6 30Z') + p('M24 9v14M15 11l4 13M33 11l-4 13', K) + o(24, 28, 5.2, 'stroke="#28221d" stroke-width="2"'),
  linen: p('M7 13 34 7l8 6v23l-27 6-8-6Z') + p('M7 13l8 6 27-6M15 19v23M15 27l27-6M15 34l27-6', K),
  ledger: T(p('M10 6h26l3 3v31l-3 2H10Z') + p('M16 6v36M22 15h11M22 21h11', K) + p('M39 20h5M39 28h5', L)),
  glass: T(o(24, 13, 9) + p('M21 21h6v20h-6Z') + o(24, 13, 5, K) + p('m24 13 3-3M18 44h12', L)),
  clock: o(24, 26, 15) + o(24, 26, 11, K) + p('M24 18v8l6 4', K) + p('M24 10V5M13 14 9 10M35 14l4-4', L),
  jar: p('M18 5h12v6l-2 2c8 4 10 10 10 16 0 7-4 11-8 14H18c-4-3-8-7-8-14 0-6 2-12 10-16l-2-2Z') + p('M12 24h24M11 31h26M18 11h12', K),
  lamp: p('M6 25c6 0 8 2 12 2h20l6-5-3 12-8 5H18C11 39 9 31 6 25Z') + p('M40 24c5-8-6-13-9-4', L) + p('M12 21c-5-4-1-8 0-13 5 5 5 10 0 13Z') + p('M16 32h20', K),
  boat: p('M5 31h38l-6 11H12Z') + p('M23 5v24M20 9 8 27h12ZM26 8l13 19H26Z') + p('M23 5v26', L) + p('M10 36h29', K),
  pipe: T(p('M14 5h20c3 13-2 28-10 40C16 33 11 18 14 5Z') + p('M16 12c5 3 11 3 16 0M20 18c0 8 1 13 4 18', K)),
  tongue: o(24, 24, 11) + p('M17 21a8 8 0 0 1 6-5', K) + p('M7 24a17 17 0 0 1 10-15M41 24a17 17 0 0 1-10 15M41 20a17 17 0 0 0-6-9M7 28a17 17 0 0 0 6 9', L),
  skin: p('M12 6c8 4 16 4 24 0l3 9-4 9 5 10-4 9c-8-4-16-4-24 0l-4-9 5-10-4-9Z') + o(20, 16, 2.6, K) + o(29, 21, 3, K) + o(21, 28, 3, K) + o(30, 33, 2.4, K),
  fang: p('M6 12c5-5 12-3 13 3 3 12 11 17 24 17-16 11-32 4-37-13-1-3-1-5 0-7Z') + p('M8 19c4 1 8 0 11-3M12 27c4 0 7-2 9-6', K),
  claw: p('M5 40C5 25 9 13 19 6c-4 12-4 21-4 32ZM18 41c0-15 4-25 14-31-4 11-5 19-5 29ZM30 41c0-11 4-19 13-24-4 9-4 15-4 23Z') + p('M7 34h7M20 35h6M32 35h6', K),
  urchin: o(24, 24, 9) + p('M24 24V4M24 24v20M24 24H4M24 24h20M24 24 10 10M24 24l14 14M24 24 38 10M24 24 10 38M24 24 16 5M24 24l8 19M24 24 43 16M24 24 5 32M24 24 32 5M24 24l-8 19M24 24 5 16M24 24l19 8', 'fill="none" stroke="currentColor" stroke-width="1.7"'),
  valve: T(p('M24 6c12 0 19 10 18 21L29 38h-3v5h-4v-5h-3L6 27C5 16 12 6 24 6Z') + p('M24 36V10M21 36 13 13M27 36l8-23M18 35 7 24M30 35l11-11', K)),
  pearl: o(24, 19, 12) + p('M17 16a8 8 0 0 1 6-5', K) + p('M5 28c5 5 12 7 19 7s14-2 19-7c-1 10-9 15-19 15S6 38 5 28Z') + p('M24 37v5M15 36l-3 4M33 36l3 4', K),
  tusk: p('M4 29c3-7 11-6 13-1 5 7 18 6 27-20 2 20-8 34-23 34C11 42 4 36 4 29Z') + p('M8 37c5-1 9-4 10-9M18 41c4-2 6-5 7-9M30 38c1-3 1-5 0-8', K),
  crown: p('M24 3c2 6 3 11 4 14 5 0 10 0 17 2-5 4-9 7-12 9 2 5 3 10 4 16-5-3-10-6-13-9-3 3-8 6-13 9 1-6 2-11 4-16-3-2-7-5-12-9 7-2 12-2 17-2 1-3 2-8 4-14Z') + o(24, 25, 4.6, K) + p('M24 10v8M12 21l6 2M36 21l-6 2M16 38l4-7M32 38l-4-7', K),
  // Belt and hands.
  tonic: p('M19 4h10v7h10v10H29v0H19v0H9V11h10Z', 'transform="translate(0 7)"'), cross: p('M18 6h12v12h12v12H30v12H18V30H6V18h12Z'),
  stone: T(p('M15 6h18v36H15Z') + p('M20 12v24M27 9v12', K)) , flash: o(24, 24, 9) + p('M24 3v8M24 37v8M3 24h8M37 24h8M9 9l6 6M33 33l6 6M39 9l-6 6M9 39l6-6', L),
  pole: p('M4 41 32 13l3 3L7 44Z') + p('M31 14 43 3l-7 14Z') + p('M34 17c10-1 13 8 5 12', L) + p('m12 33 4 4M17 28l4 4', K), blade: p('M5 38l9-9 5 5-9 9c-4 2-7-1-5-5Z') + p('M16 27C22 17 32 9 45 4c-3 13-12 23-23 29Z') + p('M22 27c5-7 11-12 18-17', K),
  sweep: p('M6 36C8 18 20 8 40 7 28 13 19 22 17 38Z') + p('M22 40c1-10 6-17 18-23', L), slam: p('m24 3 4 14 14-6-8 12 12 6-14 2 4 14-12-9-12 9 4-14-14-2 12-6-8-12 14 6Z'), thrust: p('M6 21h22v-9l15 12-15 12v-9H6Z'),
  strike: p('M8 6c9 8 15 20 16 36C14 38 8 24 8 6ZM19 4c9 8 15 19 17 34C27 32 20 19 19 4ZM31 5c6 6 10 15 11 26-6-6-10-15-11-26Z'), heavy: p('m24 2 4 13 13-7-6 12 11 5-12 3 4 13-11-7-6 13-2-13-13 5 6-11-11-5 12-3-5-11 11 6Z'),
  dodge: p('M9 28A16 16 0 1 1 20 39', 'fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"') + p('m25 47-16-5 12-11Z') + o(24, 23, 5), run: p('M20 5h12l1 17c1 5 12 6 12 13v5H21c-2 0-3-1-3-3Z') + p('M6 13h9M3 22h11M8 32h6', L), eye: p('M8 15V8h7M33 8h7v7M40 33v7h-7M15 40H8v-7', L) + p('M10 24c8-11 20-11 28 0-8 11-20 11-28 0Zm14-6-3 6 3 6 3-6Z', 'fill-rule="evenodd"'),
  map: p('M5 11 17 6l14 5 12-5v31l-12 5-14-5-12 5Z') + p('M17 6v31M31 11v31M9 28l5-5M21 20l6 5M35 18l4 4M39 18l-4 4', K), menu: o(24, 24, 7, 'fill="none" stroke="currentColor" stroke-width="5"') + p('M24 5v8M24 35v8M5 24h8M35 24h8M10.500 10.500l6 6M31.500 31.500l6 6M37.500 10.500l-6 6M10.500 37.500l6-6', 'fill="none" stroke="currentColor" stroke-width="5"'), horn: p('M4 17c14 2 26-3 33-13 9 10 10 24 4 37-4-8-10-13-17-13-5 0-7 3-7 6 0 3 2 5 5 5l-1 5C14 44 10 40 10 34c0-3 1-6 3-8l-9-3Z'), hand: p('M16 24V9a3 3 0 0 1 6 0v11h1V5a3 3 0 0 1 6 0v15h1V8a3 3 0 0 1 6 0v14h1v-7a3 3 0 0 1 6 0v15c0 9-6 16-15 16-7 0-10-3-14-9L6 26c-2-3 2-6 5-3Z'),
  empty: p('M16 21v-5a8 8 0 0 1 16 0v5h4v20H12V21Zm4 0h8v-5a4 4 0 0 0-8 0Z', 'fill-rule="evenodd" opacity=".45"'),
  // Emblems: what lies there.
  Reefback: p('M6 30C6 16 14 8 25 8s18 7 19 17l-3 3 2 8-6-3-1 8h-6l-1-6H19l-2 6h-6l1-8-6 2Z') + p('M13 21c7-5 17-6 26-2M12 28c8-4 18-4 27 0', K) + p('m17 10 2-6 3 5M27 8l4-5 1 7M35 13l6-3-2 7'), Reefling: p('M14 14c6-6 15-6 20 0l4 10-5 4 6 6-4 8-6-7H19l-6 7-4-8 6-6-5-4Z') + o(19, 20, 2.3, 'fill="#28221d"') + o(29, 20, 2.3, 'fill="#28221d"') + p('m17 27 3 3 4-3 4 3 3-3', K),
  Shellslinger: p('M20 7c12 0 20 8 20 19l-6 8 3 8h-7l-3-6h-8l-3 6H9l3-9-6-8C6 14 11 7 20 7Z') + p('M21 32V12M21 32 12 14M21 32l10-17', K) + p('M38 5c5 0 8 4 7 8l-7 4-5-6Z'), Hornmaw: p('M4 38c10 2 13-7 11-13C13 14 21 6 31 8l13-4-3 9 4 8-13-2c-6-2-9 2-7 8 3 12-8 20-21 11Z') + p('M33 8c-2 4-2 7 0 11M12 38c6-2 8-6 7-12', K), 'The Broodmother': '', 'The Marrow Keeper': p('M14 19 5 4l12 9h14L43 4l-9 15 3 9-6 6v8H17v-8l-6-6Z') + o(18.5, 24, 3.2, 'fill="#28221d"') + o(29.500, 24, 3.2, 'fill="#28221d"') + p('M22 32h4M20 42v-6M24 42v-6M28 42v-6', K),
  Salvage: p('M15 14V9l4-4h10l4 4v5h7v28H8V14Zm4 0h10v-3l-2-2h-6l-2 2Z', 'fill-rule="evenodd"') + p('M8 25h32M20 22h8v7h-8Z', K), Pack: '',
};
ICON['The Broodmother'] = ICON['Reefback']!; ICON['Pack'] = ICON['pack'] = ICON['Salvage']!;
export const icon = (id: string, cls = '') => `<svg viewBox="0 0 48 48" class="${cls}" fill="currentColor" aria-hidden="true">${ICON[id] ?? ''}</svg>`;

/** Four little arrowheads: how much edge is left. */
export const pips = (n: number) => Array.from({ length: 4 }, (_, i) => `<svg viewBox="0 0 12 12" class="pip${i < n ? ' full' : ''}"><path d="M1 3 6 1l5 2-5 8Z"/></svg>`).join('');
/** Puts the drawings into the page where it asks for them. */
export const dress = () => { paintStuffs(); for (const e of document.querySelectorAll<HTMLElement>('[data-icon]')) e.insertAdjacentHTML('afterbegin', icon(e.dataset.icon!)); };

/** Rough stone, scratched ink and painted bars, drawn once and handed to the stylesheet. */
export function paintStuffs() {
  let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647), make = (w: number, h: number, f: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')!); return `url(${c.toDataURL()})`; }, root = document.documentElement.style;
  const crack = (g: CanvasRenderingContext2D, x: number, y: number, a: number, n: number, w: number) => { g.lineWidth = w; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < n; i++) { a += (r() - 0.5) * 0.95; const q = 4 + r() * 11; x += Math.cos(a) * q; y += Math.sin(a) * q; g.lineTo(x, y); if (r() < 0.2 && w > 0.6) { g.stroke(); crack(g, x, y, a + (r() < 0.5 ? 0.9 : -0.9), n >> 1, w * 0.6); g.lineWidth = w; g.beginPath(); g.moveTo(x, y); } } g.stroke(); };
  root.setProperty('--stone', make(256, 256, (g) => {
    // Every mark is made nine times over, so that the edges meet when it is laid side by side.
    const wrap = (f: () => void) => { for (const x of [-256, 0, 256]) for (const y of [-256, 0, 256]) { g.save(); g.translate(x, y); f(); g.restore(); } };
    for (let i = 0; i < 70; i++) { const x = r() * 256, y = r() * 256, q = 14 + r() * 46, c = r() > 0.45 ? '255,238,212' : '0,0,0', a = 0.05 + r() * 0.08; wrap(() => { const m = g.createRadialGradient(x, y, 0, x, y, q); m.addColorStop(0, `rgba(${c},${a})`); m.addColorStop(1, `rgba(${c},0)`); g.fillStyle = m; g.fillRect(x - q, y - q, q * 2, q * 2); }); }
    for (let i = 0; i < 9000; i++) { g.fillStyle = r() > 0.5 ? `rgba(255,240,215,${(r() * 0.09).toFixed(3)})` : `rgba(0,0,0,${(r() * 0.16).toFixed(3)})`; g.fillRect(r() * 256, r() * 256, 1 + r(), 1 + r()); }
    for (let i = 0; i < 6; i++) { const x = r() * 256, y = r() * 256, a = r() * 6.3, k = s; for (const [o, c] of [[1.2, 'rgba(255,240,220,.12)'], [0, 'rgba(0,0,0,.6)']] as const) { g.strokeStyle = c; wrap(() => { s = k; crack(g, x + o, y + o, a, 12, 1.5); }); } }
  }));
  root.setProperty('--brush', make(260, 200, (g) => { for (let i = 0; i < 260; i++) { const x = 58 + r() * 120, y = 8 + r() * 44, l = 90 + r() * 92, e = 1 - Math.abs(x - 118) / 78; g.strokeStyle = `rgba(${52 + r() * 40},${120 + r() * 50},${200 + r() * 40},${(e * (0.1 + r() * 0.34)).toFixed(2)})`; g.lineWidth = 0.7 + r() * 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14 * r(), y + l * 0.5, x + 10 - r() * 26, y + l); g.stroke(); } }));
  // A line drawn with a dry brush: thick in places, broken at the ends.
  root.setProperty('--rule', make(512, 6, (g) => { for (let x = 0; x < 512; x++) { const e = Math.min(1, Math.min(x, 511 - x) / 70), k = 0.75 + 0.25 * Math.sin(x * 0.11) * Math.sin(x * 0.037); if (r() > 0.35 + e) continue; g.fillStyle = `rgba(236,228,212,${(e * k * (0.7 + 0.3 * r())).toFixed(2)})`; g.fillRect(x, 2 - (r() < 0.12 ? 1 : 0), 1, 1.4 + (r() < 0.1 ? 0.8 : 0) + k * 0.5); } }));
  root.setProperty('--wear', make(256, 16, (g) => { for (let i = 0; i < 190; i++) { g.fillStyle = r() > 0.45 ? `rgba(255,230,210,${(r() * 0.2).toFixed(2)})` : `rgba(70,10,8,${(r() * 0.26).toFixed(2)})`; g.fillRect(r() * 256, r() * 16, 4 + r() * 34, 0.6 + r() * 1.5); } for (let x = 0; x < 256; x += 2) if (r() < 0.24) g.clearRect(x, 0, 2, 1); }));
}
