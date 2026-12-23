import { Bone, BufferAttribute, BufferGeometry, Matrix4, MeshStandardMaterial, NoColorSpace, Skeleton, SkinnedMesh, SRGBColorSpace, TextureLoader, Vector3, type Texture } from 'three';
import { FRAG_AIR, FRAG_LIGHTS, U } from '../render/materials';
import type { SunShadows } from '../render/shadows';

/** A model made by tools/make-creature.py: 'EBSC', header length, JSON header, then the numbers. */
interface Head { min: number[]; max: number[]; bones: string[]; sections: Record<string, [number, number, 'u1' | 'i1' | 'u2' | 'u4']> }
export interface Sculpt { geometry: BufferGeometry; cast: BufferGeometry; bones: string[]; size: Matrix4; triangles: number }

export function readSculpt(data: ArrayBuffer): Sculpt {
  const n = new DataView(data).getUint32(4, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 8, n))) as Head, at = 8 + n;
  const arr = (k: string) => { const [o, len, t] = h.sections[k]!; return t === 'u1' ? new Uint8Array(data, at + o, len) : t === 'i1' ? new Int8Array(data, at + o, len) : t === 'u2' ? new Uint16Array(data, at + o, len) : new Uint32Array(data, at + o, len); };
  const geometry = new BufferGeometry(), cast = new BufferGeometry(), put = (g: BufferGeometry, name: string, k: string, size: number, norm: boolean) => g.setAttribute(name, new BufferAttribute(arr(k), size, norm));
  // Positions are unpacked here: the shaders shared with everything else expect metres.
  const metres = (k: string) => { const a = arr(k), m = a.length / 4, o = new Float32Array(m * 3); for (let i = 0; i < m; i++) for (let c = 0; c < 3; c++) o[i * 3 + c] = h.min[c]! + (a[i * 4 + c]! / 65535) * (h.max[c]! - h.min[c]!); return new BufferAttribute(o, 3); };
  geometry.setAttribute('position', metres('position')); put(geometry, 'normal', 'normal', 4, true); put(geometry, 'fuv', 'uv', 2, true); put(geometry, 'aAo', 'ao', 4, false); put(geometry, 'skinIndex', 'joint', 4, false); put(geometry, 'skinWeight', 'share', 4, true); geometry.setIndex(new BufferAttribute(arr('index'), 1));
  cast.setAttribute('position', metres('shadow.position')); put(cast, 'skinIndex', 'shadow.joint', 4, false); put(cast, 'skinWeight', 'shadow.share', 4, true); cast.setIndex(new BufferAttribute(arr('shadow.index'), 1));
  geometry.computeBoundingSphere();
  return { geometry, cast, bones: h.bones, size: new Matrix4(), triangles: h.sections.index![1] / 3 };
}

export async function sheets(colour: string, relief: string, gloss: string, anisotropy: number): Promise<{ colour: Texture; relief: Texture; gloss: Texture }> {
  const load = new TextureLoader(), [a, b, c] = await Promise.all([colour, relief, gloss].map((u) => load.loadAsync(u))) as [Texture, Texture, Texture];
  a.colorSpace = SRGBColorSpace; b.colorSpace = c.colorSpace = NoColorSpace; for (const t of [a, b, c]) { t.flipY = false; t.anisotropy = anisotropy; }
  return { colour: a, relief: b, gloss: c };
}

/** What a creature's own state does to its surface. */
export interface Skinning { uHurt: { value: number }; uDead: { value: number }; uWarm: { value: number }; /** Colour laid over its hide, and over tile and metal. */ uHide?: { value: Vector3 }; uTile?: { value: Vector3 } }

/** What differs from one creature to the next: where light shines through it, where it is wet, which kind of surface is hide, how it glows. */
export interface Living { /** How much paler, and how much less like bare metal, he is lit. */ gain?: number; name: string; thin: string; wet: string; hide: string; glow: string; shine?: number }
export const TILEBACK: Living = { name: 'tileback', thin: 'smoothstep(.125,.21,abs(vRest.x))*smoothstep(1.02,1.10,vRest.y)*smoothstep(.10,.22,vRest.z)*.9', wet: 'smoothstep(.95,.05,vRest.y+(m2.r-.5)*.7)*.7', hide: 'step(vKind,.5)', glow: '(vKind>2.5&&vKind<3.5?1.:0.)*(.35+.9*uWarm)' };
/** Living hide, bronze and tile in one: the sheets say which is which, the air and the light are the hall's. */
export function sculptMaterial(t: { colour: Texture; relief: Texture; gloss: Texture }, living: Living | null, state: Skinning): MeshStandardMaterial {
  const m = new MeshStandardMaterial(), own = { uC: { value: t.colour }, uR: { value: t.relief }, uG: { value: t.gloss }, uHide: { value: new Vector3(1, 1, 1) }, uTile: { value: new Vector3(1, 1, 1) }, ...state };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, own);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 fuv; attribute vec4 aAo; varying vec2 vFuv; varying vec3 vWp, vRest; varying float vAo; flat varying float vKind;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvFuv=fuv; vWp=(modelMatrix*vec4(transformed,1.)).xyz; vRest=position; vAo=aAo.x/255.; vKind=aAo.y;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec2 vFuv; varying vec3 vWp, vRest; varying float vAo; flat varying float vKind; uniform sampler2D uC, uR, uG, uMacro; uniform float uHurt, uDead, uWarm, uRim; uniform vec3 uHide, uTile; uniform vec3 uSunCol; uniform vec2 uAmb; uniform vec4 uRoom;
        ${FRAG_AIR}
        float thin=0., hide=0.; vec3 softN=vec3(0.,1.,0.);
        void RE_Direct_Hide(const in IncidentLight l, const in vec3 p, const in vec3 n, const in vec3 v, const in vec3 cc, const in PhysicalMaterial q, inout ReflectedLight r){
          float a=dot(n,l.direction), b=dot(softN,l.direction), nn=saturate(a);
          // Light sinks into hide before it comes back, red furthest; bronze and tile answer at once.
          vec3 w=hide*vec3(.22,.13,.09), d=saturate((mix(vec3(a),vec3(b),hide*vec3(.55,.34,.26))+w)/(1.+w));
          r.directDiffuse+=l.color*BRDF_Lambert(q.diffuseContribution)*d;
          r.directDiffuse+=l.color*vec3(1.,.30,.14)*q.diffuseContribution*RECIPROCAL_PI*thin*saturate(-b*.8+.4)*1.5;
          PhysicalMaterial k=q; vec3 g=BRDF_GGX(l.direction,v,n,k); if(hide>.01){ k.roughness=min(1.,q.roughness*1.7); g=mix(g,g*.55+BRDF_GGX(l.direction,v,n,k)*.8,hide); }
          r.directSpecular+=l.color*nn*g;
        }
        #undef RE_Direct
        #define RE_Direct RE_Direct_Hide`)
      // The lighting functions are declared further down, so the replacement has to follow them.
      .replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n//HIDE')
      .replace('#include <map_fragment>', `
        vec3 col=texture(uC,vFuv).rgb, rel=texture(uR,vFuv).rgb, gl=texture(uG,vFuv).rgb; vec3 gN=inverseTransformDirection(normalize(vNormal),viewMatrix);
        float rough=gl.r, metal=gl.g, cav=rel.b*2.-1., ao=clamp(vAo,.02,1.); vec4 m2=texture(uMacro,vRest.xy*.9+vRest.z*.4);
        ${living ? `hide=${living.hide}; thin=${living.thin}; col*=mix(uTile,uHide,hide);
        // Fresh out of the water, and never quite dry.
        float wetB=${living.wet}+.35*smoothstep(.5,.75,m2.g); rough=mix(rough,rough*.55,wetB*(1.-metal)); col*=1.-.22*wetB;
        rough=mix(rough,rough*.72,hide*.6); col*=mix(vec3(1.),vec3(1.30,1.22,1.08),hide);
        col=mix(col,col*vec3(.55,.56,.62),uDead*hide);` : `
        float ty=vWp.y+(m2.r-.5)*.3; float salt=smoothstep(uRoom.w-.1,uRoom.w+.15,ty)*smoothstep(uRoom.w+1.6,uRoom.w+.2,ty)*smoothstep(.5,.72,m2.b*.7+m2.g*.3+cav*-.15); col=mix(col,vec3(.40,.42,.37),salt*.6); rough=mix(rough,.95,salt*.8); metal*=1.-salt;`}
        col*=mix(.55,1.18,smoothstep(-.7,.6,cav));${living?.gain ? ` col*=${living.gain.toFixed(2)}; metal*=.45;` : ''}
        diffuseColor.rgb=col;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(rough,.06,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=metal;')
      .replace('#include <normal_fragment_maps>', `
        softN=normal; { vec2 k=(rel.xy*2.-1.); mat3 fr=surfaceFrame(-vViewPosition,normal,vFuv); normal=normalize(fr*vec3(k,sqrt(max(.04,1.-dot(k,k))))); }
        float sunVis=sunVisibility(vWp,gN,gl_FragCoord.xy); if(uShadowTaps<9) sunVis=.5*(sunVis+sunVisibility(vWp,gN,gl_FragCoord.xy+vec2(5.,3.)));`)
      .replace('#include <lights_fragment_begin>', FRAG_LIGHTS)
      .replace('#include <aomap_fragment>', `
        vec4 vol=ambientVolume(vWp+gN*.42); float skyV=vol.r; vec3 wn=inverseTransformDirection(normal,viewMatrix); ao*=mix(.6,1.,smoothstep(-.8,.3,cav));
        vec3 aoC=mix(vec3(ao),pow(vec3(ao),vec3(.70,.95,1.05)),hide);
        reflectedLight.indirectDiffuse*=aoC*mix(uAmb.x,uAmb.y,skyV); reflectedLight.indirectDiffuse+=material.diffuseContribution*uBounce*(vol.g*(.62-.38*wn.y))*aoC*RECIPROCAL_PI;
        // Rim of sky and mist from behind, and green light coming back up off the water.
        vec3 vr=normalize(vWp-cameraPosition); float edge=pow(1.-clamp(-dot(vr,gN),0.,1.),2.4);
        reflectedLight.indirectDiffuse+=(material.diffuseContribution*.8+.035)*hazeSky(normalize(vr+gN*.9+vec3(0.,.35,0.)))*edge*(.35+.65*smoothstep(-.4,.7,gN.y))*mix(.5,1.3,skyV)*uRim*ao;
        reflectedLight.indirectDiffuse+=material.diffuseContribution*vec3(.10,.17,.15)*saturate(-wn.y*.8+.15)*(.3+vol.g*2.)*ao;
        reflectedLight.directDiffuse*=mix(1.,ao,.45); reflectedLight.directSpecular*=mix(.4,1.,ao); reflectedLight.indirectSpecular*=ao*mix(.35,1.5,skyV);
        // The instant of a blow: skin flushes, edges catch light.
        reflectedLight.indirectDiffuse+=uHurt*(vec3(.80,.26,.12)*(.015+.85*edge*edge)+material.diffuseContribution*.40);
        ${living ? `totalEmissiveRadiance+=col*(${living.glow})*(1.-uDead);` : ''}`)
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>\n if(!(dot(gl_FragColor.rgb,vec3(1.))<1e4)) gl_FragColor.rgb=vec3(0.);\n gl_FragColor.rgb=mix(gl_FragColor.rgb,applyHaze(gl_FragColor.rgb,cameraPosition,vWp),${living ? 'smoothstep(1.5,9.,distance(cameraPosition,vWp))*.6+.4' : '1.'});\n${living ? ' gl_FragColor.a=2.;' : ''}`);
    // Move the lighting override below the functions it relies on.
    const f = s.fragmentShader, a = f.indexOf('float thin=0., hide=0.;'), z = f.indexOf('#define RE_Direct RE_Direct_Hide', a) + '#define RE_Direct RE_Direct_Hide'.length, block = f.slice(a, z);
    s.fragmentShader = (f.slice(0, a) + f.slice(z)).replace('//HIDE', block);
  };
  m.customProgramCacheKey = () => 'ebb-sculpt-' + (living?.name ?? 'still');
  return m;
}

/** Bones as a flat list: the motion code writes where each one is and how it has turned from its rest. */
export class Puppet {
  readonly skeleton: Skeleton; readonly bones: Bone[]; readonly mesh: SkinnedMesh; readonly cast: SkinnedMesh; readonly index: Record<string, number> = {};
  constructor(s: Sculpt, material: MeshStandardMaterial, shadows: SunShadows, private rest: Vector3[]) {
    this.bones = s.bones.map((n, i) => { const b = new Bone(); b.name = n; b.matrixAutoUpdate = false; this.index[n] = i; return b; });
    const id = new Matrix4(); this.skeleton = new Skeleton(this.bones, rest.map((p) => new Matrix4().makeTranslation(-p.x, -p.y, -p.z)));
    this.mesh = new SkinnedMesh(s.geometry, material); this.cast = new SkinnedMesh(s.cast, shadows.caster);
    for (const m of [this.mesh, this.cast]) { m.bind(this.skeleton, id); m.frustumCulled = false; m.matrixAutoUpdate = false; }
    shadows.scene.add(this.cast);
  }
  restOf(n: string) { return this.rest[this.index[n]!]!; }
}
