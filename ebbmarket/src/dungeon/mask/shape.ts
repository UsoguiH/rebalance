import packed from './mask.bin?inline';

/** Travels as text, like the other sculptures. */
export function shape(): ArrayBuffer { const s = atob(packed.slice(packed.indexOf(',') + 1)), out = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i); return out.buffer; }
