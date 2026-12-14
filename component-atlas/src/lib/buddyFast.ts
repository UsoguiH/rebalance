import outline from "../extras/buddy-outline.json";
import type { SourceFile } from "../types";

// Buddy measures his own outline when he starts: 4096 points along an SVG path, which freezes a
// phone for seconds, every time he plays. The outline never changes, so it is measured once
// (scripts: bake-outline) and handed to him here. His rig takes it when the numbers fit his
// drawing, and measures as before when they don't. Copies saved in the library before this have
// the old rig, so they get the same few lines too.

const OLD = "  function initGeometry() {\n    if (GEO.ready) return GEO;\n";
const FAST = `${OLD}    const B = window.BUDDY_OUTLINE;
    if (B && B.n === N && B.bodyChars === G.body.length) {
      const theta = Float64Array.from(B.theta), rho = Float64Array.from(B.rho);
      GEO.theta = theta; GEO.rho = rho; GEO.cos = theta.map(Math.cos); GEO.sin = theta.map(Math.sin);
      GEO.shapes = buildShapes(theta);
      GEO.ready = true;
      return GEO;
    }
`;
const isRig = (f: SourceFile) => /(^|\/)rig\.js$/.test(f.path) && f.code.includes("function initGeometry()") && f.code.includes("BUDDY_GEO");

/** Buddy's files, ready to start at once; anything else comes back as it was. */
export function fastBuddy(files: SourceFile[]): SourceFile[] {
  if (!files.some(isRig)) return files;
  return files.map((f) => {
    if (!isRig(f)) return f;
    const code = f.code.includes("window.BUDDY_OUTLINE") ? f.code : f.code.replace(OLD, FAST);
    return { ...f, code: `window.BUDDY_OUTLINE=window.BUDDY_OUTLINE||${JSON.stringify(outline)};\n${code}` };
  });
}

// Any page that walks a long SVG path point by point (mascot rigs measure their outline with
// thousands of getPointAtLength calls) freezes a phone: the browser walks the path from its start
// on every call. This small script, put first in such pages, measures a long path once in plain
// JavaScript and answers each call from that table. Paths it can't read (arcs, curves it doesn't
// know) and short ones are left to the browser.
const PATH_SHIM = `<script>(function(){var P=window.SVGPathElement&&SVGPathElement.prototype;if(!P||P.__atlasFast)return;P.__atlasFast=1;
var nP=P.getPointAtLength,nT=P.getTotalLength,C=new WeakMap();
function build(d){if(d.length<400||/[^MmLlHhVvCcZz0-9\\s,.eE+-]/.test(d))return null;
var tk=d.match(/[MmLlHhVvCcZz]|[-+]?(?:\\d+\\.?\\d*|\\.\\d+)(?:[eE][-+]?\\d+)?/g);if(!tk)return null;
var X=[],Y=[],S=[],x=0,y=0,sx=0,sy=0,i=0,cmd="",L=0;
function pt(nx,ny,jump){if(X.length&&!jump)L+=Math.hypot(nx-X[X.length-1],ny-Y[Y.length-1]);X.push(nx);Y.push(ny);S.push(L);x=nx;y=ny}
function n(){var v=parseFloat(tk[i++]);if(isNaN(v))throw 0;return v}
try{while(i<tk.length){if(/[a-z]/i.test(tk[i]))cmd=tk[i++];else if(!cmd)return null;var r=cmd===cmd.toLowerCase(),c=cmd.toUpperCase();
if(c==="Z"){pt(sx,sy);continue}
if(c==="M"){var a=n(),b=n();if(r){a+=x;b+=y}pt(a,b,1);sx=a;sy=b;cmd=r?"l":"L";continue}
if(c==="L"){var a=n(),b=n();if(r){a+=x;b+=y}pt(a,b);continue}
if(c==="H"){var a=n();pt(r?x+a:a,y);continue}
if(c==="V"){var b=n();pt(x,r?y+b:b);continue}
if(c==="C"){var x0=x,y0=y,x1=n(),y1=n(),x2=n(),y2=n(),x3=n(),y3=n();if(r){x1+=x0;y1+=y0;x2+=x0;y2+=y0;x3+=x0;y3+=y0}
for(var k=1;k<=48;k++){var t=k/48,u=1-t,A=u*u*u,B=3*u*u*t,D=3*u*t*t,E=t*t*t;pt(A*x0+B*x1+D*x2+E*x3,A*y0+B*y1+D*y2+E*y3)}continue}
return null}}catch(e){return null}
return X.length>1?{X:X,Y:Y,S:S,L:L}:null}
function tab(el){if(el.hasAttribute("pathLength"))return null;var d=el.getAttribute("d")||"",c=C.get(el);if(c&&c.d===d)return c.t;var t=build(d);C.set(el,{d:d,t:t});return t}
P.getTotalLength=function(){var t=tab(this);return t?t.L:nT.call(this)};
P.getPointAtLength=function(s){var t=tab(this);if(!t)return nP.call(this,s);s=Math.max(0,Math.min(t.L,+s||0));
var lo=0,hi=t.S.length-1;while(hi-lo>1){var m=(lo+hi)>>1;if(t.S[m]<=s)lo=m;else hi=m}
var g=t.S[hi]-t.S[lo],f=g>0?(s-t.S[lo])/g:0;return new DOMPoint(t.X[lo]+(t.X[hi]-t.X[lo])*f,t.Y[lo]+(t.Y[hi]-t.Y[lo])*f)};})();</script>`;

/** The fast-path script, for pages that measure SVG paths; nothing for the rest. */
export const pathShim = (files: SourceFile[]) => (files.some((f) => f.code.includes("getPointAtLength")) ? PATH_SHIM : "");
