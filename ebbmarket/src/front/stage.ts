/** A second, very light picture above the game: ready-made plates brought to life by one small shader at a time. */
export type Value = number | readonly number[] | WebGLTexture | null;
const VERT = `#version 300 es
out vec2 vUv; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); vUv=vec2(p.x,1.-p.y); gl_Position=vec4(p*2.-1.,0.,1.); }`;
export const NOISE = `
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm2(vec2 p){ return vnoise(p)*.5+vnoise(p*2.03+7.1)*.25+vnoise(p*4.1+3.3)*.125+vnoise(p*8.3)*.0625; }`;

export class Stage {
  readonly el: HTMLCanvasElement; readonly gl: WebGL2RenderingContext;
  private progs = new Map<string, { p: WebGLProgram; at: Map<string, WebGLUniformLocation | null> }>();
  private pics = new Map<string, WebGLTexture>(); private raf = 0; private last = 0; private live: ((dt: number) => void) | null = null;
  constructor() {
    this.el = document.getElementById('stage') as HTMLCanvasElement;
    const gl = this.el.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false }); if (!gl) throw new Error('Ebbmarket needs WebGL 2. Turn on hardware acceleration in your browser settings, then reload.');
    this.gl = gl; gl.bindVertexArray(gl.createVertexArray()); addEventListener('resize', () => this.fit()); this.fit();
    this.el.addEventListener('webglcontextlost', (e) => e.preventDefault()); this.el.addEventListener('webglcontextrestored', () => location.reload());
  }
  get aspect() { return innerWidth / Math.max(1, innerHeight); }
  private fit() { const k = Math.min(devicePixelRatio || 1, 2) * Math.min(1, 1500 / (Math.max(innerWidth, innerHeight) * Math.min(devicePixelRatio || 1, 2))); this.el.width = Math.round(innerWidth * k); this.el.height = Math.round(innerHeight * k); }
  program(name: string, frag: string) {
    const { gl } = this; let q = this.progs.get(name); if (q) return q;
    const make = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(`${name}: ${gl.getShaderInfoLog(o)}`); return o; };
    const p = gl.createProgram()!; gl.attachShader(p, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, make(gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float; in vec2 vUv; out vec4 O;\n' + frag)); gl.linkProgram(p); q = { p, at: new Map() }; this.progs.set(name, q); return q;
  }
  /** Fetches a picture once. Decoded away from the main thread. */
  async picture(url: string): Promise<WebGLTexture> {
    const had = this.pics.get(url); if (had) return had; const im = new Image(); im.src = url; try { await im.decode(); } catch { throw new Error('A picture did not load. Check the connection, then reload.'); }
    const again = this.pics.get(url); if (again) return again; const t = this.texture(im); this.pics.set(url, t); return t;
  }
  texture(from: TexImageSource, into?: WebGLTexture) {
    const { gl } = this, t = into ?? gl.createTexture()!; gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, from instanceof HTMLCanvasElement); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, from);
    if (!into) { for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_MIN_FILTER, from instanceof HTMLImageElement ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v); if (from instanceof HTMLImageElement) gl.generateMipmap(gl.TEXTURE_2D); } return t;
  }
  forget(url: string) { const t = this.pics.get(url); if (t) { this.gl.deleteTexture(t); this.pics.delete(url); } }
  draw(name: string, frag: string, values: Record<string, Value>) {
    const { gl } = this, q = this.program(name, frag); gl.useProgram(q.p); gl.viewport(0, 0, this.el.width, this.el.height); let unit = 0;
    for (const [k, v] of Object.entries(values)) {
      if (!q.at.has(k)) q.at.set(k, gl.getUniformLocation(q.p, k)); const l = q.at.get(k)!; if (!l) continue;
      if (typeof v === 'number') gl.uniform1f(l, v); else if (Array.isArray(v)) { if (v.length === 2) gl.uniform2fv(l, v); else if (v.length === 3) gl.uniform3fv(l, v); else if (v.length === 4) gl.uniform4fv(l, v); else gl.uniformMatrix3fv(l, false, v); }
      else { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v as WebGLTexture | null); gl.uniform1i(l, unit++); }
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  /** Keeps calling `f` once a frame until something else, or nothing, is put in its place. */
  run(f: ((dt: number) => void) | null) {
    this.live = f; this.el.classList.toggle('on', !!f); cancelAnimationFrame(this.raf); this.last = 0; if (!f) { this.gl.clearColor(0, 0, 0, 0); this.gl.clear(this.gl.COLOR_BUFFER_BIT); return; }
    const step = (now: number) => { if (!this.live) return; this.raf = requestAnimationFrame(step); const dt = this.last ? Math.min(0.25, (now - this.last) / 1000) : 1 / 60; this.last = now; this.live(dt); }; this.raf = requestAnimationFrame(step);
  }
}

/** The buttons of a gamepad, for pages where the game itself is not listening. */
export class Pad {
  private was = new Map<string, boolean>();
  poll(press: (code: string) => void) {
    const pad = navigator.getGamepads?.().find((p) => p); if (!pad) return; const x = pad.axes[0] ?? 0, y = pad.axes[1] ?? 0, b = (i: number) => !!pad.buttons[i]?.pressed;
    for (const [code, on] of [['ArrowUp', b(12) || y < -0.6], ['ArrowDown', b(13) || y > 0.6], ['ArrowLeft', b(14) || x < -0.6], ['ArrowRight', b(15) || x > 0.6], ['Enter', b(0)], ['Escape', b(1)], ['KeyM', b(8)]] as const) { if (on && this.was.get(code) === false) press(code); this.was.set(code, on); }
  }
}
