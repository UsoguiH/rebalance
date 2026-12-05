(()=>{var Qf=0,iu=1,ep=2;var zs=1,tp=2,zr=3,ui=0,$t=1,mt=2,Zn=0,ls=1,cn=2,su=3,ru=4,np=5;var Hs=100,ip=101,sp=102,rp=103,ap=104,op=200,lp=201,cp=202,hp=203,au=204,ou=205,up=206,dp=207,fp=208,pp=209,mp=210,gp=211,xp=212,vp=213,yp=214,gl=0,xl=1,vl=2,br=3,yl=4,_l=5,bl=6,Ml=7,lu=0,_p=1,bp=2,di=0,oo=1,lo=2,co=3,Vs=4,ho=5,uo=6,fo=7,Hh="attached",Mp="detached",cu=300,Gs=301,Hr=302,Vr=303,Vl=304,ri=1e3,fn=1001,Mr=1002,vt=1003,Gl=1004;var Ws=1005;var pt=1006,Gr=1007;var En=1008;var gn=1009,hu=1010,uu=1011,Wr=1012,Wl=1013,Jn=1014,tn=1015,ht=1016,Xl=1017,ql=1018,Xs=1020,du=35902,fu=35899,pu=1021,mu=1022,zn=1023,Ii=1026,ki=1027,Yl=1028,$l=1029,cs=1030,Kl=1031;var Zl=1033,po=33776,mo=33777,go=33778,xo=33779,Jl=35840,jl=35841,Ql=35842,ec=35843,tc=36196,nc=37492,ic=37496,sc=37488,rc=37489,vo=37490,ac=37491,oc=37808,lc=37809,cc=37810,hc=37811,uc=37812,dc=37813,fc=37814,pc=37815,mc=37816,gc=37817,xc=37818,vc=37819,yc=37820,_c=37821,bc=36492,Mc=36494,Sc=36495,wc=36283,Tc=36284,yo=36285,Ec=36286;var Ts=2300,Es=2301,pl=2302,Vh=2303,Gh=2400,Wh=2401,Xh=2402,Sp=2500;var gu=0,_o=1,Xr=2,wp=3200,xu=3201;var Ac=0,Tp=1,zi="",Tt="srgb",qt="srgb-linear",Aa="linear",Qe="srgb";var ml=7680;var Ep=519,Ap=512,Rp=513,Cp=514,vu=515,Ip=516,Pp=517,yu=518,_u=519,bu=35044,qs=35048;var Mu="300 es",Un=2e3,Sr=2001;function a0(s){for(let e=s.length-1;e>=0;--e)if(s[e]>=65535)return!0;return!1}function o0(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function wr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function Lp(){let s=wr("canvas");return s.style.display="block",s}var rf={},Tr=null;function Ra(...s){let e="THREE."+s.shift();Tr?Tr("log",e,...s):console.log(e,...s)}function Dp(s){let e=s[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=s[1];t&&t.isStackTrace?s[0]+=" "+t.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function Te(...s){s=Dp(s);let e="THREE."+s.shift();if(Tr)Tr("warn",e,...s);else{let t=s[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...s)}}function De(...s){s=Dp(s);let e="THREE."+s.shift();if(Tr)Tr("error",e,...s);else{let t=s[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...s)}}function ws(...s){let e=s.join(" ");e in rf||(rf[e]=!0,Te(...s))}function Np(s,e,t){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(e,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var Up={[gl]:gl,[vl]:bl,[yl]:yl,[br]:_l,[xl]:xl,[bl]:vl,[Ml]:Ml,[_l]:br},ai=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let i=n[e];if(i!==void 0){let r=i.indexOf(t);r!==-1&&i.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,e);e.target=null}}},jt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],af=1234567,Sa=Math.PI/180,As=180/Math.PI;function jn(){let s=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(jt[s&255]+jt[s>>8&255]+jt[s>>16&255]+jt[s>>24&255]+"-"+jt[e&255]+jt[e>>8&255]+"-"+jt[e>>16&15|64]+jt[e>>24&255]+"-"+jt[t&63|128]+jt[t>>8&255]+"-"+jt[t>>16&255]+jt[t>>24&255]+jt[n&255]+jt[n>>8&255]+jt[n>>16&255]+jt[n>>24&255]).toLowerCase()}function Ge(s,e,t){return Math.max(e,Math.min(t,s))}function Su(s,e){return(s%e+e)%e}function l0(s,e,t,n,i){return n+(s-e)*(i-n)/(t-e)}function c0(s,e,t){return s!==e?(t-s)/(e-s):0}function wa(s,e,t){return(1-t)*s+t*e}function h0(s,e,t,n){return wa(s,e,1-Math.exp(-t*n))}function u0(s,e=1){return e-Math.abs(Su(s,e*2)-e)}function d0(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*(3-2*s))}function f0(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*s*(s*(s*6-15)+10))}function p0(s,e){return s+Math.floor(Math.random()*(e-s+1))}function m0(s,e){return s+Math.random()*(e-s)}function g0(s){return s*(.5-Math.random())}function x0(s){s!==void 0&&(af=s);let e=af+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function v0(s){return s*Sa}function y0(s){return s*As}function _0(s){return s>0&&Number.isInteger(s)&&2**Math.round(Math.log2(s))===s}function b0(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function wu(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function M0(s,e,t,n,i){let r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+n)/2),h=a((e+n)/2),u=r((e-n)/2),d=a((e-n)/2),f=r((n-e)/2),p=a((n-e)/2);switch(i){case"XYX":s.set(o*h,l*u,l*d,o*c);break;case"YZY":s.set(l*d,o*h,l*u,o*c);break;case"ZXZ":s.set(l*u,l*d,o*h,o*c);break;case"XZX":s.set(o*h,l*p,l*f,o*c);break;case"YXY":s.set(l*f,o*h,l*p,o*c);break;case"ZYZ":s.set(l*p,l*f,o*h,o*c);break;default:Te("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Rc(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Tu(s,e){if(e.constructor===Float32Array)return s;let t=Rc(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/t,-1)}function Eu(s,e){if(e.constructor===Float32Array)return s;let t=Rc(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*t)}var Cc={DEG2RAD:Sa,RAD2DEG:As,generateUUID:jn,clamp:Ge,euclideanModulo:Su,mapLinear:l0,inverseLerp:c0,lerp:wa,damp:h0,pingpong:u0,smoothstep:d0,smootherstep:f0,randInt:p0,randFloat:m0,randFloatSpread:g0,seededRandom:x0,degToRad:v0,radToDeg:y0,isPowerOfTwo:_0,ceilPowerOfTwo:b0,floorPowerOfTwo:wu,setQuaternionFromProperEuler:M0,normalize:Eu,denormalize:Tu},ie=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Ge(this.x,e.x,t.x),this.y=Ge(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Ge(this.x,e,t),this.y=Ge(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ge(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Ge(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),i=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*i+e.x,this.y=r*i+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Vt=class{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,r,a,o){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3],d=r[a+0],f=r[a+1],p=r[a+2],v=r[a+3];if(u!==v||l!==d||c!==f||h!==p){let g=l*d+c*f+h*p+u*v;g<0&&(d=-d,f=-f,p=-p,v=-v,g=-g);let m=1-o;if(g<.9995){let b=Math.acos(g),w=Math.sin(b);m=Math.sin(m*b)/w,o=Math.sin(o*b)/w,l=l*m+d*o,c=c*m+f*o,h=h*m+p*o,u=u*m+v*o}else{l=l*m+d*o,c=c*m+f*o,h=h*m+p*o,u=u*m+v*o;let b=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=b,c*=b,h*=b,u*=b}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,i,r,a){let o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=r[a],d=r[a+1],f=r[a+2],p=r[a+3];return e[t]=o*p+h*u+l*f-c*d,e[t+1]=l*p+h*d+c*u-o*f,e[t+2]=c*p+h*f+o*d-l*u,e[t+3]=h*p-o*u-l*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,i=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),u=o(r/2),d=l(n/2),f=l(i/2),p=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"YXZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"ZXY":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"ZYX":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"YZX":this._x=d*h*u+c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u-d*f*p;break;case"XZY":this._x=d*h*u-c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u+d*f*p;break;default:Te("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],i=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],u=t[10],d=n+o+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-i)*f}else if(n>o&&n>u){let f=2*Math.sqrt(1+n-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(i+a)/f,this._z=(r+c)/f}else if(o>u){let f=2*Math.sqrt(1+o-n-u);this._w=(r-c)/f,this._x=(i+a)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-n-o);this._w=(a-i)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ge(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,i=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+a*o+i*c-r*l,this._y=i*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-i*o,this._w=a*h-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,i=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,i=-i,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+n*t,this._y=this._y*l+i*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+n*t,this._y=this._y*l+i*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},I=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(of.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(of.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*i,this.y=r[1]*t+r[4]*n+r[7]*i,this.z=r[2]*t+r[5]*n+r[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,i=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*i-o*n),h=2*(o*t-r*i),u=2*(r*n-a*t);return this.x=t+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=i+l*u+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*i,this.y=r[1]*t+r[5]*n+r[9]*i,this.z=r[2]*t+r[6]*n+r[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Ge(this.x,e.x,t.x),this.y=Ge(this.y,e.y,t.y),this.z=Ge(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Ge(this.x,e,t),this.y=Ge(this.y,e,t),this.z=Ge(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ge(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,i=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=i*l-r*o,this.y=r*a-n*l,this.z=n*o-i*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return fh.copy(this).projectOnVector(e),this.sub(fh)}reflect(e){return this.sub(fh.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Ge(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},fh=new I,of=new Vt,Ne=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,i,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,a,o,l,c)}set(e,t,n,i,r,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=i,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],p=n[8],v=i[0],g=i[3],m=i[6],b=i[1],w=i[4],y=i[7],S=i[2],M=i[5],x=i[8];return r[0]=a*v+o*b+l*S,r[3]=a*g+o*w+l*M,r[6]=a*m+o*y+l*x,r[1]=c*v+h*b+u*S,r[4]=c*g+h*w+u*M,r[7]=c*m+h*y+u*x,r[2]=d*v+f*b+p*S,r[5]=d*g+f*w+p*M,r[8]=d*m+f*y+p*x,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-n*r*h+n*o*l+i*r*c-i*a*l}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*a-o*c,d=o*l-h*r,f=c*r-a*l,p=t*u+n*d+i*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/p;return e[0]=u*v,e[1]=(i*c-h*n)*v,e[2]=(o*n-i*a)*v,e[3]=d*v,e[4]=(h*t-i*l)*v,e[5]=(i*r-o*t)*v,e[6]=f*v,e[7]=(n*l-c*t)*v,e[8]=(a*t-n*r)*v,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-i*c,i*l,-i*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return ws("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(ph.makeScale(e,t)),this}rotate(e){return ws("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(ph.makeRotation(-e)),this}translate(e,t){return ws("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(ph.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},ph=new Ne,lf=new Ne().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),cf=new Ne().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function S0(){let s={enabled:!0,workingColorSpace:qt,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Qe&&(i.r=Ci(i.r),i.g=Ci(i.g),i.b=Ci(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Qe&&(i.r=yr(i.r),i.g=yr(i.g),i.b=yr(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===zi?Aa:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[qt]:{primaries:e,whitePoint:n,transfer:Aa,toXYZ:lf,fromXYZ:cf,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Tt},outputColorSpaceConfig:{drawingBufferColorSpace:Tt}},[Tt]:{primaries:e,whitePoint:n,transfer:Qe,toXYZ:lf,fromXYZ:cf,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Tt}}}),s}var ke=S0();function Ci(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function yr(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var tr,Sl=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{tr===void 0&&(tr=wr("canvas")),tr.width=e.width,tr.height=e.height;let i=tr.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),n=tr}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=wr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let i=n.getImageData(0,0,e.width,e.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=Ci(r[a]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Ci(t[n]/255)*255):t[n]=Ci(t[n]);return{data:t,width:e.width,height:e.height}}else return Te("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},w0=0,Er=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:w0++}),this.uuid=jn(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(mh(i[a].image)):r.push(mh(i[a]))}else r=mh(i);n.url=r}return t||(e.images[this.uuid]=n),n}};function mh(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?Sl.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(Te("Texture: Unable to serialize Texture."),{})}var T0=0,gh=new I,Lt=class s extends ai{constructor(e=s.DEFAULT_IMAGE,t=s.DEFAULT_MAPPING,n=fn,i=fn,r=pt,a=En,o=zn,l=gn,c=s.DEFAULT_ANISOTROPY,h=zi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:T0++}),this.uuid=jn(),this.name="",this.source=new Er(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new ie(0,0),this.repeat=new ie(1,1),this.center=new ie(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ne,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(gh).x}get height(){return this.source.getSize(gh).y}get depth(){return this.source.getSize(gh).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){Te(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){Te(`Texture.setValues(): property '${t}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==cu)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case ri:e.x=e.x-Math.floor(e.x);break;case fn:e.x=e.x<0?0:1;break;case Mr:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case ri:e.y=e.y-Math.floor(e.y);break;case fn:e.y=e.y<0?0:1;break;case Mr:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Lt.DEFAULT_IMAGE=null;Lt.DEFAULT_MAPPING=cu;Lt.DEFAULT_ANISOTROPY=1;var st=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,i=1){this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*i+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,r,l=e.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],p=l[9],v=l[2],g=l[6],m=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-v)<.01&&Math.abs(p-g)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+v)<.1&&Math.abs(p+g)<.1&&Math.abs(c+f+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let w=(c+1)/2,y=(f+1)/2,S=(m+1)/2,M=(h+d)/4,x=(u+v)/4,_=(p+g)/4;return w>y&&w>S?w<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(w),i=M/n,r=x/n):y>S?y<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(y),n=M/i,r=_/i):S<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(S),n=x/r,i=_/r),this.set(n,i,r,t),this}let b=Math.sqrt((g-p)*(g-p)+(u-v)*(u-v)+(d-h)*(d-h));return Math.abs(b)<.001&&(b=1),this.x=(g-p)/b,this.y=(u-v)/b,this.z=(d-h)/b,this.w=Math.acos((c+f+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Ge(this.x,e.x,t.x),this.y=Ge(this.y,e.y,t.y),this.z=Ge(this.z,e.z,t.z),this.w=Ge(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Ge(this.x,e,t),this.y=Ge(this.y,e,t),this.z=Ge(this.z,e,t),this.w=Ge(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ge(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},wl=class extends ai{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:pt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new st(0,0,e,t),this.scissorTest=!1,this.viewport=new st(0,0,e,t),this.textures=[];let i=n.count;for(let r=0;r<i;r++)this.textures[r]=new Lt({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:pt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=e,this.textures[i].image.height=t,this.textures[i].image.depth=n,this.textures[i].isData3DTexture!==!0&&(this.textures[i].isArrayTexture=this.textures[i].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let i=Object.assign({},e.textures[t].image);this.textures[t].source=new Er(i)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Mt=class extends wl{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Ca=class extends Lt{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=vt,this.minFilter=vt,this.wrapR=fn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Tl=class extends Lt{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=vt,this.minFilter=vt,this.wrapR=fn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var Pe=class s{static{this.prototype.isMatrix4=!0}constructor(e,t,n,i,r,a,o,l,c,h,u,d,f,p,v,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,a,o,l,c,h,u,d,f,p,v,g)}set(e,t,n,i,r,a,o,l,c,h,u,d,f,p,v,g){let m=this.elements;return m[0]=e,m[4]=t,m[8]=n,m[12]=i,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=u,m[14]=d,m[3]=f,m[7]=p,m[11]=v,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,i=1/nr.setFromMatrixColumn(e,0).length(),r=1/nr.setFromMatrixColumn(e,1).length(),a=1/nr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,i=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let d=a*h,f=a*u,p=o*h,v=o*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=f+p*c,t[5]=d-v*c,t[9]=-o*l,t[2]=v-d*c,t[6]=p+f*c,t[10]=a*l}else if(e.order==="YXZ"){let d=l*h,f=l*u,p=c*h,v=c*u;t[0]=d+v*o,t[4]=p*o-f,t[8]=a*c,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=f*o-p,t[6]=v+d*o,t[10]=a*l}else if(e.order==="ZXY"){let d=l*h,f=l*u,p=c*h,v=c*u;t[0]=d-v*o,t[4]=-a*u,t[8]=p+f*o,t[1]=f+p*o,t[5]=a*h,t[9]=v-d*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let d=a*h,f=a*u,p=o*h,v=o*u;t[0]=l*h,t[4]=p*c-f,t[8]=d*c+v,t[1]=l*u,t[5]=v*c+d,t[9]=f*c-p,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let d=a*l,f=a*c,p=o*l,v=o*c;t[0]=l*h,t[4]=v-d*u,t[8]=p*u+f,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=f*u+p,t[10]=d-v*u}else if(e.order==="XZY"){let d=a*l,f=a*c,p=o*l,v=o*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=d*u+v,t[5]=a*h,t[9]=f*u-p,t[2]=p*u-f,t[6]=o*h,t[10]=v*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(E0,e,A0)}lookAt(e,t,n){let i=this.elements;return bn.subVectors(e,t),bn.lengthSq()===0&&(bn.z=1),bn.normalize(),Ki.crossVectors(n,bn),Ki.lengthSq()===0&&(Math.abs(n.z)===1?bn.x+=1e-4:bn.z+=1e-4,bn.normalize(),Ki.crossVectors(n,bn)),Ki.normalize(),Bo.crossVectors(bn,Ki),i[0]=Ki.x,i[4]=Bo.x,i[8]=bn.x,i[1]=Ki.y,i[5]=Bo.y,i[9]=bn.y,i[2]=Ki.z,i[6]=Bo.z,i[10]=bn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],p=n[2],v=n[6],g=n[10],m=n[14],b=n[3],w=n[7],y=n[11],S=n[15],M=i[0],x=i[4],_=i[8],R=i[12],T=i[1],C=i[5],D=i[9],O=i[13],L=i[2],B=i[6],k=i[10],G=i[14],ee=i[3],X=i[7],Y=i[11],Q=i[15];return r[0]=a*M+o*T+l*L+c*ee,r[4]=a*x+o*C+l*B+c*X,r[8]=a*_+o*D+l*k+c*Y,r[12]=a*R+o*O+l*G+c*Q,r[1]=h*M+u*T+d*L+f*ee,r[5]=h*x+u*C+d*B+f*X,r[9]=h*_+u*D+d*k+f*Y,r[13]=h*R+u*O+d*G+f*Q,r[2]=p*M+v*T+g*L+m*ee,r[6]=p*x+v*C+g*B+m*X,r[10]=p*_+v*D+g*k+m*Y,r[14]=p*R+v*O+g*G+m*Q,r[3]=b*M+w*T+y*L+S*ee,r[7]=b*x+w*C+y*B+S*X,r[11]=b*_+w*D+y*k+S*Y,r[15]=b*R+w*O+y*G+S*Q,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],i=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],d=e[10],f=e[14],p=e[3],v=e[7],g=e[11],m=e[15],b=l*f-c*d,w=o*f-c*u,y=o*d-l*u,S=a*f-c*h,M=a*d-l*h,x=a*u-o*h;return t*(v*b-g*w+m*y)-n*(p*b-g*S+m*M)+i*(p*w-v*S+m*x)-r*(p*y-v*M+g*x)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],i=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],h=e[10];return t*(a*h-o*c)-n*(r*h-o*l)+i*(r*c-a*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],d=e[10],f=e[11],p=e[12],v=e[13],g=e[14],m=e[15],b=t*o-n*a,w=t*l-i*a,y=t*c-r*a,S=n*l-i*o,M=n*c-r*o,x=i*c-r*l,_=h*v-u*p,R=h*g-d*p,T=h*m-f*p,C=u*g-d*v,D=u*m-f*v,O=d*m-f*g,L=b*O-w*D+y*C+S*T-M*R+x*_;if(L===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let B=1/L;return e[0]=(o*O-l*D+c*C)*B,e[1]=(i*D-n*O-r*C)*B,e[2]=(v*x-g*M+m*S)*B,e[3]=(d*M-u*x-f*S)*B,e[4]=(l*T-a*O-c*R)*B,e[5]=(t*O-i*T+r*R)*B,e[6]=(g*y-p*x-m*w)*B,e[7]=(h*x-d*y+f*w)*B,e[8]=(a*D-o*T+c*_)*B,e[9]=(n*T-t*D-r*_)*B,e[10]=(p*M-v*y+m*b)*B,e[11]=(u*y-h*M-f*b)*B,e[12]=(o*R-a*C-l*_)*B,e[13]=(t*C-n*R+i*_)*B,e[14]=(v*w-p*S-g*b)*B,e[15]=(h*S-u*w+d*b)*B,this}scale(e){let t=this.elements,n=e.x,i=e.y,r=e.z;return t[0]*=n,t[4]*=i,t[8]*=r,t[1]*=n,t[5]*=i,t[9]*=r,t[2]*=n,t[6]*=i,t[10]*=r,t[3]*=n,t[7]*=i,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),i=Math.sin(t),r=1-n,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*a,0,c*l-i*o,h*l+i*a,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,r,a){return this.set(1,n,r,0,e,1,a,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){let i=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,u=o+o,d=r*c,f=r*h,p=r*u,v=a*h,g=a*u,m=o*u,b=l*c,w=l*h,y=l*u,S=n.x,M=n.y,x=n.z;return i[0]=(1-(v+m))*S,i[1]=(f+y)*S,i[2]=(p-w)*S,i[3]=0,i[4]=(f-y)*M,i[5]=(1-(d+m))*M,i[6]=(g+b)*M,i[7]=0,i[8]=(p+w)*x,i[9]=(g-b)*x,i[10]=(1-(d+v))*x,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){let i=this.elements;e.x=i[12],e.y=i[13],e.z=i[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=nr.set(i[0],i[1],i[2]).length(),o=nr.set(i[4],i[5],i[6]).length(),l=nr.set(i[8],i[9],i[10]).length();r<0&&(a=-a),Xn.copy(this);let c=1/a,h=1/o,u=1/l;return Xn.elements[0]*=c,Xn.elements[1]*=c,Xn.elements[2]*=c,Xn.elements[4]*=h,Xn.elements[5]*=h,Xn.elements[6]*=h,Xn.elements[8]*=u,Xn.elements[9]*=u,Xn.elements[10]*=u,t.setFromRotationMatrix(Xn),n.x=a,n.y=o,n.z=l,this}makePerspective(e,t,n,i,r,a,o=Un,l=!1){let c=this.elements,h=2*r/(t-e),u=2*r/(n-i),d=(t+e)/(t-e),f=(n+i)/(n-i),p,v;if(l)p=r/(a-r),v=a*r/(a-r);else if(o===Un)p=-(a+r)/(a-r),v=-2*a*r/(a-r);else if(o===Sr)p=-a/(a-r),v=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,i,r,a,o=Un,l=!1){let c=this.elements,h=2/(t-e),u=2/(n-i),d=-(t+e)/(t-e),f=-(n+i)/(n-i),p,v;if(l)p=1/(a-r),v=a/(a-r);else if(o===Un)p=-2/(a-r),v=-(a+r)/(a-r);else if(o===Sr)p=-1/(a-r),v=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},nr=new I,Xn=new Pe,E0=new I(0,0,0),A0=new I(1,1,1),Ki=new I,Bo=new I,bn=new I,hf=new Pe,uf=new Vt,Fn=class s{constructor(e=0,t=0,n=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let i=e.elements,r=i[0],a=i[4],o=i[8],l=i[1],c=i[5],h=i[9],u=i[2],d=i[6],f=i[10];switch(t){case"XYZ":this._y=Math.asin(Ge(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Ge(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ge(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Ge(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Ge(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Ge(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Te("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return hf.makeRotationFromQuaternion(e),this.setFromRotationMatrix(hf,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return uf.setFromEuler(this),this.setFromQuaternion(uf,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Fn.DEFAULT_ORDER="XYZ";var Ia=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},R0=0,df=new I,ir=new Vt,bi=new Pe,ko=new I,ha=new I,C0=new I,I0=new Vt,ff=new I(1,0,0),pf=new I(0,1,0),mf=new I(0,0,1),gf={type:"added"},P0={type:"removed"},sr={type:"childadded",child:null},xh={type:"childremoved",child:null},rt=class s extends ai{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:R0++}),this.uuid=jn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let e=new I,t=new Fn,n=new Vt,i=new I(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Pe},normalMatrix:{value:new Ne}}),this.matrix=new Pe,this.matrixWorld=new Pe,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ia,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ir.setFromAxisAngle(e,t),this.quaternion.multiply(ir),this}rotateOnWorldAxis(e,t){return ir.setFromAxisAngle(e,t),this.quaternion.premultiply(ir),this}rotateX(e){return this.rotateOnAxis(ff,e)}rotateY(e){return this.rotateOnAxis(pf,e)}rotateZ(e){return this.rotateOnAxis(mf,e)}translateOnAxis(e,t){return df.copy(e).applyQuaternion(this.quaternion),this.position.add(df.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ff,e)}translateY(e){return this.translateOnAxis(pf,e)}translateZ(e){return this.translateOnAxis(mf,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(bi.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ko.copy(e):ko.set(e,t,n);let i=this.parent;this.updateWorldMatrix(!0,!1),ha.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?bi.lookAt(ha,ko,this.up):bi.lookAt(ko,ha,this.up),this.quaternion.setFromRotationMatrix(bi),i&&(bi.extractRotation(i.matrixWorld),ir.setFromRotationMatrix(bi),this.quaternion.premultiply(ir.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(De("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(gf),sr.child=e,this.dispatchEvent(sr),sr.child=null):De("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(P0),xh.child=e,this.dispatchEvent(xh),xh.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),bi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),bi.multiply(e.parent.matrixWorld)),e.applyMatrix4(bi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(gf),sr.child=e,this.dispatchEvent(sr),sr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ha,e,C0),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ha,I0,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,i=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*i,r[13]+=n-r[1]*t-r[5]*n-r[9]*i,r[14]+=i-r[2]*t-r[6]*n-r[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(e),i.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));i.material=o}else i.material=r(e.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];i.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),u=a(e.shapes),d=a(e.skeletons),f=a(e.animations),p=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=i,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let i=e.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};rt.DEFAULT_UP=new I(0,1,0);rt.DEFAULT_MATRIX_AUTO_UPDATE=!0;rt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var en=class extends rt{constructor(){super(),this.isGroup=!0,this.type="Group"}},L0={type:"move"},Ar=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new en,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new en,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new I,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new I),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new en,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new I,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new I,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let i=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let v of e.hand.values()){let g=t.getJointPose(v,n),m=this._getHandJoint(c,v);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,p=.005;c.inputState.pinching&&d>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(i=t.getPose(e.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(L0)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new en;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Fp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Zi={h:0,s:0,l:0},zo={h:0,s:0,l:0};function vh(s,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?s+(e-s)*6*t:t<1/2?e:t<2/3?s+(e-s)*6*(2/3-t):s}var ne=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Tt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ke.colorSpaceToWorking(this,t),this}setRGB(e,t,n,i=ke.workingColorSpace){return this.r=e,this.g=t,this.b=n,ke.colorSpaceToWorking(this,i),this}setHSL(e,t,n,i=ke.workingColorSpace){if(e=Su(e,1),t=Ge(t,0,1),n=Ge(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=vh(a,r,e+1/3),this.g=vh(a,r,e),this.b=vh(a,r,e-1/3)}return ke.colorSpaceToWorking(this,i),this}setStyle(e,t=Tt){function n(r){r!==void 0&&parseFloat(r)<1&&Te("Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Te("Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);Te("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Tt){let n=Fp[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Te("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ci(e.r),this.g=Ci(e.g),this.b=Ci(e.b),this}copyLinearToSRGB(e){return this.r=yr(e.r),this.g=yr(e.g),this.b=yr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Tt){return ke.workingToColorSpace(Qt.copy(this),e),Math.round(Ge(Qt.r*255,0,255))*65536+Math.round(Ge(Qt.g*255,0,255))*256+Math.round(Ge(Qt.b*255,0,255))}getHexString(e=Tt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ke.workingColorSpace){ke.workingToColorSpace(Qt.copy(this),t);let n=Qt.r,i=Qt.g,r=Qt.b,a=Math.max(n,i,r),o=Math.min(n,i,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(i-r)/u+(i<r?6:0);break;case i:l=(r-n)/u+2;break;case r:l=(n-i)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=ke.workingColorSpace){return ke.workingToColorSpace(Qt.copy(this),t),e.r=Qt.r,e.g=Qt.g,e.b=Qt.b,e}getStyle(e=Tt){ke.workingToColorSpace(Qt.copy(this),e);let t=Qt.r,n=Qt.g,i=Qt.b;return e!==Tt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(Zi),this.setHSL(Zi.h+e,Zi.s+t,Zi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Zi),e.getHSL(zo);let n=wa(Zi.h,zo.h,t),i=wa(Zi.s,zo.s,t),r=wa(Zi.l,zo.l,t);return this.setHSL(n,i,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,i=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*i,this.g=r[1]*t+r[4]*n+r[7]*i,this.b=r[2]*t+r[5]*n+r[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Qt=new ne;ne.NAMES=Fp;var Pa=class s{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new ne(e),this.density=t}clone(){return new s(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var La=class extends rt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Fn,this.environmentIntensity=1,this.environmentRotation=new Fn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},qn=new I,Mi=new I,yh=new I,Si=new I,rr=new I,ar=new I,xf=new I,_h=new I,bh=new I,Mh=new I,Sh=new st,wh=new st,Th=new st,Ai=class s{constructor(e=new I,t=new I,n=new I){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),qn.subVectors(e,t),i.cross(qn);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(e,t,n,i,r){qn.subVectors(i,t),Mi.subVectors(n,t),yh.subVectors(e,t);let a=qn.dot(qn),o=qn.dot(Mi),l=qn.dot(yh),c=Mi.dot(Mi),h=Mi.dot(yh),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(c*l-o*h)*d,p=(a*h-o*l)*d;return r.set(1-f-p,p,f)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,Si)===null?!1:Si.x>=0&&Si.y>=0&&Si.x+Si.y<=1}static getInterpolation(e,t,n,i,r,a,o,l){return this.getBarycoord(e,t,n,i,Si)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Si.x),l.addScaledVector(a,Si.y),l.addScaledVector(o,Si.z),l)}static getInterpolatedAttribute(e,t,n,i,r,a){return Sh.setScalar(0),wh.setScalar(0),Th.setScalar(0),Sh.fromBufferAttribute(e,t),wh.fromBufferAttribute(e,n),Th.fromBufferAttribute(e,i),a.setScalar(0),a.addScaledVector(Sh,r.x),a.addScaledVector(wh,r.y),a.addScaledVector(Th,r.z),a}static isFrontFacing(e,t,n,i){return qn.subVectors(n,t),Mi.subVectors(e,t),qn.cross(Mi).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return qn.subVectors(this.c,this.b),Mi.subVectors(this.a,this.b),qn.cross(Mi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return s.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return s.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,r){return s.getInterpolation(e,this.a,this.b,this.c,t,n,i,r)}containsPoint(e){return s.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return s.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,i=this.b,r=this.c,a,o;rr.subVectors(i,n),ar.subVectors(r,n),_h.subVectors(e,n);let l=rr.dot(_h),c=ar.dot(_h);if(l<=0&&c<=0)return t.copy(n);bh.subVectors(e,i);let h=rr.dot(bh),u=ar.dot(bh);if(h>=0&&u<=h)return t.copy(i);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),t.copy(n).addScaledVector(rr,a);Mh.subVectors(e,r);let f=rr.dot(Mh),p=ar.dot(Mh);if(p>=0&&f<=p)return t.copy(r);let v=f*c-l*p;if(v<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(ar,o);let g=h*p-f*u;if(g<=0&&u-h>=0&&f-p>=0)return xf.subVectors(r,i),o=(u-h)/(u-h+(f-p)),t.copy(i).addScaledVector(xf,o);let m=1/(g+v+d);return a=v*m,o=d*m,t.copy(n).addScaledVector(rr,a).addScaledVector(ar,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Sn=class{constructor(e=new I(1/0,1/0,1/0),t=new I(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Yn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Yn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Yn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Yn):Yn.fromBufferAttribute(r,a),Yn.applyMatrix4(e.matrixWorld),this.expandByPoint(Yn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Ho.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ho.copy(n.boundingBox)),Ho.applyMatrix4(e.matrixWorld),this.union(Ho)}let i=e.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Yn),Yn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(ua),Vo.subVectors(this.max,ua),or.subVectors(e.a,ua),lr.subVectors(e.b,ua),cr.subVectors(e.c,ua),Ji.subVectors(lr,or),ji.subVectors(cr,lr),_s.subVectors(or,cr);let t=[0,-Ji.z,Ji.y,0,-ji.z,ji.y,0,-_s.z,_s.y,Ji.z,0,-Ji.x,ji.z,0,-ji.x,_s.z,0,-_s.x,-Ji.y,Ji.x,0,-ji.y,ji.x,0,-_s.y,_s.x,0];return!Eh(t,or,lr,cr,Vo)||(t=[1,0,0,0,1,0,0,0,1],!Eh(t,or,lr,cr,Vo))?!1:(Go.crossVectors(Ji,ji),t=[Go.x,Go.y,Go.z],Eh(t,or,lr,cr,Vo))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Yn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Yn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(wi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),wi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),wi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),wi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),wi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),wi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),wi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),wi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(wi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},wi=[new I,new I,new I,new I,new I,new I,new I,new I],Yn=new I,Ho=new Sn,or=new I,lr=new I,cr=new I,Ji=new I,ji=new I,_s=new I,ua=new I,Vo=new I,Go=new I,bs=new I;function Eh(s,e,t,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){bs.fromArray(s,r);let o=i.x*Math.abs(bs.x)+i.y*Math.abs(bs.y)+i.z*Math.abs(bs.z),l=e.dot(bs),c=t.dot(bs),h=n.dot(bs);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var Ri=D0();function D0(){let s=new ArrayBuffer(4),e=new Float32Array(s),t=new Uint32Array(s),n=new Uint32Array(512),i=new Uint32Array(512);for(let l=0;l<256;++l){let c=l-127;c<-27?(n[l]=0,n[l|256]=32768,i[l]=24,i[l|256]=24):c<-14?(n[l]=1024>>-c-14,n[l|256]=1024>>-c-14|32768,i[l]=-c-1,i[l|256]=-c-1):c<=15?(n[l]=c+15<<10,n[l|256]=c+15<<10|32768,i[l]=13,i[l|256]=13):c<128?(n[l]=31744,n[l|256]=64512,i[l]=24,i[l|256]=24):(n[l]=31744,n[l|256]=64512,i[l]=13,i[l|256]=13)}let r=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,h=0;for(;(c&8388608)===0;)c<<=1,h-=8388608;c&=-8388609,h+=947912704,r[l]=c|h}for(let l=1024;l<2048;++l)r[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)a[l]=l<<23;a[31]=1199570944,a[32]=2147483648;for(let l=33;l<63;++l)a[l]=2147483648+(l-32<<23);a[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(o[l]=1024);return{floatView:e,uint32View:t,baseTable:n,shiftTable:i,mantissaTable:r,exponentTable:a,offsetTable:o}}function N0(s){Math.abs(s)>65504&&Te("DataUtils.toHalfFloat(): Value out of range."),s=Ge(s,-65504,65504),Ri.floatView[0]=s;let e=Ri.uint32View[0],t=e>>23&511;return Ri.baseTable[t]+((e&8388607)>>Ri.shiftTable[t])}function U0(s){let e=s>>10;return Ri.uint32View[0]=Ri.mantissaTable[Ri.offsetTable[e]+(s&1023)]+Ri.exponentTable[e],Ri.floatView[0]}var oi=class{static toHalfFloat(e){return N0(e)}static fromHalfFloat(e){return U0(e)}},Rt=new I,Wo=new ie,F0=0,Je=class extends ai{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:F0++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=bu,this.updateRanges=[],this.gpuType=tn,this.version=0,this._normalizationScale=e!==void 0?Rc(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Wo.fromBufferAttribute(this,t),Wo.applyMatrix3(e),this.setXY(t,Wo.x,Wo.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Rt.fromBufferAttribute(this,t),Rt.applyMatrix3(e),this.setXYZ(t,Rt.x,Rt.y,Rt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Rt.fromBufferAttribute(this,t),Rt.applyMatrix4(e),this.setXYZ(t,Rt.x,Rt.y,Rt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Rt.fromBufferAttribute(this,t),Rt.applyNormalMatrix(e),this.setXYZ(t,Rt.x,Rt.y,Rt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Rt.fromBufferAttribute(this,t),Rt.transformDirection(e),this.setXYZ(t,Rt.x,Rt.y,Rt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Tu(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Eu(e,this.array)}};var Da=class extends Je{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Na=class extends Je{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var ze=class extends Je{constructor(e,t,n){super(new Float32Array(e),t,n)}},O0=new Sn,da=new I,Ah=new I,pn=class{constructor(e=new I,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):O0.setFromPoints(e).getCenter(n);let i=0;for(let r=0,a=e.length;r<a;r++)i=Math.max(i,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;da.subVectors(e,this.center);let t=da.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(da,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ah.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(da.copy(e.center).add(Ah)),this.expandByPoint(da.copy(e.center).sub(Ah))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},B0=0,Nn=new Pe,Rh=new rt,hr=new I,Mn=new Sn,fa=new Sn,Ht=new I,tt=class s extends ai{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:B0++}),this.uuid=jn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(a0(e)?Na:Da)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Ne().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Nn.makeRotationFromQuaternion(e),this.applyMatrix4(Nn),this}rotateX(e){return Nn.makeRotationX(e),this.applyMatrix4(Nn),this}rotateY(e){return Nn.makeRotationY(e),this.applyMatrix4(Nn),this}rotateZ(e){return Nn.makeRotationZ(e),this.applyMatrix4(Nn),this}translate(e,t,n){return Nn.makeTranslation(e,t,n),this.applyMatrix4(Nn),this}scale(e,t,n){return Nn.makeScale(e,t,n),this.applyMatrix4(Nn),this}lookAt(e){return Rh.lookAt(e),Rh.updateMatrix(),this.applyMatrix4(Rh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(hr).negate(),this.translate(hr.x,hr.y,hr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let i=0,r=e.length;i<r;i++){let a=e[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ze(n,3))}else{let n=Math.min(e.length,t.count);for(let i=0;i<n;i++){let r=e[i];t.setXYZ(i,r.x,r.y,r.z||0)}e.length>t.count&&Te("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Sn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){De("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new I(-1/0,-1/0,-1/0),new I(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){let r=t[n];Mn.setFromBufferAttribute(r),this.morphTargetsRelative?(Ht.addVectors(this.boundingBox.min,Mn.min),this.boundingBox.expandByPoint(Ht),Ht.addVectors(this.boundingBox.max,Mn.max),this.boundingBox.expandByPoint(Ht)):(this.boundingBox.expandByPoint(Mn.min),this.boundingBox.expandByPoint(Mn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&De('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new pn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){De("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new I,1/0);return}if(e){let n=this.boundingSphere.center;if(Mn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];fa.setFromBufferAttribute(o),this.morphTargetsRelative?(Ht.addVectors(Mn.min,fa.min),Mn.expandByPoint(Ht),Ht.addVectors(Mn.max,fa.max),Mn.expandByPoint(Ht)):(Mn.expandByPoint(fa.min),Mn.expandByPoint(fa.max))}Mn.getCenter(n);let i=0;for(let r=0,a=e.count;r<a;r++)Ht.fromBufferAttribute(e,r),i=Math.max(i,n.distanceToSquared(Ht));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Ht.fromBufferAttribute(o,c),l&&(hr.fromBufferAttribute(e,c),Ht.add(hr)),i=Math.max(i,n.distanceToSquared(Ht))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&De('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){De("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,i=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new Je(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(n.count);for(let R=0;R<n.count;R++)o[R]=new I,l[R]=new I;let h=new I,u=new I,d=new I,f=new ie,p=new ie,v=new ie,g=new I,m=new I;function b(R,T,C){c[R]=c[T]=c[C]=1,h.fromBufferAttribute(n,R),u.fromBufferAttribute(n,T),d.fromBufferAttribute(n,C),f.fromBufferAttribute(r,R),p.fromBufferAttribute(r,T),v.fromBufferAttribute(r,C),u.sub(h),d.sub(h),p.sub(f),v.sub(f);let D=1/(p.x*v.y-v.x*p.y);isFinite(D)&&(g.copy(u).multiplyScalar(v.y).addScaledVector(d,-p.y).multiplyScalar(D),m.copy(d).multiplyScalar(p.x).addScaledVector(u,-v.x).multiplyScalar(D),o[R].add(g),o[T].add(g),o[C].add(g),l[R].add(m),l[T].add(m),l[C].add(m))}let w=this.groups;w.length===0&&(w=[{start:0,count:e.count}]);for(let R=0,T=w.length;R<T;++R){let C=w[R],D=C.start,O=C.count;for(let L=D,B=D+O;L<B;L+=3)b(e.getX(L+0),e.getX(L+1),e.getX(L+2))}let y=new I,S=new I,M=new I,x=new I;function _(R){M.fromBufferAttribute(i,R),x.copy(M);let T=o[R];y.copy(T),y.sub(M.multiplyScalar(M.dot(T))).normalize(),S.crossVectors(x,T);let D=S.dot(l[R])<0?-1:1;a.setXYZW(R,y.x,y.y,y.z,D)}for(let R=0,T=n.count;R<T;++R)c[R]&&_(R);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new Je(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let i=new I,r=new I,a=new I,o=new I,l=new I,c=new I,h=new I,u=new I;if(e)for(let d=0,f=e.count;d<f;d+=3){let p=e.getX(d+0),v=e.getX(d+1),g=e.getX(d+2);i.fromBufferAttribute(t,p),r.fromBufferAttribute(t,v),a.fromBufferAttribute(t,g),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),o.fromBufferAttribute(n,p),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,g),o.add(h),l.add(h),c.add(h),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let d=0,f=t.count;d<f;d+=3)i.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Ht.fromBufferAttribute(e,t),Ht.normalize(),e.setXYZ(t,Ht.x,Ht.y,Ht.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),f=0,p=0;for(let v=0,g=l.length;v<g;v++){o.isInterleavedBufferAttribute?f=l[v]*o.data.stride+o.offset:f=l[v]*h;for(let m=0;m<h;m++)d[p++]=c[f++]}return new Je(d,h,u)}if(this.index===null)return Te("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new s,n=this.index.array,i=this.attributes;for(let o in i){let l=i[o],c=e(l,n);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=e(d,n);l.push(f)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let i={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(e.data))}h.length>0&&(i[l]=h,r=!0)}r&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let i=e.attributes;for(let c in i){let h=i[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Rs=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=bu,this.updateRanges=[],this.version=0,this.uuid=jn()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let i=0,r=this.stride;i<r;i++)this.array[e+i]=t.array[n+i];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=vf(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),i=new this.constructor(n,this.stride);return i.setUsage(this.usage),i}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=vf(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function vf(s){return s.buffer._uuid===void 0&&(s.buffer._uuid=jn()),s.byteOffset===0&&s.byteLength===s.buffer.byteLength?s.buffer._uuid:s.buffer._uuid+":"+s.byteOffset+":"+s.byteLength}var on=new I,ts=class s{constructor(e,t,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=i,this._normalizationScale=e!==void 0?Rc(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)on.fromBufferAttribute(this,t),on.applyMatrix4(e),this.setXYZ(t,on.x,on.y,on.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)on.fromBufferAttribute(this,t),on.applyNormalMatrix(e),this.setXYZ(t,on.x,on.y,on.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)on.fromBufferAttribute(this,t),on.transformDirection(e),this.setXYZ(t,on.x,on.y,on.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Ra("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[i+r])}return new Je(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new s(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Ra("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Tu(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Eu(e,this.data.array)}},Ch=new I,k0=new I,z0=new Ne,$n=class{constructor(e=new I(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let i=Ch.subVectors(n,t).cross(k0.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let i=e.delta(Ch),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(i,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||z0.getNormalMatrix(e),i=this.coplanarPoint(Ch).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},H0=0,ln=class extends ai{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:H0++}),this.uuid=jn(),this.name="",this.type="Material",this.blending=ls,this.side=ui,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=au,this.blendDst=ou,this.blendEquation=Hs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ne(0,0,0),this.blendAlpha=0,this.depthFunc=br,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ep,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ml,this.stencilZFail=ml,this.stencilZPass=ml,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){Te(`Material: parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){Te(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector2&&n&&n.isVector2||i&&i.isEuler&&n&&n.isEuler||i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=i(e.textures),a=i(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new ne().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new $n().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new ie().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new ie().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let i=t.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Rr=class extends ln{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new ne(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},ur,pa=new I,dr=new I,fr=new I,pr=new ie,ma=new ie,Op=new Pe,Xo=new I,ga=new I,qo=new I,yf=new ie,Ih=new ie,_f=new ie,Ua=class extends rt{constructor(e=new Rr){if(super(),this.isSprite=!0,this.type="Sprite",ur===void 0){ur=new tt;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Rs(t,5);ur.setIndex([0,1,2,0,2,3]),ur.setAttribute("position",new ts(n,3,0,!1)),ur.setAttribute("uv",new ts(n,2,3,!1))}this.geometry=ur,this.material=e,this.center=new ie(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&De('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),dr.setFromMatrixScale(this.matrixWorld),Op.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),fr.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&dr.multiplyScalar(-fr.z);let n=this.material.rotation,i,r;n!==0&&(r=Math.cos(n),i=Math.sin(n));let a=this.center;Yo(Xo.set(-.5,-.5,0),fr,a,dr,i,r),Yo(ga.set(.5,-.5,0),fr,a,dr,i,r),Yo(qo.set(.5,.5,0),fr,a,dr,i,r),yf.set(0,0),Ih.set(1,0),_f.set(1,1);let o=e.ray.intersectTriangle(Xo,ga,qo,!1,pa);if(o===null&&(Yo(ga.set(-.5,.5,0),fr,a,dr,i,r),Ih.set(0,1),o=e.ray.intersectTriangle(Xo,qo,ga,!1,pa),o===null))return;let l=e.ray.origin.distanceTo(pa);l<e.near||l>e.far||t.push({distance:l,point:pa.clone(),uv:Ai.getInterpolation(pa,Xo,ga,qo,yf,Ih,_f,new ie),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function Yo(s,e,t,n,i,r){pr.subVectors(s,t).addScalar(.5).multiply(n),i!==void 0?(ma.x=r*pr.x-i*pr.y,ma.y=i*pr.x+r*pr.y):ma.copy(pr),s.copy(e),s.x+=ma.x,s.y+=ma.y,s.applyMatrix4(Op)}var Ti=new I,Ph=new I,$o=new I,Ko=new I,Cs=class{constructor(e=new I,t=new I(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Ti)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Ti.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Ti.copy(this.origin).addScaledVector(this.direction,t),Ti.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){Ph.copy(e).add(t).multiplyScalar(.5),$o.copy(t).sub(e).normalize(),Ko.copy(this.origin).sub(Ph);let r=e.distanceTo(t)*.5,a=-this.direction.dot($o),o=Ko.dot(this.direction),l=-Ko.dot($o),c=Ko.lengthSq(),h=Math.abs(1-a*a),u,d,f,p;if(h>0)if(u=a*l-o,d=a*o-l,p=r*h,u>=0)if(d>=-p)if(d<=p){let v=1/h;u*=v,d*=v,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-p?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=p?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(Ph).addScaledVector($o,d),f}intersectSphere(e,t){if(e.radius<0)return null;Ti.subVectors(e.center,this.origin);let n=Ti.dot(this.direction),i=Ti.dot(Ti)-n*n,r=e.radius*e.radius;if(i>r)return null;let a=Math.sqrt(r-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,i=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,i=(e.min.x-d.x)*c),h>=0?(r=(e.min.y-d.y)*h,a=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,a=(e.min.y-d.y)*h),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),u>=0?(o=(e.min.z-d.z)*u,l=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,l=(e.min.z-d.z)*u),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,Ti)!==null}intersectTriangle(e,t,n,i,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,v=t.y-a.y,g=t.z-a.z,m=n.x-a.x,b=n.y-a.y,w=n.z-a.z,y=Math.abs(l),S=Math.abs(c),M=Math.abs(h),x,_,R,T,C,D,O,L,B,k,G,ee;if(y>=S&&y>=M?(R=l,D=u,B=p,ee=m,l>=0?(x=c,_=h,T=d,C=f,O=v,L=g,k=b,G=w):(x=h,_=c,T=f,C=d,O=g,L=v,k=w,G=b)):S>=M?(R=c,D=d,B=v,ee=b,c>=0?(x=h,_=l,T=f,C=u,O=g,L=p,k=w,G=m):(x=l,_=h,T=u,C=f,O=p,L=g,k=m,G=w)):(R=h,D=f,B=g,ee=w,h>=0?(x=l,_=c,T=u,C=d,O=p,L=v,k=m,G=b):(x=c,_=l,T=d,C=u,O=v,L=p,k=b,G=m)),R===0)return null;let X=x/R,Y=_/R,Q=1/R,ye=T-X*D,Ae=C-Y*D,K=O-X*B,ge=L-Y*B,be=k-X*ee,Ce=G-Y*ee,xe=be*ge-Ce*K,Oe=ye*Ce-Ae*be,Et=K*Ae-ge*ye;if(i){if(xe<0||Oe<0||Et<0)return null}else if((xe<0||Oe<0||Et<0)&&(xe>0||Oe>0||Et>0))return null;let Le=xe+Oe+Et;if(Le===0)return null;let nt=Q*(xe*D+Oe*B+Et*ee);return(Le>0?nt<0:nt>0)?null:this.at(nt/Le,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Gt=class extends ln{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ne(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Fn,this.combine=lu,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},bf=new Pe,Ms=new Cs,Zo=new pn,Mf=new I,Jo=new I,jo=new I,Qo=new I,Lh=new I,el=new I,Sf=new I,tl=new I,Ze=class extends rt{constructor(e=new tt,t=new Gt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(i,e);let o=this.morphTargetInfluences;if(r&&o){el.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],u=r[l];h!==0&&(Lh.fromBufferAttribute(u,e),a?el.addScaledVector(Lh,h):el.addScaledVector(Lh.sub(t),h))}t.add(el)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Zo.copy(n.boundingSphere),Zo.applyMatrix4(r),Ms.copy(e.ray).recast(e.near),!(Zo.containsPoint(Ms.origin)===!1&&(Ms.intersectSphere(Zo,Mf)===null||Ms.origin.distanceToSquared(Mf)>(e.far-e.near)**2))&&(bf.copy(r).invert(),Ms.copy(e.ray).applyMatrix4(bf),!(n.boundingBox!==null&&Ms.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Ms)))}_computeIntersections(e,t,n){let i,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,v=d.length;p<v;p++){let g=d[p],m=a[g.materialIndex],b=Math.max(g.start,f.start),w=Math.min(o.count,Math.min(g.start+g.count,f.start+f.count));for(let y=b,S=w;y<S;y+=3){let M=o.getX(y),x=o.getX(y+1),_=o.getX(y+2);i=nl(this,m,e,n,c,h,u,M,x,_),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=g.materialIndex,t.push(i))}}else{let p=Math.max(0,f.start),v=Math.min(o.count,f.start+f.count);for(let g=p,m=v;g<m;g+=3){let b=o.getX(g),w=o.getX(g+1),y=o.getX(g+2);i=nl(this,a,e,n,c,h,u,b,w,y),i&&(i.faceIndex=Math.floor(g/3),t.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,v=d.length;p<v;p++){let g=d[p],m=a[g.materialIndex],b=Math.max(g.start,f.start),w=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let y=b,S=w;y<S;y+=3){let M=y,x=y+1,_=y+2;i=nl(this,m,e,n,c,h,u,M,x,_),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=g.materialIndex,t.push(i))}}else{let p=Math.max(0,f.start),v=Math.min(l.count,f.start+f.count);for(let g=p,m=v;g<m;g+=3){let b=g,w=g+1,y=g+2;i=nl(this,a,e,n,c,h,u,b,w,y),i&&(i.faceIndex=Math.floor(g/3),t.push(i))}}}};function V0(s,e,t,n,i,r,a,o){let l;if(e.side===$t?l=n.intersectTriangle(a,r,i,!0,o):l=n.intersectTriangle(i,r,a,e.side===ui,o),l===null)return null;tl.copy(o),tl.applyMatrix4(s.matrixWorld);let c=t.ray.origin.distanceTo(tl);return c<t.near||c>t.far?null:{distance:c,point:tl.clone(),object:s}}function nl(s,e,t,n,i,r,a,o,l,c){s.getVertexPosition(o,Jo),s.getVertexPosition(l,jo),s.getVertexPosition(c,Qo);let h=V0(s,e,t,n,Jo,jo,Qo,Sf);if(h){let u=new I;Ai.getBarycoord(Sf,Jo,jo,Qo,u),i&&(h.uv=Ai.getInterpolatedAttribute(i,o,l,c,u,new ie)),r&&(h.uv1=Ai.getInterpolatedAttribute(r,o,l,c,u,new ie)),a&&(h.normal=Ai.getInterpolatedAttribute(a,o,l,c,u,new I),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new I,materialIndex:0};Ai.getNormal(Jo,jo,Qo,d.normal),h.face=d,h.barycoord=u}return h}var xa=new st,wf=new st,Tf=new st,G0=new st,Ef=new Pe,il=new I,Dh=new pn,Af=new Pe,Nh=new Cs,Fa=class extends Ze{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Hh,this.bindMatrix=new Pe,this.bindMatrixInverse=new Pe,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Sn),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,il),this.boundingBox.expandByPoint(il)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new pn),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,il),this.boundingSphere.expandByPoint(il)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}raycast(e,t){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Dh.copy(this.boundingSphere),Dh.applyMatrix4(i),e.ray.intersectsSphere(Dh)!==!1&&(Af.copy(i).invert(),Nh.copy(e.ray).applyMatrix4(Af),!(this.boundingBox!==null&&Nh.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,Nh)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new st,t=this.geometry.attributes.skinWeight;for(let n=0,i=t.count;n<i;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Hh?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Mp?this.bindMatrixInverse.copy(this.bindMatrix).invert():Te("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,i=this.geometry;wf.fromBufferAttribute(i.attributes.skinIndex,e),Tf.fromBufferAttribute(i.attributes.skinWeight,e),t.isVector4?(xa.copy(t),t.set(0,0,0,0)):(xa.set(t.x,t.y,t.z,1),t.set(0,0,0)),xa.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let a=Tf.getComponent(r);if(a!==0){let o=wf.getComponent(r);Ef.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),t.addScaledVector(G0.copy(xa).applyMatrix4(Ef),a)}}return t.isVector4&&(t.w=xa.w),t.applyMatrix4(this.bindMatrixInverse)}},Cr=class extends rt{constructor(){super(),this.isBone=!0,this.type="Bone"}},li=class extends Lt{constructor(e=null,t=1,n=1,i,r,a,o,l,c=vt,h=vt,u,d){super(null,a,o,l,c,h,i,r,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Rf=new Pe,W0=new Pe,Oa=class s{constructor(e=[],t=[]){this.uuid=jn(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){Te("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new Pe)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new Pe;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let r=0,a=e.length;r<a;r++){let o=e[r]?e[r].matrixWorld:W0;Rf.multiplyMatrices(o,t[r]),Rf.toArray(n,r*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new s(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new li(t,e,e,zn,tn);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let i=this.bones[t];if(i.name===e)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,i=e.bones.length;n<i;n++){let r=e.bones[n],a=t[r];a===void 0&&(Te("Skeleton: No bone found with UUID:",r),a=new Cr),this.bones.push(a),this.boneInverses.push(new Pe().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let i=0,r=t.length;i<r;i++){let a=t[i];e.bones.push(a.uuid);let o=n[i];e.boneInverses.push(o.toArray())}return e}},On=class extends Je{constructor(e,t,n,i=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},mr=new Pe,Cf=new Pe,sl=[],If=new Sn,X0=new Pe,va=new Ze,ya=new pn,wn=class extends Ze{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new On(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,X0)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Sn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,mr),If.copy(e.boundingBox).applyMatrix4(mr),this.boundingBox.union(If)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new pn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,mr),ya.copy(e.boundingSphere).applyMatrix4(mr),this.boundingSphere.union(ya)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(e,t){let n=this.matrixWorld,i=this.count;if(va.geometry=this.geometry,va.material=this.material,va.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ya.copy(this.boundingSphere),ya.applyMatrix4(n),e.ray.intersectsSphere(ya)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,mr),Cf.multiplyMatrices(n,mr),va.matrixWorld=Cf,va.raycast(e,sl);for(let a=0,o=sl.length;a<o;a++){let l=sl[a];l.instanceId=r,l.object=this,t.push(l)}sl.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new On(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new li(new Float32Array(i*this.count),i,this.count,Yl,tn));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=i*e;return r[l]=o,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Ss=new pn,q0=new ie(.5,.5),rl=new I,ns=class{constructor(e=new $n,t=new $n,n=new $n,i=new $n,r=new $n,a=new $n){this.planes=[e,t,n,i,r,a]}set(e,t,n,i,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Un,n=!1){let i=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],f=r[7],p=r[8],v=r[9],g=r[10],m=r[11],b=r[12],w=r[13],y=r[14],S=r[15];if(i[0].setComponents(c-a,f-h,m-p,S-b).normalize(),i[1].setComponents(c+a,f+h,m+p,S+b).normalize(),i[2].setComponents(c+o,f+u,m+v,S+w).normalize(),i[3].setComponents(c-o,f-u,m-v,S-w).normalize(),n)i[4].setComponents(l,d,g,y).normalize(),i[5].setComponents(c-l,f-d,m-g,S-y).normalize();else if(i[4].setComponents(c-l,f-d,m-g,S-y).normalize(),t===Un)i[5].setComponents(c+l,f+d,m+g,S+y).normalize();else if(t===Sr)i[5].setComponents(l,d,g,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ss.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ss.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ss)}intersectsSprite(e){Ss.center.set(0,0,0);let t=q0.distanceTo(e.center);return Ss.radius=.7071067811865476+t,Ss.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ss)}intersectsSphere(e){let t=this.planes,n=e.center,i=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let i=t[n];if(rl.x=i.normal.x>0?e.max.x:e.min.x,rl.y=i.normal.y>0?e.max.y:e.min.y,rl.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(rl)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Pf=new Pe,El=class s{constructor(){this.coordinateSystem=Un,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let i=0;i<t.length;i++){let r=t[i];Pf.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[i]===void 0&&(n[i]=new ns),n[i].setFromProjectionMatrix(Pf,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let i=0;i<e._count;i++)t[i]===void 0&&(t[i]=new ns),t[i].copy(n[i]);return this._count=e._count,this}clone(){return new s().copy(this)}};var Ir=class extends ln{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new ne(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Al=new I,Rl=new I,Lf=new Pe,_a=new Cs,al=new pn,Uh=new I,Df=new I,Is=class extends rt{constructor(e=new tt,t=new Ir){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let i=1,r=t.count;i<r;i++)Al.fromBufferAttribute(t,i-1),Rl.fromBufferAttribute(t,i),n[i]=n[i-1],n[i]+=Al.distanceTo(Rl);e.setAttribute("lineDistance",new ze(n,1))}else Te("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,i=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),al.copy(n.boundingSphere),al.applyMatrix4(i),al.radius+=r,e.ray.intersectsSphere(al)===!1)return;Lf.copy(i).invert(),_a.copy(e.ray).applyMatrix4(Lf);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){let f=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let v=f,g=p-1;v<g;v+=c){let m=h.getX(v),b=h.getX(v+1),w=ol(this,e,_a,l,m,b,v);w&&t.push(w)}if(this.isLineLoop){let v=h.getX(p-1),g=h.getX(f),m=ol(this,e,_a,l,v,g,p-1);m&&t.push(m)}}else{let f=Math.max(0,a.start),p=Math.min(d.count,a.start+a.count);for(let v=f,g=p-1;v<g;v+=c){let m=ol(this,e,_a,l,v,v+1,v);m&&t.push(m)}if(this.isLineLoop){let v=ol(this,e,_a,l,p-1,f,p-1);v&&t.push(v)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function ol(s,e,t,n,i,r,a){let o=s.geometry.attributes.position;if(Al.fromBufferAttribute(o,i),Rl.fromBufferAttribute(o,r),t.distanceSqToSegment(Al,Rl,Uh,Df)>n)return;Uh.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(Uh);if(!(c<e.near||c>e.far))return{distance:c,point:Df.clone().applyMatrix4(s.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:s}}var Nf=new I,Uf=new I,Ba=class extends Is{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let i=0,r=t.count;i<r;i+=2)Nf.fromBufferAttribute(t,i),Uf.fromBufferAttribute(t,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+Nf.distanceTo(Uf);e.setAttribute("lineDistance",new ze(n,1))}else Te("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},ka=class extends Is{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},Pr=class extends ln{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new ne(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Ff=new Pe,qh=new Cs,ll=new pn,cl=new I,Pi=class extends rt{constructor(e=new tt,t=new Pr){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,i=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ll.copy(n.boundingSphere),ll.applyMatrix4(i),ll.radius+=r,e.ray.intersectsSphere(ll)===!1)return;Ff.copy(i).invert(),qh.copy(e.ray).applyMatrix4(Ff);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){let d=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let p=d,v=f;p<v;p++){let g=c.getX(p);cl.fromBufferAttribute(u,g),Of(cl,g,l,i,e,t,this)}}else{let d=Math.max(0,a.start),f=Math.min(u.count,a.start+a.count);for(let p=d,v=f;p<v;p++)cl.fromBufferAttribute(u,p),Of(cl,p,l,i,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Of(s,e,t,n,i,r,a){let o=qh.distanceSqToPoint(s);if(o<t){let l=new I;qh.closestPointToPoint(s,l),l.applyMatrix4(n);let c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var za=class extends Lt{constructor(e=[],t=Gs,n,i,r,a,o,l,c,h){super(e,t,n,i,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Ps=class extends Lt{constructor(e,t,n,i,r,a,o,l,c){super(e,t,n,i,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Li=class extends Lt{constructor(e,t,n=Jn,i,r,a,o=vt,l=vt,c,h=Ii,u=1){if(h!==Ii&&h!==ki)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:u};super(d,i,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Er(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Ha=class extends Li{constructor(e,t=Jn,n=Gs,i,r,a=vt,o=vt,l,c=Ii){let h={width:e,height:e,depth:1},u=[h,h,h,h,h,h];super(e,e,t,n,i,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Va=class extends Lt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},ci=class s extends tt{constructor(e=1,t=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};let o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],d=0,f=0;p("z","y","x",-1,-1,n,t,e,a,r,0),p("z","y","x",1,-1,n,t,-e,a,r,1),p("x","z","y",1,1,e,n,t,i,a,2),p("x","z","y",1,-1,e,n,-t,i,a,3),p("x","y","z",1,-1,e,t,n,i,r,4),p("x","y","z",-1,-1,e,t,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new ze(c,3)),this.setAttribute("normal",new ze(h,3)),this.setAttribute("uv",new ze(u,2));function p(v,g,m,b,w,y,S,M,x,_,R){let T=y/x,C=S/_,D=y/2,O=S/2,L=M/2,B=x+1,k=_+1,G=0,ee=0,X=new I;for(let Y=0;Y<k;Y++){let Q=Y*C-O;for(let ye=0;ye<B;ye++){let Ae=ye*T-D;X[v]=Ae*b,X[g]=Q*w,X[m]=L,c.push(X.x,X.y,X.z),X[v]=0,X[g]=0,X[m]=M>0?1:-1,h.push(X.x,X.y,X.z),u.push(ye/x),u.push(1-Y/_),G+=1}}for(let Y=0;Y<_;Y++)for(let Q=0;Q<x;Q++){let ye=d+Q+B*Y,Ae=d+Q+B*(Y+1),K=d+(Q+1)+B*(Y+1),ge=d+(Q+1)+B*Y;l.push(ye,Ae,ge),l.push(Ae,K,ge),ee+=6}o.addGroup(f,ee,R),f+=ee,d+=G}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var Bn=class s extends tt{constructor(e=1,t=1,n=1,i=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;i=Math.floor(i),r=Math.floor(r);let h=[],u=[],d=[],f=[],p=0,v=[],g=n/2,m=0;b(),a===!1&&(e>0&&w(!0),t>0&&w(!1)),this.setIndex(h),this.setAttribute("position",new ze(u,3)),this.setAttribute("normal",new ze(d,3)),this.setAttribute("uv",new ze(f,2));function b(){let y=new I,S=new I,M=0,x=(t-e)/n;for(let _=0;_<=r;_++){let R=[],T=_/r,C=T*(t-e)+e;for(let D=0;D<=i;D++){let O=D/i,L=O*l+o,B=Math.sin(L),k=Math.cos(L);S.x=C*B,S.y=-T*n+g,S.z=C*k,u.push(S.x,S.y,S.z),y.set(B,x,k).normalize(),d.push(y.x,y.y,y.z),f.push(O,1-T),R.push(p++)}v.push(R)}for(let _=0;_<i;_++)for(let R=0;R<r;R++){let T=v[R][_],C=v[R+1][_],D=v[R+1][_+1],O=v[R][_+1];(e>0||R!==0)&&(h.push(T,C,O),M+=3),(t>0||R!==r-1)&&(h.push(C,D,O),M+=3)}c.addGroup(m,M,0),m+=M}function w(y){let S=p,M=new ie,x=new I,_=0,R=y===!0?e:t,T=y===!0?1:-1;for(let D=1;D<=i;D++)u.push(0,g*T,0),d.push(0,T,0),f.push(.5,.5),p++;let C=p;for(let D=0;D<=i;D++){let L=D/i*l+o,B=Math.cos(L),k=Math.sin(L);x.x=R*k,x.y=g*T,x.z=R*B,u.push(x.x,x.y,x.z),d.push(0,T,0),M.x=B*.5+.5,M.y=k*.5*T+.5,f.push(M.x,M.y),p++}for(let D=0;D<i;D++){let O=S+D,L=C+D;y===!0?h.push(L,L+1,O):h.push(L+1,L,O),_+=3}c.addGroup(m,_,y===!0?1:2),m+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},is=class s extends Bn{constructor(e=1,t=1,n=32,i=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,n,i,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:i,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new s(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Ga=class s extends tt{constructor(e=[],t=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:i};let r=[],a=[];o(i),c(n),h(),this.setAttribute("position",new ze(r,3)),this.setAttribute("normal",new ze(r.slice(),3)),this.setAttribute("uv",new ze(a,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function o(b){let w=new I,y=new I,S=new I;for(let M=0;M<t.length;M+=3)f(t[M+0],w),f(t[M+1],y),f(t[M+2],S),l(w,y,S,b)}function l(b,w,y,S){let M=S+1,x=[];for(let _=0;_<=M;_++){x[_]=[];let R=b.clone().lerp(y,_/M),T=w.clone().lerp(y,_/M),C=M-_;for(let D=0;D<=C;D++)D===0&&_===M?x[_][D]=R:x[_][D]=R.clone().lerp(T,D/C)}for(let _=0;_<M;_++)for(let R=0;R<2*(M-_)-1;R++){let T=Math.floor(R/2);R%2===0?(d(x[_][T+1]),d(x[_+1][T]),d(x[_][T])):(d(x[_][T+1]),d(x[_+1][T+1]),d(x[_+1][T]))}}function c(b){let w=new I;for(let y=0;y<r.length;y+=3)w.x=r[y+0],w.y=r[y+1],w.z=r[y+2],w.normalize().multiplyScalar(b),r[y+0]=w.x,r[y+1]=w.y,r[y+2]=w.z}function h(){let b=new I;for(let w=0;w<r.length;w+=3){b.x=r[w+0],b.y=r[w+1],b.z=r[w+2];let y=g(b)/2/Math.PI+.5,S=m(b)/Math.PI+.5;a.push(y,1-S)}p(),u()}function u(){for(let b=0;b<a.length;b+=6){let w=a[b+0],y=a[b+2],S=a[b+4],M=Math.max(w,y,S),x=Math.min(w,y,S);M>.9&&x<.1&&(w<.2&&(a[b+0]+=1),y<.2&&(a[b+2]+=1),S<.2&&(a[b+4]+=1))}}function d(b){r.push(b.x,b.y,b.z)}function f(b,w){let y=b*3;w.x=e[y+0],w.y=e[y+1],w.z=e[y+2]}function p(){let b=new I,w=new I,y=new I,S=new I,M=new ie,x=new ie,_=new ie;for(let R=0,T=0;R<r.length;R+=9,T+=6){b.set(r[R+0],r[R+1],r[R+2]),w.set(r[R+3],r[R+4],r[R+5]),y.set(r[R+6],r[R+7],r[R+8]),M.set(a[T+0],a[T+1]),x.set(a[T+2],a[T+3]),_.set(a[T+4],a[T+5]),S.copy(b).add(w).add(y).divideScalar(3);let C=g(S);v(M,T+0,b,C),v(x,T+2,w,C),v(_,T+4,y,C)}}function v(b,w,y,S){S<0&&b.x===1&&(a[w]=b.x-1),y.x===0&&y.z===0&&(a[w]=S/2/Math.PI+.5)}function g(b){return Math.atan2(b.z,-b.x)}function m(b){return Math.atan2(-b.y,Math.sqrt(b.x*b.x+b.z*b.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.vertices,e.indices,e.radius,e.detail)}};var Tn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Te("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,i=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(i),t.push(r),i=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),i=0,r=n.length,a;t?a=t:a=e*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(i=Math.floor(o+(l-o)/2),c=n[i]-a,c<0)o=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===a)return i/(r-1);let h=n[i],d=n[i+1]-h,f=(a-h)/d;return(i+f)/(r-1)}getTangent(e,t){let i=e-1e-4,r=e+1e-4;i<0&&(i=0),r>1&&(r=1);let a=this.getPoint(i),o=this.getPoint(r),l=t||(a.isVector2?new ie:new I);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new I,i=[],r=[],a=[],o=new I,l=new Pe;for(let f=0;f<=e;f++){let p=f/e;i[f]=this.getTangentAt(p,new I)}r[0]=new I,a[0]=new I;let c=Number.MAX_VALUE,h=Math.abs(i[0].x),u=Math.abs(i[0].y),d=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],o),a[0].crossVectors(i[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(i[f-1],i[f]),o.length()>Number.EPSILON){o.normalize();let p=Math.acos(Ge(i[f-1].dot(i[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,p))}a[f].crossVectors(i[f],r[f])}if(t===!0){let f=Math.acos(Ge(r[0].dot(r[e]),-1,1));f/=e,i[0].dot(o.crossVectors(r[0],r[e]))>0&&(f=-f);for(let p=1;p<=e;p++)r[p].applyMatrix4(l.makeRotationAxis(i[p],f*p)),a[p].crossVectors(i[p],r[p])}return{tangents:i,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},Lr=class extends Tn{constructor(e=0,t=0,n=1,i=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new ie){let n=t,i=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(a?r=0:r=i),this.aClockwise===!0&&!a&&(r===i?r=-i:r=r-i);let o=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Cl=class extends Lr{constructor(e,t,n,i,r,a){super(e,t,n,n,i,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Au(){let s=0,e=0,t=0,n=0;function i(r,a,o,l){s=r,e=o,t=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){i(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let d=(a-r)/c-(o-r)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,f*=h,i(a,o,d,f)},calc:function(r){let a=r*r,o=a*r;return s+e*r+t*a+n*o}}}var Bf=new I,kf=new I,Fh=new Au,Oh=new Au,Bh=new Au,Dr=class extends Tn{constructor(e=[],t=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=i}getPoint(e,t=new I){let n=t,i=this.points,r=i.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=i[(o-1)%r]:(kf.subVectors(i[0],i[1]).add(i[0]),c=kf);let u=i[o%r],d=i[(o+1)%r];if(this.closed||o+2<r?h=i[(o+2)%r]:(Bf.subVectors(i[r-1],i[r-2]).add(i[r-1]),h=Bf),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(u),f),v=Math.pow(u.distanceToSquared(d),f),g=Math.pow(d.distanceToSquared(h),f);v<1e-4&&(v=1),p<1e-4&&(p=v),g<1e-4&&(g=v),Fh.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,p,v,g),Oh.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,p,v,g),Bh.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,p,v,g)}else this.curveType==="catmullrom"&&(Fh.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),Oh.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),Bh.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(Fh.calc(l),Oh.calc(l),Bh.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(i.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let i=this.points[t];e.points.push(i.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(new I().fromArray(i))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function zf(s,e,t,n,i){let r=(n-e)*.5,a=(i-t)*.5,o=s*s,l=s*o;return(2*t-2*n+r+a)*l+(-3*t+3*n-2*r-a)*o+r*s+t}function Y0(s,e){let t=1-s;return t*t*e}function $0(s,e){return 2*(1-s)*s*e}function K0(s,e){return s*s*e}function Ta(s,e,t,n){return Y0(s,e)+$0(s,t)+K0(s,n)}function Z0(s,e){let t=1-s;return t*t*t*e}function J0(s,e){let t=1-s;return 3*t*t*s*e}function j0(s,e){return 3*(1-s)*s*s*e}function Q0(s,e){return s*s*s*e}function Ea(s,e,t,n,i){return Z0(s,e)+J0(s,t)+j0(s,n)+Q0(s,i)}var Wa=class extends Tn{constructor(e=new ie,t=new ie,n=new ie,i=new ie){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new ie){let n=t,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Ea(e,i.x,r.x,a.x,o.x),Ea(e,i.y,r.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Il=class extends Tn{constructor(e=new I,t=new I,n=new I,i=new I){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new I){let n=t,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Ea(e,i.x,r.x,a.x,o.x),Ea(e,i.y,r.y,a.y,o.y),Ea(e,i.z,r.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Xa=class extends Tn{constructor(e=new ie,t=new ie){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new ie){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new ie){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Pl=class extends Tn{constructor(e=new I,t=new I){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new I){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new I){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},qa=class extends Tn{constructor(e=new ie,t=new ie,n=new ie){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new ie){let n=t,i=this.v0,r=this.v1,a=this.v2;return n.set(Ta(e,i.x,r.x,a.x),Ta(e,i.y,r.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ss=class extends Tn{constructor(e=new I,t=new I,n=new I){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new I){let n=t,i=this.v0,r=this.v1,a=this.v2;return n.set(Ta(e,i.x,r.x,a.x),Ta(e,i.y,r.y,a.y),Ta(e,i.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ya=class extends Tn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new ie){let n=t,i=this.points,r=(i.length-1)*e,a=Math.floor(r),o=r-a,l=i[a===0?a:a-1],c=i[a],h=i[a>i.length-2?i.length-1:a+1],u=i[a>i.length-3?i.length-1:a+2];return n.set(zf(o,l.x,c.x,h.x,u.x),zf(o,l.y,c.y,h.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(i.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let i=this.points[t];e.points.push(i.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(new ie().fromArray(i))}return this}},Yh=Object.freeze({__proto__:null,ArcCurve:Cl,CatmullRomCurve3:Dr,CubicBezierCurve:Wa,CubicBezierCurve3:Il,EllipseCurve:Lr,LineCurve:Xa,LineCurve3:Pl,QuadraticBezierCurve:qa,QuadraticBezierCurve3:ss,SplineCurve:Ya}),Ll=class extends Tn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Yh[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),i=this.getCurveLengths(),r=0;for(;r<i.length;){if(i[r]>=n){let a=i[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,i=this.curves.length;n<i;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let i=0,r=this.curves;i<r.length;i++){let a=r[i],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let i=e.curves[t];this.curves.push(i.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let i=this.curves[t];e.curves.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let i=e.curves[t];this.curves.push(new Yh[i.type]().fromJSON(i))}return this.cacheLengths=null,this}},$a=class extends Ll{constructor(e){super(),this.type="Path",this.currentPoint=new ie,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new Xa(this.currentPoint.clone(),new ie(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,i){let r=new qa(this.currentPoint.clone(),new ie(e,t),new ie(n,i));return this.curves.push(r),this.currentPoint.set(n,i),this}bezierCurveTo(e,t,n,i,r,a){let o=new Wa(this.currentPoint.clone(),new ie(e,t),new ie(n,i),new ie(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new Ya(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,i,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,n,i,r,a),this}absarc(e,t,n,i,r,a){return this.absellipse(e,t,n,n,i,r,a),this}ellipse(e,t,n,i,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,n,i,r,a,o,l),this}absellipse(e,t,n,i,r,a,o,l){let c=new Lr(e,t,n,i,r,a,o,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},rs=class extends $a{constructor(e){super(e),this.uuid=jn(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,i=this.holes.length;n<i;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let i=e.holes[t];this.holes.push(i.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let i=this.holes[t];e.holes.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let i=e.holes[t];this.holes.push(new $a().fromJSON(i))}return this}};function eg(s,e,t=2){let n=e&&e.length,i=n?e[0]*t:s.length,r=Bp(s,0,i,t,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(n&&(r=rg(s,e,r,t)),s.length>80*t){o=s[0],l=s[1];let h=o,u=l;for(let d=t;d<i;d+=t){let f=s[d],p=s[d+1];f<o&&(o=f),p<l&&(l=p),f>h&&(h=f),p>u&&(u=p)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return Ka(r,a,t,o,l,c,0),a}function Bp(s,e,t,n,i){let r;if(i===gg(s,e,t,n)>0)for(let a=e;a<t;a+=n)r=Hf(a/n|0,s[a],s[a+1],r);else for(let a=t-n;a>=e;a-=n)r=Hf(a/n|0,s[a],s[a+1],r);return r&&Nr(r,r.next)&&(Ja(r),r=r.next),r}function Ls(s,e){if(!s)return s;e||(e=s);let t=s,n;do if(n=!1,!t.steiner&&(Nr(t,t.next)||bt(t.prev,t,t.next)===0)){if(Ja(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function Ka(s,e,t,n,i,r,a){if(!s)return;!a&&r&&hg(s,n,i,r);let o=s;for(;s.prev!==s.next;){let l=s.prev,c=s.next;if(r?ng(s,n,i,r):tg(s)){e.push(l.i,s.i,c.i),Ja(s),s=c.next,o=c.next;continue}if(s=c,s===o){a?a===1?(s=ig(Ls(s),e),Ka(s,e,t,n,i,r,2)):a===2&&sg(s,e,t,n,i,r):Ka(Ls(s),e,t,n,i,r,1);break}}}function tg(s){let e=s.prev,t=s,n=s.next;if(bt(e,t,n)>=0)return!1;let i=e.x,r=t.x,a=n.x,o=e.y,l=t.y,c=n.y,h=Math.min(i,r,a),u=Math.min(o,l,c),d=Math.max(i,r,a),f=Math.max(o,l,c),p=n.next;for(;p!==e;){if(p.x>=h&&p.x<=d&&p.y>=u&&p.y<=f&&ba(i,o,r,l,a,c,p.x,p.y)&&bt(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function ng(s,e,t,n){let i=s.prev,r=s,a=s.next;if(bt(i,r,a)>=0)return!1;let o=i.x,l=r.x,c=a.x,h=i.y,u=r.y,d=a.y,f=Math.min(o,l,c),p=Math.min(h,u,d),v=Math.max(o,l,c),g=Math.max(h,u,d),m=$h(f,p,e,t,n),b=$h(v,g,e,t,n),w=s.prevZ,y=s.nextZ;for(;w&&w.z>=m&&y&&y.z<=b;){if(w.x>=f&&w.x<=v&&w.y>=p&&w.y<=g&&w!==i&&w!==a&&ba(o,h,l,u,c,d,w.x,w.y)&&bt(w.prev,w,w.next)>=0||(w=w.prevZ,y.x>=f&&y.x<=v&&y.y>=p&&y.y<=g&&y!==i&&y!==a&&ba(o,h,l,u,c,d,y.x,y.y)&&bt(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;w&&w.z>=m;){if(w.x>=f&&w.x<=v&&w.y>=p&&w.y<=g&&w!==i&&w!==a&&ba(o,h,l,u,c,d,w.x,w.y)&&bt(w.prev,w,w.next)>=0)return!1;w=w.prevZ}for(;y&&y.z<=b;){if(y.x>=f&&y.x<=v&&y.y>=p&&y.y<=g&&y!==i&&y!==a&&ba(o,h,l,u,c,d,y.x,y.y)&&bt(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function ig(s,e){let t=s;do{let n=t.prev,i=t.next.next;!Nr(n,i)&&zp(n,t,t.next,i)&&Za(n,i)&&Za(i,n)&&(e.push(n.i,t.i,i.i),Ja(t),Ja(t.next),t=s=i),t=t.next}while(t!==s);return Ls(t)}function sg(s,e,t,n,i,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&fg(a,o)){let l=Hp(a,o);a=Ls(a,a.next),l=Ls(l,l.next),Ka(a,e,t,n,i,r,0),Ka(l,e,t,n,i,r,0);return}o=o.next}a=a.next}while(a!==s)}function rg(s,e,t,n){let i=[];for(let r=0,a=e.length;r<a;r++){let o=e[r]*n,l=r<a-1?e[r+1]*n:s.length,c=Bp(s,o,l,n,!1);c===c.next&&(c.steiner=!0),i.push(dg(c))}i.sort(ag);for(let r=0;r<i.length;r++)t=og(i[r],t);return t}function ag(s,e){let t=s.x-e.x;if(t===0&&(t=s.y-e.y,t===0)){let n=(s.next.y-s.y)/(s.next.x-s.x),i=(e.next.y-e.y)/(e.next.x-e.x);t=n-i}return t}function og(s,e){let t=lg(s,e);if(!t)return e;let n=Hp(t,s);return Ls(n,n.next),Ls(t,t.next)}function lg(s,e){let t=e,n=s.x,i=s.y,r=-1/0,a;if(Nr(s,t))return t;do{if(Nr(s,t.next))return t.next;if(i<=t.y&&i>=t.next.y&&t.next.y!==t.y){let u=t.x+(i-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=n&&u>r&&(r=u,a=t.x<t.next.x?t:t.next,u===n))return a}t=t.next}while(t!==e);if(!a)return null;let o=a,l=a.x,c=a.y,h=1/0;t=a;do{if(n>=t.x&&t.x>=l&&n!==t.x&&kp(i<c?n:r,i,l,c,i<c?r:n,i,t.x,t.y)){let u=Math.abs(i-t.y)/(n-t.x);Za(t,s)&&(u<h||u===h&&(t.x>a.x||t.x===a.x&&cg(a,t)))&&(a=t,h=u)}t=t.next}while(t!==o);return a}function cg(s,e){return bt(s.prev,s,e.prev)<0&&bt(e.next,s,s.next)<0}function hg(s,e,t,n){let i=s;do i.z===0&&(i.z=$h(i.x,i.y,e,t,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==s);i.prevZ.nextZ=null,i.prevZ=null,ug(i)}function ug(s){let e,t=1;do{let n=s,i;s=null;let r=null;for(e=0;n;){e++;let a=n,o=0;for(let c=0;c<t&&(o++,a=a.nextZ,!!a);c++);let l=t;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||n.z<=a.z)?(i=n,n=n.nextZ,o--):(i=a,a=a.nextZ,l--),r?r.nextZ=i:s=i,i.prevZ=r,r=i;n=a}r.nextZ=null,t*=2}while(e>1);return s}function $h(s,e,t,n,i){return s=(s-t)*i|0,e=(e-n)*i|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,s|e<<1}function dg(s){let e=s,t=s;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==s);return t}function kp(s,e,t,n,i,r,a,o){return(i-a)*(e-o)>=(s-a)*(r-o)&&(s-a)*(n-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(i-a)*(n-o)}function ba(s,e,t,n,i,r,a,o){return!(s===a&&e===o)&&kp(s,e,t,n,i,r,a,o)}function fg(s,e){return s.next.i!==e.i&&s.prev.i!==e.i&&!pg(s,e)&&(Za(s,e)&&Za(e,s)&&mg(s,e)&&(bt(s.prev,s,e.prev)||bt(s,e.prev,e))||Nr(s,e)&&bt(s.prev,s,s.next)>0&&bt(e.prev,e,e.next)>0)}function bt(s,e,t){return(e.y-s.y)*(t.x-e.x)-(e.x-s.x)*(t.y-e.y)}function Nr(s,e){return s.x===e.x&&s.y===e.y}function zp(s,e,t,n){let i=ul(bt(s,e,t)),r=ul(bt(s,e,n)),a=ul(bt(t,n,s)),o=ul(bt(t,n,e));return!!(i!==r&&a!==o||i===0&&hl(s,t,e)||r===0&&hl(s,n,e)||a===0&&hl(t,s,n)||o===0&&hl(t,e,n))}function hl(s,e,t){return e.x<=Math.max(s.x,t.x)&&e.x>=Math.min(s.x,t.x)&&e.y<=Math.max(s.y,t.y)&&e.y>=Math.min(s.y,t.y)}function ul(s){return s>0?1:s<0?-1:0}function pg(s,e){let t=s;do{if(t.i!==s.i&&t.next.i!==s.i&&t.i!==e.i&&t.next.i!==e.i&&zp(t,t.next,s,e))return!0;t=t.next}while(t!==s);return!1}function Za(s,e){return bt(s.prev,s,s.next)<0?bt(s,e,s.next)>=0&&bt(s,s.prev,e)>=0:bt(s,e,s.prev)<0||bt(s,s.next,e)<0}function mg(s,e){let t=s,n=!1,i=(s.x+e.x)/2,r=(s.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&i<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==s);return n}function Hp(s,e){let t=Kh(s.i,s.x,s.y),n=Kh(e.i,e.x,e.y),i=s.next,r=e.prev;return s.next=e,e.prev=s,t.next=i,i.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function Hf(s,e,t,n){let i=Kh(s,e,t);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function Ja(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function Kh(s,e,t){return{i:s,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function gg(s,e,t,n){let i=0;for(let r=e,a=t-n;r<t;r+=n)i+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return i}var Zh=class{static triangulate(e,t,n=2){return eg(e,t,n)}},_r=class s{static area(e){let t=e.length,n=0;for(let i=t-1,r=0;r<t;i=r++)n+=e[i].x*e[r].y-e[r].x*e[i].y;return n*.5}static isClockWise(e){return s.area(e)<0}static triangulateShape(e,t){let n=[],i=[],r=[];Vf(e),Gf(n,e);let a=e.length;t.forEach(Vf);for(let l=0;l<t.length;l++)i.push(a),a+=t[l].length,Gf(n,t[l]);let o=Zh.triangulate(n,i);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function Vf(s){let e=s.length;e>2&&s[e-1].equals(s[0])&&s.pop()}function Gf(s,e){for(let t=0;t<e.length;t++)s.push(e[t].x),s.push(e[t].y)}var Ds=class s extends Ga{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new s(e.radius,e.detail)}};var ja=class s extends Ga{constructor(e=1,t=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],i=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,i,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new s(e.radius,e.detail)}},kn=class s extends tt{constructor(e=1,t=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};let r=e/2,a=t/2,o=Math.floor(n),l=Math.floor(i),c=o+1,h=l+1,u=e/o,d=t/l,f=[],p=[],v=[],g=[];for(let m=0;m<h;m++){let b=m*d-a;for(let w=0;w<c;w++){let y=w*u-r;p.push(y,-b,0),v.push(0,0,1),g.push(w/o),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let b=0;b<o;b++){let w=b+c*m,y=b+c*(m+1),S=b+1+c*(m+1),M=b+1+c*m;f.push(w,y,M),f.push(y,S,M)}this.setIndex(f),this.setAttribute("position",new ze(p,3)),this.setAttribute("normal",new ze(v,3)),this.setAttribute("uv",new ze(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.width,e.height,e.widthSegments,e.heightSegments)}};var Ns=class s extends tt{constructor(e=new rs([new ie(0,.5),new ie(-.5,-.5),new ie(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let n=[],i=[],r=[],a=[],o=0,l=0;if(Array.isArray(e)===!1)c(e);else for(let h=0;h<e.length;h++)c(e[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(n),this.setAttribute("position",new ze(i,3)),this.setAttribute("normal",new ze(r,3)),this.setAttribute("uv",new ze(a,2));function c(h){let u=i.length/3,d=h.extractPoints(t),f=d.shape,p=d.holes;_r.isClockWise(f)===!1&&(f=f.reverse());for(let g=0,m=p.length;g<m;g++){let b=p[g];_r.isClockWise(b)===!0&&(p[g]=b.reverse())}let v=_r.triangulateShape(f,p);for(let g=0,m=p.length;g<m;g++){let b=p[g];f=f.concat(b)}for(let g=0,m=f.length;g<m;g++){let b=f[g];i.push(b.x,b.y,0),r.push(0,0,1),a.push(b.x,b.y)}for(let g=0,m=v.length;g<m;g++){let b=v[g],w=b[0]+u,y=b[1]+u,S=b[2]+u;n.push(w,y,S),l+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return xg(t,e)}static fromJSON(e,t){let n=[];for(let i=0,r=e.shapes.length;i<r;i++){let a=t[e.shapes[i]];n.push(a)}return new s(n,e.curveSegments)}};function xg(s,e){if(e.shapes=[],Array.isArray(s))for(let t=0,n=s.length;t<n;t++){let i=s[t];e.shapes.push(i.uuid)}else e.shapes.push(s.uuid);return e}var Dt=class s extends tt{constructor(e=1,t=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new I,d=new I,f=[],p=[],v=[],g=[];for(let m=0;m<=n;m++){let b=[],w=m/n,y=a+w*o,S=e*Math.cos(y),M=Math.sqrt(e*e-S*S),x=0;m===0&&a===0?x=.5/t:m===n&&l===Math.PI&&(x=-.5/t);for(let _=0;_<=t;_++){let R=_/t,T=i+R*r;u.x=-M*Math.cos(T),u.y=S,u.z=M*Math.sin(T),p.push(u.x,u.y,u.z),d.copy(u).normalize(),v.push(d.x,d.y,d.z),g.push(R+x,1-w),b.push(c++)}h.push(b)}for(let m=0;m<n;m++)for(let b=0;b<t;b++){let w=h[m][b+1],y=h[m][b],S=h[m+1][b],M=h[m+1][b+1];(m!==0||a>0)&&f.push(w,y,M),(m!==n-1||l<Math.PI)&&f.push(y,S,M)}this.setIndex(f),this.setAttribute("position",new ze(p,3)),this.setAttribute("normal",new ze(v,3)),this.setAttribute("uv",new ze(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Ur=class s extends tt{constructor(e=1,t=.4,n=12,i=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:i,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),i=Math.floor(i);let l=[],c=[],h=[],u=[],d=new I,f=new I,p=new I;for(let v=0;v<=n;v++){let g=a+v/n*o;for(let m=0;m<=i;m++){let b=m/i*r;f.x=(e+t*Math.cos(g))*Math.cos(b),f.y=(e+t*Math.cos(g))*Math.sin(b),f.z=t*Math.sin(g),c.push(f.x,f.y,f.z),d.x=e*Math.cos(b),d.y=e*Math.sin(b),p.subVectors(f,d).normalize(),h.push(p.x,p.y,p.z),u.push(m/i),u.push(v/n)}}for(let v=1;v<=n;v++)for(let g=1;g<=i;g++){let m=(i+1)*v+g-1,b=(i+1)*(v-1)+g-1,w=(i+1)*(v-1)+g,y=(i+1)*v+g;l.push(m,b,y),l.push(b,w,y)}this.setIndex(l),this.setAttribute("position",new ze(c,3)),this.setAttribute("normal",new ze(h,3)),this.setAttribute("uv",new ze(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};var as=class s extends tt{constructor(e=new ss(new I(-1,-1,0),new I(-1,1,0),new I(1,1,0)),t=64,n=1,i=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:i,closed:r};let a=e.computeFrenetFrames(t,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new I,l=new I,c=new ie,h=new I,u=[],d=[],f=[],p=[];v(),this.setIndex(p),this.setAttribute("position",new ze(u,3)),this.setAttribute("normal",new ze(d,3)),this.setAttribute("uv",new ze(f,2));function v(){for(let w=0;w<t;w++)g(w);g(r===!1?t:0),b(),m()}function g(w){h=e.getPointAt(w/t,h);let y=a.normals[w],S=a.binormals[w];for(let M=0;M<=i;M++){let x=M/i*Math.PI*2,_=Math.sin(x),R=-Math.cos(x);l.x=R*y.x+_*S.x,l.y=R*y.y+_*S.y,l.z=R*y.z+_*S.z,l.normalize(),d.push(l.x,l.y,l.z),o.x=h.x+n*l.x,o.y=h.y+n*l.y,o.z=h.z+n*l.z,u.push(o.x,o.y,o.z)}}function m(){for(let w=1;w<=t;w++)for(let y=1;y<=i;y++){let S=(i+1)*(w-1)+(y-1),M=(i+1)*w+(y-1),x=(i+1)*w+y,_=(i+1)*(w-1)+y;p.push(S,M,_),p.push(M,x,_)}}function b(){for(let w=0;w<=t;w++)for(let y=0;y<=i;y++)c.x=w/t,c.y=y/i,f.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new s(new Yh[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}};function Ys(s){let e={};for(let t in s){e[t]={};for(let n in s[t]){let i=s[t][n];if(Wf(i))i.isRenderTargetTexture?(Te("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone();else if(Array.isArray(i))if(Wf(i[0])){let r=[];for(let a=0,o=i.length;a<o;a++)r[a]=i[a].clone();e[t][n]=r}else e[t][n]=i.slice();else e[t][n]=i}}return e}function nn(s){let e={};for(let t=0;t<s.length;t++){let n=Ys(s[t]);for(let i in n)e[i]=n[i]}return e}function Wf(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function vg(s){let e=[];for(let t=0;t<s.length;t++)e.push(s[t].clone());return e}function Ru(s){let e=s.getRenderTarget();return e===null?s.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:ke.workingColorSpace}var Qn={clone:Ys,merge:nn},yg=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,_g=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ct=class extends ln{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=yg,this.fragmentShader=_g,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ys(e.uniforms),this.uniformsGroups=vg(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let i in this.uniforms){let a=this.uniforms[i].value;a&&a.isTexture?t.uniforms[i]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[i]={type:"m4",value:a.toArray()}:t.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let i=e.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=t[i.value]||null;break;case"c":this.uniforms[n].value=new ne().setHex(i.value);break;case"v2":this.uniforms[n].value=new ie().fromArray(i.value);break;case"v3":this.uniforms[n].value=new I().fromArray(i.value);break;case"v4":this.uniforms[n].value=new st().fromArray(i.value);break;case"m3":this.uniforms[n].value=new Ne().fromArray(i.value);break;case"m4":this.uniforms[n].value=new Pe().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Fr=class extends ct{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},dt=class extends ln{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new ne(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ne(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ac,this.normalScale=new ie(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Fn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Yt=class extends dt{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new ie(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Ge(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new ne(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new ne(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new ne(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return ws('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){ws('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var Or=class extends ln{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=wp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Dl=class extends ln{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function es(s,e){return!s||s.constructor===e?s:typeof e.BYTES_PER_ELEMENT=="number"?new e(s):Array.prototype.slice.call(s)}function Ma(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}function bg(s){function e(i,r){return s[i]-s[r]}let t=s.length,n=new Array(t);for(let i=0;i!==t;++i)n[i]=i;return n.sort(e),n}function Xf(s,e,t){let n=s.length,i=new s.constructor(n);for(let r=0,a=0;a!==n;++r){let o=t[r]*e;for(let l=0;l!==e;++l)i[a++]=s[o+l]}return i}function Mg(s,e,t,n){let i=1,r=s[0];for(;r!==void 0&&r[n]===void 0;)r=s[i++];if(r===void 0)return;let a=r[n];if(a!==void 0)if(Array.isArray(a))do a=r[n],a!==void 0&&(e.push(r.time),t.push(...a)),r=s[i++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[n],a!==void 0&&(e.push(r.time),a.toArray(t,t.length)),r=s[i++];while(r!==void 0);else do a=r[n],a!==void 0&&(e.push(r.time),t.push(a)),r=s[i++];while(r!==void 0)}var hi=class{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,i=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<i)){for(let o=n+2;;){if(i===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=i,i=t[++n],e<i)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(i=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=e*i;for(let a=0;a!==i;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Nl=class extends hi{constructor(e,t,n,i){super(e,t,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Gh,endingEnd:Gh}}intervalChanged_(e,t,n){let i=this.parameterPositions,r=e-2,a=e+1,o=i[r],l=i[a];if(o===void 0)switch(this.getSettings_().endingStart){case Wh:r=e,o=2*t-n;break;case Xh:r=i.length-2,o=t+i[r]-i[r+1];break;default:r=e,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Wh:a=e,l=2*n-t;break;case Xh:a=1,l=n+i[1]-i[0];break;default:a=e-1,l=t}let c=(n-t)*.5,h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(i-t),v=p*p,g=v*p,m=-d*g+2*d*v-d*p,b=(1+d)*g+(-1.5-2*d)*v+(-.5+d)*p+1,w=(-1-f)*g+(1.5+f)*v+.5*p,y=f*g-f*v;for(let S=0;S!==o;++S)r[S]=m*a[h+S]+b*a[c+S]+w*a[l+S]+y*a[u+S];return r}},Ul=class extends hi{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(n-t)/(i-t),u=1-h;for(let d=0;d!==o;++d)r[d]=a[c+d]*u+a[l+d]*h;return r}},Fl=class extends hi{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}},Ol=class extends hi{interpolate_(e,t,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let p=(n-t)/(i-t),v=1-p;for(let g=0;g!==o;++g)r[g]=a[c+g]*v+a[l+g]*p;return r}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let v=a[c+p],g=a[l+p],m=f*d+p*2,b=u[m],w=u[m+1],y=e*d+p*2,S=h[y],M=h[y+1],x=wg(n,t,b,S,i);r[p]=Vp(x,v,w,M,g)}return r}};function Vp(s,e,t,n,i){let r=1-s;return r*r*r*e+3*r*r*s*t+3*r*s*s*n+s*s*s*i}function Sg(s,e,t,n,i){let r=1-s;return 3*r*r*(t-e)+6*r*s*(n-t)+3*s*s*(i-n)}function wg(s,e,t,n,i){let r=(s-e)/(i-e);for(let a=0;a<8;a++){let o=Vp(r,e,t,n,i)-s;if(Math.abs(o)<1e-10)break;let l=Sg(r,e,t,n,i);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var mn=class{constructor(e,t,n,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=es(t,this.TimeBufferType),this.values=es(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:es(e.times,Array),values:es(e.values,Array)};let i=e.getInterpolation();i!==e.DefaultInterpolation&&(n.interpolation=i),Ma(e.settings)&&(n.settings={inTangents:es(e.settings.inTangents,Array),outTangents:es(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Fl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ul(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Nl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Ol(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Ts:t=this.InterpolantFactoryMethodDiscrete;break;case Es:t=this.InterpolantFactoryMethodLinear;break;case pl:t=this.InterpolantFactoryMethodSmooth;break;case Vh:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Te("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ts;case this.InterpolantFactoryMethodLinear:return Es;case this.InterpolantFactoryMethodSmooth:return pl;case this.InterpolantFactoryMethodBezier:return Vh}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e;Ma(this.settings)&&(qf(this.settings.inTangents,e),qf(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e;Ma(this.settings)&&(Yf(this.settings.inTangents,e),Yf(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,i=n.length,r=0,a=i-1;for(;r!==i&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==i){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(De("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,i=this.values,r=n.length;r===0&&(De("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){De("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){De("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(i!==void 0&&o0(i))for(let o=0,l=i.length;o!==l;++o){let c=i[o];if(isNaN(c)){De("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===pl,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(i)l=!0;else{let u=o*n,d=u-n,f=u+n;for(let p=0;p!==n;++p){let v=t[u+p];if(v!==t[d+p]||v!==t[f+p]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let u=o*n,d=a*n;for(let f=0;f!==n;++f)t[d+f]=t[u+f]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,i=new n(this.name,e,t);return i.createInterpolant=this.createInterpolant,Ma(this.settings)&&(i.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),i}};function qf(s,e){for(let t=0,n=s.length;t!==n;t+=2)s[t]+=e}function Yf(s,e){for(let t=0,n=s.length;t!==n;t+=2)s[t]*=e}mn.prototype.ValueTypeName="";mn.prototype.TimeBufferType=Float32Array;mn.prototype.ValueBufferType=Float32Array;mn.prototype.DefaultInterpolation=Es;var Di=class extends mn{constructor(e,t,n){super(e,t,n)}};Di.prototype.ValueTypeName="bool";Di.prototype.ValueBufferType=Array;Di.prototype.DefaultInterpolation=Ts;Di.prototype.InterpolantFactoryMethodLinear=void 0;Di.prototype.InterpolantFactoryMethodSmooth=void 0;var Qa=class extends mn{constructor(e,t,n,i){super(e,t,n,i)}};Qa.prototype.ValueTypeName="color";var Ni=class extends mn{constructor(e,t,n,i){super(e,t,n,i)}};Ni.prototype.ValueTypeName="number";var Bl=class extends hi{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-t)/(i-t),c=e*o;for(let h=c+o;c!==h;c+=4)Vt.slerpFlat(r,0,a,c-o,a,c,l);return r}},Ui=class extends mn{constructor(e,t,n,i){super(e,t,n,i)}InterpolantFactoryMethodLinear(e){return new Bl(this.times,this.values,this.getValueSize(),e)}};Ui.prototype.ValueTypeName="quaternion";Ui.prototype.InterpolantFactoryMethodSmooth=void 0;var Fi=class extends mn{constructor(e,t,n){super(e,t,n)}};Fi.prototype.ValueTypeName="string";Fi.prototype.ValueBufferType=Array;Fi.prototype.DefaultInterpolation=Ts;Fi.prototype.InterpolantFactoryMethodLinear=void 0;Fi.prototype.InterpolantFactoryMethodSmooth=void 0;var os=class extends mn{constructor(e,t,n,i){super(e,t,n,i)}};os.prototype.ValueTypeName="vector";var eo=class{constructor(e="",t=-1,n=[],i=Sp){this.name=e,this.tracks=n,this.duration=t,this.blendMode=i,this.uuid=jn(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,i=1/(e.fps||1);for(let a=0,o=n.length;a!==o;++a)t.push(Eg(n[a]).scale(i));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],n=e.tracks,i={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,a=n.length;r!==a;++r)t.push(mn.toJSON(n[r]));return i}static CreateFromMorphTargetSequence(e,t,n,i){let r=t.length,a=[];for(let o=0;o<r;o++){let l=[],c=[];l.push((o+r-1)%r,o,(o+1)%r),c.push(0,1,0);let h=bg(l);l=Xf(l,1,h),c=Xf(c,1,h),!i&&l[0]===0&&(l.push(r),c.push(c[0])),a.push(new Ni(".morphTargetInfluences["+t[o].name+"]",l,c).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let i=e;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===t)return n[i];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let i={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,l=e.length;o<l;o++){let c=e[o],h=c.name.match(r);if(h&&h.length>1){let u=h[1],d=i[u];d||(i[u]=d=[]),d.push(c)}}let a=[];for(let o in i)a.push(this.CreateFromMorphTargetSequence(o,i[o],t,n));return a}resetDuration(){let e=this.tracks,t=0;for(let n=0,i=e.length;n!==i;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function Tg(s){switch(s.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Ni;case"vector":case"vector2":case"vector3":case"vector4":return os;case"color":return Qa;case"quaternion":return Ui;case"bool":case"boolean":return Di;case"string":return Fi}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+s)}function Eg(s){if(s.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=Tg(s.type);if(s.times===void 0){let n=[],i=[];Mg(s.keys,n,i,"value"),s.times=n,s.values=i}let t;return e.parse!==void 0?t=e.parse(s):t=new e(s.name,s.times,s.values,s.interpolation),Ma(s.settings)&&(t.settings={inTangents:es(s.settings.inTangents,Float32Array),outTangents:es(s.settings.outTangents,Float32Array)}),t}var si={enabled:!1,files:{},add:function(s,e){this.enabled!==!1&&($f(s)||(this.files[s]=e))},get:function(s){if(this.enabled!==!1&&!$f(s))return this.files[s]},remove:function(s){delete this.files[s]},clear:function(){this.files={}}};function $f(s){try{let e=s.slice(s.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var kl=class{constructor(e,t,n){let i=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&i.onStart!==void 0&&i.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,i.onProgress!==void 0&&i.onProgress(h,a,o),a===o&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],p=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Gp=new kl,Kn=class{constructor(e){this.manager=e!==void 0?e:Gp,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(i,r){n.load(e,i,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Kn.DEFAULT_MATERIAL_NAME="__DEFAULT";var Ei={},Jh=class extends Error{constructor(e,t){super(e),this.response=t}},Us=class extends Kn{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=si.get(`file:${e}`);if(r!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0);return}if(Ei[e]!==void 0){Ei[e].push({onLoad:t,onProgress:n,onError:i});return}Ei[e]=[],Ei[e].push({onLoad:t,onProgress:n,onError:i});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&Te("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let h=Ei[e],u=c.body.getReader(),d=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),f=d?parseInt(d):0,p=f!==0,v=0,g=new ReadableStream({start(m){b();function b(){u.read().then(({done:w,value:y})=>{if(w)m.close();else{v+=y.byteLength;let S=new ProgressEvent("progress",{lengthComputable:p,loaded:v,total:f});for(let M=0,x=h.length;M<x;M++){let _=h[M];_.onProgress&&_.onProgress(S)}m.enqueue(y),b()}},w=>{m.error(w)})}}});return new Response(g)}else throw new Jh(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return c.json();default:if(o==="")return c.text();{let u=/charset="?([^;"\s]*)"?/i.exec(o),d=u&&u[1]?u[1].toLowerCase():void 0,f=new TextDecoder(d);return c.arrayBuffer().then(p=>f.decode(p))}}}).then(c=>{si.add(`file:${e}`,c);let h=Ei[e];delete Ei[e];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onLoad&&f.onLoad(c)}}).catch(c=>{let h=Ei[e];if(h===void 0)throw this.manager.itemError(e),c;delete Ei[e];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onError&&f.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var gr=new WeakMap,zl=class extends Kn{constructor(e){super(e)}load(e,t,n,i){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=si.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let u=gr.get(a);u===void 0&&(u=[],gr.set(a,u)),u.push({onLoad:t,onError:i})}return a}let o=wr("img");function l(){h(),t&&t(this);let u=gr.get(this)||[];for(let d=0;d<u.length;d++){let f=u[d];f.onLoad&&f.onLoad(this)}gr.delete(this),r.manager.itemEnd(e)}function c(u){h(),i&&i(u),si.remove(`image:${e}`);let d=gr.get(this)||[];for(let f=0;f<d.length;f++){let p=d[f];p.onError&&p.onError(u)}gr.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),si.add(`image:${e}`,o),r.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}};var to=class extends Kn{constructor(e){super(e)}load(e,t,n,i){let r=this,a=new li,o=new Us(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setResponseType("arraybuffer"),o.setRequestHeader(this.requestHeader),o.setPath(this.path),o.setWithCredentials(r.withCredentials),o.load(e,function(l){let c;try{c=r.parse(l)}catch(h){i!==void 0?i(h):De(h);return}r._applyTexData(a,c),t&&t(a,c)},n,i),a}createDataTexture(e){let t=new li;return this._applyTexData(t,this.parse(e)),t}_applyTexData(e,t){t.image!==void 0?e.image=t.image:t.data!==void 0&&(e.image.width=t.width,e.image.height=t.height,e.image.data=t.data),e.wrapS=t.wrapS!==void 0?t.wrapS:fn,e.wrapT=t.wrapT!==void 0?t.wrapT:fn,e.magFilter=t.magFilter!==void 0?t.magFilter:pt,e.minFilter=t.minFilter!==void 0?t.minFilter:pt,e.anisotropy=t.anisotropy!==void 0?t.anisotropy:1,t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.mipmaps!==void 0&&(e.mipmaps=t.mipmaps,e.minFilter=En),t.mipmapCount===1&&(e.minFilter=pt),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),e.needsUpdate=!0}},Fs=class extends Kn{constructor(e){super(e)}load(e,t,n,i){let r=new Lt,a=new zl(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},n,i),r}},Os=class extends rt{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new ne(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},no=class extends Os{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(rt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new ne(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},kh=new Pe,Kf=new I,Zf=new I,Br=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ie(512,512),this.mapType=gn,this.map=null,this.mapPass=null,this.matrix=new Pe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ns,this._frameExtents=new ie(1,1),this._viewportCount=1,this._viewports=[new st(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Kf.setFromMatrixPosition(e.matrixWorld),t.position.copy(Kf),Zf.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Zf),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,i){kh.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(kh,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=i?i.z/r.x:1,o=i?i.w/r.y:1,l=i?i.x/r.x:0,c=i?i.y/r.y:0;e.coordinateSystem===Sr||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(kh)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},dl=new I,fl=new Vt,ii=new I,io=class extends rt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Pe,this.projectionMatrix=new Pe,this.projectionMatrixInverse=new Pe,this.coordinateSystem=Un,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(dl,fl,ii),ii.x===1&&ii.y===1&&ii.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(dl,fl,ii.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(dl,fl,ii),ii.x===1&&ii.y===1&&ii.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(dl,fl,ii.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Qi=new I,Jf=new ie,jf=new ie,Pt=class extends io{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=As*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Sa*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return As*2*Math.atan(Math.tan(Sa*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Qi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Qi.x,Qi.y).multiplyScalar(-e/Qi.z),Qi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Qi.x,Qi.y).multiplyScalar(-e/Qi.z)}getViewSize(e,t){return this.getViewBounds(e,Jf,jf),t.subVectors(jf,Jf)}setViewOffset(e,t,n,i,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Sa*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,r=-.5*i,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*i/l,t-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},jh=class extends Br{constructor(){super(new Pt(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=As*2*e.angle*this.focus,i=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(n!==t.fov||i!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=i,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},so=class extends Os{constructor(e,t,n=0,i=Math.PI/3,r=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(rt.DEFAULT_UP),this.updateMatrix(),this.target=new rt,this.distance=n,this.angle=i,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new jh}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},Qh=class extends Br{constructor(){super(new Pt(90,1,.5,500)),this.isPointLightShadow=!0}},Bs=class extends Os{constructor(e,t,n=0,i=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new Qh}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},Oi=class extends io{constructor(e=-1,t=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,r=n-e,a=n+e,o=i+t,l=i-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},eu=class extends Br{constructor(){super(new Oi(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ks=class extends Os{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(rt.DEFAULT_UP),this.updateMatrix(),this.target=new rt,this.shadow=new eu}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var Bi=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var zh=new WeakMap,ro=class extends Kn{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&Te("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&Te("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=si.get(`image-bitmap:${e}`);if(a!==void 0){if(r.manager.itemStart(e),a.then){a.then(c=>{zh.has(a)===!0?(i&&i(zh.get(a)),r.manager.itemError(e),r.manager.itemEnd(e)):(t&&t(c),r.manager.itemEnd(e))});return}setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);return}let o={};o.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",o.headers=this.requestHeader,o.priority=this.priority,o.cache=this.cache,o.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(e,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(c){return si.add(`image-bitmap:${e}`,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){i&&i(c),zh.set(l,c),si.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});si.add(`image-bitmap:${e}`,l),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var xr=-90,vr=1,kr=class extends rt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new Pt(xr,vr,e,t);i.layers=this.layers,this.add(i);let r=new Pt(xr,vr,e,t);r.layers=this.layers,this.add(r);let a=new Pt(xr,vr,e,t);a.layers=this.layers,this.add(a);let o=new Pt(xr,vr,e,t);o.layers=this.layers,this.add(o);let l=new Pt(xr,vr,e,t);l.layers=this.layers,this.add(l);let c=new Pt(xr,vr,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,i,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===Un)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Sr)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let v=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;e.isWebGLRenderer===!0?g=e.state.buffers.depth.getReversed():g=e.reversedDepthBuffer,e.setRenderTarget(n,0,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,4,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=v,e.setRenderTarget(n,5,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Hl=class extends Pt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},ao=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=Ag.bind(this),e.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e!==void 0?e:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function Ag(){this._document.hidden===!1&&this.reset()}var Cu="\\[\\]\\.:\\/",Rg=new RegExp("["+Cu+"]","g"),Iu="[^"+Cu+"]",Cg="[^"+Cu.replace("\\.","")+"]",Ig=/((?:WC+[\/:])*)/.source.replace("WC",Iu),Pg=/(WCOD+)?/.source.replace("WCOD",Cg),Lg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Iu),Dg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Iu),Ng=new RegExp("^"+Ig+Pg+Lg+Dg+"$"),Ug=["material","materials","bones","map"],tu=class{constructor(e,t,n){let i=n||lt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},lt=class s{constructor(e,t,n){this.path=t,this.parsedPath=n||s.parseTrackName(t),this.node=s.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new s.Composite(e,t,n):new s(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Rg,"")}static parseTrackName(e){let t=Ng.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);Ug.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=n(o.children);if(l)return l}return null},i=n(e.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)e[t++]=n[i]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,i=t.propertyName,r=t.propertyIndex;if(e||(e=s.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Te("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){De("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){De("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){De("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){De("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){De("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){De("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){De("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[i];if(a===void 0){let c=t.nodeName;De("PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!e.geometry){De("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){De("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};lt.Composite=tu;lt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};lt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};lt.prototype.GetterByBindingType=[lt.prototype._getValue_direct,lt.prototype._getValue_array,lt.prototype._getValue_arrayElement,lt.prototype._getValue_toArray];lt.prototype.SetterByBindingTypeAndVersioning=[[lt.prototype._setValue_direct,lt.prototype._setValue_direct_setNeedsUpdate,lt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[lt.prototype._setValue_array,lt.prototype._setValue_array_setNeedsUpdate,lt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[lt.prototype._setValue_arrayElement,lt.prototype._setValue_arrayElement_setNeedsUpdate,lt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[lt.prototype._setValue_fromArray,lt.prototype._setValue_fromArray_setNeedsUpdate,lt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var _M=new Float32Array(1);var nu=class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,i){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,i){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=i,this}};function Pu(s,e,t,n){let i=Fg(n);switch(t){case pu:return s*e;case Yl:return s*e/i.components*i.byteLength;case $l:return s*e/i.components*i.byteLength;case cs:return s*e*2/i.components*i.byteLength;case Kl:return s*e*2/i.components*i.byteLength;case mu:return s*e*3/i.components*i.byteLength;case zn:return s*e*4/i.components*i.byteLength;case Zl:return s*e*4/i.components*i.byteLength;case po:case mo:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case go:case xo:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case jl:case ec:return Math.max(s,16)*Math.max(e,8)/4;case Jl:case Ql:return Math.max(s,8)*Math.max(e,8)/2;case tc:case nc:case sc:case rc:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case ic:case vo:case ac:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case oc:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case lc:return Math.floor((s+4)/5)*Math.floor((e+3)/4)*16;case cc:return Math.floor((s+4)/5)*Math.floor((e+4)/5)*16;case hc:return Math.floor((s+5)/6)*Math.floor((e+4)/5)*16;case uc:return Math.floor((s+5)/6)*Math.floor((e+5)/6)*16;case dc:return Math.floor((s+7)/8)*Math.floor((e+4)/5)*16;case fc:return Math.floor((s+7)/8)*Math.floor((e+5)/6)*16;case pc:return Math.floor((s+7)/8)*Math.floor((e+7)/8)*16;case mc:return Math.floor((s+9)/10)*Math.floor((e+4)/5)*16;case gc:return Math.floor((s+9)/10)*Math.floor((e+5)/6)*16;case xc:return Math.floor((s+9)/10)*Math.floor((e+7)/8)*16;case vc:return Math.floor((s+9)/10)*Math.floor((e+9)/10)*16;case yc:return Math.floor((s+11)/12)*Math.floor((e+9)/10)*16;case _c:return Math.floor((s+11)/12)*Math.floor((e+11)/12)*16;case bc:case Mc:case Sc:return Math.ceil(s/4)*Math.ceil(e/4)*16;case wc:case Tc:return Math.ceil(s/4)*Math.ceil(e/4)*8;case yo:case Ec:return Math.ceil(s/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Fg(s){switch(s){case gn:case hu:return{byteLength:1,components:1};case Wr:case uu:case ht:return{byteLength:2,components:1};case Xl:case ql:return{byteLength:2,components:4};case Jn:case Wl:case tn:return{byteLength:4,components:1};case du:case fu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Te("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function um(){let s=null,e=!1,t=null,n=null;function i(r,a){n=s.requestAnimationFrame(i),t(r,a)}return{start:function(){e!==!0&&t!==null&&s!==null&&(n=s.requestAnimationFrame(i),e=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){s=r}}}function Bg(s){let e=new WeakMap;function t(o,l){let c=o.array,h=o.usage,u=c.byteLength,d=s.createBuffer();s.bindBuffer(l,d),s.bufferData(l,c,h),o.onUploadCallback();let f;if(c instanceof Float32Array)f=s.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=s.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=s.HALF_FLOAT:f=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=s.SHORT;else if(c instanceof Uint32Array)f=s.UNSIGNED_INT;else if(c instanceof Int32Array)f=s.INT;else if(c instanceof Int8Array)f=s.BYTE;else if(c instanceof Uint8Array)f=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,l,c){let h=l.array,u=l.updateRanges;if(s.bindBuffer(c,o),u.length===0)s.bufferSubData(c,0,h);else{u.sort((f,p)=>f.start-p.start);let d=0;for(let f=1;f<u.length;f++){let p=u[d],v=u[f];v.start<=p.start+p.count+1?p.count=Math.max(p.count,v.start+v.count-p.start):(++d,u[d]=v)}u.length=d+1;for(let f=0,p=u.length;f<p;f++){let v=u[f];s.bufferSubData(c,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(s.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:i,remove:r,update:a}}var kg=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,zg=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Hg=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Vg=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Gg=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Wg=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Xg=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,qg=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Yg=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,$g=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Kg=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Zg=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Jg=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,jg=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Qg=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,ex=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,tx=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,nx=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,ix=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,sx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,rx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,ax=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,ox=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,lx=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,cx=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,hx=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,ux=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,dx=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,fx=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,px="gl_FragColor = linearToOutputTexel( gl_FragColor );",mx=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,gx=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,xx=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,vx=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,yx=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,_x=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,bx=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Mx=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Sx=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,wx=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Tx=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Ex=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Ax=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Rx=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Cx=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,Ix=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Px=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Lx=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Dx=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Nx=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ux=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Fx=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Ox=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Bx=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,kx=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,zx=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Hx=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Vx=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Gx=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Wx=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Xx=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,qx=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Yx=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,$x=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Kx=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Zx=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Jx=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,jx=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Qx=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ev=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,tv=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,nv=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,iv=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,sv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,rv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,av=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,ov=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,lv=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,cv=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,hv=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,uv=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,dv=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,fv=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,pv=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,mv=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,gv=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,xv=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,vv=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,yv=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,_v=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,bv=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Mv=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Sv=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,wv=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Tv=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Ev=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Av=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Rv=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Cv=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Iv=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Pv=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Lv=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Dv=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Nv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Uv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Fv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Ov=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Bv=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,kv=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,zv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Hv=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Vv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Gv=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Wv=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Xv=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,qv=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Yv=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,$v=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Kv=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Zv=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Jv=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,jv=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Qv=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ey=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ty=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ny=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,iy=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,sy=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,ry=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,ay=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,oy=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ly=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,cy=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,hy=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,uy=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,dy=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,fy=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,py=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,my=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,gy=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,xy=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,We={alphahash_fragment:kg,alphahash_pars_fragment:zg,alphamap_fragment:Hg,alphamap_pars_fragment:Vg,alphatest_fragment:Gg,alphatest_pars_fragment:Wg,aomap_fragment:Xg,aomap_pars_fragment:qg,batching_pars_vertex:Yg,batching_vertex:$g,begin_vertex:Kg,beginnormal_vertex:Zg,bsdfs:Jg,iridescence_fragment:jg,bumpmap_pars_fragment:Qg,clipping_planes_fragment:ex,clipping_planes_pars_fragment:tx,clipping_planes_pars_vertex:nx,clipping_planes_vertex:ix,color_fragment:sx,color_pars_fragment:rx,color_pars_vertex:ax,color_vertex:ox,common:lx,defaultnormal_vertex:cx,displacementmap_pars_vertex:hx,displacementmap_vertex:ux,emissivemap_fragment:dx,emissivemap_pars_fragment:fx,colorspace_fragment:px,colorspace_pars_fragment:mx,envmap_fragment:gx,envmap_common_pars_fragment:xx,envmap_pars_fragment:vx,envmap_pars_vertex:yx,envmap_physical_pars_fragment:Ix,envmap_vertex:_x,fog_vertex:bx,fog_pars_vertex:Mx,fog_fragment:Sx,fog_pars_fragment:wx,gradientmap_pars_fragment:Tx,lightmap_pars_fragment:Ex,lights_lambert_fragment:Ax,lights_lambert_pars_fragment:Rx,lights_pars_begin:Cx,lights_toon_fragment:Px,lights_toon_pars_fragment:Lx,lights_phong_fragment:Dx,lights_phong_pars_fragment:Nx,lights_physical_fragment:Ux,lights_physical_pars_fragment:Fx,lights_fragment_begin:Ox,lights_fragment_maps:Bx,lights_fragment_end:kx,lightprobes_pars_fragment:zx,logdepthbuf_fragment:Hx,logdepthbuf_pars_fragment:Vx,logdepthbuf_pars_vertex:Gx,logdepthbuf_vertex:Wx,map_fragment:Xx,map_pars_fragment:qx,map_particle_fragment:Yx,map_particle_pars_fragment:$x,metalnessmap_fragment:Kx,metalnessmap_pars_fragment:Zx,morphinstance_vertex:Jx,morphcolor_vertex:jx,morphnormal_vertex:Qx,morphtarget_pars_vertex:ev,morphtarget_vertex:tv,normal_fragment_begin:nv,normal_fragment_maps:iv,normal_pars_fragment:sv,normal_pars_vertex:rv,normal_vertex:av,normalmap_pars_fragment:ov,clearcoat_normal_fragment_begin:lv,clearcoat_normal_fragment_maps:cv,clearcoat_pars_fragment:hv,iridescence_pars_fragment:uv,opaque_fragment:dv,packing:fv,premultiplied_alpha_fragment:pv,project_vertex:mv,dithering_fragment:gv,dithering_pars_fragment:xv,roughnessmap_fragment:vv,roughnessmap_pars_fragment:yv,shadowmap_pars_fragment:_v,shadowmap_pars_vertex:bv,shadowmap_vertex:Mv,shadowmask_pars_fragment:Sv,skinbase_vertex:wv,skinning_pars_vertex:Tv,skinning_vertex:Ev,skinnormal_vertex:Av,specularmap_fragment:Rv,specularmap_pars_fragment:Cv,tonemapping_fragment:Iv,tonemapping_pars_fragment:Pv,transmission_fragment:Lv,transmission_pars_fragment:Dv,uv_pars_fragment:Nv,uv_pars_vertex:Uv,uv_vertex:Fv,worldpos_vertex:Ov,background_vert:Bv,background_frag:kv,backgroundCube_vert:zv,backgroundCube_frag:Hv,cube_vert:Vv,cube_frag:Gv,depth_vert:Wv,depth_frag:Xv,distance_vert:qv,distance_frag:Yv,equirect_vert:$v,equirect_frag:Kv,linedashed_vert:Zv,linedashed_frag:Jv,meshbasic_vert:jv,meshbasic_frag:Qv,meshlambert_vert:ey,meshlambert_frag:ty,meshmatcap_vert:ny,meshmatcap_frag:iy,meshnormal_vert:sy,meshnormal_frag:ry,meshphong_vert:ay,meshphong_frag:oy,meshphysical_vert:ly,meshphysical_frag:cy,meshtoon_vert:hy,meshtoon_frag:uy,points_vert:dy,points_frag:fy,shadow_vert:py,shadow_frag:my,sprite_vert:gy,sprite_frag:xy},me={common:{diffuse:{value:new ne(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ne},alphaMap:{value:null},alphaMapTransform:{value:new Ne},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ne}},envmap:{envMap:{value:null},envMapRotation:{value:new Ne},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ne}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ne}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ne},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ne},normalScale:{value:new ie(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ne},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ne}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ne}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ne}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ne(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new ne(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ne},alphaTest:{value:0},uvTransform:{value:new Ne}},sprite:{diffuse:{value:new ne(16777215)},opacity:{value:1},center:{value:new ie(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ne},alphaMap:{value:null},alphaMapTransform:{value:new Ne},alphaTest:{value:0}}},pi={basic:{uniforms:nn([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.fog]),vertexShader:We.meshbasic_vert,fragmentShader:We.meshbasic_frag},lambert:{uniforms:nn([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new ne(0)},envMapIntensity:{value:1}}]),vertexShader:We.meshlambert_vert,fragmentShader:We.meshlambert_frag},phong:{uniforms:nn([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new ne(0)},specular:{value:new ne(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:We.meshphong_vert,fragmentShader:We.meshphong_frag},standard:{uniforms:nn([me.common,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.roughnessmap,me.metalnessmap,me.fog,me.lights,{emissive:{value:new ne(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:We.meshphysical_vert,fragmentShader:We.meshphysical_frag},toon:{uniforms:nn([me.common,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.gradientmap,me.fog,me.lights,{emissive:{value:new ne(0)}}]),vertexShader:We.meshtoon_vert,fragmentShader:We.meshtoon_frag},matcap:{uniforms:nn([me.common,me.bumpmap,me.normalmap,me.displacementmap,me.fog,{matcap:{value:null}}]),vertexShader:We.meshmatcap_vert,fragmentShader:We.meshmatcap_frag},points:{uniforms:nn([me.points,me.fog]),vertexShader:We.points_vert,fragmentShader:We.points_frag},dashed:{uniforms:nn([me.common,me.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:We.linedashed_vert,fragmentShader:We.linedashed_frag},depth:{uniforms:nn([me.common,me.displacementmap]),vertexShader:We.depth_vert,fragmentShader:We.depth_frag},normal:{uniforms:nn([me.common,me.bumpmap,me.normalmap,me.displacementmap,{opacity:{value:1}}]),vertexShader:We.meshnormal_vert,fragmentShader:We.meshnormal_frag},sprite:{uniforms:nn([me.sprite,me.fog]),vertexShader:We.sprite_vert,fragmentShader:We.sprite_frag},background:{uniforms:{uvTransform:{value:new Ne},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:We.background_vert,fragmentShader:We.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ne}},vertexShader:We.backgroundCube_vert,fragmentShader:We.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:We.cube_vert,fragmentShader:We.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:We.equirect_vert,fragmentShader:We.equirect_frag},distance:{uniforms:nn([me.common,me.displacementmap,{referencePosition:{value:new I},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:We.distance_vert,fragmentShader:We.distance_frag},shadow:{uniforms:nn([me.lights,me.fog,{color:{value:new ne(0)},opacity:{value:1}}]),vertexShader:We.shadow_vert,fragmentShader:We.shadow_frag}};pi.physical={uniforms:nn([pi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ne},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ne},clearcoatNormalScale:{value:new ie(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ne},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Ne},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ne},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ne},sheen:{value:0},sheenColor:{value:new ne(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ne},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ne},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ne},transmissionSamplerSize:{value:new ie},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ne},attenuationDistance:{value:0},attenuationColor:{value:new ne(0)},specularColor:{value:new ne(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ne},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ne},anisotropyVector:{value:new ie},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ne}}]),vertexShader:We.meshphysical_vert,fragmentShader:We.meshphysical_frag};var Ic={r:0,b:0,g:0},vy=new Pe,dm=new Ne;dm.set(-1,0,0,0,1,0,0,0,1);function yy(s,e,t,n,i,r){let a=new ne(0),o=i===!0?0:1,l,c,h=null,u=0,d=null;function f(b){let w=b.isScene===!0?b.background:null;if(w&&w.isTexture){let y=b.backgroundBlurriness>0;w=e.get(w,y)}return w}function p(b){let w=!1,y=f(b);y===null?g(a,o):y&&y.isColor&&(g(y,1),w=!0);let S=s.xr.getEnvironmentBlendMode();S==="additive"?t.buffers.color.setClear(0,0,0,1,r):S==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(s.autoClear||w)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function v(b,w){let y=f(w);y&&y.isCubeTexture?(c===void 0&&(c=new Ze(new ci(1,1,1),new ct({name:"BackgroundCubeMaterial",uniforms:Ys(pi.backgroundCube.uniforms),vertexShader:pi.backgroundCube.vertexShader,fragmentShader:pi.backgroundCube.fragmentShader,side:$t,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(S,M,x){this.matrixWorld.copyPosition(x.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=y,c.material.uniforms.backgroundBlurriness.value=w.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(vy.makeRotationFromEuler(w.backgroundRotation)).transpose(),y.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(dm),c.material.toneMapped=ke.getTransfer(y.colorSpace)!==Qe,(h!==y||u!==y.version||d!==s.toneMapping)&&(c.material.needsUpdate=!0,h=y,u=y.version,d=s.toneMapping),c.layers.enableAll(),b.unshift(c,c.geometry,c.material,0,0,null)):y&&y.isTexture&&(l===void 0&&(l=new Ze(new kn(2,2),new ct({name:"BackgroundMaterial",uniforms:Ys(pi.background.uniforms),vertexShader:pi.background.vertexShader,fragmentShader:pi.background.fragmentShader,side:ui,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=y,l.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,l.material.toneMapped=ke.getTransfer(y.colorSpace)!==Qe,y.matrixAutoUpdate===!0&&y.updateMatrix(),l.material.uniforms.uvTransform.value.copy(y.matrix),(h!==y||u!==y.version||d!==s.toneMapping)&&(l.material.needsUpdate=!0,h=y,u=y.version,d=s.toneMapping),l.layers.enableAll(),b.unshift(l,l.geometry,l.material,0,0,null))}function g(b,w){b.getRGB(Ic,Ru(s)),t.buffers.color.setClear(Ic.r,Ic.g,Ic.b,w,r)}function m(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(b,w=1){a.set(b),o=w,g(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(b){o=b,g(a,o)},render:p,addToRenderList:v,dispose:m}}function _y(s,e){let t=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=d(null),r=i,a=!1;function o(C,D,O,L,B){let k=!1,G=u(C,L,O,D);r!==G&&(r=G,c(r.object)),k=f(C,L,O,B),k&&p(C,L,O,B),B!==null&&e.update(B,s.ELEMENT_ARRAY_BUFFER),(k||a)&&(a=!1,y(C,D,O,L),B!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,e.get(B).buffer))}function l(){return s.createVertexArray()}function c(C){return s.bindVertexArray(C)}function h(C){return s.deleteVertexArray(C)}function u(C,D,O,L){let B=L.wireframe===!0,k=n[D.id];k===void 0&&(k={},n[D.id]=k);let G=C.isInstancedMesh===!0?C.id:0,ee=k[G];ee===void 0&&(ee={},k[G]=ee);let X=ee[O.id];X===void 0&&(X={},ee[O.id]=X);let Y=X[B];return Y===void 0&&(Y=d(l()),X[B]=Y),Y}function d(C){let D=[],O=[],L=[];for(let B=0;B<t;B++)D[B]=0,O[B]=0,L[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:D,enabledAttributes:O,attributeDivisors:L,object:C,attributes:{},index:null}}function f(C,D,O,L){let B=r.attributes,k=D.attributes,G=0,ee=O.getAttributes();for(let X in ee)if(ee[X].location>=0){let Q=B[X],ye=k[X];if(ye===void 0&&(X==="instanceMatrix"&&C.instanceMatrix&&(ye=C.instanceMatrix),X==="instanceColor"&&C.instanceColor&&(ye=C.instanceColor)),Q===void 0||Q.attribute!==ye||ye&&Q.data!==ye.data)return!0;G++}return r.attributesNum!==G||r.index!==L}function p(C,D,O,L){let B={},k=D.attributes,G=0,ee=O.getAttributes();for(let X in ee)if(ee[X].location>=0){let Q=k[X];Q===void 0&&(X==="instanceMatrix"&&C.instanceMatrix&&(Q=C.instanceMatrix),X==="instanceColor"&&C.instanceColor&&(Q=C.instanceColor));let ye={};ye.attribute=Q,Q&&Q.data&&(ye.data=Q.data),B[X]=ye,G++}r.attributes=B,r.attributesNum=G,r.index=L}function v(){let C=r.newAttributes;for(let D=0,O=C.length;D<O;D++)C[D]=0}function g(C){m(C,0)}function m(C,D){let O=r.newAttributes,L=r.enabledAttributes,B=r.attributeDivisors;O[C]=1,L[C]===0&&(s.enableVertexAttribArray(C),L[C]=1),B[C]!==D&&(s.vertexAttribDivisor(C,D),B[C]=D)}function b(){let C=r.newAttributes,D=r.enabledAttributes;for(let O=0,L=D.length;O<L;O++)D[O]!==C[O]&&(s.disableVertexAttribArray(O),D[O]=0)}function w(C,D,O,L,B,k,G){G===!0?s.vertexAttribIPointer(C,D,O,B,k):s.vertexAttribPointer(C,D,O,L,B,k)}function y(C,D,O,L){v();let B=L.attributes,k=O.getAttributes(),G=D.defaultAttributeValues;for(let ee in k){let X=k[ee];if(X.location>=0){let Y=B[ee];if(Y===void 0&&(ee==="instanceMatrix"&&C.instanceMatrix&&(Y=C.instanceMatrix),ee==="instanceColor"&&C.instanceColor&&(Y=C.instanceColor)),Y!==void 0){let Q=Y.normalized,ye=Y.itemSize,Ae=e.get(Y);if(Ae===void 0)continue;let K=Ae.buffer,ge=Ae.type,be=Ae.bytesPerElement,Ce=ge===s.INT||ge===s.UNSIGNED_INT||Y.gpuType===Wl;if(Y.isInterleavedBufferAttribute){let xe=Y.data,Oe=xe.isInterleavedBuffer===!0?xe.stride:xe.itemSize,Et=Y.offset;if(xe.isInstancedInterleavedBuffer||xe.isInstancedBufferAttribute){for(let Le=0;Le<X.locationSize;Le++)m(X.location+Le,xe.meshPerAttribute);C.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=xe.meshPerAttribute*xe.count)}else for(let Le=0;Le<X.locationSize;Le++)g(X.location+Le);s.bindBuffer(s.ARRAY_BUFFER,K);for(let Le=0;Le<X.locationSize;Le++)w(X.location+Le,ye/X.locationSize,ge,Q,Oe*be,(Et+ye/X.locationSize*Le)*be,Ce)}else{if(Y.isInstancedBufferAttribute){for(let xe=0;xe<X.locationSize;xe++)m(X.location+xe,Y.meshPerAttribute);C.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=Y.meshPerAttribute*Y.count)}else for(let xe=0;xe<X.locationSize;xe++)g(X.location+xe);s.bindBuffer(s.ARRAY_BUFFER,K);for(let xe=0;xe<X.locationSize;xe++)w(X.location+xe,ye/X.locationSize,ge,Q,ye*be,ye/X.locationSize*xe*be,Ce)}}else if(G!==void 0){let Q=G[ee];if(Q!==void 0)switch(Q.length){case 2:s.vertexAttrib2fv(X.location,Q);break;case 3:s.vertexAttrib3fv(X.location,Q);break;case 4:s.vertexAttrib4fv(X.location,Q);break;default:s.vertexAttrib1fv(X.location,Q)}}}}b()}function S(){R();for(let C in n){let D=n[C];for(let O in D){let L=D[O];for(let B in L){let k=L[B];for(let G in k)h(k[G].object),delete k[G];delete L[B]}}delete n[C]}}function M(C){if(n[C.id]===void 0)return;let D=n[C.id];for(let O in D){let L=D[O];for(let B in L){let k=L[B];for(let G in k)h(k[G].object),delete k[G];delete L[B]}}delete n[C.id]}function x(C){for(let D in n){let O=n[D];for(let L in O){let B=O[L];if(B[C.id]===void 0)continue;let k=B[C.id];for(let G in k)h(k[G].object),delete k[G];delete B[C.id]}}}function _(C){for(let D in n){let O=n[D],L=C.isInstancedMesh===!0?C.id:0,B=O[L];if(B!==void 0){for(let k in B){let G=B[k];for(let ee in G)h(G[ee].object),delete G[ee];delete B[k]}delete O[L],Object.keys(O).length===0&&delete n[D]}}}function R(){T(),a=!0,r!==i&&(r=i,c(r.object))}function T(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:R,resetDefaultState:T,dispose:S,releaseStatesOfGeometry:M,releaseStatesOfObject:_,releaseStatesOfProgram:x,initAttributes:v,enableAttribute:g,disableUnusedAttributes:b}}function by(s,e,t){let n;function i(l){n=l}function r(l,c){s.drawArrays(n,l,c),t.update(c,n,1)}function a(l,c,h){h!==0&&(s.drawArraysInstanced(n,l,c,h),t.update(c,n,h))}function o(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];t.update(d,n,1)}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function My(s,e,t,n){let i;function r(){if(i!==void 0)return i;if(e.has("EXT_texture_filter_anisotropic")===!0){let x=e.get("EXT_texture_filter_anisotropic");i=s.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(x){return!(x!==zn&&n.convert(x)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(x){let _=x===ht&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(x!==gn&&x!==tn&&!_&&n.convert(x)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function l(x){if(x==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";x="mediump"}return x==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(Te("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=t.logarithmicDepthBuffer===!0&&u===!1;t.reversedDepthBuffer===!0&&u===!1&&Te("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&u===!0&&Te("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=s.getParameter(s.MAX_TEXTURE_SIZE),g=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),m=s.getParameter(s.MAX_VERTEX_ATTRIBS),b=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),w=s.getParameter(s.MAX_VARYING_VECTORS),y=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),S=s.getParameter(s.MAX_SAMPLES),M=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:p,maxTextureSize:v,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:b,maxVaryings:w,maxFragmentUniforms:y,maxSamples:S,samples:M}}function Sy(s){let e=this,t=null,n=0,i=!1,r=!1,a=new $n,o=new Ne,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||n!==0||i;return i=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,f){let p=u.clippingPlanes,v=u.clipIntersection,g=u.clipShadows,m=s.get(u);if(!i||p===null||p.length===0||r&&!g)r?h(null):c();else{let b=r?0:n,w=b*4,y=m.clippingState||null;l.value=y,y=h(p,d,w,f);for(let S=0;S!==w;++S)y[S]=t[S];m.clippingState=y,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=b}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,d,f,p){let v=u!==null?u.length:0,g=null;if(v!==0){if(g=l.value,p!==!0||g===null){let m=f+v*4,b=d.matrixWorldInverse;o.getNormalMatrix(b),(g===null||g.length<m)&&(g=new Float32Array(m));for(let w=0,y=f;w!==v;++w,y+=4)a.copy(u[w]).applyMatrix4(b,o),a.normal.toArray(g,y),g[y+3]=a.constant}l.value=g,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,g}}var So=class extends Mt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},i=[n,n,n,n,n,n];this.texture=new za(i),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new ci(5,5,5),r=new ct({name:"CubemapFromEquirect",uniforms:Ys(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:$t,blending:Zn});r.uniforms.tEquirect.value=t;let a=new Ze(i,r),o=t.minFilter;return t.minFilter===En&&(t.minFilter=pt),new kr(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,i=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,i);e.setRenderTarget(r)}},Wp=256,wy=3,Ty=20,fm=256,pm=16,Ey=3,Ay=new I,Ry=new ne,Yr=class s{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new kr(1,10,null),this._boxMesh=new Ze(new ci(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,i=100,r={}){let{size:a=256,position:o=Ay}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,p=l.autoClearStencil,v=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,v===null&&(e.background=l.getClearColor(Ry));let g=new kr(n,i,h);return g.position.copy(o),g.update(l,e),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=p,e.background=v,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Yp(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=qp(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Wp,wu(e))}_fromTexture(e,t){e.mapping===Gs||e.mapping===Hr?this._setSize(e.image.length===0?Wp:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Xp(e,!1,!1),n=Math.log2(e)-wy;for(let i=0;i<=n;i++)t.texture.mipmaps.push({width:e>>i,height:e>>i});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Xp(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let i=this._boxMesh,r=this._cubeCamera;i.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,i),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===Gs||e.mapping===Hr?(this._cubemapMaterial===null&&(this._cubemapMaterial=Yp()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=qp()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=Cy(),this._integrationMaterial=Iy());let t=this._cubeSize,n=e.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/pm);for(let a=0;a<=n;a++){let o=s.lodToRoughness(a,n);if(a>n-Ey)r.roughness.value=o,this._renderCube(e,a,this._integrationMaterial);else{let l=o>0?Math.log2(t)+.5*Math.log2(6/(fm*Math.pow(o,4)))+.5:0;i.roughness.value=o,i.lodBias.value=l,this._renderCube(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Py());let n=this._blurMaterial,i=n.uniforms,r=this._sourceTarget;i.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,i.envMap.value=r.texture,this._renderCube(e,0,n),i.envMap.value=e.texture,this._renderCube(r,0,n)}};function Xp(s,e,t){return new So(s,{minFilter:En,generateMipmaps:e,type:ht,colorSpace:qt,depthBuffer:t})}function wo(s,e,t){return new ct({name:s,uniforms:e,vertexShader:We.cube_vert,fragmentShader:t,side:$t,blending:Zn,depthTest:!1,depthWrite:!1})}function Cy(){return wo("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${fm}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Iy(){return wo("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:pm}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Py(){return wo("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Ty}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function qp(){return wo("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Yp(){return wo("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Ly(s){let e=new WeakMap,t=new WeakMap,n=null;function i(d,f=!1){return d==null?null:f?a(d):r(d)}function r(d){if(d&&d.isTexture){let f=d.mapping;if(f===Vr||f===Vl)if(e.has(d)){let p=e.get(d).texture;return o(p,d.mapping)}else{let p=d.image;if(p&&p.height>0){let v=new So(p.height);return v.fromEquirectangularTexture(s,d),e.set(d,v),d.addEventListener("dispose",c),o(v.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let f=d.mapping,p=f===Vr||f===Vl,v=f===Gs||f===Hr;if(p||v){let g=t.get(d),m=g!==void 0?g.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==m)return n===null&&(n=new Yr(s)),g=p?n.fromEquirectangular(d,g):n.fromCubemap(d,g),g.texture.pmremVersion=d.pmremVersion,t.set(d,g),g.texture;if(g!==void 0)return g.texture;{let b=d.image;return p&&b&&b.height>0||v&&b&&l(b)?(n===null&&(n=new Yr(s)),g=p?n.fromEquirectangular(d):n.fromCubemap(d),g.texture.pmremVersion=d.pmremVersion,t.set(d,g),d.addEventListener("dispose",h),g.texture):null}}}return d}function o(d,f){return f===Vr?d.mapping=Gs:f===Vl&&(d.mapping=Hr),d}function l(d){let f=0,p=6;for(let v=0;v<p;v++)d[v]!==void 0&&f++;return f===p}function c(d){let f=d.target;f.removeEventListener("dispose",c);let p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function h(d){let f=d.target;f.removeEventListener("dispose",h);let p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function u(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:i,dispose:u}}function Dy(s){let e={};function t(n){if(e[n]!==void 0)return e[n];let i=s.getExtension(n);return e[n]=i,i}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let i=t(n);return i===null&&ws("WebGLRenderer: "+n+" extension not supported."),i}}}function Ny(s,e,t,n){let i={},r=new WeakMap,a=new FinalizationRegistry(p=>delete i[p]);function o(p){l(p.target)}function l(p){p.index!==null&&e.remove(p.index);for(let g in p.attributes)e.remove(p.attributes[g]);p.removeEventListener("dispose",o),delete i[p.id],a.unregister(p);let v=r.get(p);v&&(e.remove(v),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function c(p,v){return i[v.id]!==void 0||(v.addEventListener("dispose",o),i[v.id]=new WeakRef(v),a.register(v,v.id,v),t.memory.geometries++),v}function h(p){let v=p.attributes;for(let g in v)e.update(v[g],s.ARRAY_BUFFER)}function u(p){let v=p.index,g=p.attributes.position,m=0;if(g===void 0)return;let b=v!==null?v.array.length:g.array.length/3-1,w=g.count>=65535?Na:Da,y=new w(Math.ceil(b/3)*6,1),S=y.array;if(v!==null){let x=v.array;m=v.version;for(let _=0,R=0;_<b;_+=3){let T=x[_+0],C=x[_+1],D=x[_+2];S[R++]=T,S[R++]=C,S[R++]=C,S[R++]=D,S[R++]=D,S[R++]=T}}else{m=g.version;for(let x=0,_=0;x<b;x+=3){let R=x+0,T=x+1,C=x+2;S[_++]=R,S[_++]=T,S[_++]=T,S[_++]=C,S[_++]=C,S[_++]=R}}y.version=m;let M=r.get(p);M&&e.remove(M),r.set(p,y)}function d(p){let v=r.get(p);if(v){let g=p.index;g!==null&&v.version<g.version&&u(p)}else u(p);return r.get(p)}function f(){for(let p in i){let v=i[p].deref();v!==void 0&&l(v)}}return{get:c,update:h,getWireframeAttribute:d,dispose:f}}function Uy(s,e,t){let n;function i(u){n=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,d){s.drawElements(n,d,r,u*a),t.update(d,n,1)}function c(u,d,f){f!==0&&(s.drawElementsInstanced(n,d,r,u*a,f),t.update(d,n,f))}function h(u,d,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,u,0,f);let v=0;for(let g=0;g<f;g++)v+=d[g];t.update(v,n,1)}this.setMode=i,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function Fy(s){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case s.TRIANGLES:t.triangles+=o*(r/3);break;case s.LINES:t.lines+=o*(r/2);break;case s.LINE_STRIP:t.lines+=o*(r-1);break;case s.LINE_LOOP:t.lines+=o*r;break;case s.POINTS:t.points+=o*r;break;default:De("WebGLInfo: Unknown draw mode:",a);break}}function i(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:i,update:n}}function Oy(s,e,t){let n=new WeakMap,i=new st;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(o);if(d===void 0||d.count!==u){let R=function(){x.dispose(),n.delete(o),o.removeEventListener("dispose",R)};d!==void 0&&d.texture.dispose();let f=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,v=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],b=o.morphAttributes.color||[],w=0;f===!0&&(w=1),p===!0&&(w=2),v===!0&&(w=3);let y=o.attributes.position.count*w,S=1;y>e.maxTextureSize&&(S=Math.ceil(y/e.maxTextureSize),y=e.maxTextureSize);let M=new Float32Array(y*S*4*u),x=new Ca(M,y,S,u);x.type=tn,x.needsUpdate=!0;let _=w*4;for(let T=0;T<u;T++){let C=g[T],D=m[T],O=b[T],L=y*S*4*T;for(let B=0;B<C.count;B++){let k=B*_;f===!0&&(i.fromBufferAttribute(C,B),M[L+k+0]=i.x,M[L+k+1]=i.y,M[L+k+2]=i.z,M[L+k+3]=0),p===!0&&(i.fromBufferAttribute(D,B),M[L+k+4]=i.x,M[L+k+5]=i.y,M[L+k+6]=i.z,M[L+k+7]=0),v===!0&&(i.fromBufferAttribute(O,B),M[L+k+8]=i.x,M[L+k+9]=i.y,M[L+k+10]=i.z,M[L+k+11]=O.itemSize===4?i.w:1)}}d={count:u,texture:x,size:new ie(y,S)},n.set(o,d),o.addEventListener("dispose",R)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,t);else{let f=0;for(let v=0;v<c.length;v++)f+=c[v];let p=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(s,"morphTargetBaseInfluence",p),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(s,"morphTargetsTextureSize",d.size)}return{update:r}}function By(s,e,t,n,i){let r=new WeakMap;function a(c){let h=i.render.frame,u=c.geometry,d=e.get(c,u);if(r.get(d)!==h&&(e.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,s.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return d}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}var ky={[oo]:"LINEAR_TONE_MAPPING",[lo]:"REINHARD_TONE_MAPPING",[co]:"CINEON_TONE_MAPPING",[Vs]:"ACES_FILMIC_TONE_MAPPING",[uo]:"AGX_TONE_MAPPING",[fo]:"NEUTRAL_TONE_MAPPING",[ho]:"CUSTOM_TONE_MAPPING"};function zy(s,e,t,n,i,r){let a=new Mt(e,t,{type:s,depthBuffer:i,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new tt;h.setAttribute("position",new ze([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new ze([0,2,0,0,2,0],2));let u=new Fr({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new Ze(h,u),f=new Oi(-1,1,1,-1,0,1),p=null,v=null,g=!1,m,b=null,w=[],y=!1;this.setSize=function(S,M){a.setSize(S,M),o!==null&&o.setSize(S,M),l!==null&&l.setSize(S,M);for(let x=0;x<w.length;x++){let _=w[x];_.setSize&&_.setSize(S,M)}},this.setEffects=function(S){w=S,y=w.length>0&&w[0].isRenderPass===!0;let M=a.width,x=a.height;w.length>0&&o===null&&(o=new Mt(M,x,{type:ht,depthBuffer:!1,stencilBuffer:!1}),l=new Mt(M,x,{type:ht,depthBuffer:!1,stencilBuffer:!1}));let _=i===!0&&w.some(R=>R.needsDepthTexture===!0);_!==(a.depthTexture!==null)&&(_===!0&&c===null&&(c=new Li(M,x),r===!0&&(c.format=ki,c.type=Xs)),a.dispose(),a.depthTexture=_?c:null,a.resolveDepthBuffer=_,a.storeMultisampledDepthBuffer=_);for(let R=0;R<w.length;R++){let T=w[R];T.setSize&&T.setSize(M,x),_&&T.needsDepthTexture===!0&&T.setDepthTexture&&T.setDepthTexture(c)}},this.begin=function(S,M){if(g||S.toneMapping===di&&w.length===0)return!1;if(b=M,M!==null){let x=M.width,_=M.height;(a.width!==x||a.height!==_)&&this.setSize(x,_)}return y===!1&&S.setRenderTarget(a),m=S.toneMapping,S.toneMapping=di,!0},this.hasRenderPass=function(){return y},this.end=function(S,M){S.toneMapping=m,g=!0;let x=a,_=o;for(let R=0;R<w.length;R++){let T=w[R];T.enabled!==!1&&(T.render(S,_,x,M),T.needsSwap!==!1&&(x=_,_=_===o?l:o))}if(p!==S.outputColorSpace||v!==S.toneMapping){p=S.outputColorSpace,v=S.toneMapping,u.defines={},ke.getTransfer(p)===Qe&&(u.defines.SRGB_TRANSFER="");let R=ky[v];R&&(u.defines[R]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=x.texture,S.setRenderTarget(b),S.render(d,f),b=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}var mm=new Lt,gm=new Li(1,1),xm=new Ha(1),vm=new Ca,ym=new Tl,_m=new za,$p=[],Kp=[],Zp=new Float32Array(16),Jp=new Float32Array(9),jp=new Float32Array(4);function $r(s,e,t){let n=s[0];if(n<=0||n>0)return s;let i=e*t,r=$p[i];if(r===void 0&&(r=new Float32Array(i),$p[i]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,s[a].toArray(r,o)}return r}function Nt(s,e){if(s.length!==e.length)return!1;for(let t=0,n=s.length;t<n;t++)if(s[t]!==e[t])return!1;return!0}function Ut(s,e){for(let t=0,n=e.length;t<n;t++)s[t]=e[t]}function Dc(s,e){let t=Kp[e];t===void 0&&(t=new Int32Array(e),Kp[e]=t);for(let n=0;n!==e;++n)t[n]=s.allocateTextureUnit();return t}function Hy(s,e){let t=this.cache;t[0]!==e&&(s.uniform1f(this.addr,e),t[0]=e)}function Vy(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Nt(t,e))return;s.uniform2fv(this.addr,e),Ut(t,e)}}function Gy(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(s.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Nt(t,e))return;s.uniform3fv(this.addr,e),Ut(t,e)}}function Wy(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Nt(t,e))return;s.uniform4fv(this.addr,e),Ut(t,e)}}function Xy(s,e){let t=this.cache,n=e.elements;if(n===void 0){if(Nt(t,e))return;s.uniformMatrix2fv(this.addr,!1,e),Ut(t,e)}else{if(Nt(t,n))return;jp.set(n),s.uniformMatrix2fv(this.addr,!1,jp),Ut(t,n)}}function qy(s,e){let t=this.cache,n=e.elements;if(n===void 0){if(Nt(t,e))return;s.uniformMatrix3fv(this.addr,!1,e),Ut(t,e)}else{if(Nt(t,n))return;Jp.set(n),s.uniformMatrix3fv(this.addr,!1,Jp),Ut(t,n)}}function Yy(s,e){let t=this.cache,n=e.elements;if(n===void 0){if(Nt(t,e))return;s.uniformMatrix4fv(this.addr,!1,e),Ut(t,e)}else{if(Nt(t,n))return;Zp.set(n),s.uniformMatrix4fv(this.addr,!1,Zp),Ut(t,n)}}function $y(s,e){let t=this.cache;t[0]!==e&&(s.uniform1i(this.addr,e),t[0]=e)}function Ky(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Nt(t,e))return;s.uniform2iv(this.addr,e),Ut(t,e)}}function Zy(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Nt(t,e))return;s.uniform3iv(this.addr,e),Ut(t,e)}}function Jy(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Nt(t,e))return;s.uniform4iv(this.addr,e),Ut(t,e)}}function jy(s,e){let t=this.cache;t[0]!==e&&(s.uniform1ui(this.addr,e),t[0]=e)}function Qy(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Nt(t,e))return;s.uniform2uiv(this.addr,e),Ut(t,e)}}function e_(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Nt(t,e))return;s.uniform3uiv(this.addr,e),Ut(t,e)}}function t_(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Nt(t,e))return;s.uniform4uiv(this.addr,e),Ut(t,e)}}function Nc(s){return s.version===0&&(s.compareFunction=_u,s.needsUpdate=!0),s}function n_(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?r=Nc(gm):r=mm,t.setTexture2D(e||r,i)}function i_(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTexture3D(e||ym,i)}function s_(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=Nc(xm):r=_m,t.setTextureCube(e||r,i)}function r_(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTexture2DArray(e||vm,i)}function a_(s){switch(s){case 5126:return Hy;case 35664:return Vy;case 35665:return Gy;case 35666:return Wy;case 35674:return Xy;case 35675:return qy;case 35676:return Yy;case 5124:case 35670:return $y;case 35667:case 35671:return Ky;case 35668:case 35672:return Zy;case 35669:case 35673:return Jy;case 5125:return jy;case 36294:return Qy;case 36295:return e_;case 36296:return t_;case 35678:case 36198:case 36298:case 36306:case 35682:return n_;case 35679:case 36299:case 36307:return i_;case 35680:case 36300:case 36308:case 36293:return s_;case 36289:case 36303:case 36311:case 36292:return r_}}function o_(s,e){s.uniform1fv(this.addr,e)}function l_(s,e){let t=$r(e,this.size,2);s.uniform2fv(this.addr,t)}function c_(s,e){let t=$r(e,this.size,3);s.uniform3fv(this.addr,t)}function h_(s,e){let t=$r(e,this.size,4);s.uniform4fv(this.addr,t)}function u_(s,e){let t=$r(e,this.size,4);s.uniformMatrix2fv(this.addr,!1,t)}function d_(s,e){let t=$r(e,this.size,9);s.uniformMatrix3fv(this.addr,!1,t)}function f_(s,e){let t=$r(e,this.size,16);s.uniformMatrix4fv(this.addr,!1,t)}function p_(s,e){s.uniform1iv(this.addr,e)}function m_(s,e){s.uniform2iv(this.addr,e)}function g_(s,e){s.uniform3iv(this.addr,e)}function x_(s,e){s.uniform4iv(this.addr,e)}function v_(s,e){s.uniform1uiv(this.addr,e)}function y_(s,e){s.uniform2uiv(this.addr,e)}function __(s,e){s.uniform3uiv(this.addr,e)}function b_(s,e){s.uniform4uiv(this.addr,e)}function M_(s,e,t){let n=this.cache,i=e.length,r=Dc(t,i);Nt(n,r)||(s.uniform1iv(this.addr,r),Ut(n,r));let a;this.type===s.SAMPLER_2D_SHADOW?a=Nc(gm):a=mm;for(let o=0;o!==i;++o)t.setTexture2D(e[o]||a,r[o])}function S_(s,e,t){let n=this.cache,i=e.length,r=Dc(t,i);Nt(n,r)||(s.uniform1iv(this.addr,r),Ut(n,r));for(let a=0;a!==i;++a)t.setTexture3D(e[a]||ym,r[a])}function w_(s,e,t){let n=this.cache,i=e.length,r=Dc(t,i);Nt(n,r)||(s.uniform1iv(this.addr,r),Ut(n,r));let a;this.type===s.SAMPLER_CUBE_SHADOW?a=Nc(xm):a=_m;for(let o=0;o!==i;++o)t.setTextureCube(e[o]||a,r[o])}function T_(s,e,t){let n=this.cache,i=e.length,r=Dc(t,i);Nt(n,r)||(s.uniform1iv(this.addr,r),Ut(n,r));for(let a=0;a!==i;++a)t.setTexture2DArray(e[a]||vm,r[a])}function E_(s){switch(s){case 5126:return o_;case 35664:return l_;case 35665:return c_;case 35666:return h_;case 35674:return u_;case 35675:return d_;case 35676:return f_;case 5124:case 35670:return p_;case 35667:case 35671:return m_;case 35668:case 35672:return g_;case 35669:case 35673:return x_;case 5125:return v_;case 36294:return y_;case 36295:return __;case 36296:return b_;case 35678:case 36198:case 36298:case 36306:case 35682:return M_;case 35679:case 36299:case 36307:return S_;case 35680:case 36300:case 36308:case 36293:return w_;case 36289:case 36303:case 36311:case 36292:return T_}}var Nu=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=a_(t.type)}},Uu=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=E_(t.type)}},Fu=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let i=this.seq;for(let r=0,a=i.length;r!==a;++r){let o=i[r];o.setValue(e,t[o.id],n)}}},Lu=/(\w+)(\])?(\[|\.)?/g;function Qp(s,e){s.seq.push(e),s.map[e.id]=e}function A_(s,e,t){let n=s.name,i=n.length;for(Lu.lastIndex=0;;){let r=Lu.exec(n),a=Lu.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){Qp(t,c===void 0?new Nu(o,s,e):new Uu(o,s,e));break}else{let u=t.map[o];u===void 0&&(u=new Fu(o),Qp(t,u)),t=u}}}var qr=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);A_(o,l,this)}let i=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?i.push(a):r.push(a);i.length>0&&(this.seq=i.concat(r))}setValue(e,t,n,i){let r=this.map[t];r!==void 0&&r.setValue(e,n,i)}setOptional(e,t,n){let i=t[n];i!==void 0&&this.setValue(e,n,i)}static upload(e,t,n,i){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,i)}}static seqWithValue(e,t){let n=[];for(let i=0,r=e.length;i!==r;++i){let a=e[i];a.id in t&&n.push(a)}return n}};function em(s,e,t){let n=s.createShader(e);return s.shaderSource(n,t),s.compileShader(n),n}var R_=37297,C_=0;function I_(s,e){let t=s.split(`
`),n=[],i=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=i;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var tm=new Ne;function P_(s){ke._getMatrix(tm,ke.workingColorSpace,s);let e=`mat3( ${tm.elements.map(t=>t.toFixed(4))} )`;switch(ke.getTransfer(s)){case Aa:return[e,"LinearTransferOETF"];case Qe:return[e,"sRGBTransferOETF"];default:return Te("WebGLProgram: Unsupported color space: ",s),[e,"LinearTransferOETF"]}}function nm(s,e,t){let n=s.getShaderParameter(e,s.COMPILE_STATUS),r=(s.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+I_(s.getShaderSource(e),o)}else return r}function L_(s,e){let t=P_(e);return[`vec4 ${s}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var D_={[oo]:"Linear",[lo]:"Reinhard",[co]:"Cineon",[Vs]:"ACESFilmic",[uo]:"AgX",[fo]:"Neutral",[ho]:"Custom"};function N_(s,e){let t=D_[e];return t===void 0?(Te("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Pc=new I;function U_(){ke.getLuminanceCoefficients(Pc);let s=Pc.x.toFixed(4),e=Pc.y.toFixed(4),t=Pc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function F_(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Mo).join(`
`)}function O_(s){let e=[];for(let t in s){let n=s[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function B_(s,e){let t={},n=s.getProgramParameter(e,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let r=s.getActiveAttrib(e,i),a=r.name,o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:s.getAttribLocation(e,a),locationSize:o}}return t}function Mo(s){return s!==""}function im(s,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function sm(s,e){return s.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var k_=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ou(s){return s.replace(k_,z_)}function z_(s,e){let t=We[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Ou(t)}var H_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function rm(s){return s.replace(H_,V_)}function V_(s,e,t,n){let i="";for(let r=parseInt(e);r<parseInt(t);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function am(s){let e=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?e+=`
#define HIGH_PRECISION`:s.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var G_={[zs]:"SHADOWMAP_TYPE_PCF",[zr]:"SHADOWMAP_TYPE_VSM"};function W_(s){return G_[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var X_={[Hr]:"ENVMAP_MODE_REFRACTION"};function q_(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":X_[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Y_={[lu]:"ENVMAP_BLENDING_MULTIPLY",[_p]:"ENVMAP_BLENDING_MIX",[bp]:"ENVMAP_BLENDING_ADD"};function $_(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":Y_[s.combine]||"ENVMAP_BLENDING_NONE"}function K_(s,e,t,n){let i=s.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=W_(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=q_(t),u=$_(t),d=F_(t),f=O_(r),p=i.createProgram(),v,g,m=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(v=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(Mo).join(`
`),v.length>0&&(v+=`
`),g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(Mo).join(`
`),g.length>0&&(g+=`
`)):(v=[am(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Mo).join(`
`),g=[am(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==di?"#define TONE_MAPPING":"",t.toneMapping!==di?We.tonemapping_pars_fragment:"",t.toneMapping!==di?N_("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",We.colorspace_pars_fragment,L_("linearToOutputTexel",t.outputColorSpace),U_(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Mo).join(`
`)),a=Ou(a),a=im(a,t),a=sm(a,t),o=Ou(o),o=im(o,t),o=sm(o,t),a=rm(a),o=rm(o),t.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,v=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,g=["#define varying in",t.glslVersion===Mu?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Mu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let b=m+v+a,w=m+g+o,y=em(i,i.VERTEX_SHADER,b),S=em(i,i.FRAGMENT_SHADER,w);i.attachShader(p,y),i.attachShader(p,S),t.index0AttributeName!==void 0?i.bindAttribLocation(p,0,t.index0AttributeName):t.hasPositionAttribute===!0&&i.bindAttribLocation(p,0,"position"),i.linkProgram(p);function M(T){if(s.debug.checkShaderErrors){let C=i.getProgramInfoLog(p)||"",D=i.getShaderInfoLog(y)||"",O=i.getShaderInfoLog(S)||"",L=C.trim(),B=D.trim(),k=O.trim(),G=!0,ee=!0;if(i.getProgramParameter(p,i.LINK_STATUS)===!1)if(G=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,p,y,S);else{let X=nm(i,y,"vertex"),Y=nm(i,S,"fragment");De("WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(p,i.VALIDATE_STATUS)+`

Material Name: `+T.name+`
Material Type: `+T.type+`

Program Info Log: `+L+`
`+X+`
`+Y)}else L!==""?Te("WebGLProgram: Program Info Log:",L):(B===""||k==="")&&(ee=!1);ee&&(T.diagnostics={runnable:G,programLog:L,vertexShader:{log:B,prefix:v},fragmentShader:{log:k,prefix:g}})}i.deleteShader(y),i.deleteShader(S),x=new qr(i,p),_=B_(i,p)}let x;this.getUniforms=function(){return x===void 0&&M(this),x};let _;this.getAttributes=function(){return _===void 0&&M(this),_};let R=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return R===!1&&(R=i.getProgramParameter(p,R_)),R},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(p),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=C_++,this.cacheKey=e,this.usedTimes=1,this.program=p,this.vertexShader=y,this.fragmentShader=S,this}var Z_=0,Bu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let i=this._getShaderCacheForMaterial(e);return i.has(t)===!1&&(i.add(t),t.usedTimes++),i.has(n)===!1&&(i.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new ku(e),t.set(e,n)),n}},ku=class{constructor(e){this.id=Z_++,this.code=e,this.usedTimes=0}};function J_(s){return s===cs||s===vo||s===yo}function j_(s,e,t,n,i,r){let a=new Ia,o=new Bu,l=new Set,c=[],h=new Map,u=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(x){return l.add(x),x===0?"uv":`uv${x}`}function p(x,_,R,T,C,D){let O=T.fog,L=C.geometry,B=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?T.environment:null,k=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,G=e.get(x.envMap||B,k),ee=d[x.type],X=n.precision;x.precision!==null&&(X=n.getMaxPrecision(x.precision),X!==x.precision&&Te("WebGLProgram.getParameters:",x.precision,"not supported, using",X,"instead."));let Y=L.morphAttributes.position||L.morphAttributes.normal||L.morphAttributes.color,Q=Y!==void 0?Y.length:0,ye=0;L.morphAttributes.position!==void 0&&(ye=1),L.morphAttributes.normal!==void 0&&(ye=2),L.morphAttributes.color!==void 0&&(ye=3);let Ae,K,ge,be;if(ee){let pe=pi[ee];Ae=pe.vertexShader,K=pe.fragmentShader}else{Ae=x.vertexShader,K=x.fragmentShader;let pe=o.getVertexShaderStage(x),it=o.getFragmentShaderStage(x);o.update(x,pe,it),ge=pe.id,be=it.id}let Ce=s.getRenderTarget(),xe=s.state.buffers.depth.getReversed(),Oe=C.isInstancedMesh===!0,Et=C.isBatchedMesh===!0,Le=!!x.map,nt=!!x.matcap,at=!!G,Ye=at&&G.isPMREMTexture===!0,Wt=!!x.aoMap,Ct=!!x.lightMap,dn=!!x.bumpMap&&x.wireframe===!1,yt=!!x.normalMap,ni=!!x.displacementMap,Bt=!!x.emissiveMap,In=!!x.metalnessMap,Pn=!!x.roughnessMap,Ln=x.anisotropy>0,F=x.clearcoat>0,Dn=x.diffuseRoughness>0,gt=x.dispersion>0,xt=x.retroreflectivity>0,fe=x.iridescence>0,It=x.sheen>0,Ie=x.transmission>0,Ue=Ln&&!!x.anisotropyMap,P=F&&!!x.clearcoatMap,E=F&&!!x.clearcoatNormalMap,H=F&&!!x.clearcoatRoughnessMap,te=Dn&&!!x.diffuseRoughnessMap,j=fe&&!!x.iridescenceMap,ae=fe&&!!x.iridescenceThicknessMap,ue=It&&!!x.sheenColorMap,$=It&&!!x.sheenRoughnessMap,Z=!!x.specularMap,le=!!x.specularColorMap,N=!!x.specularIntensityMap,J=Ie&&!!x.transmissionMap,q=Ie&&!!x.thicknessMap,ce=!!x.gradientMap,re=!!x.alphaMap,oe=x.alphaTest>0,Ee=!!x.alphaHash,Ve=!!x.extensions,se=di;x.toneMapped&&(Ce===null||Ce.isXRRenderTarget===!0)&&(se=s.toneMapping);let Re=Ye?G.isCompressedCubeTexture?G.image[0].mipmaps:G.mipmaps:null,Be={shaderID:ee,shaderType:x.type,shaderName:x.name,vertexShader:Ae,fragmentShader:K,defines:x.defines,customVertexShaderID:ge,customFragmentShaderID:be,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:X,batching:Et,batchingColor:Et&&C._colorsTexture!==null,instancing:Oe,instancingColor:Oe&&C.instanceColor!==null,instancingMorph:Oe&&C.morphTexture!==null,outputColorSpace:Ce===null?s.outputColorSpace:Ce.isXRRenderTarget===!0?Ce.texture.colorSpace:ke.workingColorSpace,alphaToCoverage:!!x.alphaToCoverage,map:Le,matcap:nt,envMap:at,envMapMode:at&&G.mapping,envMapPMREM:Ye,envMapMaxLod:Ye?Re.length-1:null,envMapSize:Ye?Re[0].width:null,aoMap:Wt,lightMap:Ct,bumpMap:dn,normalMap:yt,displacementMap:ni,emissiveMap:Bt,normalMapObjectSpace:yt&&x.normalMapType===Tp,normalMapTangentSpace:yt&&x.normalMapType===Ac,packedNormalMap:yt&&x.normalMapType===Ac&&J_(x.normalMap.format),metalnessMap:In,roughnessMap:Pn,anisotropy:Ln,anisotropyMap:Ue,clearcoat:F,clearcoatMap:P,clearcoatNormalMap:E,clearcoatRoughnessMap:H,diffuseRoughness:Dn,diffuseRoughnessMap:te,dispersion:gt,retroreflection:xt,iridescence:fe,iridescenceMap:j,iridescenceThicknessMap:ae,sheen:It,sheenColorMap:ue,sheenRoughnessMap:$,specularMap:Z,specularColorMap:le,specularIntensityMap:N,transmission:Ie,transmissionMap:J,thicknessMap:q,gradientMap:ce,opaque:x.transparent===!1&&x.blending===ls&&x.alphaToCoverage===!1,alphaMap:re,alphaTest:oe,alphaHash:Ee,combine:x.combine,mapUv:Le&&f(x.map.channel),aoMapUv:Wt&&f(x.aoMap.channel),lightMapUv:Ct&&f(x.lightMap.channel),bumpMapUv:dn&&f(x.bumpMap.channel),normalMapUv:yt&&f(x.normalMap.channel),displacementMapUv:ni&&f(x.displacementMap.channel),emissiveMapUv:Bt&&f(x.emissiveMap.channel),metalnessMapUv:In&&f(x.metalnessMap.channel),roughnessMapUv:Pn&&f(x.roughnessMap.channel),anisotropyMapUv:Ue&&f(x.anisotropyMap.channel),clearcoatMapUv:P&&f(x.clearcoatMap.channel),clearcoatNormalMapUv:E&&f(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:H&&f(x.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:te&&f(x.diffuseRoughnessMap.channel),iridescenceMapUv:j&&f(x.iridescenceMap.channel),iridescenceThicknessMapUv:ae&&f(x.iridescenceThicknessMap.channel),sheenColorMapUv:ue&&f(x.sheenColorMap.channel),sheenRoughnessMapUv:$&&f(x.sheenRoughnessMap.channel),specularMapUv:Z&&f(x.specularMap.channel),specularColorMapUv:le&&f(x.specularColorMap.channel),specularIntensityMapUv:N&&f(x.specularIntensityMap.channel),transmissionMapUv:J&&f(x.transmissionMap.channel),thicknessMapUv:q&&f(x.thicknessMap.channel),alphaMapUv:re&&f(x.alphaMap.channel),vertexTangents:!!L.attributes.tangent&&(yt||Ln),vertexNormals:!!L.attributes.normal,vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!L.attributes.color&&L.attributes.color.itemSize===4,pointsUvs:C.isPoints===!0&&!!L.attributes.uv&&(Le||re),fog:!!O,useFog:x.fog===!0,fogExp2:!!O&&O.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||L.attributes.normal===void 0&&yt===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:xe,skinning:C.isSkinnedMesh===!0,hasPositionAttribute:L.attributes.position!==void 0,morphTargets:L.morphAttributes.position!==void 0,morphNormals:L.morphAttributes.normal!==void 0,morphColors:L.morphAttributes.color!==void 0,morphTargetsCount:Q,morphTextureStride:ye,numSunLights:_.sun.length,numDirLights:_.directional.length,numPointLights:_.point.length,numSpotLights:_.spot.length,numSpotLightMaps:_.spotLightMap.length,numRectAreaLights:_.rectArea.length,numHemiLights:_.hemi.length,numSunLightShadows:_.sunShadowMap.length,numDirLightShadows:_.directionalShadowMap.length,numPointLightShadows:_.pointShadowMap.length,numSpotLightShadows:_.spotShadowMap.length,numSpotLightShadowsWithMaps:_.numSpotLightShadowsWithMaps,numLightProbes:_.numLightProbes,numLightProbeGrids:D.filter(pe=>pe.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:x.dithering,shadowMapEnabled:s.shadowMap.enabled&&R.length>0,shadowMapType:s.shadowMap.type,toneMapping:se,decodeVideoTexture:Le&&x.map.isVideoTexture===!0&&ke.getTransfer(x.map.colorSpace)===Qe,decodeVideoTextureEmissive:Bt&&x.emissiveMap.isVideoTexture===!0&&ke.getTransfer(x.emissiveMap.colorSpace)===Qe,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===mt,flipSided:x.side===$t,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:Ve&&x.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ve&&x.extensions.multiDraw===!0||Et)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return Be.vertexUv1s=l.has(1),Be.vertexUv2s=l.has(2),Be.vertexUv3s=l.has(3),l.clear(),Be}function v(x){let _=[];if(x.shaderID?_.push(x.shaderID):(_.push(x.customVertexShaderID),_.push(x.customFragmentShaderID)),x.defines!==void 0)for(let R in x.defines)_.push(R),_.push(x.defines[R]);return x.isRawShaderMaterial===!1&&(g(_,x),m(_,x),_.push(s.outputColorSpace)),_.push(x.customProgramCacheKey),_.join()}function g(x,_){x.push(_.precision),x.push(_.outputColorSpace),x.push(_.envMapMode),x.push(_.envMapPMREM),x.push(_.envMapMaxLod),x.push(_.envMapSize),x.push(_.mapUv),x.push(_.alphaMapUv),x.push(_.lightMapUv),x.push(_.aoMapUv),x.push(_.bumpMapUv),x.push(_.normalMapUv),x.push(_.displacementMapUv),x.push(_.emissiveMapUv),x.push(_.metalnessMapUv),x.push(_.roughnessMapUv),x.push(_.anisotropyMapUv),x.push(_.clearcoatMapUv),x.push(_.clearcoatNormalMapUv),x.push(_.clearcoatRoughnessMapUv),x.push(_.diffuseRoughnessMapUv),x.push(_.iridescenceMapUv),x.push(_.iridescenceThicknessMapUv),x.push(_.sheenColorMapUv),x.push(_.sheenRoughnessMapUv),x.push(_.specularMapUv),x.push(_.specularColorMapUv),x.push(_.specularIntensityMapUv),x.push(_.transmissionMapUv),x.push(_.thicknessMapUv),x.push(_.combine),x.push(_.fogExp2),x.push(_.sizeAttenuation),x.push(_.morphTargetsCount),x.push(_.numSunLights),x.push(_.numDirLights),x.push(_.numPointLights),x.push(_.numSpotLights),x.push(_.numSpotLightMaps),x.push(_.numHemiLights),x.push(_.numRectAreaLights),x.push(_.numSunLightShadows),x.push(_.numDirLightShadows),x.push(_.numPointLightShadows),x.push(_.numSpotLightShadows),x.push(_.numSpotLightShadowsWithMaps),x.push(_.numLightProbes),x.push(_.numLightProbeGrids),x.push(_.shadowMapType),x.push(_.toneMapping),x.push(_.numClippingPlanes),x.push(_.numClipIntersection),x.push(_.depthPacking)}function m(x,_){a.disableAll(),_.instancing&&a.enable(0),_.instancingColor&&a.enable(1),_.instancingMorph&&a.enable(2),_.matcap&&a.enable(3),_.envMap&&a.enable(4),_.normalMapObjectSpace&&a.enable(5),_.normalMapTangentSpace&&a.enable(6),_.clearcoat&&a.enable(7),_.iridescence&&a.enable(8),_.alphaTest&&a.enable(9),_.vertexColors&&a.enable(10),_.vertexAlphas&&a.enable(11),_.vertexUv1s&&a.enable(12),_.vertexUv2s&&a.enable(13),_.vertexUv3s&&a.enable(14),_.vertexTangents&&a.enable(15),_.anisotropy&&a.enable(16),_.alphaHash&&a.enable(17),_.batching&&a.enable(18),_.dispersion&&a.enable(19),_.retroreflection&&a.enable(24),_.diffuseRoughness&&a.enable(25),_.batchingColor&&a.enable(20),_.gradientMap&&a.enable(21),_.packedNormalMap&&a.enable(22),_.vertexNormals&&a.enable(23),x.push(a.mask),a.disableAll(),_.fog&&a.enable(0),_.useFog&&a.enable(1),_.flatShading&&a.enable(2),_.logarithmicDepthBuffer&&a.enable(3),_.reversedDepthBuffer&&a.enable(4),_.skinning&&a.enable(5),_.morphTargets&&a.enable(6),_.morphNormals&&a.enable(7),_.morphColors&&a.enable(8),_.premultipliedAlpha&&a.enable(9),_.shadowMapEnabled&&a.enable(10),_.doubleSided&&a.enable(11),_.flipSided&&a.enable(12),_.useDepthPacking&&a.enable(13),_.dithering&&a.enable(14),_.transmission&&a.enable(15),_.sheen&&a.enable(16),_.opaque&&a.enable(17),_.pointsUvs&&a.enable(18),_.decodeVideoTexture&&a.enable(19),_.decodeVideoTextureEmissive&&a.enable(20),_.alphaToCoverage&&a.enable(21),_.numLightProbeGrids>0&&a.enable(22),_.hasPositionAttribute&&a.enable(23),x.push(a.mask)}function b(x){let _=d[x.type],R;if(_){let T=pi[_];R=Qn.clone(T.uniforms)}else R=x.uniforms;return R}function w(x,_){let R=h.get(_);return R!==void 0?++R.usedTimes:(R=new K_(s,_,x,i),c.push(R),h.set(_,R)),R}function y(x){if(--x.usedTimes===0){let _=c.indexOf(x);c[_]=c[c.length-1],c.pop(),h.delete(x.cacheKey),x.destroy()}}function S(x){o.remove(x)}function M(){o.dispose()}return{getParameters:p,getProgramCacheKey:v,getUniforms:b,acquireProgram:w,releaseProgram:y,releaseShaderCache:S,programs:c,dispose:M}}function Q_(){let s=new WeakMap;function e(a){return s.has(a)}function t(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:e,get:t,remove:n,update:i,dispose:r}}function eb(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.material.id!==e.material.id?s.material.id-e.material.id:s.materialVariant!==e.materialVariant?s.materialVariant-e.materialVariant:s.z!==e.z?s.z-e.z:s.id-e.id}function om(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.z!==e.z?e.z-s.z:s.id-e.id}function lm(){let s=[],e=0,t=[],n=[],i=[];function r(){e=0,t.length=0,n.length=0,i.length=0}function a(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function o(d,f,p,v,g,m){let b=s[e];return b===void 0?(b={id:d.id,object:d,geometry:f,material:p,materialVariant:a(d),groupOrder:v,renderOrder:d.renderOrder,z:g,group:m},s[e]=b):(b.id=d.id,b.object=d,b.geometry=f,b.material=p,b.materialVariant=a(d),b.groupOrder=v,b.renderOrder=d.renderOrder,b.z=g,b.group=m),e++,b}function l(d,f,p,v,g,m,b){b.reversedDepth===!0&&(g=-g);let w=o(d,f,p,v,g,m);p.transmission>0?n.push(w):p.transparent===!0?i.push(w):t.push(w)}function c(d,f,p,v,g,m){let b=o(d,f,p,v,g,m);p.transmission>0?n.unshift(b):p.transparent===!0?i.unshift(b):t.unshift(b)}function h(d,f){t.length>1&&t.sort(d||eb),n.length>1&&n.sort(f||om),i.length>1&&i.sort(f||om)}function u(){for(let d=e,f=s.length;d<f;d++){let p=s[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:i,init:r,push:l,unshift:c,finish:u,sort:h}}function tb(){let s=new WeakMap;function e(n,i){let r=s.get(n),a;return r===void 0?(a=new lm,s.set(n,[a])):i>=r.length?(a=new lm,r.push(a)):a=r[i],a}function t(){s=new WeakMap}return{get:e,dispose:t}}function nb(){let s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new I,color:new ne};break;case"SpotLight":t={position:new I,direction:new I,color:new ne,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new I,color:new ne,distance:0,decay:0};break;case"HemisphereLight":t={direction:new I,skyColor:new ne,groundColor:new ne};break;case"RectAreaLight":t={color:new ne,position:new I,halfWidth:new I,halfHeight:new I};break}return s[e.id]=t,t}}}function ib(){let s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ie};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ie};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ie,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[e.id]=t,t}}}var sb=0;function rb(s,e){return(e.castShadow?2:0)-(s.castShadow?2:0)+(e.map?1:0)-(s.map?1:0)}function ab(s){let e=new nb,t=ib(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new I);let i=new I,r=new Pe,a=new Pe;function o(c){let h=0,u=0,d=0;for(let D=0;D<9;D++)n.probe[D].set(0,0,0);let f=0,p=0,v=0,g=0,m=0,b=0,w=0,y=0,S=0,M=0,x=0,_=0,R=0,T=0;c.sort(rb);for(let D=0,O=c.length;D<O;D++){let L=c[D],B=L.color,k=L.intensity,G=L.distance,ee=null;if(L.shadow&&L.shadow.map&&(L.shadow.map.texture.format===cs?ee=L.shadow.map.texture:ee=L.shadow.map.depthTexture||L.shadow.map.texture),L.isAmbientLight)h+=B.r*k,u+=B.g*k,d+=B.b*k;else if(L.isLightProbe){for(let X=0;X<9;X++)n.probe[X].addScaledVector(L.sh.coefficients[X],k);T++}else if(L.isSunLight){let X=e.get(L);if(X.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let Y=L.shadow,Q=t.get(L);Q.shadowIntensity=Y.intensity,Q.shadowBias=Y.bias,Q.shadowNormalBias=Y.normalBias,Q.shadowRadius=Y.radius,Q.shadowMapSize.copy(Y.mapSize).multiply(Y.getFrameExtents()),n.sunShadow[p]=Q,n.sunShadowMap[p]=ee;let ye=Y.getViewportCount();for(let Ae=0;Ae<ye;Ae++)n.sunShadowMatrix[v+Ae]=Y.getMatrix(Ae),n.sunShadowCascade[v+Ae]=Y._cascadeData[Ae];v+=ye,p++}n.sun[f]=X,f++}else if(L.isDirectionalLight){let X=e.get(L);if(X.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let Y=L.shadow,Q=t.get(L);Q.shadowIntensity=Y.intensity,Q.shadowBias=Y.bias,Q.shadowNormalBias=Y.normalBias,Q.shadowRadius=Y.radius,Q.shadowMapSize=Y.mapSize,n.directionalShadow[g]=Q,n.directionalShadowMap[g]=ee,n.directionalShadowMatrix[g]=L.shadow.matrix,S++}n.directional[g]=X,g++}else if(L.isSpotLight){let X=e.get(L);X.position.setFromMatrixPosition(L.matrixWorld),X.color.copy(B).multiplyScalar(k),X.distance=G,X.coneCos=Math.cos(L.angle),X.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),X.decay=L.decay,n.spot[b]=X;let Y=L.shadow;if(L.map&&(n.spotLightMap[_]=L.map,_++,Y.updateMatrices(L),L.castShadow&&R++),n.spotLightMatrix[b]=Y.matrix,L.castShadow){let Q=t.get(L);Q.shadowIntensity=Y.intensity,Q.shadowBias=Y.bias,Q.shadowNormalBias=Y.normalBias,Q.shadowRadius=Y.radius,Q.shadowMapSize=Y.mapSize,n.spotShadow[b]=Q,n.spotShadowMap[b]=ee,x++}b++}else if(L.isRectAreaLight){let X=e.get(L);X.color.copy(B).multiplyScalar(k),X.halfWidth.set(L.width*.5,0,0),X.halfHeight.set(0,L.height*.5,0),n.rectArea[w]=X,w++}else if(L.isPointLight){let X=e.get(L);if(X.color.copy(L.color).multiplyScalar(L.intensity),X.distance=L.distance,X.decay=L.decay,L.castShadow){let Y=L.shadow,Q=t.get(L);Q.shadowIntensity=Y.intensity,Q.shadowBias=Y.bias,Q.shadowNormalBias=Y.normalBias,Q.shadowRadius=Y.radius,Q.shadowMapSize=Y.mapSize,Q.shadowCameraNear=Y.camera.near,Q.shadowCameraFar=Y.camera.far,n.pointShadow[m]=Q,n.pointShadowMap[m]=ee,n.pointShadowMatrix[m]=L.shadow.matrix,M++}n.point[m]=X,m++}else if(L.isHemisphereLight){let X=e.get(L);X.skyColor.copy(L.color).multiplyScalar(k),X.groundColor.copy(L.groundColor).multiplyScalar(k),n.hemi[y]=X,y++}}w>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=me.LTC_FLOAT_1,n.rectAreaLTC2=me.LTC_FLOAT_2):(n.rectAreaLTC1=me.LTC_HALF_1,n.rectAreaLTC2=me.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let C=n.hash;(C.sunLength!==f||C.directionalLength!==g||C.pointLength!==m||C.spotLength!==b||C.rectAreaLength!==w||C.hemiLength!==y||C.numSunShadows!==p||C.numDirectionalShadows!==S||C.numPointShadows!==M||C.numSpotShadows!==x||C.numSpotMaps!==_||C.numLightProbes!==T)&&(n.sun.length=f,n.directional.length=g,n.spot.length=b,n.rectArea.length=w,n.point.length=m,n.hemi.length=y,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=v,n.sunShadowCascade.length=v,n.directionalShadow.length=S,n.directionalShadowMap.length=S,n.directionalShadowMatrix.length=S,n.pointShadow.length=M,n.pointShadowMap.length=M,n.pointShadowMatrix.length=M,n.spotShadow.length=x,n.spotShadowMap.length=x,n.spotLightMatrix.length=x+_-R,n.spotLightMap.length=_,n.numSpotLightShadowsWithMaps=R,n.numLightProbes=T,C.sunLength=f,C.directionalLength=g,C.pointLength=m,C.spotLength=b,C.rectAreaLength=w,C.hemiLength=y,C.numSunShadows=p,C.numDirectionalShadows=S,C.numPointShadows=M,C.numSpotShadows=x,C.numSpotMaps=_,C.numLightProbes=T,n.version=sb++)}function l(c,h){let u=0,d=0,f=0,p=0,v=0,g=0,m=h.matrixWorldInverse;for(let b=0,w=c.length;b<w;b++){let y=c[b];if(y.isSunLight){let S=n.sun[u];S.direction.setFromMatrixPosition(y.matrixWorld),S.direction.transformDirection(m),u++}else if(y.isDirectionalLight){let S=n.directional[d];S.direction.setFromMatrixPosition(y.matrixWorld),i.setFromMatrixPosition(y.target.matrixWorld),S.direction.sub(i),S.direction.transformDirection(m),d++}else if(y.isSpotLight){let S=n.spot[p];S.position.setFromMatrixPosition(y.matrixWorld),S.position.applyMatrix4(m),S.direction.setFromMatrixPosition(y.matrixWorld),i.setFromMatrixPosition(y.target.matrixWorld),S.direction.sub(i),S.direction.transformDirection(m),p++}else if(y.isRectAreaLight){let S=n.rectArea[v];S.position.setFromMatrixPosition(y.matrixWorld),S.position.applyMatrix4(m),a.identity(),r.copy(y.matrixWorld),r.premultiply(m),a.extractRotation(r),S.halfWidth.set(y.width*.5,0,0),S.halfHeight.set(0,y.height*.5,0),S.halfWidth.applyMatrix4(a),S.halfHeight.applyMatrix4(a),v++}else if(y.isPointLight){let S=n.point[f];S.position.setFromMatrixPosition(y.matrixWorld),S.position.applyMatrix4(m),f++}else if(y.isHemisphereLight){let S=n.hemi[g];S.direction.setFromMatrixPosition(y.matrixWorld),S.direction.transformDirection(m),g++}}}return{setup:o,setupView:l,state:n}}function cm(s){let e=new ab(s),t=[],n=[],i=[];function r(u){h.camera=u,t.length=0,n.length=0,i.length=0}function a(u){u.isLightProbeGrid?i.push(u):t.push(u)}function o(u){n.push(u)}function l(){e.setup(t),i.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){e.setupView(t,u)}let h={lightsArray:t,shadowsArray:n,lightProbeGridArray:i,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function ob(s){let e=new WeakMap;function t(i,r=0){let a=e.get(i),o;return a===void 0?(o=new cm(s),e.set(i,[o])):r>=a.length?(o=new cm(s),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var lb=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,cb=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,hb=[new I(1,0,0),new I(-1,0,0),new I(0,1,0),new I(0,-1,0),new I(0,0,1),new I(0,0,-1)],ub=[new I(0,-1,0),new I(0,-1,0),new I(0,0,1),new I(0,0,-1),new I(0,-1,0),new I(0,-1,0)],hm=new Pe,bo=new I,Du=new I;function db(s,e,t){let n=new ns,i=new ie,r=new ie,a=new st,o=new Or,l=new Dl,c={},h=t.maxTextureSize,u={[ui]:$t,[$t]:ui,[mt]:mt},d=new ct({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ie},radius:{value:4}},vertexShader:lb,fragmentShader:cb}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let p=new tt;p.setAttribute("position",new Je(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new Ze(p,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=zs;let m=this.type;this.render=function(M,x,_){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||M.length===0)return;this.type===tp&&(Te("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=zs);let R=s.getRenderTarget(),T=s.getActiveCubeFace(),C=s.getActiveMipmapLevel(),D=s.state;D.setBlending(Zn),D.buffers.depth.getReversed()===!0?D.buffers.color.setClear(0,0,0,0):D.buffers.color.setClear(1,1,1,1),D.buffers.depth.setTest(!0),D.setScissorTest(!1);let O=m!==this.type;O&&x.traverse(function(L){L.material&&(Array.isArray(L.material)?L.material.forEach(B=>B.needsUpdate=!0):L.material.needsUpdate=!0)});for(let L=0,B=M.length;L<B;L++){let k=M[L],G=k.shadow;if(G===void 0){Te("WebGLShadowMap:",k,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;i.copy(G.mapSize);let ee=G.getFrameExtents();i.multiply(ee),r.copy(G.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/ee.x),i.x=r.x*ee.x,G.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/ee.y),i.y=r.y*ee.y,G.mapSize.y=r.y));let X=s.state.buffers.depth.getReversed();if(G.camera._reversedDepth=X,G.map===null||O===!0){if(G.map!==null&&(G.map.depthTexture!==null&&(G.map.depthTexture.dispose(),G.map.depthTexture=null),G.map.dispose()),this.type===zr){if(k.isPointLight){Te("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}G.map=new Mt(i.x,i.y,{format:cs,type:ht,minFilter:pt,magFilter:pt,generateMipmaps:!1}),G.map.texture.name=k.name+".shadowMap",G.map.depthTexture=new Li(i.x,i.y,tn),G.map.depthTexture.name=k.name+".shadowMapDepth",G.map.depthTexture.format=Ii,G.map.depthTexture.compareFunction=null,G.map.depthTexture.minFilter=vt,G.map.depthTexture.magFilter=vt}else k.isPointLight?(G.map=new So(i.x),G.map.depthTexture=new Ha(i.x,Jn)):(G.map=new Mt(i.x,i.y),G.map.depthTexture=new Li(i.x,i.y,Jn)),G.map.depthTexture.name=k.name+".shadowMap",G.map.depthTexture.format=Ii,this.type===zs?(G.map.depthTexture.compareFunction=X?yu:vu,G.map.depthTexture.minFilter=pt,G.map.depthTexture.magFilter=pt):(G.map.depthTexture.compareFunction=null,G.map.depthTexture.minFilter=vt,G.map.depthTexture.magFilter=vt);G.camera.updateProjectionMatrix()}G.map.isWebGLCubeRenderTarget!==!0&&(G.map.width!==i.x||G.map.height!==i.y)&&G.map.setSize(i.x,i.y);let Y=G.map.isWebGLCubeRenderTarget?6:G.getViewportCount();k.isPointLight!==!0&&G.updateMatrices(k,_);let Q=(G.camera.layers.mask&4294967294)!==0?G.camera.layers:_.layers;for(let ye=0;ye<Y;ye++){let Ae=G.getCamera(ye);if(k.isPointLight){let K=G.camera,ge=G.matrix,be=k.distance||K.far;be!==K.far&&(K.far=be,K.updateProjectionMatrix()),bo.setFromMatrixPosition(k.matrixWorld),K.position.copy(bo),Du.copy(K.position),Du.add(hb[ye]),K.up.copy(ub[ye]),K.lookAt(Du),K.updateMatrixWorld(),ge.makeTranslation(-bo.x,-bo.y,-bo.z),hm.multiplyMatrices(K.projectionMatrix,K.matrixWorldInverse),G._frustum.setFromProjectionMatrix(hm,K.coordinateSystem,K.reversedDepth)}if(G.map.isWebGLCubeRenderTarget)s.setRenderTarget(G.map,ye),s.clear();else{ye===0&&(s.setRenderTarget(G.map),s.clear());let K=G.getViewport(ye);a.set(r.x*K.x,r.y*K.y,r.x*K.z,r.y*K.w),D.viewport(a)}n=G.getFrustum(ye),y(x,_,Ae,k,Q,this.type)}G.isPointLightShadow!==!0&&this.type===zr&&b(G,_),G.needsUpdate=!1}m=this.type,g.needsUpdate=!1,s.setRenderTarget(R,T,C)};function b(M,x){let _=e.update(v);d.defines.VSM_SAMPLES!==M.blurSamples&&(d.defines.VSM_SAMPLES=M.blurSamples,f.defines.VSM_SAMPLES=M.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),M.mapPass===null?M.mapPass=new Mt(i.x,i.y,{format:cs,type:ht}):(M.mapPass.width!==M.map.width||M.mapPass.height!==M.map.height)&&M.mapPass.setSize(M.map.width,M.map.height),d.uniforms.shadow_pass.value=M.map.depthTexture,d.uniforms.resolution.value.set(M.map.width,M.map.height),d.uniforms.radius.value=M.radius,s.setRenderTarget(M.mapPass),s.clear(),s.renderBufferDirect(x,null,_,d,v,null),f.uniforms.shadow_pass.value=M.mapPass.texture,f.uniforms.resolution.value.set(M.map.width,M.map.height),f.uniforms.radius.value=M.radius,s.setRenderTarget(M.map),s.clear(),s.renderBufferDirect(x,null,_,f,v,null)}function w(M,x,_,R){let T=null,C=_.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(C!==void 0)T=C;else if(T=_.isPointLight===!0?l:o,s.localClippingEnabled&&x.clipShadows===!0&&Array.isArray(x.clippingPlanes)&&x.clippingPlanes.length!==0||x.displacementMap&&x.displacementScale!==0||x.alphaMap&&x.alphaTest>0||x.map&&x.alphaTest>0||x.alphaToCoverage===!0){let D=T.uuid,O=x.uuid,L=c[D];L===void 0&&(L={},c[D]=L);let B=L[O];B===void 0&&(B=T.clone(),L[O]=B,x.addEventListener("dispose",S)),T=B}if(T.visible=x.visible,T.wireframe=x.wireframe,R===zr?T.side=x.shadowSide!==null?x.shadowSide:x.side:T.side=x.shadowSide!==null?x.shadowSide:u[x.side],T.alphaMap=x.alphaMap,T.alphaTest=x.alphaToCoverage===!0?.5:x.alphaTest,T.map=x.map,T.clipShadows=x.clipShadows,T.clippingPlanes=x.clippingPlanes,T.clipIntersection=x.clipIntersection,T.displacementMap=x.displacementMap,T.displacementScale=x.displacementScale,T.displacementBias=x.displacementBias,T.wireframeLinewidth=x.wireframeLinewidth,T.linewidth=x.linewidth,_.isPointLight===!0&&T.isMeshDistanceMaterial===!0){let D=s.properties.get(T);D.light=_}return T}function y(M,x,_,R,T,C){if(M.visible===!1)return;if(M.layers.test(T)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&C===zr)&&(!M.frustumCulled||M.intersectsFrustum(n))){M.modelViewMatrix.multiplyMatrices(_.matrixWorldInverse,M.matrixWorld);let L=e.update(M),B=M.material;if(Array.isArray(B)){let k=L.groups;for(let G=0,ee=k.length;G<ee;G++){let X=k[G],Y=B[X.materialIndex];if(Y&&Y.visible){let Q=w(M,Y,R,C);M.onBeforeShadow(s,M,x,_,L,Q,X),s.renderBufferDirect(_,null,L,Q,M,X),M.onAfterShadow(s,M,x,_,L,Q,X)}}}else if(B.visible){let k=w(M,B,R,C);M.onBeforeShadow(s,M,x,_,L,k,null),s.renderBufferDirect(_,null,L,k,M,null),M.onAfterShadow(s,M,x,_,L,k,null)}}let O=M.children;for(let L=0,B=O.length;L<B;L++)y(O[L],x,_,R,T,C)}function S(M){M.target.removeEventListener("dispose",S);for(let _ in c){let R=c[_],T=M.target.uuid;T in R&&(R[T].dispose(),delete R[T])}}}function fb(s,e){function t(){let N=!1,J=new st,q=null,ce=new st(0,0,0,0);return{setMask:function(re){q!==re&&!N&&(s.colorMask(re,re,re,re),q=re)},setLocked:function(re){N=re},setClear:function(re,oe,Ee,Ve,se){se===!0&&(re*=Ve,oe*=Ve,Ee*=Ve),J.set(re,oe,Ee,Ve),ce.equals(J)===!1&&(s.clearColor(re,oe,Ee,Ve),ce.copy(J))},reset:function(){N=!1,q=null,ce.set(-1,0,0,0)}}}function n(){let N=!1,J=!1,q=null,ce=null,re=null;return{setReversed:function(oe){if(J!==oe){let Ee=e.get("EXT_clip_control");oe?Ee.clipControlEXT(Ee.LOWER_LEFT_EXT,Ee.ZERO_TO_ONE_EXT):Ee.clipControlEXT(Ee.LOWER_LEFT_EXT,Ee.NEGATIVE_ONE_TO_ONE_EXT),J=oe;let Ve=re;re=null,this.setClear(Ve)}},getReversed:function(){return J},setTest:function(oe){oe?xe(s.DEPTH_TEST):Oe(s.DEPTH_TEST)},setMask:function(oe){q!==oe&&!N&&(s.depthMask(oe),q=oe)},setFunc:function(oe){if(J&&(oe=Up[oe]),ce!==oe){switch(oe){case gl:s.depthFunc(s.NEVER);break;case xl:s.depthFunc(s.ALWAYS);break;case vl:s.depthFunc(s.LESS);break;case br:s.depthFunc(s.LEQUAL);break;case yl:s.depthFunc(s.EQUAL);break;case _l:s.depthFunc(s.GEQUAL);break;case bl:s.depthFunc(s.GREATER);break;case Ml:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}ce=oe}},setLocked:function(oe){N=oe},setClear:function(oe){re!==oe&&(re=oe,J&&(oe=1-oe),s.clearDepth(oe))},reset:function(){N=!1,q=null,ce=null,re=null,J=!1}}}function i(){let N=!1,J=null,q=null,ce=null,re=null,oe=null,Ee=null,Ve=null,se=null;return{setTest:function(Re){N||(Re?xe(s.STENCIL_TEST):Oe(s.STENCIL_TEST))},setMask:function(Re){J!==Re&&!N&&(s.stencilMask(Re),J=Re)},setFunc:function(Re,Be,pe){(q!==Re||ce!==Be||re!==pe)&&(s.stencilFunc(Re,Be,pe),q=Re,ce=Be,re=pe)},setOp:function(Re,Be,pe){(oe!==Re||Ee!==Be||Ve!==pe)&&(s.stencilOp(Re,Be,pe),oe=Re,Ee=Be,Ve=pe)},setLocked:function(Re){N=Re},setClear:function(Re){se!==Re&&(s.clearStencil(Re),se=Re)},reset:function(){N=!1,J=null,q=null,ce=null,re=null,oe=null,Ee=null,Ve=null,se=null}}}let r=new t,a=new n,o=new i,l={},c=new WeakMap,h={},u={},d={},f=new WeakMap,p=[],v=null,g=!1,m=null,b=null,w=null,y=null,S=null,M=null,x=null,_=new ne(0,0,0),R=0,T=!1,C=null,D=null,O=null,L=null,B=null,k=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),G=!1,ee=0,X=s.getParameter(s.VERSION);X.indexOf("WebGL")!==-1?(ee=parseFloat(/^WebGL (\d)/.exec(X)[1]),G=ee>=1):X.indexOf("OpenGL ES")!==-1&&(ee=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),G=ee>=2);let Y=null,Q={},ye=s.getParameter(s.SCISSOR_BOX),Ae=s.getParameter(s.VIEWPORT),K=new st().fromArray(ye),ge=new st().fromArray(Ae);function be(N,J,q,ce){let re=new Uint8Array(4),oe=s.createTexture();s.bindTexture(N,oe),s.texParameteri(N,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(N,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Ee=0;Ee<q;Ee++)N===s.TEXTURE_3D||N===s.TEXTURE_2D_ARRAY?s.texImage3D(J,0,s.RGBA,1,1,ce,0,s.RGBA,s.UNSIGNED_BYTE,re):s.texImage2D(J+Ee,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,re);return oe}let Ce={};Ce[s.TEXTURE_2D]=be(s.TEXTURE_2D,s.TEXTURE_2D,1),Ce[s.TEXTURE_CUBE_MAP]=be(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ce[s.TEXTURE_2D_ARRAY]=be(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Ce[s.TEXTURE_3D]=be(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),xe(s.DEPTH_TEST),a.setFunc(br),dn(!1),yt(iu),xe(s.CULL_FACE),Wt(Zn);function xe(N){h[N]!==!0&&(s.enable(N),h[N]=!0)}function Oe(N){h[N]!==!1&&(s.disable(N),h[N]=!1)}function Et(N,J){return d[N]!==J?(s.bindFramebuffer(N,J),d[N]=J,N===s.DRAW_FRAMEBUFFER&&(d[s.FRAMEBUFFER]=J),N===s.FRAMEBUFFER&&(d[s.DRAW_FRAMEBUFFER]=J),!0):!1}function Le(N,J){let q=p,ce=!1;if(N){q=f.get(J),q===void 0&&(q=[],f.set(J,q));let re=N.textures;if(q.length!==re.length||q[0]!==s.COLOR_ATTACHMENT0){for(let oe=0,Ee=re.length;oe<Ee;oe++)q[oe]=s.COLOR_ATTACHMENT0+oe;q.length=re.length,ce=!0}}else q[0]!==s.BACK&&(q[0]=s.BACK,ce=!0);ce&&s.drawBuffers(q)}function nt(N){return v!==N?(s.useProgram(N),v=N,!0):!1}let at={[Hs]:s.FUNC_ADD,[ip]:s.FUNC_SUBTRACT,[sp]:s.FUNC_REVERSE_SUBTRACT};at[rp]=s.MIN,at[ap]=s.MAX;let Ye={[op]:s.ZERO,[lp]:s.ONE,[cp]:s.SRC_COLOR,[au]:s.SRC_ALPHA,[mp]:s.SRC_ALPHA_SATURATE,[fp]:s.DST_COLOR,[up]:s.DST_ALPHA,[hp]:s.ONE_MINUS_SRC_COLOR,[ou]:s.ONE_MINUS_SRC_ALPHA,[pp]:s.ONE_MINUS_DST_COLOR,[dp]:s.ONE_MINUS_DST_ALPHA,[gp]:s.CONSTANT_COLOR,[xp]:s.ONE_MINUS_CONSTANT_COLOR,[vp]:s.CONSTANT_ALPHA,[yp]:s.ONE_MINUS_CONSTANT_ALPHA};function Wt(N,J,q,ce,re,oe,Ee,Ve,se,Re){if(N===Zn){g===!0&&(Oe(s.BLEND),g=!1);return}if(g===!1&&(xe(s.BLEND),g=!0),N!==np){if(N!==m||Re!==T){if((b!==Hs||S!==Hs)&&(s.blendEquation(s.FUNC_ADD),b=Hs,S=Hs),Re)switch(N){case ls:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case cn:s.blendFunc(s.ONE,s.ONE);break;case su:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case ru:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:De("WebGLState: Invalid blending: ",N);break}else switch(N){case ls:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case cn:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case su:De("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case ru:De("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:De("WebGLState: Invalid blending: ",N);break}w=null,y=null,M=null,x=null,_.set(0,0,0),R=0,m=N,T=Re}return}re=re||J,oe=oe||q,Ee=Ee||ce,(J!==b||re!==S)&&(s.blendEquationSeparate(at[J],at[re]),b=J,S=re),(q!==w||ce!==y||oe!==M||Ee!==x)&&(s.blendFuncSeparate(Ye[q],Ye[ce],Ye[oe],Ye[Ee]),w=q,y=ce,M=oe,x=Ee),(Ve.equals(_)===!1||se!==R)&&(s.blendColor(Ve.r,Ve.g,Ve.b,se),_.copy(Ve),R=se),m=N,T=!1}function Ct(N,J){N.side===mt?Oe(s.CULL_FACE):xe(s.CULL_FACE);let q=N.side===$t;J&&(q=!q),dn(q),N.blending===ls&&N.transparent===!1?Wt(Zn):Wt(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),a.setFunc(N.depthFunc),a.setTest(N.depthTest),a.setMask(N.depthWrite),r.setMask(N.colorWrite);let ce=N.stencilWrite;o.setTest(ce),ce&&(o.setMask(N.stencilWriteMask),o.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),o.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),Bt(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?xe(s.SAMPLE_ALPHA_TO_COVERAGE):Oe(s.SAMPLE_ALPHA_TO_COVERAGE)}function dn(N){C!==N&&(N?s.frontFace(s.CW):s.frontFace(s.CCW),C=N)}function yt(N){N!==Qf?(xe(s.CULL_FACE),N!==D&&(N===iu?s.cullFace(s.BACK):N===ep?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Oe(s.CULL_FACE),D=N}function ni(N){N!==O&&(G&&s.lineWidth(N),O=N)}function Bt(N,J,q){N?(xe(s.POLYGON_OFFSET_FILL),(L!==J||B!==q)&&(L=J,B=q,a.getReversed()&&(J=-J,q=-q),s.polygonOffset(J,q))):Oe(s.POLYGON_OFFSET_FILL)}function In(N){N?xe(s.SCISSOR_TEST):Oe(s.SCISSOR_TEST)}function Pn(N){N===void 0&&(N=s.TEXTURE0+k-1),Y!==N&&(s.activeTexture(N),Y=N)}function Ln(N,J,q){q===void 0&&(Y===null?q=s.TEXTURE0+k-1:q=Y);let ce=Q[q];ce===void 0&&(ce={type:void 0,texture:void 0},Q[q]=ce),(ce.type!==N||ce.texture!==J)&&(Y!==q&&(s.activeTexture(q),Y=q),s.bindTexture(N,J||Ce[N]),ce.type=N,ce.texture=J)}function F(){let N=Q[Y];N!==void 0&&N.type!==void 0&&(s.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function Dn(){try{s.compressedTexImage2D(...arguments)}catch(N){De("WebGLState:",N)}}function gt(){try{s.compressedTexImage3D(...arguments)}catch(N){De("WebGLState:",N)}}function xt(){try{s.texSubImage2D(...arguments)}catch(N){De("WebGLState:",N)}}function fe(){try{s.texSubImage3D(...arguments)}catch(N){De("WebGLState:",N)}}function It(){try{s.compressedTexSubImage2D(...arguments)}catch(N){De("WebGLState:",N)}}function Ie(){try{s.compressedTexSubImage3D(...arguments)}catch(N){De("WebGLState:",N)}}function Ue(){try{s.texStorage2D(...arguments)}catch(N){De("WebGLState:",N)}}function P(){try{s.texStorage3D(...arguments)}catch(N){De("WebGLState:",N)}}function E(){try{s.texImage2D(...arguments)}catch(N){De("WebGLState:",N)}}function H(){try{s.texImage3D(...arguments)}catch(N){De("WebGLState:",N)}}function te(N){return u[N]!==void 0?u[N]:s.getParameter(N)}function j(N,J){u[N]!==J&&(s.pixelStorei(N,J),u[N]=J)}function ae(N){K.equals(N)===!1&&(s.scissor(N.x,N.y,N.z,N.w),K.copy(N))}function ue(N){ge.equals(N)===!1&&(s.viewport(N.x,N.y,N.z,N.w),ge.copy(N))}function $(N,J){let q=c.get(J);q===void 0&&(q=new WeakMap,c.set(J,q));let ce=q.get(N);ce===void 0&&(ce=s.getUniformBlockIndex(J,N.name),s.uniformBlockBinding(J,ce,ce),q.set(N,ce))}function Z(N,J,q){let re=c.get(J).get(N);l[re]!==q&&(s.bindBufferBase(s.UNIFORM_BUFFER,re,q),l[re]=q)}function le(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},u={},Y=null,Q={},d={},l={},f=new WeakMap,p=[],v=null,g=!1,m=null,b=null,w=null,y=null,S=null,M=null,x=null,_=new ne(0,0,0),R=0,T=!1,C=null,D=null,O=null,L=null,B=null,K.set(0,0,s.canvas.width,s.canvas.height),ge.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:xe,disable:Oe,bindFramebuffer:Et,drawBuffers:Le,useProgram:nt,setBlending:Wt,setMaterial:Ct,setFlipSided:dn,setCullFace:yt,setLineWidth:ni,setPolygonOffset:Bt,setScissorTest:In,activeTexture:Pn,bindTexture:Ln,unbindTexture:F,compressedTexImage2D:Dn,compressedTexImage3D:gt,texImage2D:E,texImage3D:H,pixelStorei:j,getParameter:te,updateUBOMapping:$,uniformBlockBinding:Z,texStorage2D:Ue,texStorage3D:P,texSubImage2D:xt,texSubImage3D:fe,compressedTexSubImage2D:It,compressedTexSubImage3D:Ie,scissor:ae,viewport:ue,reset:le}}function pb(s,e,t,n,i,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ie,h=new WeakMap,u=new Set,d,f=new WeakMap,p=new Set,v=new FinalizationRegistry(P=>p.delete(P)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(P,E){return g?new OffscreenCanvas(P,E):wr("canvas")}function b(P,E,H){let te=1,j=Ue(P);if((j.width>H||j.height>H)&&(te=H/Math.max(j.width,j.height)),te<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){let ae=Math.floor(te*j.width),ue=Math.floor(te*j.height);d===void 0&&(d=m(ae,ue));let $=E?m(ae,ue):d;return $.width=ae,$.height=ue,$.getContext("2d").drawImage(P,0,0,ae,ue),Te("WebGLRenderer: Texture has been resized from ("+j.width+"x"+j.height+") to ("+ae+"x"+ue+")."),$}else return"data"in P&&Te("WebGLRenderer: Image in DataTexture is too big ("+j.width+"x"+j.height+")."),P;return P}function w(P){return P.generateMipmaps}function y(P){s.generateMipmap(P)}function S(P){return P.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?s.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function M(P,E,H,te,j,ae=!1){if(P!==null){if(s[P]!==void 0)return s[P];Te("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let ue;te&&(ue=e.get("EXT_texture_norm16"),ue||Te("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let $=E;if(E===s.RED&&(H===s.FLOAT&&($=s.R32F),H===s.HALF_FLOAT&&($=s.R16F),H===s.UNSIGNED_BYTE&&($=s.R8),H===s.UNSIGNED_SHORT&&ue&&($=ue.R16_EXT),H===s.SHORT&&ue&&($=ue.R16_SNORM_EXT)),E===s.RED_INTEGER&&(H===s.UNSIGNED_BYTE&&($=s.R8UI),H===s.UNSIGNED_SHORT&&($=s.R16UI),H===s.UNSIGNED_INT&&($=s.R32UI),H===s.BYTE&&($=s.R8I),H===s.SHORT&&($=s.R16I),H===s.INT&&($=s.R32I)),E===s.RG&&(H===s.FLOAT&&($=s.RG32F),H===s.HALF_FLOAT&&($=s.RG16F),H===s.UNSIGNED_BYTE&&($=s.RG8),H===s.UNSIGNED_SHORT&&ue&&($=ue.RG16_EXT),H===s.SHORT&&ue&&($=ue.RG16_SNORM_EXT)),E===s.RG_INTEGER&&(H===s.UNSIGNED_BYTE&&($=s.RG8UI),H===s.UNSIGNED_SHORT&&($=s.RG16UI),H===s.UNSIGNED_INT&&($=s.RG32UI),H===s.BYTE&&($=s.RG8I),H===s.SHORT&&($=s.RG16I),H===s.INT&&($=s.RG32I)),E===s.RGB_INTEGER&&(H===s.UNSIGNED_BYTE&&($=s.RGB8UI),H===s.UNSIGNED_SHORT&&($=s.RGB16UI),H===s.UNSIGNED_INT&&($=s.RGB32UI),H===s.BYTE&&($=s.RGB8I),H===s.SHORT&&($=s.RGB16I),H===s.INT&&($=s.RGB32I)),E===s.RGBA_INTEGER&&(H===s.UNSIGNED_BYTE&&($=s.RGBA8UI),H===s.UNSIGNED_SHORT&&($=s.RGBA16UI),H===s.UNSIGNED_INT&&($=s.RGBA32UI),H===s.BYTE&&($=s.RGBA8I),H===s.SHORT&&($=s.RGBA16I),H===s.INT&&($=s.RGBA32I)),E===s.RGB&&(H===s.UNSIGNED_SHORT&&ue&&($=ue.RGB16_EXT),H===s.SHORT&&ue&&($=ue.RGB16_SNORM_EXT),H===s.UNSIGNED_INT_5_9_9_9_REV&&($=s.RGB9_E5),H===s.UNSIGNED_INT_10F_11F_11F_REV&&($=s.R11F_G11F_B10F)),E===s.RGBA){let Z=ae?Aa:ke.getTransfer(j);H===s.FLOAT&&($=s.RGBA32F),H===s.HALF_FLOAT&&($=s.RGBA16F),H===s.UNSIGNED_BYTE&&($=Z===Qe?s.SRGB8_ALPHA8:s.RGBA8),H===s.UNSIGNED_SHORT&&ue&&($=ue.RGBA16_EXT),H===s.SHORT&&ue&&($=ue.RGBA16_SNORM_EXT),H===s.UNSIGNED_SHORT_4_4_4_4&&($=s.RGBA4),H===s.UNSIGNED_SHORT_5_5_5_1&&($=s.RGB5_A1)}return($===s.R16F||$===s.R32F||$===s.RG16F||$===s.RG32F||$===s.RGBA16F||$===s.RGBA32F)&&e.get("EXT_color_buffer_float"),$}function x(P,E){let H;return P?E===null||E===Jn||E===Xs?H=s.DEPTH24_STENCIL8:E===tn?H=s.DEPTH32F_STENCIL8:E===Wr&&(H=s.DEPTH24_STENCIL8,Te("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===Jn||E===Xs?H=s.DEPTH_COMPONENT24:E===tn?H=s.DEPTH_COMPONENT32F:E===Wr&&(H=s.DEPTH_COMPONENT16),H}function _(P,E){return w(P)===!0||P.isFramebufferTexture&&P.minFilter!==vt&&P.minFilter!==pt?Math.log2(Math.max(E.width,E.height))+1:P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?E.mipmaps.length:1}function R(P){let E=new WeakRef(P);n.get(P).__ref=E,p.add(E),v.register(P,E,E)}function T(P){let E=n.get(P).__ref;E!==void 0&&(p.delete(E),v.unregister(E))}function C(P){O(P.target)}function D(P){L(P.target)}function O(P){P.removeEventListener("dispose",C),T(P),k(P),P.isVideoTexture&&h.delete(P),P.isHTMLTexture&&u.delete(P)}function L(P){P.removeEventListener("dispose",D),T(P),ee(P)}function B(){for(let P of p){let E=P.deref();E!==void 0&&(E.isRenderTarget===!0?L(E):O(E))}p.clear(),u.clear()}function k(P){let E=n.get(P);if(E.__webglInit===void 0)return;let H=P.source,te=f.get(H);if(te){let j=te[E.__cacheKey];j.usedTimes--,j.usedTimes===0&&G(P),Object.keys(te).length===0&&f.delete(H)}n.remove(P)}function G(P){let E=n.get(P);s.deleteTexture(E.__webglTexture);let H=P.source,te=f.get(H);delete te[E.__cacheKey],a.memory.textures--}function ee(P){let E=n.get(P);E.__depthDisposeCallback&&E.__depthDisposeCallback();let H=P.depthTexture;if(H&&H.renderTarget===P&&O(H),P.isWebGLCubeRenderTarget)for(let j=0;j<6;j++){if(Array.isArray(E.__webglFramebuffer[j]))for(let ae=0;ae<E.__webglFramebuffer[j].length;ae++)s.deleteFramebuffer(E.__webglFramebuffer[j][ae]);else s.deleteFramebuffer(E.__webglFramebuffer[j]);E.__webglDepthbuffer&&s.deleteRenderbuffer(E.__webglDepthbuffer[j])}else{if(Array.isArray(E.__webglFramebuffer))for(let j=0;j<E.__webglFramebuffer.length;j++)s.deleteFramebuffer(E.__webglFramebuffer[j]);else s.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&s.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&s.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let j=0;j<E.__webglColorRenderbuffer.length;j++)E.__webglColorRenderbuffer[j]&&s.deleteRenderbuffer(E.__webglColorRenderbuffer[j]);E.__webglDepthRenderbuffer&&s.deleteRenderbuffer(E.__webglDepthRenderbuffer)}let te=P.textures;for(let j=0,ae=te.length;j<ae;j++){let ue=n.get(te[j]);ue.__webglTexture&&(s.deleteTexture(ue.__webglTexture),a.memory.textures--),n.remove(te[j])}n.remove(P)}let X=0;function Y(){X=0}function Q(){return X}function ye(P){X=P}function Ae(){let P=X;return P>=i.maxTextures&&Te("WebGLTextures: Trying to use "+(P+1)+" texture units while this GPU supports only "+i.maxTextures),X+=1,P}function K(P){let E=[];return E.push(P.wrapS),E.push(P.wrapT),E.push(P.wrapR||0),E.push(P.magFilter),E.push(P.minFilter),E.push(P.anisotropy),E.push(P.internalFormat),E.push(P.format),E.push(P.type),E.push(P.generateMipmaps),E.push(P.mipmapsAutoUpdate),E.push(P.premultiplyAlpha),E.push(P.flipY),E.push(P.unpackAlignment),E.push(P.colorSpace),E.join()}function ge(P,E){let H=n.get(P);if(P.isVideoTexture&&It(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&H.__version!==P.version){let te=P.image;if(te===null)Te("WebGLRenderer: Texture marked for update but no image data found.");else if(te.complete===!1)Te("WebGLRenderer: Texture marked for update but image is incomplete");else{Ct(H,P,E);return}}else P.isExternalTexture&&(H.__webglTexture=P.sourceTexture?P.sourceTexture:null);t.bindTexture(s.TEXTURE_2D,H.__webglTexture,s.TEXTURE0+E)}function be(P,E){let H=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&H.__version!==P.version){Ct(H,P,E);return}else P.isExternalTexture&&(H.__webglTexture=P.sourceTexture?P.sourceTexture:null);t.bindTexture(s.TEXTURE_2D_ARRAY,H.__webglTexture,s.TEXTURE0+E)}function Ce(P,E){let H=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&H.__version!==P.version){Ct(H,P,E);return}t.bindTexture(s.TEXTURE_3D,H.__webglTexture,s.TEXTURE0+E)}function xe(P,E){let H=n.get(P);if(P.version>0&&H.__version!==P.version){dn(H,P,E);return}t.bindTexture(s.TEXTURE_CUBE_MAP,H.__webglTexture,s.TEXTURE0+E)}let Oe={[ri]:s.REPEAT,[fn]:s.CLAMP_TO_EDGE,[Mr]:s.MIRRORED_REPEAT},Et={[vt]:s.NEAREST,[Gl]:s.NEAREST_MIPMAP_NEAREST,[Ws]:s.NEAREST_MIPMAP_LINEAR,[pt]:s.LINEAR,[Gr]:s.LINEAR_MIPMAP_NEAREST,[En]:s.LINEAR_MIPMAP_LINEAR},Le={[Ap]:s.NEVER,[_u]:s.ALWAYS,[Rp]:s.LESS,[vu]:s.LEQUAL,[Cp]:s.EQUAL,[yu]:s.GEQUAL,[Ip]:s.GREATER,[Pp]:s.NOTEQUAL};function nt(P,E){if(E.type===tn&&e.has("OES_texture_float_linear")===!1&&(E.magFilter===pt||E.magFilter===Gr||E.magFilter===Ws||E.magFilter===En||E.minFilter===pt||E.minFilter===Gr||E.minFilter===Ws||E.minFilter===En)&&Te("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(P,s.TEXTURE_WRAP_S,Oe[E.wrapS]),s.texParameteri(P,s.TEXTURE_WRAP_T,Oe[E.wrapT]),(P===s.TEXTURE_3D||P===s.TEXTURE_2D_ARRAY)&&s.texParameteri(P,s.TEXTURE_WRAP_R,Oe[E.wrapR]),s.texParameteri(P,s.TEXTURE_MAG_FILTER,Et[E.magFilter]),s.texParameteri(P,s.TEXTURE_MIN_FILTER,Et[E.minFilter]),E.compareFunction&&(s.texParameteri(P,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(P,s.TEXTURE_COMPARE_FUNC,Le[E.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===vt||E.minFilter!==Ws&&E.minFilter!==En||E.type===tn&&e.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||n.get(E).__currentAnisotropy){let H=e.get("EXT_texture_filter_anisotropic");s.texParameterf(P,H.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,i.getMaxAnisotropy())),n.get(E).__currentAnisotropy=E.anisotropy}}}function at(P,E){let H=!1;P.__webglInit===void 0&&(P.__webglInit=!0,E.addEventListener("dispose",C),R(E));let te=E.source,j=f.get(te);j===void 0&&(j={},f.set(te,j));let ae=K(E);if(ae!==P.__cacheKey){j[ae]===void 0&&(j[ae]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,H=!0),j[ae].usedTimes++;let ue=j[P.__cacheKey];ue!==void 0&&(j[P.__cacheKey].usedTimes--,ue.usedTimes===0&&G(E)),P.__cacheKey=ae,P.__webglTexture=j[ae].texture}return H}function Ye(P,E,H){return Math.floor(Math.floor(P/H)/E)}function Wt(P,E,H,te){let ae=P.updateRanges;if(ae.length===0)t.texSubImage2D(s.TEXTURE_2D,0,0,0,E.width,E.height,H,te,E.data);else{ae.sort((N,J)=>N.start-J.start);let ue=0;for(let N=1;N<ae.length;N++){let J=ae[ue],q=ae[N],ce=J.start+J.count,re=Ye(q.start,E.width,4),oe=Ye(J.start,E.width,4);q.start<=ce+1&&re===oe&&Ye(q.start+q.count-1,E.width,4)===re?J.count=Math.max(J.count,q.start+q.count-J.start):(++ue,ae[ue]=q)}ae.length=ue+1;let $=t.getParameter(s.UNPACK_ROW_LENGTH),Z=t.getParameter(s.UNPACK_SKIP_PIXELS),le=t.getParameter(s.UNPACK_SKIP_ROWS);t.pixelStorei(s.UNPACK_ROW_LENGTH,E.width);for(let N=0,J=ae.length;N<J;N++){let q=ae[N],ce=Math.floor(q.start/4),re=Math.ceil(q.count/4),oe=ce%E.width,Ee=Math.floor(ce/E.width),Ve=re,se=1;t.pixelStorei(s.UNPACK_SKIP_PIXELS,oe),t.pixelStorei(s.UNPACK_SKIP_ROWS,Ee),t.texSubImage2D(s.TEXTURE_2D,0,oe,Ee,Ve,se,H,te,E.data)}P.clearUpdateRanges(),t.pixelStorei(s.UNPACK_ROW_LENGTH,$),t.pixelStorei(s.UNPACK_SKIP_PIXELS,Z),t.pixelStorei(s.UNPACK_SKIP_ROWS,le)}}function Ct(P,E,H){let te=s.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(te=s.TEXTURE_2D_ARRAY),E.isData3DTexture&&(te=s.TEXTURE_3D);let j=at(P,E),ae=E.source;t.bindTexture(te,P.__webglTexture,s.TEXTURE0+H);let ue=n.get(ae);if(ae.version!==ue.__version||j===!0){if(t.activeTexture(s.TEXTURE0+H),(typeof ImageBitmap<"u"&&E.image instanceof ImageBitmap)===!1){let se=ke.getPrimaries(ke.workingColorSpace),Re=E.colorSpace===zi?null:ke.getPrimaries(E.colorSpace),Be=E.colorSpace===zi||se===Re?s.NONE:s.BROWSER_DEFAULT_WEBGL;t.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,E.flipY),t.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),t.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Be)}t.pixelStorei(s.UNPACK_ALIGNMENT,E.unpackAlignment);let Z=b(E.image,!1,i.maxTextureSize);Z=Ie(E,Z);let le=r.convert(E.format,E.colorSpace),N=r.convert(E.type),J=M(E.internalFormat,le,N,E.normalized,E.colorSpace,E.isVideoTexture);nt(te,E);let q,ce=E.mipmaps,re=E.isVideoTexture!==!0,oe=ue.__version===void 0||j===!0,Ee=ae.dataReady,Ve=_(E,Z);if(E.isDepthTexture)J=x(E.format===ki,E.type),oe&&(re?t.texStorage2D(s.TEXTURE_2D,1,J,Z.width,Z.height):t.texImage2D(s.TEXTURE_2D,0,J,Z.width,Z.height,0,le,N,null));else if(E.isDataTexture)if(ce.length>0){re&&oe&&t.texStorage2D(s.TEXTURE_2D,Ve,J,ce[0].width,ce[0].height);for(let se=0,Re=ce.length;se<Re;se++)q=ce[se],re?Ee&&t.texSubImage2D(s.TEXTURE_2D,se,0,0,q.width,q.height,le,N,q.data):t.texImage2D(s.TEXTURE_2D,se,J,q.width,q.height,0,le,N,q.data);E.generateMipmaps=!1}else re?(oe&&t.texStorage2D(s.TEXTURE_2D,Ve,J,Z.width,Z.height),Ee&&Wt(E,Z,le,N)):t.texImage2D(s.TEXTURE_2D,0,J,Z.width,Z.height,0,le,N,Z.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){re&&oe&&t.texStorage3D(s.TEXTURE_2D_ARRAY,Ve,J,ce[0].width,ce[0].height,Z.depth);for(let se=0,Re=ce.length;se<Re;se++)if(q=ce[se],E.format!==zn)if(le!==null)if(re){if(Ee)if(E.layerUpdates.size>0){let Be=Pu(q.width,q.height,E.format,E.type);for(let pe of E.layerUpdates){let it=q.data.subarray(pe*Be/q.data.BYTES_PER_ELEMENT,(pe+1)*Be/q.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,se,0,0,pe,q.width,q.height,1,le,it)}}else t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,se,0,0,0,q.width,q.height,Z.depth,le,q.data)}else t.compressedTexImage3D(s.TEXTURE_2D_ARRAY,se,J,q.width,q.height,Z.depth,0,q.data,0,0);else Te("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else re?Ee&&t.texSubImage3D(s.TEXTURE_2D_ARRAY,se,0,0,0,q.width,q.height,Z.depth,le,N,q.data):t.texImage3D(s.TEXTURE_2D_ARRAY,se,J,q.width,q.height,Z.depth,0,le,N,q.data);E.layerUpdates.size>0&&E.clearLayerUpdates()}else{re&&oe&&t.texStorage2D(s.TEXTURE_2D,Ve,J,ce[0].width,ce[0].height);for(let se=0,Re=ce.length;se<Re;se++)q=ce[se],E.format!==zn?le!==null?re?Ee&&t.compressedTexSubImage2D(s.TEXTURE_2D,se,0,0,q.width,q.height,le,q.data):t.compressedTexImage2D(s.TEXTURE_2D,se,J,q.width,q.height,0,q.data):Te("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):re?Ee&&t.texSubImage2D(s.TEXTURE_2D,se,0,0,q.width,q.height,le,N,q.data):t.texImage2D(s.TEXTURE_2D,se,J,q.width,q.height,0,le,N,q.data)}else if(E.isDataArrayTexture)if(re){if(oe&&t.texStorage3D(s.TEXTURE_2D_ARRAY,Ve,J,Z.width,Z.height,Z.depth),Ee)if(E.layerUpdates.size>0){let se=Pu(Z.width,Z.height,E.format,E.type);for(let Re of E.layerUpdates){let Be=Z.data.subarray(Re*se/Z.data.BYTES_PER_ELEMENT,(Re+1)*se/Z.data.BYTES_PER_ELEMENT);t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,Re,Z.width,Z.height,1,le,N,Be)}E.clearLayerUpdates()}else t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,Z.width,Z.height,Z.depth,le,N,Z.data)}else t.texImage3D(s.TEXTURE_2D_ARRAY,0,J,Z.width,Z.height,Z.depth,0,le,N,Z.data);else if(E.isData3DTexture)re?(oe&&t.texStorage3D(s.TEXTURE_3D,Ve,J,Z.width,Z.height,Z.depth),Ee&&t.texSubImage3D(s.TEXTURE_3D,0,0,0,0,Z.width,Z.height,Z.depth,le,N,Z.data)):t.texImage3D(s.TEXTURE_3D,0,J,Z.width,Z.height,Z.depth,0,le,N,Z.data);else if(E.isFramebufferTexture){if(oe)if(re)t.texStorage2D(s.TEXTURE_2D,Ve,J,Z.width,Z.height);else{let se=Z.width,Re=Z.height;for(let Be=0;Be<Ve;Be++)t.texImage2D(s.TEXTURE_2D,Be,J,se,Re,0,le,N,null),se>>=1,Re>>=1}}else if(E.isHTMLTexture){if("texElementImage2D"in s){let se=s.canvas;if(se.hasAttribute("layoutsubtree")||se.setAttribute("layoutsubtree","true"),Z.parentNode!==se){se.appendChild(Z),u.add(E),se.onpaint=Re=>{let Be=Re.changedElements;for(let pe of u)Be.includes(pe.image)&&(pe.needsUpdate=!0)},se.requestPaint();return}if(s.texElementImage2D.length===3)s.texElementImage2D(s.TEXTURE_2D,s.RGBA8,Z);else{let Be=s.RGBA,pe=s.RGBA,it=s.UNSIGNED_BYTE;s.texElementImage2D(s.TEXTURE_2D,0,Be,pe,it,Z)}s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(ce.length>0){if(re&&oe){let se=Ue(ce[0]);t.texStorage2D(s.TEXTURE_2D,Ve,J,se.width,se.height)}for(let se=0,Re=ce.length;se<Re;se++)q=ce[se],re?Ee&&t.texSubImage2D(s.TEXTURE_2D,se,0,0,le,N,q):t.texImage2D(s.TEXTURE_2D,se,J,le,N,q);E.generateMipmaps=!1}else if(re){if(oe){let se=Ue(Z);t.texStorage2D(s.TEXTURE_2D,Ve,J,se.width,se.height)}Ee&&t.texSubImage2D(s.TEXTURE_2D,0,0,0,le,N,Z)}else t.texImage2D(s.TEXTURE_2D,0,J,le,N,Z);w(E)&&E.mipmapsAutoUpdate===!0&&y(te),ue.__version=ae.version,E.onUpdate&&E.onUpdate(E)}P.__version=E.version}function dn(P,E,H){if(E.image.length!==6)return;let te=at(P,E),j=E.source;t.bindTexture(s.TEXTURE_CUBE_MAP,P.__webglTexture,s.TEXTURE0+H);let ae=n.get(j);if(j.version!==ae.__version||te===!0){t.activeTexture(s.TEXTURE0+H);let ue=ke.getPrimaries(ke.workingColorSpace),$=E.colorSpace===zi?null:ke.getPrimaries(E.colorSpace),Z=E.colorSpace===zi||ue===$?s.NONE:s.BROWSER_DEFAULT_WEBGL;t.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,E.flipY),t.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),t.pixelStorei(s.UNPACK_ALIGNMENT,E.unpackAlignment),t.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Z);let le=E.isCompressedTexture||E.image[0].isCompressedTexture,N=E.image[0]&&E.image[0].isDataTexture,J=[];for(let pe=0;pe<6;pe++)!le&&!N?J[pe]=b(E.image[pe],!0,i.maxCubemapSize):J[pe]=N?E.image[pe].image:E.image[pe],J[pe]=Ie(E,J[pe]);let q=J[0],ce=r.convert(E.format,E.colorSpace),re=r.convert(E.type),oe=M(E.internalFormat,ce,re,E.normalized,E.colorSpace),Ee=E.isVideoTexture!==!0,Ve=ae.__version===void 0||te===!0,se=j.dataReady,Re=_(E,q);nt(s.TEXTURE_CUBE_MAP,E);let Be;if(E.isDepthTexture){if(oe=x(E.format===ki,E.type),Ve)if(Ee)t.texStorage2D(s.TEXTURE_CUBE_MAP,1,oe,q.width,q.height);else for(let pe=0;pe<6;pe++)t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,oe,q.width,q.height,0,ce,re,null)}else if(le){Ee&&Ve&&t.texStorage2D(s.TEXTURE_CUBE_MAP,Re,oe,q.width,q.height);for(let pe=0;pe<6;pe++){Be=J[pe].mipmaps;for(let it=0;it<Be.length;it++){let kt=Be[it];E.format!==zn?ce!==null?Ee?se&&t.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,it,0,0,kt.width,kt.height,ce,kt.data):t.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,it,oe,kt.width,kt.height,0,kt.data):Te("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ee?se&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,it,0,0,kt.width,kt.height,ce,re,kt.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,it,oe,kt.width,kt.height,0,ce,re,kt.data)}}}else{if(Be=E.mipmaps,Ee&&Ve){Be.length>0&&Re++;let pe=Ue(J[0]);t.texStorage2D(s.TEXTURE_CUBE_MAP,Re,oe,pe.width,pe.height)}for(let pe=0;pe<6;pe++)if(N){Ee?se&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,J[pe].width,J[pe].height,ce,re,J[pe].data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,oe,J[pe].width,J[pe].height,0,ce,re,J[pe].data);for(let it=0;it<Be.length;it++){let Yi=Be[it].image[pe].image;Ee?se&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,it+1,0,0,Yi.width,Yi.height,ce,re,Yi.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,it+1,oe,Yi.width,Yi.height,0,ce,re,Yi.data)}}else{Ee?se&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,ce,re,J[pe]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,oe,ce,re,J[pe]);for(let it=0;it<Be.length;it++){let kt=Be[it];Ee?se&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,it+1,0,0,ce,re,kt.image[pe]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pe,it+1,oe,ce,re,kt.image[pe])}}}w(E)&&E.mipmapsAutoUpdate===!0&&y(s.TEXTURE_CUBE_MAP),ae.__version=j.version,E.onUpdate&&E.onUpdate(E)}P.__version=E.version}function yt(P,E,H,te,j,ae){let ue=r.convert(H.format,H.colorSpace),$=r.convert(H.type),Z=M(H.internalFormat,ue,$,H.normalized,H.colorSpace),le=n.get(E),N=n.get(H);if(N.__renderTarget=E,!le.__hasExternalTextures){let J=Math.max(1,E.width>>ae),q=Math.max(1,E.height>>ae);j===s.TEXTURE_3D||j===s.TEXTURE_2D_ARRAY?t.texImage3D(j,ae,Z,J,q,E.depth,0,ue,$,null):t.texImage2D(j,ae,Z,J,q,0,ue,$,null)}t.bindFramebuffer(s.FRAMEBUFFER,P),fe(E)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,te,j,N.__webglTexture,0,xt(E)):(j===s.TEXTURE_2D||j>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&j<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,te,j,N.__webglTexture,ae),t.bindFramebuffer(s.FRAMEBUFFER,null)}function ni(P,E,H){if(s.bindRenderbuffer(s.RENDERBUFFER,P),E.depthBuffer){let te=E.depthTexture,j=te&&te.isDepthTexture?te.type:null,ae=x(E.stencilBuffer,j),ue=E.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;fe(E)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,xt(E),ae,E.width,E.height):H?s.renderbufferStorageMultisample(s.RENDERBUFFER,xt(E),ae,E.width,E.height):s.renderbufferStorage(s.RENDERBUFFER,ae,E.width,E.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,ue,s.RENDERBUFFER,P)}else{let te=E.textures;for(let j=0;j<te.length;j++){let ae=te[j],ue=r.convert(ae.format,ae.colorSpace),$=r.convert(ae.type),Z=M(ae.internalFormat,ue,$,ae.normalized,ae.colorSpace);fe(E)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,xt(E),Z,E.width,E.height):H?s.renderbufferStorageMultisample(s.RENDERBUFFER,xt(E),Z,E.width,E.height):s.renderbufferStorage(s.RENDERBUFFER,Z,E.width,E.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Bt(P,E,H){let te=E.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(s.FRAMEBUFFER,P),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let j=n.get(E.depthTexture);j.__renderTarget=E;let ae=te?E.depthTexture.image[0]:E.depthTexture.image;(!j.__webglTexture||ae.width!==E.width||ae.height!==E.height)&&(ae.width=E.width,ae.height=E.height,E.depthTexture.needsUpdate=!0),te?xe(E.depthTexture,0):ge(E.depthTexture,0);let ue=j.__webglTexture,$=xt(E),Z=te?s.TEXTURE_CUBE_MAP_POSITIVE_X+H:s.TEXTURE_2D,le=E.depthTexture.format===ki?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(E.depthTexture.format===Ii)fe(E)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,le,Z,ue,0,$):s.framebufferTexture2D(s.FRAMEBUFFER,le,Z,ue,0);else if(E.depthTexture.format===ki)fe(E)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,le,Z,ue,0,$):s.framebufferTexture2D(s.FRAMEBUFFER,le,Z,ue,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function In(P){let E=n.get(P),H=P.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==P.depthTexture){let te=P.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),te){let j=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,te.removeEventListener("dispose",j)};te.addEventListener("dispose",j),E.__depthDisposeCallback=j}E.__boundDepthTexture=te}if(P.depthTexture&&!E.__autoAllocateDepthBuffer)if(H)for(let te=0;te<6;te++)Bt(E.__webglFramebuffer[te],P,te);else P.texture.mipmaps.length>0?Bt(E.__webglFramebuffer[0],P,0):Bt(E.__webglFramebuffer,P,0);else if(H){E.__webglDepthbuffer=[];for(let te=0;te<6;te++)if(t.bindFramebuffer(s.FRAMEBUFFER,E.__webglFramebuffer[te]),E.__webglDepthbuffer[te]===void 0)E.__webglDepthbuffer[te]=s.createRenderbuffer(),ni(E.__webglDepthbuffer[te],P,!1);else{let j=P.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ae=E.__webglDepthbuffer[te];s.bindRenderbuffer(s.RENDERBUFFER,ae),s.framebufferRenderbuffer(s.FRAMEBUFFER,j,s.RENDERBUFFER,ae)}}else if(P.texture.mipmaps.length>0?t.bindFramebuffer(s.FRAMEBUFFER,E.__webglFramebuffer[0]):t.bindFramebuffer(s.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=s.createRenderbuffer(),ni(E.__webglDepthbuffer,P,!1);else{let j=P.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ae=E.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,ae),s.framebufferRenderbuffer(s.FRAMEBUFFER,j,s.RENDERBUFFER,ae)}t.bindFramebuffer(s.FRAMEBUFFER,null)}function Pn(P,E,H){let te=n.get(P);E!==void 0&&yt(te.__webglFramebuffer,P,P.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),H!==void 0&&In(P)}function Ln(P){let E=P.texture,H=n.get(P),te=n.get(E);P.addEventListener("dispose",D),R(P);let j=P.textures,ae=P.isWebGLCubeRenderTarget===!0,ue=j.length>1;if(ue||(te.__webglTexture===void 0&&(te.__webglTexture=s.createTexture()),te.__version=E.version,a.memory.textures++),ae){H.__webglFramebuffer=[];for(let $=0;$<6;$++)if(E.mipmaps.length>0){H.__webglFramebuffer[$]=[];for(let Z=0;Z<E.mipmaps.length;Z++)H.__webglFramebuffer[$][Z]=s.createFramebuffer()}else H.__webglFramebuffer[$]=s.createFramebuffer()}else{if(E.mipmaps.length>0){H.__webglFramebuffer=[];for(let $=0;$<E.mipmaps.length;$++)H.__webglFramebuffer[$]=s.createFramebuffer()}else H.__webglFramebuffer=s.createFramebuffer();if(ue)for(let $=0,Z=j.length;$<Z;$++){let le=n.get(j[$]);le.__webglTexture===void 0&&(le.__webglTexture=s.createTexture(),a.memory.textures++)}if(P.samples>0&&fe(P)===!1){H.__webglMultisampledFramebuffer=s.createFramebuffer(),H.__webglColorRenderbuffer=[],t.bindFramebuffer(s.FRAMEBUFFER,H.__webglMultisampledFramebuffer);for(let $=0;$<j.length;$++){let Z=j[$];H.__webglColorRenderbuffer[$]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,H.__webglColorRenderbuffer[$]);let le=r.convert(Z.format,Z.colorSpace),N=r.convert(Z.type),J=M(Z.internalFormat,le,N,Z.normalized,Z.colorSpace,P.isXRRenderTarget===!0),q=xt(P);s.renderbufferStorageMultisample(s.RENDERBUFFER,q,J,P.width,P.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+$,s.RENDERBUFFER,H.__webglColorRenderbuffer[$])}s.bindRenderbuffer(s.RENDERBUFFER,null),P.depthBuffer&&(H.__webglDepthRenderbuffer=s.createRenderbuffer(),ni(H.__webglDepthRenderbuffer,P,!0)),t.bindFramebuffer(s.FRAMEBUFFER,null)}}if(ae){t.bindTexture(s.TEXTURE_CUBE_MAP,te.__webglTexture),nt(s.TEXTURE_CUBE_MAP,E);for(let $=0;$<6;$++)if(E.mipmaps.length>0)for(let Z=0;Z<E.mipmaps.length;Z++)yt(H.__webglFramebuffer[$][Z],P,E,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+$,Z);else yt(H.__webglFramebuffer[$],P,E,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+$,0);w(E)?y(s.TEXTURE_CUBE_MAP):E.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),t.unbindTexture()}else if(ue){for(let $=0,Z=j.length;$<Z;$++){let le=j[$],N=n.get(le),J=s.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(J=P.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture(J,N.__webglTexture),nt(J,le),yt(H.__webglFramebuffer,P,le,s.COLOR_ATTACHMENT0+$,J,0),w(le)&&y(J)}t.unbindTexture()}else{let $=s.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&($=P.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture($,te.__webglTexture),nt($,E),E.mipmaps.length>0)for(let Z=0;Z<E.mipmaps.length;Z++)yt(H.__webglFramebuffer[Z],P,E,s.COLOR_ATTACHMENT0,$,Z);else yt(H.__webglFramebuffer,P,E,s.COLOR_ATTACHMENT0,$,0);w(E)?y($):E.mipmaps.length>0&&s.texParameteri($,s.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),t.unbindTexture()}P.depthBuffer&&In(P)}function F(P){let E=P.textures;for(let H=0,te=E.length;H<te;H++){let j=E[H];if(w(j)&&j.mipmapsAutoUpdate===!0){let ae=S(P),ue=n.get(j).__webglTexture;t.bindTexture(ae,ue),y(ae),t.unbindTexture()}}}let Dn=[];function gt(P){if(P.samples>0){if(fe(P)===!1){let E=P.textures,H=P.width,te=P.height,j=s.COLOR_BUFFER_BIT,ae=P.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ue=n.get(P),$=E.length>1;if($)for(let le=0;le<E.length;le++)t.bindFramebuffer(s.FRAMEBUFFER,ue.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+le,s.RENDERBUFFER,null),t.bindFramebuffer(s.FRAMEBUFFER,ue.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+le,s.TEXTURE_2D,null,0);t.bindFramebuffer(s.READ_FRAMEBUFFER,ue.__webglMultisampledFramebuffer),P.texture.mipmaps.length>0?t.bindFramebuffer(s.DRAW_FRAMEBUFFER,ue.__webglFramebuffer[0]):t.bindFramebuffer(s.DRAW_FRAMEBUFFER,ue.__webglFramebuffer);for(let le=0;le<E.length;le++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(j|=s.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(j|=s.STENCIL_BUFFER_BIT)),$){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,ue.__webglColorRenderbuffer[le]);let N=n.get(E[le]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,N,0)}s.blitFramebuffer(0,0,H,te,0,0,H,te,j,s.NEAREST),l===!0&&(Dn.length=0,Dn.push(s.COLOR_ATTACHMENT0+le),P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&Dn.push(ae),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Dn))}if(t.bindFramebuffer(s.READ_FRAMEBUFFER,null),t.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),$)for(let le=0;le<E.length;le++){t.bindFramebuffer(s.FRAMEBUFFER,ue.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+le,s.RENDERBUFFER,ue.__webglColorRenderbuffer[le]);let N=n.get(E[le]).__webglTexture;t.bindFramebuffer(s.FRAMEBUFFER,ue.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+le,s.TEXTURE_2D,N,0)}t.bindFramebuffer(s.DRAW_FRAMEBUFFER,ue.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&l){let E=P.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[E])}}}function xt(P){return Math.min(i.maxSamples,P.samples)}function fe(P){let E=n.get(P);return P.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function It(P){let E=a.render.frame;h.get(P)!==E&&(h.set(P,E),P.update())}function Ie(P,E){let H=P.colorSpace,te=P.format,j=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||H!==qt&&H!==zi&&(ke.getTransfer(H)===Qe?(te!==zn||j!==gn)&&Te("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):De("WebGLTextures: Unsupported texture color space:",H)),E}function Ue(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(c.width=P.naturalWidth||P.width,c.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(c.width=P.displayWidth,c.height=P.displayHeight):(c.width=P.width,c.height=P.height),c}this.allocateTextureUnit=Ae,this.resetTextureUnits=Y,this.getTextureUnits=Q,this.setTextureUnits=ye,this.setTexture2D=ge,this.setTexture2DArray=be,this.setTexture3D=Ce,this.setTextureCube=xe,this.rebindTextures=Pn,this.setupRenderTarget=Ln,this.updateRenderTargetMipmap=F,this.updateMultisampleRenderTarget=gt,this.setupDepthRenderbuffer=In,this.setupFrameBufferTexture=yt,this.useMultisampledRTT=fe,this.dispose=B}function mb(s,e){function t(n,i=zi){let r,a=ke.getTransfer(i);if(n===gn)return s.UNSIGNED_BYTE;if(n===Xl)return s.UNSIGNED_SHORT_4_4_4_4;if(n===ql)return s.UNSIGNED_SHORT_5_5_5_1;if(n===du)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===fu)return s.UNSIGNED_INT_10F_11F_11F_REV;if(n===hu)return s.BYTE;if(n===uu)return s.SHORT;if(n===Wr)return s.UNSIGNED_SHORT;if(n===Wl)return s.INT;if(n===Jn)return s.UNSIGNED_INT;if(n===tn)return s.FLOAT;if(n===ht)return s.HALF_FLOAT;if(n===pu)return s.ALPHA;if(n===mu)return s.RGB;if(n===zn)return s.RGBA;if(n===Ii)return s.DEPTH_COMPONENT;if(n===ki)return s.DEPTH_STENCIL;if(n===Yl)return s.RED;if(n===$l)return s.RED_INTEGER;if(n===cs)return s.RG;if(n===Kl)return s.RG_INTEGER;if(n===Zl)return s.RGBA_INTEGER;if(n===po||n===mo||n===go||n===xo)if(a===Qe)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===po)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===mo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===go)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===xo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===po)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===mo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===go)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===xo)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Jl||n===jl||n===Ql||n===ec)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Jl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===jl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Ql)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===ec)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===tc||n===nc||n===ic||n===sc||n===rc||n===vo||n===ac)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===tc||n===nc)return a===Qe?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===ic)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===sc)return r.COMPRESSED_R11_EAC;if(n===rc)return r.COMPRESSED_SIGNED_R11_EAC;if(n===vo)return r.COMPRESSED_RG11_EAC;if(n===ac)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===oc||n===lc||n===cc||n===hc||n===uc||n===dc||n===fc||n===pc||n===mc||n===gc||n===xc||n===vc||n===yc||n===_c)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===oc)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===lc)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===cc)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===hc)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===uc)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===dc)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===fc)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===pc)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===mc)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===gc)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===xc)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===vc)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===yc)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===_c)return a===Qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===bc||n===Mc||n===Sc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===bc)return a===Qe?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Mc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Sc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===wc||n===Tc||n===yo||n===Ec)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===wc)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Tc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===yo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ec)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Xs?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:t}}var gb=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,xb=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,zu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Va(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new ct({vertexShader:gb,fragmentShader:xb,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Ze(new kn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Hu=class extends ai{constructor(e,t){super();let n=this,i=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,p=null,v=typeof XRWebGLBinding<"u",g=new zu,m={},b=t.getContextAttributes(),w=null,y=null,S=[],M=[],x=new ie,_=null,R=null,T=new Pt;T.viewport=new st;let C=new Pt;C.viewport=new st;let D=[T,C],O=new Hl,L=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let ge=S[K];return ge===void 0&&(ge=new Ar,S[K]=ge),ge.getTargetRaySpace()},this.getControllerGrip=function(K){let ge=S[K];return ge===void 0&&(ge=new Ar,S[K]=ge),ge.getGripSpace()},this.getHand=function(K){let ge=S[K];return ge===void 0&&(ge=new Ar,S[K]=ge),ge.getHandSpace()};function k(K){let ge=M.indexOf(K.inputSource);if(ge===-1)return;let be=S[ge];be!==void 0&&(be.update(K.inputSource,K.frame,c||a),be.dispatchEvent({type:K.type,data:K.inputSource}))}function G(){i.removeEventListener("select",k),i.removeEventListener("selectstart",k),i.removeEventListener("selectend",k),i.removeEventListener("squeeze",k),i.removeEventListener("squeezestart",k),i.removeEventListener("squeezeend",k),i.removeEventListener("end",G),i.removeEventListener("inputsourceschange",ee);for(let K=0;K<S.length;K++){let ge=M[K];ge!==null&&(M[K]=null,S[K].disconnect(ge))}L=null,B=null,g.reset();for(let K in m)delete m[K];if(e.setRenderTarget(w),f=null,d=null,u=null,i=null,y=null,Ae.stop(),n.isPresenting=!1,e.setPixelRatio(_),e.setSize(x.width,x.height,!1),R!==null){let K=R.camera;K.fov=R.fov,K.zoom=R.zoom,K.updateProjectionMatrix(),R=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){r=K,n.isPresenting===!0&&Te("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){o=K,n.isPresenting===!0&&Te("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(K){c=K},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&v&&(u=new XRWebGLBinding(i,t)),u},this.getFrame=function(){return p},this.getSession=function(){return i},this.setSession=async function(K){if(i=K,i!==null){if(w=e.getRenderTarget(),i.addEventListener("select",k),i.addEventListener("selectstart",k),i.addEventListener("selectend",k),i.addEventListener("squeeze",k),i.addEventListener("squeezestart",k),i.addEventListener("squeezeend",k),i.addEventListener("end",G),i.addEventListener("inputsourceschange",ee),b.xrCompatible!==!0&&await t.makeXRCompatible(),_=e.getPixelRatio(),e.getSize(x),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let be=null,Ce=null,xe=null;b.depth&&(xe=b.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,be=b.stencil?ki:Ii,Ce=b.stencil?Xs:Jn);let Oe={colorFormat:t.RGBA8,depthFormat:xe,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(Oe),i.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new Mt(d.textureWidth,d.textureHeight,{format:zn,type:gn,depthTexture:new Li(d.textureWidth,d.textureHeight,Ce,void 0,void 0,void 0,void 0,void 0,void 0,be),stencilBuffer:b.stencil,colorSpace:e.outputColorSpace,samples:b.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let be={antialias:b.antialias,alpha:!0,depth:b.depth,stencil:b.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(i,t,be),i.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new Mt(f.framebufferWidth,f.framebufferHeight,{format:zn,type:gn,colorSpace:e.outputColorSpace,stencilBuffer:b.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),Ae.setContext(i),Ae.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function ee(K){for(let ge=0;ge<K.removed.length;ge++){let be=K.removed[ge],Ce=M.indexOf(be);Ce>=0&&(M[Ce]=null,S[Ce].disconnect(be))}for(let ge=0;ge<K.added.length;ge++){let be=K.added[ge],Ce=M.indexOf(be);if(Ce===-1){for(let Oe=0;Oe<S.length;Oe++)if(Oe>=M.length){M.push(be),Ce=Oe;break}else if(M[Oe]===null){M[Oe]=be,Ce=Oe;break}if(Ce===-1)break}let xe=S[Ce];xe&&xe.connect(be)}}function X(K,ge){ge===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(ge.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(i===null)return;let ge=K.near,be=K.far;g.texture!==null&&(g.depthNear>0&&(ge=g.depthNear),g.depthFar>0&&(be=g.depthFar)),O.near=C.near=T.near=ge,O.far=C.far=T.far=be,(L!==O.near||B!==O.far)&&(i.updateRenderState({depthNear:O.near,depthFar:O.far}),L=O.near,B=O.far),O.layers.mask=K.layers.mask|6,T.layers.mask=O.layers.mask&-5,C.layers.mask=O.layers.mask&-3;let Ce=K.parent,xe=O.cameras;X(O,Ce);for(let Oe=0;Oe<xe.length;Oe++)X(xe[Oe],Ce);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),R===null&&K.isPerspectiveCamera&&(R={camera:K,fov:K.fov,zoom:K.zoom}),Y(K,O,Ce)};function Y(K,ge,be){be===null?K.matrix.copy(ge.matrixWorld):(K.matrix.copy(be.matrixWorld),K.matrix.invert(),K.matrix.multiply(ge.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(ge.projectionMatrix),K.projectionMatrixInverse.copy(ge.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=As*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(K){l=K,d!==null&&(d.fixedFoveation=K),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=K)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(O)},this.getCameraTexture=function(K){return m[K]};let Q=null;function ye(K,ge){if(h=ge.getViewerPose(c||a),p=ge,h!==null){let be=h.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let Ce=!1;be.length!==O.cameras.length&&(O.cameras.length=0,Ce=!0);for(let Le=0;Le<be.length;Le++){let nt=be[Le],at=null;if(f!==null)at=f.getViewport(nt);else{let Wt=u.getViewSubImage(d,nt);at=Wt.viewport,Le===0&&(e.setRenderTargetTextures(y,Wt.colorTexture,Wt.depthStencilTexture),e.setRenderTarget(y))}let Ye=D[Le];Ye===void 0&&(Ye=new Pt,Ye.layers.enable(Le),Ye.viewport=new st,D[Le]=Ye),Ye.matrix.fromArray(nt.transform.matrix),Ye.matrix.decompose(Ye.position,Ye.quaternion,Ye.scale),Ye.projectionMatrix.fromArray(nt.projectionMatrix),Ye.projectionMatrixInverse.copy(Ye.projectionMatrix).invert(),Ye.viewport.set(at.x,at.y,at.width,at.height),Le===0&&(O.matrix.copy(Ye.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),Ce===!0&&O.cameras.push(Ye)}let xe=i.enabledFeatures;if(xe&&xe.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&v){u=n.getBinding();let Le=u.getDepthInformation(be[0]);Le&&Le.isValid&&Le.texture&&g.init(Le,i.renderState)}if(xe&&xe.includes("camera-access")&&v){e.state.unbindTexture(),u=n.getBinding();for(let Le=0;Le<be.length;Le++){let nt=be[Le].camera;if(nt){let at=m[nt];at||(at=new Va,m[nt]=at);let Ye=u.getCameraImage(nt);at.sourceTexture=Ye}}}}for(let be=0;be<S.length;be++){let Ce=M[be],xe=S[be];Ce!==null&&xe!==void 0&&xe.update(Ce,ge,c||a)}Q&&Q(K,ge),ge.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ge}),p=null}let Ae=new um;Ae.setAnimationLoop(ye),this.setAnimationLoop=function(K){Q=K},this.dispose=function(){}}},vb=new Pe,bm=new Ne;bm.set(-1,0,0,0,1,0,0,0,1);function yb(s,e){function t(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,Ru(s)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function i(g,m,b,w,y){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(g,m):m.isMeshLambertMaterial?(r(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(g,m),u(g,m)):m.isMeshPhongMaterial?(r(g,m),h(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(g,m),d(g,m),m.isMeshPhysicalMaterial&&f(g,m,y)):m.isMeshMatcapMaterial?(r(g,m),p(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),v(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(a(g,m),m.isLineDashedMaterial&&o(g,m)):m.isPointsMaterial?l(g,m,b,w):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,t(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===$t&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,t(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===$t&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,t(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,t(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let b=e.get(m),w=b.envMap,y=b.envMapRotation;w&&(g.envMap.value=w,g.envMapRotation.value.setFromMatrix4(vb.makeRotationFromEuler(y)).transpose(),w.isCubeTexture&&w.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(bm),g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,g.aoMapTransform))}function a(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform))}function o(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,b,w){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*b,g.scale.value=w*.5,m.map&&(g.map.value=m.map,t(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function h(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function u(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function d(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function f(g,m,b){g.ior.value=m.ior,m.diffuseRoughness>0&&(g.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=m.diffuseRoughnessMap,t(m.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===$t&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.retroreflectivity>0&&(g.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=b.texture,g.transmissionSamplerSize.value.set(b.width,b.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function v(g,m){let b=e.get(m).light;g.referencePosition.value.setFromMatrixPosition(b.matrixWorld),g.nearDistance.value=b.shadow.camera.near,g.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function _b(s,e,t,n){let i={},r={};function a(b,w){let y=w.program;n.uniformBlockBinding(b,y,i[b.id])}function o(b,w){let y=i[b.id];y===void 0&&(p(b),y=l(b),i[b.id]=y,b.addEventListener("dispose",g));let S=w.program;n.updateUBOMapping(b,S);let M=e.render.frame;r[b.id]!==M&&(c(b),r[b.id]=M)}function l(b){let w=s.createBuffer(),y=b.__size,S=b.usage;return s.bindBuffer(s.UNIFORM_BUFFER,w),s.bufferData(s.UNIFORM_BUFFER,y,S),s.bindBuffer(s.UNIFORM_BUFFER,null),w}function c(b){let w=i[b.id],y=b.uniforms,S=b.__cache;s.bindBuffer(s.UNIFORM_BUFFER,w);for(let M=0,x=y.length;M<x;M++){let _=y[M];if(Array.isArray(_))for(let R=0,T=_.length;R<T;R++)h(_[R],M,R,S);else h(_,M,0,S)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function h(b,w,y,S){if(d(b,w,y,S)===!0){let M=b.__offset,x=b.value;if(Array.isArray(x)){let _=0;for(let R=0;R<x.length;R++){let T=x[R],C=v(T,!0);u(T,b.__data,_),_+=C.storage/Float32Array.BYTES_PER_ELEMENT}}else u(x,b.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,M,b.__data)}}function u(b,w,y){typeof b=="number"||typeof b=="boolean"?w[y]=b:b.isMatrix3?(w[y]=b.elements[0],w[y+1]=b.elements[1],w[y+2]=b.elements[2],w[y+3]=0,w[y+4]=b.elements[3],w[y+5]=b.elements[4],w[y+6]=b.elements[5],w[y+7]=0,w[y+8]=b.elements[6],w[y+9]=b.elements[7],w[y+10]=b.elements[8],w[y+11]=0):ArrayBuffer.isView(b)?w.set(b.subarray(0,w.length-y),y):b.toArray(w,y)}function d(b,w,y,S){let M=b.value,x=w+"_"+y;if(Array.isArray(M)){S[x]===void 0&&(S[x]=[]);let _=S[x],R=!1;for(let T=0;T<M.length;T++)f(M[T],_,T)===!0&&(R=!0);return R}return f(M,S,x)}function f(b,w,y){if(w[y]===void 0)return typeof b=="number"||typeof b=="boolean"?w[y]=b:ArrayBuffer.isView(b)?w[y]=b.slice():w[y]=b.clone(),!0;{let S=w[y];if(typeof b=="number"||typeof b=="boolean"){if(S!==b)return w[y]=b,!0}else{if(ArrayBuffer.isView(b))return!0;if(S.equals(b)===!1)return S.copy(b),!0}}return!1}function p(b){let w=b.uniforms,y=0,S=16;for(let x=0,_=w.length;x<_;x++){let R=Array.isArray(w[x])?w[x]:[w[x]];for(let T=0,C=R.length;T<C;T++){let D=R[T],O=Array.isArray(D.value)?D.value:[D.value],L=Array.isArray(w[x])||Array.isArray(D.value),B=y;for(let G=0,ee=O.length;G<ee;G++){let X=O[G],Y=v(X,L),Q=y%S,ye=Q%Y.boundary,Ae=Q+ye;y+=ye,Ae!==0&&S-Ae<Y.storage&&(y+=S-Ae),G===0&&(B=y),y+=Y.storage}let k=D.type==="int"?Int32Array:D.type==="uint"?Uint32Array:Float32Array;D.__data=new k((y-B)/Float32Array.BYTES_PER_ELEMENT),D.__offset=B}}let M=y%S;return M>0&&(y+=S-M),b.__size=y,b.__cache={},this}function v(b,w){let y={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(y.boundary=4,y.storage=4):b.isVector2?(y.boundary=8,y.storage=8):b.isVector3||b.isColor?(y.boundary=16,y.storage=12):b.isVector4?(y.boundary=16,y.storage=16):b.isMatrix3?(y.boundary=16,y.storage=48):b.isMatrix4?(y.boundary=16,y.storage=64):b.isTexture?Te("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(b)?(y.boundary=16,y.storage=b.byteLength):Te("WebGLRenderer: Unsupported uniform value type.",b),w===!0&&(y.boundary=16,y.storage=Math.ceil(y.storage/16)*16),y}function g(b){let w=b.target;w.removeEventListener("dispose",g),s.deleteBuffer(i[w.id]),delete i[w.id],delete r[w.id]}function m(){for(let b in i)s.deleteBuffer(i[b]);i={},r={}}return{bind:a,update:o,dispose:m}}var bb=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),fi=null;function Mb(){return fi===null&&(fi=new li(bb,16,16,cs,ht),fi.name="DFG_LUT",fi.minFilter=pt,fi.magFilter=pt,fi.wrapS=fn,fi.wrapT=fn,fi.generateMipmaps=!1,fi.needsUpdate=!0),fi}var Lc=class{constructor(e={}){let{canvas:t=Lp(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=gn}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;let v=f,g=new Set([Zl,Kl,$l]),m=new Set([gn,Jn,Wr,Xs,Xl,ql]),b=new Uint32Array(4),w=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},S=null,M=null,x=[],_=[],R=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=di,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,C=!1,D=null,O=null,L=null,B=null;this._outputColorSpace=Tt;let k=0,G=0,ee=null,X=-1,Y=null,Q=new st,ye=new st,Ae=null,K=new ne(0),ge=0,be=t.width,Ce=t.height,xe=1,Oe=null,Et=null,Le=new st(0,0,be,Ce),nt=new st(0,0,be,Ce),at=!1,Ye=new ns,Wt=new El,Ct=!1,dn=!1,yt=new Pe,ni=new I,Bt=new st,In={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Pn=!1;function Ln(){return ee===null?xe:1}let F=n;function Dn(A,U){return t.getContext(A,U)}let gt,xt,fe,It,Ie,Ue,P,E,H,te,j,ae,ue,$,Z,le,N,J,q,ce,re,oe,Ee;try{let A={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",Re,!1),t.addEventListener("webglcontextrestored",Be,!1),t.addEventListener("webglcontextcreationerror",pe,!1),F===null){let U="webgl2";if(F=Dn(U,A),F===null)throw Dn(U)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ve()}catch(A){throw t.removeEventListener("webglcontextlost",Re,!1),t.removeEventListener("webglcontextrestored",Be,!1),t.removeEventListener("webglcontextcreationerror",pe,!1),De("WebGLRenderer: "+A.message),A}function Ve(){gt=new Dy(F),gt.init(),re=new mb(F,gt),xt=new My(F,gt,e,re),fe=new fb(F,gt),xt.reversedDepthBuffer&&d&&fe.buffers.depth.setReversed(!0),O=F.createFramebuffer(),L=F.createFramebuffer(),B=F.createFramebuffer(),It=new Fy(F),Ie=new Q_,Ue=new pb(F,gt,fe,Ie,xt,re,It),P=new Ly(T),E=new Bg(F),oe=new _y(F,E),H=new Ny(F,E,It,oe),te=new By(F,H,E,oe,It),J=new Oy(F,xt,Ue),Z=new Sy(Ie),j=new j_(T,P,gt,xt,oe,Z),ae=new yb(T,Ie),ue=new tb,$=new ob(gt),N=new yy(T,P,fe,te,p,l),le=new db(T,te,xt),Ee=new _b(F,It,xt,fe),q=new by(F,gt,It),ce=new Uy(F,gt,It),It.programs=j.programs,T.capabilities=xt,T.extensions=gt,T.properties=Ie,T.renderLists=ue,T.shadowMap=le,T.state=fe,T.info=It}v!==gn&&(R=new zy(v,t.width,t.height,o,i,r));let se=new Hu(T,F);this.xr=se,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let A=gt.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){let A=gt.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return xe},this.setPixelRatio=function(A){A!==void 0&&(xe=A,this.setSize(be,Ce,!1))},this.getSize=function(A){return A.set(be,Ce)},this.setSize=function(A,U,W=!0){if(se.isPresenting){Te("WebGLRenderer: Can't change size while VR device is presenting.");return}be=A,Ce=U,t.width=Math.floor(A*xe),t.height=Math.floor(U*xe),W===!0&&(t.style.width=A+"px",t.style.height=U+"px"),R!==null&&R.setSize(t.width,t.height),this.setViewport(0,0,A,U)},this.getDrawingBufferSize=function(A){return A.set(be*xe,Ce*xe).floor()},this.setDrawingBufferSize=function(A,U,W){be=A,Ce=U,xe=W,t.width=Math.floor(A*W),t.height=Math.floor(U*W),this.setViewport(0,0,A,U)},this.setEffects=function(A){if(v===gn){De("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(A){for(let U=0;U<A.length;U++)if(A[U].isOutputPass===!0){Te("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}R.setEffects(A||[])},this.getCurrentViewport=function(A){return A.copy(Q)},this.getViewport=function(A){return A.copy(Le)},this.setViewport=function(A,U,W,z){A.isVector4?Le.set(A.x,A.y,A.z,A.w):Le.set(A,U,W,z),fe.viewport(Q.copy(Le).multiplyScalar(Ln()).round())},this.getScissor=function(A){return A.copy(nt)},this.setScissor=function(A,U,W,z){A.isVector4?nt.set(A.x,A.y,A.z,A.w):nt.set(A,U,W,z),fe.scissor(ye.copy(nt).multiplyScalar(Ln()).round())},this.getScissorTest=function(){return at},this.setScissorTest=function(A){fe.setScissorTest(at=A)},this.setOpaqueSort=function(A){Oe=A},this.setTransparentSort=function(A){Et=A},this.getClearColor=function(A){return A.copy(N.getClearColor())},this.setClearColor=function(){N.setClearColor(...arguments)},this.getClearAlpha=function(){return N.getClearAlpha()},this.setClearAlpha=function(){N.setClearAlpha(...arguments)},this.clear=function(A=!0,U=!0,W=!0){let z=0;if(A){let V=!1;if(ee!==null){let de=ee.texture.format;V=g.has(de)}if(V){let de=ee.texture.type,_e=m.has(de),he=N.getClearColor(),ve=N.getClearAlpha(),we=he.r,Fe=he.g,$e=he.b;_e?(b[0]=we,b[1]=Fe,b[2]=$e,b[3]=ve,F.clearBufferuiv(F.COLOR,0,b)):(w[0]=we,w[1]=Fe,w[2]=$e,w[3]=ve,F.clearBufferiv(F.COLOR,0,w))}else z|=F.COLOR_BUFFER_BIT}U&&(z|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),W&&(z|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),z!==0&&F.clear(z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(A){A.setRenderer(this),D=A},this.dispose=function(){t.removeEventListener("webglcontextlost",Re,!1),t.removeEventListener("webglcontextrestored",Be,!1),t.removeEventListener("webglcontextcreationerror",pe,!1),N.dispose(),ue.dispose(),$.dispose(),Ue.dispose(),Ie.dispose(),P.dispose(),te.dispose(),H.dispose(),oe.dispose(),Ee.dispose(),j.dispose(),se.dispose(),se.removeEventListener("sessionstart",$d),se.removeEventListener("sessionend",Kd),xs.stop()};function Re(A){A.preventDefault(),Ra("WebGLRenderer: Context Lost."),C=!0}function Be(){Ra("WebGLRenderer: Context Restored."),C=!1;let A=It.autoReset,U=le.enabled,W=le.autoUpdate,z=le.needsUpdate,V=le.type;Ve(),It.autoReset=A,le.enabled=U,le.autoUpdate=W,le.needsUpdate=z,le.type=V}function pe(A){De("WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function it(A){let U=A.target;U.removeEventListener("dispose",it),kt(U)}function kt(A){Yi(A),Ie.remove(A)}function Yi(A){let U=Ie.get(A).programs;U!==void 0&&(U.forEach(function(W){j.releaseProgram(W)}),A.isShaderMaterial&&j.releaseShaderCache(A))}this.renderBufferDirect=function(A,U,W,z,V,de){U===null&&(U=In);let _e=V.isMesh&&V.matrixWorld.determinantAffine()<0,he=i0(A,U,W,z,V);fe.setMaterial(z,_e);let ve=W.index,we=1;if(z.wireframe===!0){if(ve=H.getWireframeAttribute(W),ve===void 0)return;we=2}let Fe=W.drawRange,$e=W.attributes.position,Me=Fe.start*we,Ke=(Fe.start+Fe.count)*we;de!==null&&(Me=Math.max(Me,de.start*we),Ke=Math.min(Ke,(de.start+de.count)*we)),ve!==null?(Me=Math.max(Me,0),Ke=Math.min(Ke,ve.count)):$e!=null&&(Me=Math.max(Me,0),Ke=Math.min(Ke,$e.count));let At=Ke-Me;if(At<0||At===1/0)return;oe.setup(V,z,he,W,ve);let ut,ot=q;if(ve!==null&&(ut=E.get(ve),ot=ce,ot.setIndex(ut)),V.isMesh)z.wireframe===!0?(fe.setLineWidth(z.wireframeLinewidth*Ln()),ot.setMode(F.LINES)):ot.setMode(F.TRIANGLES);else if(V.isLine){let Zt=z.linewidth;Zt===void 0&&(Zt=1),fe.setLineWidth(Zt*Ln()),V.isLineSegments?ot.setMode(F.LINES):V.isLineLoop?ot.setMode(F.LINE_LOOP):ot.setMode(F.LINE_STRIP)}else V.isPoints?ot.setMode(F.POINTS):V.isSprite&&ot.setMode(F.TRIANGLES);if(V.isBatchedMesh)if(gt.get("WEBGL_multi_draw"))ot.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else{let Zt=V._multiDrawStarts,Se=V._multiDrawCounts,an=V._multiDrawCount,et=ve?E.get(ve).bytesPerElement:1,vs=Ie.get(z).currentProgram.getUniforms();for(let Jt=0;Jt<an;Jt++)vs.setValue(F,"_gl_DrawID",Jt),ot.render(Zt[Jt]/et,Se[Jt])}else if(V.isInstancedMesh)ot.renderInstances(Me,At,V.count);else if(W.isInstancedBufferGeometry){let Zt=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,Se=Math.min(W.instanceCount,Zt);ot.renderInstances(Me,At,Se)}else ot.render(Me,At)};function Yd(A,U,W,z){D!==null&&A.isNodeMaterial&&D.setObject(z,A),Ct===!0&&Z.setState(A,W,!1),A.transparent===!0&&A.side===mt&&A.forceSinglePass===!1?(A.side=$t,A.needsUpdate=!0,ca(A,U,z),A.side=ui,A.needsUpdate=!0,ca(A,U,z),A.side=mt):ca(A,U,z)}this.compile=function(A,U,W=null){W===null&&(W=A),D!==null&&D.renderStart(A,U,W),M=$.get(W),M.init(U),_.push(M),W.traverseVisible(function(V){V.isLight&&V.layers.test(U.layers)&&(M.pushLight(V),V.castShadow&&M.pushShadow(V))}),A!==W&&A.traverseVisible(function(V){V.isLight&&V.layers.test(U.layers)&&(M.pushLight(V),V.castShadow&&M.pushShadow(V))}),M.setupLights(),D!==null&&D.updateLights(M.state.lightsArray),dn=this.localClippingEnabled,Ct=Z.init(this.clippingPlanes,dn),Ct===!0&&Z.setGlobalState(this.clippingPlanes,U),D!==null&&le.render(M.state.shadowsArray,W,U);let z=new Set;return A.traverse(function(V){if(!(V.isMesh||V.isPoints||V.isLine||V.isSprite))return;let de=V.material;if(de)if(Array.isArray(de))for(let _e=0;_e<de.length;_e++){let he=de[_e];Yd(he,W,U,V),z.add(he)}else Yd(de,W,U,V),z.add(de)}),M=_.pop(),D!==null&&D.renderEnd(),z},this.compileAsync=function(A,U,W=null){let z=this.compile(A,U,W);return new Promise(V=>{function de(){if(z.forEach(function(_e){let ve=Ie.get(_e).currentProgram;(ve===void 0||ve.isReady())&&z.delete(_e)}),z.size===0){V(A);return}setTimeout(de,10)}gt.get("KHR_parallel_shader_compile")!==null?de():setTimeout(de,10)})};let uh=null;function t0(A){uh&&uh(A)}function $d(){xs.stop()}function Kd(){xs.start()}let xs=new um;xs.setAnimationLoop(t0),typeof self<"u"&&xs.setContext(self),this.setAnimationLoop=function(A){uh=A,se.setAnimationLoop(A),A===null?xs.stop():xs.start()},se.addEventListener("sessionstart",$d),se.addEventListener("sessionend",Kd),this.render=function(A,U){if(U!==void 0&&U.isCamera!==!0){De("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;D!==null&&D.renderStart(A,U);let W=se.enabled===!0&&se.isPresenting===!0,z=R!==null&&(ee===null||W)&&R.begin(T,ee);if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),se.enabled===!0&&se.isPresenting===!0&&(R===null||R.isCompositing()===!1)&&(se.cameraAutoUpdate===!0&&se.updateCamera(U),U=se.getCamera()),A.isScene===!0&&A.onBeforeRender(T,A,U,ee),M=$.get(A,_.length),M.init(U),M.state.textureUnits=Ue.getTextureUnits(),_.push(M),yt.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),U.isArrayCamera?Wt.setFromArrayCamera(U):Ye.setFromProjectionMatrix(yt,Un,U.reversedDepth),dn=this.localClippingEnabled,Ct=Z.init(this.clippingPlanes,dn),S=ue.get(A,x.length),S.init(),x.push(S),this.info.render.frame++,se.enabled===!0&&se.isPresenting===!0){let _e=T.xr.getDepthSensingMesh();_e!==null&&dh(_e,U,-1/0,T.sortObjects)}dh(A,U,0,T.sortObjects),S.finish(),D!==null&&D.updateLights(M.state.lightsArray),T.sortObjects===!0&&S.sort(Oe,Et),Pn=se.enabled===!1||se.isPresenting===!1||se.hasDepthSensing()===!1,Pn&&N.addToRenderList(S,A),this.info.autoReset===!0&&this.info.reset(),Ct===!0&&Z.beginShadows();let V=M.state.shadowsArray;if(le.render(V,A,U),Ct===!0&&Z.endShadows(),(z&&R.hasRenderPass())===!1){let _e=S.opaque,he=S.transmissive;if(M.setupLights(),U.isArrayCamera){let ve=U.cameras;if(he.length>0)for(let we=0,Fe=ve.length;we<Fe;we++){let $e=ve[we];Jd(_e,he,A,$e)}Pn&&N.render(A);for(let we=0,Fe=ve.length;we<Fe;we++){let $e=ve[we];Zd(S,A,$e,$e.viewport)}}else he.length>0&&Jd(_e,he,A,U),Pn&&N.render(A),Zd(S,A,U)}ee!==null&&G===0&&(Ue.updateMultisampleRenderTarget(ee),Ue.updateRenderTargetMipmap(ee)),z&&R.end(T),A.isScene===!0&&A.onAfterRender(T,A,U),oe.resetDefaultState(),X=-1,Y=null,_.pop(),_.length>0?(M=_[_.length-1],Ue.setTextureUnits(M.state.textureUnits),Ct===!0&&Z.setGlobalState(T.clippingPlanes,M.state.camera)):M=null,x.pop(),x.length>0?S=x[x.length-1]:S=null,D!==null&&D.renderEnd()};function dh(A,U,W,z){if(A.visible===!1)return;if(A.layers.test(U.layers)){if(A.isGroup)W=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(U);else if(A.isLight)M.pushLight(A),A.castShadow&&M.pushShadow(A);else if(A.isSprite){let _e=U.isArrayCamera?Wt:Ye;if(!A.frustumCulled||A.intersectsFrustum(_e)){z&&Bt.setFromMatrixPosition(A.matrixWorld).applyMatrix4(yt);let he=te.update(A),ve=A.material;ve.visible&&S.push(A,he,ve,W,Bt.z,null,U)}}else if(A.isMesh||A.isLine||A.isPoints){let _e=U.isArrayCamera?Wt:Ye;if(!A.frustumCulled||A.intersectsFrustum(_e)){let he=te.update(A),ve=A.material;if(z&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),Bt.copy(A.boundingSphere.center)):(he.boundingSphere===null&&he.computeBoundingSphere(),Bt.copy(he.boundingSphere.center)),Bt.applyMatrix4(A.matrixWorld).applyMatrix4(yt)),Array.isArray(ve)){let we=he.groups;for(let Fe=0,$e=we.length;Fe<$e;Fe++){let Me=we[Fe],Ke=ve[Me.materialIndex];Ke&&Ke.visible&&S.push(A,he,Ke,W,Bt.z,Me,U)}}else ve.visible&&S.push(A,he,ve,W,Bt.z,null,U)}}}let de=A.children;for(let _e=0,he=de.length;_e<he;_e++)dh(de[_e],U,W,z)}function Zd(A,U,W,z){let{opaque:V,transmissive:de,transparent:_e}=A;M.setupLightsView(W),Ct===!0&&Z.setGlobalState(T.clippingPlanes,W),z&&fe.viewport(Q.copy(z)),V.length>0&&Fo(V,U,W),de.length>0&&Fo(de,U,W),_e.length>0&&Fo(_e,U,W),fe.buffers.depth.setTest(!0),fe.buffers.depth.setMask(!0),fe.buffers.color.setMask(!0),fe.setPolygonOffset(!1)}function Jd(A,U,W,z){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;if(M.state.transmissionRenderTarget[z.id]===void 0){let Me=gt.has("EXT_color_buffer_half_float")||gt.has("EXT_color_buffer_float");M.state.transmissionRenderTarget[z.id]=new Mt(1,1,{generateMipmaps:!0,type:Me?ht:gn,minFilter:En,samples:Math.max(4,xt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ke.workingColorSpace})}let de=M.state.transmissionRenderTarget[z.id],_e=z.viewport||Q;de.setSize(_e.z*T.transmissionResolutionScale,_e.w*T.transmissionResolutionScale);let he=T.getRenderTarget(),ve=T.getActiveCubeFace(),we=T.getActiveMipmapLevel();T.setRenderTarget(de),T.getClearColor(K),ge=T.getClearAlpha(),ge<1&&T.setClearColor(16777215,.5),T.clear(),Pn&&N.render(W);let Fe=T.toneMapping;T.toneMapping=di;let $e=z.viewport;if(z.viewport!==void 0&&(z.viewport=void 0),M.setupLightsView(z),Ct===!0&&Z.setGlobalState(T.clippingPlanes,z),Fo(A,W,z),Ue.updateMultisampleRenderTarget(de),Ue.updateRenderTargetMipmap(de),gt.has("WEBGL_multisampled_render_to_texture")===!1){let Me=!1;for(let Ke=0,At=U.length;Ke<At;Ke++){let ut=U[Ke],{object:ot,geometry:Zt,material:Se,group:an}=ut;if(Se.side===mt&&ot.layers.test(z.layers)){let et=Se.side;Se.side=$t,Se.needsUpdate=!0,jd(ot,W,z,Zt,Se,an),Se.side=et,Se.needsUpdate=!0,Me=!0}}Me===!0&&(Ue.updateMultisampleRenderTarget(de),Ue.updateRenderTargetMipmap(de))}T.setRenderTarget(he,ve,we),T.setClearColor(K,ge),$e!==void 0&&(z.viewport=$e),T.toneMapping=Fe}function Fo(A,U,W){let z=U.isScene===!0?U.overrideMaterial:null;for(let V=0,de=A.length;V<de;V++){let _e=A[V],{object:he,geometry:ve,group:we}=_e,Fe=_e.material;Fe.allowOverride===!0&&z!==null&&(Fe=z),he.layers.test(W.layers)&&jd(he,U,W,ve,Fe,we)}}function jd(A,U,W,z,V,de){D!==null&&V.isNodeMaterial&&D.setObject(A,V),A.onBeforeRender(T,U,W,z,V,de),A.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),V.onBeforeRender(T,U,W,z,A,de),V.transparent===!0&&V.side===mt&&V.forceSinglePass===!1?(V.side=$t,V.needsUpdate=!0,T.renderBufferDirect(W,U,z,V,A,de),V.side=ui,V.needsUpdate=!0,T.renderBufferDirect(W,U,z,V,A,de),V.side=mt):T.renderBufferDirect(W,U,z,V,A,de),A.onAfterRender(T,U,W,z,V,de)}function Qd(A){let U=0;for(let W of A)W.texture!==null&&U++;return U}function ca(A,U,W){U.isScene!==!0&&(U=In);let z=Ie.get(A),V=M.state.lights,de=M.state.shadowsArray,_e=V.state.version,he=j.getParameters(A,V.state,de,U,W,M.state.lightProbeGridArray),ve=j.getProgramCacheKey(he),we=z.programs;z.environment=A.isMeshStandardMaterial||A.isMeshLambertMaterial||A.isMeshPhongMaterial?U.environment:null,z.fog=U.fog;let Fe=A.isMeshStandardMaterial||A.isMeshLambertMaterial&&!A.envMap||A.isMeshPhongMaterial&&!A.envMap;z.envMap=P.get(A.envMap||z.environment,Fe),z.envMapRotation=z.environment!==null&&A.envMap===null?U.environmentRotation:A.envMapRotation,we===void 0&&(A.addEventListener("dispose",it),we=new Map,z.programs=we,z.programVariants=new Map);let $e=we.get(ve);if($e!==void 0){if(z.currentProgram===$e&&z.lightsStateVersion===_e)return tf(A,he),$e}else he.uniforms=j.getUniforms(A),D!==null&&A.isNodeMaterial&&D.build(A,W,he),A.onBeforeCompile(he,T),$e=j.acquireProgram(he,ve),we.set(ve,$e),z.uniforms=he.uniforms;let Me=z.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(Me.clippingPlanes=Z.uniform),tf(A,he),z.needsLights=r0(A),z.lightsStateVersion=_e,z.needsLights&&(Me.ambientLightColor.value=V.state.ambient,Me.lightProbe.value=V.state.probe,Me.sunLights.value=V.state.sun,Me.sunLightShadows.value=V.state.sunShadow,Me.directionalLights.value=V.state.directional,Me.directionalLightShadows.value=V.state.directionalShadow,Me.spotLights.value=V.state.spot,Me.spotLightShadows.value=V.state.spotShadow,Me.rectAreaLights.value=V.state.rectArea,Me.ltc_1.value=V.state.rectAreaLTC1,Me.ltc_2.value=V.state.rectAreaLTC2,Me.pointLights.value=V.state.point,Me.pointLightShadows.value=V.state.pointShadow,Me.hemisphereLights.value=V.state.hemi,Me.sunShadowMatrix.value=V.state.sunShadowMatrix,Me.sunShadowCascade.value=V.state.sunShadowCascade,Me.directionalShadowMatrix.value=V.state.directionalShadowMatrix,Me.spotLightMatrix.value=V.state.spotLightMatrix,Me.spotLightMap.value=V.state.spotLightMap,Me.pointShadowMatrix.value=V.state.pointShadowMatrix),z.numLightProbeGrids=Qd(M.state.lightProbeGridArray),z.currentProgram=$e,z.uniformsList=null,$e}function n0(A,U,W,z,V){let de=Ie.get(A),_e=de.currentProgram.id+","+z+","+V,he=de.programVariants.get(_e);return he===void 0?(he=ca(A,U,W),de.programVariants.set(_e,he)):(de.currentProgram=he,de.uniformsList=null,de.outputColorSpace=z,de.toneMapping=V),he}function ef(A){if(A.uniformsList===null){let U=A.currentProgram.getUniforms();A.uniformsList=qr.seqWithValue(U.seq,A.uniforms)}return A.uniformsList}function tf(A,U){let W=Ie.get(A);W.outputColorSpace=U.outputColorSpace,W.batching=U.batching,W.batchingColor=U.batchingColor,W.instancing=U.instancing,W.instancingColor=U.instancingColor,W.instancingMorph=U.instancingMorph,W.skinning=U.skinning,W.morphTargets=U.morphTargets,W.morphNormals=U.morphNormals,W.morphColors=U.morphColors,W.morphTargetsCount=U.morphTargetsCount,W.numClippingPlanes=U.numClippingPlanes,W.numIntersection=U.numClipIntersection,W.vertexAlphas=U.vertexAlphas,W.vertexTangents=U.vertexTangents,W.toneMapping=U.toneMapping}function i0(A,U,W,z,V){U.isScene!==!0&&(U=In),Ue.resetTextureUnits();let de=U.fog,_e=z.isMeshStandardMaterial||z.isMeshLambertMaterial||z.isMeshPhongMaterial?U.environment:null,he=ee===null?T.outputColorSpace:ee.isXRRenderTarget===!0?ee.texture.colorSpace:ke.workingColorSpace,ve=z.isMeshStandardMaterial||z.isMeshLambertMaterial&&!z.envMap||z.isMeshPhongMaterial&&!z.envMap,we=P.get(z.envMap||_e,ve),Fe=z.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,$e=!!W.attributes.tangent&&(!!z.normalMap||z.anisotropy>0),Me=!!W.morphAttributes.position,Ke=!!W.morphAttributes.normal,At=!!W.morphAttributes.color,ut=di;z.toneMapped&&(ee===null||ee.isXRRenderTarget===!0)&&(ut=T.toneMapping);let ot=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,Zt=ot!==void 0?ot.length:0,Se=Ie.get(z),an=M.state.lights;if(Ct===!0&&(dn===!0||A!==Y)){let _t=A===Y&&z.id===X;Z.setState(z,A,_t)}let et=!1,vs=!1;z.version===Se.__version?Se.needsLights&&Se.lightsStateVersion!==an.state.version||V.isBatchedMesh&&Se.batching===!1||!V.isBatchedMesh&&Se.batching===!0||V.isBatchedMesh&&Se.batchingColor===!0&&V._colorsTexture===null||V.isBatchedMesh&&Se.batchingColor===!1&&V._colorsTexture!==null||V.isInstancedMesh&&Se.instancing===!1||!V.isInstancedMesh&&Se.instancing===!0||V.isSkinnedMesh&&Se.skinning===!1||!V.isSkinnedMesh&&Se.skinning===!0||V.isInstancedMesh&&Se.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&Se.instancingColor===!1&&V.instanceColor!==null||V.isInstancedMesh&&Se.instancingMorph===!0&&V.morphTexture===null||V.isInstancedMesh&&Se.instancingMorph===!1&&V.morphTexture!==null||Se.envMap!==we||z.fog===!0&&Se.fog!==de||Se.numClippingPlanes!==void 0&&(Se.numClippingPlanes!==Z.numPlanes||Se.numIntersection!==Z.numIntersection)||Se.vertexAlphas!==Fe||Se.vertexTangents!==$e||Se.morphTargets!==Me||Se.morphNormals!==Ke||Se.morphColors!==At||Se.morphTargetsCount!==Zt||Se.numLightProbeGrids!==Qd(M.state.lightProbeGridArray)?et=!0:(Se.outputColorSpace!==he||Se.toneMapping!==ut)&&(vs=!0):(et=!0,Se.__version=z.version);let Jt=Se.currentProgram;(et===!0||vs===!0)&&(Jt=vs===!0?n0(z,U,V,he,ut):ca(z,U,V),D&&z.isNodeMaterial&&D.onUpdateProgram(z,Jt,Se));let Oo=!1,$i=!1,ys=!1,je=Jt.getUniforms(),Xt=Se.uniforms;if(fe.useProgram(Jt.program)&&(Oo=!0,$i=!0,ys=!0),z.id!==X&&(X=z.id,$i=!0),Oo||Y!==A){fe.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),je.setValue(F,"projectionMatrix",A.projectionMatrix),je.setValue(F,"viewMatrix",A.matrixWorldInverse);let zt=je.map.cameraPosition;zt!==void 0&&zt.setValue(F,ni.setFromMatrixPosition(A.matrixWorld)),xt.logarithmicDepthBuffer&&je.setValue(F,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(z.isMeshPhongMaterial||z.isMeshToonMaterial||z.isMeshLambertMaterial||z.isMeshBasicMaterial||z.isMeshStandardMaterial||z.isShaderMaterial)&&je.setValue(F,"isOrthographic",A.isOrthographicCamera===!0),Y!==A&&(Y=A,$i=!0,ys=!0)}if(Se.needsLights&&(an.state.sunShadowMap.length>0&&je.setValue(F,"sunShadowMap",an.state.sunShadowMap,Ue),an.state.directionalShadowMap.length>0&&je.setValue(F,"directionalShadowMap",an.state.directionalShadowMap,Ue),an.state.spotShadowMap.length>0&&je.setValue(F,"spotShadowMap",an.state.spotShadowMap,Ue),an.state.pointShadowMap.length>0&&je.setValue(F,"pointShadowMap",an.state.pointShadowMap,Ue)),V.isSkinnedMesh){je.setOptional(F,V,"bindMatrix"),je.setOptional(F,V,"bindMatrixInverse");let _t=V.skeleton;_t&&(_t.boneTexture===null&&_t.computeBoneTexture(),je.setValue(F,"boneTexture",_t.boneTexture,Ue))}V.isBatchedMesh&&(je.setOptional(F,V,"batchingTexture"),je.setValue(F,"batchingTexture",V._matricesTexture,Ue),je.setOptional(F,V,"batchingIdTexture"),je.setValue(F,"batchingIdTexture",V._indirectTexture,Ue),je.setOptional(F,V,"batchingColorTexture"),V._colorsTexture!==null&&je.setValue(F,"batchingColorTexture",V._colorsTexture,Ue));let Wn=W.morphAttributes;if((Wn.position!==void 0||Wn.normal!==void 0||Wn.color!==void 0)&&J.update(V,W,Jt),($i||Se.receiveShadow!==V.receiveShadow)&&(Se.receiveShadow=V.receiveShadow,je.setValue(F,"receiveShadow",V.receiveShadow)),(z.isMeshStandardMaterial||z.isMeshLambertMaterial||z.isMeshPhongMaterial)&&z.envMap===null&&U.environment!==null&&(Xt.envMapIntensity.value=U.environmentIntensity),Xt.dfgLUT!==void 0&&(Xt.dfgLUT.value=Mb()),$i){if(je.setValue(F,"toneMappingExposure",T.toneMappingExposure),Se.needsLights&&s0(Xt,ys),de&&z.fog===!0&&ae.refreshFogUniforms(Xt,de),ae.refreshMaterialUniforms(Xt,z,xe,Ce,M.state.transmissionRenderTarget[A.id]),Se.needsLights&&Se.numLightProbeGrids>0){let _t=y,zt=0;for(let _i of M.state.lightProbeGridArray)_i.texture!==null&&(_t.textures[zt]=_i.texture,_t.min[zt]=_i.boundingBox.min,_t.max[zt]=_i.boundingBox.max,_t.resolution[zt]=_i.resolution,zt++);for(let _i in _t)_t[_i].length=zt;Xt.probesSH.value=_t.textures,Xt.probesMin.value=_t.min,Xt.probesMax.value=_t.max,Xt.probesResolution.value=_t.resolution}qr.upload(F,ef(Se),Xt,Ue)}if(z.isShaderMaterial&&z.uniformsNeedUpdate===!0&&(qr.upload(F,ef(Se),Xt,Ue),z.uniformsNeedUpdate=!1),z.isSpriteMaterial&&je.setValue(F,"center",V.center),je.setValue(F,"modelViewMatrix",V.modelViewMatrix),je.setValue(F,"normalMatrix",V.normalMatrix),je.setValue(F,"modelMatrix",V.matrixWorld),z.uniformsGroups!==void 0){let _t=z.uniformsGroups;for(let zt=0,_i=_t.length;zt<_i;zt++){let sf=_t[zt];Ee.update(sf,Jt),Ee.bind(sf,Jt)}}return Jt}function s0(A,U){A.ambientLightColor.needsUpdate=U,A.lightProbe.needsUpdate=U,A.sunLights.needsUpdate=U,A.sunLightShadows.needsUpdate=U,A.directionalLights.needsUpdate=U,A.directionalLightShadows.needsUpdate=U,A.pointLights.needsUpdate=U,A.pointLightShadows.needsUpdate=U,A.spotLights.needsUpdate=U,A.spotLightShadows.needsUpdate=U,A.rectAreaLights.needsUpdate=U,A.hemisphereLights.needsUpdate=U}function r0(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return k},this.getActiveMipmapLevel=function(){return G},this.getRenderTarget=function(){return ee},this.setRenderTargetTextures=function(A,U,W){let z=Ie.get(A);z.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,z.__autoAllocateDepthBuffer===!1&&(z.__useRenderToTexture=!1),Ie.get(A.texture).__webglTexture=U,Ie.get(A.depthTexture).__webglTexture=z.__autoAllocateDepthBuffer?void 0:W,z.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,U){let W=Ie.get(A);W.__webglFramebuffer=U,W.__useDefaultFramebuffer=U===void 0},this.setRenderTarget=function(A,U=0,W=0){ee=A,k=U,G=W;let z=null,V=!1,de=!1;if(A){let he=Ie.get(A);if(he.__useDefaultFramebuffer!==void 0){fe.bindFramebuffer(F.FRAMEBUFFER,he.__webglFramebuffer),Q.copy(A.viewport),ye.copy(A.scissor),Ae=A.scissorTest,fe.viewport(Q),fe.scissor(ye),fe.setScissorTest(Ae),X=-1;return}else if(he.__webglFramebuffer===void 0)Ue.setupRenderTarget(A);else if(he.__hasExternalTextures)Ue.rebindTextures(A,Ie.get(A.texture).__webglTexture,Ie.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){let Fe=A.depthTexture;if(he.__boundDepthTexture!==Fe){if(Fe!==null&&Ie.has(Fe)&&(A.width!==Fe.image.width||A.height!==Fe.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ue.setupDepthRenderbuffer(A)}}let ve=A.texture;(ve.isData3DTexture||ve.isDataArrayTexture||ve.isCompressedArrayTexture)&&(de=!0);let we=Ie.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(we[U])?z=we[U][W]:z=we[U],V=!0):A.samples>0&&Ue.useMultisampledRTT(A)===!1?z=Ie.get(A).__webglMultisampledFramebuffer:Array.isArray(we)?z=we[W]:z=we,Q.copy(A.viewport),ye.copy(A.scissor),Ae=A.scissorTest}else Q.copy(Le).multiplyScalar(xe).floor(),ye.copy(nt).multiplyScalar(xe).floor(),Ae=at;if(W!==0&&(z=O),fe.bindFramebuffer(F.FRAMEBUFFER,z)&&fe.drawBuffers(A,z),fe.viewport(Q),fe.scissor(ye),fe.setScissorTest(Ae),V){let he=Ie.get(A.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+U,he.__webglTexture,W)}else if(de){let he=U;for(let ve=0;ve<A.textures.length;ve++){let we=Ie.get(A.textures[ve]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+ve,we.__webglTexture,W,he)}}else if(A!==null&&W!==0){let he=Ie.get(A.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,he.__webglTexture,W)}X=-1};function nf(A){let U=Ie.get(A);return(U.__readFormat!==A.format||U.__readType!==A.type)&&(U.__readFormat=A.format,U.__readType=A.type,U.__formatReadable=xt.textureFormatReadable(A.format),U.__typeReadable=xt.textureTypeReadable(A.type)),U}this.readRenderTargetPixels=function(A,U,W,z,V,de,_e,he=0){if(!(A&&A.isWebGLRenderTarget)){De("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ve=Ie.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&_e!==void 0&&(ve=ve[_e],Array.isArray(ve)&&(ve=ve[0])),ve){fe.bindFramebuffer(F.FRAMEBUFFER,ve);try{let we=A.textures[he],Fe=we.format,$e=we.type;A.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+he);let Me=nf(we);if(Me.__formatReadable===!1){De("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Me.__typeReadable===!1){De("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=A.width-z&&W>=0&&W<=A.height-V&&F.readPixels(U,W,z,V,re.convert(Fe),re.convert($e),de)}finally{let we=ee!==null?Ie.get(ee).__webglFramebuffer:null;fe.bindFramebuffer(F.FRAMEBUFFER,we)}}},this.readRenderTargetPixelsAsync=async function(A,U,W,z,V,de,_e,he=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ve=Ie.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&_e!==void 0&&(ve=ve[_e],Array.isArray(ve)&&(ve=ve[0])),ve)if(U>=0&&U<=A.width-z&&W>=0&&W<=A.height-V){fe.bindFramebuffer(F.FRAMEBUFFER,ve);let we=A.textures[he],Fe=we.format,$e=we.type;A.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+he);let Me=nf(we);if(Me.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Me.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ke=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,Ke),F.bufferData(F.PIXEL_PACK_BUFFER,de.byteLength,F.STREAM_READ),F.readPixels(U,W,z,V,re.convert(Fe),re.convert($e),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null);let At=ee!==null?Ie.get(ee).__webglFramebuffer:null;fe.bindFramebuffer(F.FRAMEBUFFER,At);let ut=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await Np(F,ut,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,Ke),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,de),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(Ke),F.deleteSync(ut),de}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,U=null,W=0){let z=Math.pow(2,-W),V=Math.floor(A.image.width*z),de=Math.floor(A.image.height*z),_e=U!==null?U.x:0,he=U!==null?U.y:0;Ue.setTexture2D(A,0),F.copyTexSubImage2D(F.TEXTURE_2D,W,0,0,_e,he,V,de),fe.unbindTexture()},this.copyTextureToTexture=function(A,U,W=null,z=null,V=0,de=0){let _e,he,ve,we,Fe,$e,Me,Ke,At,ut=A.isCompressedTexture?A.mipmaps[de]:A.image;if(W!==null)_e=W.max.x-W.min.x,he=W.max.y-W.min.y,ve=W.isBox3?W.max.z-W.min.z:1,we=W.min.x,Fe=W.min.y,$e=W.isBox3?W.min.z:0;else{let je=Math.pow(2,-V);_e=Math.floor(ut.width*je),he=Math.floor(ut.height*je),A.isDataArrayTexture?ve=ut.depth:A.isData3DTexture?ve=Math.floor(ut.depth*je):ve=1,we=0,Fe=0,$e=0}z!==null?(Me=z.x,Ke=z.y,At=z.z):(Me=0,Ke=0,At=0);let ot=re.convert(U.format),Zt=re.convert(U.type),Se;U.isData3DTexture?(Ue.setTexture3D(U,0),Se=F.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(Ue.setTexture2DArray(U,0),Se=F.TEXTURE_2D_ARRAY):(Ue.setTexture2D(U,0),Se=F.TEXTURE_2D),fe.activeTexture(F.TEXTURE0),fe.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,U.flipY),fe.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),fe.pixelStorei(F.UNPACK_ALIGNMENT,U.unpackAlignment);let an=fe.getParameter(F.UNPACK_ROW_LENGTH),et=fe.getParameter(F.UNPACK_IMAGE_HEIGHT),vs=fe.getParameter(F.UNPACK_SKIP_PIXELS),Jt=fe.getParameter(F.UNPACK_SKIP_ROWS),Oo=fe.getParameter(F.UNPACK_SKIP_IMAGES);fe.pixelStorei(F.UNPACK_ROW_LENGTH,ut.width),fe.pixelStorei(F.UNPACK_IMAGE_HEIGHT,ut.height),fe.pixelStorei(F.UNPACK_SKIP_PIXELS,we),fe.pixelStorei(F.UNPACK_SKIP_ROWS,Fe),fe.pixelStorei(F.UNPACK_SKIP_IMAGES,$e);let $i=A.isDataArrayTexture||A.isData3DTexture,ys=U.isDataArrayTexture||U.isData3DTexture;if(A.isDepthTexture){let je=Ie.get(A),Xt=Ie.get(U),Wn=Ie.get(je.__renderTarget),_t=Ie.get(Xt.__renderTarget);fe.bindFramebuffer(F.READ_FRAMEBUFFER,Wn.__webglFramebuffer),fe.bindFramebuffer(F.DRAW_FRAMEBUFFER,_t.__webglFramebuffer);for(let zt=0;zt<ve;zt++)$i&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Ie.get(A).__webglTexture,V,$e+zt),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Ie.get(U).__webglTexture,de,At+zt)),F.blitFramebuffer(we,Fe,we+_e,Fe+he,Me,Ke,Me+_e,Ke+he,F.DEPTH_BUFFER_BIT,F.NEAREST);fe.bindFramebuffer(F.READ_FRAMEBUFFER,null),fe.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(V!==0||A.isRenderTargetTexture||Ie.has(A)){let je=Ie.get(A),Xt=Ie.get(U);fe.bindFramebuffer(F.READ_FRAMEBUFFER,L),fe.bindFramebuffer(F.DRAW_FRAMEBUFFER,B);for(let Wn=0;Wn<ve;Wn++)$i?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,je.__webglTexture,V,$e+Wn):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,je.__webglTexture,V),ys?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Xt.__webglTexture,de,At+Wn):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,Xt.__webglTexture,de),V!==0?F.blitFramebuffer(we,Fe,we+_e,Fe+he,Me,Ke,Me+_e,Ke+he,F.COLOR_BUFFER_BIT,F.NEAREST):ys?F.copyTexSubImage3D(Se,de,Me,Ke,At+Wn,we,Fe,_e,he):F.copyTexSubImage2D(Se,de,Me,Ke,we,Fe,_e,he);fe.bindFramebuffer(F.READ_FRAMEBUFFER,null),fe.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else ys?A.isDataTexture||A.isData3DTexture?F.texSubImage3D(Se,de,Me,Ke,At,_e,he,ve,ot,Zt,ut.data):U.isCompressedArrayTexture?F.compressedTexSubImage3D(Se,de,Me,Ke,At,_e,he,ve,ot,ut.data):F.texSubImage3D(Se,de,Me,Ke,At,_e,he,ve,ot,Zt,ut):A.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,de,Me,Ke,_e,he,ot,Zt,ut.data):A.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,de,Me,Ke,ut.width,ut.height,ot,ut.data):F.texSubImage2D(F.TEXTURE_2D,de,Me,Ke,_e,he,ot,Zt,ut);fe.pixelStorei(F.UNPACK_ROW_LENGTH,an),fe.pixelStorei(F.UNPACK_IMAGE_HEIGHT,et),fe.pixelStorei(F.UNPACK_SKIP_PIXELS,vs),fe.pixelStorei(F.UNPACK_SKIP_ROWS,Jt),fe.pixelStorei(F.UNPACK_SKIP_IMAGES,Oo),de===0&&U.generateMipmaps===!0&&U.mipmapsAutoUpdate===!0&&F.generateMipmap(Se),fe.unbindTexture()},this.initRenderTarget=function(A){Ie.get(A).__webglFramebuffer===void 0&&Ue.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?Ue.setTextureCube(A,0):A.isData3DTexture?Ue.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?Ue.setTexture2DArray(A,0):Ue.setTexture2D(A,0),fe.unbindTexture()},this.resetState=function(){k=0,G=0,ee=null,fe.reset(),oe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Un}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=ke._getDrawingBufferColorSpace(e),t.unpackColorSpace=ke._getUnpackColorSpace()}};var Kr={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var hn=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},Sb=new Oi(-1,1,1,-1,0,1),Vu=class extends tt{constructor(){super(),this.setAttribute("position",new ze([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new ze([0,2,0,0,2,0],2))}},wb=new Vu,mi=class{constructor(e){this._mesh=new Ze(wb,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Sb)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var $s=class extends hn{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof ct?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=Qn.clone(e.uniforms),this.material=new ct({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new mi(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var To=class extends hn{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let i=e.getContext(),r=e.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(i.REPLACE,i.REPLACE,i.REPLACE),r.buffers.stencil.setFunc(i.ALWAYS,a,4294967295),r.buffers.stencil.setClear(o),r.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(i.EQUAL,1,4294967295),r.buffers.stencil.setOp(i.KEEP,i.KEEP,i.KEEP),r.buffers.stencil.setLocked(!0)}},Uc=class extends hn{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var Fc=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new ie);this._width=n.width,this._height=n.height,t=new Mt(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:ht}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new $s(Kr),this.copyPass.material.blending=Zn,this.timer=new ao}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let i=0,r=this.passes.length;i<r;i++){let a=this.passes[i];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(i),a.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),a.needsSwap){if(n){let o=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),l.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}To!==void 0&&(a instanceof To?n=!0:a instanceof Uc&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new ie);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,i=this._height*this._pixelRatio;this.renderTarget1.setSize(n,i),this.renderTarget2.setSize(n,i);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,i)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var Oc=class extends hn{constructor(e,t,n=null,i=null,r=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=i,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new ne}render(e,t,n){let i=e.autoClear;e.autoClear=!1;let r,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(r=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=i}};var Mm={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new ne(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var Zr=class s extends hn{constructor(e,t=1,n,i){super(),this.strength=t,this.radius=n,this.threshold=i,this.resolution=e!==void 0?new ie(e.x,e.y):new ie(256,256),this.clearColor=new ne(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new Mt(r,a,{type:ht,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let h=0;h<this.nMips;h++){let u=new Mt(r,a,{type:ht,depthBuffer:!1});u.texture.name="UnrealBloomPass.h"+h,u.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(u);let d=new Mt(r,a,{type:ht,depthBuffer:!1});d.texture.name="UnrealBloomPass.v"+h,d.texture.generateMipmaps=!1,this.renderTargetsVertical.push(d),r=Math.round(r/2),a=Math.round(a/2)}let o=Mm;this.highPassUniforms=Qn.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=i,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new ct({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let l=[6,10,14,18,22];r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let h=0;h<this.nMips;h++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[h])),this.separableBlurMaterials[h].uniforms.invSize.value=new ie(1/r,1/a),r=Math.round(r/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new I(1,1,1),new I(1,1,1),new I(1,1,1),new I(1,1,1),new I(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=Qn.clone(Kr.uniforms),this.blendMaterial=new ct({uniforms:this.copyUniforms,vertexShader:Kr.vertexShader,fragmentShader:Kr.fragmentShader,premultipliedAlpha:!0,blending:cn,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new ne,this._oldClearAlpha=1,this._basic=new Gt,this._fsQuad=new mi(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),i=Math.round(t/2);this.renderTargetBright.setSize(n,i);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,i),this.renderTargetsVertical[r].setSize(n,i),this.separableBlurMaterials[r].uniforms.invSize.value=new ie(1/n,1/i),n=Math.round(n/2),i=Math.round(i/2)}render(e,t,n,i,r){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();let a=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),r&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=n.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let o=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this._fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=o.texture,this.separableBlurMaterials[l].uniforms.direction.value=s.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[l]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=s.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[l]),e.clear(),this._fsQuad.render(e),o=this.renderTargetsVertical[l];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(n),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=a}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let a=0;a<e;a++)t.push(.39894*Math.exp(-.5*a*a/(n*n))/n);let i=[],r=[];for(let a=1;a<e;a+=2){let o=t[a],l=a+1<e?t[a+1]:0,c=o+l;i.push((a*o+(a+1)*l)/c),r.push(c)}return new ct({defines:{KERNEL_PAIRS:i.length},uniforms:{colorTexture:{value:null},invSize:{value:new ie(.5,.5)},direction:{value:new ie(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:i},gaussianWeights:{value:r}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new ct({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};Zr.BlurDirectionX=new ie(1,0);Zr.BlurDirectionY=new ie(0,1);var Eo={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};var Bc=class extends hn{constructor(){super(),this.isOutputPass=!0,this.uniforms=Qn.clone(Eo.uniforms),this.material=new Fr({name:Eo.name,uniforms:this.uniforms,vertexShader:Eo.vertexShader,fragmentShader:Eo.fragmentShader}),this._fsQuad=new mi(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},ke.getTransfer(this._outputColorSpace)===Qe&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===oo?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===lo?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===co?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Vs?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===uo?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===fo?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===ho&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var Ao={name:"BokehShader",defines:{DEPTH_PACKING:1,PERSPECTIVE_CAMERA:1},uniforms:{tColor:{value:null},tDepth:{value:null},focus:{value:1},aspect:{value:1},aperture:{value:.025},maxblur:{value:.01},nearClip:{value:1},farClip:{value:1e3}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		#include <common>

		varying vec2 vUv;

		uniform sampler2D tColor;
		uniform sampler2D tDepth;

		uniform float maxblur; // max blur amount
		uniform float aperture; // aperture - bigger values for shallower depth of field

		uniform float nearClip;
		uniform float farClip;

		uniform float focus;
		uniform float aspect;

		#include <packing>

		float getDepth( const in vec2 screenPosition ) {
			#if DEPTH_PACKING == 1
			return unpackRGBAToDepth( texture2D( tDepth, screenPosition ) );
			#else
			return texture2D( tDepth, screenPosition ).x;
			#endif
		}

		float getViewZ( const in float depth ) {
			#if PERSPECTIVE_CAMERA == 1
			return perspectiveDepthToViewZ( depth, nearClip, farClip );
			#else
			return orthographicDepthToViewZ( depth, nearClip, farClip );
			#endif
		}


		void main() {

			vec2 aspectcorrect = vec2( 1.0, aspect );

			float viewZ = getViewZ( getDepth( vUv ) );

			float factor = ( focus + viewZ ); // viewZ is <= 0, so this is a difference equation

			vec2 dofblur = vec2 ( clamp( factor * aperture, -maxblur, maxblur ) );

			vec2 dofblur9 = dofblur * 0.9;
			vec2 dofblur7 = dofblur * 0.7;
			vec2 dofblur4 = dofblur * 0.4;

			vec4 col = vec4( 0.0 );

			col += texture2D( tColor, vUv.xy );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,   0.4  ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.15,  0.37 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.29,  0.29 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.37,  0.15 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.40,  0.0  ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.37, -0.15 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.29, -0.29 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.15, -0.37 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,  -0.4  ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.15,  0.37 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29,  0.29 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.37,  0.15 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.4,   0.0  ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.37, -0.15 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29, -0.29 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.15, -0.37 ) * aspectcorrect ) * dofblur );

			col += texture2D( tColor, vUv.xy + ( vec2(  0.15,  0.37 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.37,  0.15 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.37, -0.15 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.15, -0.37 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.15,  0.37 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.37,  0.15 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.37, -0.15 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.15, -0.37 ) * aspectcorrect ) * dofblur9 );

			col += texture2D( tColor, vUv.xy + ( vec2(  0.29,  0.29 ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.40,  0.0  ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.29, -0.29 ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,  -0.4  ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29,  0.29 ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.4,   0.0  ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29, -0.29 ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,   0.4  ) * aspectcorrect ) * dofblur7 );

			col += texture2D( tColor, vUv.xy + ( vec2(  0.29,  0.29 ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.4,   0.0  ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.29, -0.29 ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,  -0.4  ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29,  0.29 ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.4,   0.0  ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29, -0.29 ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,   0.4  ) * aspectcorrect ) * dofblur4 );

			gl_FragColor = col / 41.0;
			gl_FragColor.a = 1.0;

		}`};var kc=class extends hn{constructor(e,t,n){super(),this.scene=e,this.camera=t;let i=n.focus!==void 0?n.focus:1,r=n.aperture!==void 0?n.aperture:.025,a=n.maxblur!==void 0?n.maxblur:1;this._renderTargetDepth=new Mt(1,1,{minFilter:vt,magFilter:vt,type:ht}),this._renderTargetDepth.texture.name="BokehPass.depth",this._materialDepth=new Or,this._materialDepth.depthPacking=xu,this._materialDepth.blending=Zn;let o=Qn.clone(Ao.uniforms);o.tDepth.value=this._renderTargetDepth.texture,o.focus.value=i,o.aspect.value=t.aspect,o.aperture.value=r,o.maxblur.value=a,o.nearClip.value=t.near,o.farClip.value=t.far,this.materialBokeh=new ct({defines:Object.assign({},Ao.defines),uniforms:o,vertexShader:Ao.vertexShader,fragmentShader:Ao.fragmentShader}),this.uniforms=o,this._fsQuad=new mi(this.materialBokeh),this._oldClearColor=new ne}render(e,t,n){this.scene.overrideMaterial=this._materialDepth,e.getClearColor(this._oldClearColor);let i=e.getClearAlpha(),r=e.autoClear;e.autoClear=!1,e.setClearColor(16777215),e.setClearAlpha(1),e.setRenderTarget(this._renderTargetDepth),e.clear(),e.render(this.scene,this.camera),this.uniforms.tColor.value=n.texture,this.uniforms.nearClip.value=this.camera.near,this.uniforms.farClip.value=this.camera.far,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),e.clear(),this._fsQuad.render(e)),this.scene.overrideMaterial=null,e.setClearColor(this._oldClearColor),e.setClearAlpha(i),e.autoClear=r}setSize(e,t){this.materialBokeh.uniforms.aspect.value=e/t,this._renderTargetDepth.setSize(e,t)}dispose(){this._renderTargetDepth.dispose(),this._materialDepth.dispose(),this.materialBokeh.dispose(),this._fsQuad.dispose()}};function zc(s,e=!1){let t=s[0].index!==null,n=new Set(Object.keys(s[0].attributes)),i=new Set(Object.keys(s[0].morphAttributes)),r={},a={},o=s[0].morphTargetsRelative,l=new tt;l.morphTargetsRelative=o;let c=0;for(let h=0;h<s.length;++h){let u=s[h],d=0,f=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let p in u.attributes){if(!n.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;r[p]===void 0&&(r[p]=[]),r[p].push(u.attributes[p]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let p in u.morphAttributes){if(!i.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(u.morphAttributes[p].length!==s[0].morphAttributes[p].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+p+'" morph attribute.'),null;a[p]===void 0&&(a[p]=[]),a[p].push(u.morphAttributes[p]),f++}if(f!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(e){let p;if(t)p=u.index.count;else if(u.attributes.position!==void 0)p=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,p,h),c+=p}}if(t){let h=0,u=[];for(let d=0;d<s.length;++d){let f=s[d].index;for(let p=0;p<f.count;++p)u.push(f.getX(p)+h);h+=s[d].attributes.position.count}l.setIndex(u)}for(let h in r){let u=Sm(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(let h in a){let u=a[h][0].length;if(u!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let d=0;d<u;++d){let f=[];for(let v=0;v<a[h].length;++v)f.push(a[h][v][d]);let p=Sm(f);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(p)}}}return l}function Sm(s){let e,t,n,i=-1,r=0;for(let c=0;c<s.length;++c){let h=s[c];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(i===-1&&(i=h.gpuType),i!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}let a=new e(r),o=new Je(a,t,n),l=0;for(let c=0;c<s.length;++c){let h=s[c];if(h.isInterleavedBufferAttribute){let u=l/t;for(let d=0,f=h.count;d<f;d++)for(let p=0;p<t;p++){let v=h.getComponent(d,p);o.setComponent(d+u,p,v)}}else a.set(h.array,l);l+=h.count*t}return i!==void 0&&(o.gpuType=i),o}function Tm(s,e=1e-4){e=Math.max(e,Number.EPSILON);let t={},n=s.getIndex(),i=s.getAttribute("position"),r=n?n.count:i.count,a=0,o=Object.keys(s.attributes),l=[],c=new Map,h=[],u=["getX","getY","getZ","getW"],d=e*.5,f=Math.log10(1/e),p=Math.pow(10,f),v=d*p;for(let m=0;m<r;m++){let b=n?n.getX(m):m,w="";for(let y=0,S=o.length;y<S;y++){let M=o[y],x=s.getAttribute(M),_=x.itemSize;for(let R=0;R<_;R++)w+=`${Math.trunc(x[u[R]](b)*p+v)},`}w in t?h.push(t[w]):(l.push(b),t[w]=a,h.push(a),a++)}let g=s.clone();for(let m in s.attributes)g.setAttribute(m,wm(s.attributes[m],l,c));for(let m in s.morphAttributes)g.morphAttributes[m]=s.morphAttributes[m].map(b=>wm(b,l,c));return g.setIndex(h),g}function Gu(s,e){if(e===gu)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),s;if(e===Xr||e===_o){let t=s.getIndex();if(t===null){let r=[],a=s.getAttribute("position");if(a!==void 0){for(let o=0;o<a.count;o++)r.push(o);s.setIndex(r),t=s.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),s}let n=t.count-2,i=[];if(e===Xr)for(let r=1;r<=n;r++)i.push(t.getX(0)),i.push(t.getX(r)),i.push(t.getX(r+1));else for(let r=0;r<n;r++)r%2===0?(i.push(t.getX(r)),i.push(t.getX(r+1)),i.push(t.getX(r+2))):(i.push(t.getX(r+2)),i.push(t.getX(r+1)),i.push(t.getX(r)));return i.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),s.setIndex(i),s.clearGroups(),s}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),s}function wm(s,e,t=new Map){let n=s.isInterleavedBufferAttribute,i=n?s.data:s,r=n?i.stride:s.itemSize,a=n?t.get(i):void 0;if(a===void 0){let l=new i.array.constructor(e.length*r);for(let c=0;c<e.length;c++)for(let h=0;h<r;h++)l[c*r+h]=i.array[e[c]*r+h];a=n?new i.constructor(l,r,i.meshPerAttribute):new s.constructor(l,s.itemSize,s.normalized,s.meshPerAttribute),a.setUsage(i.usage),n&&t.set(i,a)}let o=n?new s.constructor(a,s.itemSize,s.offset,s.normalized):a;return o.name=s.name,n||(o.gpuType=s.gpuType),o}function Em(s){let e=new Map,t=new Map,n=s.clone();return Am(s,n,function(i,r){e.set(r,i),t.set(i,r)}),n.traverse(function(i){if(!i.isSkinnedMesh)return;let r=i,a=e.get(i),o=a.skeleton.bones;r.skeleton=a.skeleton.clone(),r.bindMatrix.copy(a.bindMatrix),r.skeleton.bones=o.map(function(l){return t.get(l)}),r.bind(r.skeleton,r.bindMatrix)}),n}function Am(s,e,t){t(s,e);for(let n=0;n<s.children.length;n++)Am(s.children[n],e.children[n],t)}var Hc=class extends Kn{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Zu(t)}),this.register(function(t){return new Ju(t)}),this.register(function(t){return new ju(t)}),this.register(function(t){return new od(t)}),this.register(function(t){return new ld(t)}),this.register(function(t){return new cd(t)}),this.register(function(t){return new ed(t)}),this.register(function(t){return new td(t)}),this.register(function(t){return new nd(t)}),this.register(function(t){return new id(t)}),this.register(function(t){return new Ku(t)}),this.register(function(t){return new sd(t)}),this.register(function(t){return new Qu(t)}),this.register(function(t){return new ad(t)}),this.register(function(t){return new rd(t)}),this.register(function(t){return new Yu(t)}),this.register(function(t){return new Vc(t,Xe.EXT_MESHOPT_COMPRESSION)}),this.register(function(t){return new Vc(t,Xe.KHR_MESHOPT_COMPRESSION)}),this.register(function(t){return new hd(t)})}load(e,t,n,i){let r=this,a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){let c=Bi.extractUrlBase(e);a=Bi.resolveURL(c,this.path)}else a=Bi.extractUrlBase(e);this.manager.itemStart(e);let o=function(c){i?i(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new Us(this.manager);l.setPriority(this.priority),l.setCache(this.cache),l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,a,function(h){t(h),r.manager.itemEnd(e)},o)}catch(h){o(h)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,i){let r,a={},o={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===Lm){try{a[Xe.KHR_BINARY_GLTF]=new ud(e)}catch(u){i&&i(u);return}r=JSON.parse(a[Xe.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){i&&i(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new vd(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let u=this.pluginCallbacks[h](c);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[u.name]=u,a[u.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){let u=r.extensionsUsed[h],d=r.extensionsRequired||[];switch(u){case Xe.KHR_MATERIALS_UNLIT:a[u]=new $u;break;case Xe.KHR_DRACO_MESH_COMPRESSION:a[u]=new dd(r,this.dracoLoader);break;case Xe.KHR_TEXTURE_TRANSFORM:a[u]=new fd;break;case Xe.KHR_MESH_QUANTIZATION:a[u]=new pd;break;default:d.indexOf(u)>=0&&o[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}c.setExtensions(a),c.setPlugins(o),c.parse(n,i)}parseAsync(e,t){let n=this;return new Promise(function(i,r){n.parse(e,t,i,r)})}};function Tb(){let s={};return{get:function(e){return s[e]},add:function(e,t){s[e]=t},remove:function(e){delete s[e]},removeAll:function(){s={}}}}function St(s,e,t){let n=s.json.materials[e];return n.extensions&&n.extensions[t]?n.extensions[t]:null}var Xe={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},Yu=class{constructor(e){this.parser=e,this.name=Xe.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,i=t.length;n<i;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,i=t.cache.get(n);if(i)return i;let r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],c,h=new ne(16777215);l.color!==void 0&&h.setRGB(l.color[0],l.color[1],l.color[2],qt);let u=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new ks(h),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new Bs(h),c.distance=u;break;case"spot":c=new so(h),c.distance=u,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),gi(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),i=Promise.resolve(c),t.cache.add(n,i),i}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],o=(r.extensions&&r.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(l){return n._getNodeRef(t.cache,o,l)})}},$u=class{constructor(){this.name=Xe.KHR_MATERIALS_UNLIT}getMaterialType(){return Gt}extendParams(e,t,n){let i=[];e.color=new ne(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let a=r.baseColorFactor;e.color.setRGB(a[0],a[1],a[2],qt),e.opacity=a[3]}r.baseColorTexture!==void 0&&i.push(n.assignTexture(e,"map",r.baseColorTexture,Tt))}return Promise.all(i)}},Ku=class{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=St(this.parser,e,this.name);return n===null||n.emissiveStrength!==void 0&&(t.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},Zu=class{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return St(this.parser,e,this.name)!==null?Yt:null}extendMaterialParams(e,t){let n=St(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(n.clearcoatFactor!==void 0&&(t.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&i.push(this.parser.assignTexture(t,"clearcoatMap",n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&i.push(this.parser.assignTexture(t,"clearcoatRoughnessMap",n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(i.push(this.parser.assignTexture(t,"clearcoatNormalMap",n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let r=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new ie(r,r)}return Promise.all(i)}},Ju=class{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return St(this.parser,e,this.name)!==null?Yt:null}extendMaterialParams(e,t){let n=St(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return t.diffuseRoughness=n.diffuseRoughnessFactor!==void 0?n.diffuseRoughnessFactor:0,n.diffuseRoughnessTexture!==void 0&&i.push(this.parser.assignTexture(t,"diffuseRoughnessMap",n.diffuseRoughnessTexture)),Promise.all(i)}},ju=class{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_DISPERSION}getMaterialType(e){return St(this.parser,e,this.name)!==null?Yt:null}extendMaterialParams(e,t){let n=St(this.parser,e,this.name);return n===null||(t.dispersion=n.dispersion!==void 0?n.dispersion:0),Promise.resolve()}},Qu=class{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return St(this.parser,e,this.name)!==null?Yt:null}extendMaterialParams(e,t){let n=St(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return n.iridescenceFactor!==void 0&&(t.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&i.push(this.parser.assignTexture(t,"iridescenceMap",n.iridescenceTexture)),n.iridescenceIor!==void 0&&(t.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&i.push(this.parser.assignTexture(t,"iridescenceThicknessMap",n.iridescenceThicknessTexture)),Promise.all(i)}},ed=class{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_SHEEN}getMaterialType(e){return St(this.parser,e,this.name)!==null?Yt:null}extendMaterialParams(e,t){let n=St(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(t.sheenColor=new ne(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let r=n.sheenColorFactor;t.sheenColor.setRGB(r[0],r[1],r[2],qt)}return n.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&i.push(this.parser.assignTexture(t,"sheenColorMap",n.sheenColorTexture,Tt)),n.sheenRoughnessTexture!==void 0&&i.push(this.parser.assignTexture(t,"sheenRoughnessMap",n.sheenRoughnessTexture)),Promise.all(i)}},td=class{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return St(this.parser,e,this.name)!==null?Yt:null}extendMaterialParams(e,t){let n=St(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return n.transmissionFactor!==void 0&&(t.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&i.push(this.parser.assignTexture(t,"transmissionMap",n.transmissionTexture)),Promise.all(i)}},nd=class{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_VOLUME}getMaterialType(e){return St(this.parser,e,this.name)!==null?Yt:null}extendMaterialParams(e,t){let n=St(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];t.thickness=n.thicknessFactor!==void 0?n.thicknessFactor:0,n.thicknessTexture!==void 0&&i.push(this.parser.assignTexture(t,"thicknessMap",n.thicknessTexture)),t.attenuationDistance=n.attenuationDistance||1/0;let r=n.attenuationColor||[1,1,1];return t.attenuationColor=new ne().setRGB(r[0],r[1],r[2],qt),Promise.all(i)}},id=class{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_IOR}getMaterialType(e){return St(this.parser,e,this.name)!==null?Yt:null}extendMaterialParams(e,t){let n=St(this.parser,e,this.name);return n===null||(t.ior=n.ior!==void 0?n.ior:1.5,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},sd=class{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_SPECULAR}getMaterialType(e){return St(this.parser,e,this.name)!==null?Yt:null}extendMaterialParams(e,t){let n=St(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];t.specularIntensity=n.specularFactor!==void 0?n.specularFactor:1,n.specularTexture!==void 0&&i.push(this.parser.assignTexture(t,"specularIntensityMap",n.specularTexture));let r=n.specularColorFactor||[1,1,1];return t.specularColor=new ne().setRGB(r[0],r[1],r[2],qt),n.specularColorTexture!==void 0&&i.push(this.parser.assignTexture(t,"specularColorMap",n.specularColorTexture,Tt)),Promise.all(i)}},rd=class{constructor(e){this.parser=e,this.name=Xe.EXT_MATERIALS_BUMP}getMaterialType(e){return St(this.parser,e,this.name)!==null?Yt:null}extendMaterialParams(e,t){let n=St(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return t.bumpScale=n.bumpFactor!==void 0?n.bumpFactor:1,n.bumpTexture!==void 0&&i.push(this.parser.assignTexture(t,"bumpMap",n.bumpTexture)),Promise.all(i)}},ad=class{constructor(e){this.parser=e,this.name=Xe.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return St(this.parser,e,this.name)!==null?Yt:null}extendMaterialParams(e,t){let n=St(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return n.anisotropyStrength!==void 0&&(t.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(t.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&i.push(this.parser.assignTexture(t,"anisotropyMap",n.anisotropyTexture)),Promise.all(i)}},od=class{constructor(e){this.parser=e,this.name=Xe.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,i=n.textures[e];if(!i.extensions||!i.extensions[this.name])return null;let r=i.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,a)}},ld=class{constructor(e){this.parser=e,this.name=Xe.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,i=n.json,r=i.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=i.images[a.source],l=n.textureLoader;if(o.uri){let c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return n.loadTextureImage(e,a.source,l)}},cd=class{constructor(e){this.parser=e,this.name=Xe.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,i=n.json,r=i.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=i.images[a.source],l=n.textureLoader;if(o.uri){let c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return n.loadTextureImage(e,a.source,l)}},Vc=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let i=n.extensions[this.name],r=this.parser.getDependency("buffer",i.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(o){let l=i.byteOffset||0,c=i.byteLength||0,h=i.count,u=i.byteStride,d=new Uint8Array(o,l,c);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(h,u,d,i.mode,i.filter).then(function(f){return f.buffer}):a.ready.then(function(){let f=new ArrayBuffer(h*u);return a.decodeGltfBuffer(new Uint8Array(f),h,u,d,i.mode,i.filter),f})})}else return null}},hd=class{constructor(e){this.name=Xe.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let i=t.meshes[n.mesh];for(let c of i.primitives)if(c.mode!==Hn.TRIANGLES&&c.mode!==Hn.TRIANGLE_STRIP&&c.mode!==Hn.TRIANGLE_FAN&&c.mode!==void 0)return null;let a=n.extensions[this.name].attributes,o=[],l={};for(let c in a)o.push(this.parser.getDependency("accessor",a[c]).then(h=>(l[c]=h,l[c])));return o.length<1?null:(o.push(this.parser.createNodeMesh(e)),Promise.all(o).then(c=>{let h=c.pop(),u=h.isGroup?h.children:[h],d=c[0].count,f=[];for(let p of u){let v=new Pe,g=new I,m=new Vt,b=new I(1,1,1),w=new wn(p.geometry,p.material,d);for(let S=0;S<d;S++)l.TRANSLATION&&g.fromBufferAttribute(l.TRANSLATION,S),l.ROTATION&&m.fromBufferAttribute(l.ROTATION,S),l.SCALE&&b.fromBufferAttribute(l.SCALE,S),w.setMatrixAt(S,v.compose(g,m,b));let y=null;for(let S in l)if(S==="_COLOR_0"){let M=l[S];w.instanceColor=new On(M.array,M.itemSize,M.normalized)}else if(S!=="TRANSLATION"&&S!=="ROTATION"&&S!=="SCALE"){if(y===null){let x=w.geometry;y=new tt,y.name=x.name;for(let _ in x.attributes)y.setAttribute(_,x.attributes[_]);for(let _ in x.morphAttributes)y.morphAttributes[_]=x.morphAttributes[_];x.index!==null&&y.setIndex(x.index),y.morphTargetsRelative=x.morphTargetsRelative;for(let _ of x.groups)y.addGroup(_.start,_.count,_.materialIndex);x.boundingBox!==null&&(y.boundingBox=x.boundingBox.clone()),x.boundingSphere!==null&&(y.boundingSphere=x.boundingSphere.clone()),y.drawRange.start=x.drawRange.start,y.drawRange.count=x.drawRange.count,y.userData=Object.assign({},x.userData),w.geometry=y}let M=l[S];y.setAttribute(S,new On(M.array,M.itemSize,M.normalized))}rt.prototype.copy.call(w,p),this.parser.assignFinalMaterial(w),f.push(w)}return h.isGroup?(h.clear(),h.add(...f),h):f[0]}))}},Lm="glTF",Ro=12,Rm={JSON:1313821514,BIN:5130562},ud=class{constructor(e){this.name=Xe.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,Ro),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==Lm)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let i=this.header.length-Ro,r=new DataView(e,Ro),a=0;for(;a<i;){let o=r.getUint32(a,!0);a+=4;let l=r.getUint32(a,!0);if(a+=4,l===Rm.JSON){let c=new Uint8Array(e,Ro+a,o);this.content=n.decode(c)}else if(l===Rm.BIN){let c=Ro+a;this.body=e.slice(c,c+o)}a+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},dd=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=Xe.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,i=this.dracoLoader,r=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},l={},c={};for(let h in a){let u=gd[h]||h.toLowerCase();o[u]=a[h]}for(let h in e.attributes){let u=gd[h]||h.toLowerCase();if(a[h]!==void 0){let d=n.accessors[e.attributes[h]],f=Jr[d.componentType];c[u]=f.name,l[u]=d.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(u,d){i.decodeDracoFile(h,function(f){for(let p in f.attributes){let v=f.attributes[p],g=l[p];g!==void 0&&(v.normalized=g)}u(f)},o,c,qt,d)})})}},fd=class{constructor(){this.name=Xe.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let n=Math.cos(e.rotation),i=Math.sin(e.rotation);e.matrix.set(e.repeat.x*n,e.repeat.y*i,e.offset.x,-e.repeat.x*i,e.repeat.y*n,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},pd=class{constructor(){this.name=Xe.KHR_MESH_QUANTIZATION}},Gc=class extends hi{constructor(e,t,n,i){super(e,t,n,i)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=e*i*3+i;for(let a=0;a!==i;a++)t[a]=n[r+a];return t}interpolate_(e,t,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=o*2,c=o*3,h=i-t,u=(n-t)/h,d=u*u,f=d*u,p=e*c,v=p-c,g=-2*f+3*d,m=f-d,b=1-g,w=m-d+u;for(let y=0;y!==o;y++){let S=a[v+y+o],M=a[v+y+l]*h,x=a[p+y+o],_=a[p+y]*h;r[y]=b*S+w*M+g*x+m*_}return r}},Eb=new Vt,md=class extends Gc{interpolate_(e,t,n,i){let r=super.interpolate_(e,t,n,i);return Eb.fromArray(r).normalize().toArray(r),r}},Hn={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},Jr={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Cm={9728:vt,9729:pt,9984:Gl,9985:Gr,9986:Ws,9987:En},Im={33071:fn,33648:Mr,10497:ri},Wu={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},gd={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},us={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},Ab={CUBICSPLINE:void 0,LINEAR:Es,STEP:Ts},Xu={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function Rb(s){return s.DefaultMaterial===void 0&&(s.DefaultMaterial=new dt({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:ui})),s.DefaultMaterial}function Ks(s,e,t){for(let n in t.extensions)s[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function gi(s,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(s.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function Cb(s,e,t){let n=!1,i=!1,r=!1;for(let c=0,h=e.length;c<h;c++){let u=e[c];if(u.POSITION!==void 0&&(n=!0),u.NORMAL!==void 0&&(i=!0),u.COLOR_0!==void 0&&(r=!0),n&&i&&r)break}if(!n&&!i&&!r)return Promise.resolve(s);let a=[],o=[],l=[];for(let c=0,h=e.length;c<h;c++){let u=e[c];if(n){let d=u.POSITION!==void 0?t.getDependency("accessor",u.POSITION):s.attributes.position;a.push(d)}if(i){let d=u.NORMAL!==void 0?t.getDependency("accessor",u.NORMAL):s.attributes.normal;o.push(d)}if(r){let d=u.COLOR_0!==void 0?t.getDependency("accessor",u.COLOR_0):s.attributes.color;l.push(d)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l)]).then(function(c){let h=c[0],u=c[1],d=c[2];return n&&(s.morphAttributes.position=h),i&&(s.morphAttributes.normal=u),r&&(s.morphAttributes.color=d),s.morphTargetsRelative=!0,s})}function Ib(s,e){if(s.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)s.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(s.morphTargetInfluences.length===t.length){s.morphTargetDictionary={};for(let n=0,i=t.length;n<i;n++)s.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function Pb(s){let e,t=s.extensions&&s.extensions[Xe.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+qu(t.attributes):e=s.indices+":"+qu(s.attributes)+":"+s.mode,s.targets!==void 0)for(let n=0,i=s.targets.length;n<i;n++)e+=":"+qu(s.targets[n]);return e}function qu(s){let e="",t=Object.keys(s).sort();for(let n=0,i=t.length;n<i;n++)e+=t[n]+":"+s[t[n]]+";";return e}function xd(s){switch(s){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function Lb(s){return s.search(/\.jpe?g($|\?)/i)>0||s.search(/^data\:image\/jpeg/)===0?"image/jpeg":s.search(/\.webp($|\?)/i)>0||s.search(/^data\:image\/webp/)===0?"image/webp":s.search(/\.ktx2($|\?)/i)>0||s.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var Db=new Pe,vd=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new Tb,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,i=-1,r=!1,a=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let o=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(o)===!0;let l=o.match(/Version\/(\d+)/);i=n&&l?parseInt(l[1],10):-1,r=o.indexOf("Firefox")>-1,a=r?o.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&i<17||r&&a<98?(this.textureLoader=new Fs(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new ro(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Us(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,i=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(a){let o={scene:a[0][i.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:i.asset,parser:n,userData:{}};return Ks(r,o,i),gi(o,i),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(o)})).then(function(){for(let l of o.scenes)l.updateMatrixWorld();e(o)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let i=0,r=t.length;i<r;i++){let a=t[i].joints;for(let o=0,l=a.length;o<l;o++)e[a[o]].isBone=!0}for(let i=0,r=e.length;i<r;i++){let a=e[i];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(n[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let i=n.clone(),r=(a,o)=>{let l=this.associations.get(a);l!=null&&this.associations.set(o,l);for(let[c,h]of a.children.entries())r(h,o.children[c])};return r(n,i),i.name+="_instance_"+e.uses[t]++,i}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let i=e(t[n]);if(i)return i}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let i=0;i<t.length;i++){let r=e(t[i]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,i=this.cache.get(n);if(!i){switch(e){case"scene":i=this.loadScene(t);break;case"node":i=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":i=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":i=this.loadAccessor(t);break;case"bufferView":i=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":i=this.loadBuffer(t);break;case"material":i=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":i=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":i=this.loadSkin(t);break;case"animation":i=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":i=this.loadCamera(t);break;default:if(i=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!i)throw new Error("Unknown type: "+e);break}this.cache.add(n,i)}return i}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,i=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(i.map(function(r,a){return n.getDependency(e,a)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[Xe.KHR_BINARY_GLTF].body);let i=this.options;return new Promise(function(r,a){n.load(Bi.resolveURL(t.uri,i.path),r,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let i=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+i)})}loadAccessor(e){let t=this,n=this.json,i=this.json.accessors[e];if(i.bufferView===void 0&&i.sparse===void 0){let a=Wu[i.type],o=Jr[i.componentType],l=i.normalized===!0,c=new o(i.count*a);return Promise.resolve(new Je(c,a,l))}let r=[];return i.bufferView!==void 0?r.push(this.getDependency("bufferView",i.bufferView)):r.push(null),i.sparse!==void 0&&(r.push(this.getDependency("bufferView",i.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",i.sparse.values.bufferView))),Promise.all(r).then(function(a){let o=a[0],l=Wu[i.type],c=Jr[i.componentType],h=c.BYTES_PER_ELEMENT,u=h*l,d=i.byteOffset||0,f=i.bufferView!==void 0?n.bufferViews[i.bufferView].byteStride:void 0,p=i.normalized===!0,v,g;if(f&&f!==u){let m=Math.floor(d/f),b="InterleavedBuffer:"+i.bufferView+":"+i.componentType+":"+m+":"+i.count,w=t.cache.get(b);w||(v=new c(o,m*f,i.count*f/h),w=new Rs(v,f/h),t.cache.add(b,w)),g=new ts(w,l,d%f/h,p)}else o===null?v=new c(i.count*l):v=new c(o,d,i.count*l),g=new Je(v,l,p);if(i.sparse!==void 0){let m=Wu.SCALAR,b=Jr[i.sparse.indices.componentType],w=i.sparse.indices.byteOffset||0,y=i.sparse.values.byteOffset||0,S=new b(a[1],w,i.sparse.count*m),M=new c(a[2],y,i.sparse.count*l);o!==null&&(g=new Je(g.array.slice(),g.itemSize,g.normalized)),g.normalized=!1;for(let x=0,_=S.length;x<_;x++){let R=S[x];if(g.setX(R,M[x*l]),l>=2&&g.setY(R,M[x*l+1]),l>=3&&g.setZ(R,M[x*l+2]),l>=4&&g.setW(R,M[x*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}g.normalized=p}return g})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,a=t.images[r],o=this.textureLoader;if(a.uri){let l=n.manager.getHandler(a.uri);l!==null&&(o=l)}return this.loadTextureImage(e,r,o)}loadTextureImage(e,t,n){let i=this,r=this.json,a=r.textures[e],o=r.images[t],l=(o.uri||o.bufferView)+":"+a.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(t,n).then(function(h){h.flipY=!1,h.name=a.name||o.name||"",h.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(h.name=o.uri);let d=(r.samplers||{})[a.sampler]||{};return h.magFilter=Cm[d.magFilter]||pt,h.minFilter=Cm[d.minFilter]||En,h.wrapS=Im[d.wrapS]||ri,h.wrapT=Im[d.wrapT]||ri,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==vt&&h.minFilter!==pt,i.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){let n=this,i=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(d=>d.clone());let a=i.images[e],o=self.URL||self.webkitURL,l=a.uri||"",c=!1,h;if(t.isKTX2Loader===!0&&a.bufferView!==void 0)h=n.getDependency("bufferView",a.bufferView).then(function(d){return new Promise(function(f,p){t.parse(d,f,p)})});else{if(a.bufferView!==void 0)l=n.getDependency("bufferView",a.bufferView).then(function(d){c=!0;let f=new Blob([d],{type:a.mimeType});return l=o.createObjectURL(f),l});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");h=Promise.resolve(l).then(function(d){return new Promise(function(f,p){let v=f;t.isImageBitmapLoader===!0&&(v=function(g){let m=new Lt(g);m.needsUpdate=!0,f(m)}),t.load(Bi.resolveURL(d,r.path),v,void 0,p)})})}let u=h.then(function(d){return c===!0&&o.revokeObjectURL(l),gi(d,a),d.userData.mimeType=a.mimeType||Lb(a.uri),d}).catch(function(d){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),d});return this.sourceCache[e]=u,u}assignTexture(e,t,n,i){let r=this;return this.getDependency("texture",n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),r.extensions[Xe.KHR_TEXTURE_TRANSFORM]){let o=n.extensions!==void 0?n.extensions[Xe.KHR_TEXTURE_TRANSFORM]:void 0;if(o){let l=r.associations.get(a);a=r.extensions[Xe.KHR_TEXTURE_TRANSFORM].extendTexture(a,o),r.associations.set(a,l)}}return i!==void 0&&(a.colorSpace=i),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,n=e.material,i=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let o="PointsMaterial:"+n.uuid,l=this.cache.get(o);l||(l=new Pr,ln.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(o,l)),n=l}else if(e.isLine){let o="LineBasicMaterial:"+n.uuid,l=this.cache.get(o);l||(l=new Ir,ln.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(o,l)),n=l}if(i||r||a){let o="ClonedMaterial:"+n.uuid+":";i&&(o+="derivative-tangents:"),r&&(o+="vertex-colors:"),a&&(o+="flat-shading:");let l=this.cache.get(o);l||(l=n.clone(),r&&(l.vertexColors=!0),a&&(l.flatShading=!0),i&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(o,l),this.associations.set(l,this.associations.get(n))),n=l}e.material=n}getMaterialType(){return dt}loadMaterial(e){let t=this,n=this.json,i=this.extensions,r=n.materials[e],a,o={},l=r.extensions||{},c=[];if(l[Xe.KHR_MATERIALS_UNLIT]){let u=i[Xe.KHR_MATERIALS_UNLIT];a=u.getMaterialType(),c.push(u.extendParams(o,r,t))}else{let u=r.pbrMetallicRoughness||{};if(o.color=new ne(1,1,1),o.opacity=1,Array.isArray(u.baseColorFactor)){let d=u.baseColorFactor;o.color.setRGB(d[0],d[1],d[2],qt),o.opacity=d[3]}u.baseColorTexture!==void 0&&c.push(t.assignTexture(o,"map",u.baseColorTexture,Tt)),o.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,o.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(o,"metalnessMap",u.metallicRoughnessTexture)),c.push(t.assignTexture(o,"roughnessMap",u.metallicRoughnessTexture))),a=this._invokeOne(function(d){return d.getMaterialType&&d.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(d){return d.extendMaterialParams&&d.extendMaterialParams(e,o)})))}r.doubleSided===!0&&(o.side=mt);let h=r.alphaMode||Xu.OPAQUE;if(h===Xu.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,h===Xu.MASK&&(o.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&a!==Gt&&(c.push(t.assignTexture(o,"normalMap",r.normalTexture)),o.normalScale=new ie(1,1),r.normalTexture.scale!==void 0)){let u=r.normalTexture.scale;o.normalScale.set(u,u)}if(r.occlusionTexture!==void 0&&a!==Gt&&(c.push(t.assignTexture(o,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&a!==Gt){let u=r.emissiveFactor;o.emissive=new ne().setRGB(u[0],u[1],u[2],qt)}return r.emissiveTexture!==void 0&&a!==Gt&&c.push(t.assignTexture(o,"emissiveMap",r.emissiveTexture,Tt)),Promise.all(c).then(function(){let u=new a(o);return r.name&&(u.name=r.name),gi(u,r),t.associations.set(u,{materials:e}),r.extensions&&Ks(i,u,r),u})}createUniqueName(e){let t=lt.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,i=this.primitiveCache;function r(o){return n[Xe.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(l){return Pm(l,o,t)})}let a=[];for(let o=0,l=e.length;o<l;o++){let c=e[o],h=Pb(c),u=i[h];if(u)a.push(u.promise);else{let d;c.extensions&&c.extensions[Xe.KHR_DRACO_MESH_COMPRESSION]?d=r(c):d=Pm(new tt,c,t),c.mode===Hn.TRIANGLE_STRIP?d=d.then(f=>Gu(f,_o)):c.mode===Hn.TRIANGLE_FAN&&(d=d.then(f=>Gu(f,Xr))),i[h]={primitive:c,promise:d},a.push(d)}}return Promise.all(a)}loadMesh(e){let t=this,n=this.json,i=this.extensions,r=n.meshes[e],a=r.primitives,o=[];for(let l=0,c=a.length;l<c;l++){let h=a[l].material===void 0?Rb(this.cache):this.getDependency("material",a[l].material);o.push(h)}return o.push(t.loadGeometries(a)),Promise.all(o).then(async function(l){let c=l.slice(0,l.length-1),h=l[l.length-1],u=[];for(let f=0,p=h.length;f<p;f++){let v=h[f],g=a[f],m,b=c[f];if(g.mode===Hn.TRIANGLES||g.mode===Hn.TRIANGLE_STRIP||g.mode===Hn.TRIANGLE_FAN||g.mode===void 0){let w=r.isSkinnedMesh===!0,y=v.hasAttribute("skinIndex")&&v.hasAttribute("skinWeight");w&&y===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),m=w&&y?new Fa(v,b):new Ze(v,b),m.isSkinnedMesh===!0&&m.normalizeSkinWeights()}else if(g.mode===Hn.LINES)m=new Ba(v,b);else if(g.mode===Hn.LINE_STRIP)m=new Is(v,b);else if(g.mode===Hn.LINE_LOOP)m=new ka(v,b);else if(g.mode===Hn.POINTS)m=new Pi(v,b);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+g.mode);Object.keys(m.geometry.morphAttributes).length>0&&Ib(m,r),m.name=t.createUniqueName(r.name||"mesh_"+e),gi(m,r),g.extensions&&Ks(i,m,g),t.assignFinalMaterial(m),u.push(m)}for(let f=0,p=u.length;f<p;f++)t.associations.set(u[f],{meshes:e,primitives:f});if(u.length===1)return r.extensions&&Ks(i,u[0],r),u[0];let d=new en;r.extensions&&Ks(i,d,r),t.associations.set(d,{meshes:e});for(let f=0,p=u.length;f<p;f++)d.add(u[f]);return d})}loadCamera(e){let t,n=this.json.cameras[e],i=n[n.type];if(!i){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new Pt(Cc.radToDeg(i.yfov),i.aspectRatio||1,i.znear||1,i.zfar||2e6):n.type==="orthographic"&&(t=new Oi(-i.xmag,i.xmag,i.ymag,-i.ymag,i.znear,i.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),gi(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let i=0,r=t.joints.length;i<r;i++)n.push(this._loadNodeShallow(t.joints[i]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(i){let r=i.pop(),a=i,o=[],l=[];for(let c=0,h=a.length;c<h;c++){let u=a[c];if(u){o.push(u);let d=new Pe;r!==null&&d.fromArray(r.array,c*16),l.push(d)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new Oa(o,l)})}loadAnimation(e){let t=this.json,n=this,i=t.animations[e],r=i.name?i.name:"animation_"+e,a=[],o=[],l=[],c=[],h=[];for(let u=0,d=i.channels.length;u<d;u++){let f=i.channels[u],p=i.samplers[f.sampler],v=f.target,g=v.node,m=i.parameters!==void 0?i.parameters[p.input]:p.input,b=i.parameters!==void 0?i.parameters[p.output]:p.output;v.node!==void 0&&(a.push(this.getDependency("node",g)),o.push(this.getDependency("accessor",m)),l.push(this.getDependency("accessor",b)),c.push(p),h.push(v))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l),Promise.all(c),Promise.all(h)]).then(function(u){let d=u[0],f=u[1],p=u[2],v=u[3],g=u[4],m=[];for(let w=0,y=d.length;w<y;w++){let S=d[w],M=f[w],x=p[w],_=v[w],R=g[w];if(S===void 0)continue;S.updateMatrix&&S.updateMatrix();let T=n._createAnimationTracks(S,M,x,_,R);if(T)for(let C=0;C<T.length;C++)m.push(T[C])}let b=new eo(r,void 0,m);return gi(b,i),b})}createNodeMesh(e){let t=this.json,n=this,i=t.nodes[e];return i.mesh===void 0?null:n.getDependency("mesh",i.mesh).then(function(r){let a=n._getNodeRef(n.meshCache,i.mesh,r);return i.weights!==void 0&&a.traverse(function(o){if(o.isMesh)for(let l=0,c=i.weights.length;l<c;l++)o.morphTargetInfluences[l]=i.weights[l]}),a})}loadNode(e){let t=this.json,n=this,i=t.nodes[e],r=n._loadNodeShallow(e),a=[],o=i.children||[];for(let c=0,h=o.length;c<h;c++)a.push(n.getDependency("node",o[c]));let l=i.skin===void 0?Promise.resolve(null):n.getDependency("skin",i.skin);return Promise.all([r,Promise.all(a),l]).then(function(c){let h=c[0],u=c[1],d=c[2];d!==null&&h.traverse(function(f){f.isSkinnedMesh&&f.bind(d,Db)});for(let f=0,p=u.length;f<p;f++)h.add(u[f]);if(h.userData.pivot!==void 0&&u.length>0){let f=h.userData.pivot,p=u[0];h.pivot=new I().fromArray(f),h.position.x-=f[0],h.position.y-=f[1],h.position.z-=f[2],p.position.set(0,0,0),delete h.userData.pivot}return h})}_loadNodeShallow(e){let t=this.json,n=this.extensions,i=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],a=r.name?i.createUniqueName(r.name):"",o=[],l=i._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&o.push(l),r.camera!==void 0&&o.push(i.getDependency("camera",r.camera).then(function(c){return i._getNodeRef(i.cameraCache,r.camera,c)})),i._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){o.push(c)}),this.nodeCache[e]=Promise.all(o).then(function(c){let h;if(r.isBone===!0?h=new Cr:c.length>1?h=new en:c.length===1?h=c[0]:h=new rt,h!==c[0])for(let u=0,d=c.length;u<d;u++)h.add(c[u]);if(r.name&&(h.userData.name=r.name,h.name=a),gi(h,r),r.extensions&&Ks(n,h,r),r.matrix!==void 0){let u=new Pe;u.fromArray(r.matrix),h.applyMatrix4(u)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);if(!i.associations.has(h))i.associations.set(h,{});else if(r.mesh!==void 0&&i.meshCache.refs[r.mesh]>1){let u=i.associations.get(h);i.associations.set(h,{...u})}return i.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],i=this,r=new en;n.name&&(r.name=i.createUniqueName(n.name)),gi(r,n),n.extensions&&Ks(t,r,n);let a=n.nodes||[],o=[];for(let l=0,c=a.length;l<c;l++)o.push(i.getDependency("node",a[l]));return Promise.all(o).then(function(l){for(let h=0,u=l.length;h<u;h++){let d=l[h];d.parent!==null?r.add(Em(d)):r.add(d)}let c=h=>{let u=new Map;for(let[d,f]of i.associations)(d instanceof ln||d instanceof Lt)&&u.set(d,f);return h.traverse(d=>{let f=i.associations.get(d);f!=null&&u.set(d,f)}),u};return i.associations=c(r),r})}_createAnimationTracks(e,t,n,i,r){let a=[],o=e.name?e.name:e.uuid,l=[];function c(f){f.morphTargetInfluences&&l.push(f.name?f.name:f.uuid)}us[r.path]===us.weights?(c(e),e.isGroup&&e.children.forEach(c)):l.push(o);let h;switch(us[r.path]){case us.weights:h=Ni;break;case us.rotation:h=Ui;break;case us.translation:case us.scale:h=os;break;default:n.itemSize===1?h=Ni:h=os;break}let u=i.interpolation!==void 0?Ab[i.interpolation]:Es,d=this._getArrayFromAccessor(n);for(let f=0,p=l.length;f<p;f++){let v=new h(l[f]+"."+us[r.path],t.array,d,u);i.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(v),a.push(v)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=xd(t.constructor),i=new Float32Array(t.length);for(let r=0,a=t.length;r<a;r++)i[r]=t[r]*n;t=i}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let i=this instanceof Ui?md:Gc;return new i(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function Nb(s,e,t){let n=e.attributes,i=new Sn;if(n.POSITION!==void 0){let o=t.json.accessors[n.POSITION],l=o.min,c=o.max;if(l!==void 0&&c!==void 0){if(i.set(new I(l[0],l[1],l[2]),new I(c[0],c[1],c[2])),o.normalized){let h=xd(Jr[o.componentType]);i.min.multiplyScalar(h),i.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let o=new I,l=new I;for(let c=0,h=r.length;c<h;c++){let u=r[c];if(u.POSITION!==void 0){let d=t.json.accessors[u.POSITION],f=d.min,p=d.max;if(f!==void 0&&p!==void 0){if(l.setX(Math.max(Math.abs(f[0]),Math.abs(p[0]))),l.setY(Math.max(Math.abs(f[1]),Math.abs(p[1]))),l.setZ(Math.max(Math.abs(f[2]),Math.abs(p[2]))),d.normalized){let v=xd(Jr[d.componentType]);l.multiplyScalar(v)}o.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}i.expandByVector(o)}s.boundingBox=i;let a=new pn;i.getCenter(a.center),a.radius=i.min.distanceTo(i.max)/2,s.boundingSphere=a}function Pm(s,e,t){let n=e.attributes,i=[];function r(a,o){return t.getDependency("accessor",a).then(function(l){s.setAttribute(o,l)})}for(let a in n){let o=gd[a]||a.toLowerCase();o in s.attributes||i.push(r(n[a],o))}if(e.indices!==void 0&&!s.index){let a=t.getDependency("accessor",e.indices).then(function(o){s.setIndex(o)});i.push(a)}return ke.workingColorSpace!==qt&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${ke.workingColorSpace}" not supported.`),gi(s,e),Nb(s,e,t),Promise.all(i).then(function(){return e.targets!==void 0?Cb(s,e.targets,t):s})}var Wc=class extends to{constructor(e){super(e),this.type=ht}parse(e){let a=function(_,R){switch(_){case 1:throw new Error("THREE.HDRLoader: Read Error: "+(R||""));case 2:throw new Error("THREE.HDRLoader: Write Error: "+(R||""));case 3:throw new Error("THREE.HDRLoader: Bad File Format: "+(R||""));default:case 4:throw new Error("THREE.HDRLoader: Memory Error: "+(R||""))}},u=function(_,R,T){R=R||1024;let D=_.pos,O=-1,L=0,B="",k=String.fromCharCode.apply(null,new Uint16Array(_.subarray(D,D+128)));for(;0>(O=k.indexOf(`
`))&&L<R&&D<_.byteLength;)B+=k,L+=k.length,D+=128,k=String.fromCharCode.apply(null,new Uint16Array(_.subarray(D,D+128)));return-1<O?(T!==!1&&(_.pos+=L+O+1),B+k.slice(0,O)):!1},d=function(_){let R=/^#\?(\S+)/,T=/^\s*GAMMA\s*=\s*(\d+(\.\d+)?)\s*$/,C=/^\s*EXPOSURE\s*=\s*(\d+(\.\d+)?)\s*$/,D=/^\s*FORMAT=(\S+)\s*$/,O=/^\s*\-Y\s+(\d+)\s+\+X\s+(\d+)\s*$/,L={valid:0,string:"",comments:"",programtype:"RGBE",format:"",gamma:1,exposure:1,width:0,height:0},B,k;for((_.pos>=_.byteLength||!(B=u(_)))&&a(1,"no header found"),(k=B.match(R))||a(3,"bad initial token"),L.valid|=1,L.programtype=k[1],L.string+=B+`
`;B=u(_),B!==!1;){if(L.string+=B+`
`,B.charAt(0)==="#"){L.comments+=B+`
`;continue}if((k=B.match(T))&&(L.gamma=parseFloat(k[1])),(k=B.match(C))&&(L.exposure=parseFloat(k[1])),(k=B.match(D))&&(L.valid|=2,L.format=k[1]),(k=B.match(O))&&(L.valid|=4,L.height=parseInt(k[1],10),L.width=parseInt(k[2],10)),L.valid&2&&L.valid&4)break}return L.valid&2||a(3,"missing format specifier"),L.valid&4||a(3,"missing image size specifier"),L},f=function(_,R,T){let C=R;if(C<8||C>32767||_[0]!==2||_[1]!==2||_[2]&128)return new Uint8Array(_);C!==(_[2]<<8|_[3])&&a(3,"wrong scanline width");let D=new Uint8Array(4*R*T);D.length||a(4,"unable to allocate buffer space");let O=0,L=0,B=4*C,k=new Uint8Array(4),G=new Uint8Array(B),ee=T;for(;ee>0&&L<_.byteLength;){L+4>_.byteLength&&a(1),k[0]=_[L++],k[1]=_[L++],k[2]=_[L++],k[3]=_[L++],(k[0]!=2||k[1]!=2||(k[2]<<8|k[3])!=C)&&a(3,"bad rgbe scanline format");let X=0,Y;for(;X<B&&L<_.byteLength;){Y=_[L++];let ye=Y>128;if(ye&&(Y-=128),(Y===0||X+Y>B)&&a(3,"bad scanline data"),ye){let Ae=_[L++];for(let K=0;K<Y;K++)G[X++]=Ae}else G.set(_.subarray(L,L+Y),X),X+=Y,L+=Y}let Q=C;for(let ye=0;ye<Q;ye++){let Ae=0;D[O]=G[ye+Ae],Ae+=C,D[O+1]=G[ye+Ae],Ae+=C,D[O+2]=G[ye+Ae],Ae+=C,D[O+3]=G[ye+Ae],O+=4}ee--}return D},p=function(_,R,T,C){let D=_[R+3],O=Math.pow(2,D-128)/255;T[C+0]=_[R+0]*O,T[C+1]=_[R+1]*O,T[C+2]=_[R+2]*O,T[C+3]=1},v=function(_,R,T,C){let D=_[R+3],O=Math.pow(2,D-128)/255;T[C+0]=oi.toHalfFloat(Math.min(_[R+0]*O,65504)),T[C+1]=oi.toHalfFloat(Math.min(_[R+1]*O,65504)),T[C+2]=oi.toHalfFloat(Math.min(_[R+2]*O,65504)),T[C+3]=oi.toHalfFloat(1)},g=new Uint8Array(e);g.pos=0;let m=d(g),b=m.width,w=m.height,y=f(g.subarray(g.pos),b,w),S,M,x;switch(this.type){case tn:x=y.length/4;let _=new Float32Array(x*4);for(let T=0;T<x;T++)p(y,T*4,_,T*4);S=_,M=tn;break;case ht:x=y.length/4;let R=new Uint16Array(x*4);for(let T=0;T<x;T++)v(y,T*4,R,T*4);S=R,M=ht;break;default:throw new Error("THREE.HDRLoader: Unsupported type: "+this.type)}return{width:b,height:w,data:S,header:m.string,gamma:m.gamma,exposure:m.exposure,type:M,colorSpace:qt,minFilter:pt,magFilter:pt,generateMipmaps:!1,flipY:!0}}setDataType(e){return this.type=e,this}};var Ft={tex:{},models:{},hdr:null,env:null,sunDir:new I(.3,.85,-.4).normalize()},Ub={sand:"coast_sand_01",reef:"coral_ground_02",rock:"dark_rock",stone:"coral_fort_wall_01",snow:"snow_02",gravel:"aerial_rocks_02"},Fb={chest:"treasure_chest",boulder:"namaqualand_boulder_02",shell:"lambis_shell"};async function Dm(s,e){let t=[],n=0,i=()=>{n++,e(n/t.length)},r=new Fs,a=Math.min(8,s.capabilities.getMaxAnisotropy());for(let[u,d]of Object.entries(Ub)){Ft.tex[u]={};for(let[f,p]of[["d","diff"],["n","nor_gl"],["arm","arm"]])t.push(r.loadAsync(`assets/tex/${d}_${p}_1k.jpg`).then(v=>{v.wrapS=v.wrapT=ri,v.anisotropy=a,f==="d"&&(v.colorSpace=Tt),Ft.tex[u][f]=v,i()}))}let o=window.TIDEMAW_PACK;if(!o)throw new Error("assets/pack.js missing");let l=u=>{let d=atob(u),f=new Uint8Array(d.length);for(let p=0;p<d.length;p++)f[p]=d.charCodeAt(p);return f.buffer},c=()=>new Promise(u=>setTimeout(()=>{let d=new Wc,f=new li;d._applyTexData(f,d.parse(l(o.sky))),u(f)},0));t.push(c().then(u=>{u.mapping=Vr,Ft.hdr=u;let{data:d,width:f,height:p}=u.image,v=u.type===ht?oi.fromHalfFloat:x=>x,g=-1,m=0;for(let x=0;x<f*p;x+=1){let _=v(d[x*4])+v(d[x*4+1])+v(d[x*4+2]);_>g&&(g=_,m=x)}let b=(m%f+.5)/f,y=(1-(Math.floor(m/f)+.5)/p-.5)*Math.PI,S=(b-.5)*Math.PI*2;Ft.sunDir=new I(Math.cos(y)*Math.cos(S),Math.sin(y),Math.cos(y)*Math.sin(S)).normalize();let M=new Yr(s);Ft.env=M.fromEquirectangular(u).texture,M.dispose(),i()}));let h=new Hc;for(let[u,d]of Object.entries(Fb))t.push(h.parseAsync(l(o.models[d]),`assets/models/${d}/`).then(f=>{Ft.models[u]=f.scene,i()}));return await Promise.all(t),Ft}function yd(s){let e=null;return Ft.models[s].traverse(t=>{!e&&t.isMesh&&(e=t)}),e}function Um(){return typeof matchMedia=="function"&&matchMedia("(pointer: coarse)").matches||"ontouchstart"in window}function Nm(){let s=document,e=s.documentElement;if(s.fullscreenElement||s.webkitFullscreenElement)return;let t=e.requestFullscreen?e.requestFullscreen({navigationUI:"hide"}):e.webkitRequestFullscreen?e.webkitRequestFullscreen():null;Promise.resolve(t).then(()=>screen.orientation?.lock?.("landscape")).catch(()=>{})}var Xc=class{constructor(e){this.game=e;let t=this.input=e.input;t.touch=!0,t.ax=0,t.ay=0,document.body.classList.add("touch");let n=this.root=document.createElement("div");n.id="touch",n.innerHTML=`
      <div class="tc-stick"><div class="tc-knob"></div></div>
      <div class="tc-cluster" id="tc-cluster"></div>
      <button class="tc-btn tc-up" data-hold="Space" aria-label="Rise"><svg viewBox="0 0 24 24"><path d="M12 5l7 8h-4.5v6h-5v-6H5z"/></svg></button>
      <button class="tc-btn tc-down" data-hold="KeyC" aria-label="Dive"><svg viewBox="0 0 24 24"><path d="M12 19l-7-8h4.5V5h5v6H19z"/></svg></button>
      <button class="tc-btn tc-burst" data-hold="ShiftLeft" aria-label="Burst"><span>BURST</span></button>
      <button class="tc-btn tc-lock" data-tap="Tab" aria-label="Lock on"><span>LOCK</span></button>
      <button class="tc-btn tc-pause" data-act="pause" aria-label="Pause"><svg viewBox="0 0 24 24"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg></button>
      <button class="tc-btn tc-fs" data-act="fs" aria-label="Full screen"><svg viewBox="0 0 24 24"><path d="M4 9V4h5v2H6v3zm11-5h5v5h-2V6h-3zM4 15h2v3h3v2H4zm14 0h2v5h-5v-2h3z"/></svg></button>
      <button class="tc-btn tc-bank" data-hold="KeyX" aria-label="Bank haul"><span>HOLD TO BANK</span></button>`,document.body.appendChild(n),this.stick=n.querySelector(".tc-stick"),this.knob=n.querySelector(".tc-knob"),this.bank=n.querySelector(".tc-bank");let i=n.querySelector("#tc-cluster"),r={bite:"KeyJ",whip:"KeyE",dodge:"KeyQ",sonar:"KeyF",ability:"KeyR"};for(let[o,l]of Object.entries(e.hud.abEls))l.el.classList.add("tc-ab","tc-"+o),l.el.dataset.hold=r[o],i.appendChild(l.el);this.moveId=null,this.lookId=null,this.lookLast=null,this.origin=null,this.held=new Map,n.addEventListener("pointerdown",o=>this.down(o)),addEventListener("pointermove",o=>this.move(o),{passive:!1}),addEventListener("pointerup",o=>this.up(o)),addEventListener("pointercancel",o=>this.up(o)),n.addEventListener("contextmenu",o=>o.preventDefault()),document.addEventListener("touchmove",o=>{e.mode==="dive"&&o.preventDefault()},{passive:!1}),document.addEventListener("gesturestart",o=>o.preventDefault()),document.addEventListener("click",o=>{o.target.closest("#title, #d-dive, #results button, #pause [data-a=resume]")&&Nm()},!0);let a=()=>document.body.classList.toggle("fs",!!(document.fullscreenElement||document.webkitFullscreenElement));document.addEventListener("fullscreenchange",a),document.addEventListener("webkitfullscreenchange",a)}press(e){this.input.down.add(e),this.input.pressed.add(e)}release(e){this.input.down.delete(e)}down(e){e.preventDefault();let t=this.game;t.audio.init?.();let n=e.target.closest("[data-hold],[data-tap],[data-act]");if(n){if(n.classList.add("on"),n.dataset.act==="fs"){Nm(),setTimeout(()=>n.classList.remove("on"),120);return}if(n.dataset.act==="pause"){t.mode==="dive"&&t.setPaused(!0);return}if(n.dataset.tap){this.press(n.dataset.tap),setTimeout(()=>n.classList.remove("on"),120);return}this.press(n.dataset.hold),this.held.set(e.pointerId,{code:n.dataset.hold,el:n});try{n.setPointerCapture(e.pointerId)}catch{}return}if(e.clientX<innerWidth*.45){if(this.moveId!==null)return;this.moveId=e.pointerId,this.origin={x:e.clientX,y:e.clientY},this.stick.style.transform=`translate(${e.clientX}px, ${e.clientY}px)`,this.stick.classList.add("on"),this.knob.style.transform="translate(-50%, -50%)"}else this.lookId===null&&(this.lookId=e.pointerId,this.lookLast={x:e.clientX,y:e.clientY})}move(e){if(e.pointerId===this.moveId){e.preventDefault();let t=56,n=e.clientX-this.origin.x,i=e.clientY-this.origin.y,r=Math.hypot(n,i);if(r>t){let u=(r-t)/r;this.origin.x+=n*u,this.origin.y+=i*u,n*=t/r,i*=t/r,this.stick.style.transform=`translate(${this.origin.x}px, ${this.origin.y}px)`}this.knob.style.transform=`translate(calc(-50% + ${n}px), calc(-50% + ${i}px))`;let a=n/t,o=-i/t,l=Math.hypot(a,o),c=.12,h=l<c?0:(l-c)/(1-c)/l;this.input.ax=a*h,this.input.ay=o*h}else if(e.pointerId===this.lookId){e.preventDefault();let t=1.9;this.input.mdx+=(e.clientX-this.lookLast.x)*t,this.input.mdy+=(e.clientY-this.lookLast.y)*t,this.lookLast={x:e.clientX,y:e.clientY}}}up(e){let t=this.held.get(e.pointerId);t&&(this.release(t.code),t.el.classList.remove("on"),this.held.delete(e.pointerId)),e.pointerId===this.moveId&&(this.moveId=null,this.input.ax=0,this.input.ay=0,this.stick.classList.remove("on")),e.pointerId===this.lookId&&(this.lookId=null)}update(){let e=this.game,t=e.mode==="dive";if(this.root.classList.toggle("show",t),this.bank.classList.toggle("show",t&&e.inDen&&e.run&&e.run.leftDen),!t){for(let[,n]of this.held)this.release(n.code),n.el.classList.remove("on");this.held.clear(),this.moveId=null,this.lookId=null,this.input.ax=0,this.input.ay=0,this.stick.classList.remove("on")}}};function xn(s){return function(){s|=0,s=s+1831565813|0;let e=Math.imul(s^s>>>15,1|s);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}var Ob=.5*(Math.sqrt(3)-1),Co=(3-Math.sqrt(3))/6,_d=[[1,1],[-1,1],[1,-1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]];function Io(s=1){let e=xn(s),t=new Uint8Array(256);for(let i=0;i<256;i++)t[i]=i;for(let i=255;i>0;i--){let r=e()*(i+1)|0,a=t[i];t[i]=t[r],t[r]=a}let n=new Uint8Array(512);for(let i=0;i<512;i++)n[i]=t[i&255];return function(i,r){let a=(i+r)*Ob,o=Math.floor(i+a),l=Math.floor(r+a),c=(o+l)*Co,h=i-(o-c),u=r-(l-c),d=h>u?1:0,f=h>u?0:1,p=h-d+Co,v=u-f+Co,g=h-1+2*Co,m=u-1+2*Co,b=o&255,w=l&255,y=0,S=.5-h*h-u*u;if(S>0){let _=_d[n[b+n[w]]&7];S*=S,y+=S*S*(_[0]*h+_[1]*u)}let M=.5-p*p-v*v;if(M>0){let _=_d[n[b+d+n[w+f]]&7];M*=M,y+=M*M*(_[0]*p+_[1]*v)}let x=.5-g*g-m*m;if(x>0){let _=_d[n[b+1+n[w+1]]&7];x*=x,y+=x*x*(_[0]*g+_[1]*m)}return 70*y}}function Hi(s,e,t,n=4,i=2,r=.5){let a=1,o=1,l=0,c=0;for(let h=0;h<n;h++)l+=a*s(e*o,t*o),c+=a,a*=r,o*=i;return l/c}function qc(s,e,t,n=4){let i=1,r=1,a=0,o=0;for(let l=0;l<n;l++){let c=1-Math.abs(s(e*r,t*r));a+=i*c*c,o+=i,i*=.5,r*=2.1}return a/o}var ft=(s,e,t)=>s<e?e:s>t?t:s,Ot=(s,e,t)=>s+(e-s)*t,vn=(s,e,t)=>{let n=ft((t-s)/(e-s),0,1);return n*n*(3-2*n)},sn=(s,e,t,n)=>Ot(s,e,1-Math.exp(-t*n));var bd={protein:{name:"Protein",color:"#ff9a4a",short:"PRO"},fat:{name:"Fat",color:"#ffd84a",short:"FAT"},mineral:{name:"Minerals",color:"#4fe3ff",short:"MIN"},mutagen:{name:"Mutagen",color:"#c77dff",short:"MUT"}},An=["protein","fat","mineral","mutagen"],Yc={minnow:{name:"Silverside",model:"minnow",len:.22,hp:1,dmg:0,speed:6.5,kind:"school",xp:1,food:3,drops:{protein:1},band:"mid"},icefish:{name:"Glassfin",model:"icefish",len:.3,hp:1,dmg:0,speed:7,kind:"school",xp:1.2,food:3,drops:{protein:1},band:"mid"},reeffish:{name:"Parrotfish",model:"parrot",len:.55,hp:7,dmg:0,speed:5.5,kind:"prey",xp:3,food:6,drops:{protein:2},band:"low"},crab:{name:"Reef Crab",model:"crab",len:.42,hp:9,dmg:2,speed:1.6,kind:"floor",xp:3,food:5,drops:{protein:1,mineral:1},band:"floor"},turtle:{name:"Sea Turtle",model:"turtle",len:1.3,hp:42,dmg:3,speed:3.2,kind:"passive",xp:10,food:16,drops:{fat:3,protein:2},band:"mid"},barracuda:{name:"Barracuda",model:"barracuda",len:1.45,hp:24,dmg:6,speed:10,kind:"predator",xp:9,food:10,drops:{protein:4},band:"mid",aggro:24},grouper:{name:"Brute Grouper",model:"grouper",len:1.8,hp:50,dmg:7,speed:4.6,kind:"territorial",xp:12,food:18,drops:{protein:4,fat:2},band:"low",aggro:9},redfin:{name:"Redfin",model:"redfin",len:.45,hp:8,dmg:2.4,speed:9.5,kind:"swarm",xp:2.5,food:4,drops:{protein:1},band:"mid",aggro:20},eel:{name:"Moray",model:"eel",len:2.3,hp:34,dmg:9,speed:7,kind:"ambush",xp:11,food:12,drops:{protein:3,mineral:2},band:"floor",aggro:12},jelly:{name:"Lantern Jelly",model:"jelly",len:.8,hp:6,dmg:3,speed:.8,kind:"drifter",xp:3,food:3,drops:{mutagen:.25},band:"mid"},seal:{name:"Ringed Seal",model:"seal",len:1.7,hp:30,dmg:3,speed:9,kind:"prey",xp:12,food:20,drops:{fat:5,protein:2},band:"high"},swordfish:{name:"Swordfish",model:"swordfish",len:3,hp:55,dmg:12,speed:13,kind:"predator",xp:18,food:16,drops:{protein:5,mineral:2},band:"mid",aggro:34,charger:!0},hammer:{name:"Hammerhead",model:"hammer",len:3.8,hp:80,dmg:13,speed:9,kind:"predator",xp:22,food:22,drops:{protein:6,mutagen:.35},band:"mid",aggro:30},orca:{name:"Orca",model:"orca",len:7,hp:220,dmg:22,speed:10,kind:"predator",xp:60,food:45,drops:{fat:14,protein:8,mutagen:1},band:"mid",aggro:40},angler:{name:"Lampjaw",model:"angler",len:1.2,hp:36,dmg:11,speed:4,kind:"ambush",xp:12,food:10,drops:{protein:3,mutagen:.4},band:"low",aggro:14},squid:{name:"Rift Squid",model:"squid",len:2.6,hp:48,dmg:9,speed:8,kind:"predator",xp:16,food:14,drops:{protein:4,mineral:3},band:"mid",aggro:22,inker:!0}},Vn={lagoon:{id:"lagoon",name:"Sunlit Shallows",lv:[1,9],fog:2066088,fogDeep:739946,density:.019,hunger:1,spawns:[["minnow",6,[10,18]],["reeffish",5,[1,3]],["crab",3,[1,2]],["turtle",2,[1,1]],["barracuda",1.6,[1,2]]]},kelp:{id:"kelp",name:"Swaying Kelpwood",lv:[7,15],fog:1931882,fogDeep:736570,density:.024,hunger:1.15,spawns:[["minnow",3,[10,16]],["reeffish",2,[1,3]],["eel",3,[1,1]],["grouper",3,[1,1]],["barracuda",3,[1,3]],["turtle",1,[1,1]],["crab",2,[1,2]]]},ruins:{id:"ruins",name:"Drowned Colonnade",lv:[13,23],fog:1728412,fogDeep:666709,density:.022,hunger:1.25,spawns:[["redfin",4,[5,9]],["grouper",2,[1,1]],["eel",2,[1,1]],["barracuda",2,[2,3]],["hammer",2.2,[1,2]],["reeffish",2,[2,4]],["minnow",2,[12,18]]]},glacier:{id:"glacier",name:"Shiverdeep Shelf",lv:[21,33],fog:2854840,fogDeep:868198,density:.02,hunger:1.4,spawns:[["seal",4,[1,3]],["swordfish",3,[1,1]],["hammer",2,[1,2]],["orca",1,[1,1]],["jelly",2,[3,6]],["icefish",3,[12,20]]]},abyss:{id:"abyss",name:"The Black Rift",lv:[31,46],fog:663872,fogDeep:132623,density:.03,hunger:1.6,spawns:[["angler",4,[1,2]],["squid",3,[1,2]],["jelly",3,[4,7]],["swordfish",1,[1,1]],["eel",1.5,[1,1]],["icefish",1.5,[10,16]]]}};var Kt=[{id:"gnarljaw",name:"GNARLJAW",title:"Tyrant of the Shallows",species:"barracuda",len:5.2,lvl:10,zone:"lagoon",lair:[-150,160],hpMul:9,dmgMul:1.4,pattern:["lunge3","lunge","ring"]},{id:"moray",name:"MOTHER MORAY",title:"Coil of the Kelpwood",species:"eel",len:10,lvl:16,zone:"kelp",lair:[-500,70],hpMul:10,dmgMul:1.45,pattern:["lunge","summon","lunge3","ring"],adds:"eel"},{id:"ironhead",name:"IRONHEAD",title:"Warden of the Colonnade",species:"hammer",len:11,lvl:24,zone:"ruins",lair:[520,-30],hpMul:10,dmgMul:1.5,pattern:["charge","ring","lunge3","summon"],adds:"redfin"},{id:"frostmaw",name:"FROSTMAW",title:"Matriarch Under the Ice",species:"orca",len:17,lvl:34,zone:"glacier",lair:[-50,-540],hpMul:9,dmgMul:1.5,pattern:["charge","lunge","ring","summon"],adds:"seal"},{id:"palecoil",name:"THE PALE COIL",title:"That Which Sleeps Below",species:"squid",len:34,lvl:47,zone:"abyss",lair:[40,600],hpMul:12,dmgMul:1.55,pattern:["ink","lunge3","ring","summon","charge"],adds:"angler"}],Rn=[{name:"Pup",cap:10,color:"#9fd9ff"},{name:"Juvenile",cap:16,color:"#7dffb0"},{name:"Adolescent",cap:24,color:"#ffe066"},{name:"Adult",cap:34,color:"#ff9a4a"},{name:"Elder",cap:47,color:"#ff5a6a"},{name:"Leviathan",cap:60,color:"#c77dff"}],Po=[{id:"jaws",name:"Serrated Jaws",icon:"\u{1F9B7}",desc:"+12% bite damage",cost:{protein:22,mineral:3},g:1.36,max:40},{id:"hide",name:"Thick Hide",icon:"\u{1F6E1}",desc:"+12% max health",cost:{protein:18,fat:5},g:1.36,max:40},{id:"fins",name:"Sleek Fins",icon:"\u3030",desc:"+5% swim speed",cost:{protein:16},g:1.34,max:30},{id:"tail",name:"Powerful Tail",icon:"\u27C6",desc:"+15% stamina, +12% tail whip",cost:{protein:10,fat:8},g:1.36,max:30},{id:"gut",name:"Iron Gut",icon:"\u25CD",desc:"+15% hunger capacity, -4% hunger drain",cost:{protein:26},g:1.36,max:30},{id:"metab",name:"Metabolism",icon:"\u271A",desc:"+12% food healing, +0.2%/s regen",cost:{protein:12,fat:10},g:1.37,max:30},{id:"senses",name:"Lateral Line",icon:"\u25CE",desc:"+18% pickup radius, +10% sonar range",cost:{mineral:10},g:1.38,max:25},{id:"instinct",name:"Apex Instinct",icon:"\u2726",desc:"+10% growth XP, +6% resource gain",cost:{mineral:18,mutagen:2},g:1.4,max:30}],jr=[{id:"remora",name:"Remora Colony",desc:"Remoras scavenge protein for you, even while you are away.",res:"protein",rate:.3,cost:{protein:60},g:1.55,max:30},{id:"clams",name:"Pearl Clam Beds",desc:"Clams slowly grow mineral-rich pearls.",res:"mineral",rate:.05,cost:{protein:140,mineral:15},g:1.6,max:30},{id:"blubber",name:"Seal Rookery",desc:"A rookery nearby leaves fat-rich leftovers.",res:"fat",rate:.08,cost:{protein:200,fat:40},g:1.6,max:30}],Md=8*3600,un={coral:{name:"Coral",color:"#ff7a45",glow:16738864,desc:"Armor, thorns and regeneration"},storm:{name:"Storm",color:"#3fe0ff",glow:3201279,desc:"Speed and chain lightning"},abyssal:{name:"Abyssal",color:"#b46bff",glow:10506495,desc:"Lifesteal, crits and growth"},glacial:{name:"Glacial",color:"#cfefff",glow:11462399,desc:"Endurance, slows and evasion"},neutral:{name:"Wild",color:"#9fe870",glow:10479728,desc:"Scavenging and raw power"}},Zs={C:{name:"Common",color:"#b8c4cc",weight:1},R:{name:"Rare",color:"#4fa8ff",weight:2},E:{name:"Epic",color:"#c060ff",weight:3},L:{name:"Legendary",color:"#ffb02e",weight:4}},Qr=[{id:"coralplate",fam:"coral",r:"C",name:"Coralplate Scales",fx:{hpPct:.08},text:"+{hpPct} max health"},{id:"barbed",fam:"coral",r:"R",name:"Barbed Dermis",fx:{thorns:.15},text:"Reflect {thorns} of damage taken"},{id:"mender",fam:"coral",r:"R",name:"Reef Mender",fx:{regen:.004},text:"+{regen} health regen /s"},{id:"bulwark",fam:"coral",r:"E",name:"Bulwark Bone",fx:{dmgReduce:.05},text:"-{dmgReduce} damage taken"},{id:"heartreef",fam:"coral",r:"L",name:"Heart of the Reef",fx:{hpPct:.15},text:"+{hpPct} max health. Unlocks THORN SHELL",ability:"thornshell"},{id:"staticfins",fam:"storm",r:"C",name:"Static Fins",fx:{speedPct:.05},text:"+{speedPct} swim speed"},{id:"chargedbite",fam:"storm",r:"R",name:"Charged Bite",fx:{chain:.1},text:"{chain} chance for bites to chain lightning"},{id:"captail",fam:"storm",r:"R",name:"Capacitor Tail",fx:{whipPct:.25},text:"+{whipPct} tail whip damage"},{id:"overcurrent",fam:"storm",r:"E",name:"Overcurrent",fx:{boostCost:.12},text:"-{boostCost} boost stamina cost"},{id:"eyestorm",fam:"storm",r:"L",name:"Eye of the Storm",fx:{speedPct:.08},text:"+{speedPct} speed. Unlocks STORM PULSE",ability:"stormpulse"},{id:"blackteeth",fam:"abyssal",r:"C",name:"Black Teeth",fx:{bitePct:.07},text:"+{bitePct} bite damage"},{id:"bloodthirst",fam:"abyssal",r:"R",name:"Bloodthirst",fx:{lifesteal:.03},text:"{lifesteal} lifesteal on bites"},{id:"deephunger",fam:"abyssal",r:"R",name:"Deep Hunger",fx:{xpPct:.12},text:"+{xpPct} growth XP"},{id:"predmark",fam:"abyssal",r:"E",name:"Predator's Mark",fx:{crit:.05},text:"+{crit} critical bite chance"},{id:"mawrift",fam:"abyssal",r:"L",name:"Maw of the Rift",fx:{bitePct:.12},text:"+{bitePct} bite. Unlocks BLOOD FRENZY",ability:"frenzy"},{id:"rimegut",fam:"glacial",r:"C",name:"Rime Gut",fx:{hungerDrain:.07},text:"-{hungerDrain} hunger drain"},{id:"coldblood",fam:"glacial",r:"R",name:"Cold Blood",fx:{staminaPct:.12},text:"+{staminaPct} stamina"},{id:"frostbite",fam:"glacial",r:"R",name:"Frostbite",fx:{slow:.08},text:"Bites slow prey by {slow}"},{id:"glacialinst",fam:"glacial",r:"E",name:"Glacial Instinct",fx:{dodgeCd:.1},text:"-{dodgeCd} dodge cooldown"},{id:"heartwinter",fam:"glacial",r:"L",name:"Heart of Winter",fx:{staminaPct:.15},text:"+{staminaPct} stamina. Unlocks FROST NOVA",ability:"frostnova"},{id:"scavenger",fam:"neutral",r:"C",name:"Scavenger",fx:{resPct:.08},text:"+{resPct} resource gain"},{id:"magsense",fam:"neutral",r:"C",name:"Magnetic Sense",fx:{magnetPct:.15},text:"+{magnetPct} pickup radius"},{id:"pearldiver",fam:"neutral",r:"R",name:"Pearl Diver",fx:{cachePct:.2},text:"+{cachePct} sunken cache loot"},{id:"bloodline",fam:"neutral",r:"E",name:"Apex Bloodline",fx:{allPct:.05},text:"+{allPct} bite damage and health"}],Sd=Object.fromEntries(Qr.map(s=>[s.id,s])),Js=[0,1,3,6,11,19,31,50],xi={thornshell:{name:"Thorn Shell",fam:"coral",cd:22,desc:"For 6s take 50% less damage and reflect 100% of it."},stormpulse:{name:"Storm Pulse",fam:"storm",cd:14,desc:"Discharge lightning into everything nearby and stun it."},frenzy:{name:"Blood Frenzy",fam:"abyssal",cd:24,desc:"For 8s bite 60% harder and 40% faster, with lifesteal."},frostnova:{name:"Frost Nova",fam:"glacial",cd:18,desc:"Freeze nearby creatures solid for 4s."}},wd=[{id:"reef",name:"Reef Pack",cards:3,cost:{protein:70,fat:20},g:1.1,odds:{C:72,R:24,E:4,L:0},color:"#2ec4b6",unlock:0,desc:"3 mutations. Mostly common."},{id:"deep",name:"Deep Pack",cards:4,cost:{mineral:45,mutagen:6},g:1.08,odds:{C:45,R:37,E:14,L:4},color:"#5a6cff",unlock:0,guarantee:"R",desc:"4 mutations. Rare or better guaranteed."},{id:"levi",name:"Leviathan Pack",cards:5,cost:{mutagen:28,fat:120},g:1.07,odds:{C:18,R:40,E:30,L:12},color:"#ffb02e",unlock:2,guarantee:"E",desc:"5 mutations. Epic or better guaranteed. Unlocks after the 2nd apex."}];function ei(s){let e=s.map(t=>{let n=t.index?t.toNonIndexed():t;for(let i of Object.keys(n.attributes))i!=="position"&&i!=="normal"&&n.deleteAttribute(i);return n.getAttribute("normal")||n.computeVertexNormals(),n});return zc(e,!1)}var $c=800,vi=740,Lo=Io(1337),js=Io(42),Ad=Io(9001),Fm={ruins:0,abyss:Math.PI/2,kelp:Math.PI,glacier:-Math.PI/2},Bm=[[95,-120,30,26],[-185,-45,26,22],[150,135,22,20],[-60,230,18,16]],Vi=new I(0,0,0);function Gn(s,e){let t=Math.hypot(s,e),n=vn(200,330,t),i=Math.atan2(e,s),r={lagoon:1-n,ruins:0,abyss:0,kelp:0,glacier:0};if(n>0){let a=0;for(let[o,l]of Object.entries(Fm)){let c=i-l;for(;c>Math.PI;)c-=2*Math.PI;for(;c<-Math.PI;)c+=2*Math.PI;let h=Math.max(0,Math.cos(c)),u=Math.pow(h,4);r[o]=u,a+=u}for(let o of Object.keys(Fm))r[o]=r[o]/(a||1)*n}return r}function Cn(s,e){let t=Gn(s,e),n="lagoon",i=-1;for(let[r,a]of Object.entries(t))a>i&&(i=a,n=r);return n}function Zc(s,e,t=Math.random){let n=Cn(s,e),i=Vn[n],r=Math.hypot(s,e),a=n==="lagoon"?ft(r/240,0,1):ft((r-270)/380,0,1);return Math.max(1,Math.round(Ot(i.lv[0],i.lv[1],a)+(t()-.5)*2.4))}function Bb(s,e){let t=-17+Hi(Lo,s*.008,e*.008,4)*6+Hi(js,s*.05,e*.05,2)*.8,n=Math.hypot(s,e);t-=7*Math.exp(-(n*n)/512),t+=5*Math.exp(-((n-26)*(n-26))/50)*(.6+.4*js(s*.1,e*.1));for(let[i,r,a,o]of Bm){let l=(s-i)*(s-i)+(e-r)*(e-r);t+=o*Math.exp(-l/(2*a*a))*(1+.15*Lo(s*.05,e*.05))}return t}var kb=(s,e)=>-34+Hi(Lo,s*.01,e*.01,4)*9+qc(Ad,s*.02,e*.02,3)*4;function zb(s,e){let t=-44+Hi(js,s*.009,e*.009,4)*6,n=Math.round(t/3)*3;return Ot(t,n,.55)+Hi(Ad,s*.08,e*.08,2)*.5}var Hb=(s,e)=>-66+qc(Lo,s*.011,e*.011,4)*30+Hi(js,s*.03,e*.03,2)*3;function Vb(s,e){let t=Math.hypot(s,e);return-58-125*vn(330,520,t)+Hi(Ad,s*.012,e*.012,4)*12+qc(js,s*.03,e*.03,2)*6}function qe(s,e){let t=Gn(s,e),n=0;t.lagoon>0&&(n+=t.lagoon*Bb(s,e)),t.kelp>.001&&(n+=t.kelp*kb(s,e)),t.ruins>.001&&(n+=t.ruins*zb(s,e)),t.glacier>.001&&(n+=t.glacier*Hb(s,e)),t.abyss>.001&&(n+=t.abyss*Vb(s,e));let i=Math.hypot(s,e);return i>660&&(n=Ot(n,16+Hi(Lo,s*.01,e*.01,3)*14,vn(660,770,i))),n}var Gb=`
uniform float uTime;
uniform float uCaus;
varying vec3 vWPos;
float causticF(vec2 p, float t) {
  vec2 a = p + vec2(sin(p.y * 0.7 + t * 0.9), cos(p.x * 0.6 - t * 0.8)) * 1.3;
  float v = sin(a.x * 1.1 + t) * sin(a.y * 1.3 - t * 0.7);
  vec2 b = p * 1.7 + vec2(cos(p.y * 0.9 - t * 0.6), sin(p.x * 1.1 + t * 0.5)) * 1.1;
  float w = sin(b.x + t * 1.2) * sin(b.y * 1.1 + t * 0.4);
  float c = 1.0 - abs(v + w) * 0.5;
  return pow(c, 7.0);
}
`,ea={uTime:{value:0},uCaus:{value:1}},Wb=`
varying vec3 vWN;
vec3 triW(vec3 n) { vec3 w = pow(abs(n), vec3(4.0)); return w / (w.x + w.y + w.z); }
vec4 triS(sampler2D t, vec3 p, vec3 w) { return texture2D(t, p.zy) * w.x + texture2D(t, p.xz) * w.y + texture2D(t, p.xy) * w.z; }
vec3 triN(sampler2D t, vec3 p, vec3 w, vec3 N, float k) {
  vec3 tx = texture2D(t, p.zy).xyz * 2.0 - 1.0, ty = texture2D(t, p.xz).xyz * 2.0 - 1.0, tz = texture2D(t, p.xy).xyz * 2.0 - 1.0;
  tx.xy *= k; ty.xy *= k; tz.xy *= k;
  tx = vec3(tx.xy + N.zy, abs(tx.z) * N.x);
  ty = vec3(ty.xy + N.xz, abs(ty.z) * N.y);
  tz = vec3(tz.xy + N.xy, abs(tz.z) * N.z);
  return normalize(tx.zyx * w.x + ty.xzy * w.y + tz.xyz * w.z);
}
vec3 planN(sampler2D t, vec2 uv, vec3 N, float k) {
  vec3 ty = texture2D(t, uv).xyz * 2.0 - 1.0; ty.xy *= k;
  ty = vec3(ty.xy + N.xz, abs(ty.z) * N.y);
  return ty.xzy;
}
`,km=null;function Xb(s){km=s}function yn(s,{sway:e=0,swayH:t=1,tex:n=null,scale:i=.25,nrm:r=1,terrain:a=!1,ao:o=0,aoMin:l=.45}={}){let c=km,h=!!(n&&c&&c[n]),u=!!(a&&c);return s.onBeforeCompile=d=>{d.uniforms.uTime=ea.uTime,d.uniforms.uCaus=ea.uCaus;let f=`#include <common>
uniform float uTime;
varying vec3 vWPos;
varying vec3 vWN;
varying float vAO;
`,p=`#include <common>
`+Gb+Wb+`varying float vAO;
`;if(h&&(d.uniforms.tTD={value:c[n].d},d.uniforms.tTN={value:c[n].n},d.uniforms.tTA={value:c[n].arm},p+=`uniform sampler2D tTD, tTN, tTA;
`),u){for(let[g,m]of[["S","sand"],["R","reef"],["G","gravel"],["W","snow"],["K","rock"]])d.uniforms["t"+g+"d"]={value:c[m].d},d.uniforms["t"+g+"n"]={value:c[m].n},p+=`uniform sampler2D t${g}d, t${g}n;
`;d.uniforms.tKa={value:c.rock.arm},p+=`uniform sampler2D tKa;
varying vec4 vW;
varying float vR;
`,f+=`attribute vec4 aW;
attribute float aR;
varying vec4 vW;
varying float vR;
`}d.vertexShader=d.vertexShader.replace("#include <common>",f).replace("#include <begin_vertex>",`#include <begin_vertex>
        vec4 wp0 = vec4(transformed, 1.0);
        vec3 wn0 = objectNormal;
        #ifdef USE_INSTANCING
        wp0 = instanceMatrix * wp0;
        wn0 = mat3(instanceMatrix) * wn0;
        #endif
        vec3 wpos = (modelMatrix * wp0).xyz;
        vWN = normalize(mat3(modelMatrix) * wn0);
        vAO = ${o>0?`mix(${l.toFixed(2)}, 1.0, smoothstep(0.0, ${o.toFixed(2)}, position.y))`:"1.0"};
        ${u?"vW = aW; vR = aR;":""}
        ${e>0?`float sh = pow(clamp(position.y / ${t.toFixed(2)}, 0.0, 1.0), 1.6);
        transformed.x += sin(uTime * 0.9 + wpos.x * 0.15 + wpos.z * 0.1) * ${e.toFixed(2)} * sh;
        transformed.z += cos(uTime * 0.7 + wpos.z * 0.13) * ${(e*.6).toFixed(2)} * sh;`:""}
        vWPos = wpos;`);let v=`#include <map_fragment>
 vec3 gN = normalize(vWN); vec3 nW = gN; float tRough = -1.0; float tAO = 1.0;
`;h&&(v+=`{
        vec3 P = vWPos * ${i.toFixed(4)}; vec3 w = triW(gN);
        vec3 a = triS(tTD, P, w).rgb; vec3 a2 = triS(tTD, P * 0.27 + 0.41, w).rgb;
        diffuseColor.rgb *= mix(a, a2, 0.35) * 1.15;
        vec3 arm = triS(tTA, P, w).rgb; tRough = arm.g; tAO = mix(1.0, arm.r, 0.8);
        nW = triN(tTN, P, w, gN, ${r.toFixed(2)});
      }
`),u&&(v+=`{
        vec3 P = vWPos;
        float slopeR = smoothstep(0.86, 0.66, gN.y);
        float wr = max(slopeR, vR);
        vec4 W = vW * (1.0 - wr);
        vec3 alb = vec3(0.0); vec3 nn = vec3(0.0); float rg = 0.0;
        vec2 u1 = P.xz * 0.16, u2 = P.xz * 0.037 + 0.31;
        if (W.x > 0.01) { alb += mix(texture2D(tSd, u1).rgb, texture2D(tSd, u2).rgb, 0.4) * W.x; nn += planN(tSn, u1, gN, 1.0) * W.x; rg += 0.95 * W.x; }
        if (W.y > 0.01) { vec2 u = P.xz * 0.11; alb += mix(texture2D(tRd, u).rgb, texture2D(tRd, u * 0.29 + 0.17).rgb, 0.35) * W.y; nn += planN(tRn, u, gN, 1.2) * W.y; rg += 0.9 * W.y; }
        if (W.z > 0.01) { vec2 u = P.xz * 0.09; alb += mix(texture2D(tGd, u).rgb, texture2D(tGd, u * 0.31 + 0.53).rgb, 0.35) * W.z; nn += planN(tGn, u, gN, 1.2) * W.z; rg += 0.85 * W.z; }
        if (W.w > 0.01) { vec2 u = P.xz * 0.07; alb += mix(texture2D(tWd, u).rgb, texture2D(tWd, u * 0.3 + 0.7).rgb, 0.35) * W.w; nn += planN(tWn, u, gN, 1.0) * W.w; rg += 0.55 * W.w; }
        if (wr > 0.01) {
          vec3 Pk = P * 0.085; vec3 w3 = triW(gN);
          vec3 ka = mix(triS(tKd, Pk, w3).rgb, triS(tKd, Pk * 0.33 + 0.2, w3).rgb, 0.35);
          alb += ka * wr * 1.25; nn += triN(tKn, Pk, w3, gN, 1.4) * wr;
          vec3 arm = triS(tKa, Pk, w3).rgb; rg += arm.g * wr; tAO = mix(1.0, arm.r, 0.85 * wr);
        }
        diffuseColor.rgb *= alb * 1.45;
        tRough = rg; nW = normalize(nn + gN * 0.001);
      }
`),d.fragmentShader=d.fragmentShader.replace("#include <common>",p).replace("#include <map_fragment>",v).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
 if (tRough >= 0.0) roughnessFactor = clamp(tRough, 0.04, 1.0);
 diffuseColor.rgb *= tAO * vAO;`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
`+(h||u?" normal = normalize((viewMatrix * vec4(nW, 0.0)).xyz);":"")).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
        float cdep = clamp(exp(vWPos.y * 0.028), 0.0, 1.0) * step(vWPos.y, 0.5);
        float cup = clamp(gN.y * 0.5 + 0.6, 0.0, 1.0);
        float cs = causticF(vWPos.xz * 0.16, uTime * 0.9) * 0.7 + causticF(vWPos.xz * 0.31 + 3.7, uTime * 1.2) * 0.45;
        totalEmissiveRadiance += diffuseColor.rgb * cs * cdep * uCaus * 1.35 * cup;`)},s.customProgramCacheKey=()=>["caus",e,t,h?n:"",i,r,u?"ter":"",o,l].join("_"),s}var Ed=class{constructor(){this.cell=40,this.map=new Map,this.list=[]}key(e,t){return e*73856093^t*19349663}add(e){this.list.push(e);let t=e.r,n=Math.floor((e.x-t)/this.cell),i=Math.floor((e.x+t)/this.cell),r=Math.floor((e.z-t)/this.cell),a=Math.floor((e.z+t)/this.cell);for(let o=n;o<=i;o++)for(let l=r;l<=a;l++){let c=this.key(o,l);this.map.has(c)||this.map.set(c,[]),this.map.get(c).push(e)}}query(e,t){return this.map.get(this.key(Math.floor(e/this.cell),Math.floor(t/this.cell)))||qb}resolve(e,t,n){let i=!1,r=this.query(e.x,e.z);for(let a=0;a<r.length;a++){let o=r[a];if(o.type==="s"){let l=e.x-o.x,c=e.y-o.y,h=e.z-o.z,u=l*l+c*c+h*h,d=o.r+t;if(u<d*d&&u>1e-6){let f=Math.sqrt(u),p=(d-f)/f;e.x+=l*p,e.y+=c*p,e.z+=h*p,i=!0,n&&n.set(l/f,c/f,h/f)}}else{if(e.y<o.y0-t||e.y>o.y1+t)continue;let l=e.x-o.x,c=e.z-o.z,h=l*l+c*c,u=o.r+t;if(h<u*u&&h>1e-6){let d=Math.sqrt(h);if(e.y>o.y1)e.y=o.y1+t;else{let f=(u-d)/d;e.x+=l*f,e.z+=c*f}i=!0,n&&n.set(l/d,0,c/d)}}}return i}},qb=[];function Td(s,e=2,t=.28){let n=new Ds(1,e+1);n.deleteAttribute("normal"),n.deleteAttribute("uv"),n=Tm(n);let i=Io(s),r=n.getAttribute("position"),a=new I;for(let o=0;o<r.count;o++){a.fromBufferAttribute(r,o);let l=1+t*(i(a.x*1.7+a.y,a.z*1.7-a.y)*.7+i(a.x*4,a.z*4+a.y*3)*.3);a.multiplyScalar(l),r.setXYZ(o,a.x,a.y,a.z)}return n.computeVertexNormals(),n}function Yb(s){let e=xn(s),t=[],n=(i,r,a,o,l,c,h)=>{let u=new Bn(c*.6,c,l,5,1);u.translate(0,l/2,0);let d=new Vt().setFromUnitVectors(new I(0,1,0),o);if(u.applyQuaternion(d),u.translate(i,r,a),t.push(u),h<=0){let v=new Dt(c*.75,6,4),g=o.clone().multiplyScalar(l);v.translate(i+g.x,r+g.y,a+g.z),t.push(v);return}let f=o.clone().multiplyScalar(l).add(new I(i,r,a)),p=2+e()*2|0;for(let v=0;v<p;v++){let g=o.clone().add(new I((e()-.5)*1.4,e()*.5,(e()-.5)*1.4)).normalize();n(f.x,f.y,f.z,g,l*(.6+e()*.25),c*.7,h-1)}};for(let i=0;i<3;i++)n((e()-.5)*.4,0,(e()-.5)*.4,new I((e()-.5)*.6,1,(e()-.5)*.6).normalize(),.6,.12,3);for(let i of t)i.deleteAttribute("uv");return ei(t.map(i=>(i.index,i)),!1)}function $b(){let s=new Dt(1,28,16,0,Math.PI*2,0,Math.PI*.6),e=s.getAttribute("position"),t=new I;for(let n=0;n<e.count;n++){t.fromBufferAttribute(e,n);let i=1+.05*Math.sin(t.x*18+Math.sin(t.z*9)*3)*Math.cos(t.z*17+t.y*6);t.multiplyScalar(i),t.y*=.75,e.setXYZ(n,t.x,t.y-.15,t.z)}return s.computeVertexNormals(),s}function Kb(s){let e=xn(s),t=[];for(let n=0;n<9;n++){let i=.22+e()*.22,r=new Dt(i,10,8);r.translate((e()-.5)*1.3,i*.7+(n>5?i*1.2:0),(e()-.5)*1.3),t.push(r)}return ei(t,!1)}function Zb(s){let e=xn(s),t=[];for(let n=0;n<5;n++){let i=.6+e()*1,r=.1+e()*.08,a=new Bn(r*1.2,r,i,8,1,!0);a.translate((e()-.5)*.6,i/2,(e()-.5)*.6),t.push(a)}return ei(t,!1)}function Jb(){let s=new rs;return s.moveTo(-.08,0),s.quadraticCurveTo(-1.1,.4,-.9,1.2),s.quadraticCurveTo(0,1.7,.9,1.2),s.quadraticCurveTo(1.1,.4,.08,0),new Ns(s,6)}function jb(s,e=7,t=1){let n=xn(s),i=[];for(let r=0;r<e;r++){let a=new kn(.08,t*(.6+n()*.6),1,4);a.translate(0,a.parameters.height/2,0),a.rotateY(n()*Math.PI),a.translate((n()-.5)*.6,0,(n()-.5)*.6),i.push(a)}return ei(i,!1)}function Om(s,e){let t=xn(s),n=[],i=new Bn(.06,.1,e,4,14);i.translate(0,e/2,0),n.push(i);for(let r=1.5;r<e-.5;r+=1.1+t()*.8){let a=new kn(.45,1.8,1,3);a.translate(.25,.7,0),a.rotateZ(-.6+(t()-.5)*.3),a.rotateY(t()*Math.PI*2),a.translate(0,r,0),n.push(a)}return ei(n.map(r=>(r.deleteAttribute("uv"),r)),!1)}function Qb(){let s=new Bn(1,1,1,24,1),e=s.getAttribute("position");for(let t=0;t<e.count;t++){let n=e.getX(t),i=e.getZ(t),r=Math.atan2(i,n),a=1-.06*Math.max(0,Math.cos(r*12)),o=Math.hypot(n,i);o>.01&&(e.setX(t,n/o*a),e.setZ(t,i/o*a))}return s.translate(0,.5,0),s.computeVertexNormals(),s}var Kc=class{constructor(e,t="high"){this.scene=e,this.q=t,this.colliders=new Ed,this.caches=[],this.crystals=[],this.vents=[],this.group=new en,e.add(this.group),this.rnd=xn(777),Xb(Ft.tex),this.buildTerrain(),this.buildWater(),this.buildSky(),this.buildLights(),this.buildProps(),this.buildRays(),this.buildSnow()}buildTerrain(){let e=this.q==="low"?200:300,t=new kn($c*2,$c*2,e,e);t.rotateX(-Math.PI/2);let n=t.getAttribute("position"),i=new Float32Array(n.count*3),r=new Float32Array(n.count*4),a=new Float32Array(n.count);for(let h=0;h<n.count;h++){let u=n.getX(h),d=n.getZ(h);n.setY(h,qe(u,d))}t.computeVertexNormals();let o=new ne,l=new ne;for(let h=0;h<n.count;h++){let u=n.getX(h),d=n.getZ(h),f=n.getY(h),p=Gn(u,d),v=vn(.1,.45,js(u*.018,d*.018)),g=p.lagoon*(1-v*.75)+p.kelp*.35+p.ruins*.35,m=p.lagoon*v*.75+p.kelp*.65,b=p.ruins*.65+p.abyss*.5,w=p.glacier,y=p.abyss*.5;if(f>2.5){let M=vn(2.5,5,f);g*=1-M,m=m*(1-M)+M,b*=1-M}let S=g+m+b+w+y||1;r[h*4]=g/S,r[h*4+1]=m/S,r[h*4+2]=b/S,r[h*4+3]=w/S,a[h]=y/S,o.setRGB(0,0,0),o.add(l.setRGB(1.05,1,.9).multiplyScalar(p.lagoon)),o.add(l.setRGB(.78,.84,.66).multiplyScalar(p.kelp)),o.add(l.setRGB(.95,.92,.85).multiplyScalar(p.ruins)),o.add(l.setRGB(.92,1,1.08).multiplyScalar(p.glacier)),o.add(l.setRGB(.32,.3,.38).multiplyScalar(p.abyss)),o.multiplyScalar(Ot(1,.72,ft(-f/60,0,1))),f>-1.5&&o.lerp(l.setRGB(1.25,1.18,1),vn(-1.5,.5,f)),f>2.5&&o.lerp(l.setRGB(.55,.85,.4),vn(2.5,5,f)),o.multiplyScalar(1+js(u*.07,d*.07)*.1),i[h*3]=o.r,i[h*3+1]=o.g,i[h*3+2]=o.b}t.setAttribute("color",new Je(i,3)),t.setAttribute("aW",new Je(r,4)),t.setAttribute("aR",new Je(a,1));let c=yn(new dt({vertexColors:!0,roughness:.95,metalness:0}),{terrain:!0});this.terrain=new Ze(t,c),this.terrain.receiveShadow=!0,this.group.add(this.terrain)}buildWater(){let e=new kn($c*2.6,$c*2.6,160,160);e.rotateX(-Math.PI/2),this.waterU={uTime:ea.uTime,uFogColor:{value:new ne(2066088)},uFogDensity:{value:.011},uSunDir:{value:Ft.sunDir.clone()},uAbove:{value:0},tSky:{value:Ft.hdr}};let t=new ct({uniforms:this.waterU,transparent:!0,side:mt,depthWrite:!1,vertexShader:`
        uniform float uTime; varying vec3 vW; varying float vDepth;
        float wv(vec2 p, float t) { return sin(p.x * 0.05 + t * 0.8) * 0.35 + sin(p.y * 0.07 - t * 0.6) * 0.25 + sin((p.x + p.y) * 0.13 + t * 1.3) * 0.12; }
        void main() {
          vec3 p = position;
          vec4 w0 = modelMatrix * vec4(p, 1.0);
          p.y += wv(w0.xz, uTime);
          vW = (modelMatrix * vec4(p, 1.0)).xyz;
          vec4 mv = viewMatrix * vec4(vW, 1.0);
          vDepth = -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,fragmentShader:`
        uniform float uTime; uniform vec3 uFogColor; uniform float uFogDensity; uniform vec3 uSunDir; uniform float uAbove; uniform sampler2D tSky;
        varying vec3 vW; varying float vDepth;
        vec3 skyS(vec3 d){ d = normalize(d); d.y = max(d.y, 0.02); return texture2D(tSky, vec2(atan(d.z, d.x) / 6.2831853 + 0.5, asin(d.y) / 3.14159265 + 0.5)).rgb; }
        float h(vec2 p, float t) {
          return sin(p.x * 0.05 + t * 0.8) * 0.35 + sin(p.y * 0.07 - t * 0.6) * 0.25 + sin((p.x + p.y) * 0.13 + t * 1.3) * 0.12
            + sin(p.x * 0.6 + p.y * 0.3 + t * 2.1) * 0.05 + sin(p.y * 0.8 - p.x * 0.4 - t * 2.6) * 0.04;
        }
        void main() {
          vec2 e = vec2(0.25, 0.0);
          float hx = h(vW.xz + e.xy, uTime) - h(vW.xz - e.xy, uTime);
          float hz = h(vW.xz + e.yx, uTime) - h(vW.xz - e.yx, uTime);
          vec3 N = normalize(vec3(-hx * 2.0, 1.0, -hz * 2.0));
          vec3 V = normalize(cameraPosition - vW);
          vec3 col; float a;
          if (gl_FrontFacing) {
            float fr = pow(1.0 - max(dot(N, V), 0.0), 4.0);
            vec3 deep = vec3(0.01, 0.13, 0.19), sky = skyS(reflect(-V, N));
            vec3 sss = vec3(0.05, 0.42, 0.45) * pow(max(dot(V, -uSunDir) * 0.5 + 0.5, 0.0), 3.0) * clamp((vW.y + 0.3) * 1.5, 0.0, 1.0);
            col = mix(deep + sss, sky, 0.06 + 0.9 * fr);
            float sp = pow(max(dot(reflect(-V, N), uSunDir), 0.0), 240.0);
            col += vec3(1.0, 0.95, 0.85) * sp * 4.0;
            float foam = smoothstep(0.55, 0.75, h(vW.xz * 1.7, uTime * 1.3));
            col += foam * 0.06;
            a = 0.78 + fr * 0.2;
            float f = 1.0 - exp(-pow(0.0014 * vDepth, 2.0));
            col = mix(col, vec3(0.7, 0.84, 0.95), f);
          } else {
            vec3 Nd = -N;
            float c = max(dot(V, -Nd), 0.0);
            float win = smoothstep(0.55, 0.82, c);
            vec3 tir = uFogColor * 1.35 + vec3(0.02, 0.06, 0.06);
            vec3 rd = refract(-V, Nd, 1.33);
            vec3 skyc = skyS(rd.y > 0.0 ? rd : vec3(0.0, 1.0, 0.0)) * 1.1 + vec3(0.05, 0.12, 0.12);
            col = mix(tir, skyc, win);
            float rip = pow(abs(sin(vW.x * 0.4 + hx * 30.0 + uTime) * sin(vW.z * 0.4 + hz * 30.0 - uTime * 0.8)), 3.0);
            col += rip * 0.25 * (0.4 + win);
            float sun = pow(max(dot(-V, uSunDir), 0.0), 60.0);
            col += vec3(1.0, 0.98, 0.9) * sun * 2.5;
            a = 0.96;
            float f = 1.0 - exp(-pow(uFogDensity * vDepth, 2.0));
            col = mix(col, uFogColor, f);
          }
          gl_FragColor = vec4(col, a);
          #include <colorspace_fragment>
        }`});this.water=new Ze(e,t),this.water.renderOrder=5,this.water.frustumCulled=!1,this.group.add(this.water)}buildSky(){let e=new Dt(3500,48,24),t=new ct({side:$t,depthWrite:!1,fog:!1,uniforms:{uSun:{value:Ft.sunDir.clone()},tSky:{value:Ft.hdr},uExp:{value:1}},vertexShader:"varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",fragmentShader:`uniform vec3 uSun; uniform sampler2D tSky; uniform float uExp; varying vec3 vD;
        #define PI 3.14159265
        void main(){
          vec3 d = normalize(vD);
          vec2 uv = vec2(atan(d.z, d.x) / (2.0 * PI) + 0.5, asin(clamp(max(d.y, 0.0), -1.0, 1.0)) / PI + 0.5);
          vec3 c = texture2D(tSky, uv).rgb * uExp;
          if (d.y < 0.0) c = mix(c, vec3(0.12, 0.38, 0.48), min(1.0, -d.y * 5.0));
          float s = max(dot(d, uSun), 0.0);
          c += vec3(1.0, 0.92, 0.75) * (pow(s, 1200.0) * 30.0 + pow(s, 40.0) * 0.35);
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`});t.toneMapped=!0,this.sky=new Ze(e,t),this.sky.renderOrder=-10,this.sky.frustumCulled=!1,this.group.add(this.sky)}buildLights(){if(this.hemi=new no(10476799,666170,1.4),this.sun=new ks(16773853,2.4),this.lightDir=Ft.sunDir.clone(),this.lightDir.y<.75&&(this.lightDir.y=.75,this.lightDir.normalize()),this.sun.position.copy(this.lightDir).multiplyScalar(300),this.q!=="low"&&!/shadows=0/.test(location.search)){this.sun.castShadow=!0;let e=this.sun.shadow;e.mapSize.set(this.q==="high"?2048:1024,this.q==="high"?2048:1024),e.camera.near=10,e.camera.far=700,e.camera.left=-60,e.camera.right=60,e.camera.top=60,e.camera.bottom=-60,e.bias=-4e-4,e.normalBias=.05,e.radius=4,this.scene.add(this.sun.target)}this.shadowFocus=new I,this.shadowSpan=60,this.camLight=new Bs(8370431,0,60,1.2),this.scene.add(this.hemi,this.sun,this.camLight)}scatter(e,t,n,i,r={}){let a=new wn(e,t,n),o=new Pe,l=new Vt,c=new I,h=new I,u=new I(0,1,0),d=0,f=0,p=this.rnd,v=r.colors;for(;d<n&&f<n*40;){f++;let g=(p()*2-1)*vi,m=(p()*2-1)*vi,b=i(g,m,p);if(!b)continue;let w=qe(g,m);h.set(g,w+(b.dy||0),m);let y=b.s||1;c.set(y*(b.sx||1),y*(b.sy||1),y*(b.sz||1)),l.setFromAxisAngle(u,p()*Math.PI*2),b.tilt&&l.multiply(new Vt().setFromEuler(new Fn((p()-.5)*b.tilt,0,(p()-.5)*b.tilt))),o.compose(h,l,c),a.setMatrixAt(d,o),v&&a.setColorAt(d,v[p()*v.length|0]),b.col&&this.colliders.add(b.col(h,y)),d++}return a.count=d,a.instanceMatrix.needsUpdate=!0,a.instanceColor&&(a.instanceColor.needsUpdate=!0),a.frustumCulled=!1,this.group.add(a),a}buildProps(){let e=this.q==="low"?.5:this.q==="med"?.75:1,t=S=>Math.round(S*e),n=Gn,i=(S,M)=>yn(new dt(Object.assign({roughness:.9},S)),M||{ao:1.2}),r=S=>S.map(M=>new ne(M)),a=yd("boulder"),o=a.geometry.clone();o.computeBoundingBox();{let S=o.boundingBox;o.translate(-(S.min.x+S.max.x)/2,-S.min.y,-(S.min.z+S.max.z)/2),o.scale(.8,.8,.8)}let l=a.material.clone();yn(l);let c=this.scatter(o,l,t(900),(S,M,x)=>{if(qe(S,M)>1)return null;let R=n(S,M),T=.7+Math.pow(x(),3)*(R.glacier>.5?9:6);return{s:T,sy:.9+x()*.9,dy:-T*.12,tilt:.25,col:T>2.2?(C,D)=>({type:"s",x:C.x,y:C.y+D*.3,z:C.z,r:D*.75}):null}},{colors:r([16777215,14999766,13617856,12897488,11577500])});c.castShadow=!0,c.receiveShadow=!0;let h=yd("shell"),u=h.geometry.clone();u.scale(9,9,9);let d=yn(h.material.clone());this.scatter(u,d,t(420),(S,M,x)=>{let _=n(S,M);return qe(S,M)<-2&&_.lagoon+_.ruins*.5>.5?{s:.6+x()*1.1,tilt:.5}:null});let f=r([16740193,16752451,15952096,16697943,4774907,16744115,10181046]),p=(S,M)=>{let x=n(S,M);return qe(S,M)<-3&&x.lagoon+x.ruins*.8+x.kelp*.2>.45};for(let S=0;S<3;S++)this.scatter(Yb(10+S),i({roughness:.7}),t(380),(M,x,_)=>p(M,x)&&_()<.8?{s:.8+_()*1.6}:null,{colors:f});this.scatter($b(),i({roughness:.8}),t(320),(S,M,x)=>p(S,M)?{s:.5+x()*1.6}:null,{colors:r([14262374,13203546,10469226,14725328])}),this.scatter(Kb(3),i({roughness:.6}),t(260),(S,M,x)=>p(S,M)?{s:.7+x()*1.5}:null,{colors:r([16751164,16757575,16744272,16755021])}),this.scatter(Zb(4),i({roughness:.8,side:mt}),t(260),(S,M,x)=>p(S,M)?{s:.8+x()*1.4}:null,{colors:r([11558143,16765286,3854786,16735631])}),this.scatter(Jb(),i({roughness:.7,side:mt}),t(200),(S,M,x)=>p(S,M)?{s:.8+x()*1.6}:null,{colors:r([12597547,9323693,15105570,15844367])});let v=i({color:16777215,side:mt,roughness:.8},{});yn(v,{sway:.35,swayH:1.4,ao:1,aoMin:.35}),this.scatter(jb(7,8,1.4),v,t(1400),(S,M,x)=>{let _=n(S,M);return qe(S,M)<-2&&_.lagoon+_.kelp>.6?{s:.8+x()*.9}:null},{colors:r([6266426,8172354,5016128,10275941])});let g=i({color:16777215,side:mt,roughness:.7},{});yn(g,{sway:1.6,swayH:22,ao:8,aoMin:.4});let m=22;this.scatter(Om(11,m),g,t(1300),(S,M,x)=>{let _=n(S,M),R=qe(S,M);if(_.kelp<.5&&!(_.lagoon>.3&&_.kelp>.2)&&!(_.glacier>.4&&x()<.05))return null;let T=Math.min((-R-4)/m,.7+x()*.7);return T>.3?{s:T,sx:1,sz:1}:null},{colors:r([8030762,9411125,7043618,10526784])}),this.buildRuins(),this.buildIce(),this.buildAbyss(),this.buildIslands(),this.buildDen();let b=xn(4242),w={lagoon:7,kelp:7,ruins:9,glacier:8,abyss:9};for(let[S,M]of Object.entries(w)){let x=0,_=0;for(;x<M&&_<4e3;){_++;let R=(b()*2-1)*700,T=(b()*2-1)*700;if(Cn(R,T)!==S||Math.hypot(R,T)<40)continue;let C=qe(R,T);C>-6||(this.caches.push({x:R,y:C,z:T,zone:S}),x++)}}let y={kelp:3,ruins:4,glacier:5,abyss:7,lagoon:2};for(let[S,M]of Object.entries(y)){let x=0,_=0;for(;x<M&&_<4e3;){_++;let R=(b()*2-1)*700,T=(b()*2-1)*700;if(Cn(R,T)!==S||Math.hypot(R,T)<60)continue;let C=qe(R,T);C>-8||(this.crystals.push({x:R,y:C,z:T,zone:S}),x++)}}}buildRuins(){let e=yn(new dt({color:15130056,roughness:.85}),{tex:"stone",scale:.22,nrm:1.3}),t=yn(new dt({color:12103322,roughness:.9}),{tex:"stone",scale:.16,nrm:1.5}),n=Qb(),i=[],r=[],a=xn(99),o=(f,p,v,g,m,b,w,y=0,S=0,M=0)=>{let x=new ci(p,v,g);x.rotateX(S),x.rotateZ(M),x.rotateY(y),x.translate(m,b,w),x.deleteAttribute("uv"),f.push(x)},l=(f,p,v,g,m,b)=>{let w=n.clone();w.scale(m,g,m),w.translate(f,v,p),w.deleteAttribute("uv"),i.push(w),o(r,m*2.6,m*.6,m*2.6,f,v+m*.3,p),b||o(r,m*2.8,m*.7,m*2.8,f,v+g+m*.35,p),this.colliders.add({type:"c",x:f,z:p,r:m*1.05,y0:v-5,y1:v+g+(b?0:m*.7)})},c=[],h=0;for(;c.length<9&&h<3e3;){h++;let f=(a()-.5)*1.3,p=300+a()*330,v=Math.cos(f)*p,g=Math.sin(f)*p;Cn(v,g)==="ruins"&&(c.some(m=>Math.hypot(m.x-v,m.z-g)<75)||c.push({x:v,z:g,ry:a()*Math.PI}))}for(let f of c){let p=qe(f.x,f.z)-.5,v=18+a()*10,g=28+a()*14,m=11+a()*6,b=.95+a()*.3,w=Math.cos(f.ry),y=Math.sin(f.ry),S=(T,C)=>[f.x+T*w-C*y,f.z+T*y+C*w];for(let T=0;T<3;T++){let[C,D]=S(0,0);o(r,v+6-T*2,1.2,g+6-T*2,C,p+.6+T*1.2,D,-f.ry)}let M=p+3.6,x=Math.round(v/5.5),_=Math.round(g/5.5),R=a()<.6;for(let T=0;T<=x;T++)for(let C=0;C<=_;C++){if(T>0&&T<x&&C>0&&C<_)continue;let D=-v/2+v*T/x,O=-g/2+g*C/_,[L,B]=S(D,O),k=a()<(R?.25:.55),G=k?m*(.25+a()*.5):m;if(l(L,B,M,G,b,k),k&&a()<.6){let[ee,X]=S(D+(a()-.5)*8,O+(a()-.5)*8),Y=n.clone();Y.scale(b,2.2+a()*2,b),Y.translate(0,-1.2,0),Y.rotateZ(Math.PI/2),Y.rotateY(a()*Math.PI),Y.translate(ee,qe(ee,X)+b*.8,X),Y.deleteAttribute("uv"),i.push(Y)}}if(R){for(let T of[-1,1]){let[C,D]=S(T*v/2,0);o(r,b*2.4,1.4,g+b*2,C,M+m+b*.7+.7,D,-f.ry)}if(a()<.6)for(let T of[-1,1]){let[C,D]=S(0,T*g/2);o(r,v+b*2,1.4,b*2.4,C,M+m+b*.7+.7,D,-f.ry)}}for(let T=0;T<4;T++){let[C,D]=S((a()-.5)*(v+14),(a()-.5)*(g+14));o(r,3+a()*4,.8,2+a()*3,C,qe(C,D)+.4,D,a()*3,(a()-.5)*.5,(a()-.5)*.5)}}let u=Kt.find(f=>f.id==="ironhead").lair;for(let f=0;f<10;f++)for(let p of[-1,1]){let v=u[0]-110+f*11,g=u[1]+p*13;l(v,g,qe(v,g)-.5,14+(f%3===0?-6:0),1.2,f%3===0)}for(let f=0;f<10;f++){let p=(a()-.5)*1.3,v=300+a()*330,g=Math.cos(p)*v,m=Math.sin(p)*v;if(Cn(g,m)!=="ruins")continue;let b=new Ur(7,1.1,8,20,Math.PI);b.rotateY(a()*Math.PI),b.translate(g,qe(g,m)-.5,m),b.deleteAttribute("uv"),i.push(b)}let d=f=>{f.castShadow=f.receiveShadow=!0,this.group.add(f)};i.length&&d(new Ze(ei(i,!1),e)),r.length&&d(new Ze(ei(r,!1),t))}buildIce(){let e=yn(new dt({color:12575730,roughness:.22,metalness:.05,emissive:670293,emissiveIntensity:.55})),t=Td(21,2,.42),n=xn(31),i=[],r=[];for(let v=0;v<70;v++){let g=-Math.PI/2+(n()-.5)*1.5,m=260+n()*450,b=Math.cos(g)*m,w=Math.sin(g)*m;if(Cn(b,w)!=="glacier")continue;let y=10+n()*22;i.push({x:b,z:w,s:y,sy:.5+n()*.9})}let a=new Pe,o=new Vt,l=new I,c=new I,h=new wn(t,e,i.length);i.forEach((v,g)=>{c.set(v.x,-v.s*v.sy*.35,v.z),o.setFromEuler(new Fn(n()*.3,n()*6,n()*.3)),l.set(v.s,v.s*v.sy,v.s*(.8+n()*.4)),a.compose(c,o,l),h.setMatrixAt(g,a),this.colliders.add({type:"s",x:v.x,y:c.y,z:v.z,r:v.s*v.sy*.85})}),h.frustumCulled=!1,this.group.add(h);let u=new is(1,1,7,4),d=u.getAttribute("position");for(let v=0;v<d.count;v++){let g=d.getY(v),m=1+.18*Math.sin(v*12.9898);d.setX(v,d.getX(v)*m),d.setZ(v,d.getZ(v)*m),d.setY(v,g+.5)}u.computeVertexNormals(),this.scatter(u,e,160,(v,g,m)=>Gn(v,g).glacier<.6?null:{s:3+m()*6,sy:3+m()*4,tilt:.3,dy:-1,col:(w,y)=>({type:"c",x:w.x,z:w.z,r:y*.7,y0:w.y,y1:w.y+y*3.5})});let f=new wn(Td(77,1,.35),e,14),p=0;for(let v of i)p>=14||n()>.3||(c.set(v.x+4,2,v.z-3),l.set(v.s*.5,v.s*.45,v.s*.5),o.identity(),a.compose(c,o,l),f.setMatrixAt(p++,a));f.count=p,f.frustumCulled=!1,this.group.add(f)}buildAbyss(){let e=new dt({color:1056800,emissive:3211216,emissiveIntensity:1.6,roughness:.6}),t=new Bn(.12,.16,1,6);t.translate(0,.5,0),this.scatter(t,yn(new dt({color:15261904,roughness:.6})),700,(w,y,S)=>Gn(w,y).abyss>.6&&qe(w,y)<-70?{s:1,sy:1+S()*3,tilt:.4}:null);let n=new Dt(.35,8,6);this.scatter(n,e,500,(w,y,S)=>Gn(w,y).abyss>.6?{s:.6+S()*1.6,dy:.2}:null,{colors:[new ne(3211216),new ne(8019199),new ne(16732120)]});let i=new dt({color:1052696,emissive:8019199,emissiveIntensity:1.2,roughness:.6}),r=Om(5,10);this.scatter(r,i,260,(w,y,S)=>Gn(w,y).abyss>.55?{s:.6+S()*.8}:null);let a=yn(new dt({color:6969946,roughness:.95,emissive:4198408,emissiveIntensity:.5}),{tex:"rock",scale:.3}),o=new Bn(.8,2.6,6,8,3,!0);o.translate(0,3,0);let l=xn(55),c=0,h=new wn(o,a,30),u=new Pe;for(let w=0;w<600&&c<30;w++){let y=(l()*2-1)*700,S=(l()*2-1)*700;if(Gn(y,S).abyss<.7)continue;let M=qe(y,S);M>-90||(u.makeTranslation(y,M-.5,S),h.setMatrixAt(c++,u),this.vents.push(new I(y,M+6,S)),this.colliders.add({type:"c",x:y,z:S,r:2.2,y0:M-2,y1:M+6}))}h.count=c,h.frustumCulled=!1,this.group.add(h);let d=yn(new dt({color:16774880,roughness:.7}),{tex:"stone",scale:.4,nrm:.8}),f=Kt.find(w=>w.id==="palecoil").lair,p=f[0]-60,v=f[1]-70,g=qe(p,v),m=[];for(let w=0;w<16;w++){let y=v+w*5.5,S=qe(p,y)+9+Math.sin(w/15*Math.PI)*6,M=new Dt(1.6,8,6);if(M.translate(p,S,y),m.push(M),w>1&&w<14)for(let x of[-1,1]){let _=14*Math.sin(w/15*Math.PI)+4,R=new ss(new I(p,S,y),new I(p+x*_,S+4,y),new I(p+x*_*.9,qe(p+x*_,y)+.5,y+2)),T=new as(R,10,.55,5,!1);m.push(T),this.colliders.add({type:"s",x:p+x*_*.8,y:S-2,z:y,r:2.2})}}let b=new Dt(7,14,10);b.scale(1,.7,1.4),b.translate(p,g+6,v-10),m.push(b),this.colliders.add({type:"s",x:p,y:g+6,z:v-10,r:7.5}),this.group.add(new Ze(ei(m.map(w=>(w.deleteAttribute("uv"),w)),!1),d))}buildIslands(){let e=new dt({color:9071173,roughness:.9}),t=new dt({color:4165434,roughness:.7,side:mt}),n=xn(12),i=[],r=[];for(let[a,o,l]of Bm)for(let c=0;c<6;c++){let h=a+(n()-.5)*l*.9,u=o+(n()-.5)*l*.9,d=qe(h,u);if(d<1.5)continue;let f=7+n()*5,p=(n()-.5)*3,v=new ss(new I(h,d-.5,u),new I(h+p*.3,d+f*.5,u),new I(h+p,d+f,u+p*.4));i.push(new as(v,8,.28,6,!1));let g=v.getPoint(1);for(let m=0;m<7;m++){let b=m/7*Math.PI*2+n(),w=new kn(1.2,5.5,1,4),y=w.getAttribute("position");for(let S=0;S<y.count;S++){let M=y.getY(S)+2.75;y.setY(S,M),y.setZ(S,-.12*M*M),y.setX(S,y.getX(S)*(1-M/6))}w.rotateX(-Math.PI/2+.35),w.rotateY(b),w.translate(g.x,g.y,g.z),r.push(w)}}i.length&&this.group.add(new Ze(ei(i.map(a=>(a.deleteAttribute("uv"),a)),!1),e)),r.length&&this.group.add(new Ze(ei(r.map(a=>(a.deleteAttribute("uv"),a)),!1),t))}buildDen(){let e=yn(new dt({color:16777215,roughness:.95}),{tex:"rock",scale:.2,nrm:1.6}),t=[],n=xn(8);for(let l=0;l<14;l++){let c=l/14*Math.PI*2,h=24+n()*4,u=Math.cos(c)*h,d=Math.sin(c)*h,f=qe(u,d),p=Td(100+l,3,.3),v=4+n()*4;p.scale(v,v*(1.2+n()),v),p.translate(u,f+v*.3,d),t.push(p),this.colliders.add({type:"s",x:u,y:f+v*.3,z:d,r:v*.95})}for(let l=0;l<3;l++){let c=l/3*Math.PI*2+.5,h=new Ur(10,2.4,8,16,Math.PI);h.rotateY(c);let u=Math.cos(c)*22,d=Math.sin(c)*22;h.translate(u,qe(u,d)-2,d),t.push(h)}let i=new Ze(ei(t.map(l=>(l.deleteAttribute("uv"),l)),!1),e);i.castShadow=i.receiveShadow=!0,this.group.add(i);let r=new is(.08,1,4);r.translate(0,.5,0);let a=new dt({color:1060912,emissive:4259792,emissiveIntensity:.7});yn(a,{sway:.2,swayH:1}),this.denAnemones=this.scatter(r,a,600,(l,c,h)=>Math.hypot(l,c)<20?{s:.5+h()*.6,tilt:.9}:null,{colors:[new ne(4259792),new ne(16740544),new ne(16764992)]}),this.denY=qe(0,0);let o=new Bn(2.5,6,80,16,1,!0);o.translate(0,40,0),this.beacon=new Ze(o,new Gt({color:4259792,transparent:!0,opacity:.08,blending:cn,depthWrite:!1,side:mt,fog:!1})),this.beacon.position.set(0,this.denY,0),this.group.add(this.beacon)}buildRays(){let e=document.createElement("canvas");e.width=64,e.height=256;let t=e.getContext("2d"),n=t.createLinearGradient(0,0,0,256);n.addColorStop(0,"rgba(255,255,255,1)"),n.addColorStop(.5,"rgba(255,255,255,0.35)"),n.addColorStop(1,"rgba(255,255,255,0)"),t.fillStyle=n,t.fillRect(0,0,64,256);let i=t.createLinearGradient(0,0,64,0);i.addColorStop(0,"rgba(0,0,0,1)"),i.addColorStop(.5,"rgba(0,0,0,0)"),i.addColorStop(1,"rgba(0,0,0,1)"),t.globalCompositeOperation="destination-out",t.fillStyle=i,t.fillRect(0,0,64,256);let r=new Ps(e);this.rays=[],this.rayU={uVis:{value:1}};for(let a=0;a<22;a++){let o=new Gt({map:r,color:12578815,transparent:!0,opacity:0,blending:cn,depthWrite:!1,side:mt,fog:!1}),l=new kn(1,1);l.translate(0,-.5,0);let c=new Ze(l,o);c.userData={ox:(Math.random()-.5)*160,oz:(Math.random()-.5)*160,w:3+Math.random()*9,h:50+Math.random()*50,ph:Math.random()*6.28,base:.05+Math.random()*.08},c.frustumCulled=!1,c.renderOrder=6,this.rays.push(c),this.group.add(c)}}buildSnow(){let e=this.q==="low"?1200:2600,t=new Float32Array(e*3),n=new Float32Array(e);for(let a=0;a<e;a++)t[a*3]=Math.random()*70,t[a*3+1]=Math.random()*70,t[a*3+2]=Math.random()*70,n[a]=.5+Math.random()*1.5;let i=new tt;i.setAttribute("position",new Je(t,3)),i.setAttribute("aSize",new Je(n,1)),this.snowU={uCam:{value:new I},uTime:ea.uTime,uCol:{value:new ne(13626111)},uAlpha:{value:.55},uPx:{value:1}};let r=new ct({uniforms:this.snowU,transparent:!0,depthWrite:!1,blending:cn,vertexShader:`uniform vec3 uCam; uniform float uTime; uniform float uPx; attribute float aSize; varying float vA;
        void main(){
          vec3 p = position + vec3(sin(uTime*0.3+position.y)*0.6, -uTime*0.25, cos(uTime*0.2+position.x)*0.6);
          p = mod(p - uCam + 35.0, 70.0) - 35.0 + uCam;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          float d = -mv.z; vA = smoothstep(35.0, 6.0, d) * step(p.y, 0.0);
          gl_PointSize = aSize * uPx * 60.0 / max(d, 1.0);
          gl_Position = projectionMatrix * mv;
        }`,fragmentShader:`uniform vec3 uCol; uniform float uAlpha; varying float vA;
        void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.1, d) * vA * uAlpha; gl_FragColor = vec4(uCol * a, a); }`});this.snow=new Pi(i,r),this.snow.frustumCulled=!1,this.group.add(this.snow)}update(e,t,n,i,r){ea.uTime.value=t;let a=n.position,o=a.y<0,l=Gn(a.x,a.z),c=new ne(0,0,0),h=new ne(0,0,0),u=0;for(let[v,g]of Object.entries(l))g<=0||(c.add(new ne(Vn[v].fog).multiplyScalar(g)),h.add(new ne(Vn[v].fogDeep).multiplyScalar(g)),u+=Vn[v].density*g);let d=Math.max(0,-a.y),f=vn(0,120,d);if(c.lerp(h,f),o?(i.fog.color.copy(c),i.fog.density=u*(1+f*.4),i.background=c,this.waterU.uFogColor.value.copy(c),this.waterU.uFogDensity.value=i.fog.density,this.hemi.intensity=Ot(1.25,.22,f),this.hemi.color.copy(c).lerp(new ne(16777215),.3),this.hemi.groundColor.setHex(399394),this.sun.intensity=Ot(1.9,.12,vn(0,90,d)),this.sun.color.setHex(12578559),this.camLight.intensity=Ot(0,900,vn(50,140,d)*(l.abyss+l.glacier*.4)),ea.uCaus.value=1-l.abyss*.9,this.snow.visible=!0,this.snowU.uCol.value.copy(c).lerp(new ne(16777215),.6)):(i.fog.color.setHex(11128806),i.fog.density=.0016,i.background=this.skyCol||(this.skyCol=new ne(11128806)),this.hemi.intensity=1.6,this.hemi.color.setHex(13625599),this.hemi.groundColor.setHex(2775658),this.sun.intensity=3,this.sun.color.setHex(16773853),this.camLight.intensity=0,this.snow.visible=!1),this.snowU.uCam.value.copy(a),this.sun.castShadow){let v=this.sun.shadow.camera,g=this.shadowSpan;v.right!==g&&(v.left=v.bottom=-g,v.right=v.top=g,v.updateProjectionMatrix());let m=g*2/this.sun.shadow.mapSize.x,b=this.shadowFocus,w=Math.round(b.x/m)*m,y=Math.round(b.z/m)*m,S=Math.round(b.y/m)*m;this.sun.target.position.set(w,S,y),this.sun.position.set(w,S,y).addScaledVector(this.lightDir,350)}this.water.position.x=Math.round(a.x/20)*20,this.water.position.z=Math.round(a.z/20)*20,this.sky.position.copy(a);let p=o?(1-vn(10,85,d))*(1-l.abyss):0;for(let v of this.rays){let g=v.userData;v.position.set(g.ox+160*Math.round((a.x-g.ox)/160),0,g.oz+160*Math.round((a.z-g.oz)/160)),v.scale.set(g.w,g.h,1),v.rotation.set(0,Math.atan2(a.x-v.position.x,a.z-v.position.z),0),v.rotateZ(.18);let m=Math.hypot(a.x-v.position.x,a.z-v.position.z);v.material.opacity=p*g.base*(.6+.4*Math.sin(t*.5+g.ph))*vn(90,25,m)*vn(3,12,m),v.visible=v.material.opacity>.003}this.beacon&&(this.beacon.material.opacity=.05+.03*Math.sin(t*2))}};var Jc=class{constructor(e,t,n){this.max=t,this.n=0;let i=new tt;this.pos=new Float32Array(t*3),this.col=new Float32Array(t*3),this.size=new Float32Array(t),this.alpha=new Float32Array(t),this.kind=new Float32Array(t),i.setAttribute("position",new Je(this.pos,3).setUsage(qs)),i.setAttribute("color",new Je(this.col,3).setUsage(qs)),i.setAttribute("aSize",new Je(this.size,1).setUsage(qs)),i.setAttribute("aAlpha",new Je(this.alpha,1).setUsage(qs)),i.setAttribute("aKind",new Je(this.kind,1).setUsage(qs)),this.u={uPx:{value:1},uFogColor:{value:new ne},uFogDensity:{value:.01}};let r=new ct({uniforms:this.u,transparent:!0,depthWrite:!1,blending:n?cn:ls,vertexShader:`
        attribute float aSize; attribute float aAlpha; attribute float aKind;
        uniform float uPx; varying vec3 vC; varying float vA; varying float vK; varying float vD;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vD = -mv.z; vC = color; vA = aAlpha; vK = aKind;
          gl_PointSize = aSize * uPx * 420.0 / max(vD, 0.5);
          gl_Position = projectionMatrix * mv;
        }`,fragmentShader:`
        uniform vec3 uFogColor; uniform float uFogDensity;
        varying vec3 vC; varying float vA; varying float vK; varying float vD;
        void main(){
          vec2 p = gl_PointCoord - 0.5; float d = length(p);
          float a;
          if (vK < 0.5) { // soft cloud
            float n = sin(p.x * 13.0 + vA * 7.0) * sin(p.y * 11.0 - vA * 5.0) * 0.12;
            a = smoothstep(0.5, 0.05, d + n);
          } else if (vK < 1.5) { // bubble ring
            a = smoothstep(0.5, 0.42, d) * (0.35 + smoothstep(0.3, 0.45, d)) + smoothstep(0.2, 0.0, length(p + vec2(0.15, 0.15))) * 0.8;
          } else { // hard glow dot
            a = smoothstep(0.5, 0.0, d); a *= a;
          }
          a *= vA;
          if (a < 0.003) discard;
          float f = 1.0 - exp(-pow(uFogDensity * vD, 2.0));
          vec3 c = mix(vC, uFogColor, f * 0.85);
          gl_FragColor = vec4(c, a * (1.0 - f * 0.6));
        }`,vertexColors:!0});this.points=new Pi(i,r),this.points.frustumCulled=!1,this.points.renderOrder=n?8:7,e.add(this.points),this.vel=new Float32Array(t*3),this.life=new Float32Array(t),this.maxLife=new Float32Array(t),this.s0=new Float32Array(t),this.s1=new Float32Array(t),this.a0=new Float32Array(t),this.drag=new Float32Array(t),this.grav=new Float32Array(t)}spawn(e,t,n,i,r,a,o,l,c,h,u,d,f,p=0,v=1.5,g=0){let m=this.n<this.max?this.n++:Math.random()*this.max|0,b=m*3;this.pos[b]=e,this.pos[b+1]=t,this.pos[b+2]=n,this.vel[b]=i,this.vel[b+1]=r,this.vel[b+2]=a,this.col[b]=u,this.col[b+1]=d,this.col[b+2]=f,this.life[m]=o,this.maxLife[m]=o,this.s0[m]=l,this.s1[m]=c,this.a0[m]=h,this.kind[m]=p,this.drag[m]=v,this.grav[m]=g}update(e){let t=0;for(;t<this.n;){if(this.life[t]-=e,this.life[t]<=0){let o=--this.n;if(t!==o){for(let l=0;l<3;l++)this.pos[t*3+l]=this.pos[o*3+l],this.vel[t*3+l]=this.vel[o*3+l],this.col[t*3+l]=this.col[o*3+l];this.life[t]=this.life[o],this.maxLife[t]=this.maxLife[o],this.s0[t]=this.s0[o],this.s1[t]=this.s1[o],this.a0[t]=this.a0[o],this.kind[t]=this.kind[o],this.drag[t]=this.drag[o],this.grav[t]=this.grav[o]}continue}let i=t*3,r=Math.exp(-this.drag[t]*e);this.vel[i]*=r,this.vel[i+1]=this.vel[i+1]*r+this.grav[t]*e,this.vel[i+2]*=r,this.pos[i]+=this.vel[i]*e,this.pos[i+1]+=this.vel[i+1]*e,this.pos[i+2]+=this.vel[i+2]*e,this.kind[t]===1&&this.pos[i+1]>-.1&&(this.life[t]=0);let a=1-this.life[t]/this.maxLife[t];this.size[t]=this.s0[t]+(this.s1[t]-this.s0[t])*Math.sqrt(a),this.alpha[t]=this.a0[t]*(a<.1?a/.1:1-Math.pow((a-.1)/.9,1.5)),t++}let n=this.points.geometry;n.setDrawRange(0,this.n);for(let i of["position","color","aSize","aAlpha","aKind"])n.getAttribute(i).needsUpdate=!0}},jc=class{constructor(e,t){this.scene=e,this.camera=t,this.soft=new Jc(e,3500,!1),this.glow=new Jc(e,3e3,!0),this.shocks=[],this.layer=document.getElementById("fx-layer"),this.texts=[],this.v=new I}setFog(e,t,n){for(let i of[this.soft,this.glow])i.u.uFogColor.value.copy(e),i.u.uFogDensity.value=t,i.u.uPx.value=n}blood(e,t=1,n=14,i=null){for(let r=0;r<n;r++){let a=t*(.6+Math.random()*.8),o=(Math.random()-.5)*2.4*t+(i?i.x*2*t:0),l=(Math.random()-.5)*2*t+(i?i.y*2*t:0),c=(Math.random()-.5)*2.4*t+(i?i.z*2*t:0),h=.55+Math.random()*.35;this.soft.spawn(e.x+(Math.random()-.5)*t*.5,e.y+(Math.random()-.5)*t*.5,e.z+(Math.random()-.5)*t*.5,o,l,c,2.2+Math.random()*2.5,a*.4,a*(2.2+Math.random()*1.6),.75,.42*h,.02,.03*h,0,1.2,.05)}for(let r=0;r<n/3;r++)this.soft.spawn(e.x,e.y,e.z,(Math.random()-.5)*6*t,(Math.random()-.3)*5*t,(Math.random()-.5)*6*t,.8+Math.random()*.5,t*.12,t*.25,.9,.6,.03,.04,2,3,-2)}ink(e,t=1){for(let n=0;n<28;n++){let i=t*(1+Math.random());this.soft.spawn(e.x,e.y,e.z,(Math.random()-.5)*5*t,(Math.random()-.5)*4*t,(Math.random()-.5)*5*t,4+Math.random()*3,i,i*5,.95,.02,.02,.04,0,1,0)}}bubbles(e,t=6,n=.5,i=1){for(let r=0;r<t;r++)this.glow.spawn(e.x+(Math.random()-.5)*n,e.y+(Math.random()-.5)*n,e.z+(Math.random()-.5)*n,(Math.random()-.5)*.6,.6+Math.random()*1.2,(Math.random()-.5)*.6,1.5+Math.random()*2.5,.05*i,.12*i,.45,.75,.9,1,1,.4,2.5)}wake(e,t,n,i=2){for(let r=0;r<i;r++)this.glow.spawn(e.x+(Math.random()-.5)*n*.3,e.y+(Math.random()-.5)*n*.3,e.z+(Math.random()-.5)*n*.3,-t.x*2+(Math.random()-.5),-t.y*2+Math.random()*.8,-t.z*2+(Math.random()-.5),.8+Math.random(),.03*n+.02,.09*n+.04,.4,.8,.92,1,1,1.5,2)}sparks(e,t,n=14,i=6,r=.15,a=.6){let o=new ne(t);for(let l=0;l<n;l++){let c=new I().randomDirection().multiplyScalar(i*(.4+Math.random()*.8));this.glow.spawn(e.x,e.y,e.z,c.x,c.y,c.z,a*(.6+Math.random()*.8),r,r*.3,1,o.r,o.g,o.b,2,3,0)}}pickupGlow(e,t,n=.6){let i=new ne(t);this.glow.spawn(e.x,e.y,e.z,0,.5,0,.35,n,n*2.5,.9,i.r,i.g,i.b,2,2,0)}splash(e,t=1){for(let n=0;n<40*Math.min(2,t);n++){let i=Math.random()*Math.PI*2,r=(1+Math.random()*4)*t;this.glow.spawn(e.x+Math.cos(i)*t*.5,.2,e.z+Math.sin(i)*t*.5,Math.cos(i)*r,(4+Math.random()*7)*Math.sqrt(t),Math.sin(i)*r,1+Math.random()*.8,.15*t,.5*t,.85,.92,.97,1,2,.4,-14)}for(let n=0;n<18;n++)this.soft.spawn(e.x+(Math.random()-.5)*t*2,.3,e.z+(Math.random()-.5)*t*2,(Math.random()-.5)*2,.6+Math.random(),(Math.random()-.5)*2,1.5+Math.random(),t*.6,t*2.4,.5,.9,.96,1,0,1.5,0);this.bubbles(new I(e.x,-1.5,e.z),30,t*2.5,t)}sand(e,t=1){for(let n=0;n<10;n++)this.soft.spawn(e.x,e.y,e.z,(Math.random()-.5)*3*t,Math.random()*1.5*t,(Math.random()-.5)*3*t,2+Math.random()*2,t*.5,t*2.5,.4,.75,.7,.55,0,1.4,0)}shock(e,t,n,i=.5,r={}){let a=this.shocks.find(o=>!o.active);if(!a){let o=new ct({transparent:!0,depthWrite:!1,blending:cn,side:mt,uniforms:{uCol:{value:new ne},uA:{value:1}},vertexShader:"varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }",fragmentShader:"uniform vec3 uCol; uniform float uA; varying vec3 vN; varying vec3 vV; void main(){ float f = 1.0 - abs(dot(vN, vV)); f = pow(f, 2.5); gl_FragColor = vec4(uCol * (f + 0.05) * uA, 1.0); }"});a={mesh:new Ze(new Dt(1,32,20),o),active:!1},a.mesh.renderOrder=9,this.scene.add(a.mesh),this.shocks.push(a)}return a.active=!0,a.t=0,a.dur=i,a.r=t,a.grow=r.grow??!0,a.follow=r.follow||null,a.base=r.alpha??1,a.mesh.visible=!0,a.mesh.position.copy(e),a.mesh.material.uniforms.uCol.value.set(n),a.mesh.scale.setScalar(a.grow?.01:t),a}text(e,t,n="",i=.9){let r=this.texts.find(a=>!a.active);if(!r){let a=document.createElement("div");a.className="ftext",this.layer.appendChild(a),r={el:a,active:!1},this.texts.push(r)}return r.active=!0,r.t=0,r.life=i,r.pos=e.clone(),r.el.textContent=t,r.el.className="ftext "+n,r.el.style.display="block",r.dx=(Math.random()-.5)*40,r}update(e){this.soft.update(e),this.glow.update(e);for(let i of this.shocks){if(!i.active)continue;i.t+=e;let r=i.t/i.dur;if(r>=1){i.active=!1,i.mesh.visible=!1;continue}i.follow&&i.mesh.position.copy(i.follow),i.grow&&i.mesh.scale.setScalar(Math.max(.01,i.r*(1-Math.pow(1-r,3)))),i.mesh.material.uniforms.uA.value=i.base*(i.grow?1-r:(.5+.5*Math.sin(i.t*18))*(r<.9?1:(1-r)*10))}let t=innerWidth,n=innerHeight;for(let i of this.texts){if(!i.active)continue;if(i.t+=e,i.t>i.life){i.active=!1,i.el.style.display="none";continue}if(this.v.copy(i.pos).project(this.camera),this.v.z>1){i.el.style.display="none";continue}i.el.style.display="block";let r=(this.v.x*.5+.5)*t+i.dx*(i.t/i.life),a=(-this.v.y*.5+.5)*n-60*(i.t/i.life),o=i.t/i.life;i.el.style.transform=`translate(${r}px, ${a}px) translate(-50%,-50%) scale(${o<.12?.6+o*4:1.08-o*.15})`,i.el.style.opacity=o<.7?1:(1-o)/.3}}};var Qc=class{constructor(){this.ctx=null,this.intensity=0,this.boss=0,this.under=!0,this.vol=.8,this.musicVol=.6}init(){if(this.ctx){this.ctx.state==="suspended"&&this.ctx.resume();return}let e=window.AudioContext||window.webkitAudioContext;if(!e)return;let t=this.ctx=new e;this.master=t.createGain(),this.master.gain.value=this.vol,this.muffle=t.createBiquadFilter(),this.muffle.type="lowpass",this.muffle.frequency.value=1400,this.muffle.Q.value=.4,this.comp=t.createDynamicsCompressor(),this.comp.threshold.value=-16,this.comp.ratio.value=4,this.muffle.connect(this.comp),this.comp.connect(this.master),this.master.connect(t.destination),this.sfx=t.createGain(),this.sfx.gain.value=.9,this.sfx.connect(this.muffle),this.ui=t.createGain(),this.ui.gain.value=.7,this.ui.connect(this.comp),this.music=t.createGain(),this.music.gain.value=this.musicVol*.5,this.music.connect(this.comp),this.verb=t.createConvolver();let n=t.sampleRate*2.6,i=t.createBuffer(2,n,t.sampleRate);for(let h=0;h<2;h++){let u=i.getChannelData(h);for(let d=0;d<n;d++)u[d]=(Math.random()*2-1)*Math.pow(1-d/n,2.6)}this.verb.buffer=i,this.verbGain=t.createGain(),this.verbGain.gain.value=.35,this.sfx.connect(this.verb),this.music.connect(this.verb),this.verb.connect(this.verbGain),this.verbGain.connect(this.muffle);let r=t.createBuffer(1,t.sampleRate*2,t.sampleRate),a=r.getChannelData(0),o=0;for(let h=0;h<a.length;h++){let u=Math.random()*2-1;a[h]=u}this.noiseBuf=r;let l=t.createBuffer(1,t.sampleRate*4,t.sampleRate),c=l.getChannelData(0);for(let h=0;h<c.length;h++){let u=Math.random()*2-1;o=(o+.02*u)/1.02,c[h]=o*3.5}this.brownBuf=l,this.startAmbience(),this.startMusic()}setVolume(e,t){this.vol=e,this.musicVol=t,this.ctx&&(this.master.gain.setTargetAtTime(e,this.ctx.currentTime,.05),this.music.gain.setTargetAtTime(t*.5,this.ctx.currentTime,.1))}setUnderwater(e){if(!this.ctx||e===this.under)return;this.under=e;let t=this.ctx.currentTime;this.muffle.frequency.setTargetAtTime(e?1400:16e3,t,.08),this.ambUnder.gain.setTargetAtTime(e?.5:0,t,.1),this.ambAbove.gain.setTargetAtTime(e?0:.35,t,.1)}startAmbience(){let e=this.ctx,t=e.createBufferSource();t.buffer=this.brownBuf,t.loop=!0;let n=e.createBiquadFilter();n.type="lowpass",n.frequency.value=380,this.ambUnder=e.createGain(),this.ambUnder.gain.value=.5;let i=e.createOscillator();i.frequency.value=.07;let r=e.createGain();r.gain.value=140,i.connect(r),r.connect(n.frequency),i.start(),t.connect(n),n.connect(this.ambUnder),this.ambUnder.connect(this.comp),t.start();let a=e.createBufferSource();a.buffer=this.noiseBuf,a.loop=!0;let o=e.createBiquadFilter();o.type="bandpass",o.frequency.value=700,o.Q.value=.6,this.ambAbove=e.createGain(),this.ambAbove.gain.value=0;let l=e.createOscillator();l.frequency.value=.18;let c=e.createGain();c.gain.value=.15,l.connect(c),c.connect(this.ambAbove.gain),l.start(),a.connect(o),o.connect(this.ambAbove),this.ambAbove.connect(this.comp),a.start()}startMusic(){let e=this.ctx;this.beat=0,this.nextT=e.currentTime+.2,this.prog=[[50,57,62,65],[46,53,58,62],[48,55,60,63],[45,52,57,60]],this.chord=0}mtof(e){return 440*Math.pow(2,(e-69)/12)}schedule(){if(!this.ctx)return;let e=this.ctx,n=60/(84+this.intensity*18+this.boss*10)/2;for(;this.nextT<e.currentTime+.25;){let i=this.nextT,r=this.beat%32;r===0&&(this.chord=(this.chord+1)%this.prog.length,this.pad(i,this.prog[this.chord],n*32));let a=this.prog[this.chord][0]-12;(r%4===0||this.intensity>.4&&r%4===3)&&this.bass(i,this.mtof(a),n*1.5,.22+this.intensity*.15),this.intensity>.25&&((r%8===0||r%8===5)&&this.drum(i,55,.5*this.intensity+.2*this.boss),r%8===4&&this.snare(i,.12*this.intensity+.1*this.boss),this.intensity>.6&&r%2===1&&this.hat(i,.04)),this.boss>.5&&r%16===8&&this.brass(i,this.mtof(a+12),n*6),this.intensity<.3&&r%16===10&&Math.random()<.5&&this.bell(i,this.mtof(this.prog[this.chord][1+(Math.random()*3|0)]+12),.05),Math.random()<.004&&this.under&&this.whale(i),this.beat++,this.nextT+=n}}pad(e,t,n){let i=this.ctx,r=i.createGain();r.gain.setValueAtTime(0,e),r.gain.linearRampToValueAtTime(.06,e+2),r.gain.linearRampToValueAtTime(0,e+n+1.5);let a=i.createBiquadFilter();a.type="lowpass",a.frequency.value=700+this.intensity*900,a.Q.value=.7,r.connect(a),a.connect(this.music);for(let o of t)for(let l of[-7,7]){let c=i.createOscillator();c.type="sawtooth",c.frequency.value=this.mtof(o),c.detune.value=l,c.connect(r),c.start(e),c.stop(e+n+2)}}bass(e,t,n,i){let r=this.ctx,a=r.createOscillator();a.type="triangle",a.frequency.value=t;let o=r.createGain();o.gain.setValueAtTime(i,e),o.gain.exponentialRampToValueAtTime(.001,e+n),a.connect(o),o.connect(this.music),a.start(e),a.stop(e+n+.05)}drum(e,t,n){let i=this.ctx,r=i.createOscillator();r.frequency.setValueAtTime(t*2.2,e),r.frequency.exponentialRampToValueAtTime(t,e+.12);let a=i.createGain();a.gain.setValueAtTime(n,e),a.gain.exponentialRampToValueAtTime(.001,e+.45),r.connect(a),a.connect(this.music),r.start(e),r.stop(e+.5)}snare(e,t){let n=this.ctx,i=n.createBufferSource();i.buffer=this.noiseBuf;let r=n.createBiquadFilter();r.type="bandpass",r.frequency.value=1200;let a=n.createGain();a.gain.setValueAtTime(t,e),a.gain.exponentialRampToValueAtTime(.001,e+.2),i.connect(r),r.connect(a),a.connect(this.music),i.start(e,Math.random()),i.stop(e+.25)}hat(e,t){let n=this.ctx,i=n.createBufferSource();i.buffer=this.noiseBuf;let r=n.createBiquadFilter();r.type="highpass",r.frequency.value=6e3;let a=n.createGain();a.gain.setValueAtTime(t,e),a.gain.exponentialRampToValueAtTime(.001,e+.05),i.connect(r),r.connect(a),a.connect(this.music),i.start(e,Math.random()),i.stop(e+.08)}brass(e,t,n){let i=this.ctx,r=i.createGain();r.gain.setValueAtTime(0,e),r.gain.linearRampToValueAtTime(.09,e+.15),r.gain.exponentialRampToValueAtTime(.001,e+n);let a=i.createBiquadFilter();a.type="lowpass",a.frequency.setValueAtTime(400,e),a.frequency.linearRampToValueAtTime(1600,e+.2),a.frequency.linearRampToValueAtTime(500,e+n);for(let o of[0,7,-5]){let l=i.createOscillator();l.type="sawtooth",l.frequency.value=t,l.detune.value=o,l.connect(a),l.start(e),l.stop(e+n)}a.connect(r),r.connect(this.music)}bell(e,t,n){let i=this.ctx;for(let[r,a]of[[1,1],[2.76,.4],[5.4,.2]]){let o=i.createOscillator();o.frequency.value=t*r;let l=i.createGain();l.gain.setValueAtTime(n*a,e),l.gain.exponentialRampToValueAtTime(1e-4,e+2.5),o.connect(l),l.connect(this.music),o.start(e),o.stop(e+2.6)}}whale(e){let t=this.ctx,n=t.createOscillator();n.type="sine";let i=180+Math.random()*200;n.frequency.setValueAtTime(i,e),n.frequency.linearRampToValueAtTime(i*(1.3+Math.random()*.6),e+1.2),n.frequency.linearRampToValueAtTime(i*.8,e+2.6);let r=t.createGain();r.gain.setValueAtTime(0,e),r.gain.linearRampToValueAtTime(.05,e+.5),r.gain.linearRampToValueAtTime(0,e+2.8),n.connect(r),r.connect(this.sfx),n.start(e),n.stop(e+3)}_noise(e,t,n,i,r,a,o=this.sfx,l=null){let c=this.ctx,h=c.createBufferSource();h.buffer=this.noiseBuf;let u=c.createBiquadFilter();u.type=n,u.frequency.setValueAtTime(i,e),u.Q.value=r,l&&u.frequency.exponentialRampToValueAtTime(l,e+t);let d=c.createGain();d.gain.setValueAtTime(a,e),d.gain.exponentialRampToValueAtTime(.001,e+t),h.connect(u),u.connect(d),d.connect(o),h.start(e,Math.random()*1.5),h.stop(e+t+.02)}_tone(e,t,n,i,r,a,o=this.sfx,l=.005){let c=this.ctx,h=c.createOscillator();h.type=t,h.frequency.setValueAtTime(n,e),i&&h.frequency.exponentialRampToValueAtTime(i,e+r);let u=c.createGain();u.gain.setValueAtTime(1e-4,e),u.gain.linearRampToValueAtTime(a,e+l),u.gain.exponentialRampToValueAtTime(.001,e+r),h.connect(u),u.connect(o),h.start(e),h.stop(e+r+.02)}play(e,t={}){if(!this.ctx)return;let n=this.ctx.currentTime,i=t.pitch??1,r=t.vol??1;switch(e){case"bite":this._noise(n,.08,"bandpass",2400*i,1.2,.5*r),this._tone(n,"sine",140*i,50,.18,.7*r);break;case"crunch":for(let a=0;a<4;a++)this._noise(n+a*.035,.05,"bandpass",(1400+Math.random()*1800)*i,2,.35*r);this._tone(n,"sine",90,40,.25,.6*r);break;case"miss":this._noise(n,.12,"bandpass",900,.8,.25*r,this.sfx,300);break;case"gulp":this._tone(n,"sine",300*i,90,.18,.4*r),this._tone(n+.07,"sine",220*i,70,.15,.3*r);break;case"whip":this._noise(n,.3,"bandpass",500,1,.6*r,this.sfx,2200),this._tone(n,"sine",70,35,.3,.6*r);break;case"dash":this._noise(n,.35,"bandpass",400,.7,.5*r,this.sfx,1800);break;case"hurt":this._tone(n,"sawtooth",120,45,.3,.35*r),this._noise(n,.2,"lowpass",600,1,.5*r);break;case"pickup":this._tone(n,"sine",700*i,1100*i,.09,.12*r,this.ui);break;case"levelup":{[0,4,7,12,16,19].forEach((o,l)=>this._tone(n+l*.07,"triangle",523*Math.pow(2,o/12),null,.6,.18,this.ui,.01)),this._tone(n,"sine",80,160,1.2,.4,this.ui,.2);break}case"splash":this._noise(n,.7*r+.2,"highpass",900,.5,.7*Math.min(1.5,r)),this._noise(n,.5,"lowpass",300,1,.6*r);break;case"sonar":this._tone(n,"sine",1300,1250,.6,.25,this.ui,.005),this._tone(n+.35,"sine",1300,1250,.6,.1,this.ui,.005),this._tone(n+.7,"sine",1300,1250,.6,.04,this.ui,.005);break;case"crit":this._tone(n,"square",900,300,.12,.12,this.ui),this._noise(n,.1,"highpass",3e3,1,.3);break;case"parry":this._tone(n,"triangle",1500,900,.3,.25,this.ui),this._noise(n,.2,"bandpass",3500,3,.4),this._tone(n,"sine",90,40,.4,.7);break;case"roar":this._tone(n,"sawtooth",70*i,45*i,1.4,.45*r,this.sfx,.15),this._tone(n,"sawtooth",73*i,46*i,1.4,.35*r,this.sfx,.15),this._noise(n,1.2,"lowpass",500,2,.5*r);break;case"warn":this._tone(n,"sine",300,600,.25,.18,this.ui);break;case"zap":this._noise(n,.25,"bandpass",4e3,4,.5),this._tone(n,"square",1800,200,.2,.1);break;case"freeze":this._noise(n,.6,"highpass",5e3,1,.3),this._tone(n,"triangle",2400,1200,.5,.1,this.ui);break;case"shell":this._tone(n,"triangle",200,400,.4,.3),this._noise(n,.3,"bandpass",800,2,.3);break;case"frenzy":this._tone(n,"sawtooth",110,220,.6,.3),this._tone(n,"sawtooth",165,330,.6,.2);break;case"chest":[0,4,7,11,14].forEach((a,o)=>this._tone(n+o*.06,"sine",660*Math.pow(2,a/12),null,.5,.14,this.ui));break;case"click":this._tone(n,"sine",900,600,.05,.12,this.ui);break;case"buy":this._tone(n,"triangle",600,900,.12,.18,this.ui),this._tone(n+.06,"triangle",900,1300,.12,.14,this.ui);break;case"deny":this._tone(n,"square",180,140,.15,.08,this.ui);break;case"pack":this._noise(n,.4,"highpass",2500,1,.4,this.ui,8e3),this._tone(n,"sine",200,800,.4,.2,this.ui);break;case"flip":this._noise(n,.08,"bandpass",3e3,2,.3,this.ui);break;case"rare":[0,7,12].forEach((a,o)=>this._tone(n+o*.05,"triangle",784*Math.pow(2,a/12),null,.7,.15,this.ui));break;case"legend":[0,4,7,12,16,19,24].forEach((a,o)=>this._tone(n+o*.05,"triangle",523*Math.pow(2,a/12),null,1.2,.16,this.ui)),this._tone(n,"sine",65,130,1.5,.4,this.ui,.1);break;case"death":this._tone(n,"sawtooth",200,40,1.8,.35,this.ui,.05),this._noise(n,1.5,"lowpass",400,1,.4,this.ui);break;case"heart":this._tone(n,"sine",60,40,.15,.5*r,this.ui),this._tone(n+.18,"sine",55,38,.15,.35*r,this.ui);break;case"stamina":this._tone(n,"sine",400,300,.1,.05,this.ui);break}}};var eh=class{constructor(e){this.canvas=e,this.down=new Set,this.pressed=new Set,this.mdx=0,this.mdy=0,this.mouse=[!1,!1,!1],this.mPressed=[!1,!1,!1],this.locked=!1,this.wheel=0,this.enabled=!0,addEventListener("keydown",t=>{if(t.repeat)return;let n=t.code;this.down.add(n),this.pressed.add(n),["Space","Tab","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","ControlLeft"].includes(n)&&t.preventDefault()}),addEventListener("keyup",t=>{this.down.delete(t.code)}),addEventListener("blur",()=>{this.down.clear(),this.mouse=[!1,!1,!1]}),addEventListener("mousemove",t=>{this.locked?(this.mdx+=t.movementX,this.mdy+=t.movementY):this.mouse[0]&&this.dragLook&&(this.mdx+=t.movementX,this.mdy+=t.movementY)}),e.addEventListener("mousedown",t=>{this.mouse[t.button]=!0,this.mPressed[t.button]=!0,this.wantLock&&!this.locked&&this.requestLock()}),addEventListener("mouseup",t=>{this.mouse[t.button]=!1}),e.addEventListener("contextmenu",t=>t.preventDefault()),addEventListener("wheel",t=>{this.wheel+=Math.sign(t.deltaY)},{passive:!0}),document.addEventListener("pointerlockchange",()=>{this.locked=document.pointerLockElement===e}),this.wantLock=!1}requestLock(){try{let e=this.canvas.requestPointerLock({unadjustedMovement:!1});e&&e.catch&&e.catch(()=>{})}catch{}}exitLock(){document.pointerLockElement&&document.exitPointerLock()}key(e){return this.down.has(e)}hit(e){return this.pressed.has(e)}any(...e){return e.some(t=>this.down.has(t))}anyHit(...e){return e.some(t=>this.pressed.has(t))}endFrame(){this.pressed.clear(),this.mPressed=[!1,!1,!1],this.mdx=0,this.mdy=0,this.wheel=0}};var eM=`
attribute float aSpine;
attribute float aPart;
attribute float aGlow;
uniform float uTime, uPhase, uAmp, uFreq, uBend, uJaw, uFlap, uPulse;
uniform vec3 uHinge;
varying float vGlow;
varying vec3 vObj;
varying float vSp;
varying float vPart;
#ifdef USE_INSTANCING
attribute float aIPhase;
#endif
`,tM=`
vec3 transformed = vec3(position);
float ph = uPhase;
#ifdef USE_INSTANCING
ph += aIPhase;
#endif
vGlow = aGlow;
vObj = position; vSp = aSpine; vPart = aPart;
if (aPart > 0.5 && aPart < 1.5) {
  vec3 p = transformed - uHinge;
  float c = cos(uJaw), s = sin(uJaw);
  transformed = uHinge + vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c);
}
if (aPart > 1.5 && aPart < 3.5) {
  float f = sin(uTime * uFreq * 0.45 + ph + (aPart > 2.5 ? 0.0 : 0.0)) * uFlap;
  transformed.y += f * abs(transformed.x) * 1.4;
  transformed.z -= abs(f) * abs(transformed.x) * 0.3;
}
if (aPart > 4.5) {
  float pl = 1.0 + sin(uTime * uFreq * 0.5 + ph) * uPulse;
  transformed.xy *= pl;
}
float sp = clamp(aSpine, 0.0, 2.0);
float env = smoothstep(0.1, 1.0, sp);
env = env * env * 0.75 + env * 0.25;
float wave = sin(uTime * uFreq + ph - sp * 5.2);
transformed.x += wave * uAmp * env;
if (aPart > 3.5 && aPart < 4.5) {
  transformed.y += cos(uTime * uFreq * 0.7 + ph - sp * 6.0) * uAmp * 0.8 * env;
  transformed.x += sin(uTime * uFreq * 0.5 + ph * 1.7 - sp * 4.0 + position.y * 9.0) * uAmp * 0.6 * env;
}
float bs = sp - 0.32;
transformed.x += uBend * bs * bs * (bs > 0.0 ? 1.0 : 0.6);
`,nM=`
uniform vec3 uGlowCol;
uniform vec3 uRim;
uniform float uHit;
uniform float uFreeze;
uniform float uGill, uDetail, uScar;
varying float vGlow;
varying vec3 vObj;
varying float vSp;
varying float vPart;
float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float n3(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z);
}
// Surface height: skin wrinkles, fine denticles, gill slits, healed scars.
float skinH(vec3 p, out float slit) {
  float h = n3(p * 38.0) * 0.5 + n3(p * 90.0) * 0.25 + n3(p * vec3(30.0, 60.0, 10.0)) * 0.35;
  slit = 0.0;
  if (uGill > 0.5 && vPart < 0.5 && vSp > 0.235 && vSp < 0.34 && abs(p.x) > 0.02 && abs(p.y + 0.005) < 0.05) {
    float f = fract((vSp - 0.235) / 0.021);
    slit = smoothstep(0.3, 0.5, f) * smoothstep(0.7, 0.5, f) * smoothstep(0.05, 0.02, abs(p.y + 0.005));
    h -= slit * 2.2;
  }
  if (uScar > 0.0 && vPart < 0.5) {
    float sc = 0.0;
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float d = abs(p.y - 0.02 + sin(p.z * 30.0 + fi * 2.0) * 0.006 - (fi - 1.0) * 0.018 + p.z * 0.15);
      sc += smoothstep(0.004, 0.0, d) * step(0.0, p.z - 0.05 - fi * 0.04) * step(p.z, 0.2 - fi * 0.03) * step(fi, uScar - 0.5);
    }
    h += sc * 1.4; slit += sc * 0.3;
  }
  return h;
}
vec3 skinBump(vec3 surf_pos, vec3 surf_norm, float h, float scale) {
  vec3 sx = dFdx(surf_pos), sy = dFdy(surf_pos);
  vec3 r1 = cross(sy, surf_norm), r2 = cross(surf_norm, sx);
  float det = dot(sx, r1);
  vec2 dh = vec2(dFdx(h), dFdy(h)) * scale;
  vec3 grad = sign(det) * (dh.x * r1 + dh.y * r2);
  return normalize(abs(det) * surf_norm - grad);
}
`,iM=`
#include <emissivemap_fragment>
float rimT = 1.0 - abs(dot(normal, normalize(vViewPosition)));
totalEmissiveRadiance += uRim * pow(rimT, 3.0) * 0.9;
totalEmissiveRadiance += vGlow * uGlowCol;
totalEmissiveRadiance += uHit * vec3(1.0, 0.28, 0.22);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.75, 0.92, 1.0), uFreeze * 0.7);
totalEmissiveRadiance += uFreeze * vec3(0.1, 0.25, 0.4);
`;function Id(s={}){let e={uTime:{value:0},uPhase:{value:Math.random()*6.28},uAmp:{value:.06},uFreq:{value:7},uBend:{value:0},uJaw:{value:0},uFlap:{value:.35},uPulse:{value:0},uHinge:{value:new I(0,-.03,.3)},uGlowCol:{value:new ne(s.glow??0)},uRim:{value:new ne(s.rim??2781082)},uHit:{value:0},uFreeze:{value:0},uGill:{value:s.gill?1:0},uDetail:{value:s.detail??1},uScar:{value:0}},t={vertexColors:!0,roughness:s.rough??.48,metalness:s.metal??.05,side:mt,transparent:!!s.transparent,opacity:s.opacity??1,depthWrite:!s.transparent},n=s.physical?new Yt({...t,clearcoat:.55,clearcoatRoughness:.28,sheen:0}):new dt(t);return n.userData.u=e,n.onBeforeCompile=i=>{Object.assign(i.uniforms,e),i.vertexShader=i.vertexShader.replace("#include <common>",`#include <common>
`+eM).replace("#include <begin_vertex>",tM),i.fragmentShader=i.fragmentShader.replace("#include <common>",`#include <common>
`+nM).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        float skSlit; float skH = skinH(vObj, skSlit);
        float skFade = 1.0 - smoothstep(0.004, 0.02, length(fwidth(vObj)));
        normal = skinBump(-vViewPosition, normal, skH * uDetail * skFade, 0.012);
        diffuseColor.rgb *= (0.9 + 0.2 * n3(vObj * 22.0)) * (1.0 - skSlit * 0.65);
        roughnessFactor = clamp(roughnessFactor + (n3(vObj * 14.0) - 0.5) * 0.25, 0.15, 1.0);`).replace("#include <emissivemap_fragment>",iM)},n.customProgramCacheKey=()=>"swim-v4"+(s.transparent?"t":"")+(s.physical?"p":""),n}var He=s=>new ne(s),zm=(s,e,t)=>new ne().copy(s).lerp(e,Math.max(0,Math.min(1,t))),Hm=(s,e,t)=>{let n=Math.max(0,Math.min(1,(t-s)/(e-s)));return n*n*(3-2*n)};function th(s,e,t,n,i){if(s<e)return Math.pow(Math.sin(s/e*Math.PI/2),t);let r=(s-e)/(1-e);return i+(1-i)*Math.pow(Math.cos(r*Math.PI/2),n)}function fs(s,{color:e,colorFn:t,part:n=0,glow:i=0}){s.deleteAttribute("uv"),s.index===null&&(s=s),s.getAttribute("normal")||s.computeVertexNormals();let r=s.getAttribute("position").count,a=new Float32Array(r*3),o=new Float32Array(r),l=new Float32Array(r),c=s.getAttribute("position");for(let h=0;h<r;h++){let u=t?t(c.getX(h),c.getY(h),c.getZ(h)):e;a[h*3]=u.r,a[h*3+1]=u.g,a[h*3+2]=u.b,o[h]=n,l[h]=typeof i=="function"?i(c.getX(h),c.getY(h),c.getZ(h)):i}return s.setAttribute("color",new Je(a,3)),s.setAttribute("aPart",new Je(o,1)),s.setAttribute("aGlow",new Je(l,1)),s}function Cd({segs:s=40,rings:e=16,prof:t,colorFn:n,glowFn:i,u0:r=0,u1:a=1,a0:o=0,a1:l=Math.PI*2,closed:c=!0,scale:h=1,part:u=0,yOff:d=0}){let f=[],p=[],v=[],g=[],m=c?e:e+1;for(let w=0;w<=s;w++){let y=r+(a-r)*(w/s),S=t(y),M=.5-y;for(let x=0;x<m;x++){let _=o+(l-o)*(x/e),R=Math.sin(_),T=Math.cos(_);f.push(R*S.w*h,S.cy+d+T*S.h*h,M);let C=n(y,T,R);p.push(C.r,C.g,C.b),v.push(i?i(y,T,R):0)}}for(let w=0;w<s;w++)for(let y=0;y<e;y++){let S=c?(y+1)%e:y+1,M=w*m+y,x=w*m+S,_=(w+1)*m+y,R=(w+1)*m+S;g.push(M,x,_,x,R,_)}let b=new tt;return b.setAttribute("position",new ze(f,3)),b.setAttribute("color",new ze(p,3)),b.setAttribute("aGlow",new ze(v,1)),b.setAttribute("aPart",new ze(new Array(f.length/3).fill(u),1)),b.setIndex(g),b.computeVertexNormals(),b}function ds(s,e,t,n=0,i=0){let r=new rs;r.moveTo(s[0][0],s[0][1]);for(let l=1;l<s.length;l++)r.lineTo(s[l][0],s[l][1]);let a=new Ns(r,4),o=a.getAttribute("position");for(let l=0;l<o.count;l++){let[c,h,u]=e(o.getX(l),o.getY(l));o.setXYZ(l,c,h,u)}return a.computeVertexNormals(),fs(a,{colorFn:(l,c,h)=>t(l,c,h),part:n,glow:i})}function ti(s,e=4,t=!0){let n=[],i=s.length;for(let r=0;r<(t?i:i-1);r++){let a=s[(r-1+i)%i],o=s[r],l=s[(r+1)%i],c=s[(r+2)%i];for(let h=0;h<e;h++){let u=h/e,d=u*u,f=d*u;n.push([.5*(2*o[0]+(-a[0]+l[0])*u+(2*a[0]-5*o[0]+4*l[0]-c[0])*d+(-a[0]+3*o[0]-3*l[0]+c[0])*f),.5*(2*o[1]+(-a[1]+l[1])*u+(2*a[1]-5*o[1]+4*l[1]-c[1])*d+(-a[1]+3*o[1]-3*l[1]+c[1])*f)])}}return n}function Gi(s,e,t,n,i,r=1,a=1,o=1,l=0,c=0,h=10){let u=new Dt(s,h,Math.max(6,h-2));return u.scale(r,a,o),u.translate(e,t,n),fs(u,{color:i,part:l,glow:c})}function yi(s,e,t,n,i,r,a,o,l,c=0,h=0,u=6){let d=new is(s,e,u);return d.translate(0,e/2,0),d.rotateX(r),d.rotateY(a),d.rotateZ(o),d.translate(t,n,i),fs(d,{color:l,part:c,glow:h})}function ta(s,e,t,n,i=4,r=5,a=0){let o=new Dr(s.map(f=>new I(...f))),l=new as(o,Math.max(6,s.length*4),1,r,!1),c=l.getAttribute("position"),h=Math.max(6,s.length*4),u=r+1,d=new I;for(let f=0;f<=h;f++){let p=f/h,v=o.getPointAt(p),g=e+(t-e)*p;for(let m=0;m<u;m++){let b=f*u+m;d.fromBufferAttribute(c,b).sub(v).multiplyScalar(g).add(v),c.setXYZ(b,d.x,d.y,d.z)}}return l.computeVertexNormals(),fs(l,{color:n,part:i,glow:a})}function Do(s){let e=zc(s,!1),t=e.getAttribute("position"),n=new Float32Array(t.count);for(let i=0;i<t.count;i++)n[i]=.5-t.getZ(i);return e.setAttribute("aSpine",new Je(n,1)),e.computeBoundingSphere(),e}function Vm(s){let e=s.w,t=s.h,n=y=>({w:e[0]*th(y,e[1],e[2],e[3],e[4]),h:t[0]*th(y,t[1],t[2],t[3],t[4]),cy:s.cy?s.cy(y):0}),i=He(s.top),r=He(s.belly),a=(y,S,M)=>{let x=Hm(s.line??-.25,(s.line??-.25)+.35,S),_=zm(r,i,x);return s.pattern&&(_=s.pattern(y,S,M,_)||_),_},o=s.jaw?s.jaw.u:0,l=He(4853010),c=(y,S,M)=>s.jaw&&y<o*.97&&S<-.25?l:a(y,S,M),h=[],u=s.glowFn||null,d=Cd({segs:s.segs||40,rings:s.rings||16,prof:n,colorFn:c,glowFn:u});h.push(d);let f={prof:n,top:i,belly:r,shade:a},p=y=>{let S=n(y);return S.cy+S.h},v=y=>{let S=n(y);return S.cy-S.h};f.topAt=p,f.botAt=v;let g=He(s.finCol??s.top).multiplyScalar(s.finMul??.85),m=He(s.finTip??s.finCol??s.top).multiplyScalar(.55),b=(y,S)=>(M,x,_)=>zm(g,m,Hm(y,S,Math.abs(x)+Math.abs(M)*.5));if(s.jaw){let y=s.jaw.u,S=Cd({segs:10,rings:10,u0:.012,u1:y,a0:Math.PI*.58,a1:Math.PI*1.42,closed:!1,scale:1.07,part:1,prof:n,colorFn:(x,_,R)=>a(x,_,R),yOff:-.004});h.push(S);let M=n(y);if(f.hinge=new I(0,M.cy-M.h*.35,.5-y),s.jaw.teeth){let x=He(16052194),_=s.jaw.teeth;for(let R=-1;R<=1;R+=2)for(let T=0;T<_;T++){let C=.025+(y*.85-.025)*(T/(_-1)),D=n(C),O=Math.PI*(.5+.13+.05*(1-T/_)),L=Math.sin(O)*D.w*.94*R,B=D.cy+Math.cos(O)*D.h*.94,k=s.jaw.tooth??.022;h.push(yi(k*.38,k,L,B,.5-C,Math.PI,0,R*.25,x,0));let G=B-.012;h.push(yi(k*.32,k*.85,L*1.03,G-.004,.5-C-.006,0,0,-R*.25,x,1))}}}if(s.eye){let y=s.eye,S=n(y.u);for(let M=-1;M<=1;M+=2){let x=y.ang??1.2,_=Math.sin(x)*S.w*M*.98,R=S.cy+Math.cos(x)*S.h*.98;h.push(Gi(y.r,_,R,.5-y.u,He(y.color??329224),1,1,1,0,y.glow??.35,8))}}for(let y of s.fins||[])if(y.t==="dorsal"){let S=.5-y.u0,M=.5-y.u1,x=p(y.u0)-.012,_=p(y.u1)-.012,R=y.h,T=y.sweep??.08,C=S-(S-M)*.55-T,D=Math.max(x,_)+R,O=y.low?[[S,x],[S-(S-M)*.15,x+R],[M+(S-M)*.1,_+R*.9],[M-.01,_]]:ti([[S,x],[S-(S-M)*.3,x+R*.55],[C,D],[C+.02,D-R*.3],[M+.004,_+R*.12],[M-.01,_-.004]],3);h.push(ds(O,(L,B)=>[0,B,L],b(x,D),0,y.glow??0))}else if(y.t==="ventral"){let S=.5-y.u0,M=.5-y.u1,x=v(y.u0)+.01,_=v(y.u1)+.01,R=ti([[S,x],[S-(S-M)*.5-(y.sweep??.03),Math.min(x,_)-y.h],[M,_]],3);h.push(ds(R,(T,C)=>[0,C,T],b(0,1),0))}else if(y.t==="caudal"){let S=y.u??.95,M=.5-S,x=n(S).cy,_=y.len??.16,R=y.h??.2,T;if(y.style==="shark"?T=ti([[M+.05,x+.02],[M-_*.45,x+R*.55],[M-_,x+R],[M-_*.7,x+R*.55],[M-_*.32,x+.01],[M-_*.55,x-R*.55],[M-_*.3,x-R*.3],[M+.04,x-.02]],3):y.style==="fork"?T=ti([[M+.03,x+.015],[M-_,x+R],[M-_*.75,x+R*.5],[M-_*.45,x],[M-_*.75,x-R*.5],[M-_,x-R],[M+.03,x-.015]],3):y.style==="lunate"?T=ti([[M+.02,x+.01],[M-_*.6,x+R*.7],[M-_,x+R],[M-_*.55,x+R*.35],[M-_*.4,x],[M-_*.55,x-R*.35],[M-_,x-R],[M-_*.6,x-R*.7],[M+.02,x-.01]],3):T=ti([[M+.03,x+.02],[M-_*.6,x+R*.9],[M-_,x+R*.45],[M-_*1.05,x],[M-_,x-R*.45],[M-_*.6,x-R*.9],[M+.03,x-.02]],3),y.style==="fluke"){let C=ti([[M+.04,.02],[M-_*.5,R*.7],[M-_,R],[M-_*.75,R*.45],[M-_*.6,0],[M-_*.75,-R*.45],[M-_,-R],[M-_*.5,-R*.7],[M+.04,-.02]],3);h.push(ds(C,(D,O)=>[O,x,D],b(0,1),0))}else h.push(ds(T,(C,D)=>[0,D,C],b(0,R),0,y.glow??0))}else if(y.t==="pect"){let S=y.u,M=n(S),x=.5-S,_=y.len,R=y.w??_*.45,T=ti([[0,0],[-R*.3,_*.45],[-R*.9,_],[-R*.75,_*.8],[-R*.9,_*.3],[-R*.7,0]],3);for(let C=-1;C<=1;C+=2){let D=M.w*.82*C,O=M.cy-M.h*(y.low??.45),L=y.droop??.45,B=y.back??.35;h.push(ds(T,(k,G)=>[D+C*G*(1-L*.4),O-G*L,x+k-G*B],b(0,_),C<0?2:3,y.glow??0))}}return s.extras&&s.extras(h,f),{geo:Do(h),hinge:f.hinge||new I(0,-.03,.3)}}var sM=[.082,.3,.55,1.15,.09],rM=[.098,.36,.72,1.2,.11];function aM(s=null){let e={null:{top:5204088,belly:15331056,glow:0},coral:{top:8015944,belly:15917782,glow:16738864},storm:{top:3955322,belly:14873343,glow:3201279},abyssal:{top:2761270,belly:13222102,glow:10506495},glacial:{top:8166576,belly:16055295,glow:11462399}}[s??"null"],t=(n,i,r)=>s?s==="storm"?Math.abs(i-.05)<.07&&n>.2&&n<.92?1.6:0:s==="abyssal"?i>.55&&Math.sin(n*46)>.75&&n>.25&&n<.85?.9:0:s==="coral"?i>.2&&Math.sin(n*30+r*6)>.85&&n>.2?.5:0:s==="glacial"&&i>-.1&&i<.5&&Math.sin(n*60)>.92?.7:0:0;return{w:sM,h:rM,cy:n=>-.012*Math.sin(n*Math.PI),top:e.top,belly:e.belly,line:-.28,glow:e.glow,pattern:(n,i,r,a)=>{let o=Math.sin(n*37+r*5)*Math.sin(n*23-i*7)*.05;return a=a.clone().multiplyScalar(1+o),n>.21&&n<.27&&i>-.1&&i<.55&&a.lerp(He(10136758),.25),a},glowFn:t,segs:80,rings:30,jaw:{u:.19,teeth:9,tooth:.022},eye:{u:.095,ang:1.15,r:.014,glow:s==="abyssal"?1.2:s==="storm"?.8:.15},fins:[{t:"dorsal",u0:.33,u1:.5,h:.15,sweep:.06},{t:"dorsal",u0:.74,u1:.79,h:.035,sweep:.01},{t:"ventral",u0:.6,u1:.66,h:.04},{t:"ventral",u0:.76,u1:.8,h:.03},{t:"pect",u:.27,len:.22,w:.11,droop:.5,back:.5},{t:"caudal",style:"shark",u:.955,len:.17,h:.22}],finTip:e.top,extras:(n,i)=>{if(s==="coral"){let r=He(16747093);for(let a=0;a<9;a++){let o=.16+a*.075,l=i.topAt(o);o>.31&&o<.52||n.push(yi(.012,.035-a*.002,0,l-.006,.5-o,-.45,0,0,r,0,.35))}for(let a=-1;a<=1;a+=2)for(let o=0;o<5;o++){let l=.35+o*.08,c=i.prof(l);n.push(yi(.008,.02,a*c.w*.9,c.cy+c.h*.3,.5-l,-.6,0,-a*1.1,r,0,.3))}}if(s==="glacial"){let r=He(14677759);for(let a=0;a<4;a++)n.push(yi(.01,.06+a*.01,0,i.topAt(.37)+.03+a*.02,.13-a*.03,-.9,0,a%2?.3:-.3,r,0,.8));for(let a=-1;a<=1;a+=2)n.push(yi(.012,.07,a*.2,-.17,.08,-1.2,0,a*.6,r,a<0?2:3,.7))}if(s==="storm"){let r=He(10481919);for(let a=0;a<3;a++)n.push(yi(.007,.05,0,i.topAt(.4)+.05+a*.03,.09-a*.025,-1,0,0,r,0,1.4))}if(s==="abyssal"){let r=He(1709092);for(let a=0;a<6;a++){let o=.58+a*.05;n.push(yi(.01,.03,0,i.topAt(o)-.004,.5-o,-.7,0,0,r,0,.25))}}}}}var oM={minnow:()=>({w:[.06,.32,.6,1.1,.1],h:[.1,.35,.7,1.1,.12],top:6262694,belly:15267071,line:-.1,pattern:(s,e,t,n)=>Math.abs(e-.1)<.12?n.clone().lerp(He(13625855),.6):n,eye:{u:.1,r:.03,ang:1.25},segs:12,rings:8,fins:[{t:"dorsal",u0:.38,u1:.52,h:.08},{t:"caudal",style:"fork",len:.16,h:.13}]}),icefish:()=>({w:[.05,.3,.6,1.1,.1],h:[.08,.33,.7,1.1,.12],top:10278122,belly:15924223,line:-.1,glowFn:(s,e)=>Math.abs(e)<.12&&s>.2&&s<.85?.6:0,eye:{u:.09,r:.03,glow:.5},segs:12,rings:8,fins:[{t:"dorsal",u0:.35,u1:.62,h:.06,low:!0},{t:"caudal",style:"fork",len:.15,h:.12}]}),parrot:()=>({w:[.09,.35,.55,1,.16],h:[.17,.38,.6,1,.16],top:2339738,belly:16748467,line:-.45,pattern:(s,e,t,n)=>{let i=Math.sin(s*60+e*4)>.6?.82:1,r=n.clone().multiplyScalar(i);return s<.12&&r.lerp(He(4904191),.5),r},jaw:{u:.08},eye:{u:.13,r:.024,ang:1},segs:18,rings:12,fins:[{t:"dorsal",u0:.22,u1:.8,h:.06,low:!0},{t:"ventral",u0:.55,u1:.8,h:.05},{t:"pect",u:.3,len:.14,droop:.2,back:.6},{t:"caudal",style:"round",len:.17,h:.18}],finCol:16738976,finMul:1}),barracuda:()=>({w:[.05,.4,.7,1,.12],h:[.06,.42,.75,1,.14],top:6123384,belly:14936814,line:-.2,pattern:(s,e,t,n)=>e>-.2&&s>.2&&s<.85&&Math.sin(s*70-e*2)>.55?n.clone().multiplyScalar(.55):n,jaw:{u:.13,teeth:7,tooth:.02},eye:{u:.1,r:.017,ang:1},segs:30,rings:12,fins:[{t:"dorsal",u0:.36,u1:.44,h:.07},{t:"dorsal",u0:.66,u1:.72,h:.05},{t:"ventral",u0:.66,u1:.72,h:.04},{t:"pect",u:.24,len:.1,droop:.3},{t:"caudal",style:"fork",len:.12,h:.13}]}),grouper:()=>({w:[.13,.33,.45,1,.16],h:[.15,.38,.5,1,.16],top:7033398,belly:13218703,line:-.6,pattern:(s,e,t,n)=>{let i=Math.sin(s*44)*Math.sin(e*9+t*5);return i>.55?n.clone().multiplyScalar(.6):i<-.75?n.clone().lerp(He(15259568),.35):n},jaw:{u:.16,teeth:5,tooth:.016},eye:{u:.12,r:.022,ang:.95},segs:24,rings:14,fins:[{t:"dorsal",u0:.3,u1:.82,h:.07,low:!0},{t:"ventral",u0:.6,u1:.83,h:.07},{t:"pect",u:.3,len:.17,droop:.15,back:.6},{t:"caudal",style:"round",len:.15,h:.17}]}),redfin:()=>({w:[.08,.35,.55,1,.15],h:[.21,.38,.6,1,.14],top:7306374,belly:14170143,line:-.35,pattern:(s,e,t,n)=>Math.sin(s*80+e*12)>.8?n.clone().multiplyScalar(.8):n,jaw:{u:.12,teeth:6,tooth:.024},eye:{u:.1,r:.03,ang:.9,color:16722448,glow:1},segs:18,rings:12,fins:[{t:"dorsal",u0:.45,u1:.6,h:.08},{t:"ventral",u0:.55,u1:.75,h:.08},{t:"pect",u:.28,len:.12},{t:"caudal",style:"fork",len:.16,h:.16}],finCol:14170658,finMul:1,finTip:5246992}),eel:()=>({w:[.04,.12,.6,.35,.05],h:[.045,.14,.6,.35,.05],top:4872746,belly:9083466,line:-.6,pattern:(s,e,t,n)=>Math.sin(s*90+t*6)*Math.sin(s*37-e*5)>.3?n.clone().lerp(He(13156464),.45):n,jaw:{u:.06,teeth:6,tooth:.012},eye:{u:.035,r:.008,ang:.8},segs:60,rings:10,fins:[{t:"dorsal",u0:.1,u1:.98,h:.03,low:!0},{t:"ventral",u0:.5,u1:.98,h:.02}]}),swordfish:()=>({w:[.06,.32,.6,1.1,.07],h:[.08,.32,.7,1.1,.08],top:2308444,belly:13030110,line:-.15,eye:{u:.075,r:.016,ang:1},segs:32,rings:14,jaw:{u:.07},fins:[{t:"dorsal",u0:.2,u1:.3,h:.17,sweep:.02},{t:"pect",u:.23,len:.16,droop:.6,back:.8},{t:"caudal",style:"lunate",len:.13,h:.2}],extras:s=>{s.push(yi(.012,.36,0,.005,.47,Math.PI/2,0,0,He(2767442)))}}),hammer:()=>({w:[.075,.32,.55,1.15,.09],h:[.095,.38,.72,1.2,.11],top:7109234,belly:15132896,line:-.28,cy:s=>-.01*Math.sin(s*Math.PI),jaw:{u:.17,teeth:7,tooth:.016},segs:38,rings:14,fins:[{t:"dorsal",u0:.3,u1:.43,h:.2,sweep:.05},{t:"dorsal",u0:.74,u1:.78,h:.04},{t:"ventral",u0:.6,u1:.65,h:.04},{t:"pect",u:.27,len:.19,droop:.5,back:.5},{t:"caudal",style:"shark",u:.955,len:.19,h:.24}],extras:s=>{let e=He(7109234),t=new Dt(.5,16,8);t.scale(.27,.035,.07),t.translate(0,0,.45),s.push(fs(t,{colorFn:(n,i)=>i<-.005?He(15132896):e}));for(let n=-1;n<=1;n+=2)s.push(Gi(.016,n*.135,0,.45,He(526344),1,1,1,0,.2,8))}}),orca:()=>({w:[.12,.38,.5,1.2,.09],h:[.13,.4,.55,1.25,.09],top:855826,belly:16054006,line:-.5,pattern:(s,e,t,n)=>s>.12&&s<.24&&e>.05&&e<.55?He(16054006):s>.42&&s<.6&&e>.8?He(8226188):s>.55&&s<.78&&e<0&&e>-.6&&Math.abs(t)>.6?He(16054006):n,jaw:{u:.14,teeth:7,tooth:.016},eye:{u:.12,r:.01,ang:1.3},segs:36,rings:16,fins:[{t:"dorsal",u0:.38,u1:.52,h:.22,sweep:0},{t:"pect",u:.27,len:.16,w:.12,droop:.6,back:.35},{t:"caudal",style:"fluke",u:.96,len:.13,h:.17}],finCol:855826,finMul:1,rim:3824250}),seal:()=>({w:[.13,.4,.45,1.2,.1],h:[.12,.42,.45,1.25,.09],top:6120031,belly:12104870,line:-.4,pattern:(s,e,t,n)=>Math.sin(s*50+t*9)*Math.sin(e*11)>.6?n.clone().multiplyScalar(.6):n,eye:{u:.07,r:.022,ang:.9},segs:24,rings:14,fins:[{t:"pect",u:.28,len:.13,droop:.4,back:.6},{t:"caudal",style:"fluke",u:.95,len:.14,h:.12}]}),angler:()=>({w:[.2,.28,.4,1,.1],h:[.2,.3,.4,1,.1],top:2759704,belly:4861478,line:-.5,pattern:(s,e,t,n)=>Math.sin(s*70)*Math.sin(t*13+e*7)>.5?n.clone().multiplyScalar(.6):n,jaw:{u:.22,teeth:8,tooth:.06},eye:{u:.12,r:.018,ang:.7,glow:.8,color:10157952},segs:20,rings:14,fins:[{t:"dorsal",u0:.55,u1:.8,h:.06,low:!0},{t:"pect",u:.4,len:.12,droop:.2},{t:"caudal",style:"round",len:.15,h:.15}],extras:s=>{s.push(ta([[0,.16,.3],[0,.32,.34],[0,.36,.48],[0,.3,.56]],.008,.005,He(2759704),0)),s.push(Gi(.04,0,.29,.57,He(13631386),1,1,1,0,3,10))},glow:10157936})};function lM(){let s=[],e=He(5917226),t=He(3023892),n=He(14272144),i=He(7305802),r=new Dt(.5,22,14);r.scale(.62,.26,.78),s.push(fs(r,{colorFn:(a,o,l)=>o<-.02?n:Math.abs(Math.sin(a*22))<.12||Math.abs(Math.sin(l*16+a*3))<.1?t:e.clone().multiplyScalar(.9+.2*Math.sin(a*9+l*7))})),s.push(Gi(.1,0,.02,.45,i,.9,.75,1.3));for(let a=-1;a<=1;a+=2){s.push(Gi(.014,a*.065,.05,.53,He(328965),1,1,1,0,.1,6));let o=ti([[0,0],[.05,.12],[.02,.48],[-.04,.5],[-.1,.2],[-.08,0]],3);s.push(ds(o,(c,h)=>[a*(.22+h*.9),-.03-h*.05,.2+c-h*.25],()=>i,a<0?2:3));let l=ti([[0,0],[.03,.08],[-.03,.18],[-.08,.05]],3);s.push(ds(l,(c,h)=>[a*(.2+h*.6),-.04,-.28+c-h*.25],()=>i,a<0?2:3))}return{geo:Do(s),hinge:new I(0,0,.45),noWave:!0}}function cM(){let s=[],e=He(11879722),t=He(6954770),n=He(14248506),i=new Dt(.5,16,10);i.scale(.9,.38,.62),s.push(fs(i,{colorFn:(r,a)=>a>.08?e.clone().multiplyScalar(1.1):a<-.05?He(15255968):e}));for(let r=-1;r<=1;r+=2){s.push(Gi(.03,r*.1,.17,.27,He(1052688),1,1,1,0,.1,6)),s.push(Gi(.12,r*.38,0,.42,n,1,.7,1.3,r<0?2:3)),s.push(yi(.05,.16,r*.42,0,.5,Math.PI/2,0,0,t,r<0?2:3));for(let a=0;a<3;a++){let o=.15-a*.18;s.push(ta([[r*.35,0,o],[r*.62,.12,o-.02],[r*.78,-.18,o-.05]],.035,.015,e,r<0?2:3))}}return{geo:Do(s),hinge:new I,noWave:!0}}function hM(){let s=[],e=new Dt(.5,18,10,0,Math.PI*2,0,Math.PI*.55);e.scale(.7,.7,.55),e.rotateX(Math.PI/2),e.translate(0,0,.25),s.push(fs(e,{color:He(14203135),part:5,glow:(n,i,r)=>.4+.6*Math.max(0,1-Math.hypot(n,i)*3)}));let t=n=>Math.sin(n*91.3)*.5+.5;for(let n=0;n<10;n++){let i=n/10*Math.PI*2,r=.2+t(n)*.08;s.push(ta([[Math.cos(i)*r,Math.sin(i)*r,.12],[Math.cos(i)*r*.8,Math.sin(i)*r*.8,-.2],[Math.cos(i)*r*.9,Math.sin(i)*r*.9,-.55-t(n+3)*.3]],.012,.004,He(15784191),4,4,.6))}for(let n=0;n<4;n++){let i=n/4*Math.PI*2+.4;s.push(ta([[Math.cos(i)*.06,Math.sin(i)*.06,.15],[Math.cos(i)*.1,Math.sin(i)*.1,-.1],[Math.cos(i)*.04,Math.sin(i)*.04,-.4]],.03,.012,He(16751320),4,5,.9))}return{geo:Do(s),hinge:new I,jelly:!0}}function Gm(s=!1){let e=[],t=He(s?15259856:10103338),n=He(s?13146768:5902352),i=r=>({w:.085*th(r,.75,.55,.9,.55),h:.085*th(r,.75,.55,.9,.55),cy:0});e.push(Cd({segs:24,rings:14,u0:0,u1:.42,prof:r=>i(r/.42*.95),colorFn:(r,a,o)=>Math.sin(r*80+o*7)*Math.sin(a*9)>.5?n:t})),e.push(Gi(.07,0,0,.06,t,1,.9,1.1));for(let r=-1;r<=1;r+=2)e.push(Gi(.03,r*.06,.01,.06,He(s?10149887:16764992),1,1,1,0,s?2.2:.8,8));for(let r=-1;r<=1;r+=2){let a=ti([[.48,0],[.42,.11],[.3,.05],[.28,0]],3);e.push(ds(a,(o,l)=>[r*(l+.02),0,o],()=>t,0))}for(let r=0;r<8;r++){let a=r/8*Math.PI*2,o=Math.cos(a)*.045,l=Math.sin(a)*.045;e.push(ta([[o,l,0],[o*1.6,l*1.6,-.14],[o*1.3,l*1.3,-.3],[o*.8,l*.8,-.42]],.022,.004,t,4,5))}for(let r=-1;r<=1;r+=2)e.push(ta([[r*.02,0,0],[r*.05,.02,-.25],[r*.04,-.02,-.55],[r*.06,0,-.75],[r*.08,.01,-.82]],.012,.03,t,4,5));return{geo:Do(e),hinge:new I,squid:!0}}var Rd=new Map;function Pd(s){if(Rd.has(s))return Rd.get(s);let e;if(s==="turtle")e=lM();else if(s==="crab")e=cM();else if(s==="jelly")e=hM();else if(s==="squid")e=Gm(!1);else if(s==="palesquid")e=Gm(!0);else if(s.startsWith("shark")){let t=s.split(":")[1]||null,n=aM(t==="none"?null:t);e=Vm(n),e.glow=n.glow}else{let t=oM[s]();e=Vm(t),e.glow=t.glow,e.rim=t.rim}return Rd.set(s,e),e}var na={minnow:{amp:.09,freq:13},icefish:{amp:.09,freq:12},parrot:{amp:.07,freq:7},barracuda:{amp:.05,freq:8},grouper:{amp:.05,freq:5},redfin:{amp:.08,freq:11},eel:{amp:.09,freq:6},swordfish:{amp:.04,freq:7},hammer:{amp:.06,freq:5.5},orca:{amp:0,freq:3,flukeY:.05},seal:{amp:.03,freq:6},angler:{amp:.04,freq:4},turtle:{amp:0,freq:5,flap:.6},crab:{amp:0,freq:18,flap:.25},jelly:{amp:.04,freq:3,pulse:.12},squid:{amp:.05,freq:5},palesquid:{amp:.05,freq:3.5},shark:{amp:.06,freq:6.5}};function nh(s,e={}){let t=Pd(s),n=s.split(":")[0],i=n==="shark"||n==="hammer",r=Id({glow:e.glow??t.glow??16777215,rim:e.rim??t.rim,rough:e.rough,gill:i,physical:n==="shark"||e.physical,detail:n==="jelly"?.2:1});t.hinge&&r.userData.u.uHinge.value.copy(t.hinge);let a=na[s.split(":")[0]]||na.shark;r.userData.u.uAmp.value=a.amp,r.userData.u.uFreq.value=a.freq,r.userData.u.uFlap.value=a.flap??.35,r.userData.u.uPulse.value=a.pulse??0,s==="jelly"&&(r.transparent=!0,r.opacity=.75,r.depthWrite=!1);let o=new Ze(t.geo,r);return o.frustumCulled=!0,o.castShadow=s!=="jelly",o}var Wi=()=>new I,ia=new I(0,1,0),uM=new I(0,0,1),Ld=Wi(),Wm=Wi(),Xm=new Pe,ps=Wi(),Ym=Wi(),sa=Wi();function ra(s,e,t=0){let n=Math.abs(e.y)>.97?uM:ia;Ld.crossVectors(n,e).normalize(),Wm.crossVectors(e,Ld).normalize(),Xm.makeBasis(Ld,Wm,e),s.quaternion.setFromRotationMatrix(Xm),t&&s.rotateZ(t)}function Qs(s,e,t){let n=s.angleTo(e);return n<1e-4?0:(n>3&&(e=sa.copy(e).addScaledVector(ia,.4).normalize()),s.lerp(e,Math.min(1,t/n)).normalize(),n)}function Bd(s,e,t,n){let i=e.x-s.x,r=e.y-s.y,a=e.z-s.z,o=ft(((t.x-s.x)*i+(t.y-s.y)*r+(t.z-s.z)*a)/(i*i+r*r+a*a||1),0,1);return n.set(s.x+i*o,s.y+r*o,s.z+a*o)}var dM=1,Nd=class{constructor(e,t,n,i,r={}){this.game=e,this.id=dM++,this.spId=t,this.sp=Yc[t],this.boss=r.boss||null,this.lvl=n;let a=Vn[r.zone||"lagoon"],o=this.boss?1:(1+.02*Math.max(0,n-a.lv[0]))*(.88+Math.random()*.24);this.len=this.boss?this.boss.len:this.sp.len*o;let l=Math.pow(1.19,n-1);this.maxHp=this.sp.hp*l*(this.boss?this.boss.hpMul:1)*(this.len/this.sp.len)**.5,this.hp=this.maxHp,this.dmg=this.sp.dmg*l*(this.boss?this.boss.dmgMul:1),this.baseSpeed=this.sp.speed*(.9+Math.random()*.2)*(this.boss?1.25:1)*Math.pow(this.len/this.sp.len,.25),this.speed=this.baseSpeed*.4,this.pos=i.clone(),this.dir=new I(Math.random()-.5,0,Math.random()-.5).normalize(),this.kb=Wi(),this.want=this.dir.clone(),this.state="wander",this.st=0,this.wanderT=0,this.alive=!0,this.stun=0,this.slow=0,this.freeze=0,this.flash=0,this.jaw=0,this.bend=0,this.roll=0,this.aggro=!1,this.hitOnce=!1,this.group=r.group||null,this.home=i.clone(),this.lastHurt=0,this.zone=r.zone||"lagoon",this.stingCd=0,this.patternI=0,this.lungesLeft=0,this.phase2=!1,this.marked=0;let c=this.boss&&this.boss.id==="palecoil"?"palesquid":this.sp.model;this.mesh=nh(c,this.boss?{rim:8400928}:{}),this.mesh.scale.setScalar(this.len),this.u=this.mesh.material.userData.u,this.anim=na[c]||na.shark,this.isJelly=c==="jelly",this.isFloor=this.sp.kind==="floor",this.isJelly&&this.dir.set(0,1,0),this.boss&&this.u.uGlowCol.value.setHex(this.boss.id==="palecoil"?10149887:16724e3),e.scene.add(this.mesh),ra(this.mesh,this.dir),this.mesh.position.copy(this.pos)}get mouth(){return ps.copy(this.pos).addScaledVector(this.dir,this.len*.45)}seg(e,t){e.copy(this.pos).addScaledVector(this.dir,this.len*.42),t.copy(this.pos).addScaledVector(this.dir,-this.len*.4)}isHostile(){return["predator","territorial","swarm","ambush"].includes(this.sp.kind)||!!this.boss}threatTo(e){return!this.boss&&e>this.len*2.4}remove(){this.alive=!1,this.game.scene.remove(this.mesh),this.mesh.material.dispose()}hurt(e,t,n={}){if(!this.alive)return 0;if(this.hp-=e,this.flash=1,this.lastHurt=this.game.time,this.aggro=!0,this.group)for(let i of this.game.ents.creatures)i.group===this.group&&(i.aggro=!0);return n.kb&&this.kb.addScaledVector(n.kb,this.boss?.15:1),this.sp.inker&&!this.boss&&Math.random()<.5&&this.state!=="flee"&&(this.game.fx.ink(this.pos,this.len*.6),this.state="flee",this.st=2.5),this.boss&&!this.phase2&&this.hp<this.maxHp*.5&&(this.phase2=!0,this.game.audio.play("roar",{pitch:.8}),this.game.hud.banner(this.boss.name+" IS ENRAGED","Its attacks grow faster","enrage"),this.game.shake(.6)),this.hp<=0&&this.die(t),e}die(e){this.alive&&(this.alive=!1,this.game.onCreatureKilled(this,e),this.game.scene.remove(this.mesh),this.mesh.material.dispose())}update(e,t){let n=this.game,i=this.sp;if(this.st-=e,this.flash=Math.max(0,this.flash-e*5),this.stingCd-=e,this.marked-=e,this.freeze>0){this.freeze-=e,this.u.uFreeze.value=Math.min(1,this.freeze*2),this.u.uAmp.value=0,this.speed=0,this.applyMove(e),this.syncMesh(e,0);return}if(this.u.uFreeze.value=0,this.stun>0){this.stun-=e,this.speed=sn(this.speed,0,3,e),this.state=this.boss?"hunt":this.state==="lunge"||this.state==="windup"?"recover":this.state,this.applyMove(e),this.syncMesh(e,0);return}let r=this.slow>0?.55:1;this.slow-=e;let a=Ym.copy(t.pos).sub(this.pos),o=a.length(),l=t.alive&&!n.inDen,c=this.baseSpeed*.45,h=(this.boss?1.6:2.6)*r,u=l&&this.threatTo(t.len)&&o<10+t.len*4;if(i.kind==="drifter")this.st<=0&&(this.want.set((Math.random()-.5)*.6,1,(Math.random()-.5)*.6).normalize(),this.st=3+Math.random()*3),this.pos.y>-4&&(this.want.y=-1),c=this.baseSpeed,l&&o<this.len*.6+t.len*.4&&this.stingCd<=0&&t.len<this.len*6&&(t.takeDamage(this.dmg,this,!0),this.stingCd=1.2,n.fx.sparks(t.pos,16744672,6,3,.15));else if(u||this.state==="flee"&&this.st>0||(i.kind==="prey"||i.kind==="passive")&&l&&o<7+t.len*3&&t.len>this.len*.5||i.kind==="floor"&&l&&o<4+t.len*2&&t.len>this.len*2.5)this.state!=="flee"&&(this.state="flee",this.st=2+Math.random()*2),this.want.copy(a).multiplyScalar(-1).normalize(),this.want.x+=Math.sin(n.time*2+this.id)*.4,this.want.z+=Math.cos(n.time*1.7+this.id)*.4,i.band==="high"&&this.pos.y<-8&&(this.want.y+=.3),this.want.normalize(),c=this.baseSpeed*(i.kind==="passive"?1.1:1.45),h*=1.4;else if(this.isHostile()&&l&&(this.aggro||this.boss||o<(i.aggro||15)+(i.kind==="territorial"?0:t.len))&&!(this.boss===null&&o>90))this.aggro=!0,this.combat(e,t,a,o),c=this.cWantSpeed,h=this.cTurn*r;else{if(this.state!=="wander"&&(this.state="wander"),this.aggro&&o>70&&(this.aggro=!1),this.wanderT-=e,this.wanderT<=0){this.wanderT=2+Math.random()*4;let S=Math.random()*Math.PI*2;this.want.set(Math.cos(S),(Math.random()-.5)*.35,Math.sin(S)),(i.kind==="ambush"||this.boss)&&(this.want.copy(this.home).sub(this.pos).setY(0),this.want.lengthSq()<4&&this.want.set(Math.cos(S),0,Math.sin(S)),this.want.normalize())}c=this.baseSpeed*(i.kind==="ambush"?.18:.42),this.boss&&(this.hp=Math.min(this.maxHp,this.hp+this.maxHp*.05*e),this.pos.distanceTo(this.home)>30&&(this.want.copy(this.home).sub(this.pos).normalize(),c=this.baseSpeed*.8))}if(this.isHostile()&&!this.boss){let S=Math.hypot(this.pos.x-Vi.x,this.pos.z-Vi.z);S<42&&(this.want.x+=this.pos.x/(S||1)*1.5,this.want.z+=this.pos.z/(S||1)*1.5,this.want.normalize(),(this.state==="lunge"||this.state==="windup")&&(this.state="recover"))}let d=qe(this.pos.x,this.pos.z);if(!this.isJelly&&this.state==="wander"){let S=i.band==="floor"?d+1:i.band==="low"?d+3+this.len:i.band==="high"?Math.max(d+3,-4):Ot(d+4,-3,.45);this.want.y+=ft((S-this.pos.y)*.06,-.5,.5),this.want.normalize()}let f=this.len*2+this.speed*.6,p=this.pos.x+this.dir.x*f,v=this.pos.z+this.dir.z*f,g=this.pos.y+this.dir.y*f,m=qe(p,v);g<m+this.len*.6+.5&&!this.isFloor&&(this.want.y=Math.max(this.want.y,.7),this.want.normalize()),g>-this.len*.5-.5&&!this.isJelly&&(this.want.y=Math.min(this.want.y,-.3),this.want.normalize());let b=Math.hypot(this.pos.x,this.pos.z);b>vi-40&&(this.want.x-=this.pos.x/b,this.want.z-=this.pos.z/b,this.want.normalize()),this.speed=sn(this.speed,c*r,2.5,e);let w=sa.copy(this.dir);this.isFloor&&(this.want.y=0,this.want.lengthSq()<.01&&this.want.set(1,0,0),this.want.normalize()),Qs(this.dir,this.want,h*e),this.isFloor&&(this.dir.y=0,this.dir.normalize());let y=(w.x*this.dir.z-w.z*this.dir.x)/Math.max(e,.001);this.bend=sn(this.bend,ft(-y*.12,-.3,.3),6,e),this.roll=sn(this.roll,ft(y*.35,-.7,.7),4,e),this.applyMove(e),this.syncMesh(e,this.speed/this.baseSpeed)}combat(e,t,n,i){let r=this.sp,a=this.game,o=this.boss&&this.phase2?.75:1,l=this.len*.55+t.len*.5+1.2;this.cTurn=this.boss?2:3.2;let c=sa.copy(n).normalize();switch(this.state){case"windup":{this.want.copy(c),this.cWantSpeed=this.baseSpeed*.15,this.cTurn=5,this.jaw=Math.min(1,this.jaw+e*3),this.u.uHit.value=.35+.35*Math.sin(a.time*30),this.st<=0&&(this.state=this.pattern==="charge"?"charge":"lunge",this.st=this.pattern==="charge"?1.4:r.charger?.9:.4,this.hitOnce=!1,this.want.copy(t.pos).addScaledVector(t.vel,.25).sub(this.pos).normalize(),this.dir.copy(this.want),a.audio.play("dash",{vol:.5}));break}case"lunge":case"charge":{let h=this.state==="charge"?3.4:r.charger?3.3:2.7;if(this.cWantSpeed=this.baseSpeed*h,this.speed=Math.max(this.speed,this.baseSpeed*h*.9),this.cTurn=this.state==="charge"?.6:1.4,this.want.copy(c),this.jaw=this.st>.12?1:0,!this.hitOnce){let u=ps.copy(this.pos).addScaledVector(this.dir,this.len*.45),d=Wi(),f=Wi();if(t.seg(d,f),Bd(d,f,u,Wi()).distanceTo(u)<this.len*.18+t.len*.14+.45){this.hitOnce=!0;let v=this.state==="charge"?1.6:1;t.takeDamage(this.dmg*v,this),t.parryWindow>0,this.st=Math.min(this.st,.1)}}if(this.st<=0){if(this.jaw=0,this.lungesLeft>0){this.lungesLeft--,this.state="windup",this.st=.32*o;break}this.state="recover",this.st=(this.boss?1.2:1.1+Math.random()*.7)*o}break}case"recover":{this.cWantSpeed=this.baseSpeed*.9,this.want.copy(c).cross(ia).normalize().addScaledVector(c,i<l*2?-.6:.3).normalize(),this.jaw=Math.max(0,this.jaw-e*4),this.st<=0&&(this.state="hunt");break}case"ring":{if(this.cWantSpeed=0,this.cTurn=1,this.want.copy(c),this.u.uHit.value=.5+.5*Math.sin(a.time*20),this.st<=0){let h=this.ringR;a.fx.shock(this.pos,h,16730666,.45),a.shake(.5),a.audio.play("whip",{vol:1.2}),a.fx.bubbles(this.pos,40,h*.6,2),t.pos.distanceTo(this.pos)<h+t.len*.3&&t.takeDamage(this.dmg*1.3,this),this.state="recover",this.st=1}break}case"ink":{this.cWantSpeed=this.baseSpeed*2.2,this.cTurn=3,this.want.copy(c).multiplyScalar(-1).addScaledVector(ia,.2).normalize(),this.st<=0&&(this.state="hunt");break}default:{this.state="hunt",this.jaw=Math.max(0,this.jaw-e*3),this.want.copy(c);let h=this.boss?.7:.35;i<l*3&&this.want.addScaledVector(ps.copy(c).cross(ia).normalize(),h*Math.sin(this.id+a.time*.5)).normalize(),this.cWantSpeed=this.baseSpeed*(i>l*3?1.25:.8),this.st<=-.6*o&&i<(this.sp.charger?l*4.5:l*2.2)+(this.boss?4:0)&&this.startAttack(t);break}}}startAttack(e){let t=this.game,n="lunge";if(this.boss){let r=this.boss.pattern;n=r[this.patternI%r.length],this.patternI++}else this.sp.charger&&(n="charge");this.pattern=n;let i=this.boss&&this.phase2?.75:1;if(n==="ring"){this.state="ring",this.st=1.4*i,this.ringR=this.len*.9+7,t.fx.shock(this.pos,this.ringR,16722448,this.st,{grow:!1,follow:this.pos,alpha:.7}),t.hud.warnAttack("Shockwave!"),t.audio.play("roar",{pitch:1.2,vol:.6});return}if(n==="summon"){let r=this.phase2?4:3;for(let a=0;a<r;a++){let o=this.pos.clone().add(new I((Math.random()-.5)*16,(Math.random()-.2)*6,(Math.random()-.5)*16));o.y=Math.min(-2,Math.max(qe(o.x,o.z)+2,o.y));let l=t.ents.spawnCreature(this.boss.adds||"barracuda",Math.max(1,this.lvl-4),o,{zone:this.zone,group:"boss"+this.id});l&&(l.aggro=!0,l.state="hunt")}t.audio.play("roar",{pitch:1.4,vol:.5}),t.hud.warnAttack("Reinforcements!"),this.state="recover",this.st=1.5;return}if(n==="ink"){t.fx.ink(this.pos,this.len*.25),this.state="ink",this.st=1.6,e.pos.distanceTo(this.pos)<this.len*1.2+6&&t.hud.inked(3);return}this.state="windup",this.st=(n==="charge"?.95:this.sp.charger?.7:this.sp.kind==="swarm"?.35:.5)*i,this.boss&&n==="lunge3"?this.lungesLeft=2:this.lungesLeft=0,e.pos.distanceTo(this.pos)<40&&t.hud.threat(this)}applyMove(e){let t=ps.copy(this.dir).multiplyScalar(this.speed).add(this.kb);this.kb.multiplyScalar(Math.exp(-4*e)),this.pos.addScaledVector(t,e);let i=qe(this.pos.x,this.pos.z)+(this.isFloor?this.len*.18:this.len*.25+.2);this.pos.y<i&&(this.pos.y=this.isFloor?i:Ot(this.pos.y,i,.5)+.02),this.isFloor&&(this.pos.y=i);let r=-this.len*.25-.3;this.pos.y>r&&(this.pos.y=r),this.game.world.colliders.resolve(this.pos,this.len*.3)&&(this.want.y+=.3)}syncMesh(e,t){this.mesh.position.copy(this.pos),this.isJelly?ra(this.mesh,this.dir.y>.3?this.dir:ia,0):ra(this.mesh,this.dir,this.roll);let n=this.u;n.uTime.value=this.game.time,n.uAmp.value=this.anim.amp*(.5+Math.min(1.6,t)*.7),n.uFreq.value=this.anim.freq*(.6+Math.min(2.5,t)*.5),n.uBend.value=this.bend,n.uJaw.value=this.jaw*.55,this.state!=="windup"&&this.state!=="ring"&&(n.uHit.value=this.flash)}},Ud=class{constructor(e,t,n,i,r,a){this.game=e,this.spId=t,this.sp=Yc[t],this.lvl=n,this.zone=a;let o=Pd(this.sp.model);this.mat=Id({rim:4886704});let l=na[this.sp.model];this.mat.userData.u.uAmp.value=l.amp,this.mat.userData.u.uFreq.value=l.freq;let c=o.geo.clone(),h=new Float32Array(r);for(let u=0;u<r;u++)h[u]=Math.random()*6.28;c.setAttribute("aIPhase",new On(h,1)),this.mesh=new wn(c,this.mat,r),this.mesh.frustumCulled=!1,e.scene.add(this.mesh),this.fish=[],this.center=i.clone(),this.goal=i.clone(),this.len=this.sp.len*(.9+Math.random()*.2);for(let u=0;u<r;u++)this.fish.push({p:i.clone().add(new I((Math.random()-.5)*4,(Math.random()-.5)*2,(Math.random()-.5)*4)),v:new I(Math.random()-.5,0,Math.random()-.5).multiplyScalar(2),alive:!0});this.alive=r,this.goalT=0,this.dummy=new rt}get pos(){return this.center}update(e,t){let n=this.game;if(this.goalT-=e,this.goalT<=0){this.goalT=3+Math.random()*4;let u=Math.random()*Math.PI*2;this.goal.set(this.center.x+Math.cos(u)*18,0,this.center.z+Math.sin(u)*18);let d=qe(this.goal.x,this.goal.z);this.goal.y=Ot(d+3,-2,.3+Math.random()*.5),Math.hypot(this.goal.x,this.goal.z)>vi-40&&this.goal.multiplyScalar(.9)}let i=ps.set(0,0,0),r=0;for(let u of this.fish)u.alive&&(i.add(u.p),r++);r&&this.center.copy(i.multiplyScalar(1/r));let a=t.pos.distanceTo(this.center),o=5+t.len*3,l=this.sp.speed,c=0,h=this.dummy;for(let u of this.fish){if(!u.alive){h.scale.setScalar(0),h.updateMatrix(),this.mesh.setMatrixAt(c++,h.matrix);continue}let d=Ym.copy(this.goal).sub(u.p).multiplyScalar(.35);d.addScaledVector(sa.copy(this.center).sub(u.p),.6);for(let g=0;g<3;g++){let m=this.fish[(c+1+g*3)%this.fish.length];if(m===u||!m.alive)continue;let b=u.p.x-m.p.x,w=u.p.y-m.p.y,y=u.p.z-m.p.z,S=b*b+w*w+y*y;S<.5&&S>1e-5&&(d.x+=b/S*.4,d.y+=w/S*.4,d.z+=y/S*.4)}if(t.alive&&a<o+8){let g=u.p.x-t.pos.x,m=u.p.y-t.pos.y,b=u.p.z-t.pos.z,w=Math.sqrt(g*g+m*m+b*b);if(w<o){let y=(o-w)/o*30/(w+.3);d.x+=g*y,d.y+=m*y*.5,d.z+=b*y}}u.v.addScaledVector(d,e);let f=u.v.length(),p=l*(a<o?1.8:.8);f>p&&u.v.multiplyScalar(p/f),f<1&&u.v.multiplyScalar(1.2),u.p.addScaledVector(u.v,e);let v=qe(u.p.x,u.p.z)+.6;u.p.y<v&&(u.p.y=v,u.v.y=Math.abs(u.v.y)),u.p.y>-.6&&(u.p.y=-.6,u.v.y=-Math.abs(u.v.y)),h.position.copy(u.p),sa.copy(u.v).normalize(),ra(h,sa,0),h.scale.setScalar(this.len),h.updateMatrix(),this.mesh.setMatrixAt(c++,h.matrix)}this.mesh.instanceMatrix.needsUpdate=!0,this.mat.userData.u.uTime.value=n.time}eatNear(e,t,n){let i=0;for(let r of this.fish)!r.alive||i>=n||r.p.distanceToSquared(e)<t*t&&(r.alive=!1,this.alive--,i++,this.game.fx.blood(r.p,.25,3));return i}remove(){this.game.scene.remove(this.mesh),this.mesh.geometry.dispose(),this.mat.dispose()}},qm={protein:16751178,fat:16767050,mineral:5235711,mutagen:13073919},Fd=class{constructor(e){this.game=e,this.max=400;let t=new Ds(.18,1),n=new Gt({color:16777215,fog:!1});this.mesh=new wn(t,n,this.max),this.mesh.instanceColor=new On(new Float32Array(this.max*3),3),this.mesh.frustumCulled=!1,this.mesh.count=0,e.scene.add(this.mesh),this.list=[],this.d=new rt,this.pickChain=0,this.pickT=0}spawn(e,t,n,i,r=1){this.list.length>=this.max&&this.list.shift();let a=new I().randomDirection().multiplyScalar(2+Math.random()*3*Math.sqrt(r));this.list.push({p:e.clone(),v:a,res:t,amt:n,food:i,t:0,s:Math.min(3.5,.75+Math.sqrt(r)*.55)*(t==="mutagen"?1.4:1),ph:Math.random()*6})}clear(){this.list.length=0,this.mesh.count=0}update(e,t){let n=this.game;this.pickT-=e,this.pickT<=0&&(this.pickChain=0);let i=new ne,r=t.stats.magnet,a=0;for(let o=this.list.length-1;o>=0;o--){let l=this.list[o];l.t+=e;let c=t.pos.x-l.p.x,h=t.pos.y-l.p.y,u=t.pos.z-l.p.z,d=Math.sqrt(c*c+h*h+u*u);if(l.t>.35&&t.alive&&d<r){let p=(1-d/r)*60+18;l.v.x+=c/d*p*e,l.v.y+=h/d*p*e,l.v.z+=u/d*p*e}l.v.multiplyScalar(Math.exp(-2.2*e)),l.v.y-=.3*e,l.p.addScaledVector(l.v,e);let f=qe(l.p.x,l.p.z)+.3;if(l.p.y<f&&(l.p.y=f),l.p.y>-.2&&(l.p.y=-.2),l.t>.25&&t.alive&&d<t.len*.4+.7){n.collectOrb(l,this.pickChain++),this.pickT=.6,n.fx.pickupGlow(l.p,qm[l.res],.25*l.s),this.list.splice(o,1);continue}if(l.t>45){this.list.splice(o,1);continue}}for(let o of this.list){if(a>=this.max)break;this.d.position.copy(o.p);let l=1+.18*Math.sin(n.time*6+o.ph);this.d.scale.setScalar(o.s*l*(o.t>40?(45-o.t)/5:1)),this.d.rotation.set(o.ph+n.time,o.ph*2+n.time*.7,0),this.d.updateMatrix(),this.mesh.setMatrixAt(a,this.d.matrix),i.setHex(qm[o.res]).multiplyScalar(1.6),this.mesh.setColorAt(a,i),a++}this.mesh.count=a,this.mesh.instanceMatrix.needsUpdate=!0,this.mesh.instanceColor&&(this.mesh.instanceColor.needsUpdate=!0)}},Dd=null;function fM(){if(Dd)return Dd;let s=document.createElement("canvas");s.width=s.height=64;let e=s.getContext("2d"),t=e.createRadialGradient(32,32,0,32,32,32);return t.addColorStop(0,"rgba(255,255,255,1)"),t.addColorStop(.3,"rgba(255,255,255,0.35)"),t.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=t,e.fillRect(0,0,64,64),Dd=new Ps(s)}function pM(){let s=new en,e=Ft.models.chest.clone(!0);e.scale.setScalar(1.7),e.traverse(a=>{a.isMesh&&(a.castShadow=!0,a.receiveShadow=!0)}),s.add(e);let t=e.getObjectByName("treasure_chest_lid"),n=new Gt({color:16765802,transparent:!0,opacity:.9,blending:cn,depthWrite:!1}),i=new Ze(new ci(1.5,.05,.84),n);i.position.y=.71,s.add(i);let r=new Ua(new Rr({map:fM(),color:16762976,transparent:!0,blending:cn,depthWrite:!1,opacity:.6}));return r.position.y=1,r.scale.set(4.5,3,1),s.add(r),s.userData.lid=t,s.userData.seam=i,s.userData.halo=r,s}function mM(){let s=new en,e=new dt({color:5909130,emissive:11555071,emissiveIntensity:1.4,roughness:.2,metalness:.2});for(let t=0;t<7;t++){let n=1.2+Math.random()*2.2,i=new Ze(new ja(.4,0),e);i.scale.set(.6+Math.random()*.4,n,.6+Math.random()*.4),i.position.set((Math.random()-.5)*1.6,n*.35,(Math.random()-.5)*1.6),i.rotation.set((Math.random()-.5)*.8,Math.random()*3,(Math.random()-.5)*.8),s.add(i)}return s.userData.mat=e,s}var ih=class{constructor(e){this.game=e,this.creatures=[],this.schools=[],this.orbs=new Fd(e),this.spawnT=0,this.caches=[],this.crystals=[],this.bosses={};for(let t of e.world.caches){let n=pM();n.position.set(t.x,t.y-.15,t.z),n.rotation.set((Math.random()-.5)*.25,Math.random()*6,(Math.random()-.5)*.25),e.scene.add(n),this.caches.push({...t,mesh:n,opened:!1,pos:new I(t.x,t.y+.7,t.z),seen:!1,lvl:Zc(t.x,t.z,()=>.5)})}for(let t of e.world.crystals){let n=mM();n.position.set(t.x,t.y-.2,t.z),n.scale.setScalar(1.6),e.scene.add(n),this.crystals.push({...t,mesh:n,hp:3,broken:!1,pos:new I(t.x,t.y+1.2,t.z),seen:!1,lvl:Zc(t.x,t.z,()=>.5)})}}resetDive(){for(let e of this.creatures)e.remove();for(let e of this.schools)e.remove();this.creatures=[],this.schools=[],this.bosses={},this.orbs.clear();for(let e of this.caches)e.opened=!1,e.mesh.userData.lid.rotation.x=0,e.mesh.userData.seam.visible=!0,e.mesh.userData.halo.visible=!0;for(let e of this.crystals)e.broken=!1,e.hp=3,e.mesh.visible=!0}spawnCreature(e,t,n,i={}){let r=i.zone||Cn(n.x,n.z),a=new Nd(this.game,e,t,n,{...i,zone:r});return this.creatures.push(a),a}spawnBoss(e){let[t,n]=e.lair,i=Math.min(-e.len*.6-2,qe(t,n)+e.len*.6+4),r=this.spawnCreature(e.species,e.lvl,new I(t,i,n),{boss:e,zone:e.zone});return r.home.set(t,i,n),this.bosses[e.id]=r,r}spawnTick(e){let t=this.game,n=t.quality==="low"?.6:t.quality==="med"?.8:1,i=Math.round(30*n),r=Math.round(7*n),a=Math.hypot(e.pos.x,e.pos.z);for(let l of Kt){let c=Math.hypot(e.pos.x-l.lair[0],e.pos.z-l.lair[1]),h=this.bosses[l.id];!h&&c<130&&!t.run.bossesKilled.includes(l.id)&&(this.spawnBoss(l),t.hud.bossNear(l)),h&&h.alive&&c>280&&(h.remove(),this.creatures.splice(this.creatures.indexOf(h),1),delete this.bosses[l.id])}for(let l=this.creatures.length-1;l>=0;l--){let c=this.creatures[l];c.boss||c.pos.distanceTo(e.pos)>175+e.len*4&&(c.remove(),this.creatures.splice(l,1))}for(let l=this.schools.length-1;l>=0;l--){let c=this.schools[l];(c.alive<=0||c.center.distanceTo(e.pos)>180)&&(c.remove(),this.schools.splice(l,1))}let o=this.creatures.filter(l=>!l.boss).length;for(let l=0;l<3&&!(o>=i&&this.schools.length>=r);l++){let c=Math.random()*Math.PI*2,h=55+Math.random()*70+e.len*2,u=e.pos.x+Math.cos(c)*h,d=e.pos.z+Math.sin(c)*h;if(Math.hypot(u,d)>vi-30)continue;let f=qe(u,d);if(f>-5)continue;let p=Cn(u,d),v=Vn[p],g=v.spawns.reduce((C,D)=>C+D[1],0),m=Math.random()*g,b=v.spawns[0];for(let C of v.spawns)if(m-=C[1],m<=0){b=C;break}let[w,,[y,S]]=b,M=Yc[w],x=Zc(u,d),_=M.band,R=_==="floor"?f+1:_==="high"?Math.max(f+3,-3-Math.random()*6):_==="low"?f+2+Math.random()*4:Ot(f+3,-3,Math.random()),T=new I(u,Math.min(-1.5,R),d);if(M.kind==="school"){if(this.schools.length>=r)continue;let C=y+(Math.random()*(S-y+1)|0);this.schools.push(new Ud(t,w,x,T,C,p))}else{if(o>=i||Math.hypot(u,d)<50&&M.kind!=="prey"&&M.kind!=="floor"&&M.kind!=="passive")continue;let C=y+(Math.random()*(S-y+1)|0),D=C>1?"g"+Math.random():null;for(let O=0;O<C;O++){let L=T.clone().add(new I((Math.random()-.5)*5,(Math.random()-.5)*2,(Math.random()-.5)*5));this.spawnCreature(w,Math.max(1,x+(Math.random()*3|0)-1),L,{zone:p,group:D})}}}}update(e,t){this.spawnT-=e,this.spawnT<=0&&(this.spawnT=.5,this.spawnTick(t));for(let i=this.creatures.length-1;i>=0;i--){let r=this.creatures[i];if(!r.alive){this.creatures.splice(i,1);continue}if(t.latched===r){r.syncMesh(e,2);continue}r.update(e,t)}for(let i of this.schools)i.update(e,t);this.orbs.update(e,t);let n=this.game.time;for(let i of this.caches){let r=i.mesh.userData;if(i.opened){r.lid.rotation.x=sn(r.lid.rotation.x,-1.9,4,e),r.halo.visible=!1;continue}r.seam.material.opacity=.6+.35*Math.sin(n*3+i.x),r.halo.material.opacity=.4+.25*Math.sin(n*3+i.x)}for(let i of this.crystals)i.broken||(i.mesh.userData.mat.emissiveIntensity=1.1+.6*Math.sin(n*2.5+i.x))}nearestTarget(e,t,n,i,r){let a=null,o=1e9;for(let l of this.creatures){if(!l.alive||r&&!r(l))continue;ps.copy(l.pos).sub(e);let c=ps.length()-l.len*.4;if(c>n)continue;let h=t.angleTo(ps);if(h>i)continue;let u=c+h*n*.6;u<o&&(o=u,a=l)}return a}};var kd=new I(0,1,0),gM=new I,sh=new I,aa=new I,rn=new I,rh=class{constructor(e){this.game=e,this.pos=new I(0,-12,8),this.vel=new I,this.dir=new I(0,0,1),this.speed=0,this.alive=!0,this.mesh=null,this.aspect=void 0,this.bend=0,this.roll=0,this.jaw=0,this.cd={bite:0,whip:0,dodge:0,sonar:0,ability:0},this.iframes=0,this.biteT=-1,this.biteTarget=null,this.whipT=-1,this.latched=null,this.latchT=0,this.thrashT=0,this.airborne=!1,this.airT=0,this.maxAirY=0,this.combo=0,this.comboT=0,this.buff={shell:0,frenzy:0},this.lastHurt=-10,this.parryWindow=0,this.stamina=100,this.exhausted=!1,this.hurtDir=new I,this.heartT=0}setStats(e,t=!0){let n=this.stats&&t?this.hp/this.stats.maxHp:1;this.stats=e,this.len=e.len,this.hp=e.maxHp*Math.min(1,n),(this.aspect!==e.aspect||!this.mesh)&&this.rebuildMesh(e.aspect),this.mesh.scale.setScalar(this.len)}rebuildMesh(e){this.mesh&&(this.game.scene.remove(this.mesh),this.mesh.material.dispose()),this.aspect=e;let t="shark:"+(e||"none"),n=e?un[e]:null;this.mesh=nh(t,{glow:n?n.glow:0,rim:3835576,rough:.42}),this.u=this.mesh.material.userData.u,this.u.uScar.value=Math.min(3,Object.values(this.game.save.bosses||{}).filter(Boolean).length),this.game.scene.add(this.mesh)}resetForDive(){let e=this.stats;this.hp=e.maxHp,this.hunger=e.hungerMax,this.stamina=e.stamina,this.alive=!0;let t=qe(0,6)+4;this.pos.set(0,t,6),this.vel.set(0,0,0),this.dir.set(0,0,1),this.speed=0,this.cd={bite:0,whip:0,dodge:0,sonar:0,ability:0},this.latched=null,this.biteT=-1,this.whipT=-1,this.airborne=!1,this.combo=0,this.buff={shell:0,frenzy:0},this.iframes=0,this.exhausted=!1,this.mesh.visible=!0}get mouth(){return gM.copy(this.pos).addScaledVector(this.dir,this.len*.47)}seg(e,t){e.copy(this.pos).addScaledVector(this.dir,this.len*.45),t.copy(this.pos).addScaledVector(this.dir,-this.len*.42)}update(e,t,n){let i=this.game,r=this.stats;if(!this.alive){this.deathUpdate(e);return}for(let M in this.cd)this.cd[M]=Math.max(0,this.cd[M]-e);this.iframes-=e,this.parryWindow-=e,this.comboT-=e,this.comboT<=0&&this.combo>0&&(this.combo=0),this.buff.shell-=e,this.buff.frenzy-=e;let a=Math.max(-1,Math.min(1,(t.any("KeyW","ArrowUp")?1:0)-(t.any("KeyS","ArrowDown")?1:0)+(t.ay||0))),o=Math.max(-1,Math.min(1,(t.any("KeyD")?1:0)-(t.any("KeyA")?1:0)+(t.ax||0))),l=(t.any("Space")?1:0)-(t.any("KeyC","ControlLeft","ControlRight")?1:0),c=n.forward,h=n.right,u=sh.set(0,0,0).addScaledVector(c,a).addScaledVector(h,o).addScaledVector(kd,l*.9),d=u.lengthSq()>.01,f=t.any("ShiftLeft","ShiftRight")&&d,p=!1;f&&!this.exhausted&&this.stamina>0?(p=!0,this.stamina-=26*r.boostCost*e,this.stamina<=0&&(this.exhausted=!0,i.audio.play("stamina"))):this.stamina=Math.min(r.stamina,this.stamina+18*e*(d?1:1.6)),this.exhausted&&this.stamina>r.stamina*.35&&(this.exhausted=!1),this.boosting=p;let v=d?r.speed*(p?1.85:1):r.speed*.12;this.buff.frenzy>0&&(v*=1.15),this.latched&&(v*=.25),d?u.normalize():u.copy(this.dir).setY(this.dir.y*.9).normalize();let g=aa.copy(this.dir);if(!this.airborne){let M=(p?2.6:3.6)*(this.latched?.5:1)/Math.pow(Math.max(1,this.len),.12);(d||this.biteT<0)&&Qs(this.dir,u,M*e),this.speed=sn(this.speed,v,d?2.4:1.2,e)}let m=(g.x*this.dir.z-g.z*this.dir.x)/Math.max(e,.001);if(this.bend=sn(this.bend,ft(-m*.11,-.32,.32),7,e),this.roll=sn(this.roll,ft(m*.42,-.85,.85),5,e),this.airborne)this.vel.y-=24*e,this.vel.multiplyScalar(Math.exp(-.15*e)),rn.copy(this.vel).normalize(),Qs(this.dir,rn,4*e),d&&(this.vel.x+=u.x*4*e,this.vel.z+=u.z*4*e),this.airT+=e,this.maxAirY=Math.max(this.maxAirY,this.pos.y),this.pos.addScaledVector(this.vel,e),this.pos.y<0&&this.landInWater();else{let M=rn.copy(this.dir).multiplyScalar(this.speed);this.vel.lerp(M,1-Math.exp(-5*e)),this.pos.addScaledVector(this.vel,e);let x=-this.len*.12;this.pos.y>x&&(this.vel.y>4.5&&this.speed>r.speed*.9?(this.airborne=!0,this.airT=0,this.maxAirY=0,this.vel.y*=1.25,i.fx.splash(this.pos,this.len*.8),i.audio.play("splash",{vol:.6})):(this.pos.y=x,this.vel.y>0&&(this.vel.y=0),this.dir.y>.1&&(this.dir.y*=.9,this.dir.normalize())))}let w=qe(this.pos.x,this.pos.z)+this.len*.2+.15;this.pos.y<w&&(this.pos.y=w,this.vel.y<0&&(this.vel.y=0),this.dir.y<-.2&&(this.dir.y=Ot(this.dir.y,0,.3),this.dir.normalize())),i.world.colliders.resolve(this.pos,this.len*.22)&&(this.speed*=.96);let y=Math.hypot(this.pos.x,this.pos.z);y>vi&&(this.pos.x*=vi/y,this.pos.z*=vi/y),(t.mPressed[0]||t.hit("KeyJ"))&&this.cd.bite<=0&&!this.airborne&&this.startBite(),(t.mPressed[2]||t.hit("KeyE")||t.hit("KeyK"))&&this.cd.whip<=0&&!this.airborne&&this.tailWhip(),(t.hit("KeyQ")||t.hit("KeyL"))&&this.cd.dodge<=0&&this.stamina>12&&this.dodge(d?u:this.dir),t.hit("KeyF")&&this.cd.sonar<=0&&this.sonar(),t.hit("KeyR")&&this.useAbility(),this.latched&&this.updateLatch(e,t.mouse[0]||t.key("KeyJ")),this.biteT>=0&&this.updateBite(e),this.whipT>=0&&(this.whipT+=e,this.bend=Math.sin(this.whipT*26)*.5*(1-this.whipT/.4),this.whipT>.4&&(this.whipT=-1));let S=i.currentZone?i.zoneHunger:1;i.inDen||(this.hunger-=r.hungerDrain*S*(p?1.5:1)*e),this.hunger<=0&&(this.hunger=0,this.hp-=r.maxHp*.022*e,this.hp<=0&&this.die("starved")),this.hp=Math.min(r.maxHp,this.hp+r.maxHp*r.regen*e*(i.inDen?8:1)),this.buff.shell>0&&Math.random()<e*20&&i.fx.sparks(aa.copy(this.pos).add(new I().randomDirection().multiplyScalar(this.len*.4)),16742981,1,1,.2*this.len,.4),this.buff.frenzy>0&&Math.random()<e*14&&i.fx.blood(this.pos,this.len*.25,1),this.hp/r.maxHp<.3&&(this.heartT-=e,this.heartT<=0&&(i.audio.play("heart",{vol:1-this.hp/r.maxHp}),this.heartT=.9)),(p||this.speed>r.speed*1.2)&&!this.airborne&&Math.random()<e*30&&i.fx.wake(aa.copy(this.pos).addScaledVector(this.dir,-this.len*.5),this.dir,this.len,1),this.syncMesh(e)}syncMesh(e){let t=this.mesh;t.position.copy(this.pos),ra(t,this.dir,this.roll);let n=this.u,i=this.game,r=this.speed/this.stats.speed;n.uTime.value=i.time,n.uAmp.value=(this.airborne?.12:.035+Math.min(1.8,r)*.045)+(this.latched?.04:0),n.uFreq.value=this.airborne?9:3.5+Math.min(1.9,r)*4.2+(this.latched?6:0),n.uBend.value=this.bend,n.uJaw.value=this.jaw,n.uHit.value=Math.max(0,1-(i.time-this.lastHurt)*5)*.8+(this.buff.frenzy>0?.25+.1*Math.sin(i.time*12):0),t.visible=this.alive||this.deathT<3}landInWater(){let e=this.game;this.airborne=!1;let t=this.maxAirY,n=Math.abs(this.vel.y);if(this.pos.y=-.2,e.fx.splash(this.pos,this.len*(.8+Math.min(2,t*.15))),e.audio.play("splash",{vol:.6+Math.min(1.2,t*.1)}),e.shake(.2+Math.min(.6,t*.04)),this.airT>.55){let i=this.len*1.4+3+Math.min(6,t*.5),r=this.stats.bite*(.6+Math.min(1.4,t*.12)),a=0;for(let o of e.ents.creatures)!o.alive||o.pos.distanceTo(this.pos)>i+o.len*.4||(rn.copy(o.pos).sub(this.pos).normalize().multiplyScalar(10),e.damageCreature(o,r,{kb:rn,stun:1.2,src:"slam"}),a++);e.fx.shock(new I(this.pos.x,-1,this.pos.z),i,12578815,.5),e.hud.toast(a?`BREACH SLAM \xD7${a}`:"BREACH!","breach"),e.run.breaches++}this.vel.y=Math.max(this.vel.y,-n*.3),this.dir.y=Math.max(this.dir.y,-.6),this.dir.normalize()}startBite(){let e=this.game,t=this.stats,n=this.buff.frenzy>0?.6:1;this.cd.bite=t.biteCd*n,this.biteT=0,this.bitHit=!1;let i=this.len*1.2+3.2,r=e.lockTarget&&e.lockTarget.alive&&e.lockTarget.pos.distanceTo(this.pos)<i+e.lockTarget.len*.5?e.lockTarget:null;r||(r=e.ents.nearestTarget(this.pos,this.dir,i,1.05,null)),this.biteTarget=r;let a=this.dir;if(r)rn.copy(r.pos).sub(this.pos).normalize(),Qs(this.dir,rn,1.2),a=this.dir;else{let l=this.findBiteablePoint(i);l&&(rn.copy(l).sub(this.pos).normalize(),Qs(this.dir,rn,1))}let o=Math.min(14,5+t.speed*.6)*(this.latched?0:1);this.vel.addScaledVector(a,o),this.speed=Math.max(this.speed,t.speed*.9),e.audio.play("dash",{vol:.25})}findBiteablePoint(e){let t=this.game,n=null,i=e;for(let r of t.ents.schools)for(let a of r.fish)if(a.alive){let o=a.p.distanceTo(this.pos);o<i&&this.dir.angleTo(aa.copy(a.p).sub(this.pos))<1&&(i=o,n=a.p)}for(let r of t.ents.caches)if(!r.opened){let a=r.pos.distanceTo(this.pos);a<i+1.5&&(i=a,n=r.pos)}for(let r of t.ents.crystals)if(!r.broken){let a=r.pos.distanceTo(this.pos);a<i+1.5&&(i=a,n=r.pos)}return n}updateBite(e){let t=this.game;this.biteT+=e;let n=this.biteT;this.jaw=n<.09?n/.09*.62:n<.15?.62*(1-(n-.09)/.06):0,!this.bitHit&&n>=.12&&(this.bitHit=!0,this.resolveBite()),n>.22&&(this.biteT=-1,this.jaw=0)}resolveBite(){let e=this.game,t=this.stats,n=this.mouth.clone(),i=this.len*.32+1,r=!1,a=this.biteTarget,o=h=>{if(!h||!h.alive)return!1;h.seg(sh,aa);let u=Bd(sh,aa,n,rn);return u.distanceTo(n)>i+h.len*.18?!1:(this.biteCreature(h,u.clone()),!0)};if(o(a))r=!0;else for(let h of e.ents.creatures)if(h!==a&&o(h)){r=!0;break}let l=2+Math.floor(this.len*1.5),c=0;for(let h of e.ents.schools){let u=h.eatNear(n,i+.4,l-c);u&&(c+=u,e.eatSchoolFish(h,u,n))}c&&(r=!0,e.audio.play("gulp",{pitch:1.2}));for(let h of e.ents.caches)!h.opened&&h.pos.distanceTo(n)<i+1.6&&(e.openCache(h),r=!0);for(let h of e.ents.crystals)!h.broken&&h.pos.distanceTo(n)<i+2&&(e.hitCrystal(h),r=!0);r||e.audio.play("miss")}biteCreature(e,t){let n=this.game,i=this.stats,r=Math.random()<i.crit,a=i.bite*(r?2:1)*(1+.04*Math.min(this.combo,15))*(this.buff.frenzy>0?1.6:1);e.stun>0&&e.boss&&(a*=1.5);let o=!e.boss&&(e.len<this.len*.45||e.hp<=a)&&e.len<this.len*.9;if(this.combo++,this.comboT=2.2,n.run.bestCombo=Math.max(n.run.bestCombo,this.combo),o){n.damageCreature(e,e.hp+1,{src:"bite",crit:r,at:t,swallow:!0}),n.audio.play("crunch",{pitch:1.1}),n.hitstop(.045),n.shake(.18);return}n.damageCreature(e,a,{src:"bite",crit:r,at:t,kb:rn.copy(this.dir).multiplyScalar(e.boss?2:5)}),i.slow>0&&(e.slow=3),n.audio.play("bite",{pitch:r?.8:1}),n.hitstop(r?.08:.05),n.shake(r?.35:.22),e.alive&&!e.boss&&!e.isJelly&&e.len<this.len*1.25&&(this.latched=e,this.latchT=0,this.thrashT=.15,e.state="recover",e.st=1.5),i.lifesteal>0&&this.heal(a*i.lifesteal),this.buff.frenzy>0&&this.heal(a*.12),i.chain>0&&Math.random()<i.chain&&n.chainLightning(e,a*.6)}updateLatch(e,t){let n=this.game,i=this.latched;if(!i||!i.alive){this.latched=null;return}this.latchT+=e;let r=this.mouth;if(i.pos.lerp(r,1-Math.exp(-20*e)),i.dir.copy(this.dir).cross(kd).normalize(),i.stun=.2,this.jaw=.25,this.thrashT-=e,this.thrashT<=0){this.thrashT=t?.2:.38;let a=this.stats.bite*(t?.42:.25)*(this.buff.frenzy>0?1.6:1);this.bend=(Math.random()<.5?-1:1)*.45,this.roll+=(Math.random()-.5)*.6,n.damageCreature(i,a,{src:"thrash",at:r.clone()}),n.fx.blood(r,Math.max(.6,i.len*.5),8),n.shake(.16),n.audio.play("crunch",{vol:.6,pitch:.9+Math.random()*.3}),this.stats.lifesteal>0&&this.heal(a*this.stats.lifesteal)}(this.latchT>(t?1.6:.9)||!i.alive)&&(i.alive&&(i.kb.copy(this.dir).cross(kd).multiplyScalar(8*(Math.random()<.5?-1:1)),i.stun=.6),this.latched=null)}tailWhip(){let e=this.game,t=this.stats;this.cd.whip=2,this.whipT=0,this.latched&&(this.latched=null);let n=this.len*1.1+2.8;e.audio.play("whip");let i=sh.copy(this.pos).addScaledVector(this.dir,-this.len*.35);e.fx.shock(i,n,9429247,.35),e.fx.bubbles(i,20,n*.5,Math.max(1,this.len*.5));let r=!1;for(let a of e.ents.creatures){if(!a.alive||a.pos.distanceTo(this.pos)-a.len*.4>n)continue;let l=a.state==="windup"||a.state==="lunge"||a.state==="charge";rn.copy(a.pos).sub(this.pos).normalize().multiplyScalar(l?14:9);let c=t.bite*t.whip*(l?2:1);e.damageCreature(a,c,{kb:rn,stun:l?a.boss?2.2:2.8:1,src:"whip"}),l&&(r=!0,a.state=a.boss?"hunt":"recover",a.st=1.5,e.fx.sparks(a.pos,16777215,22,9,.25*Math.max(1,a.len*.4)))}r&&(e.audio.play("parry"),e.hud.toast("PARRY!","parry"),e.slowmo(.35,.35),e.shake(.4),e.run.parries++)}dodge(e){let t=this.game;this.cd.dodge=this.stats.dodgeCd,this.stamina-=12,this.iframes=.38,rn.copy(e).normalize(),this.vel.addScaledVector(rn,16+this.stats.speed*.9),Qs(this.dir,rn,.9),this.roll+=2.2*(Math.random()<.5?-1:1),this.latched&&(this.latched=null),t.fx.bubbles(this.pos,24,this.len*.6,Math.max(1,this.len*.4)),t.audio.play("dash")}sonar(){let e=this.game,t=this.stats;this.cd.sonar=16,e.audio.play("sonar"),e.fx.shock(this.pos.clone(),t.sonar,6351103,1.6);for(let n of e.ents.creatures)n.pos.distanceTo(this.pos)<t.sonar&&(n.marked=12);for(let n of e.ents.caches)!n.opened&&n.pos.distanceTo(this.pos)<t.sonar*1.6&&(n.seen=!0);for(let n of e.ents.crystals)!n.broken&&n.pos.distanceTo(this.pos)<t.sonar*1.6&&(n.seen=!0);e.hud.sonarPing()}useAbility(){let e=this.game,t=e.save.ability;if(!t||this.cd.ability>0){t||e.hud.toast("No ability equipped: open Mutation packs in the den","hint");return}let n=xi[t];this.cd.ability=n.cd;let i=this.stats;if(t==="thornshell"&&(this.buff.shell=6,e.audio.play("shell"),e.fx.shock(this.pos,this.len*1.2+2,16742981,6,{grow:!1,follow:this.pos,alpha:.35})),t==="frenzy"&&(this.buff.frenzy=8,e.audio.play("frenzy"),e.fx.blood(this.pos,this.len,20),e.hud.toast("BLOOD FRENZY","frenzy")),t==="stormpulse"){let r=this.len*2+10;e.audio.play("zap"),e.fx.shock(this.pos,r,3201279,.5);for(let a of e.ents.creatures)a.alive&&a.pos.distanceTo(this.pos)<r&&(e.damageCreature(a,i.bite*1.8,{stun:2,src:"storm"}),e.lightning(this.pos,a.pos))}if(t==="frostnova"){let r=this.len*2+9;e.audio.play("freeze"),e.fx.shock(this.pos,r,13628671,.6),e.fx.sparks(this.pos,14677759,60,r*.9,.3,1);for(let a of e.ents.creatures)a.alive&&a.pos.distanceTo(this.pos)<r&&(a.freeze=a.boss?1.8:4,e.damageCreature(a,i.bite*.8,{src:"frost"}))}}heal(e){this.hp=Math.min(this.stats.maxHp,this.hp+e)}takeDamage(e,t,n=!1){let i=this.game,r=this.stats;if(!this.alive||i.inDen)return;if(this.iframes>0&&!n){i.hud.toast("DODGED","dodge");return}let a=e*(1-r.dmgReduce)*(this.buff.shell>0?.5:1);if(this.hp-=a,this.lastHurt=i.time,t&&t.alive&&t.pos){this.hurtDir.copy(t.pos).sub(this.pos).normalize();let o=r.thorns+(this.buff.shell>0?1:0);o>0&&i.damageCreature(t,a*o,{src:"thorns"}),n||this.vel.addScaledVector(this.hurtDir,-6)}i.fx.blood(this.pos,Math.max(.5,this.len*.45),n?3:10),n||(i.audio.play("hurt"),i.shake(.35),i.hud.hurt(Math.min(1,a/r.maxHp*3))),this.latched&&!n&&Math.random()<.5&&(this.latched=null),this.hp<=0&&this.die(t?t.boss?t.boss.name:t.sp.name:"unknown")}die(e){this.alive&&(this.alive=!1,this.deathT=0,this.latched=null,this.cause=e,this.game.fx.blood(this.pos,this.len*1.5,40),this.game.audio.play("death"),this.game.onPlayerDeath(e))}deathUpdate(e){this.deathT+=e,this.vel.multiplyScalar(Math.exp(-1.5*e)),this.pos.addScaledVector(this.vel,e),this.pos.y-=e*1.2,this.roll=sn(this.roll,Math.PI,1.5,e),this.speed=0,this.syncMesh(e),this.u.uAmp.value=.01}};var $m="tidemaw-save-v1";function No(){return{v:1,level:1,xp:0,bosses:{},res:{protein:0,fat:0,mineral:0,mutagen:0},upg:Object.fromEntries(Po.map(s=>[s.id,0])),colony:Object.fromEntries(jr.map(s=>[s.id,0])),colonyBank:{protein:0,fat:0,mineral:0,mutagen:0},cards:{},packsOpened:{reef:0,deep:0,levi:0},ability:null,bloodline:0,lastSeen:Date.now(),stats:{dives:0,kills:0,deaths:0,bestCombo:0,eaten:0,bestLevelDive:0},settings:{sens:1,invertY:!1,vol:.8,music:.6,quality:"high",shake:1},seen:{}}}function Km(){try{let s=localStorage.getItem($m);if(!s)return No();let e=JSON.parse(s),t=No();for(let n of Object.keys(t))e[n]===void 0&&(e[n]=t[n]);for(let n of["res","upg","colony","colonyBank","packsOpened","stats","settings"])e[n]=Object.assign({},t[n],e[n]);return e}catch(s){return console.warn("save load failed",s),No()}}function _n(s){s.lastSeen=Date.now();try{localStorage.setItem($m,JSON.stringify(s))}catch{}}var ms=s=>Math.round(10*Math.pow(1.245,s-1));function Xi(s){let e=0;for(let t of Kt)s.bosses[t.id]&&e++;return Math.min(e,Rn.length-1)}var oa=s=>Rn[Xi(s)].cap;function la(s){let e=0;for(let t=1;t<Js.length;t++)s>=Js[t]&&(e=t);return e}function zd(s){let e={coral:0,storm:0,abyssal:0,glacial:0,neutral:0};for(let[t,n]of Object.entries(s.cards)){let i=Sd[t];i&&(e[i.fam]+=la(n))}return e}function xM(s){let e=zd(s),t=null,n=3;for(let i of["coral","storm","abyssal","glacial"])e[i]>n&&(n=e[i],t=i);return t}function Hd(s){let e=[];for(let t of Qr)t.ability&&(s.cards[t.id]||0)>0&&e.push(t.ability);return e}function Uo(s,e){let t={};for(let[n,i]of Object.entries(s.cost))t[n]=Math.ceil(i*Math.pow(s.g,e));return t}function qi(s,e){return Object.entries(e).every(([t,n])=>(s.res[t]||0)>=n)}function ah(s,e){for(let[t,n]of Object.entries(e))s.res[t]-=n}function Vd(s){let e={protein:0,fat:0,mineral:0,mutagen:0};for(let t of jr){let n=s.colony[t.id]||0;n>0&&(e[t.res]+=t.rate*n*Math.pow(1.12,n-1)*(1+.5*s.bloodline))}return e}function oh(s,e){let t=Vd(s),n=Md;for(let i of An)s.colonyBank[i]=Math.min((s.colonyBank[i]||0)+t[i]*e,t[i]*n)}function Zm(s){let e=Math.min(Md,Math.max(0,(Date.now()-(s.lastSeen||Date.now()))/1e3));return oh(s,e),e}function lh(s){let e=s.level,t=s.upg,n={};for(let[h,u]of Object.entries(s.cards)){let d=Sd[h];if(!d)continue;let f=la(u);for(let[p,v]of Object.entries(d.fx))n[p]=(n[p]||0)+v*f}let i=h=>n[h]||0,r=Xi(s),a=1+.3*s.bloodline,o=Math.pow(1.19,e-1),l=.7*Math.pow(1.075,e-1)*(1+.04*r);return{level:e,stage:r,len:l,maxHp:40*o*(1+.12*t.hide)*(1+i("hpPct")+i("allPct"))*a,bite:9*o*(1+.12*t.jaws)*(1+i("bitePct")+i("allPct"))*a,speed:(5.2+3.1*Math.pow(l,.62))*(1+.05*t.fins+i("speedPct")),stamina:100*(1+.15*t.tail+i("staminaPct")),hungerMax:100*(1+.15*t.gut),hungerDrain:1.35*Math.max(.25,1-.04*t.gut-i("hungerDrain")),foodHeal:.045*(1+.12*t.metab),regen:.002*t.metab+i("regen"),magnet:(2.2+l*1.6)*(1+.18*t.senses+i("magnetPct")),sonar:(70+30*l)*(1+.1*t.senses),whip:.65*(1+.12*t.tail+i("whipPct")),xpMul:(1+.1*t.instinct+i("xpPct"))*(1+.25*s.bloodline),resMul:(1+.06*t.instinct+i("resPct"))*(1+.5*s.bloodline),thorns:i("thorns"),dmgReduce:Math.min(.6,i("dmgReduce")),chain:Math.min(.8,i("chain")),boostCost:Math.max(.3,1-i("boostCost")),lifesteal:i("lifesteal"),crit:Math.min(.7,i("crit")+.04),slow:Math.min(.7,i("slow")),dodgeCd:1.1*Math.max(.35,1-i("dodgeCd")),cachePct:i("cachePct"),biteCd:.42,aspect:xM(s)}}function Jm(s){return Kt.filter(e=>s.bosses[e.id]).length}var wt=s=>(s=Math.floor(s),s<1e3?""+s:s<1e6?(s/1e3).toFixed(s<1e4?1:0)+"K":s<1e9?(s/1e6).toFixed(s<1e7?2:1)+"M":(s/1e9).toFixed(2)+"B"),jm=s=>document.getElementById(s),er=(s,e,t)=>{let n=document.createElement(s);return e&&(n.className=e),t!==void 0&&(n.innerHTML=t),n},ch=class{constructor(e){this.game=e,this.root=jm("hud"),this.root.innerHTML=`
      <div class="pl-panel">
        <div class="badge" id="h-badge"><span id="h-lvl">1</span><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" class="xp-bg"/><circle cx="20" cy="20" r="18" class="xp-fg" id="h-xpring"/></svg></div>
        <div class="pl-info">
          <div class="pl-name"><b>TIDEMAW</b> <span id="h-stage">PUP</span><span id="h-cap"></span></div>
          <div class="bar hp"><i id="h-hp"></i><em id="h-hpghost"></em><span id="h-hpt"></span></div>
          <div class="bar hunger"><i id="h-hun"></i><span id="h-hunt"></span></div>
          <div class="bar stam"><i id="h-sta"></i></div>
        </div>
      </div>
      <div class="compass"><div class="c-strip" id="h-strip"></div><div class="c-center"></div>
        <div class="zone-line"><span id="h-zone">Sunlit Shallows</span><span class="dot">\u2022</span><span id="h-depth">-12 m</span><span class="dot">\u2022</span><span id="h-zlv">Lv 1-9</span></div></div>
      <div class="bossbar" id="h-boss"><div class="b-name" id="h-bname"></div><div class="b-title" id="h-btitle"></div><div class="b-bar"><i id="h-bhp"></i><em id="h-bghost"></em></div></div>
      <div class="res-panel" id="h-res"></div>
      <div class="abilities" id="h-ab"></div>
      <div class="combo" id="h-combo"><b id="h-cnum">0</b><span>CHAIN</span></div>
      <div class="target" id="h-target"><div class="t-top"><span class="t-lv" id="h-tlv"></span><span class="t-name" id="h-tname"></span></div><div class="t-bar"><i id="h-thp"></i></div><div class="t-state" id="h-tstate"></div></div>
      <div class="banner" id="h-banner"><div class="b1" id="h-b1"></div><div class="b2" id="h-b2"></div></div>
      <div class="toasts" id="h-toasts"></div>
      <div class="hint" id="h-hint"></div>
      <div class="prompt" id="h-prompt"></div>
      <div class="reticle" id="h-ret"></div>
      <div class="markers" id="h-markers"></div>
      <div class="threats" id="h-threats"></div>
      <div class="v-hurt" id="h-vhurt"></div>
      <div class="v-low" id="h-vlow"></div>
      <div class="v-ink" id="h-vink"></div>
      <div class="v-starve" id="h-vstarve"></div>`,this.els={};for(let i of["hp","hpghost","hpt","hun","hunt","sta","lvl","xpring","stage","cap","zone","depth","zlv","strip","boss","bname","btitle","bhp","bghost","res","ab","combo","cnum","target","tlv","tname","thp","tstate","banner","b1","b2","toasts","hint","prompt","ret","markers","threats","vhurt","vlow","vink","vstarve","badge"])this.els[i]=jm("h-"+i);this.resEls={};for(let i of An){let r=er("div","res-row",`<i class="gem ${i}"></i><b>0</b><span class="gain"></span>`);this.els.res.appendChild(r),this.resEls[i]={row:r,val:r.querySelector("b"),gain:r.querySelector(".gain"),shown:0}}let t=[["bite","BITE","LMB"],["whip","TAIL","RMB"],["dodge","DODGE","Q"],["sonar","SONAR","F"],["ability","ABILITY","R"]];this.abEls={};for(let[i,r,a]of t){let o=er("div","ab",`<div class="ab-ring"><div class="ab-ico ico-${i}"></div><div class="ab-cd"></div></div><div class="ab-key">${a}</div><div class="ab-name">${r}</div>`);this.els.ab.appendChild(o),this.abEls[i]={el:o,cd:o.querySelector(".ab-cd"),name:o.querySelector(".ab-name")}}let n=["N","NE","E","SE","S","SW","W","NW"];this.tickEls=[];for(let i=0;i<72;i++){let r=i*5,a=r%45===0,o=er("div","c-tick"+(a?" major":"")+(r%15===0?" mid":""),a?n[r/45]:"");this.els.strip.appendChild(o),this.tickEls.push({el:o,deg:r})}this.compMarks=new Map,this.worldMarks=new Map,this.toastList=[],this.bannerT=0,this.hurtV=0,this.inkT=0,this.v=new I,this.hpGhost=1,this.bGhost=1,this.threatList=[],this.hintQueue=[],this.hintT=0}show(e){this.root.style.display=e?"block":"none"}banner(e,t,n=""){this.els.b1.textContent=e,this.els.b2.textContent=t||"",this.els.banner.className="banner show "+n,this.bannerT=3.2}toast(e,t=""){let n=er("div","toast "+t,e);for(this.els.toasts.appendChild(n),setTimeout(()=>n.classList.add("out"),1100),setTimeout(()=>n.remove(),1600);this.els.toasts.children.length>4;)this.els.toasts.firstChild.remove()}hint(e,t=6){this.hintQueue.push({text:e,dur:t})}hurt(e){this.hurtV=Math.min(1,this.hurtV+.4+e)}inked(e){this.inkT=e}warnAttack(e){this.toast("\u26A0 "+e,"warn"),this.game.audio.play("warn")}threat(e){this.threatList.push({c:e,t:.8})}sonarPing(){this.toast("SONAR PULSE","sonar")}bossNear(e){this.banner(e.name,e.title+" \xB7 Lv "+e.lvl,"boss"),this.game.audio.play("roar",{pitch:.9,vol:.7})}update(e){let t=this.game,n=t.player,i=n.stats,r=t.save;if(!i)return;let a=this.els,o=Math.max(0,n.hp/i.maxHp);a.hp.style.width=o*100+"%",this.hpGhost=o>this.hpGhost?o:this.hpGhost-e*.35,this.hpGhost<o&&(this.hpGhost=o),a.hpghost.style.width=this.hpGhost*100+"%",a.hpt.textContent=`${wt(Math.max(0,n.hp))} / ${wt(i.maxHp)}`;let l=n.hunger/i.hungerMax;a.hun.style.width=l*100+"%",a.hun.parentElement.classList.toggle("warn",l<.25),a.hunt.textContent=l<.25?n.hunger<=0?"STARVING":"HUNGRY":"",a.sta.style.width=n.stamina/i.stamina*100+"%",a.sta.parentElement.classList.toggle("ex",n.exhausted),a.lvl.textContent=r.level;let c=ms(r.level),h=oa(r),u=r.level>=h?1:r.xp/c;a.xpring.style.strokeDashoffset=(113.1*(1-u)).toFixed(1);let d=Rn[Xi(r)];a.stage.textContent=d.name.toUpperCase(),a.badge.style.setProperty("--sc",d.color),a.cap.textContent=r.level>=h?" \xB7 EVOLUTION LOCKED":"",a.vlow.style.opacity=o<.3?(.35+.35*Math.sin(t.time*6))*(1-o/.3):0,a.vstarve.style.opacity=n.hunger<=0?.5+.2*Math.sin(t.time*4):0,this.hurtV=Math.max(0,this.hurtV-e*1.8),a.vhurt.style.opacity=this.hurtV,this.inkT-=e,a.vink.style.opacity=this.inkT>0?Math.min(.92,this.inkT):0;let f=Cn(n.pos.x,n.pos.z),p=Vn[f];if(f!==this.lastZone){if(this.lastZone){let T=r.level+3<p.lv[0];this.banner(p.name.toUpperCase(),`Creature levels ${p.lv[0]}-${p.lv[1]}${T?" \xB7 DANGER":""}`,T?"danger":"zone")}this.lastZone=f}a.zone.textContent=p.name,a.depth.textContent=n.pos.y>0?"AIRBORNE":`${Math.round(-n.pos.y)} m`,a.zlv.textContent=`Lv ${p.lv[0]}-${p.lv[1]}`,a.zlv.className=r.level+3<p.lv[0]?"danger":r.level>p.lv[1]+2?"easy":"";let v=(Math.atan2(t.cam.forward.x,-t.cam.forward.z)*180/Math.PI+360)%360,g=520,m=g/180;for(let T of this.tickEls){let C=T.deg-v;for(;C>180;)C-=360;for(;C<-180;)C+=360;let D=Math.abs(C)<90;T.el.style.display=D?"block":"none",D&&(T.el.style.transform=`translateX(${C*m}px)`)}let b=[];b.push({id:"den",x:Vi.x,z:Vi.z,cls:"m-den",label:"\u2302"});for(let T of Kt){let C=r.bosses[T.id];b.push({id:"b"+T.id,x:T.lair[0],z:T.lair[1],cls:C?"m-boss done":"m-boss",label:"\u2620"})}for(let T of t.ents.caches)T.seen&&!T.opened&&b.push({id:"c"+T.x,x:T.x,z:T.z,cls:"m-cache",label:"\u25C6"});for(let T of t.ents.crystals)T.seen&&!T.broken&&b.push({id:"k"+T.x,x:T.x,z:T.z,cls:"m-crys",label:"\u2726"});let w=new Set;for(let T of b){w.add(T.id);let C=this.compMarks.get(T.id);C||(C=er("div","c-mark "+T.cls,`<b>${T.label}</b><small></small>`),this.els.strip.appendChild(C),this.compMarks.set(T.id,C)),C.className="c-mark "+T.cls;let O=(Math.atan2(T.x-n.pos.x,-(T.z-n.pos.z))*180/Math.PI+360)%360-v;for(;O>180;)O-=360;for(;O<-180;)O+=360;let L=Math.hypot(T.x-n.pos.x,T.z-n.pos.z),B=Math.max(-88,Math.min(88,O));C.style.transform=`translateX(${B*m}px)`,C.style.opacity=Math.abs(O)>88?.35:1,C.querySelector("small").textContent=L>30?Math.round(L)+"m":""}for(let[T,C]of this.compMarks)w.has(T)||(C.remove(),this.compMarks.delete(T));for(let T of An){let C=this.resEls[T],D=t.run?t.run.res[T]:0;C.val.textContent=wt(r.res[T]+D),C.gain.textContent=D>=1?"+"+wt(D):"",Math.floor(D)!==C.shown&&(C.shown=Math.floor(D),C.row.classList.remove("pop"),C.row.offsetWidth,C.row.classList.add("pop"))}let y={bite:i.biteCd,whip:2,dodge:i.dodgeCd,sonar:16,ability:r.ability?xi[r.ability].cd:1};for(let[T,C]of Object.entries(this.abEls)){let D=n.cd[T]/y[T];C.cd.style.background=D>0?`conic-gradient(rgba(0,10,20,0.78) ${D*360}deg, transparent 0)`:"transparent",C.el.classList.toggle("ready",D<=0)}let S=r.ability;this.abEls.ability.el.style.display=S?"":"none",S&&(this.abEls.ability.name.textContent=xi[S].name.toUpperCase(),this.abEls.ability.el.style.setProperty("--ac",un[xi[S].fam].color)),n.combo>=2?(a.combo.classList.add("show"),a.cnum.textContent="\xD7"+n.combo,a.combo.style.setProperty("--k",Math.min(1,n.comboT/2.2))):a.combo.classList.remove("show");let M=t.lockTarget&&t.lockTarget.alive?t.lockTarget:n.latched||t.focusTarget;if(M&&M.alive&&!M.boss)if(this.v.copy(M.pos).addScaledVector(t.camera.up,M.len*.6+.5).project(t.camera),this.v.z<1){a.target.style.display="block",a.target.style.transform=`translate(${(this.v.x*.5+.5)*innerWidth}px, ${(-this.v.y*.5+.5)*innerHeight}px) translate(-50%, -100%)`,a.tname.textContent=M.sp.name,a.tlv.textContent=M.lvl;let T=M.lvl-r.level;a.tlv.className="t-lv "+(T>=5?"skull":T>=2?"red":T>=-2?"yellow":T>=-6?"green":"grey"),a.thp.style.width=Math.max(0,M.hp/M.maxHp*100)+"%",a.tstate.textContent=M.len<n.len*.45?"DEVOURABLE":n.latched===M?"THRASHING":M.state==="windup"?"! ATTACKING":"",a.tstate.className="t-state "+(M.state==="windup"?"warn":"")}else a.target.style.display="none";else a.target.style.display="none";a.ret.classList.toggle("locked",!!(t.lockTarget&&t.lockTarget.alive));let x=t.activeBoss;if(x&&x.alive&&x.pos.distanceTo(n.pos)<140){a.boss.classList.add("show"),a.bname.textContent=x.boss.name,a.btitle.textContent=`${x.boss.title} \xB7 Lv ${x.lvl}${x.phase2?" \xB7 ENRAGED":""}`;let T=Math.max(0,x.hp/x.maxHp);a.bhp.style.width=T*100+"%",this.bGhost=Math.max(T,this.bGhost-e*.25),a.bghost.style.width=this.bGhost*100+"%"}else a.boss.classList.remove("show"),this.bGhost=1;let _=[];for(let T of t.ents.creatures)T.alive&&T.marked>0&&T!==M&&_.push({id:"c"+T.id,p:T.pos,cls:"w-crea "+(T.isHostile()&&T.lvl>=r.level-2?"hostile":"prey"),txt:T.lvl});for(let T of t.ents.caches)!T.opened&&(T.seen||T.pos.distanceTo(n.pos)<35)&&_.push({id:"k"+T.x,p:T.pos,cls:"w-cache",txt:"\u25C6"});for(let T of t.ents.crystals)!T.broken&&(T.seen||T.pos.distanceTo(n.pos)<35)&&_.push({id:"y"+T.x,p:T.pos,cls:"w-crys",txt:"\u2726"});let R=new Set;for(let T of _){if(this.v.copy(T.p).project(t.camera),this.v.z>1||Math.abs(this.v.x)>1.05||Math.abs(this.v.y)>1.05)continue;R.add(T.id);let C=this.worldMarks.get(T.id);C||(C=er("div","w-mark"),this.els.markers.appendChild(C),this.worldMarks.set(T.id,C)),C.className="w-mark "+T.cls,C.textContent=T.txt,C.style.transform=`translate(${(this.v.x*.5+.5)*innerWidth}px, ${(-this.v.y*.5+.5)*innerHeight}px) translate(-50%,-50%)`}for(let[T,C]of this.worldMarks)R.has(T)||(C.remove(),this.worldMarks.delete(T));this.els.threats.innerHTML="",this.threatList=this.threatList.filter(T=>(T.t-=e)>0&&T.c.alive);for(let T of t.ents.creatures){if(!T.alive||T.state!=="windup"&&T.state!=="charge"&&T.state!=="ring"||T.pos.distanceTo(n.pos)>45)continue;this.v.copy(T.pos).project(t.camera);let C=this.v.z<1&&Math.abs(this.v.x)<.95&&Math.abs(this.v.y)<.95,D=er("div","threat"+(C?" on":""));if(C)D.style.transform=`translate(${(this.v.x*.5+.5)*innerWidth}px, ${(-this.v.y*.5+.5)*innerHeight}px) translate(-50%,-50%)`;else{let O=this.v.clone().sub(t.camera.position),L=T.pos.clone().applyMatrix4(t.camera.matrixWorldInverse),B=Math.atan2(L.x,L.y),k=Math.min(innerWidth,innerHeight)*.36;D.style.transform=`translate(${innerWidth/2+Math.sin(B)*k}px, ${innerHeight/2-Math.cos(B)*k}px) translate(-50%,-50%) rotate(${B}rad)`}this.els.threats.appendChild(D)}if(this.bannerT>0&&(this.bannerT-=e,this.bannerT<=0&&a.banner.classList.remove("show")),this.hintT-=e,this.hintT<=0)if(this.hintQueue.length){let T=this.hintQueue.shift();a.hint.innerHTML=T.text,a.hint.classList.add("show"),this.hintT=T.dur}else a.hint.classList.remove("show");t.inDen&&t.run&&t.run.leftDen?(a.prompt.innerHTML=(t.isTouch?"Hold <b>BANK</b>":"Hold <kbd>X</kbd>")+" to rest in the den and bank your haul"+(t.bankHold>0?`<div class="hold"><i style="width:${t.bankHold/1*100}%"></i></div>`:""),a.prompt.classList.add("show")):n.latched?(a.prompt.innerHTML=(t.isTouch?"Hold <b>BITE</b>":"Hold <kbd>LMB</kbd>")+" to thrash",a.prompt.classList.add("show")):a.prompt.classList.remove("show")}};var gs=s=>document.getElementById(s),Gd=s=>String(s).replace(/[&<>]/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;"})[e]);function Wd(s,e){return Object.entries(e).map(([t,n])=>`<span class="cost ${s.res[t]>=n?"":"no"}"><i class="gem ${t}"></i>${wt(n)}</span>`).join("")}function Qm(s,e){let t=s.text;for(let[n,i]of Object.entries(s.fx)){let r=i*Math.max(1,e),a=["hpPct","thorns","dmgReduce","speedPct","chain","whipPct","boostCost","bitePct","lifesteal","xpPct","crit","hungerDrain","staminaPct","slow","dodgeCd","resPct","magnetPct","cachePct","allPct"].includes(n),o=n==="regen"?(r*100).toFixed(1)+"%":a?Math.round(r*100)+"%":r;t=t.replace("{"+n+"}",o)}return t}var hh=class{constructor(e){this.game=e,this.root=gs("den"),this.tab="upgrades",this.buyMode=1;let t={upgrades:'<svg viewBox="0 0 24 24"><path d="M12 3l7 7h-4v8H9v-8H5z"/></svg>',packs:'<svg viewBox="0 0 24 24"><path d="M5 4h10l4 4v12H5z" opacity=".35"/><path d="M8 7h9v13H8z"/></svg>',colony:'<svg viewBox="0 0 24 24"><circle cx="7" cy="15" r="3"/><circle cx="16" cy="9" r="4"/><circle cx="17" cy="18" r="2.2"/></svg>',apex:'<svg viewBox="0 0 24 24"><path d="M3 8l4 4 5-8 5 8 4-4-2 11H5z"/></svg>'};this.root.innerHTML=`
      <div class="den-top">
        <div class="den-brand"><b>TIDEMAW</b><span>THE DEN</span></div>
        <div class="den-res" id="d-res"></div>
      </div>
      <nav class="den-nav" id="d-tabs">
        ${[["upgrades","Evolve"],["packs","Mutations"],["colony","Colony"],["apex","Apex"]].map(([n,i],r)=>`<button data-t="${n}"><i>${t[n]}</i><span>${i}</span><kbd>${r+1}</kbd></button>`).join("")}
      </nav>
      <section class="den-main"><header class="dm-head" id="d-head"></header><div class="tab-body" id="d-body"></div></section>
      <aside class="den-side" id="d-left"></aside>
      <div class="den-cta"><button class="btn-dive" id="d-dive"><span>DIVE</span><small>SPACE</small></button></div>
      <div class="den-hint">Drag to orbit \xB7 <kbd>Space</kbd> dive \xB7 <kbd>1</kbd>\u2013<kbd>4</kbd> tabs \xB7 <kbd>Esc</kbd> settings</div>`,addEventListener("keydown",n=>{if(this.root.style.display!=="grid"||this.packEl.style.display==="flex")return;let i=["upgrades","packs","colony","apex"][Number(n.key)-1];i&&(this.tab=i,e.audio.play("click"),this.render())}),gs("d-dive").onclick=()=>{e.audio.play("click"),e.startDive()};for(let n of this.root.querySelectorAll("#d-tabs button"))n.onclick=()=>{this.tab=n.dataset.t,e.audio.play("click"),this.render()};this.root.addEventListener("click",n=>this.onClick(n)),this.packEl=gs("pack"),this.resultsEl=gs("results")}show(e){this.root.style.display=e?"grid":"none",e&&this.render()}render(){let e=this.game,t=e.save;gs("d-res").innerHTML=An.map(r=>`<div class="dres"><i class="gem ${r}"></i><div><b>${wt(t.res[r])}</b><span>${bd[r].name}</span></div></div>`).join("");for(let r of this.root.querySelectorAll("#d-tabs button"))r.classList.toggle("on",r.dataset.t===this.tab);let n={upgrades:["EVOLVE","Spend what you hunted on permanent growth."],packs:["MUTATIONS","Crack mutation packs. Duplicate strands level a mutation up."],colony:["COLONY","Your brood forages while you dive and while you are away."],apex:["APEX PREDATORS","Each fallen apex unlocks the next stage of your evolution."]};gs("d-head").innerHTML=`<h2>${n[this.tab][0]}</h2><p>${n[this.tab][1]}</p>`,this.renderLeft();let i=gs("d-body");this.tab==="upgrades"?i.innerHTML=this.upgradesHtml():this.tab==="packs"?i.innerHTML=this.packsHtml():this.tab==="colony"?i.innerHTML=this.colonyHtml():i.innerHTML=this.apexHtml()}renderLeft(){let e=this.game,t=e.save,n=lh(t),i=Rn[Xi(t)],r=oa(t),a=ms(t.level),o=Kt.find(u=>!t.bosses[u.id]),l=t.level>=r,c=n.aspect?un[n.aspect]:null,h=(u,d,f="")=>`<div class="srow ${f}"><span>${u}</span><b>${d}</b></div>`;gs("d-left").innerHTML=`
      <div class="card-shark">
        <div class="cs-stage" style="--sc:${i.color}">${i.name.toUpperCase()}${t.bloodline?` <em>\xB7 BLOODLINE ${t.bloodline}</em>`:""}</div>
        <div class="cs-lvl"><b>LV ${t.level}</b><span>/ ${r}</span></div>
        <div class="xpbar"><i style="width:${l?100:(t.xp/a*100).toFixed(1)}%"></i><span>${l?"EVOLUTION LOCKED":`${wt(t.xp)} / ${wt(a)} XP`}</span></div>
        ${l&&o?`<div class="cs-lock">Defeat <b>${o.name}</b> (${Gd(o.title)}) to evolve into a <b>${Rn[Math.min(Rn.length-1,Xi(t)+1)].name}</b>.</div>`:""}
        ${c?`<div class="cs-aspect" style="--fc:${c.color}">${c.name.toUpperCase()} ASPECT</div>`:""}
        <div class="stats">
          ${h("Length",n.len.toFixed(2)+" m")}
          ${h("Health",wt(n.maxHp))}
          ${h("Bite",wt(n.bite))}
          ${h("Speed",n.speed.toFixed(1)+" m/s")}
          ${h("Stamina",wt(n.stamina))}
          ${h("Hunger",wt(n.hungerMax)+` <small>(-${n.hungerDrain.toFixed(2)}/s)</small>`)}
          ${h("Pickup radius",n.magnet.toFixed(1)+" m")}
          ${h("Critical",Math.round(n.crit*100)+"%")}
          ${n.lifesteal?h("Lifesteal",Math.round(n.lifesteal*100)+"%"):""}
          ${n.thorns?h("Thorns",Math.round(n.thorns*100)+"%"):""}
          ${n.dmgReduce?h("Damage taken","-"+Math.round(n.dmgReduce*100)+"%"):""}
          ${n.chain?h("Chain lightning",Math.round(n.chain*100)+"%"):""}
          ${h("Growth XP","\xD7"+n.xpMul.toFixed(2))}
          ${h("Resource gain","\xD7"+n.resMul.toFixed(2))}
        </div>
        <div class="cs-runs">Dives ${t.stats.dives} \xB7 Kills ${wt(t.stats.kills)} \xB7 Best chain \xD7${t.stats.bestCombo}</div>
      </div>`}upgradesHtml(){let e=this.game.save,n=`<div class="buymode">Buy ${[1,10,"max"].map(i=>`<button data-bm="${i}" class="${this.buyMode===i?"on":""}">${i==="max"?"MAX":"\xD7"+i}</button>`).join("")}</div><div class="uplist">`;for(let i of Po){let r=e.upg[i.id],{n:a,cost:o}=this.bulkCost(i,r),l=r>=i.max,c=!l&&a>0&&qi(e,o);n+=`<div class="up ${c?"ok":""}">
        <div class="up-ico">${i.icon}</div>
        <div class="up-main"><div class="up-name">${i.name} <span>LV ${r}${l?" (MAX)":""}</span></div><div class="up-desc">${i.desc}</div></div>
        <div class="up-buy">${l?'<div class="maxed">MAXED</div>':`<div class="costs">${Wd(e,o)}</div><button data-up="${i.id}" ${c?"":"disabled"}>${a>1?"BUY \xD7"+a:"BUY"}</button>`}</div>
      </div>`}return n+"</div>"}bulkCost(e,t){let n=this.game.save,i=this.buyMode==="max"?999:this.buyMode,r={},a=0;for(let o=0;o<i&&t+o<e.max;o++){let l=Uo(e,t+o),c={...r};for(let[h,u]of Object.entries(l))c[h]=(c[h]||0)+u;if(this.buyMode==="max"&&!qi(n,c)&&a>0||(Object.assign(r,c),a++,this.buyMode==="max"&&!qi(n,r)))break}return a===0?{n:1,cost:Uo(e,t)}:{n:a,cost:r}}packsHtml(){let e=this.game.save,t=Jm(e),n='<div class="packs">';for(let a of wd){let o=t<a.unlock,l=this.packCost(a),c=!o&&qi(e,l);n+=`<div class="pk ${o?"locked":""}" style="--pc:${a.color}">
        <div class="pk-art"><div class="pk-foil"></div><b>${a.name.split(" ")[0].toUpperCase()}</b><small>\xD7${a.cards}</small></div>
        <div class="pk-name">${a.name}</div><div class="pk-desc">${a.desc}</div>
        <div class="pk-odds">${Object.entries(a.odds).filter(([,h])=>h>0).map(([h,u])=>`<span style="color:${Zs[h].color}">${Zs[h].name[0]} ${u}%</span>`).join(" ")}</div>
        ${o?`<div class="pk-lock">Defeat ${a.unlock} apex predators</div>`:`<div class="costs">${Wd(e,l)}</div><button data-pack="${a.id}" ${c?"":"disabled"}>OPEN</button>`}
      </div>`}n+="</div>";let i=zd(e);n+='<div class="fams">'+["coral","storm","abyssal","glacial","neutral"].map(a=>`<div class="fam" style="--fc:${un[a].color}"><b>${un[a].name}</b><span>${i[a]}</span><small>${un[a].desc}</small></div>`).join("")+"</div>",n+='<div class="fam-note">The family with the most mutation levels (4+) becomes your <b>Aspect</b> and visibly changes your shark.</div>';let r=Hd(e);n+='<div class="abil-row"><span>Active ability <kbd>R</kbd>:</span>'+(r.length?r.map(a=>`<button data-abil="${a}" class="${e.ability===a?"on":""}" style="--fc:${un[xi[a].fam].color}" title="${Gd(xi[a].desc)}">${xi[a].name}</button>`).join(""):"<em>Find a Legendary mutation to unlock one.</em>")+"</div>",n+='<div class="coll">';for(let a of Qr){let o=e.cards[a.id]||0,l=la(o),c=Js[l+1];n+=o?`<div class="mcard r${a.r}" style="--fc:${un[a.fam].color};--rc:${Zs[a.r].color}">
          <div class="mc-head"><span class="mc-fam">${un[a.fam].name}</span><span class="mc-lv">LV ${l}</span></div>
          <div class="mc-name">${a.name}</div><div class="mc-text">${Qm(a,l)}</div>
          <div class="mc-copies"><i style="width:${c?Math.min(100,(o-Js[l])/(c-Js[l])*100):100}%"></i><span>${c?`${o}/${c}`:"MAX"}</span></div>
        </div>`:`<div class="mcard unknown r${a.r}" style="--rc:${Zs[a.r].color}"><div class="mc-q">?</div><div class="mc-text">${Zs[a.r].name} ${un[a.fam].name}</div></div>`}return n+"</div>"}packCost(e){let t=this.game.save.packsOpened[e.id]||0,n={};for(let[i,r]of Object.entries(e.cost))n[i]=Math.ceil(r*Math.pow(e.g,Math.min(t,40)));return n}colonyHtml(){let e=this.game.save,t=Vd(e),n=e.colonyBank,i=An.some(a=>n[a]>=1),r=`<div class="colony-bank"><div><b>Colony stores</b><span>Gathers while you dive and while you're away (up to 8h)</span></div>
      <div class="cb-vals">${An.filter(a=>t[a]>0||n[a]>0).map(a=>`<span><i class="gem ${a}"></i>${wt(n[a])} <small>+${t[a].toFixed(2)}/s</small></span>`).join("")||"<em>Build your colony below.</em>"}</div>
      <button data-collect="1" ${i?"":"disabled"}>COLLECT</button></div><div class="uplist">`;for(let a of jr){let o=e.colony[a.id],l=Uo(a,o),c=o<a.max&&qi(e,l);r+=`<div class="up ${c?"ok":""}"><div class="up-ico"><i class="gem ${a.res}"></i></div>
        <div class="up-main"><div class="up-name">${a.name} <span>LV ${o}</span></div><div class="up-desc">${a.desc}</div></div>
        <div class="up-buy"><div class="costs">${Wd(e,l)}</div><button data-col="${a.id}" ${c?"":"disabled"}>${o?"EXPAND":"BUILD"}</button></div></div>`}return r+"</div>"}apexHtml(){let e=this.game.save,t='<div class="apex">';Kt.forEach((i,r)=>{let a=!!e.bosses[i.id],o=Rn[Math.min(Rn.length-1,r+1)];t+=`<div class="ap ${a?"done":""}"><div class="ap-skull">${a?"\u2714":"\u2620"}</div>
        <div class="ap-main"><div class="ap-name">${i.name} <span>Lv ${i.lvl}</span></div><div class="ap-title">${i.title}</div>
        <div class="ap-reward">${a?"Defeated \xB7 ":"Reward: "}evolve to <b style="color:${o.color}">${o.name}</b> (level cap ${o.cap})</div></div>
        <div class="ap-where">${i.zone==="lagoon"?"Shallows":i.zone==="kelp"?"Kelpwood (west)":i.zone==="ruins"?"Colonnade (east)":i.zone==="glacier"?"Shiverdeep (north)":"Black Rift (south)"}</div></div>`}),t+="</div>";let n=Kt.every(i=>e.bosses[i.id]);return t+=`<div class="bloodline"><b>BLOODLINE</b><p>Once all five apex predators have fallen, you can be reborn as a pup of a stronger bloodline. You reset your level, stage and upgrades but keep your mutations and colony. You gain <b>+30% health and bite</b>, <b>+25% growth XP</b> and <b>+50% resources</b> per bloodline, forever.</p>
      <button data-bloodline="1" ${n?"":"disabled"}>${n?"BE REBORN":"Defeat every apex first"}</button></div>`,t+='<div class="danger-zone"><button data-wipe="1">Erase save</button></div>',t}onClick(e){let t=this.game,n=t.save,i=e.target.closest("button");if(i){if(i.dataset.bm){this.buyMode=i.dataset.bm==="max"?"max":+i.dataset.bm,t.audio.play("click"),this.render();return}if(i.dataset.up){let r=Po.find(l=>l.id===i.dataset.up),{n:a,cost:o}=this.bulkCost(r,n.upg[r.id]);if(!qi(n,o)){t.audio.play("deny");return}ah(n,o),n.upg[r.id]+=a,t.audio.play("buy"),t.refreshStats(),_n(n),this.render();return}if(i.dataset.col){let r=jr.find(o=>o.id===i.dataset.col),a=Uo(r,n.colony[r.id]);if(!qi(n,a)){t.audio.play("deny");return}ah(n,a),n.colony[r.id]++,t.audio.play("buy"),_n(n),this.render();return}if(i.dataset.collect){for(let r of An){let a=Math.floor(n.colonyBank[r]);n.res[r]+=a,n.colonyBank[r]-=a}t.audio.play("chest"),_n(n),this.render();return}if(i.dataset.pack){this.openPack(wd.find(r=>r.id===i.dataset.pack));return}if(i.dataset.abil){n.ability=i.dataset.abil,t.audio.play("click"),_n(n),this.render();return}if(i.dataset.bloodline){if(!confirm("Be reborn into a stronger bloodline? Level, stage and upgrades reset. Mutations and colony are kept."))return;n.bloodline++,n.level=1,n.xp=0,n.bosses={};for(let r of Object.keys(n.upg))n.upg[r]=0;t.audio.play("legend"),t.refreshStats(),_n(n),this.render();return}if(i.dataset.wipe){if(!confirm("Erase all progress? This cannot be undone."))return;let r=No();r.settings=n.settings,Object.keys(n).forEach(a=>delete n[a]),Object.assign(n,r),t.refreshStats(),_n(n),this.render();return}}}rollCard(e,t){let n=["C","R","E","L"],i=0;for(let l of Object.values(e.odds))i+=l;let r=Math.random()*i,a="C";for(let l of n)if(r-=e.odds[l],r<=0){a=l;break}t&&n.indexOf(a)<n.indexOf(t)&&(a=t);let o=Qr.filter(l=>l.r===a);return o[Math.random()*o.length|0]}openPack(e){let t=this.game,n=t.save,i=this.packCost(e);if(!qi(n,i)){t.audio.play("deny");return}ah(n,i),n.packsOpened[e.id]=(n.packsOpened[e.id]||0)+1;let r=[];for(let l=0;l<e.cards;l++)r.push(this.rollCard(e,l===e.cards-1?e.guarantee:null));r.sort((l,c)=>"CREL".indexOf(l.r)-"CREL".indexOf(c.r));let a={},o=r.map(l=>{let c=n.cards[l.id]||0;a[l.id]===void 0&&(a[l.id]=c),n.cards[l.id]=c+1;let h=la(c),u=la(c+1);return{c:l,isNew:c===0,lvUp:u>h&&c>0,lv:u}});if(!n.ability){let l=Hd(n);l.length&&(n.ability=l[0])}_n(n),t.refreshStats(),this.showPack(e,o)}showPack(e,t){let n=this.game,i=this.packEl;i.style.display="flex",i.innerHTML=`<div class="pk-stage"><div class="pk-big" style="--pc:${e.color}"><div class="pk-foil"></div><b>${e.name.toUpperCase()}</b><small>Click to tear open</small></div></div>
      <div class="pk-cards"></div><div class="pk-actions"><button class="pk-reveal">REVEAL ALL</button><button class="pk-done">DONE</button></div>`;let r=i.querySelector(".pk-big"),a=i.querySelector(".pk-cards"),o=i.querySelector(".pk-reveal"),l=i.querySelector(".pk-done");o.style.display="none",l.style.display="none",n.audio.play("pack");let c=!1,h=0,u=(d,f)=>{d.classList.contains("flipped")||(d.classList.add("flipped"),h++,n.audio.play(f.c.r==="L"?"legend":f.c.r==="E"||f.c.r==="R"?"rare":"flip"),h===t.length&&(o.style.display="none",l.style.display=""))};r.onclick=()=>{c||(c=!0,r.classList.add("tear"),n.audio.play("pack"),setTimeout(()=>{r.style.display="none",t.forEach((d,f)=>{let p=d.c,v=un[p.fam],g=Zs[p.r],m=document.createElement("div");m.className=`flipcard r${p.r}`,m.style.setProperty("--fc",v.color),m.style.setProperty("--rc",g.color),m.style.animationDelay=f*.09+"s",m.innerHTML=`<div class="fc-inner"><div class="fc-back" style="--pc:${e.color}"><span>\u2726</span></div>
            <div class="fc-front"><div class="fc-rar">${g.name}</div><div class="fc-fam">${v.name}</div><div class="fc-name">${p.name}</div>
            <div class="fc-text">${Qm(p,d.lv)}</div>
            <div class="fc-tag">${d.isNew?'<b class="new">NEW!</b>':d.lvUp?`<b class="up">LEVEL UP \u2192 ${d.lv}</b>`:"+1 copy"}</div></div></div>`,m.onclick=()=>u(m,d),a.appendChild(m)}),o.style.display=""},420))},o.onclick=()=>{[...a.children].forEach((d,f)=>setTimeout(()=>u(d,t[f]),f*160))},l.onclick=()=>{i.style.display="none",i.innerHTML="",n.audio.play("click"),this.render()}}showResults(e,t,n){let i=this.game,r=this.resultsEl;r.style.display="flex";let a=An.map(c=>`<div class="rr"><i class="gem ${c}"></i><span>${bd[c].name}</span><b>+${wt(n[c])}</b>${t&&e.res[c]>=1?`<s>${wt(e.res[c])}</s>`:""}</div>`).join(""),o=Math.floor(e.time/60),l=Math.floor(e.time%60);r.innerHTML=`<div class="res-card ${t?"dead":""}">
      <div class="rc-title">${t?"DEVOURED":"SAFE IN THE DEN"}</div>
      <div class="rc-sub">${t?`Killed by ${Gd(e.cause||"the deep")}. You kept ${Math.round(i.deathKeep*100)}% of your haul.`:"You banked your entire haul."}</div>
      <div class="rc-grid">
        <div class="rc-haul">${a}</div>
        <div class="rc-stats">
          <div><span>Dive time</span><b>${o}:${String(l).padStart(2,"0")}</b></div>
          <div><span>Kills</span><b>${e.kills}</b></div>
          <div><span>Baitfish eaten</span><b>${e.fish}</b></div>
          <div><span>Best chain</span><b>\xD7${e.bestCombo}</b></div>
          <div><span>Parries</span><b>${e.parries}</b></div>
          <div><span>Breaches</span><b>${e.breaches}</b></div>
          <div><span>Caches opened</span><b>${e.caches}</b></div>
          <div class="lv"><span>Level</span><b>${e.startLevel} \u2192 ${i.save.level}</b></div>
          ${e.bossesKilled.length?`<div class="boss"><span>Apex slain</span><b>${e.bossesKilled.map(c=>Kt.find(h=>h.id===c).name).join(", ")}</b></div>`:""}
        </div>
      </div>
      <button class="rc-go">CONTINUE</button></div>`,r.querySelector(".rc-go").onclick=()=>{r.style.display="none",i.audio.play("click"),i.enterDen()}}};var Xd=new I(0,1,0),vM={uniforms:{tDiffuse:{value:null},uTime:{value:0},uUnder:{value:1},uHurt:{value:0},uLow:{value:0},uAberr:{value:0},uRes:{value:new ie(1,1)}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",fragmentShader:`
    uniform sampler2D tDiffuse; uniform float uTime, uUnder, uHurt, uLow, uAberr; uniform vec2 uRes; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec2 uv = vUv;
      if (uUnder > 0.5) uv += vec2(sin(uv.y * 16.0 + uTime * 1.3), cos(uv.x * 13.0 + uTime * 1.1)) * 0.0011;
      vec2 dc = uv - 0.5;
      float r2 = dot(dc, dc);
      float ab = (0.004 + uAberr * 0.02) * r2 * 2.0;
      vec3 c = vec3(texture2D(tDiffuse, uv + dc * ab).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - dc * ab).b);
      float l = dot(c, vec3(0.299, 0.587, 0.114));
      c = mix(vec3(l), c, 1.1 - uLow * 0.7);
      if (uUnder > 0.5) c *= vec3(0.8, 0.98, 1.06);
      float vig = smoothstep(0.9, 0.25, length(dc) * 1.2);
      c *= mix(uUnder > 0.5 ? 0.5 : 0.75, 1.0, vig);
      c = mix(c, vec3(0.45, 0.0, 0.02), clamp(uHurt, 0.0, 1.0) * (1.0 - vig) * 0.85);
      c += (hash(uv * uRes + fract(uTime) * 10.0) - 0.5) * 0.018;
      gl_FragColor = vec4(c, 1.0);
    }`},yM={uniforms:{tDiffuse:{value:null},uSun:{value:new ie(.5,1.2)},uStr:{value:0},uThr:{value:.55},uTint:{value:new ne(.75,.95,1)}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",fragmentShader:`
    uniform sampler2D tDiffuse; uniform vec2 uSun; uniform float uStr, uThr; uniform vec3 uTint; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
    void main(){
      vec3 base = texture2D(tDiffuse, vUv).rgb;
      if (uStr <= 0.001) { gl_FragColor = vec4(base, 1.0); return; }
      vec2 d = (vUv - uSun) * (1.0 / 40.0) * 0.9;
      vec2 uv = vUv - d * hash(vUv * 731.0);
      float decay = 1.0, acc = 0.0;
      vec3 sum = vec3(0.0);
      for (int i = 0; i < 40; i++) {
        uv -= d;
        vec3 c = texture2D(tDiffuse, uv).rgb;
        float l = max(dot(c, vec3(0.3, 0.55, 0.15)) - uThr, 0.0);
        sum += c * l * decay;
        decay *= 0.965;
      }
      sum /= 40.0;
      gl_FragColor = vec4(base + sum * uTint * uStr, 1.0);
    }`},qd=class{constructor(){this.canvas=document.getElementById("c"),this.save=Km(),this.offlineSec=Zm(this.save),this.isTouch=Um(),this.quality=this.save.settings.qualityPicked?this.save.settings.quality:this.isTouch?"low":this.save.settings.quality||"high";let e=new URLSearchParams(location.search);e.get("q")&&(this.quality=e.get("q")),this.params=e;let t=this.renderer=new Lc({canvas:this.canvas,antialias:!1,powerPreference:"high-performance"});t.shadowMap.enabled=this.quality!=="low"&&e.get("shadows")!=="0",t.shadowMap.type=zs,t.toneMapping=Vs,t.toneMappingExposure=1.05,this.pxRatio=Math.min(devicePixelRatio,this.isTouch?this.quality==="high"?2:this.quality==="med"?1.6:1.3:this.quality==="high"?1.5:this.quality==="med"?1.15:.85),t.setPixelRatio(this.pxRatio),this.scene=new La,this.scene.fog=new Pa(2066088,.011),this.scene.background=new ne(2066088),this.camera=new Pt(68,1,.1,5e3),this.scene.add(this.camera);let n=document.querySelector("#loading .ld-fill"),i=document.querySelector("#loading .ld-pct");Dm(t,r=>{n&&(n.style.transform=`scaleX(${r})`),i&&(i.textContent=Math.round(r*100)+"%")}).then(()=>this.init()).catch(r=>e0(r))}init(){let e=this.renderer,t=this.params;this.scene.environment=Ft.env,this.scene.environmentIntensity=.6;let n=new Mt(innerWidth,innerHeight,{type:ht,samples:this.quality==="low"||t.get("msaa")==="0"?0:4});this.composer=new Fc(e,n),this.composer.addPass(new Oc(this.scene,this.camera)),this.quality!=="low"&&(this.bokeh=new kc(this.scene,this.camera,{focus:12,aperture:.004,maxblur:.008}),this.bokeh.enabled=!1,this.composer.addPass(this.bokeh),this.rays=new $s(yM),this.composer.addPass(this.rays),this.bloom=new Zr(new ie(256,256),.5,.55,.82),this.composer.addPass(this.bloom)),this.final=new $s(vM),this.composer.addPass(this.final),this.composer.addPass(new Bc),this.world=new Kc(this.scene,this.quality),this.fx=new jc(this.scene,this.camera),this.audio=new Qc,this.audio.vol=this.save.settings.vol,this.audio.musicVol=this.save.settings.music,this.input=new eh(this.canvas),this.ents=new ih(this),this.player=new rh(this),this.hud=new ch(this),this.den=new hh(this),this.isTouch&&(this.touch=new Xc(this),document.querySelector("#title .t-start").textContent="TAP TO DIVE",document.querySelector("#title .t-foot").innerHTML="Left thumb swim &nbsp; Right thumb look &nbsp; Buttons bite, whip, dodge, sonar"),this.refreshStats(!1),this.player.resetForDive(),this.cam={yaw:Math.PI,pitch:-.12,zoom:1,pos:new I(0,-10,-8),forward:new I(0,0,1),right:new I(-1,0,0),trauma:0,look:new I,fov:68},this.time=0,this.timeScale=1,this.hitstopT=0,this.slowT=0,this.slowK=1,this.mode="title",this.run=null,this.deathKeep=.7,this.bankHold=0,this.activeBoss=null,this.lockTarget=null,this.focusTarget=null,this.inDen=!1,this.denOrbit=0,addEventListener("resize",()=>this.resize()),this.resize(),this.setupMenus();let i=document.getElementById("loading");i.classList.add("done"),setTimeout(()=>{i.style.display="none"},900),this.hud.show(!1),this.last=performance.now(),window.__game=this,t.get("mode")==="dive"?this.startDive():t.get("mode")==="den"?this.enterDen():this.showTitle(),requestAnimationFrame(r=>this.frame(r)),setInterval(()=>{this.mode!=="dive"&&_n(this.save)},15e3),addEventListener("beforeunload",()=>_n(this.save))}resize(){let e=innerWidth,t=innerHeight;this.renderer.setSize(e,t,!1),this.composer.setSize(e,t),this.camera.aspect=e/t,this.camera.updateProjectionMatrix(),this.final.uniforms.uRes.value.set(e,t),this.fx.setFog(this.scene.fog.color,this.scene.fog.density,this.pxRatio*t/900)}refreshStats(e=!0){this.stats=lh(this.save),this.player.setStats(this.stats,e)}setupMenus(){let e=document.getElementById("title");e.addEventListener("click",()=>{this.mode==="title"&&(this.audio.init(),this.audio.setVolume(this.save.settings.vol,this.save.settings.music),e.classList.add("out"),setTimeout(()=>{e.style.display="none"},600),this.save.stats.dives===0?this.startDive():this.enterDen())});let t=document.getElementById("pause");t.addEventListener("click",n=>{let i=n.target.closest("button");i&&(this.audio.play("click"),i.dataset.a==="resume"&&this.setPaused(!1),i.dataset.a==="abandon"&&(this.setPaused(!1),this.endDive(!0,"abandoned dive")))}),t.addEventListener("input",n=>{let i=n.target,r=this.save.settings;i.name==="sens"&&(r.sens=+i.value),i.name==="vol"&&(r.vol=+i.value),i.name==="music"&&(r.music=+i.value),i.name==="invert"&&(r.invertY=i.checked),i.name==="shake"&&(r.shake=+i.value),i.name==="quality"&&(r.quality=i.value,r.qualityPicked=!0,document.getElementById("p-qnote").textContent="Applies after reload"),this.audio.setVolume(r.vol,r.music),_n(this.save)}),addEventListener("keydown",n=>{(n.code==="Escape"||n.code==="KeyP")&&(this.mode==="dive"?this.setPaused(!0):this.mode==="pause"&&this.setPaused(!1)),n.code==="Space"&&this.mode==="den"&&document.getElementById("pack").style.display!=="flex"&&(n.preventDefault(),this.startDive())}),document.addEventListener("pointerlockchange",()=>{!this.isTouch&&!document.pointerLockElement&&this.mode==="dive"&&this.player.alive&&this.setPaused(!0)})}setPaused(e){let t=document.getElementById("pause");if(e){this.mode="pause",this.input.exitLock();let n=this.save.settings;t.style.display="flex",t.querySelector("[name=sens]").value=n.sens,t.querySelector("[name=vol]").value=n.vol,t.querySelector("[name=music]").value=n.music,t.querySelector("[name=invert]").checked=n.invertY,t.querySelector("[name=quality]").value=this.quality,t.querySelector("[name=shake]").value=n.shake}else t.style.display="none",this.mode="dive",this.input.requestLock()}showTitle(){this.mode="title",document.getElementById("title").style.display="flex",this.player.pos.set(30,-9,-40),this.player.dir.set(.3,0,1).normalize()}startDive(){if(this.mode==="dive")return;if(this.den.show(!1),document.getElementById("results").style.display="none",this.refreshStats(!1),this.ents.resetDive(),this.player.resetForDive(),this.run={res:{protein:0,fat:0,mineral:0,mutagen:0},kills:0,fish:0,bestCombo:0,parries:0,breaches:0,caches:0,time:0,startLevel:this.save.level,bossesKilled:[],leftDen:!1,cause:""},this.save.stats.dives++,this.mode="dive",this.hud.show(!0),this.hud.lastZone=null,this.cam.yaw=Math.atan2(this.player.dir.x,this.player.dir.z),this.cam.pitch=-.15,this.cam.pos.copy(this.player.pos).addScaledVector(this.player.dir,-5),this.input.wantLock=!this.isTouch,this.input.dragLook=!0,this.isTouch||this.input.requestLock(),this.lockTarget=null,this.activeBoss=null,this.save.stats.dives===1){this.hud.banner("TIDEMAW","You are small. The ocean is not. Eat, grow and survive.","intro");let t=this.isTouch;this.hud.hint(t?"Left thumb: swim \xB7 Right thumb: look \xB7 Arrows: rise / dive":"<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> swim \xB7 <kbd>Mouse</kbd> look \xB7 <kbd>Space</kbd>/<kbd>C</kbd> rise / dive",7),this.hud.hint((t?"<b>BITE</b>":"<kbd>LMB</kbd> bite")+". Swallow small fish whole and collect the glowing <b>resources</b>",7),this.hud.hint((t?"<b>BURST</b> \xB7 <b>DODGE</b>":"<kbd>Shift</kbd> burst \xB7 <kbd>Q</kbd> dodge")+" \xB7 Race up through the surface to <b>breach</b>",7),this.hud.hint("Hunger always drains. Keep eating! Barracuda will hunt you, so pick your fights",7),this.hud.hint((t?"<b>TAIL</b>":"<kbd>RMB</kbd>")+" tail whip. Whip an attacker mid-lunge to <b>PARRY</b> it",7),this.hud.hint((t?"<b>SONAR</b>":"<kbd>F</kbd> sonar")+" reveals <b>sunken caches</b>. Come back to the glowing den to bank your haul",8)}else this.hud.hint("Banking: return to the den <b>\u2302</b> and hold "+(this.isTouch?"<b>BANK</b>":"<kbd>X</kbd>")+". Dying keeps only 70% of the haul",6)}endDive(e,t){if(!this.run)return;let n=e?this.deathKeep:1,i={};for(let r of An)i[r]=Math.floor(this.run.res[r]*n),this.save.res[r]+=i[r];this.run.cause=t,e&&this.save.stats.deaths++,this.save.stats.bestCombo=Math.max(this.save.stats.bestCombo,this.run.bestCombo),oh(this.save,0),_n(this.save),this.mode="results",this.input.wantLock=!1,this.input.exitLock(),this.hud.show(!1),this.den.showResults(this.run,e,i),this.run.done=!0}enterDen(){this.mode="den",this.hud.show(!1),this.input.wantLock=!1,this.input.exitLock(),this.input.dragLook=!0,this.ents.resetDive(),this.refreshStats(!1),this.player.alive=!0,this.player.mesh.visible=!0,this.player.pos.set(0,this.world.denY+3+this.player.len*.7,0),this.cam.yaw=2.5,this.cam.pitch=-.14,this.denOrbit=0,this.den.show(!0),this.audio.intensity=0,this.audio.boss=0}onPlayerDeath(e){this.hud.banner("DEVOURED","by "+e,"death"),this.slowmo(1.2,.3),setTimeout(()=>{(this.mode==="dive"||this.mode==="pause")&&this.endDive(!0,e)},2600)}shake(e){this.cam.trauma=Math.min(1,this.cam.trauma+e*(this.save.settings.shake??1))}hitstop(e){this.hitstopT=Math.max(this.hitstopT,e)}slowmo(e,t){this.slowT=e,this.slowK=t}addXp(e){let t=this.save;t.xp+=e*this.stats.xpMul;let n=oa(t),i=!1;for(;t.level<n&&t.xp>=ms(t.level);)t.xp-=ms(t.level),t.level++,i=!0;if(t.level>=n&&(t.xp=Math.min(t.xp,ms(t.level))),i){let r=this.stats;if(this.refreshStats(!0),this.player.heal(this.stats.maxHp*.35),this.player.hunger=Math.min(this.stats.hungerMax,this.player.hunger+25),this.hud.banner("GROWTH \xB7 LEVEL "+t.level,`Health ${wt(r.maxHp)} \u2192 ${wt(this.stats.maxHp)}   Bite ${wt(r.bite)} \u2192 ${wt(this.stats.bite)}   Length ${r.len.toFixed(2)} \u2192 ${this.stats.len.toFixed(2)} m`,"level"),this.audio.play("levelup"),this.fx.shock(this.player.pos,this.player.len*3+3,10481919,.8),this.fx.sparks(this.player.pos,12580607,40,6+this.player.len*2,.25*Math.max(1,this.player.len*.5),1),this.player.growPulse=1,t.level>=n){let a=Kt.find(o=>!t.bosses[o.id]);a&&setTimeout(()=>this.hud.banner("EVOLUTION LOCKED",`Defeat ${a.name} to grow beyond level ${n}`,"danger"),3300)}}}dropRewards(e,t){let n=e.sp,i=this.stats,r=Math.pow(1.15,e.lvl-1)*i.resMul,a=Math.pow(e.len/n.len,.8),o=e.boss?25:1,l=n.food*Math.sqrt(a)*(e.boss?4:1),c=e.pos.clone(),h=[];for(let[d,f]of Object.entries(n.drops)){let p=f*r*a*o;d==="mutagen"&&!e.boss&&(p=Math.random()<f?Math.max(1,Math.pow(1.08,e.lvl-1))*i.resMul:0),p>0&&h.push([d,p])}if(e.boss&&h.push(["mutagen",(8+e.lvl*.6)*i.resMul]),t){for(let[d,f]of h)this.run.res[d]+=f;this.feed(l),this.fx.text(c,"DEVOURED","devour",.8);return}let u=h.filter(([d])=>d==="protein").length||h.length;for(let[d,f]of h){let p=ft(Math.round(Math.sqrt(f)*1.2),1,e.boss?30:9),v=d==="protein"||u===h.length;for(let g=0;g<p;g++)this.ents.orbs.spawn(c,d,f/p,v?l/(p*(u||1)):0,e.len)}}feed(e){let t=this.player,n=this.stats;t.hunger=Math.min(n.hungerMax,t.hunger+e*1.5),t.heal(n.maxHp*n.foodHeal*e/8)}onCreatureKilled(e,t){let n=this.run;if(!n)return;n.kills++,this.save.stats.kills++;let i=e.sp.xp*Math.pow(1.22,e.lvl-1)*Math.pow(e.len/e.sp.len,.6)*(e.boss?30:1);this.addXp(i);let r=t&&t.swallow;if(this.dropRewards(e,r),this.fx.blood(e.pos,Math.max(.6,e.len*.7),r?10:26),this.lockTarget===e&&(this.lockTarget=null),e.boss){let a=e.boss;n.bossesKilled.push(a.id);let o=!this.save.bosses[a.id];if(this.save.bosses[a.id]=!0,this.activeBoss=null,this.slowmo(1.5,.25),this.shake(1),this.audio.play("legend"),o){let l=Rn[Xi(this.save)];this.hud.banner("APEX DEFEATED \xB7 "+a.name,`You may now evolve: ${l.name.toUpperCase()} (level cap ${l.cap})`,"boss"),this.refreshStats(!0),this.addXp(0)}else this.hud.banner("APEX DEFEATED",a.name,"boss");_n(this.save)}}eatSchoolFish(e,t,n){let i=e.sp,r=this.stats,a=Math.pow(1.15,e.lvl-1)*r.resMul;this.run.res.protein+=i.drops.protein*a*t,this.run.fish+=t,this.run.kills+=t,this.save.stats.kills+=t,this.feed(i.food*t),this.addXp(i.xp*Math.pow(1.22,e.lvl-1)*t),this.fx.text(n,"+"+t+" FISH","fish",.7),this.player.combo+=t,this.player.comboT=2.2,this.run.bestCombo=Math.max(this.run.bestCombo,this.player.combo)}collectOrb(e,t){this.run.res[e.res]+=e.amt,e.food&&this.feed(e.food),this.audio.play("pickup",{pitch:Math.min(2.2,1+t*.06)})}damageCreature(e,t,n={}){if(!e.alive)return;let i=n.at||e.pos;n.stun&&(e.stun=Math.max(e.stun,n.stun)),e.boss&&(this.activeBoss=e);let r=!!n.swallow;e.hurt(t,{swallow:r},{kb:n.kb}),r||(this.fx.blood(i,Math.max(.5,Math.min(e.len,this.player.len*1.5)*.45),n.src==="thrash"?5:12),this.fx.text(i,wt(Math.max(1,t)),n.crit?"crit":n.src==="thorns"?"thorns":n.src==="storm"?"storm":"",n.crit?1.1:.8),n.crit&&(this.audio.play("crit"),this.fx.sparks(i,16756782,12,5,.2)))}chainLightning(e,t){let n=0;for(let i of this.ents.creatures)n>=2||i===e||!i.alive||i.pos.distanceTo(e.pos)>12||(this.lightning(e.pos,i.pos),this.damageCreature(i,t,{stun:.6,src:"storm"}),n++);n&&this.audio.play("zap")}lightning(e,t){for(let i=0;i<=10;i++){let r=e.clone().lerp(t,i/10).add(new I().randomDirection().multiplyScalar(i&&i<10?.6:0));this.fx.sparks(r,8384767,2,1.5,.35,.3)}}openCache(e){e.opened=!0;let t=this.stats,n=e.lvl,i=Math.pow(1.15,n-1)*t.resMul*(1+t.cachePct),r=[["mineral",6*i],["protein",8*i],["fat",3*i]];Math.random()<.6&&r.push(["mutagen",(1+Math.random()*2)*Math.pow(1.08,n-1)*t.resMul*(1+t.cachePct)]);for(let[a,o]of r){let l=ft(Math.round(Math.sqrt(o)),2,8);for(let c=0;c<l;c++)this.ents.orbs.spawn(e.pos,a,o/l,0,1.5)}this.audio.play("chest"),this.fx.sparks(e.pos,16765802,30,6,.3,1),this.fx.sand(e.pos,1.5),this.hud.toast("SUNKEN CACHE","cache"),this.run.caches++,this.shake(.2)}hitCrystal(e){if(e.hp--,this.audio.play("crit"),this.fx.sparks(e.pos,13073919,16,5,.25,.7),this.shake(.15),e.hp<=0){e.broken=!0,e.mesh.visible=!1;let t=(3+e.lvl*.12)*Math.pow(1.06,e.lvl-1)*this.stats.resMul,n=ft(Math.round(t),3,10);for(let i=0;i<n;i++)this.ents.orbs.spawn(e.pos,"mutagen",t/n,0,1.5);this.hud.toast("MUTAGEN CRYSTAL","crys")}}updateCamera(e,t=!0){let n=this.cam,i=this.input,r=this.player,a=this.save.settings;if(this.mode==="dive"||this.mode==="den"){let p=.0022*a.sens;n.yaw-=i.mdx*p,n.pitch-=i.mdy*p*(a.invertY?-1:1),n.yaw+=((i.key("ArrowLeft")?1:0)-(i.key("ArrowRight")?1:0))*2.2*e,n.pitch+=(i.key("ArrowUp")&&this.mode==="den"?1:0)*0,n.zoom=ft(n.zoom+i.wheel*.08,.55,1.8)}if(this.lockTarget&&this.lockTarget.alive&&this.mode==="dive"){let p=this.lockTarget.pos.clone().sub(r.pos),v=Math.atan2(p.x,p.z),g=Math.atan2(p.y,Math.hypot(p.x,p.z)),m=v-n.yaw;for(;m>Math.PI;)m-=2*Math.PI;for(;m<-Math.PI;)m+=2*Math.PI;n.yaw+=m*(1-Math.exp(-6*e)),n.pitch=sn(n.pitch,g*.7-.1,5,e)}n.pitch=ft(n.pitch,-1.25,1.05),n.forward.set(Math.sin(n.yaw)*Math.cos(n.pitch),Math.sin(n.pitch),Math.cos(n.yaw)*Math.cos(n.pitch)),n.right.crossVectors(n.forward,Xd).normalize();let o=r.len,l=r.pos.clone().addScaledVector(Xd,o*.35+.3),c=(o*3.3+1.4)*n.zoom,h=l.clone().addScaledVector(n.forward,-c).addScaledVector(Xd,o*.25),u=qe(h.x,h.z)+.8;h.y<u&&(h.y=u),r.pos.y<0&&!r.airborne?h.y=Math.min(h.y,-.4):h.y>-.4&&h.y<.4&&(h.y=.4),n.pos.lerp(h,1-Math.exp(-(t?12:3)*e)),this.camera.position.copy(n.pos),n.look.copy(l).addScaledVector(n.forward,o*1.5),this.camera.lookAt(n.look),n.trauma=Math.max(0,n.trauma-e*1.6);let d=n.trauma*n.trauma;if(d>0){let p=this.time*40;this.camera.rotateX(Math.sin(p*1.1)*.03*d),this.camera.rotateY(Math.sin(p*.9+1)*.03*d),this.camera.rotateZ(Math.sin(p*1.3+2)*.04*d)}let f=66+(r.boosting?9:0)+(r.buff.frenzy>0?4:0)+Math.min(6,r.len*.15);n.fov=sn(n.fov,f,4,e),this.camera.fov=n.fov,this.camera.updateProjectionMatrix()}frame(e){requestAnimationFrame(h=>this.frame(h)),this.frameNo=(this.frameNo||0)+1;let t=Math.min(.05,(e-this.last)/1e3);this.last=e;let n=1;this.hitstopT>0&&(this.hitstopT-=t,n=.05),this.slowT>0&&(this.slowT-=t,n=Math.min(n,this.slowK));let i=t*n;this.mode!=="pause"&&(this.time+=i),oh(this.save,t);let r=this.player;if(this.mode==="dive"){this.run.time+=i,(this.input.hit("Tab")||this.input.mPressed[1])&&(this.lockTarget?this.lockTarget=null:this.lockTarget=this.ents.nearestTarget(r.pos,this.cam.forward,60,.8,null)),this.lockTarget&&(!this.lockTarget.alive||this.lockTarget.pos.distanceTo(r.pos)>80)&&(this.lockTarget=null),this.focusTarget=this.ents.nearestTarget(r.pos,this.cam.forward,30+r.len*2,.45,null);let h=Math.hypot(r.pos.x-Vi.x,r.pos.z-Vi.z);this.inDen=h<20&&r.pos.y<this.world.denY+18,!this.inDen&&h>30&&(this.run.leftDen=!0),this.inDen&&this.run.leftDen&&this.input.key("KeyX")?(this.bankHold+=t,this.bankHold>=1&&(this.bankHold=0,this.endDive(!1,""))):this.bankHold=0;let u=Cn(r.pos.x,r.pos.z);this.currentZone=u,this.zoneHunger=Vn[u].hunger,r.update(i,this.input,this.cam),this.ents.update(i,r);let d=0;for(let f of this.ents.creatures)f.alive&&f.aggro&&f.isHostile()&&f.pos.distanceTo(r.pos)<50&&d++;this.audio.intensity=sn(this.audio.intensity,Math.min(1,d*.35),1.5,t),this.audio.boss=sn(this.audio.boss,this.activeBoss&&this.activeBoss.alive&&this.activeBoss.pos.distanceTo(r.pos)<120?1:0,1,t),this.activeBoss&&!this.activeBoss.alive&&(this.activeBoss=null);for(let f of Object.values(this.ents.bosses))f.alive&&f.pos.distanceTo(r.pos)<70&&(this.activeBoss=f);this.updateCamera(i),this.hud.update(t)}else if(this.mode==="den"||this.mode==="results"){this.denOrbit+=t*.35;let h=this.denOrbit,u=r.len,d=new I(0,this.world.denY+3+u*.7,0),f=d.clone().add(new I(Math.sin(h)*u*.9,Math.sin(h*1.3)*u*.15,Math.sin(h*2)*u*.35)),p=new I(Math.cos(h)*.9,Math.cos(h*1.3)*.2,Math.cos(h*2)*.7).normalize();r.dir.lerp(p,1-Math.exp(-2.5*t)).normalize(),r.pos.lerp(f,1-Math.exp(-2*t)),r.speed=r.stats.speed*.35,r.bend=-.08*Math.cos(h),r.roll=-.2*Math.cos(h),r.syncMesh(t),this.input.mouse[0]&&this.mode==="den"?(this.cam.yaw-=this.input.mdx*.005,this.cam.pitch-=this.input.mdy*.004):this.cam.yaw+=t*.04,this.cam.pitch=ft(this.cam.pitch,-.5,.45);let v=2.2+u*3.4;this.cam.forward.set(Math.sin(this.cam.yaw)*Math.cos(this.cam.pitch),Math.sin(this.cam.pitch),Math.cos(this.cam.yaw)*Math.cos(this.cam.pitch));let g=d;this.cam.pos.copy(g).addScaledVector(this.cam.forward,-v),this.cam.pos.y=Math.max(this.cam.pos.y,qe(this.cam.pos.x,this.cam.pos.z)+.8),this.world.colliders.resolve(this.cam.pos,.8),this.camera.position.copy(this.cam.pos),this.camera.lookAt(g),this.camera.fov=42,this.focusDist=this.camera.position.distanceTo(r.pos),this.mode==="den"&&Math.random()<t*2&&this.den.renderLeftLight?.()}else if(this.mode==="title"){let h=this.time*.05;r.pos.set(Math.sin(h)*60,-9+Math.sin(h*3)*2,Math.cos(h)*60),r.dir.set(Math.cos(h),Math.cos(h*3)*.1,-Math.sin(h)).normalize(),r.speed=r.stats.speed,r.bend=.05,r.syncMesh(t),this.camera.position.copy(r.pos).addScaledVector(r.dir,3.5).add(new I(Math.sin(h*2)*3-2.5,.6,2.5)),this.camera.lookAt(r.pos.clone().addScaledVector(r.dir,-.3)),this.camera.fov=50,this.focusDist=this.camera.position.distanceTo(r.pos)}let a=this.mode==="den"?-.16:(this.mode==="title",0);a?this.camera.setViewOffset(innerWidth,innerHeight,a*innerWidth,0,innerWidth,innerHeight):this.camera.clearViewOffset(),this.camera.updateProjectionMatrix(),r.growPulse>0&&(r.growPulse-=t*1.5,r.mesh.scale.setScalar(r.len*(1+Math.sin(r.growPulse*Math.PI)*.12))),this.world.shadowFocus.copy(r.pos),this.world.shadowSpan=Math.round(ft(28+r.len*7,36,150)/4)*4,this.world.update(t,this.time,this.camera,this.scene);let o=this.camera.position.y<0,l=ft(-this.camera.position.y/110,0,1);if(this.scene.environmentIntensity=o?Ot(.5,.1,l):1,this.bokeh){let h=this.mode==="den"||this.mode==="results"||this.mode==="title";if(this.bokeh.enabled=h,h){let u=this.bokeh.uniforms;u.focus.value=this.focusDist||12,u.aperture.value=.0035/Math.max(1,(this.focusDist||12)/12),u.maxblur.value=.007}}if(this.rays){let h=this._sunP||(this._sunP=new I);h.copy(this.camera.position).addScaledVector(this.world.lightDir,1e3).project(this.camera);let u=this._camF||(this._camF=new I);this.camera.getWorldDirection(u);let d=ft(u.dot(this.world.lightDir)*1.5+.9,0,1),f=this.rays.uniforms;f.uSun.value.set(h.x*.5+.5,ft(h.y*.5+.5,-1,2.2)),f.uStr.value=(o?Ot(1.5,0,ft(l*1.3,0,1))*(1-Gn(this.camera.position.x,this.camera.position.z).abyss):.45)*d,f.uThr.value=o?.32:.75,f.uTint.value.setRGB(o?.7:1,.95,o?1:.85)}this.audio.setUnderwater(o),this.audio.ctx&&this.audio.schedule(),this.fx.setFog(this.scene.fog.color,this.scene.fog.density,this.pxRatio*innerHeight/900),this.mode!=="pause"&&this.fx.update(i);let c=this.final.uniforms;c.uTime.value=this.time,c.uUnder.value=o?1:0,c.uHurt.value=this.mode==="dive"?Math.max(this.hud.hurtV*.8,r.hp/r.stats.maxHp<.3?.35:0):0,c.uLow.value=this.mode==="dive"?ft(1-r.hp/r.stats.maxHp/.35,0,1):0,c.uAberr.value=this.hud.hurtV+(r.boosting?.3:0),this.bloom&&(this.bloom.strength=o?.55:.35),this.composer.render(t),this.touch&&this.touch.update(),this.input.endFrame()}};function e0(s){console.error(s),document.getElementById("loading").innerHTML='<div class="ld-err"><b>TIDEMAW failed to start</b><br>'+String(s&&s.message||s)+"<br><small>WebGL 2 is required, and the game must be served over http (not opened as a file).</small></div>"}window.addEventListener("DOMContentLoaded",()=>{try{new qd}catch(s){e0(s)}});})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
