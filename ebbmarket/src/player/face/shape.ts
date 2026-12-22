import packed from './head.bin?inline';

/** Her shape travels as text inside a script of its own, because some hosts will not serve raw binary files. */
export function shape(): ArrayBuffer {
  const s = atob(packed.slice(packed.indexOf(',') + 1)), out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out.buffer;
}
