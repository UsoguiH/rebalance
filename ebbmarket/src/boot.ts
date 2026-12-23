import './front/front.css';
import type { Front as Pages } from './front/front';
/** The first thing that runs: small, so that the first tap is answered while the game is still being fetched. */
const q = new URLSearchParams(location.search), load = document.getElementById('load')!, label = document.getElementById('label')!;
const bad = (e: unknown) => { console.error(e); label.textContent = e instanceof Error ? e.message : String(e); load.className = 'failed'; document.body.dataset.page = 'none'; };
void (async () => {
  const game = import('./main'); game.catch(() => {});
  // Straight into the street, for tools and for anyone who has seen the film often enough.
  if (['manual', 'view', 'probe', 'street'].some((k) => q.has(k))) { load.className = ''; document.body.dataset.page = 'none'; for (const id of ['stage', 'gate', 'film-page', 'menu', 'chart', 'shade']) document.getElementById(id)!.remove(); return (await game).run(null); }
  const { Front } = await import('./front/front'), front: Pages = new Front(); Object.assign(window, { front });
  front.gate(() => { void game.then((m) => m.run(front)).catch((e: unknown) => { front.fail(); bad(e); }); });
})().catch(bad);
