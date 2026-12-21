// =====================================================================
// 12. IMAGE PIPELINE: scene, AO, fog, overlays, shafts, tilt-shift, bloom, tone map, grade, SMAA
// =====================================================================
const HF = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
class Pipeline {
  constructor(renderer) {
    this.r = renderer; const u = (o = {}) => ({ ...U, ...S, ...o });
    this.mAO = fsMat(`varying vec2 vUv; uniform float uRad,uProj; uniform vec2 uPix;` + GLSL_COMMON + GLSL_SCREEN + /* glsl */`
      void main(){ vec3 P=worldAt(vUv); float dist=distance(P,uCam); if(dist>150.){ gl_FragColor=vec4(1.); return; }
        vec3 dx1=worldAt(vUv+vec2(uPix.x,0.))-P,dx2=P-worldAt(vUv-vec2(uPix.x,0.)),dy1=worldAt(vUv+vec2(0.,uPix.y))-P,dy2=P-worldAt(vUv-vec2(0.,uPix.y));
        vec3 dx=dot(dx1,dx1)<dot(dx2,dx2)?dx1:dx2, dy=dot(dy1,dy1)<dot(dy2,dy2)?dy1:dy2; vec3 N=cross(dx,dy); N/=max(length(N),1e-9);
        float rad=uRad*(1.+smoothstep(45.,100.,dist)*2.5), pr=min(rad*uProj/dist,.12); float phi=ign(gl_FragCoord.xy)*6.2832, s=0.;
        for(int i=0;i<AOTAPS;i++){ float t=(float(i)+.5)/float(AOTAPS), a=t*6.2832*5.+phi; vec2 o=vec2(cos(a)*uPix.x/uPix.y,sin(a))*pr*t; vec3 v=worldAt(vUv+o)-P; float d2=dot(v,v),vn=dot(v,N)-.012*(1.+dist*.02); float f=max(rad*rad-d2,0.)/(rad*rad); s+=f*f*max(vn/(sqrt(d2)+.02),0.); }
        gl_FragColor=vec4(sat(1.-s*2.3/float(AOTAPS)*1.6),dist/200.,0.,1.); }`, u({ uRad: { value: .8 }, uProj: { value: 1 }, uPix: { value: new THREE.Vector2() } }), { AOTAPS: 14 });
    this.mBlurD = fsMat(`varying vec2 vUv; uniform sampler2D tA; uniform vec2 uDir; void main(){ vec4 c=texture2D(tA,vUv); vec4 s=c; float w=1.; for(int i=-3;i<=3;i++){ if(i==0) continue; vec4 v=texture2D(tA,vUv+uDir*float(i)); float k=exp(-float(i*i)*.12)*exp(-abs(v.g-c.g)*KD); s+=v*k; w+=k; } gl_FragColor=vec4((s/w).r,c.g,0.,1.); }`, { tA: { value: null }, uDir: { value: new THREE.Vector2() } }, { KD: '900.' });
    this.mComp = fsMat(`varying vec2 vUv; uniform sampler2D tAO,tRaw; uniform vec3 uTint; uniform float uStr;` + GLSL_COMMON + GLSL_SCREEN + /* glsl */`
      void main(){ vec4 c=texture2D(tRaw,vUv); vec3 P=worldAt(vUv); float ao=mix(1.,texture2D(tAO,vUv).r,uStr*(1.-c.a*.75));
        vec3 col=finite(c.rgb)*mix(uTint*2.2+.06,vec3(1.),ao); col=applyFog(col,P); gl_FragColor=vec4(finite(col),1.); }`, u({ tAO: { value: null }, tRaw: { value: null }, uTint: { value: V3() }, uStr: { value: 1 } }));
    this.mCopy = fsMat(`varying vec2 vUv; uniform sampler2D tA; void main(){ gl_FragColor=texture2D(tA,vUv); }`, { tA: { value: null } });
    this.mVol = fsMat(`varying vec2 vUv;` + GLSL_COMMON + GLSL_SCREEN + /* glsl */`
      void main(){ vec3 E=worldAt(vUv), d=E-uCam; float Lm=length(d); d/=Lm; float t0=(9.5-uCam.y)/d.y, t1=min((-.05-uCam.y)/d.y,Lm); t0=max(t0,0.); float s=0.; if(t1>t0){ float dt=(t1-t0)/float(VSTEPS), t=t0+dt*ign(gl_FragCoord.xy);
          for(int i=0;i<VSTEPS;i++){ vec3 p=uCam+d*t; vec3 q=(uShadowMat*vec4(p,1.)).xyz; vec2 e=abs(q.xy-.5); float v=max(e.x,e.y)>.49?.12:texture(tShadow,vec3(q.xy,q.z-.0005)); v*=smoothstep(-15.5,-9.,p.z); float n=texture(tNoise,p.xz*.045+vec2(p.y*.06,-p.y*.04)+uTime*vec2(-.006,.004)).r; s+=v*dt*(.45+1.1*smoothstep(.3,.7,n))*exp(-max(p.y,0.)*.10); t+=dt; } }
        float mu=dot(d,uSunDir), g=.55; float ph=(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5)*.25; gl_FragColor=vec4(s*ph*.05,Lm/200.,0.,1.); }`, u(), { VSTEPS: 22 });
    this.mPre = fsMat(`varying vec2 vUv; uniform sampler2D tA,tVol; uniform vec4 uDof; uniform vec3 uShaft; uniform vec2 uPix;` + GLSL_COMMON + GLSL_SCREEN + /* glsl */`
      float coc(vec2 uv){ float t=distance(worldAt(uv),uCam)-uDof.x; float f=smoothstep(uDof.y,uDof.y+uDof.z*2.6,t)*.24+smoothstep(6.,15.,-t); f+=smoothstep(.36,.52,abs(uv.y-.5))*.30*smoothstep(3.,8.,abs(t)); return sat(f)*uDof.w; }
      void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 o=vec2(i&1,i>>1)-.5; vec3 v=finite(texture2D(tA,vUv+o*uPix).rgb); c+=min(v,vec3(24.)); } c*=.25; c+=uShaft*texture2D(tVol,vUv).r; gl_FragColor=vec4(c,coc(vUv)); }`, u({ tA: { value: null }, tVol: { value: null }, uDof: { value: new THREE.Vector4() }, uShaft: { value: V3() }, uPix: { value: new THREE.Vector2() } }));
    this.mDof = fsMat(/* glsl */`varying vec2 vUv; uniform sampler2D tA; uniform vec2 uPix; uniform float uMax,uRot;
      void main(){ vec4 c=texture2D(tA,vUv); vec3 s=c.rgb; float w=1.; for(int i=0;i<20;i++){ float r=sqrt((float(i)+.5)/20.),a=float(i)*2.399963+uRot; vec4 v=texture2D(tA,vUv+vec2(cos(a),sin(a))*r*max(c.a,.0)*uMax*uPix); float k=smoothstep(-.1,.25,v.a-r*c.a*.55); s+=v.rgb*k; w+=k; } gl_FragColor=vec4(s/w,c.a); }`, { tA: { value: null }, uPix: { value: new THREE.Vector2() }, uMax: { value: 5 }, uRot: { value: 0 } });
    this.mBright = fsMat(`varying vec2 vUv; uniform sampler2D tA; uniform float uT; void main(){ vec3 c=texture2D(tA,vUv).rgb; float l=max(c.r,max(c.g,c.b)); float k=max(l-uT,0.); k=k*k/(k+.6); c*=k/max(l,1e-4); gl_FragColor=vec4(c/(1.+max(c.r,max(c.g,c.b))*.10),1.); }`, { tA: { value: null }, uT: { value: 1 } });
    this.mDown = fsMat(`varying vec2 vUv; uniform sampler2D tA; uniform vec2 uPix; void main(){ vec3 s=texture2D(tA,vUv).rgb*4.; s+=texture2D(tA,vUv+uPix).rgb+texture2D(tA,vUv-uPix).rgb+texture2D(tA,vUv+uPix*vec2(1.,-1.)).rgb+texture2D(tA,vUv+uPix*vec2(-1.,1.)).rgb; gl_FragColor=vec4(s/8.,1.); }`, { tA: { value: null }, uPix: { value: new THREE.Vector2() } });
    this.mUp = fsMat(`varying vec2 vUv; uniform sampler2D tA,tB; uniform vec2 uPix; uniform float uK; void main(){ vec3 s=vec3(0.); for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++) s+=texture2D(tA,vUv+vec2(x,y)*uPix).rgb*float((2-abs(x))*(2-abs(y))); gl_FragColor=vec4(s/16.*uK+texture2D(tB,vUv).rgb,1.); }`, { tA: { value: null }, tB: { value: null }, uPix: { value: new THREE.Vector2() }, uK: { value: 1.15 } });
    this.mFinal = fsMat(`varying vec2 vUv; uniform sampler2D tA,tVol,tDof,tBloom; uniform vec3 uShaft,uLift,uGain; uniform vec4 uG,uG2; uniform float uBloom,uDofOn; uniform int uTM; uniform float uTime2; uniform vec2 uResF;
      #include <tonemapping_pars_fragment>
      ` + /* glsl */`
      float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
      void main(){ vec3 c=texture2D(tA,vUv).rgb+uShaft*texture2D(tVol,vUv).r; vec4 d=texture2D(tDof,vUv); c=mix(c,d.rgb,smoothstep(.03,.28,d.a)*uDofOn);
        c+=texture2D(tBloom,vUv).rgb*uBloom;
        vec2 q=vUv-.5; float vg=1.-uG.z*smoothstep(.30,.86,length(q*vec2(1.12,1.)));  c*=vg;
        c=uTM==0?ACESFilmicToneMapping(c):uTM==1?AgXToneMapping(c):NeutralToneMapping(c);
        c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));
        float l=dot(c,vec3(.2126,.7152,.0722));
        c*=mix(vec3(.84,.985,1.13),vec3(1.),smoothstep(.04,.52,l));                 // split tone: cool, coloured shadows
        c+=uLift*uG2.x*pow(clamp(1.-l,0.,1.),3.)*(1.-c);                                          // shadows drift to teal, never to black
        c*=mix(vec3(1.),uGain,uG2.y*smoothstep(.35,.95,l));                         // highlights drift to apricot
        c=mix(c,c*c*(3.-2.*c),uG.x);
        l=dot(c,vec3(.2126,.7152,.0722)); float mid=1.-pow(abs(l*2.-1.),2.); c=mix(vec3(l),c,1.+(uG.y-1.)*(.35+.65*mid));
        c+=(h(gl_FragCoord.xy+fract(uTime2)*61.)-.5)*uG.w*(1.2-l);
        gl_FragColor=vec4(clamp(c,0.,1.),1.); }`, { tA: { value: null }, tVol: { value: null }, tDof: { value: null }, tBloom: { value: null }, uShaft: { value: V3() }, uLift: { value: V3() }, uGain: { value: V3() }, uG: { value: new THREE.Vector4() }, uG2: { value: new THREE.Vector4() }, uBloom: { value: 0 }, uDofOn: { value: 1 }, uTM: { value: 1 }, uTime2: { value: 0 }, uResF: { value: new THREE.Vector2() }, toneMappingExposure: { value: 1 } });
    this.smaa = new SMAAPass(); this.smaa.renderToScreen = true; this.rt = {};
  }
  resize(w, h, q) {
    for (const k in this.rt) this.rt[k].dispose(); (this.mips || []).forEach(m => m.dispose()); (this.ups || []).forEach(m => m.dispose()); const rt = (s, o = HF) => new THREE.WebGLRenderTarget(Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s)), o);
    this.w = w; this.h = h; this.q = q; const dt = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); dt.minFilter = dt.magFilter = THREE.NearestFilter;
    this.rt = { scene: new THREE.WebGLRenderTarget(w, h, { ...HF, depthBuffer: true, samples: q.msaa, depthTexture: dt }), a: rt(1), b: rt(1), ao: rt(q.ao), ao2: rt(q.ao), vol: rt(q.vol), vol2: rt(q.vol), half: rt(.5), d1: rt(.5), d2: rt(.5), ldr: new THREE.WebGLRenderTarget(w, h, { depthBuffer: false }) };
    this.mips = []; this.ups = []; for (let i = 0, s = .25; i < 6; i++, s /= 2) { this.mips.push(rt(s)); this.ups.push(rt(s)); }
    this.bright = this.rt.br = rt(.5); this.smaa.setSize(w, h); S.uRes.value.set(w, h);
    this.mAO.defines.AOTAPS = q.aoTaps; this.mAO.needsUpdate = true; this.mVol.defines.VSTEPS = q.volSteps; this.mVol.needsUpdate = true;
  }
  render(scene, fx, cam, focus) {
    const { r, rt, w, h } = this, p = (m, t) => FSQ(r, m, t), set = (m, o) => { for (const k in o) { const v = m.uniforms[k]; o[k] && o[k].isVector2 ? v.value.copy(o[k]) : (v.value = o[k]); } return m; }, px = (t, k = 1) => new THREE.Vector2(k / t.width, k / t.height);
    r.setRenderTarget(rt.scene); r.setClearColor(0x000000, 0); r.clear(); r.render(scene, cam);
    S.tDepth.value = rt.scene.depthTexture; S.uVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); S.uIVP.value.copy(S.uVP.value).invert();
    p(set(this.mAO, { uRad: CONFIG.ao.radius, uProj: .5 / Math.tan(cam.fov * Math.PI / 360), uPix: px(rt.ao) }), rt.ao);
    p(set(this.mBlurD, { tA: rt.ao.texture, uDir: new THREE.Vector2(1 / rt.ao.width, 0) }), rt.ao2); p(set(this.mBlurD, { tA: rt.ao2.texture, uDir: new THREE.Vector2(0, 1 / rt.ao.height) }), rt.ao);
    p(set(this.mComp, { tRaw: rt.scene.texture, tAO: rt.ao.texture, uTint: lin(CONFIG.ao.tint), uStr: CONFIG.ao.strength }), rt.a);
    p(set(this.mCopy, { tA: rt.a.texture }), rt.b); S.tScene.value = rt.a.texture; r.setRenderTarget(rt.b); r.render(fx, cam);
    p(this.mVol, rt.vol); for (let i = 0; i < 2; i++) { p(set(this.mBlurD, { tA: rt.vol.texture, uDir: new THREE.Vector2((1 + i) / rt.vol.width, 0) }), rt.vol2); p(set(this.mBlurD, { tA: rt.vol2.texture, uDir: new THREE.Vector2(0, (1 + i) / rt.vol.height) }), rt.vol); }
    const D = CONFIG.dof, sh = U.uSunCol.value.clone().multiplyScalar(CONFIG.shafts.strength);
    p(set(this.mPre, { tA: rt.b.texture, tVol: rt.vol.texture, uDof: new THREE.Vector4(focus, D.near, D.far, D.amount), uShaft: sh, uPix: px(rt.b) }), rt.half);
    let dof = rt.half; if (this.q.dof) { const m = D.max * h / 1080; p(set(this.mDof, { tA: rt.half.texture, uPix: px(rt.half), uMax: m * 1.25, uRot: 0 }), rt.d1); p(set(this.mDof, { tA: rt.d1.texture, uPix: px(rt.half), uMax: m * .7, uRot: 1.2 }), rt.d2); dof = rt.d2; }
    p(set(this.mBright, { tA: rt.half.texture, uT: CONFIG.bloom.threshold }), this.bright); let src = this.bright; for (const m of this.mips) { p(set(this.mDown, { tA: src.texture, uPix: px(src) }), m); src = m; }
    let up = this.mips[5]; for (let i = 4; i >= 0; i--) { p(set(this.mUp, { tA: up.texture, tB: this.mips[i].texture, uPix: px(up) }), this.ups[i]); up = this.ups[i]; }
    const g = CONFIG.grade; p(set(this.mFinal, { tA: rt.b.texture, tVol: rt.vol.texture, tDof: dof.texture, tBloom: up.texture, uShaft: sh, uLift: lin(g.lift).multiplyScalar(4), uGain: V3().fromArray(new THREE.Color(g.gain).convertLinearToSRGB().toArray()), uG: new THREE.Vector4(g.contrast, g.saturation, g.vignette, g.grain), uG2: new THREE.Vector4(g.liftI, g.gainI, 0, 0), uBloom: CONFIG.bloom.strength, uDofOn: this.q.dof ? 1 : 0, uTM: { aces: 0, agx: 1, neutral: 2 }[g.tonemap], uTime2: U.uTime.value, toneMappingExposure: g.exposure }), rt.ldr);
    this.smaa.render(r, null, rt.ldr);
  }
}
