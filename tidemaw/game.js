(()=>{var Uu=0,kc=1,Fu=2;var Qr=1,Ou=2,Vs=3,Fn=0,Fe=1,me=2,cn=0,On=1,wi=2,zc=3,Hc=4,Bu=5;var is=100,ku=101,zu=102,Hu=103,Vu=104,Gu=200,Wu=201,Xu=202,qu=203,Vc=204,Gc=205,Yu=206,$u=207,Zu=208,Ju=209,Ku=210,ju=211,Qu=212,td=213,ed=214,eo=0,io=1,no=2,Ps=3,so=4,ro=5,ao=6,oo=7,Wc=0,id=1,nd=2,Gi=0,ta=1,ea=2,ia=3,ns=4,na=5,sa=6,ra=7;var Xc=300,ss=301,Gs=302,Uo=303,Fo=304,lo=1e3,zi=1001,co=1002,Le=1003,sd=1004;var aa=1005;var $e=1006,Oo=1007;var hn=1008;var ei=1009,qc=1010,Yc=1011,Ws=1012,Bo=1013,Ni=1014,Ti=1015,Oe=1016,ko=1017,zo=1018,rs=1020,$c=35902,Zc=35899,Jc=1021,Kc=1022,Ui=1023,sn=1026,un=1027,Ho=1028,Vo=1029,Bn=1030,Go=1031;var Wo=1033,oa=33776,la=33777,ca=33778,ha=33779,Xo=35840,qo=35841,Yo=35842,$o=35843,Zo=36196,Jo=37492,Ko=37496,jo=37488,Qo=37489,ua=37490,tl=37491,el=37808,il=37809,nl=37810,sl=37811,rl=37812,al=37813,ol=37814,ll=37815,cl=37816,hl=37817,ul=37818,dl=37819,fl=37820,pl=37821,ml=36492,gl=36494,xl=36495,vl=36283,_l=36284,da=36285,yl=36286;var yr=2300,ho=2301,Qa=2302,Ec=2303,Ac=2400,Rc=2401,Cc=2402;var rd=3200;var Ml=0,ad=1,dn="",ai="srgb",Mr="srgb-linear",br="linear",Kt="srgb";var to=7680;var od=519,ld=512,cd=513,hd=514,jc=515,ud=516,dd=517,Qc=518,th=519,fd=35044,as=35048;var eh="300 es",_i=2e3,Is=2001;function If(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function Lf(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function Sr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function pd(){let s=Sr("canvas");return s.style.display="block",s}var iu={},Ls=null;function ih(...s){let t="THREE."+s.shift();Ls?Ls("log",t,...s):console.log(t,...s)}function md(s){let t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function Ct(...s){s=md(s);let t="THREE."+s.shift();if(Ls)Ls("warn",t,...s);else{let e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function It(...s){s=md(s);let t="THREE."+s.shift();if(Ls)Ls("error",t,...s);else{let e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function xr(...s){let t=s.join(" ");t in iu||(iu[t]=!0,Ct(...s))}function gd(s,t,e){return new Promise(function(i,n){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:n();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}var xd={[eo]:eo,[no]:ao,[so]:so,[Ps]:ro,[io]:io,[ao]:no,[oo]:oo,[ro]:Ps},Hi=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let n=i[t];if(n!==void 0){let r=n.indexOf(e);r!==-1&&n.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let n=i.slice(0);for(let r=0,a=n.length;r<a;r++)n[r].call(this,t);t.target=null}}},He=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var ec=Math.PI/180,uo=180/Math.PI;function Xs(){let s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(He[s&255]+He[s>>8&255]+He[s>>16&255]+He[s>>24&255]+"-"+He[t&255]+He[t>>8&255]+"-"+He[t>>16&15|64]+He[t>>24&255]+"-"+He[e&63|128]+He[e>>8&255]+"-"+He[e>>16&255]+He[e>>24&255]+He[i&255]+He[i>>8&255]+He[i>>16&255]+He[i>>24&255]).toLowerCase()}function Wt(s,t,e){return Math.max(t,Math.min(e,s))}function Df(s,t){return(s%t+t)%t}function ic(s,t,e){return(1-e)*s+e*t}function vd(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function nh(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Nf(s,t){if(t.constructor===Float32Array)return s;let e=nh(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/e,-1)}function Uf(s,t){if(t.constructor===Float32Array)return s;let e=nh(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*e)}var ht=class{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,n=t.elements;return this.x=n[0]*e+n[3]*i+n[6],this.y=n[1]*e+n[4]*i+n[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Wt(this.x,t.x,e.x),this.y=Wt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Wt(this.x,t,e),this.y=Wt(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Wt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(Wt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),n=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*i-a*n+t.x,this.y=r*n+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Ze=class{constructor(t=0,e=0,i=0,n=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=n}static slerpFlat(t,e,i,n,r,a,o){let l=i[n+0],c=i[n+1],h=i[n+2],u=i[n+3],d=r[a+0],f=r[a+1],m=r[a+2],_=r[a+3];if(u!==_||l!==d||c!==f||h!==m){let p=l*d+c*f+h*m+u*_;p<0&&(d=-d,f=-f,m=-m,_=-_,p=-p);let g=1-o;if(p<.9995){let y=Math.acos(p),M=Math.sin(y);g=Math.sin(g*y)/M,o=Math.sin(o*y)/M,l=l*g+d*o,c=c*g+f*o,h=h*g+m*o,u=u*g+_*o}else{l=l*g+d*o,c=c*g+f*o,h=h*g+m*o,u=u*g+_*o;let y=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=y,c*=y,h*=y,u*=y}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,i,n,r,a){let o=i[n],l=i[n+1],c=i[n+2],h=i[n+3],u=r[a],d=r[a+1],f=r[a+2],m=r[a+3];return t[e]=o*m+h*u+l*f-c*d,t[e+1]=l*m+h*d+c*u-o*f,t[e+2]=c*m+h*f+o*d-l*u,t[e+3]=h*m-o*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,n){return this._x=t,this._y=e,this._z=i,this._w=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,n=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(n/2),u=o(r/2),d=l(i/2),f=l(n/2),m=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u-d*f*m;break;case"YXZ":this._x=d*h*u+c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u+d*f*m;break;case"ZXY":this._x=d*h*u-c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u-d*f*m;break;case"ZYX":this._x=d*h*u-c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u+d*f*m;break;case"YZX":this._x=d*h*u+c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u-d*f*m;break;case"XZY":this._x=d*h*u-c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u+d*f*m;break;default:Ct("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,n=Math.sin(i);return this._x=t.x*n,this._y=t.y*n,this._z=t.z*n,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],n=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=i+o+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-n)*f}else if(i>o&&i>u){let f=2*Math.sqrt(1+i-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(n+a)/f,this._z=(r+c)/f}else if(o>u){let f=2*Math.sqrt(1+o-i-u);this._w=(r-c)/f,this._x=(n+a)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-i-o);this._w=(a-n)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Wt(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let n=Math.min(1,e/i);return this.slerp(t,n),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,n=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=i*h+a*o+n*c-r*l,this._y=n*h+a*l+r*o-i*c,this._z=r*h+a*c+i*l-n*o,this._w=a*h-i*o-n*l-r*c,this._onChangeCallback(),this}slerp(t,e){let i=t._x,n=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(i=-i,n=-n,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),n=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(n*Math.sin(t),n*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},I=class{static{this.prototype.isVector3=!0}constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(nu.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(nu.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*n,this.y=r[1]*e+r[4]*i+r[7]*n,this.z=r[2]*e+r[5]*i+r[8]*n,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,r=t.elements,a=1/(r[3]*e+r[7]*i+r[11]*n+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*n+r[12])*a,this.y=(r[1]*e+r[5]*i+r[9]*n+r[13])*a,this.z=(r[2]*e+r[6]*i+r[10]*n+r[14])*a,this}applyQuaternion(t){let e=this.x,i=this.y,n=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*n-o*i),h=2*(o*e-r*n),u=2*(r*i-a*e);return this.x=e+l*c+a*u-o*h,this.y=i+l*h+o*c-r*u,this.z=n+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*n,this.y=r[1]*e+r[5]*i+r[9]*n,this.z=r[2]*e+r[6]*i+r[10]*n,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Wt(this.x,t.x,e.x),this.y=Wt(this.y,t.y,e.y),this.z=Wt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Wt(this.x,t,e),this.y=Wt(this.y,t,e),this.z=Wt(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Wt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,n=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=n*l-r*o,this.y=r*a-i*l,this.z=i*o-n*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return nc.copy(this).projectOnVector(t),this.sub(nc)}reflect(t){return this.sub(nc.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(Wt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,n=this.z-t.z;return e*e+i*i+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let n=Math.sin(e)*t;return this.x=n*Math.sin(i),this.y=Math.cos(e)*t,this.z=n*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),n=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=n,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},nc=new I,nu=new Ze,Lt=class{static{this.prototype.isMatrix3=!0}constructor(t,e,i,n,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,a,o,l,c)}set(t,e,i,n,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=n,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],u=i[7],d=i[2],f=i[5],m=i[8],_=n[0],p=n[3],g=n[6],y=n[1],M=n[4],v=n[7],w=n[2],S=n[5],x=n[8];return r[0]=a*_+o*y+l*w,r[3]=a*p+o*M+l*S,r[6]=a*g+o*v+l*x,r[1]=c*_+h*y+u*w,r[4]=c*p+h*M+u*S,r[7]=c*g+h*v+u*x,r[2]=d*_+f*y+m*w,r[5]=d*p+f*M+m*S,r[8]=d*g+f*v+m*x,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-i*r*h+i*o*l+n*r*c-n*a*l}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,d=o*l-h*r,f=c*r-a*l,m=e*u+i*d+n*f;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/m;return t[0]=u*_,t[1]=(n*c-h*i)*_,t[2]=(o*i-n*a)*_,t[3]=d*_,t[4]=(h*e-n*l)*_,t[5]=(n*r-o*e)*_,t[6]=f*_,t[7]=(i*l-c*e)*_,t[8]=(a*e-i*r)*_,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,n,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+t,-n*c,n*l,-n*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return xr("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(sc.makeScale(t,e)),this}rotate(t){return xr("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(sc.makeRotation(-t)),this}translate(t,e){return xr("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(sc.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<9;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}},sc=new Lt,su=new Lt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ru=new Lt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Ff(){let s={enabled:!0,workingColorSpace:Mr,spaces:{},convert:function(n,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Kt&&(n.r=nn(n.r),n.g=nn(n.g),n.b=nn(n.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(n.applyMatrix3(this.spaces[r].toXYZ),n.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Kt&&(n.r=Rs(n.r),n.g=Rs(n.g),n.b=Rs(n.b))),n},workingToColorSpace:function(n,r){return this.convert(n,this.workingColorSpace,r)},colorSpaceToWorking:function(n,r){return this.convert(n,r,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===dn?br:this.spaces[n].transfer},getToneMappingMode:function(n){return this.spaces[n].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(n,r=this.workingColorSpace){return n.fromArray(this.spaces[r].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,r,a){return n.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return s.define({[Mr]:{primaries:t,whitePoint:i,transfer:br,toXYZ:su,fromXYZ:ru,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:ai},outputColorSpaceConfig:{drawingBufferColorSpace:ai}},[ai]:{primaries:t,whitePoint:i,transfer:Kt,toXYZ:su,fromXYZ:ru,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:ai}}}),s}var Vt=Ff();function nn(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Rs(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var ps,fo=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{ps===void 0&&(ps=Sr("canvas")),ps.width=t.width,ps.height=t.height;let n=ps.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),i=ps}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Sr("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let n=i.getImageData(0,0,t.width,t.height),r=n.data;for(let a=0;a<r.length;a++)r[a]=nn(r[a]/255)*255;return i.putImageData(n,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(nn(e[i]/255)*255):e[i]=nn(e[i]);return{data:e,width:t.width,height:t.height}}else return Ct("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Of=0,Ds=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Of++}),this.uuid=Xs(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},n=this.data;if(n!==null){let r;if(Array.isArray(n)){r=[];for(let a=0,o=n.length;a<o;a++)n[a].isDataTexture?r.push(rc(n[a].image)):r.push(rc(n[a]))}else r=rc(n);i.url=r}return e||(t.images[this.uuid]=i),i}};function rc(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?fo.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(Ct("Texture: Unable to serialize Texture."),{})}var Bf=0,ac=new I,Je=class s extends Hi{constructor(t=s.DEFAULT_IMAGE,e=s.DEFAULT_MAPPING,i=zi,n=zi,r=$e,a=hn,o=Ui,l=ei,c=s.DEFAULT_ANISOTROPY,h=dn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Bf++}),this.uuid=Xs(),this.name="",this.source=new Ds(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=n,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new ht(0,0),this.repeat=new ht(1,1),this.center=new ht(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Lt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(ac).x}get height(){return this.source.getSize(ac).y}get depth(){return this.source.getSize(ac).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){Ct(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let n=this[e];if(n===void 0){Ct(`Texture.setValues(): property '${e}' does not exist.`);continue}n&&i&&n.isVector2&&i.isVector2||n&&i&&n.isVector3&&i.isVector3||n&&i&&n.isMatrix3&&i.isMatrix3?n.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Xc)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case lo:t.x=t.x-Math.floor(t.x);break;case zi:t.x=t.x<0?0:1;break;case co:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case lo:t.y=t.y-Math.floor(t.y);break;case zi:t.y=t.y<0?0:1;break;case co:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Je.DEFAULT_IMAGE=null;Je.DEFAULT_MAPPING=Xc;Je.DEFAULT_ANISOTROPY=1;var he=class{static{this.prototype.isVector4=!0}constructor(t=0,e=0,i=0,n=1){this.x=t,this.y=e,this.z=i,this.w=n}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,n){return this.x=t,this.y=e,this.z=i,this.w=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*n+a[12]*r,this.y=a[1]*e+a[5]*i+a[9]*n+a[13]*r,this.z=a[2]*e+a[6]*i+a[10]*n+a[14]*r,this.w=a[3]*e+a[7]*i+a[11]*n+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,n,r,l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],m=l[9],_=l[2],p=l[6],g=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-_)<.01&&Math.abs(m-p)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+_)<.1&&Math.abs(m+p)<.1&&Math.abs(c+f+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let M=(c+1)/2,v=(f+1)/2,w=(g+1)/2,S=(h+d)/4,x=(u+_)/4,b=(m+p)/4;return M>v&&M>w?M<.01?(i=0,n=.707106781,r=.707106781):(i=Math.sqrt(M),n=S/i,r=x/i):v>w?v<.01?(i=.707106781,n=0,r=.707106781):(n=Math.sqrt(v),i=S/n,r=b/n):w<.01?(i=.707106781,n=.707106781,r=0):(r=Math.sqrt(w),i=x/r,n=b/r),this.set(i,n,r,e),this}let y=Math.sqrt((p-m)*(p-m)+(u-_)*(u-_)+(d-h)*(d-h));return Math.abs(y)<.001&&(y=1),this.x=(p-m)/y,this.y=(u-_)/y,this.z=(d-h)/y,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Wt(this.x,t.x,e.x),this.y=Wt(this.y,t.y,e.y),this.z=Wt(this.z,t.z,e.z),this.w=Wt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Wt(this.x,t,e),this.y=Wt(this.y,t,e),this.z=Wt(this.z,t,e),this.w=Wt(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Wt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},po=class extends Hi{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:$e,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new he(0,0,t,e),this.scissorTest=!1,this.viewport=new he(0,0,t,e),this.textures=[];let n=i.count;for(let r=0;r<n;r++)this.textures[r]=new Je({width:t,height:e,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:$e,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let n=0,r=this.textures.length;n<r;n++)this.textures[n].image.width=t,this.textures[n].image.height=e,this.textures[n].image.depth=i,this.textures[n].isData3DTexture!==!0&&(this.textures[n].isArrayTexture=this.textures[n].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let n=Object.assign({},t.textures[e].image);this.textures[e].source=new Ds(n)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},we=class extends po{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},wr=class extends Je{constructor(t=null,e=1,i=1,n=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=Le,this.minFilter=Le,this.wrapR=zi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var mo=class extends Je{constructor(t=null,e=1,i=1,n=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=Le,this.minFilter=Le,this.wrapR=zi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var Zt=class s{static{this.prototype.isMatrix4=!0}constructor(t,e,i,n,r,a,o,l,c,h,u,d,f,m,_,p){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,a,o,l,c,h,u,d,f,m,_,p)}set(t,e,i,n,r,a,o,l,c,h,u,d,f,m,_,p){let g=this.elements;return g[0]=t,g[4]=e,g[8]=i,g[12]=n,g[1]=r,g[5]=a,g[9]=o,g[13]=l,g[2]=c,g[6]=h,g[10]=u,g[14]=d,g[3]=f,g[7]=m,g[11]=_,g[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,i=t.elements,n=1/ms.setFromMatrixColumn(t,0).length(),r=1/ms.setFromMatrixColumn(t,1).length(),a=1/ms.setFromMatrixColumn(t,2).length();return e[0]=i[0]*n,e[1]=i[1]*n,e[2]=i[2]*n,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,n=t.y,r=t.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(n),c=Math.sin(n),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let d=a*h,f=a*u,m=o*h,_=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+m*c,e[5]=d-_*c,e[9]=-o*l,e[2]=_-d*c,e[6]=m+f*c,e[10]=a*l}else if(t.order==="YXZ"){let d=l*h,f=l*u,m=c*h,_=c*u;e[0]=d+_*o,e[4]=m*o-f,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=f*o-m,e[6]=_+d*o,e[10]=a*l}else if(t.order==="ZXY"){let d=l*h,f=l*u,m=c*h,_=c*u;e[0]=d-_*o,e[4]=-a*u,e[8]=m+f*o,e[1]=f+m*o,e[5]=a*h,e[9]=_-d*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let d=a*h,f=a*u,m=o*h,_=o*u;e[0]=l*h,e[4]=m*c-f,e[8]=d*c+_,e[1]=l*u,e[5]=_*c+d,e[9]=f*c-m,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let d=a*l,f=a*c,m=o*l,_=o*c;e[0]=l*h,e[4]=_-d*u,e[8]=m*u+f,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=f*u+m,e[10]=d-_*u}else if(t.order==="XZY"){let d=a*l,f=a*c,m=o*l,_=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+_,e[5]=a*h,e[9]=f*u-m,e[2]=m*u-f,e[6]=o*h,e[10]=_*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(kf,t,zf)}lookAt(t,e,i){let n=this.elements;return si.subVectors(t,e),si.lengthSq()===0&&(si.z=1),si.normalize(),bn.crossVectors(i,si),bn.lengthSq()===0&&(Math.abs(i.z)===1?si.x+=1e-4:si.z+=1e-4,si.normalize(),bn.crossVectors(i,si)),bn.normalize(),Ra.crossVectors(si,bn),n[0]=bn.x,n[4]=Ra.x,n[8]=si.x,n[1]=bn.y,n[5]=Ra.y,n[9]=si.y,n[2]=bn.z,n[6]=Ra.z,n[10]=si.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],u=i[5],d=i[9],f=i[13],m=i[2],_=i[6],p=i[10],g=i[14],y=i[3],M=i[7],v=i[11],w=i[15],S=n[0],x=n[4],b=n[8],R=n[12],E=n[1],P=n[5],U=n[9],z=n[13],L=n[2],H=n[6],X=n[10],V=n[14],tt=n[3],W=n[7],j=n[11],Q=n[15];return r[0]=a*S+o*E+l*L+c*tt,r[4]=a*x+o*P+l*H+c*W,r[8]=a*b+o*U+l*X+c*j,r[12]=a*R+o*z+l*V+c*Q,r[1]=h*S+u*E+d*L+f*tt,r[5]=h*x+u*P+d*H+f*W,r[9]=h*b+u*U+d*X+f*j,r[13]=h*R+u*z+d*V+f*Q,r[2]=m*S+_*E+p*L+g*tt,r[6]=m*x+_*P+p*H+g*W,r[10]=m*b+_*U+p*X+g*j,r[14]=m*R+_*z+p*V+g*Q,r[3]=y*S+M*E+v*L+w*tt,r[7]=y*x+M*P+v*H+w*W,r[11]=y*b+M*U+v*X+w*j,r[15]=y*R+M*z+v*V+w*Q,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],n=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],m=t[3],_=t[7],p=t[11],g=t[15],y=l*f-c*d,M=o*f-c*u,v=o*d-l*u,w=a*f-c*h,S=a*d-l*h,x=a*u-o*h;return e*(_*y-p*M+g*v)-i*(m*y-p*w+g*S)+n*(m*M-_*w+g*x)-r*(m*v-_*S+p*x)}determinantAffine(){let t=this.elements,e=t[0],i=t[4],n=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(a*h-o*c)-i*(r*h-o*l)+n*(r*c-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let n=this.elements;return t.isVector3?(n[12]=t.x,n[13]=t.y,n[14]=t.z):(n[12]=t,n[13]=e,n[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],m=t[12],_=t[13],p=t[14],g=t[15],y=e*o-i*a,M=e*l-n*a,v=e*c-r*a,w=i*l-n*o,S=i*c-r*o,x=n*c-r*l,b=h*_-u*m,R=h*p-d*m,E=h*g-f*m,P=u*p-d*_,U=u*g-f*_,z=d*g-f*p,L=y*z-M*U+v*P+w*E-S*R+x*b;if(L===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let H=1/L;return t[0]=(o*z-l*U+c*P)*H,t[1]=(n*U-i*z-r*P)*H,t[2]=(_*x-p*S+g*w)*H,t[3]=(d*S-u*x-f*w)*H,t[4]=(l*E-a*z-c*R)*H,t[5]=(e*z-n*E+r*R)*H,t[6]=(p*v-m*x-g*M)*H,t[7]=(h*x-d*v+f*M)*H,t[8]=(a*U-o*E+c*b)*H,t[9]=(i*E-e*U-r*b)*H,t[10]=(m*S-_*v+g*y)*H,t[11]=(u*v-h*S-f*y)*H,t[12]=(o*R-a*P-l*b)*H,t[13]=(e*P-i*R+n*b)*H,t[14]=(_*M-m*w-p*y)*H,t[15]=(h*w-u*M+d*y)*H,this}scale(t){let e=this.elements,i=t.x,n=t.y,r=t.z;return e[0]*=i,e[4]*=n,e[8]*=r,e[1]*=i,e[5]*=n,e[9]*=r,e[2]*=i,e[6]*=n,e[10]*=r,e[3]*=i,e[7]*=n,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],n=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,n))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),n=Math.sin(e),r=1-i,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+i,c*o-n*l,c*l+n*o,0,c*o+n*l,h*o+i,h*l-n*a,0,c*l-n*o,h*l+n*a,r*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,n,r,a){return this.set(1,i,r,0,t,1,a,0,e,n,1,0,0,0,0,1),this}compose(t,e,i){let n=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,d=r*c,f=r*h,m=r*u,_=a*h,p=a*u,g=o*u,y=l*c,M=l*h,v=l*u,w=i.x,S=i.y,x=i.z;return n[0]=(1-(_+g))*w,n[1]=(f+v)*w,n[2]=(m-M)*w,n[3]=0,n[4]=(f-v)*S,n[5]=(1-(d+g))*S,n[6]=(p+y)*S,n[7]=0,n[8]=(m+M)*x,n[9]=(p-y)*x,n[10]=(1-(d+_))*x,n[11]=0,n[12]=t.x,n[13]=t.y,n[14]=t.z,n[15]=1,this}decompose(t,e,i){let n=this.elements;t.x=n[12],t.y=n[13],t.z=n[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),e.identity(),this;let a=ms.set(n[0],n[1],n[2]).length(),o=ms.set(n[4],n[5],n[6]).length(),l=ms.set(n[8],n[9],n[10]).length();r<0&&(a=-a),Ci.copy(this);let c=1/a,h=1/o,u=1/l;return Ci.elements[0]*=c,Ci.elements[1]*=c,Ci.elements[2]*=c,Ci.elements[4]*=h,Ci.elements[5]*=h,Ci.elements[6]*=h,Ci.elements[8]*=u,Ci.elements[9]*=u,Ci.elements[10]*=u,e.setFromRotationMatrix(Ci),i.x=a,i.y=o,i.z=l,this}makePerspective(t,e,i,n,r,a,o=_i,l=!1){let c=this.elements,h=2*r/(e-t),u=2*r/(i-n),d=(e+t)/(e-t),f=(i+n)/(i-n),m,_;if(l)m=r/(a-r),_=a*r/(a-r);else if(o===_i)m=-(a+r)/(a-r),_=-2*a*r/(a-r);else if(o===Is)m=-a/(a-r),_=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=_,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,n,r,a,o=_i,l=!1){let c=this.elements,h=2/(e-t),u=2/(i-n),d=-(e+t)/(e-t),f=-(i+n)/(i-n),m,_;if(l)m=1/(a-r),_=a/(a-r);else if(o===_i)m=-2/(a-r),_=-(a+r)/(a-r);else if(o===Is)m=-1/(a-r),_=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=m,c[14]=_,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<16;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}},ms=new I,Ci=new Zt,kf=new I(0,0,0),zf=new I(1,1,1),bn=new I,Ra=new I,si=new I,au=new Zt,ou=new Ze,yi=class s{constructor(t=0,e=0,i=0,n=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=n}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,n=this._order){return this._x=t,this._y=e,this._z=i,this._order=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let n=t.elements,r=n[0],a=n[4],o=n[8],l=n[1],c=n[5],h=n[9],u=n[2],d=n[6],f=n[10];switch(e){case"XYZ":this._y=Math.asin(Wt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Wt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Wt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Wt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Wt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Wt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Ct("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return au.makeRotationFromQuaternion(t),this.setFromRotationMatrix(au,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return ou.setFromEuler(this),this.setFromQuaternion(ou,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};yi.DEFAULT_ORDER="XYZ";var Tr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Hf=0,lu=new I,gs=new Ze,Ki=new Zt,Ca=new I,hr=new I,Vf=new I,Gf=new Ze,cu=new I(1,0,0),hu=new I(0,1,0),uu=new I(0,0,1),du={type:"added"},Wf={type:"removed"},xs={type:"childadded",child:null},oc={type:"childremoved",child:null},Me=class s extends Hi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Hf++}),this.uuid=Xs(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new I,e=new yi,i=new Ze,n=new I(1,1,1);function r(){i.setFromEuler(e,!1)}function a(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:n},modelViewMatrix:{value:new Zt},normalMatrix:{value:new Lt}}),this.matrix=new Zt,this.matrixWorld=new Zt,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Tr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return gs.setFromAxisAngle(t,e),this.quaternion.multiply(gs),this}rotateOnWorldAxis(t,e){return gs.setFromAxisAngle(t,e),this.quaternion.premultiply(gs),this}rotateX(t){return this.rotateOnAxis(cu,t)}rotateY(t){return this.rotateOnAxis(hu,t)}rotateZ(t){return this.rotateOnAxis(uu,t)}translateOnAxis(t,e){return lu.copy(t).applyQuaternion(this.quaternion),this.position.add(lu.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(cu,t)}translateY(t){return this.translateOnAxis(hu,t)}translateZ(t){return this.translateOnAxis(uu,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Ki.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Ca.copy(t):Ca.set(t,e,i);let n=this.parent;this.updateWorldMatrix(!0,!1),hr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ki.lookAt(hr,Ca,this.up):Ki.lookAt(Ca,hr,this.up),this.quaternion.setFromRotationMatrix(Ki),n&&(Ki.extractRotation(n.matrixWorld),gs.setFromRotationMatrix(Ki),this.quaternion.premultiply(gs.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(It("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(du),xs.child=t,this.dispatchEvent(xs),xs.child=null):It("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Wf),oc.child=t,this.dispatchEvent(oc),oc.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Ki.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Ki.multiply(t.parent.matrixWorld)),t.applyMatrix4(Ki),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(du),xs.child=t,this.dispatchEvent(xs),xs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,n=this.children.length;i<n;i++){let a=this.children[i].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let n=this.children;for(let r=0,a=n.length;r<a;r++)n[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(hr,t,Vf),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(hr,Gf,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,i=t.y,n=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*i-r[8]*n,r[13]+=i-r[1]*e-r[5]*i-r[9]*n,r[14]+=n-r[2]*e-r[6]*i-r[10]*n}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let n={};n.uuid=this.uuid,n.type=this.type,n.name=this.name,n.castShadow=this.castShadow,n.receiveShadow=this.receiveShadow,n.visible=this.visible,n.frustumCulled=this.frustumCulled,n.renderOrder=this.renderOrder,n.static=this.static,n.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(n.userData=this.userData),n.layers=this.layers.mask,n.matrix=this.matrix.toArray(),n.up=this.up.toArray(),this.pivot!==null&&(n.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(n.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(n.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(n.type="InstancedMesh",n.count=this.count,n.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(n.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(n.type="BatchedMesh",n.perObjectFrustumCulled=this.perObjectFrustumCulled,n.sortObjects=this.sortObjects,n.drawRanges=this._drawRanges,n.reservedRanges=this._reservedRanges,n.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),n.instanceInfo=this._instanceInfo.map(o=>({...o})),n.availableInstanceIds=this._availableInstanceIds.slice(),n.availableGeometryIds=this._availableGeometryIds.slice(),n.nextIndexStart=this._nextIndexStart,n.nextVertexStart=this._nextVertexStart,n.geometryCount=this._geometryCount,n.maxInstanceCount=this._maxInstanceCount,n.maxVertexCount=this._maxVertexCount,n.maxIndexCount=this._maxIndexCount,n.geometryInitialized=this._geometryInitialized,n.matricesTexture=this._matricesTexture.toJSON(t),n.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(n.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(n.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(n.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?n.background=this.background.toJSON():this.background.isTexture&&(n.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(n.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){n.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(n.bindMode=this.bindMode,n.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),n.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));n.material=o}else n.material=r(t.materials,this.material);if(this.children.length>0){n.children=[];for(let o=0;o<this.children.length;o++)n.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){n.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];n.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),f=a(t.animations),m=a(t.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),d.length>0&&(i.skeletons=d),f.length>0&&(i.animations=f),m.length>0&&(i.nodes=m)}return i.object=n,i;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let n=t.children[i];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};Me.DEFAULT_UP=new I(0,1,0);Me.DEFAULT_MATRIX_AUTO_UPDATE=!0;Me.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var oi=class extends Me{constructor(){super(),this.isGroup=!0,this.type="Group"}},Xf={type:"move"},Ns=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new oi,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new oi,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new I,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new I),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new oi,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new I,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new I,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let n=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let _ of t.hand.values()){let p=e.getJointPose(_,i),g=this._getHandJoint(c,_);p!==null&&(g.matrix.fromArray(p.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=p.radius),g.visible=p!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,m=.005;c.inputState.pinching&&d>f+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(n=e.getPose(t.targetRaySpace,i),n===null&&r!==null&&(n=r),n!==null&&(o.matrix.fromArray(n.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,n.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(n.linearVelocity)):o.hasLinearVelocity=!1,n.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(n.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Xf)))}return o!==null&&(o.visible=n!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new oi;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},_d={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Sn={h:0,s:0,l:0},Pa={h:0,s:0,l:0};function lc(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}var nt=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let n=t;n&&n.isColor?this.copy(n):typeof n=="number"?this.setHex(n):typeof n=="string"&&this.setStyle(n)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=ai){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Vt.colorSpaceToWorking(this,e),this}setRGB(t,e,i,n=Vt.workingColorSpace){return this.r=t,this.g=e,this.b=i,Vt.colorSpaceToWorking(this,n),this}setHSL(t,e,i,n=Vt.workingColorSpace){if(t=Df(t,1),e=Wt(e,0,1),i=Wt(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,a=2*i-r;this.r=lc(a,r,t+1/3),this.g=lc(a,r,t),this.b=lc(a,r,t-1/3)}return Vt.colorSpaceToWorking(this,n),this}setStyle(t,e=ai){function i(r){r!==void 0&&parseFloat(r)<1&&Ct("Color: Alpha component of "+t+" will be ignored.")}let n;if(n=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=n[1],o=n[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Ct("Color: Unknown color model "+t)}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=n[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Ct("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=ai){let i=_d[t.toLowerCase()];return i!==void 0?this.setHex(i,e):Ct("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=nn(t.r),this.g=nn(t.g),this.b=nn(t.b),this}copyLinearToSRGB(t){return this.r=Rs(t.r),this.g=Rs(t.g),this.b=Rs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=ai){return Vt.workingToColorSpace(Ve.copy(this),t),Math.round(Wt(Ve.r*255,0,255))*65536+Math.round(Wt(Ve.g*255,0,255))*256+Math.round(Wt(Ve.b*255,0,255))}getHexString(t=ai){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Vt.workingColorSpace){Vt.workingToColorSpace(Ve.copy(this),e);let i=Ve.r,n=Ve.g,r=Ve.b,a=Math.max(i,n,r),o=Math.min(i,n,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case i:l=(n-r)/u+(n<r?6:0);break;case n:l=(r-i)/u+2;break;case r:l=(i-n)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=Vt.workingColorSpace){return Vt.workingToColorSpace(Ve.copy(this),e),t.r=Ve.r,t.g=Ve.g,t.b=Ve.b,t}getStyle(t=ai){Vt.workingToColorSpace(Ve.copy(this),t);let e=Ve.r,i=Ve.g,n=Ve.b;return t!==ai?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${n.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(n*255)})`}offsetHSL(t,e,i){return this.getHSL(Sn),this.setHSL(Sn.h+t,Sn.s+e,Sn.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Sn),t.getHSL(Pa);let i=ic(Sn.h,Pa.h,e),n=ic(Sn.s,Pa.s,e),r=ic(Sn.l,Pa.l,e);return this.setHSL(i,n,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,n=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*n,this.g=r[1]*e+r[4]*i+r[7]*n,this.b=r[2]*e+r[5]*i+r[8]*n,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ve=new nt;nt.NAMES=_d;var Er=class s{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new nt(t),this.density=e}clone(){return new s(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var Ar=class extends Me{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new yi,this.environmentIntensity=1,this.environmentRotation=new yi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},Pi=new I,ji=new I,cc=new I,Qi=new I,vs=new I,_s=new I,fu=new I,hc=new I,uc=new I,dc=new I,fc=new he,pc=new he,mc=new he,An=class s{constructor(t=new I,e=new I,i=new I){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,n){n.subVectors(i,e),Pi.subVectors(t,e),n.cross(Pi);let r=n.lengthSq();return r>0?n.multiplyScalar(1/Math.sqrt(r)):n.set(0,0,0)}static getBarycoord(t,e,i,n,r){Pi.subVectors(n,e),ji.subVectors(i,e),cc.subVectors(t,e);let a=Pi.dot(Pi),o=Pi.dot(ji),l=Pi.dot(cc),c=ji.dot(ji),h=ji.dot(cc),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(c*l-o*h)*d,m=(a*h-o*l)*d;return r.set(1-f-m,m,f)}static containsPoint(t,e,i,n){return this.getBarycoord(t,e,i,n,Qi)===null?!1:Qi.x>=0&&Qi.y>=0&&Qi.x+Qi.y<=1}static getInterpolation(t,e,i,n,r,a,o,l){return this.getBarycoord(t,e,i,n,Qi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Qi.x),l.addScaledVector(a,Qi.y),l.addScaledVector(o,Qi.z),l)}static getInterpolatedAttribute(t,e,i,n,r,a){return fc.setScalar(0),pc.setScalar(0),mc.setScalar(0),fc.fromBufferAttribute(t,e),pc.fromBufferAttribute(t,i),mc.fromBufferAttribute(t,n),a.setScalar(0),a.addScaledVector(fc,r.x),a.addScaledVector(pc,r.y),a.addScaledVector(mc,r.z),a}static isFrontFacing(t,e,i,n){return Pi.subVectors(i,e),ji.subVectors(t,e),Pi.cross(ji).dot(n)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,n){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[n]),this}setFromAttributeAndIndices(t,e,i,n){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Pi.subVectors(this.c,this.b),ji.subVectors(this.a,this.b),Pi.cross(ji).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return s.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return s.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,n,r){return s.getInterpolation(t,this.a,this.b,this.c,e,i,n,r)}containsPoint(t){return s.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return s.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,n=this.b,r=this.c,a,o;vs.subVectors(n,i),_s.subVectors(r,i),hc.subVectors(t,i);let l=vs.dot(hc),c=_s.dot(hc);if(l<=0&&c<=0)return e.copy(i);uc.subVectors(t,n);let h=vs.dot(uc),u=_s.dot(uc);if(h>=0&&u<=h)return e.copy(n);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),e.copy(i).addScaledVector(vs,a);dc.subVectors(t,r);let f=vs.dot(dc),m=_s.dot(dc);if(m>=0&&f<=m)return e.copy(r);let _=f*c-l*m;if(_<=0&&c>=0&&m<=0)return o=c/(c-m),e.copy(i).addScaledVector(_s,o);let p=h*m-f*u;if(p<=0&&u-h>=0&&f-m>=0)return fu.subVectors(r,n),o=(u-h)/(u-h+(f-m)),e.copy(n).addScaledVector(fu,o);let g=1/(p+_+d);return a=_*g,o=d*g,e.copy(i).addScaledVector(vs,a).addScaledVector(_s,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Vi=class{constructor(t=new I(1/0,1/0,1/0),e=new I(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Ii.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Ii.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=Ii.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Ii):Ii.fromBufferAttribute(r,a),Ii.applyMatrix4(t.matrixWorld),this.expandByPoint(Ii);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ia.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Ia.copy(i.boundingBox)),Ia.applyMatrix4(t.matrixWorld),this.union(Ia)}let n=t.children;for(let r=0,a=n.length;r<a;r++)this.expandByObject(n[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Ii),Ii.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(ur),La.subVectors(this.max,ur),ys.subVectors(t.a,ur),Ms.subVectors(t.b,ur),bs.subVectors(t.c,ur),wn.subVectors(Ms,ys),Tn.subVectors(bs,Ms),Yn.subVectors(ys,bs);let e=[0,-wn.z,wn.y,0,-Tn.z,Tn.y,0,-Yn.z,Yn.y,wn.z,0,-wn.x,Tn.z,0,-Tn.x,Yn.z,0,-Yn.x,-wn.y,wn.x,0,-Tn.y,Tn.x,0,-Yn.y,Yn.x,0];return!gc(e,ys,Ms,bs,La)||(e=[1,0,0,0,1,0,0,0,1],!gc(e,ys,Ms,bs,La))?!1:(Da.crossVectors(wn,Tn),e=[Da.x,Da.y,Da.z],gc(e,ys,Ms,bs,La))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Ii).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Ii).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(tn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),tn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),tn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),tn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),tn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),tn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),tn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),tn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(tn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},tn=[new I,new I,new I,new I,new I,new I,new I,new I],Ii=new I,Ia=new Vi,ys=new I,Ms=new I,bs=new I,wn=new I,Tn=new I,Yn=new I,ur=new I,La=new I,Da=new I,$n=new I;function gc(s,t,e,i,n){for(let r=0,a=s.length-3;r<=a;r+=3){$n.fromArray(s,r);let o=n.x*Math.abs($n.x)+n.y*Math.abs($n.y)+n.z*Math.abs($n.z),l=t.dot($n),c=e.dot($n),h=i.dot($n);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var ye=new I,Na=new ht,qf=0,ee=class extends Hi{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:qf++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=fd,this.updateRanges=[],this.gpuType=Ti,this.version=0,this._normalizationScale=t!==void 0?nh(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let n=0,r=this.itemSize;n<r;n++)this.array[t+n]=e.array[i+n];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)Na.fromBufferAttribute(this,e),Na.applyMatrix3(t),this.setXY(e,Na.x,Na.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)ye.fromBufferAttribute(this,e),ye.applyMatrix3(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)ye.fromBufferAttribute(this,e),ye.applyMatrix4(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)ye.fromBufferAttribute(this,e),ye.applyNormalMatrix(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)ye.fromBufferAttribute(this,e),ye.transformDirection(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this}setXYZW(t,e,i,n,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Nf(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Uf(t,this.array)}};var Rr=class extends ee{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var Cr=class extends ee{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var Ht=class extends ee{constructor(t,e,i){super(new Float32Array(t),e,i)}},Yf=new Vi,dr=new I,xc=new I,rn=class{constructor(t=new I,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):Yf.setFromPoints(t).getCenter(i);let n=0;for(let r=0,a=t.length;r<a;r++)n=Math.max(n,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(n),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;dr.subVectors(t,this.center);let e=dr.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),n=(i-this.radius)*.5;this.center.addScaledVector(dr,n/i),this.radius+=n}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(xc.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(dr.copy(t.center).add(xc)),this.expandByPoint(dr.copy(t.center).sub(xc))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},$f=0,vi=new Zt,vc=new Me,Ss=new I,ri=new Vi,fr=new Vi,Ie=new I,ae=class s extends Hi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:$f++}),this.uuid=Xs(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(If(t)?Cr:Rr)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Lt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let n=this.attributes.tangent;return n!==void 0&&(n.transformDirection(t),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return vi.makeRotationFromQuaternion(t),this.applyMatrix4(vi),this}rotateX(t){return vi.makeRotationX(t),this.applyMatrix4(vi),this}rotateY(t){return vi.makeRotationY(t),this.applyMatrix4(vi),this}rotateZ(t){return vi.makeRotationZ(t),this.applyMatrix4(vi),this}translate(t,e,i){return vi.makeTranslation(t,e,i),this.applyMatrix4(vi),this}scale(t,e,i){return vi.makeScale(t,e,i),this.applyMatrix4(vi),this}lookAt(t){return vc.lookAt(t),vc.updateMatrix(),this.applyMatrix4(vc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ss).negate(),this.translate(Ss.x,Ss.y,Ss.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let n=0,r=t.length;n<r;n++){let a=t[n];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Ht(i,3))}else{let i=Math.min(t.length,e.count);for(let n=0;n<i;n++){let r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&Ct("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Vi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){It("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new I(-1/0,-1/0,-1/0),new I(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,n=e.length;i<n;i++){let r=e[i];ri.setFromBufferAttribute(r),this.morphTargetsRelative?(Ie.addVectors(this.boundingBox.min,ri.min),this.boundingBox.expandByPoint(Ie),Ie.addVectors(this.boundingBox.max,ri.max),this.boundingBox.expandByPoint(Ie)):(this.boundingBox.expandByPoint(ri.min),this.boundingBox.expandByPoint(ri.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&It('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new rn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){It("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new I,1/0);return}if(t){let i=this.boundingSphere.center;if(ri.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];fr.setFromBufferAttribute(o),this.morphTargetsRelative?(Ie.addVectors(ri.min,fr.min),ri.expandByPoint(Ie),Ie.addVectors(ri.max,fr.max),ri.expandByPoint(Ie)):(ri.expandByPoint(fr.min),ri.expandByPoint(fr.max))}ri.getCenter(i);let n=0;for(let r=0,a=t.count;r<a;r++)Ie.fromBufferAttribute(t,r),n=Math.max(n,i.distanceToSquared(Ie));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Ie.fromBufferAttribute(o,c),l&&(Ss.fromBufferAttribute(t,c),Ie.add(Ss)),n=Math.max(n,i.distanceToSquared(Ie))}this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&It('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){It("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,n=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new ee(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(i.count);for(let R=0;R<i.count;R++)o[R]=new I,l[R]=new I;let h=new I,u=new I,d=new I,f=new ht,m=new ht,_=new ht,p=new I,g=new I;function y(R,E,P){c[R]=c[E]=c[P]=1,h.fromBufferAttribute(i,R),u.fromBufferAttribute(i,E),d.fromBufferAttribute(i,P),f.fromBufferAttribute(r,R),m.fromBufferAttribute(r,E),_.fromBufferAttribute(r,P),u.sub(h),d.sub(h),m.sub(f),_.sub(f);let U=1/(m.x*_.y-_.x*m.y);isFinite(U)&&(p.copy(u).multiplyScalar(_.y).addScaledVector(d,-m.y).multiplyScalar(U),g.copy(d).multiplyScalar(m.x).addScaledVector(u,-_.x).multiplyScalar(U),o[R].add(p),o[E].add(p),o[P].add(p),l[R].add(g),l[E].add(g),l[P].add(g))}let M=this.groups;M.length===0&&(M=[{start:0,count:t.count}]);for(let R=0,E=M.length;R<E;++R){let P=M[R],U=P.start,z=P.count;for(let L=U,H=U+z;L<H;L+=3)y(t.getX(L+0),t.getX(L+1),t.getX(L+2))}let v=new I,w=new I,S=new I,x=new I;function b(R){S.fromBufferAttribute(n,R),x.copy(S);let E=o[R];v.copy(E),v.sub(S.multiplyScalar(S.dot(E))).normalize(),w.crossVectors(x,E);let U=w.dot(l[R])<0?-1:1;a.setXYZW(R,v.x,v.y,v.z,U)}for(let R=0,E=i.count;R<E;++R)c[R]&&b(R);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new ee(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let d=0,f=i.count;d<f;d++)i.setXYZ(d,0,0,0);let n=new I,r=new I,a=new I,o=new I,l=new I,c=new I,h=new I,u=new I;if(t)for(let d=0,f=t.count;d<f;d+=3){let m=t.getX(d+0),_=t.getX(d+1),p=t.getX(d+2);n.fromBufferAttribute(e,m),r.fromBufferAttribute(e,_),a.fromBufferAttribute(e,p),h.subVectors(a,r),u.subVectors(n,r),h.cross(u),o.fromBufferAttribute(i,m),l.fromBufferAttribute(i,_),c.fromBufferAttribute(i,p),o.add(h),l.add(h),c.add(h),i.setXYZ(m,o.x,o.y,o.z),i.setXYZ(_,l.x,l.y,l.z),i.setXYZ(p,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)n.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,r),u.subVectors(n,r),h.cross(u),i.setXYZ(d+0,h.x,h.y,h.z),i.setXYZ(d+1,h.x,h.y,h.z),i.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Ie.fromBufferAttribute(t,e),Ie.normalize(),t.setXYZ(e,Ie.x,Ie.y,Ie.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),f=0,m=0;for(let _=0,p=l.length;_<p;_++){o.isInterleavedBufferAttribute?f=l[_]*o.data.stride+o.offset:f=l[_]*h;for(let g=0;g<h;g++)d[m++]=c[f++]}return new ee(d,h,u)}if(this.index===null)return Ct("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new s,i=this.index.array,n=this.attributes;for(let o in n){let l=n[o],c=t(l,i);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=t(d,i);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let l in i){let c=i[l];t.data.attributes[l]=c.toJSON(t.data)}let n={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(n[l]=h,r=!0)}r&&(t.data.morphAttributes=n,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let n=t.attributes;for(let c in n){let h=n[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var _c=new I,Zf=new I,Jf=new Lt,Li=class{constructor(t=new I(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,n){return this.normal.set(t,e,i),this.constant=n,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let n=_c.subVectors(i,e).cross(Zf.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(n,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){let n=t.delta(_c),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(n,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||Jf.getNormalMatrix(t),n=this.coplanarPoint(_c).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-n.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},Kf=0,an=class extends Hi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Kf++}),this.uuid=Xs(),this.name="",this.type="Material",this.blending=On,this.side=Fn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Vc,this.blendDst=Gc,this.blendEquation=is,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new nt(0,0,0),this.blendAlpha=0,this.depthFunc=Ps,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=od,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=to,this.stencilZFail=to,this.stencilZPass=to,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){Ct(`Material: parameter '${e}' has value of undefined.`);continue}let n=this[e];if(n===void 0){Ct(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}n&&n.isColor?n.set(i):n&&n.isVector2&&i&&i.isVector2||n&&n.isEuler&&i&&i.isEuler||n&&n.isVector3&&i&&i.isVector3?n.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function n(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=n(t.textures),a=n(t.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new nt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new Li().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new ht().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new ht().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let n=e.length;i=new Array(n);for(let r=0;r!==n;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var en=new I,yc=new I,Ua=new I,Fa=new I,Pr=class{constructor(t=new I,e=new I(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,en)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=en.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(en.copy(this.origin).addScaledVector(this.direction,e),en.distanceToSquared(t))}distanceSqToSegment(t,e,i,n){yc.copy(t).add(e).multiplyScalar(.5),Ua.copy(e).sub(t).normalize(),Fa.copy(this.origin).sub(yc);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Ua),o=Fa.dot(this.direction),l=-Fa.dot(Ua),c=Fa.lengthSq(),h=Math.abs(1-a*a),u,d,f,m;if(h>0)if(u=a*l-o,d=a*o-l,m=r*h,u>=0)if(d>=-m)if(d<=m){let _=1/h;u*=_,d*=_,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-m?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=m?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),n&&n.copy(yc).addScaledVector(Ua,d),f}intersectSphere(t,e){if(t.radius<0)return null;en.subVectors(t.center,this.origin);let i=en.dot(this.direction),n=en.dot(en)-i*i,r=t.radius*t.radius;if(n>r)return null;let a=Math.sqrt(r-n),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,n,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(i=(t.min.x-d.x)*c,n=(t.max.x-d.x)*c):(i=(t.max.x-d.x)*c,n=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),i>a||r>n||((r>i||isNaN(i))&&(i=r),(a<n||isNaN(n))&&(n=a),u>=0?(o=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),i>l||o>n)||((o>i||i!==i)&&(i=o),(l<n||n!==n)&&(n=l),n<0)?null:this.at(i>=0?i:n,e)}intersectsBox(t){return this.intersectBox(t,en)!==null}intersectTriangle(t,e,i,n,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=t.x-a.x,d=t.y-a.y,f=t.z-a.z,m=e.x-a.x,_=e.y-a.y,p=e.z-a.z,g=i.x-a.x,y=i.y-a.y,M=i.z-a.z,v=Math.abs(l),w=Math.abs(c),S=Math.abs(h),x,b,R,E,P,U,z,L,H,X,V,tt;if(v>=w&&v>=S?(R=l,U=u,H=m,tt=g,l>=0?(x=c,b=h,E=d,P=f,z=_,L=p,X=y,V=M):(x=h,b=c,E=f,P=d,z=p,L=_,X=M,V=y)):w>=S?(R=c,U=d,H=_,tt=y,c>=0?(x=h,b=l,E=f,P=u,z=p,L=m,X=M,V=g):(x=l,b=h,E=u,P=f,z=m,L=p,X=g,V=M)):(R=h,U=f,H=p,tt=M,h>=0?(x=l,b=c,E=u,P=d,z=m,L=_,X=g,V=y):(x=c,b=l,E=d,P=u,z=_,L=m,X=y,V=g)),R===0)return null;let W=x/R,j=b/R,Q=1/R,St=E-W*U,Nt=P-j*U,Z=z-W*H,gt=L-j*H,yt=X-W*tt,At=V-j*tt,xt=yt*gt-At*Z,Ft=St*At-Nt*yt,ve=Z*Nt-gt*St;if(n){if(xt<0||Ft<0||ve<0)return null}else if((xt<0||Ft<0||ve<0)&&(xt>0||Ft>0||ve>0))return null;let Pt=xt+Ft+ve;if(Pt===0)return null;let Qt=Q*(xt*U+Ft*H+ve*tt);return(Pt>0?Qt<0:Qt>0)?null:this.at(Qt/Pt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Mi=class extends an{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new nt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new yi,this.combine=Wc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},pu=new Zt,Zn=new Pr,Oa=new rn,mu=new I,Ba=new I,ka=new I,za=new I,Mc=new I,Ha=new I,gu=new I,Va=new I,$t=class extends Me{constructor(t=new ae,e=new Mi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=n.length;r<a;r++){let o=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let i=this.geometry,n=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;e.fromBufferAttribute(n,t);let o=this.morphTargetInfluences;if(r&&o){Ha.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],u=r[l];h!==0&&(Mc.fromBufferAttribute(u,t),a?Ha.addScaledVector(Mc,h):Ha.addScaledVector(Mc.sub(e),h))}e.add(Ha)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,n=this.material,r=this.matrixWorld;n!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Oa.copy(i.boundingSphere),Oa.applyMatrix4(r),Zn.copy(t.ray).recast(t.near),!(Oa.containsPoint(Zn.origin)===!1&&(Zn.intersectSphere(Oa,mu)===null||Zn.origin.distanceToSquared(mu)>(t.far-t.near)**2))&&(pu.copy(r).invert(),Zn.copy(t.ray).applyMatrix4(pu),!(i.boundingBox!==null&&Zn.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,Zn)))}_computeIntersections(t,e,i){let n,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,_=d.length;m<_;m++){let p=d[m],g=a[p.materialIndex],y=Math.max(p.start,f.start),M=Math.min(o.count,Math.min(p.start+p.count,f.start+f.count));for(let v=y,w=M;v<w;v+=3){let S=o.getX(v),x=o.getX(v+1),b=o.getX(v+2);n=Ga(this,g,t,i,c,h,u,S,x,b),n&&(n.faceIndex=Math.floor(v/3),n.face.materialIndex=p.materialIndex,e.push(n))}}else{let m=Math.max(0,f.start),_=Math.min(o.count,f.start+f.count);for(let p=m,g=_;p<g;p+=3){let y=o.getX(p),M=o.getX(p+1),v=o.getX(p+2);n=Ga(this,a,t,i,c,h,u,y,M,v),n&&(n.faceIndex=Math.floor(p/3),e.push(n))}}else if(l!==void 0)if(Array.isArray(a))for(let m=0,_=d.length;m<_;m++){let p=d[m],g=a[p.materialIndex],y=Math.max(p.start,f.start),M=Math.min(l.count,Math.min(p.start+p.count,f.start+f.count));for(let v=y,w=M;v<w;v+=3){let S=v,x=v+1,b=v+2;n=Ga(this,g,t,i,c,h,u,S,x,b),n&&(n.faceIndex=Math.floor(v/3),n.face.materialIndex=p.materialIndex,e.push(n))}}else{let m=Math.max(0,f.start),_=Math.min(l.count,f.start+f.count);for(let p=m,g=_;p<g;p+=3){let y=p,M=p+1,v=p+2;n=Ga(this,a,t,i,c,h,u,y,M,v),n&&(n.faceIndex=Math.floor(p/3),e.push(n))}}}};function jf(s,t,e,i,n,r,a,o){let l;if(t.side===Fe?l=i.intersectTriangle(a,r,n,!0,o):l=i.intersectTriangle(n,r,a,t.side===Fn,o),l===null)return null;Va.copy(o),Va.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(Va);return c<e.near||c>e.far?null:{distance:c,point:Va.clone(),object:s}}function Ga(s,t,e,i,n,r,a,o,l,c){s.getVertexPosition(o,Ba),s.getVertexPosition(l,ka),s.getVertexPosition(c,za);let h=jf(s,t,e,i,Ba,ka,za,gu);if(h){let u=new I;An.getBarycoord(gu,Ba,ka,za,u),n&&(h.uv=An.getInterpolatedAttribute(n,o,l,c,u,new ht)),r&&(h.uv1=An.getInterpolatedAttribute(r,o,l,c,u,new ht)),a&&(h.normal=An.getInterpolatedAttribute(a,o,l,c,u,new I),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new I,materialIndex:0};An.getNormal(Ba,ka,za,d.normal),h.face=d,h.barycoord=u}return h}var Ir=class extends Je{constructor(t=null,e=1,i=1,n,r,a,o,l,c=Le,h=Le,u,d){super(null,a,o,l,c,h,n,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var on=class extends ee{constructor(t,e,i,n=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=n}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},ws=new Zt,xu=new Zt,Wa=[],vu=new Vi,Qf=new Zt,pr=new $t,mr=new rn,Di=class extends $t{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new on(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let n=0;n<i;n++)this.setMatrixAt(n,Qf)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Vi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,ws),vu.copy(t.boundingBox).applyMatrix4(ws),this.boundingBox.union(vu)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new rn),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,ws),mr.copy(t.boundingSphere).applyMatrix4(ws),this.boundingSphere.union(mr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let i=e.morphTargetInfluences,n=this.morphTexture.source.data.data,r=i.length+1,a=t*r+1;for(let o=0;o<i.length;o++)i[o]=n[a+o]}raycast(t,e){let i=this.matrixWorld,n=this.count;if(pr.geometry=this.geometry,pr.material=this.material,pr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),mr.copy(this.boundingSphere),mr.applyMatrix4(i),t.ray.intersectsSphere(mr)!==!1))for(let r=0;r<n;r++){this.getMatrixAt(r,ws),xu.multiplyMatrices(i,ws),pr.matrixWorld=xu,pr.raycast(t,Wa);for(let a=0,o=Wa.length;a<o;a++){let l=Wa[a];l.instanceId=r,l.object=this,e.push(l)}Wa.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new on(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let i=e.morphTargetInfluences,n=i.length+1;this.morphTexture===null&&(this.morphTexture=new Ir(new Float32Array(n*this.count),n,this.count,Ho,Ti));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<i.length;c++)a+=i[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=n*t;return r[l]=o,r.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Jn=new rn,tp=new ht(.5,.5),Xa=new I,Rn=class{constructor(t=new Li,e=new Li,i=new Li,n=new Li,r=new Li,a=new Li){this.planes=[t,e,i,n,r,a]}set(t,e,i,n,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(n),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=_i,i=!1){let n=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],f=r[7],m=r[8],_=r[9],p=r[10],g=r[11],y=r[12],M=r[13],v=r[14],w=r[15];if(n[0].setComponents(c-a,f-h,g-m,w-y).normalize(),n[1].setComponents(c+a,f+h,g+m,w+y).normalize(),n[2].setComponents(c+o,f+u,g+_,w+M).normalize(),n[3].setComponents(c-o,f-u,g-_,w-M).normalize(),i)n[4].setComponents(l,d,p,v).normalize(),n[5].setComponents(c-l,f-d,g-p,w-v).normalize();else if(n[4].setComponents(c-l,f-d,g-p,w-v).normalize(),e===_i)n[5].setComponents(c+l,f+d,g+p,w+v).normalize();else if(e===Is)n[5].setComponents(l,d,p,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Jn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Jn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Jn)}intersectsSprite(t){Jn.center.set(0,0,0);let e=tp.distanceTo(t.center);return Jn.radius=.7071067811865476+e,Jn.applyMatrix4(t.matrixWorld),this.intersectsSphere(Jn)}intersectsSphere(t){let e=this.planes,i=t.center,n=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<n)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let n=e[i];if(Xa.x=n.normal.x>0?t.max.x:t.min.x,Xa.y=n.normal.y>0?t.max.y:t.min.y,Xa.z=n.normal.z>0?t.max.z:t.min.z,n.distanceToPoint(Xa)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},_u=new Zt,go=class s{constructor(){this.coordinateSystem=_i,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,i=this._frustums;for(let n=0;n<e.length;n++){let r=e[n];_u.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[n]===void 0&&(i[n]=new Rn),i[n].setFromProjectionMatrix(_u,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,i=t._frustums;for(let n=0;n<t._count;n++)e[n]===void 0&&(e[n]=new Rn),e[n].copy(i[n]);return this._count=t._count,this}clone(){return new s().copy(this)}};var xo=class extends an{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new nt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},yu=new Zt,Pc=new Pr,qa=new rn,Ya=new I,Kn=class extends Me{constructor(t=new ae,e=new xo){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,n=this.matrixWorld,r=t.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),qa.copy(i.boundingSphere),qa.applyMatrix4(n),qa.radius+=r,t.ray.intersectsSphere(qa)===!1)return;yu.copy(n).invert(),Pc.copy(t.ray).applyMatrix4(yu);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=i.index,u=i.attributes.position;if(c!==null){let d=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let m=d,_=f;m<_;m++){let p=c.getX(m);Ya.fromBufferAttribute(u,p),Mu(Ya,p,l,n,t,e,this)}}else{let d=Math.max(0,a.start),f=Math.min(u.count,a.start+a.count);for(let m=d,_=f;m<_;m++)Ya.fromBufferAttribute(u,m),Mu(Ya,m,l,n,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=n.length;r<a;r++){let o=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Mu(s,t,e,i,n,r,a){let o=Pc.distanceSqToPoint(s);if(o<e){let l=new I;Pc.closestPointToPoint(s,l),l.applyMatrix4(i);let c=n.ray.origin.distanceTo(l);if(c<n.near||c>n.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var Lr=class extends Je{constructor(t=[],e=ss,i,n,r,a,o,l,c,h){super(t,e,i,n,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Dr=class extends Je{constructor(t,e,i,n,r,a,o,l,c){super(t,e,i,n,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var ln=class extends Je{constructor(t,e,i=Ni,n,r,a,o=Le,l=Le,c,h=sn,u=1){if(h!==sn&&h!==un)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:u};super(d,n,r,a,o,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Ds(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},Nr=class extends ln{constructor(t,e=Ni,i=ss,n,r,a=Le,o=Le,l,c=sn){let h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,i,n,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Ur=class extends Je{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},bi=class s extends ae{constructor(t=1,e=1,i=1,n=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:n,heightSegments:r,depthSegments:a};let o=this;n=Math.floor(n),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],d=0,f=0;m("z","y","x",-1,-1,i,e,t,a,r,0),m("z","y","x",1,-1,i,e,-t,a,r,1),m("x","z","y",1,1,t,i,e,n,a,2),m("x","z","y",1,-1,t,i,-e,n,a,3),m("x","y","z",1,-1,t,e,i,n,r,4),m("x","y","z",-1,-1,t,e,-i,n,r,5),this.setIndex(l),this.setAttribute("position",new Ht(c,3)),this.setAttribute("normal",new Ht(h,3)),this.setAttribute("uv",new Ht(u,2));function m(_,p,g,y,M,v,w,S,x,b,R){let E=v/x,P=w/b,U=v/2,z=w/2,L=S/2,H=x+1,X=b+1,V=0,tt=0,W=new I;for(let j=0;j<X;j++){let Q=j*P-z;for(let St=0;St<H;St++){let Nt=St*E-U;W[_]=Nt*y,W[p]=Q*M,W[g]=L,c.push(W.x,W.y,W.z),W[_]=0,W[p]=0,W[g]=S>0?1:-1,h.push(W.x,W.y,W.z),u.push(St/x),u.push(1-j/b),V+=1}}for(let j=0;j<b;j++)for(let Q=0;Q<x;Q++){let St=d+Q+H*j,Nt=d+Q+H*(j+1),Z=d+(Q+1)+H*(j+1),gt=d+(Q+1)+H*j;l.push(St,Nt,gt),l.push(Nt,Z,gt),tt+=6}o.addGroup(f,tt,R),f+=tt,d+=V}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var ti=class s extends ae{constructor(t=1,e=1,i=1,n=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:n,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;n=Math.floor(n),r=Math.floor(r);let h=[],u=[],d=[],f=[],m=0,_=[],p=i/2,g=0;y(),a===!1&&(t>0&&M(!0),e>0&&M(!1)),this.setIndex(h),this.setAttribute("position",new Ht(u,3)),this.setAttribute("normal",new Ht(d,3)),this.setAttribute("uv",new Ht(f,2));function y(){let v=new I,w=new I,S=0,x=(e-t)/i;for(let b=0;b<=r;b++){let R=[],E=b/r,P=E*(e-t)+t;for(let U=0;U<=n;U++){let z=U/n,L=z*l+o,H=Math.sin(L),X=Math.cos(L);w.x=P*H,w.y=-E*i+p,w.z=P*X,u.push(w.x,w.y,w.z),v.set(H,x,X).normalize(),d.push(v.x,v.y,v.z),f.push(z,1-E),R.push(m++)}_.push(R)}for(let b=0;b<n;b++)for(let R=0;R<r;R++){let E=_[R][b],P=_[R+1][b],U=_[R+1][b+1],z=_[R][b+1];(t>0||R!==0)&&(h.push(E,P,z),S+=3),(e>0||R!==r-1)&&(h.push(P,U,z),S+=3)}c.addGroup(g,S,0),g+=S}function M(v){let w=m,S=new ht,x=new I,b=0,R=v===!0?t:e,E=v===!0?1:-1;for(let U=1;U<=n;U++)u.push(0,p*E,0),d.push(0,E,0),f.push(.5,.5),m++;let P=m;for(let U=0;U<=n;U++){let L=U/n*l+o,H=Math.cos(L),X=Math.sin(L);x.x=R*X,x.y=p*E,x.z=R*H,u.push(x.x,x.y,x.z),d.push(0,E,0),S.x=H*.5+.5,S.y=X*.5*E+.5,f.push(S.x,S.y),m++}for(let U=0;U<n;U++){let z=w+U,L=P+U;v===!0?h.push(L,L+1,z):h.push(L+1,L,z),b+=3}c.addGroup(g,b,v===!0?1:2),g+=b}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Cn=class s extends ti{constructor(t=1,e=1,i=32,n=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,i,n,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:n,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new s(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Fr=class s extends ae{constructor(t=[],e=[],i=1,n=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:i,detail:n};let r=[],a=[];o(n),c(i),h(),this.setAttribute("position",new Ht(r,3)),this.setAttribute("normal",new Ht(r.slice(),3)),this.setAttribute("uv",new Ht(a,2)),n===0?this.computeVertexNormals():this.normalizeNormals();function o(y){let M=new I,v=new I,w=new I;for(let S=0;S<e.length;S+=3)f(e[S+0],M),f(e[S+1],v),f(e[S+2],w),l(M,v,w,y)}function l(y,M,v,w){let S=w+1,x=[];for(let b=0;b<=S;b++){x[b]=[];let R=y.clone().lerp(v,b/S),E=M.clone().lerp(v,b/S),P=S-b;for(let U=0;U<=P;U++)U===0&&b===S?x[b][U]=R:x[b][U]=R.clone().lerp(E,U/P)}for(let b=0;b<S;b++)for(let R=0;R<2*(S-b)-1;R++){let E=Math.floor(R/2);R%2===0?(d(x[b][E+1]),d(x[b+1][E]),d(x[b][E])):(d(x[b][E+1]),d(x[b+1][E+1]),d(x[b+1][E]))}}function c(y){let M=new I;for(let v=0;v<r.length;v+=3)M.x=r[v+0],M.y=r[v+1],M.z=r[v+2],M.normalize().multiplyScalar(y),r[v+0]=M.x,r[v+1]=M.y,r[v+2]=M.z}function h(){let y=new I;for(let M=0;M<r.length;M+=3){y.x=r[M+0],y.y=r[M+1],y.z=r[M+2];let v=p(y)/2/Math.PI+.5,w=g(y)/Math.PI+.5;a.push(v,1-w)}m(),u()}function u(){for(let y=0;y<a.length;y+=6){let M=a[y+0],v=a[y+2],w=a[y+4],S=Math.max(M,v,w),x=Math.min(M,v,w);S>.9&&x<.1&&(M<.2&&(a[y+0]+=1),v<.2&&(a[y+2]+=1),w<.2&&(a[y+4]+=1))}}function d(y){r.push(y.x,y.y,y.z)}function f(y,M){let v=y*3;M.x=t[v+0],M.y=t[v+1],M.z=t[v+2]}function m(){let y=new I,M=new I,v=new I,w=new I,S=new ht,x=new ht,b=new ht;for(let R=0,E=0;R<r.length;R+=9,E+=6){y.set(r[R+0],r[R+1],r[R+2]),M.set(r[R+3],r[R+4],r[R+5]),v.set(r[R+6],r[R+7],r[R+8]),S.set(a[E+0],a[E+1]),x.set(a[E+2],a[E+3]),b.set(a[E+4],a[E+5]),w.copy(y).add(M).add(v).divideScalar(3);let P=p(w);_(S,E+0,y,P),_(x,E+2,M,P),_(b,E+4,v,P)}}function _(y,M,v,w){w<0&&y.x===1&&(a[M]=y.x-1),v.x===0&&v.z===0&&(a[M]=w/2/Math.PI+.5)}function p(y){return Math.atan2(y.z,-y.x)}function g(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.vertices,t.indices,t.radius,t.detail)}};var li=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Ct("Curve: .getPoint() not implemented.")}getPointAt(t,e){let i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],i,n=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)i=this.getPoint(a/t),r+=i.distanceTo(n),e.push(r),n=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let i=this.getLengths(),n=0,r=i.length,a;e?a=e:a=t*i[r-1];let o=0,l=r-1,c;for(;o<=l;)if(n=Math.floor(o+(l-o)/2),c=i[n]-a,c<0)o=n+1;else if(c>0)l=n-1;else{l=n;break}if(n=l,i[n]===a)return n/(r-1);let h=i[n],d=i[n+1]-h,f=(a-h)/d;return(n+f)/(r-1)}getTangent(t,e){let n=t-1e-4,r=t+1e-4;n<0&&(n=0),r>1&&(r=1);let a=this.getPoint(n),o=this.getPoint(r),l=e||(a.isVector2?new ht:new I);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e=!1){let i=new I,n=[],r=[],a=[],o=new I,l=new Zt;for(let f=0;f<=t;f++){let m=f/t;n[f]=this.getTangentAt(m,new I)}r[0]=new I,a[0]=new I;let c=Number.MAX_VALUE,h=Math.abs(n[0].x),u=Math.abs(n[0].y),d=Math.abs(n[0].z);h<=c&&(c=h,i.set(1,0,0)),u<=c&&(c=u,i.set(0,1,0)),d<=c&&i.set(0,0,1),o.crossVectors(n[0],i).normalize(),r[0].crossVectors(n[0],o),a[0].crossVectors(n[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(n[f-1],n[f]),o.length()>Number.EPSILON){o.normalize();let m=Math.acos(Wt(n[f-1].dot(n[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,m))}a[f].crossVectors(n[f],r[f])}if(e===!0){let f=Math.acos(Wt(r[0].dot(r[t]),-1,1));f/=t,n[0].dot(o.crossVectors(r[0],r[t]))>0&&(f=-f);for(let m=1;m<=t;m++)r[m].applyMatrix4(l.makeRotationAxis(n[m],f*m)),a[m].crossVectors(n[m],r[m])}return{tangents:n,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},Us=class extends li{constructor(t=0,e=0,i=1,n=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=n,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new ht){let i=e,n=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=n;for(;r>n;)r-=n;r<Number.EPSILON&&(a?r=0:r=n),this.aClockwise===!0&&!a&&(r===n?r=-n:r=r-n);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return i.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},vo=class extends Us{constructor(t,e,i,n,r,a){super(t,e,i,i,n,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function sh(){let s=0,t=0,e=0,i=0;function n(r,a,o,l){s=r,t=o,e=-3*r+3*a-2*o-l,i=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){n(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let d=(a-r)/c-(o-r)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,f*=h,n(a,o,d,f)},calc:function(r){let a=r*r,o=a*r;return s+t*r+e*a+i*o}}}var bu=new I,Su=new I,bc=new sh,Sc=new sh,wc=new sh,Fs=class extends li{constructor(t=[],e=!1,i="centripetal",n=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=n}getPoint(t,e=new I){let i=e,n=this.points,r=n.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=n[(o-1)%r]:(Su.subVectors(n[0],n[1]).add(n[0]),c=Su);let u=n[o%r],d=n[(o+1)%r];if(this.closed||o+2<r?h=n[(o+2)%r]:(bu.subVectors(n[r-1],n[r-2]).add(n[r-1]),h=bu),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,m=Math.pow(c.distanceToSquared(u),f),_=Math.pow(u.distanceToSquared(d),f),p=Math.pow(d.distanceToSquared(h),f);_<1e-4&&(_=1),m<1e-4&&(m=_),p<1e-4&&(p=_),bc.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,m,_,p),Sc.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,m,_,p),wc.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,m,_,p)}else this.curveType==="catmullrom"&&(bc.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),Sc.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),wc.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return i.set(bc.calc(l),Sc.calc(l),wc.calc(l)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(n.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let n=this.points[e];t.points.push(n.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(new I().fromArray(n))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function wu(s,t,e,i,n){let r=(i-t)*.5,a=(n-e)*.5,o=s*s,l=s*o;return(2*e-2*i+r+a)*l+(-3*e+3*i-2*r-a)*o+r*s+e}function ep(s,t){let e=1-s;return e*e*t}function ip(s,t){return 2*(1-s)*s*t}function np(s,t){return s*s*t}function vr(s,t,e,i){return ep(s,t)+ip(s,e)+np(s,i)}function sp(s,t){let e=1-s;return e*e*e*t}function rp(s,t){let e=1-s;return 3*e*e*s*t}function ap(s,t){return 3*(1-s)*s*s*t}function op(s,t){return s*s*s*t}function _r(s,t,e,i,n){return sp(s,t)+rp(s,e)+ap(s,i)+op(s,n)}var Or=class extends li{constructor(t=new ht,e=new ht,i=new ht,n=new ht){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=n}getPoint(t,e=new ht){let i=e,n=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(_r(t,n.x,r.x,a.x,o.x),_r(t,n.y,r.y,a.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},_o=class extends li{constructor(t=new I,e=new I,i=new I,n=new I){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=n}getPoint(t,e=new I){let i=e,n=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(_r(t,n.x,r.x,a.x,o.x),_r(t,n.y,r.y,a.y,o.y),_r(t,n.z,r.z,a.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Br=class extends li{constructor(t=new ht,e=new ht){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new ht){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new ht){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},yo=class extends li{constructor(t=new I,e=new I){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new I){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new I){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},kr=class extends li{constructor(t=new ht,e=new ht,i=new ht){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new ht){let i=e,n=this.v0,r=this.v1,a=this.v2;return i.set(vr(t,n.x,r.x,a.x),vr(t,n.y,r.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Pn=class extends li{constructor(t=new I,e=new I,i=new I){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new I){let i=e,n=this.v0,r=this.v1,a=this.v2;return i.set(vr(t,n.x,r.x,a.x),vr(t,n.y,r.y,a.y),vr(t,n.z,r.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},zr=class extends li{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new ht){let i=e,n=this.points,r=(n.length-1)*t,a=Math.floor(r),o=r-a,l=n[a===0?a:a-1],c=n[a],h=n[a>n.length-2?n.length-1:a+1],u=n[a>n.length-3?n.length-1:a+2];return i.set(wu(o,l.x,c.x,h.x,u.x),wu(o,l.y,c.y,h.y,u.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(n.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let n=this.points[e];t.points.push(n.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(new ht().fromArray(n))}return this}},Ic=Object.freeze({__proto__:null,ArcCurve:vo,CatmullRomCurve3:Fs,CubicBezierCurve:Or,CubicBezierCurve3:_o,EllipseCurve:Us,LineCurve:Br,LineCurve3:yo,QuadraticBezierCurve:kr,QuadraticBezierCurve3:Pn,SplineCurve:zr}),Mo=class extends li{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Ic[i](e,t))}return this}getPoint(t,e){let i=t*this.getLength(),n=this.getCurveLengths(),r=0;for(;r<n.length;){if(n[r]>=i){let a=n[r]-i,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let i=0,n=this.curves.length;i<n;i++)e+=this.curves[i].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],i;for(let n=0,r=this.curves;n<r.length;n++){let a=r[n],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];i&&i.equals(h)||(e.push(h),i=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){let n=t.curves[e];this.curves.push(n.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,i=this.curves.length;e<i;e++){let n=this.curves[e];t.curves.push(n.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){let n=t.curves[e];this.curves.push(new Ic[n.type]().fromJSON(n))}return this.cacheLengths=null,this}},Hr=class extends Mo{constructor(t){super(),this.type="Path",this.currentPoint=new ht,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,i=t.length;e<i;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let i=new Br(this.currentPoint.clone(),new ht(t,e));return this.curves.push(i),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,i,n){let r=new kr(this.currentPoint.clone(),new ht(t,e),new ht(i,n));return this.curves.push(r),this.currentPoint.set(i,n),this}bezierCurveTo(t,e,i,n,r,a){let o=new Or(this.currentPoint.clone(),new ht(t,e),new ht(i,n),new ht(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),i=new zr(e);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,i,n,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,i,n,r,a),this}absarc(t,e,i,n,r,a){return this.absellipse(t,e,i,i,n,r,a),this}ellipse(t,e,i,n,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,i,n,r,a,o,l),this}absellipse(t,e,i,n,r,a,o,l){let c=new Us(t,e,i,n,r,a,o,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},In=class extends Hr{constructor(t){super(t),this.uuid=Xs(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let i=0,n=this.holes.length;i<n;i++)e[i]=this.holes[i].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){let n=t.holes[e];this.holes.push(n.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,i=this.holes.length;e<i;e++){let n=this.holes[e];t.holes.push(n.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){let n=t.holes[e];this.holes.push(new Hr().fromJSON(n))}return this}};function lp(s,t,e=2){let i=t&&t.length,n=i?t[0]*e:s.length,r=yd(s,0,n,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(i&&(r=fp(s,t,r,e)),s.length>80*e){o=s[0],l=s[1];let h=o,u=l;for(let d=e;d<n;d+=e){let f=s[d],m=s[d+1];f<o&&(o=f),m<l&&(l=m),f>h&&(h=f),m>u&&(u=m)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return Vr(r,a,e,o,l,c,0),a}function yd(s,t,e,i,n){let r;if(n===wp(s,t,e,i)>0)for(let a=t;a<e;a+=i)r=Tu(a/i|0,s[a],s[a+1],r);else for(let a=e-i;a>=t;a-=i)r=Tu(a/i|0,s[a],s[a+1],r);return r&&Os(r,r.next)&&(Wr(r),r=r.next),r}function jn(s,t){if(!s)return s;t||(t=s);let e=s,i;do if(i=!1,!e.steiner&&(Os(e,e.next)||pe(e.prev,e,e.next)===0)){if(Wr(e),e=t=e.prev,e===e.next)break;i=!0}else e=e.next;while(i||e!==t);return t}function Vr(s,t,e,i,n,r,a){if(!s)return;!a&&r&&vp(s,i,n,r);let o=s;for(;s.prev!==s.next;){let l=s.prev,c=s.next;if(r?hp(s,i,n,r):cp(s)){t.push(l.i,s.i,c.i),Wr(s),s=c.next,o=c.next;continue}if(s=c,s===o){a?a===1?(s=up(jn(s),t),Vr(s,t,e,i,n,r,2)):a===2&&dp(s,t,e,i,n,r):Vr(jn(s),t,e,i,n,r,1);break}}}function cp(s){let t=s.prev,e=s,i=s.next;if(pe(t,e,i)>=0)return!1;let n=t.x,r=e.x,a=i.x,o=t.y,l=e.y,c=i.y,h=Math.min(n,r,a),u=Math.min(o,l,c),d=Math.max(n,r,a),f=Math.max(o,l,c),m=i.next;for(;m!==t;){if(m.x>=h&&m.x<=d&&m.y>=u&&m.y<=f&&gr(n,o,r,l,a,c,m.x,m.y)&&pe(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function hp(s,t,e,i){let n=s.prev,r=s,a=s.next;if(pe(n,r,a)>=0)return!1;let o=n.x,l=r.x,c=a.x,h=n.y,u=r.y,d=a.y,f=Math.min(o,l,c),m=Math.min(h,u,d),_=Math.max(o,l,c),p=Math.max(h,u,d),g=Lc(f,m,t,e,i),y=Lc(_,p,t,e,i),M=s.prevZ,v=s.nextZ;for(;M&&M.z>=g&&v&&v.z<=y;){if(M.x>=f&&M.x<=_&&M.y>=m&&M.y<=p&&M!==n&&M!==a&&gr(o,h,l,u,c,d,M.x,M.y)&&pe(M.prev,M,M.next)>=0||(M=M.prevZ,v.x>=f&&v.x<=_&&v.y>=m&&v.y<=p&&v!==n&&v!==a&&gr(o,h,l,u,c,d,v.x,v.y)&&pe(v.prev,v,v.next)>=0))return!1;v=v.nextZ}for(;M&&M.z>=g;){if(M.x>=f&&M.x<=_&&M.y>=m&&M.y<=p&&M!==n&&M!==a&&gr(o,h,l,u,c,d,M.x,M.y)&&pe(M.prev,M,M.next)>=0)return!1;M=M.prevZ}for(;v&&v.z<=y;){if(v.x>=f&&v.x<=_&&v.y>=m&&v.y<=p&&v!==n&&v!==a&&gr(o,h,l,u,c,d,v.x,v.y)&&pe(v.prev,v,v.next)>=0)return!1;v=v.nextZ}return!0}function up(s,t){let e=s;do{let i=e.prev,n=e.next.next;!Os(i,n)&&bd(i,e,e.next,n)&&Gr(i,n)&&Gr(n,i)&&(t.push(i.i,e.i,n.i),Wr(e),Wr(e.next),e=s=n),e=e.next}while(e!==s);return jn(e)}function dp(s,t,e,i,n,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Mp(a,o)){let l=Sd(a,o);a=jn(a,a.next),l=jn(l,l.next),Vr(a,t,e,i,n,r,0),Vr(l,t,e,i,n,r,0);return}o=o.next}a=a.next}while(a!==s)}function fp(s,t,e,i){let n=[];for(let r=0,a=t.length;r<a;r++){let o=t[r]*i,l=r<a-1?t[r+1]*i:s.length,c=yd(s,o,l,i,!1);c===c.next&&(c.steiner=!0),n.push(yp(c))}n.sort(pp);for(let r=0;r<n.length;r++)e=mp(n[r],e);return e}function pp(s,t){let e=s.x-t.x;if(e===0&&(e=s.y-t.y,e===0)){let i=(s.next.y-s.y)/(s.next.x-s.x),n=(t.next.y-t.y)/(t.next.x-t.x);e=i-n}return e}function mp(s,t){let e=gp(s,t);if(!e)return t;let i=Sd(e,s);return jn(i,i.next),jn(e,e.next)}function gp(s,t){let e=t,i=s.x,n=s.y,r=-1/0,a;if(Os(s,e))return e;do{if(Os(s,e.next))return e.next;if(n<=e.y&&n>=e.next.y&&e.next.y!==e.y){let u=e.x+(n-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=i&&u>r&&(r=u,a=e.x<e.next.x?e:e.next,u===i))return a}e=e.next}while(e!==t);if(!a)return null;let o=a,l=a.x,c=a.y,h=1/0;e=a;do{if(i>=e.x&&e.x>=l&&i!==e.x&&Md(n<c?i:r,n,l,c,n<c?r:i,n,e.x,e.y)){let u=Math.abs(n-e.y)/(i-e.x);Gr(e,s)&&(u<h||u===h&&(e.x>a.x||e.x===a.x&&xp(a,e)))&&(a=e,h=u)}e=e.next}while(e!==o);return a}function xp(s,t){return pe(s.prev,s,t.prev)<0&&pe(t.next,s,s.next)<0}function vp(s,t,e,i){let n=s;do n.z===0&&(n.z=Lc(n.x,n.y,t,e,i)),n.prevZ=n.prev,n.nextZ=n.next,n=n.next;while(n!==s);n.prevZ.nextZ=null,n.prevZ=null,_p(n)}function _p(s){let t,e=1;do{let i=s,n;s=null;let r=null;for(t=0;i;){t++;let a=i,o=0;for(let c=0;c<e&&(o++,a=a.nextZ,!!a);c++);let l=e;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||i.z<=a.z)?(n=i,i=i.nextZ,o--):(n=a,a=a.nextZ,l--),r?r.nextZ=n:s=n,n.prevZ=r,r=n;i=a}r.nextZ=null,e*=2}while(t>1);return s}function Lc(s,t,e,i,n){return s=(s-e)*n|0,t=(t-i)*n|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,s|t<<1}function yp(s){let t=s,e=s;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==s);return e}function Md(s,t,e,i,n,r,a,o){return(n-a)*(t-o)>=(s-a)*(r-o)&&(s-a)*(i-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(n-a)*(i-o)}function gr(s,t,e,i,n,r,a,o){return!(s===a&&t===o)&&Md(s,t,e,i,n,r,a,o)}function Mp(s,t){return s.next.i!==t.i&&s.prev.i!==t.i&&!bp(s,t)&&(Gr(s,t)&&Gr(t,s)&&Sp(s,t)&&(pe(s.prev,s,t.prev)||pe(s,t.prev,t))||Os(s,t)&&pe(s.prev,s,s.next)>0&&pe(t.prev,t,t.next)>0)}function pe(s,t,e){return(t.y-s.y)*(e.x-t.x)-(t.x-s.x)*(e.y-t.y)}function Os(s,t){return s.x===t.x&&s.y===t.y}function bd(s,t,e,i){let n=Za(pe(s,t,e)),r=Za(pe(s,t,i)),a=Za(pe(e,i,s)),o=Za(pe(e,i,t));return!!(n!==r&&a!==o||n===0&&$a(s,e,t)||r===0&&$a(s,i,t)||a===0&&$a(e,s,i)||o===0&&$a(e,t,i))}function $a(s,t,e){return t.x<=Math.max(s.x,e.x)&&t.x>=Math.min(s.x,e.x)&&t.y<=Math.max(s.y,e.y)&&t.y>=Math.min(s.y,e.y)}function Za(s){return s>0?1:s<0?-1:0}function bp(s,t){let e=s;do{if(e.i!==s.i&&e.next.i!==s.i&&e.i!==t.i&&e.next.i!==t.i&&bd(e,e.next,s,t))return!0;e=e.next}while(e!==s);return!1}function Gr(s,t){return pe(s.prev,s,s.next)<0?pe(s,t,s.next)>=0&&pe(s,s.prev,t)>=0:pe(s,t,s.prev)<0||pe(s,s.next,t)<0}function Sp(s,t){let e=s,i=!1,n=(s.x+t.x)/2,r=(s.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&n<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(i=!i),e=e.next;while(e!==s);return i}function Sd(s,t){let e=Dc(s.i,s.x,s.y),i=Dc(t.i,t.x,t.y),n=s.next,r=t.prev;return s.next=t,t.prev=s,e.next=n,n.prev=e,i.next=e,e.prev=i,r.next=i,i.prev=r,i}function Tu(s,t,e,i){let n=Dc(s,t,e);return i?(n.next=i.next,n.prev=i,i.next.prev=n,i.next=n):(n.prev=n,n.next=n),n}function Wr(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function Dc(s,t,e){return{i:s,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function wp(s,t,e,i){let n=0;for(let r=t,a=e-i;r<e;r+=i)n+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return n}var Nc=class{static triangulate(t,e,i=2){return lp(t,e,i)}},Cs=class s{static area(t){let e=t.length,i=0;for(let n=e-1,r=0;r<e;n=r++)i+=t[n].x*t[r].y-t[r].x*t[n].y;return i*.5}static isClockWise(t){return s.area(t)<0}static triangulateShape(t,e){let i=[],n=[],r=[];Eu(t),Au(i,t);let a=t.length;e.forEach(Eu);for(let l=0;l<e.length;l++)n.push(a),a+=e[l].length,Au(i,e[l]);let o=Nc.triangulate(i,n);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function Eu(s){let t=s.length;t>2&&s[t-1].equals(s[0])&&s.pop()}function Au(s,t){for(let e=0;e<t.length;e++)s.push(t[e].x),s.push(t[e].y)}var Qn=class s extends Fr{constructor(t=1,e=0){let i=(1+Math.sqrt(5))/2,n=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(n,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new s(t.radius,t.detail)}};var Xr=class s extends Fr{constructor(t=1,e=0){let i=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],n=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(i,n,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new s(t.radius,t.detail)}},Si=class s extends ae{constructor(t=1,e=1,i=1,n=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:n};let r=t/2,a=e/2,o=Math.floor(i),l=Math.floor(n),c=o+1,h=l+1,u=t/o,d=e/l,f=[],m=[],_=[],p=[];for(let g=0;g<h;g++){let y=g*d-a;for(let M=0;M<c;M++){let v=M*u-r;m.push(v,-y,0),_.push(0,0,1),p.push(M/o),p.push(1-g/l)}}for(let g=0;g<l;g++)for(let y=0;y<o;y++){let M=y+c*g,v=y+c*(g+1),w=y+1+c*(g+1),S=y+1+c*g;f.push(M,v,S),f.push(v,w,S)}this.setIndex(f),this.setAttribute("position",new Ht(m,3)),this.setAttribute("normal",new Ht(_,3)),this.setAttribute("uv",new Ht(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.widthSegments,t.heightSegments)}};var ts=class s extends ae{constructor(t=new In([new ht(0,.5),new ht(-.5,-.5),new ht(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};let i=[],n=[],r=[],a=[],o=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let h=0;h<t.length;h++)c(t[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(i),this.setAttribute("position",new Ht(n,3)),this.setAttribute("normal",new Ht(r,3)),this.setAttribute("uv",new Ht(a,2));function c(h){let u=n.length/3,d=h.extractPoints(e),f=d.shape,m=d.holes;Cs.isClockWise(f)===!1&&(f=f.reverse());for(let p=0,g=m.length;p<g;p++){let y=m[p];Cs.isClockWise(y)===!0&&(m[p]=y.reverse())}let _=Cs.triangulateShape(f,m);for(let p=0,g=m.length;p<g;p++){let y=m[p];f=f.concat(y)}for(let p=0,g=f.length;p<g;p++){let y=f[p];n.push(y.x,y.y,0),r.push(0,0,1),a.push(y.x,y.y)}for(let p=0,g=_.length;p<g;p++){let y=_[p],M=y[0]+u,v=y[1]+u,w=y[2]+u;i.push(M,v,w),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes;return Tp(e,t)}static fromJSON(t,e){let i=[];for(let n=0,r=t.shapes.length;n<r;n++){let a=e[t.shapes[n]];i.push(a)}return new s(i,t.curveSegments)}};function Tp(s,t){if(t.shapes=[],Array.isArray(s))for(let e=0,i=s.length;e<i;e++){let n=s[e];t.shapes.push(n.uuid)}else t.shapes.push(s.uuid);return t}var Te=class s extends ae{constructor(t=1,e=32,i=16,n=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:n,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new I,d=new I,f=[],m=[],_=[],p=[];for(let g=0;g<=i;g++){let y=[],M=g/i,v=a+M*o,w=t*Math.cos(v),S=Math.sqrt(t*t-w*w),x=0;g===0&&a===0?x=.5/e:g===i&&l===Math.PI&&(x=-.5/e);for(let b=0;b<=e;b++){let R=b/e,E=n+R*r;u.x=-S*Math.cos(E),u.y=w,u.z=S*Math.sin(E),m.push(u.x,u.y,u.z),d.copy(u).normalize(),_.push(d.x,d.y,d.z),p.push(R+x,1-M),y.push(c++)}h.push(y)}for(let g=0;g<i;g++)for(let y=0;y<e;y++){let M=h[g][y+1],v=h[g][y],w=h[g+1][y],S=h[g+1][y+1];(g!==0||a>0)&&f.push(M,v,S),(g!==i-1||l<Math.PI)&&f.push(v,w,S)}this.setIndex(f),this.setAttribute("position",new Ht(m,3)),this.setAttribute("normal",new Ht(_,3)),this.setAttribute("uv",new Ht(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var Bs=class s extends ae{constructor(t=1,e=.4,i=12,n=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:n,arc:r,thetaStart:a,thetaLength:o},i=Math.floor(i),n=Math.floor(n);let l=[],c=[],h=[],u=[],d=new I,f=new I,m=new I;for(let _=0;_<=i;_++){let p=a+_/i*o;for(let g=0;g<=n;g++){let y=g/n*r;f.x=(t+e*Math.cos(p))*Math.cos(y),f.y=(t+e*Math.cos(p))*Math.sin(y),f.z=e*Math.sin(p),c.push(f.x,f.y,f.z),d.x=t*Math.cos(y),d.y=t*Math.sin(y),m.subVectors(f,d).normalize(),h.push(m.x,m.y,m.z),u.push(g/n),u.push(_/i)}}for(let _=1;_<=i;_++)for(let p=1;p<=n;p++){let g=(n+1)*_+p-1,y=(n+1)*(_-1)+p-1,M=(n+1)*(_-1)+p,v=(n+1)*_+p;l.push(g,y,v),l.push(y,M,v)}this.setIndex(l),this.setAttribute("position",new Ht(c,3)),this.setAttribute("normal",new Ht(h,3)),this.setAttribute("uv",new Ht(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};var Ln=class s extends ae{constructor(t=new Pn(new I(-1,-1,0),new I(-1,1,0),new I(1,1,0)),e=64,i=1,n=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:i,radialSegments:n,closed:r};let a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new I,l=new I,c=new ht,h=new I,u=[],d=[],f=[],m=[];_(),this.setIndex(m),this.setAttribute("position",new Ht(u,3)),this.setAttribute("normal",new Ht(d,3)),this.setAttribute("uv",new Ht(f,2));function _(){for(let M=0;M<e;M++)p(M);p(r===!1?e:0),y(),g()}function p(M){h=t.getPointAt(M/e,h);let v=a.normals[M],w=a.binormals[M];for(let S=0;S<=n;S++){let x=S/n*Math.PI*2,b=Math.sin(x),R=-Math.cos(x);l.x=R*v.x+b*w.x,l.y=R*v.y+b*w.y,l.z=R*v.z+b*w.z,l.normalize(),d.push(l.x,l.y,l.z),o.x=h.x+i*l.x,o.y=h.y+i*l.y,o.z=h.z+i*l.z,u.push(o.x,o.y,o.z)}}function g(){for(let M=1;M<=e;M++)for(let v=1;v<=n;v++){let w=(n+1)*(M-1)+(v-1),S=(n+1)*M+(v-1),x=(n+1)*M+v,b=(n+1)*(M-1)+v;m.push(w,S,b),m.push(S,x,b)}}function y(){for(let M=0;M<=e;M++)for(let v=0;v<=n;v++)c.x=M/e,c.y=v/n,f.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new s(new Ic[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function os(s){let t={};for(let e in s){t[e]={};for(let i in s[e]){let n=s[e][i];if(Ru(n))n.isRenderTargetTexture?(Ct("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=n.clone();else if(Array.isArray(n))if(Ru(n[0])){let r=[];for(let a=0,o=n.length;a<o;a++)r[a]=n[a].clone();t[e][i]=r}else t[e][i]=n.slice();else t[e][i]=n}}return t}function We(s){let t={};for(let e=0;e<s.length;e++){let i=os(s[e]);for(let n in i)t[n]=i[n]}return t}function Ru(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function Ep(s){let t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function rh(s){let t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Vt.workingColorSpace}var fn={clone:os,merge:We},Ap=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Rp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,oe=class extends an{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ap,this.fragmentShader=Rp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=os(t.uniforms),this.uniformsGroups=Ep(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let n in this.uniforms){let a=this.uniforms[n].value;a&&a.isTexture?e.uniforms[n]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[n]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[n]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[n]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[n]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[n]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[n]={type:"m4",value:a.toArray()}:e.uniforms[n]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let n in this.extensions)this.extensions[n]===!0&&(i[n]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let i in t.uniforms){let n=t.uniforms[i];switch(this.uniforms[i]={},n.type){case"t":this.uniforms[i].value=e[n.value]||null;break;case"c":this.uniforms[i].value=new nt().setHex(n.value);break;case"v2":this.uniforms[i].value=new ht().fromArray(n.value);break;case"v3":this.uniforms[i].value=new I().fromArray(n.value);break;case"v4":this.uniforms[i].value=new he().fromArray(n.value);break;case"m3":this.uniforms[i].value=new Lt().fromArray(n.value);break;case"m4":this.uniforms[i].value=new Zt().fromArray(n.value);break;default:this.uniforms[i].value=n.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},ks=class extends oe{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},ue=class extends an{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new nt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new nt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ml,this.normalScale=new ht(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new yi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var bo=class extends an{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=rd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},So=class extends an{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Ts(s,t){return!s||s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function Ja(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}var Dn=class{constructor(t,e,i,n){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=n!==void 0?n:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,n=e[i],r=e[i-1];i:{t:{let a;e:{n:if(!(t<n)){for(let o=i+2;;){if(n===void 0){if(t<r)break n;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=n,n=e[++i],t<n)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(n=r,r=e[--i-1],t>=r)break t}a=i,i=0;break e}break i}for(;i<a;){let o=i+a>>>1;t<e[o]?a=o:i=o+1}if(n=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,n)}return this.interpolate_(i,r,t,n)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,n=this.valueSize,r=t*n;for(let a=0;a!==n;++a)e[a]=i[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},wo=class extends Dn{constructor(t,e,i,n){super(t,e,i,n),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ac,endingEnd:Ac}}intervalChanged_(t,e,i){let n=this.parameterPositions,r=t-2,a=t+1,o=n[r],l=n[a];if(o===void 0)switch(this.getSettings_().endingStart){case Rc:r=t,o=2*e-i;break;case Cc:r=n.length-2,o=e+n[r]-n[r+1];break;default:r=t,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Rc:a=t,l=2*i-e;break;case Cc:a=1,l=i+n[1]-n[0];break;default:a=t-1,l=e}let c=(i-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,m=(i-e)/(n-e),_=m*m,p=_*m,g=-d*p+2*d*_-d*m,y=(1+d)*p+(-1.5-2*d)*_+(-.5+d)*m+1,M=(-1-f)*p+(1.5+f)*_+.5*m,v=f*p-f*_;for(let w=0;w!==o;++w)r[w]=g*a[h+w]+y*a[c+w]+M*a[l+w]+v*a[u+w];return r}},To=class extends Dn{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(i-e)/(n-e),u=1-h;for(let d=0;d!==o;++d)r[d]=a[c+d]*u+a[l+d]*h;return r}},Eo=class extends Dn{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t){return this.copySampleValue_(t-1)}},Ao=class extends Dn{interpolate_(t,e,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let m=(i-e)/(n-e),_=1-m;for(let p=0;p!==o;++p)r[p]=a[c+p]*_+a[l+p]*m;return r}let d=o*2,f=t-1;for(let m=0;m!==o;++m){let _=a[c+m],p=a[l+m],g=f*d+m*2,y=u[g],M=u[g+1],v=t*d+m*2,w=h[v],S=h[v+1],x=Pp(i,e,y,w,n);r[m]=wd(x,_,M,S,p)}return r}};function wd(s,t,e,i,n){let r=1-s;return r*r*r*t+3*r*r*s*e+3*r*s*s*i+s*s*s*n}function Cp(s,t,e,i,n){let r=1-s;return 3*r*r*(e-t)+6*r*s*(i-e)+3*s*s*(n-i)}function Pp(s,t,e,i,n){let r=(s-t)/(n-t);for(let a=0;a<8;a++){let o=wd(r,t,e,i,n)-s;if(Math.abs(o)<1e-10)break;let l=Cp(r,t,e,i,n);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var ci=class{constructor(t,e,i,n){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Ts(e,this.TimeBufferType),this.values=Ts(i,this.ValueBufferType),this.setInterpolation(n||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:Ts(t.times,Array),values:Ts(t.values,Array)};let n=t.getInterpolation();n!==t.DefaultInterpolation&&(i.interpolation=n),Ja(t.settings)&&(i.settings={inTangents:Ts(t.settings.inTangents,Array),outTangents:Ts(t.settings.outTangents,Array)})}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new Eo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new To(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new wo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Ao(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case yr:e=this.InterpolantFactoryMethodDiscrete;break;case ho:e=this.InterpolantFactoryMethodLinear;break;case Qa:e=this.InterpolantFactoryMethodSmooth;break;case Ec:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Ct("KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return yr;case this.InterpolantFactoryMethodLinear:return ho;case this.InterpolantFactoryMethodSmooth:return Qa;case this.InterpolantFactoryMethodBezier:return Ec}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]+=t;Ja(this.settings)&&(Cu(this.settings.inTangents,t),Cu(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]*=t;Ja(this.settings)&&(Pu(this.settings.inTangents,t),Pu(this.settings.outTangents,t))}return this}trim(t,e){let i=this.times,n=i.length,r=0,a=n-1;for(;r!==n&&i[r]<t;)++r;for(;a!==-1&&i[a]>e;)--a;if(++a,r!==0||a!==n){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(It("KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,n=this.values,r=i.length;r===0&&(It("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){It("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){It("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(n!==void 0&&Lf(n))for(let o=0,l=n.length;o!==l;++o){let c=n[o];if(isNaN(c)){It("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),n=this.getInterpolation()===Qa,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(n)l=!0;else{let u=o*i,d=u-i,f=u+i;for(let m=0;m!==i;++m){let _=e[u+m];if(_!==e[d+m]||_!==e[f+m]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let u=o*i,d=a*i;for(let f=0;f!==i;++f)e[d+f]=e[u+f]}++a}}if(r>0){t[a]=t[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,n=new i(this.name,t,e);return n.createInterpolant=this.createInterpolant,Ja(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function Cu(s,t){for(let e=0,i=s.length;e!==i;e+=2)s[e]+=t}function Pu(s,t){for(let e=0,i=s.length;e!==i;e+=2)s[e]*=t}ci.prototype.ValueTypeName="";ci.prototype.TimeBufferType=Float32Array;ci.prototype.ValueBufferType=Float32Array;ci.prototype.DefaultInterpolation=ho;var Nn=class extends ci{constructor(t,e,i){super(t,e,i)}};Nn.prototype.ValueTypeName="bool";Nn.prototype.ValueBufferType=Array;Nn.prototype.DefaultInterpolation=yr;Nn.prototype.InterpolantFactoryMethodLinear=void 0;Nn.prototype.InterpolantFactoryMethodSmooth=void 0;var Ro=class extends ci{constructor(t,e,i,n){super(t,e,i,n)}};Ro.prototype.ValueTypeName="color";var Co=class extends ci{constructor(t,e,i,n){super(t,e,i,n)}};Co.prototype.ValueTypeName="number";var Po=class extends Dn{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-e)/(n-e),c=t*o;for(let h=c+o;c!==h;c+=4)Ze.slerpFlat(r,0,a,c-o,a,c,l);return r}},qr=class extends ci{constructor(t,e,i,n){super(t,e,i,n)}InterpolantFactoryMethodLinear(t){return new Po(this.times,this.values,this.getValueSize(),t)}};qr.prototype.ValueTypeName="quaternion";qr.prototype.InterpolantFactoryMethodSmooth=void 0;var Un=class extends ci{constructor(t,e,i){super(t,e,i)}};Un.prototype.ValueTypeName="string";Un.prototype.ValueBufferType=Array;Un.prototype.DefaultInterpolation=yr;Un.prototype.InterpolantFactoryMethodLinear=void 0;Un.prototype.InterpolantFactoryMethodSmooth=void 0;var Io=class extends ci{constructor(t,e,i,n){super(t,e,i,n)}};Io.prototype.ValueTypeName="vector";var Lo=class{constructor(t,e,i){let n=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this._abortController=null,this.itemStart=function(h){o++,r===!1&&n.onStart!==void 0&&n.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,n.onProgress!==void 0&&n.onProgress(h,a,o),a===o&&(r=!1,n.onLoad!==void 0&&n.onLoad())},this.itemError=function(h){n.onError!==void 0&&n.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],m=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Td=new Lo,Do=class{constructor(t){this.manager=t!==void 0?t:Td,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let i=this;return new Promise(function(n,r){i.load(t,n,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};Do.DEFAULT_MATERIAL_NAME="__DEFAULT";var zs=class extends Me{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new nt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},Yr=class extends zs{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Me.DEFAULT_UP),this.updateMatrix(),this.groundColor=new nt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},Tc=new Zt,Iu=new I,Lu=new I,$r=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ht(512,512),this.mapType=ei,this.map=null,this.mapPass=null,this.matrix=new Zt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Rn,this._frameExtents=new ht(1,1),this._viewportCount=1,this._viewports=[new he(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;Iu.setFromMatrixPosition(t.matrixWorld),e.position.copy(Iu),Lu.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Lu),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,i,n){Tc.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),i.setFromProjectionMatrix(Tc,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=n?n.z/r.x:1,o=n?n.w/r.y:1,l=n?n.x/r.x:0,c=n?n.y/r.y:0;t.coordinateSystem===Is||t.reversedDepth?e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),e.multiply(Tc)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},Ka=new I,ja=new Ze,ki=new I,Zr=class extends Me{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Zt,this.projectionMatrix=new Zt,this.projectionMatrixInverse=new Zt,this.coordinateSystem=_i,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Ka,ja,ki),ki.x===1&&ki.y===1&&ki.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ka,ja,ki.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){super.updateWorldMatrix(t,e,i),this.matrixWorld.decompose(Ka,ja,ki),ki.x===1&&ki.y===1&&ki.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ka,ja,ki.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},En=new I,Du=new ht,Nu=new ht,Ge=class extends Zr{constructor(t=50,e=1,i=.1,n=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=n,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=uo*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(ec*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return uo*2*Math.atan(Math.tan(ec*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){En.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(En.x,En.y).multiplyScalar(-t/En.z),En.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(En.x,En.y).multiplyScalar(-t/En.z)}getViewSize(t,e){return this.getViewBounds(t,Du,Nu),e.subVectors(Nu,Du)}setViewOffset(t,e,i,n,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(ec*.5*this.fov)/this.zoom,i=2*e,n=this.aspect*i,r=-.5*n,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*n/l,e-=a.offsetY*i/c,n*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+n,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var Uc=class extends $r{constructor(){super(new Ge(90,1,.5,500)),this.isPointLightShadow=!0}},Jr=class extends zs{constructor(t,e,i=0,n=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=n,this.shadow=new Uc}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},es=class extends Zr{constructor(t=-1,e=1,i=1,n=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=n,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,n,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,n=(this.top+this.bottom)/2,r=i-t,a=i+t,o=n+e,l=n-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Fc=class extends $r{constructor(){super(new es(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Kr=class extends zs{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Me.DEFAULT_UP),this.updateMatrix(),this.target=new Me,this.shadow=new Fc}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var Es=-90,As=1,Hs=class extends Me{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let n=new Ge(Es,As,t,e);n.layers=this.layers,this.add(n);let r=new Ge(Es,As,t,e);r.layers=this.layers,this.add(r);let a=new Ge(Es,As,t,e);a.layers=this.layers,this.add(a);let o=new Ge(Es,As,t,e);o.layers=this.layers,this.add(o);let l=new Ge(Es,As,t,e);l.layers=this.layers,this.add(l);let c=new Ge(Es,As,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,n,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===_i)i.up.set(0,1,0),i.lookAt(1,0,0),n.up.set(0,1,0),n.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Is)i.up.set(0,-1,0),i.lookAt(-1,0,0),n.up.set(0,-1,0),n.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:n}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;let _=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let p=!1;t.isWebGLRenderer===!0?p=t.state.buffers.depth.getReversed():p=t.reversedDepthBuffer,t.setRenderTarget(i,0,n),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(i,1,n),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(i,2,n),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,3,n),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(i,4,n),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),i.texture.mipmapsAutoUpdate=_,t.setRenderTarget(i,5,n),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=m,i.texture.needsPMREMUpdate=!0}},No=class extends Ge{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}},jr=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(t){this._document=t,t.hidden!==void 0&&(this._pageVisibilityHandler=Ip.bind(this),t.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(t){return this._timescale=t,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(t){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(t!==void 0?t:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function Ip(){this._document.hidden===!1&&this.reset()}var ah="\\[\\]\\.:\\/",Lp=new RegExp("["+ah+"]","g"),oh="[^"+ah+"]",Dp="[^"+ah.replace("\\.","")+"]",Np=/((?:WC+[\/:])*)/.source.replace("WC",oh),Up=/(WCOD+)?/.source.replace("WCOD",Dp),Fp=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",oh),Op=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",oh),Bp=new RegExp("^"+Np+Up+Fp+Op+"$"),kp=["material","materials","bones","map"],Oc=class{constructor(t,e,i){let n=i||re.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,n)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,n=this._bindings[i];n!==void 0&&n.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let n=this._targetGroup.nCachedObjects_,r=i.length;n!==r;++n)i[n].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},re=class s{constructor(t,e,i){this.path=e,this.parsedPath=i||s.parseTrackName(e),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new s.Composite(t,e,i):new s(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Lp,"")}static parseTrackName(t){let e=Bp.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},n=i.nodeName&&i.nodeName.lastIndexOf(".");if(n!==void 0&&n!==-1){let r=i.nodeName.substring(n+1);kp.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,n),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=i(o.children);if(l)return l}return null},n=i(t.children);if(n)return n}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)t[e++]=i[n]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,n=e.propertyName,r=e.propertyIndex;if(t||(t=s.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Ct("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=e.objectIndex;switch(i){case"materials":if(!t.material){It("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){It("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){It("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){It("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){It("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){It("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(c!==void 0){if(t[c]===void 0){It("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[n];if(a===void 0){let c=e.nodeName;It("PropertyBinding: Trying to update property for track: "+c+"."+n+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(n==="morphTargetInfluences"){if(!t.geometry){It("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){It("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=n;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};re.Composite=Oc;re.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};re.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};re.prototype.GetterByBindingType=[re.prototype._getValue_direct,re.prototype._getValue_array,re.prototype._getValue_arrayElement,re.prototype._getValue_toArray];re.prototype.SetterByBindingTypeAndVersioning=[[re.prototype._setValue_direct,re.prototype._setValue_direct_setNeedsUpdate,re.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[re.prototype._setValue_array,re.prototype._setValue_array_setNeedsUpdate,re.prototype._setValue_array_setMatrixWorldNeedsUpdate],[re.prototype._setValue_arrayElement,re.prototype._setValue_arrayElement_setNeedsUpdate,re.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[re.prototype._setValue_fromArray,re.prototype._setValue_fromArray_setNeedsUpdate,re.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var p_=new Float32Array(1);var Bc=class{static{this.prototype.isMatrix2=!0}constructor(t,e,i,n){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,i,n)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let i=0;i<4;i++)this.elements[i]=t[i+e];return this}set(t,e,i,n){let r=this.elements;return r[0]=t,r[2]=e,r[1]=i,r[3]=n,this}};function lh(s,t,e,i){let n=zp(i);switch(e){case Jc:return s*t;case Ho:return s*t/n.components*n.byteLength;case Vo:return s*t/n.components*n.byteLength;case Bn:return s*t*2/n.components*n.byteLength;case Go:return s*t*2/n.components*n.byteLength;case Kc:return s*t*3/n.components*n.byteLength;case Ui:return s*t*4/n.components*n.byteLength;case Wo:return s*t*4/n.components*n.byteLength;case oa:case la:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case ca:case ha:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case qo:case $o:return Math.max(s,16)*Math.max(t,8)/4;case Xo:case Yo:return Math.max(s,8)*Math.max(t,8)/2;case Zo:case Jo:case jo:case Qo:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Ko:case ua:case tl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case el:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case il:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case nl:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case sl:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case rl:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case al:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case ol:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case ll:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case cl:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case hl:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case ul:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case dl:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case fl:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case pl:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case ml:case gl:case xl:return Math.ceil(s/4)*Math.ceil(t/4)*16;case vl:case _l:return Math.ceil(s/4)*Math.ceil(t/4)*8;case da:case yl:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function zp(s){switch(s){case ei:case qc:return{byteLength:1,components:1};case Ws:case Yc:case Oe:return{byteLength:2,components:1};case ko:case zo:return{byteLength:2,components:4};case Ni:case Bo:case Ti:return{byteLength:4,components:1};case $c:case Zc:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Ct("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function Yd(){let s=null,t=!1,e=null,i=null;function n(r,a){i=s.requestAnimationFrame(n),e(r,a)}return{start:function(){t!==!0&&e!==null&&s!==null&&(i=s.requestAnimationFrame(n),t=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function $p(s){let t=new WeakMap;function e(o,l){let c=o.array,h=o.usage,u=c.byteLength,d=s.createBuffer();s.bindBuffer(l,d),s.bufferData(l,c,h),o.onUploadCallback();let f;if(c instanceof Float32Array)f=s.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=s.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=s.HALF_FLOAT:f=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=s.SHORT;else if(c instanceof Uint32Array)f=s.UNSIGNED_INT;else if(c instanceof Int32Array)f=s.INT;else if(c instanceof Int8Array)f=s.BYTE;else if(c instanceof Uint8Array)f=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function i(o,l,c){let h=l.array,u=l.updateRanges;if(s.bindBuffer(c,o),u.length===0)s.bufferSubData(c,0,h);else{u.sort((f,m)=>f.start-m.start);let d=0;for(let f=1;f<u.length;f++){let m=u[d],_=u[f];_.start<=m.start+m.count+1?m.count=Math.max(m.count,_.start+_.count-m.start):(++d,u[d]=_)}u.length=d+1;for(let f=0,m=u.length;f<m;f++){let _=u[f];s.bufferSubData(c,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function n(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=t.get(o);l&&(s.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:n,remove:r,update:a}}var Zp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Jp=`#ifdef USE_ALPHAHASH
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
#endif`,Kp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,jp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Qp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,tm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,em=`#ifdef USE_AOMAP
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
#endif`,im=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,nm=`#ifdef USE_BATCHING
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
#endif`,sm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,rm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,am=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,om=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,lm=`#ifdef USE_IRIDESCENCE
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
#endif`,cm=`#ifdef USE_BUMPMAP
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
#endif`,hm=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,um=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,dm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,fm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,pm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,mm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,gm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,xm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,vm=`#define PI 3.141592653589793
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
} // validated`,_m=`vec3 transformedNormal = objectNormal;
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
#endif`,ym=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Mm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,bm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Sm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,wm="gl_FragColor = linearToOutputTexel( gl_FragColor );",Tm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Em=`#ifdef USE_ENVMAP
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
#endif`,Am=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Rm=`#ifdef USE_ENVMAP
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
#endif`,Cm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Pm=`#ifdef USE_ENVMAP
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
#endif`,Im=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Lm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Dm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Nm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Um=`#ifdef USE_GRADIENTMAP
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
}`,Fm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Om=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Bm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,km=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,zm=`#ifdef USE_ENVMAP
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
#endif`,Hm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Vm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Gm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Wm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Xm=`PhysicalMaterial material;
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
#endif`,qm=`uniform sampler2D dfgLUT;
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
}`,Ym=`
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
#endif`,$m=`#if defined( RE_IndirectDiffuse )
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
#endif`,Zm=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Jm=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,Km=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,jm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Qm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,t0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,e0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,i0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,n0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,s0=`#if defined( USE_POINTS_UV )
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
#endif`,r0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,a0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,o0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,l0=`#if defined( USE_MORPHCOLORS )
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
#endif`,c0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,h0=`#ifdef USE_MORPHTARGETS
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
#endif`,u0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,d0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,f0=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,p0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,m0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,g0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,x0=`#ifdef USE_NORMALMAP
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
#endif`,v0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,_0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,y0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,M0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,b0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,S0=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,w0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,T0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,E0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,A0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,R0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,C0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,P0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,I0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,L0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,D0=`float getShadowMask() {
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
}`,N0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,U0=`#ifdef USE_SKINNING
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
#endif`,F0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,O0=`#ifdef USE_SKINNING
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
#endif`,B0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,k0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,z0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,H0=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,V0=`#ifdef USE_TRANSMISSION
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
#endif`,G0=`#ifdef USE_TRANSMISSION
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
#endif`,W0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,X0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,q0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Y0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,$0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Z0=`uniform sampler2D t2D;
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
}`,J0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,K0=`uniform float backgroundBlurriness;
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
}`,j0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Q0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,tg=`#include <common>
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
}`,eg=`#if DEPTH_PACKING == 3200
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
}`,ig=`#define DISTANCE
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
}`,ng=`#define DISTANCE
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
}`,sg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,rg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ag=`uniform float scale;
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
}`,og=`uniform vec3 diffuse;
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
}`,lg=`#include <common>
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
}`,cg=`uniform vec3 diffuse;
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
}`,hg=`#define LAMBERT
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
}`,ug=`#define LAMBERT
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
}`,dg=`#define MATCAP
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
}`,fg=`#define MATCAP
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
}`,pg=`#define NORMAL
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
}`,mg=`#define NORMAL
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
}`,gg=`#define PHONG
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
}`,xg=`#define PHONG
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
}`,vg=`#define STANDARD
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
}`,_g=`#define STANDARD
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
}`,yg=`#define TOON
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
}`,Mg=`#define TOON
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
}`,bg=`uniform float size;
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
}`,Sg=`uniform vec3 diffuse;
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
}`,wg=`#include <common>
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
}`,Tg=`uniform vec3 color;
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
}`,Eg=`uniform float rotation;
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
}`,Ag=`uniform vec3 diffuse;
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
}`,zt={alphahash_fragment:Zp,alphahash_pars_fragment:Jp,alphamap_fragment:Kp,alphamap_pars_fragment:jp,alphatest_fragment:Qp,alphatest_pars_fragment:tm,aomap_fragment:em,aomap_pars_fragment:im,batching_pars_vertex:nm,batching_vertex:sm,begin_vertex:rm,beginnormal_vertex:am,bsdfs:om,iridescence_fragment:lm,bumpmap_pars_fragment:cm,clipping_planes_fragment:hm,clipping_planes_pars_fragment:um,clipping_planes_pars_vertex:dm,clipping_planes_vertex:fm,color_fragment:pm,color_pars_fragment:mm,color_pars_vertex:gm,color_vertex:xm,common:vm,defaultnormal_vertex:_m,displacementmap_pars_vertex:ym,displacementmap_vertex:Mm,emissivemap_fragment:bm,emissivemap_pars_fragment:Sm,colorspace_fragment:wm,colorspace_pars_fragment:Tm,envmap_fragment:Em,envmap_common_pars_fragment:Am,envmap_pars_fragment:Rm,envmap_pars_vertex:Cm,envmap_physical_pars_fragment:zm,envmap_vertex:Pm,fog_vertex:Im,fog_pars_vertex:Lm,fog_fragment:Dm,fog_pars_fragment:Nm,gradientmap_pars_fragment:Um,lightmap_pars_fragment:Fm,lights_lambert_fragment:Om,lights_lambert_pars_fragment:Bm,lights_pars_begin:km,lights_toon_fragment:Hm,lights_toon_pars_fragment:Vm,lights_phong_fragment:Gm,lights_phong_pars_fragment:Wm,lights_physical_fragment:Xm,lights_physical_pars_fragment:qm,lights_fragment_begin:Ym,lights_fragment_maps:$m,lights_fragment_end:Zm,lightprobes_pars_fragment:Jm,logdepthbuf_fragment:Km,logdepthbuf_pars_fragment:jm,logdepthbuf_pars_vertex:Qm,logdepthbuf_vertex:t0,map_fragment:e0,map_pars_fragment:i0,map_particle_fragment:n0,map_particle_pars_fragment:s0,metalnessmap_fragment:r0,metalnessmap_pars_fragment:a0,morphinstance_vertex:o0,morphcolor_vertex:l0,morphnormal_vertex:c0,morphtarget_pars_vertex:h0,morphtarget_vertex:u0,normal_fragment_begin:d0,normal_fragment_maps:f0,normal_pars_fragment:p0,normal_pars_vertex:m0,normal_vertex:g0,normalmap_pars_fragment:x0,clearcoat_normal_fragment_begin:v0,clearcoat_normal_fragment_maps:_0,clearcoat_pars_fragment:y0,iridescence_pars_fragment:M0,opaque_fragment:b0,packing:S0,premultiplied_alpha_fragment:w0,project_vertex:T0,dithering_fragment:E0,dithering_pars_fragment:A0,roughnessmap_fragment:R0,roughnessmap_pars_fragment:C0,shadowmap_pars_fragment:P0,shadowmap_pars_vertex:I0,shadowmap_vertex:L0,shadowmask_pars_fragment:D0,skinbase_vertex:N0,skinning_pars_vertex:U0,skinning_vertex:F0,skinnormal_vertex:O0,specularmap_fragment:B0,specularmap_pars_fragment:k0,tonemapping_fragment:z0,tonemapping_pars_fragment:H0,transmission_fragment:V0,transmission_pars_fragment:G0,uv_pars_fragment:W0,uv_pars_vertex:X0,uv_vertex:q0,worldpos_vertex:Y0,background_vert:$0,background_frag:Z0,backgroundCube_vert:J0,backgroundCube_frag:K0,cube_vert:j0,cube_frag:Q0,depth_vert:tg,depth_frag:eg,distance_vert:ig,distance_frag:ng,equirect_vert:sg,equirect_frag:rg,linedashed_vert:ag,linedashed_frag:og,meshbasic_vert:lg,meshbasic_frag:cg,meshlambert_vert:hg,meshlambert_frag:ug,meshmatcap_vert:dg,meshmatcap_frag:fg,meshnormal_vert:pg,meshnormal_frag:mg,meshphong_vert:gg,meshphong_frag:xg,meshphysical_vert:vg,meshphysical_frag:_g,meshtoon_vert:yg,meshtoon_frag:Mg,points_vert:bg,points_frag:Sg,shadow_vert:wg,shadow_frag:Tg,sprite_vert:Eg,sprite_frag:Ag},mt={common:{diffuse:{value:new nt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Lt},alphaMap:{value:null},alphaMapTransform:{value:new Lt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Lt}},envmap:{envMap:{value:null},envMapRotation:{value:new Lt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Lt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Lt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Lt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Lt},normalScale:{value:new ht(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Lt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Lt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Lt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Lt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new nt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new nt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Lt},alphaTest:{value:0},uvTransform:{value:new Lt}},sprite:{diffuse:{value:new nt(16777215)},opacity:{value:1},center:{value:new ht(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Lt},alphaMap:{value:null},alphaMapTransform:{value:new Lt},alphaTest:{value:0}}},Xi={basic:{uniforms:We([mt.common,mt.specularmap,mt.envmap,mt.aomap,mt.lightmap,mt.fog]),vertexShader:zt.meshbasic_vert,fragmentShader:zt.meshbasic_frag},lambert:{uniforms:We([mt.common,mt.specularmap,mt.envmap,mt.aomap,mt.lightmap,mt.emissivemap,mt.bumpmap,mt.normalmap,mt.displacementmap,mt.fog,mt.lights,{emissive:{value:new nt(0)},envMapIntensity:{value:1}}]),vertexShader:zt.meshlambert_vert,fragmentShader:zt.meshlambert_frag},phong:{uniforms:We([mt.common,mt.specularmap,mt.envmap,mt.aomap,mt.lightmap,mt.emissivemap,mt.bumpmap,mt.normalmap,mt.displacementmap,mt.fog,mt.lights,{emissive:{value:new nt(0)},specular:{value:new nt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:zt.meshphong_vert,fragmentShader:zt.meshphong_frag},standard:{uniforms:We([mt.common,mt.envmap,mt.aomap,mt.lightmap,mt.emissivemap,mt.bumpmap,mt.normalmap,mt.displacementmap,mt.roughnessmap,mt.metalnessmap,mt.fog,mt.lights,{emissive:{value:new nt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:zt.meshphysical_vert,fragmentShader:zt.meshphysical_frag},toon:{uniforms:We([mt.common,mt.aomap,mt.lightmap,mt.emissivemap,mt.bumpmap,mt.normalmap,mt.displacementmap,mt.gradientmap,mt.fog,mt.lights,{emissive:{value:new nt(0)}}]),vertexShader:zt.meshtoon_vert,fragmentShader:zt.meshtoon_frag},matcap:{uniforms:We([mt.common,mt.bumpmap,mt.normalmap,mt.displacementmap,mt.fog,{matcap:{value:null}}]),vertexShader:zt.meshmatcap_vert,fragmentShader:zt.meshmatcap_frag},points:{uniforms:We([mt.points,mt.fog]),vertexShader:zt.points_vert,fragmentShader:zt.points_frag},dashed:{uniforms:We([mt.common,mt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:zt.linedashed_vert,fragmentShader:zt.linedashed_frag},depth:{uniforms:We([mt.common,mt.displacementmap]),vertexShader:zt.depth_vert,fragmentShader:zt.depth_frag},normal:{uniforms:We([mt.common,mt.bumpmap,mt.normalmap,mt.displacementmap,{opacity:{value:1}}]),vertexShader:zt.meshnormal_vert,fragmentShader:zt.meshnormal_frag},sprite:{uniforms:We([mt.sprite,mt.fog]),vertexShader:zt.sprite_vert,fragmentShader:zt.sprite_frag},background:{uniforms:{uvTransform:{value:new Lt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:zt.background_vert,fragmentShader:zt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Lt}},vertexShader:zt.backgroundCube_vert,fragmentShader:zt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:zt.cube_vert,fragmentShader:zt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:zt.equirect_vert,fragmentShader:zt.equirect_frag},distance:{uniforms:We([mt.common,mt.displacementmap,{referencePosition:{value:new I},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:zt.distance_vert,fragmentShader:zt.distance_frag},shadow:{uniforms:We([mt.lights,mt.fog,{color:{value:new nt(0)},opacity:{value:1}}]),vertexShader:zt.shadow_vert,fragmentShader:zt.shadow_frag}};Xi.physical={uniforms:We([Xi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Lt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Lt},clearcoatNormalScale:{value:new ht(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Lt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Lt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Lt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Lt},sheen:{value:0},sheenColor:{value:new nt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Lt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Lt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Lt},transmissionSamplerSize:{value:new ht},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Lt},attenuationDistance:{value:0},attenuationColor:{value:new nt(0)},specularColor:{value:new nt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Lt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Lt},anisotropyVector:{value:new ht},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Lt}}]),vertexShader:zt.meshphysical_vert,fragmentShader:zt.meshphysical_frag};var bl={r:0,b:0,g:0},Rg=new Zt,$d=new Lt;$d.set(-1,0,0,0,1,0,0,0,1);function Cg(s,t,e,i,n,r){let a=new nt(0),o=n===!0?0:1,l,c,h=null,u=0,d=null;function f(y){let M=y.isScene===!0?y.background:null;if(M&&M.isTexture){let v=y.backgroundBlurriness>0;M=t.get(M,v)}return M}function m(y){let M=!1,v=f(y);v===null?p(a,o):v&&v.isColor&&(p(v,1),M=!0);let w=s.xr.getEnvironmentBlendMode();w==="additive"?e.buffers.color.setClear(0,0,0,1,r):w==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(s.autoClear||M)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function _(y,M){let v=f(M);v&&v.isCubeTexture?(c===void 0&&(c=new $t(new bi(1,1,1),new oe({name:"BackgroundCubeMaterial",uniforms:os(Xi.backgroundCube.uniforms),vertexShader:Xi.backgroundCube.vertexShader,fragmentShader:Xi.backgroundCube.fragmentShader,side:Fe,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(w,S,x){this.matrixWorld.copyPosition(x.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=v,c.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Rg.makeRotationFromEuler(M.backgroundRotation)).transpose(),v.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply($d),c.material.toneMapped=Vt.getTransfer(v.colorSpace)!==Kt,(h!==v||u!==v.version||d!==s.toneMapping)&&(c.material.needsUpdate=!0,h=v,u=v.version,d=s.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null)):v&&v.isTexture&&(l===void 0&&(l=new $t(new Si(2,2),new oe({name:"BackgroundMaterial",uniforms:os(Xi.background.uniforms),vertexShader:Xi.background.vertexShader,fragmentShader:Xi.background.fragmentShader,side:Fn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=v,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.toneMapped=Vt.getTransfer(v.colorSpace)!==Kt,v.matrixAutoUpdate===!0&&v.updateMatrix(),l.material.uniforms.uvTransform.value.copy(v.matrix),(h!==v||u!==v.version||d!==s.toneMapping)&&(l.material.needsUpdate=!0,h=v,u=v.version,d=s.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}function p(y,M){y.getRGB(bl,rh(s)),e.buffers.color.setClear(bl.r,bl.g,bl.b,M,r)}function g(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(y,M=1){a.set(y),o=M,p(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(y){o=y,p(a,o)},render:m,addToRenderList:_,dispose:g}}function Pg(s,t){let e=s.getParameter(s.MAX_VERTEX_ATTRIBS),i={},n=d(null),r=n,a=!1;function o(P,U,z,L,H){let X=!1,V=u(P,L,z,U);r!==V&&(r=V,c(r.object)),X=f(P,L,z,H),X&&m(P,L,z,H),H!==null&&t.update(H,s.ELEMENT_ARRAY_BUFFER),(X||a)&&(a=!1,v(P,U,z,L),H!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(H).buffer))}function l(){return s.createVertexArray()}function c(P){return s.bindVertexArray(P)}function h(P){return s.deleteVertexArray(P)}function u(P,U,z,L){let H=L.wireframe===!0,X=i[U.id];X===void 0&&(X={},i[U.id]=X);let V=P.isInstancedMesh===!0?P.id:0,tt=X[V];tt===void 0&&(tt={},X[V]=tt);let W=tt[z.id];W===void 0&&(W={},tt[z.id]=W);let j=W[H];return j===void 0&&(j=d(l()),W[H]=j),j}function d(P){let U=[],z=[],L=[];for(let H=0;H<e;H++)U[H]=0,z[H]=0,L[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:U,enabledAttributes:z,attributeDivisors:L,object:P,attributes:{},index:null}}function f(P,U,z,L){let H=r.attributes,X=U.attributes,V=0,tt=z.getAttributes();for(let W in tt)if(tt[W].location>=0){let Q=H[W],St=X[W];if(St===void 0&&(W==="instanceMatrix"&&P.instanceMatrix&&(St=P.instanceMatrix),W==="instanceColor"&&P.instanceColor&&(St=P.instanceColor)),Q===void 0||Q.attribute!==St||St&&Q.data!==St.data)return!0;V++}return r.attributesNum!==V||r.index!==L}function m(P,U,z,L){let H={},X=U.attributes,V=0,tt=z.getAttributes();for(let W in tt)if(tt[W].location>=0){let Q=X[W];Q===void 0&&(W==="instanceMatrix"&&P.instanceMatrix&&(Q=P.instanceMatrix),W==="instanceColor"&&P.instanceColor&&(Q=P.instanceColor));let St={};St.attribute=Q,Q&&Q.data&&(St.data=Q.data),H[W]=St,V++}r.attributes=H,r.attributesNum=V,r.index=L}function _(){let P=r.newAttributes;for(let U=0,z=P.length;U<z;U++)P[U]=0}function p(P){g(P,0)}function g(P,U){let z=r.newAttributes,L=r.enabledAttributes,H=r.attributeDivisors;z[P]=1,L[P]===0&&(s.enableVertexAttribArray(P),L[P]=1),H[P]!==U&&(s.vertexAttribDivisor(P,U),H[P]=U)}function y(){let P=r.newAttributes,U=r.enabledAttributes;for(let z=0,L=U.length;z<L;z++)U[z]!==P[z]&&(s.disableVertexAttribArray(z),U[z]=0)}function M(P,U,z,L,H,X,V){V===!0?s.vertexAttribIPointer(P,U,z,H,X):s.vertexAttribPointer(P,U,z,L,H,X)}function v(P,U,z,L){_();let H=L.attributes,X=z.getAttributes(),V=U.defaultAttributeValues;for(let tt in X){let W=X[tt];if(W.location>=0){let j=H[tt];if(j===void 0&&(tt==="instanceMatrix"&&P.instanceMatrix&&(j=P.instanceMatrix),tt==="instanceColor"&&P.instanceColor&&(j=P.instanceColor)),j!==void 0){let Q=j.normalized,St=j.itemSize,Nt=t.get(j);if(Nt===void 0)continue;let Z=Nt.buffer,gt=Nt.type,yt=Nt.bytesPerElement,At=gt===s.INT||gt===s.UNSIGNED_INT||j.gpuType===Bo;if(j.isInterleavedBufferAttribute){let xt=j.data,Ft=xt.isInterleavedBuffer===!0?xt.stride:xt.itemSize,ve=j.offset;if(xt.isInstancedInterleavedBuffer||xt.isInstancedBufferAttribute){for(let Pt=0;Pt<W.locationSize;Pt++)g(W.location+Pt,xt.meshPerAttribute);P.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=xt.meshPerAttribute*xt.count)}else for(let Pt=0;Pt<W.locationSize;Pt++)p(W.location+Pt);s.bindBuffer(s.ARRAY_BUFFER,Z);for(let Pt=0;Pt<W.locationSize;Pt++)M(W.location+Pt,St/W.locationSize,gt,Q,Ft*yt,(ve+St/W.locationSize*Pt)*yt,At)}else{if(j.isInstancedBufferAttribute){for(let xt=0;xt<W.locationSize;xt++)g(W.location+xt,j.meshPerAttribute);P.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let xt=0;xt<W.locationSize;xt++)p(W.location+xt);s.bindBuffer(s.ARRAY_BUFFER,Z);for(let xt=0;xt<W.locationSize;xt++)M(W.location+xt,St/W.locationSize,gt,Q,St*yt,St/W.locationSize*xt*yt,At)}}else if(V!==void 0){let Q=V[tt];if(Q!==void 0)switch(Q.length){case 2:s.vertexAttrib2fv(W.location,Q);break;case 3:s.vertexAttrib3fv(W.location,Q);break;case 4:s.vertexAttrib4fv(W.location,Q);break;default:s.vertexAttrib1fv(W.location,Q)}}}}y()}function w(){R();for(let P in i){let U=i[P];for(let z in U){let L=U[z];for(let H in L){let X=L[H];for(let V in X)h(X[V].object),delete X[V];delete L[H]}}delete i[P]}}function S(P){if(i[P.id]===void 0)return;let U=i[P.id];for(let z in U){let L=U[z];for(let H in L){let X=L[H];for(let V in X)h(X[V].object),delete X[V];delete L[H]}}delete i[P.id]}function x(P){for(let U in i){let z=i[U];for(let L in z){let H=z[L];if(H[P.id]===void 0)continue;let X=H[P.id];for(let V in X)h(X[V].object),delete X[V];delete H[P.id]}}}function b(P){for(let U in i){let z=i[U],L=P.isInstancedMesh===!0?P.id:0,H=z[L];if(H!==void 0){for(let X in H){let V=H[X];for(let tt in V)h(V[tt].object),delete V[tt];delete H[X]}delete z[L],Object.keys(z).length===0&&delete i[U]}}}function R(){E(),a=!0,r!==n&&(r=n,c(r.object))}function E(){n.geometry=null,n.program=null,n.wireframe=!1}return{setup:o,reset:R,resetDefaultState:E,dispose:w,releaseStatesOfGeometry:S,releaseStatesOfObject:b,releaseStatesOfProgram:x,initAttributes:_,enableAttribute:p,disableUnusedAttributes:y}}function Ig(s,t,e){let i;function n(l){i=l}function r(l,c){s.drawArrays(i,l,c),e.update(c,i,1)}function a(l,c,h){h!==0&&(s.drawArraysInstanced(i,l,c,h),e.update(c,i,h))}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];e.update(d,i,1)}this.setMode=n,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Lg(s,t,e,i){let n;function r(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){let x=t.get("EXT_texture_filter_anisotropic");n=s.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function a(x){return!(x!==Ui&&i.convert(x)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(x){let b=x===Oe&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(x!==ei&&x!==Ti&&!b&&i.convert(x)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function l(x){if(x==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";x="mediump"}return x==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(Ct("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&Ct("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&Ct("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),m=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=s.getParameter(s.MAX_TEXTURE_SIZE),p=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),g=s.getParameter(s.MAX_VERTEX_ATTRIBS),y=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),M=s.getParameter(s.MAX_VARYING_VECTORS),v=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),w=s.getParameter(s.MAX_SAMPLES),S=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:m,maxTextureSize:_,maxCubemapSize:p,maxAttributes:g,maxVertexUniforms:y,maxVaryings:M,maxFragmentUniforms:v,maxSamples:w,samples:S}}function Dg(s){let t=this,e=null,i=0,n=!1,r=!1,a=new Li,o=new Lt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||i!==0||n;return n=d,i=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){let m=u.clippingPlanes,_=u.clipIntersection,p=u.clipShadows,g=s.get(u);if(!n||m===null||m.length===0||r&&!p)r?h(null):c();else{let y=r?0:i,M=y*4,v=g.clippingState||null;l.value=v,v=h(m,d,M,f);for(let w=0;w!==M;++w)v[w]=e[w];g.clippingState=v,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(u,d,f,m){let _=u!==null?u.length:0,p=null;if(_!==0){if(p=l.value,m!==!0||p===null){let g=f+_*4,y=d.matrixWorldInverse;o.getNormalMatrix(y),(p===null||p.length<g)&&(p=new Float32Array(g));for(let M=0,v=f;M!==_;++M,v+=4)a.copy(u[M]).applyMatrix4(y,o),a.normal.toArray(p,v),p[v+3]=a.constant}l.value=p,l.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,p}}var ma=class extends we{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},n=[i,i,i,i,i,i];this.texture=new Lr(n),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},n=new bi(5,5,5),r=new oe({name:"CubemapFromEquirect",uniforms:os(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Fe,blending:cn});r.uniforms.tEquirect.value=e;let a=new $t(n,r),o=e.minFilter;return e.minFilter===hn&&(e.minFilter=$e),new Hs(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,i=!0,n=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,i,n);t.setRenderTarget(r)}},Ed=256,Ng=3,Ug=20,Zd=256,Jd=16,Fg=3,Og=new I,Bg=new nt,wl=class s{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Hs(1,10,null),this._boxMesh=new $t(new bi(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,i=.1,n=100,r={}){let{size:a=256,position:o=Og}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,m=l.autoClearStencil,_=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,_===null&&(t.background=l.getClearColor(Bg));let p=new Hs(i,n,h);return p.position.copy(o),p.update(l,t),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=m,t.background=_,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Cd(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Rd(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Ed,vd(t))}_fromTexture(t,e){t.mapping===ss||t.mapping===Gs?this._setSize(t.image.length===0?Ed:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let i=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(i),i}_allocateTarget(){let t=this._cubeSize,e=Ad(t,!1,!1),i=Math.log2(t)-Ng;for(let n=0;n<=i;n++)e.texture.mipmaps.push({width:t>>n,height:t>>n});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==e||t&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=Ad(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,i){let n=this._boxMesh,r=this._cubeCamera;n.material=i,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,n),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===ss||t.mapping===Gs?(this._cubemapMaterial===null&&(this._cubemapMaterial=Cd()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Rd()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=kg(),this._integrationMaterial=zg());let e=this._cubeSize,i=t.texture.mipmaps.length-1,n=this._ggxMaterial.uniforms;n.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Jd);for(let a=0;a<=i;a++){let o=s.lodToRoughness(a,i);if(a>i-Fg)r.roughness.value=o,this._renderCube(t,a,this._integrationMaterial);else{let l=o>0?Math.log2(e)+.5*Math.log2(6/(Zd*Math.pow(o,4)))+.5:0;n.roughness.value=o,n.lodBias.value=l,this._renderCube(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=Hg());let i=this._blurMaterial,n=i.uniforms,r=this._sourceTarget;n.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,n.envMap.value=r.texture,this._renderCube(t,0,i),n.envMap.value=t.texture,this._renderCube(r,0,i)}};function Ad(s,t,e){return new ma(s,{minFilter:hn,generateMipmaps:t,type:Oe,colorSpace:Mr,depthBuffer:e})}function ga(s,t,e){return new oe({name:s,uniforms:t,vertexShader:zt.cube_vert,fragmentShader:e,side:Fe,blending:cn,depthTest:!1,depthWrite:!1})}function kg(){return ga("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Zd}u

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
	`)}function zg(){return ga("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Jd}},`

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
	`)}function Hg(){return ga("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Ug}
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
	`)}function Rd(){return ga("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function Cd(){return ga("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Vg(s){let t=new WeakMap,e=new WeakMap,i=null;function n(d,f=!1){return d==null?null:f?a(d):r(d)}function r(d){if(d&&d.isTexture){let f=d.mapping;if(f===Uo||f===Fo)if(t.has(d)){let m=t.get(d).texture;return o(m,d.mapping)}else{let m=d.image;if(m&&m.height>0){let _=new ma(m.height);return _.fromEquirectangularTexture(s,d),t.set(d,_),d.addEventListener("dispose",c),o(_.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let f=d.mapping,m=f===Uo||f===Fo,_=f===ss||f===Gs;if(m||_){let p=e.get(d),g=p!==void 0?p.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==g)return i===null&&(i=new wl(s)),p=m?i.fromEquirectangular(d,p):i.fromCubemap(d,p),p.texture.pmremVersion=d.pmremVersion,e.set(d,p),p.texture;if(p!==void 0)return p.texture;{let y=d.image;return m&&y&&y.height>0||_&&y&&l(y)?(i===null&&(i=new wl(s)),p=m?i.fromEquirectangular(d):i.fromCubemap(d),p.texture.pmremVersion=d.pmremVersion,e.set(d,p),d.addEventListener("dispose",h),p.texture):null}}}return d}function o(d,f){return f===Uo?d.mapping=ss:f===Fo&&(d.mapping=Gs),d}function l(d){let f=0,m=6;for(let _=0;_<m;_++)d[_]!==void 0&&f++;return f===m}function c(d){let f=d.target;f.removeEventListener("dispose",c);let m=t.get(f);m!==void 0&&(t.delete(f),m.dispose())}function h(d){let f=d.target;f.removeEventListener("dispose",h);let m=e.get(f);m!==void 0&&(e.delete(f),m.dispose())}function u(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:n,dispose:u}}function Gg(s){let t={};function e(i){if(t[i]!==void 0)return t[i];let n=s.getExtension(i);return t[i]=n,n}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let n=e(i);return n===null&&xr("WebGLRenderer: "+i+" extension not supported."),n}}}function Wg(s,t,e,i){let n={},r=new WeakMap,a=new FinalizationRegistry(m=>delete n[m]);function o(m){l(m.target)}function l(m){m.index!==null&&t.remove(m.index);for(let p in m.attributes)t.remove(m.attributes[p]);m.removeEventListener("dispose",o),delete n[m.id],a.unregister(m);let _=r.get(m);_&&(t.remove(_),r.delete(m)),i.releaseStatesOfGeometry(m),m.isInstancedBufferGeometry===!0&&delete m._maxInstanceCount,e.memory.geometries--}function c(m,_){return n[_.id]!==void 0||(_.addEventListener("dispose",o),n[_.id]=new WeakRef(_),a.register(_,_.id,_),e.memory.geometries++),_}function h(m){let _=m.attributes;for(let p in _)t.update(_[p],s.ARRAY_BUFFER)}function u(m){let _=m.index,p=m.attributes.position,g=0;if(p===void 0)return;let y=_!==null?_.array.length:p.array.length/3-1,M=p.count>=65535?Cr:Rr,v=new M(Math.ceil(y/3)*6,1),w=v.array;if(_!==null){let x=_.array;g=_.version;for(let b=0,R=0;b<y;b+=3){let E=x[b+0],P=x[b+1],U=x[b+2];w[R++]=E,w[R++]=P,w[R++]=P,w[R++]=U,w[R++]=U,w[R++]=E}}else{g=p.version;for(let x=0,b=0;x<y;x+=3){let R=x+0,E=x+1,P=x+2;w[b++]=R,w[b++]=E,w[b++]=E,w[b++]=P,w[b++]=P,w[b++]=R}}v.version=g;let S=r.get(m);S&&t.remove(S),r.set(m,v)}function d(m){let _=r.get(m);if(_){let p=m.index;p!==null&&_.version<p.version&&u(m)}else u(m);return r.get(m)}function f(){for(let m in n){let _=n[m].deref();_!==void 0&&l(_)}}return{get:c,update:h,getWireframeAttribute:d,dispose:f}}function Xg(s,t,e){let i;function n(u){i=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,d){s.drawElements(i,d,r,u*a),e.update(d,i,1)}function c(u,d,f){f!==0&&(s.drawElementsInstanced(i,d,r,u*a,f),e.update(d,i,f))}function h(u,d,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,u,0,f);let _=0;for(let p=0;p<f;p++)_+=d[p];e.update(_,i,1)}this.setMode=n,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function qg(s){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:It("WebGLInfo: Unknown draw mode:",a);break}}function n(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:n,update:i}}function Yg(s,t,e){let i=new WeakMap,n=new he;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=i.get(o);if(d===void 0||d.count!==u){let R=function(){x.dispose(),i.delete(o),o.removeEventListener("dispose",R)};d!==void 0&&d.texture.dispose();let f=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,_=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],y=o.morphAttributes.color||[],M=0;f===!0&&(M=1),m===!0&&(M=2),_===!0&&(M=3);let v=o.attributes.position.count*M,w=1;v>t.maxTextureSize&&(w=Math.ceil(v/t.maxTextureSize),v=t.maxTextureSize);let S=new Float32Array(v*w*4*u),x=new wr(S,v,w,u);x.type=Ti,x.needsUpdate=!0;let b=M*4;for(let E=0;E<u;E++){let P=p[E],U=g[E],z=y[E],L=v*w*4*E;for(let H=0;H<P.count;H++){let X=H*b;f===!0&&(n.fromBufferAttribute(P,H),S[L+X+0]=n.x,S[L+X+1]=n.y,S[L+X+2]=n.z,S[L+X+3]=0),m===!0&&(n.fromBufferAttribute(U,H),S[L+X+4]=n.x,S[L+X+5]=n.y,S[L+X+6]=n.z,S[L+X+7]=0),_===!0&&(n.fromBufferAttribute(z,H),S[L+X+8]=n.x,S[L+X+9]=n.y,S[L+X+10]=n.z,S[L+X+11]=z.itemSize===4?n.w:1)}}d={count:u,texture:x,size:new ht(v,w)},i.set(o,d),o.addEventListener("dispose",R)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let f=0;for(let _=0;_<c.length;_++)f+=c[_];let m=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(s,"morphTargetBaseInfluence",m),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",d.size)}return{update:r}}function $g(s,t,e,i,n){let r=new WeakMap;function a(c){let h=n.render.frame,u=c.geometry,d=t.get(c,u);if(r.get(d)!==h&&(t.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,s.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return d}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}var Zg={[ta]:"LINEAR_TONE_MAPPING",[ea]:"REINHARD_TONE_MAPPING",[ia]:"CINEON_TONE_MAPPING",[ns]:"ACES_FILMIC_TONE_MAPPING",[sa]:"AGX_TONE_MAPPING",[ra]:"NEUTRAL_TONE_MAPPING",[na]:"CUSTOM_TONE_MAPPING"};function Jg(s,t,e,i,n,r){let a=new we(t,e,{type:s,depthBuffer:n,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new ae;h.setAttribute("position",new Ht([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Ht([0,2,0,0,2,0],2));let u=new ks({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new $t(h,u),f=new es(-1,1,1,-1,0,1),m=null,_=null,p=!1,g,y=null,M=[],v=!1;this.setSize=function(w,S){a.setSize(w,S),o!==null&&o.setSize(w,S),l!==null&&l.setSize(w,S);for(let x=0;x<M.length;x++){let b=M[x];b.setSize&&b.setSize(w,S)}},this.setEffects=function(w){M=w,v=M.length>0&&M[0].isRenderPass===!0;let S=a.width,x=a.height;M.length>0&&o===null&&(o=new we(S,x,{type:Oe,depthBuffer:!1,stencilBuffer:!1}),l=new we(S,x,{type:Oe,depthBuffer:!1,stencilBuffer:!1}));let b=n===!0&&M.some(R=>R.needsDepthTexture===!0);b!==(a.depthTexture!==null)&&(b===!0&&c===null&&(c=new ln(S,x),r===!0&&(c.format=un,c.type=rs)),a.dispose(),a.depthTexture=b?c:null,a.resolveDepthBuffer=b,a.storeMultisampledDepthBuffer=b);for(let R=0;R<M.length;R++){let E=M[R];E.setSize&&E.setSize(S,x),b&&E.needsDepthTexture===!0&&E.setDepthTexture&&E.setDepthTexture(c)}},this.begin=function(w,S){if(p||w.toneMapping===Gi&&M.length===0)return!1;if(y=S,S!==null){let x=S.width,b=S.height;(a.width!==x||a.height!==b)&&this.setSize(x,b)}return v===!1&&w.setRenderTarget(a),g=w.toneMapping,w.toneMapping=Gi,!0},this.hasRenderPass=function(){return v},this.end=function(w,S){w.toneMapping=g,p=!0;let x=a,b=o;for(let R=0;R<M.length;R++){let E=M[R];E.enabled!==!1&&(E.render(w,b,x,S),E.needsSwap!==!1&&(x=b,b=b===o?l:o))}if(m!==w.outputColorSpace||_!==w.toneMapping){m=w.outputColorSpace,_=w.toneMapping,u.defines={},Vt.getTransfer(m)===Kt&&(u.defines.SRGB_TRANSFER="");let R=Zg[_];R&&(u.defines[R]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=x.texture,w.setRenderTarget(y),w.render(d,f),y=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}var Kd=new Je,jd=new ln(1,1),Qd=new Nr(1),tf=new wr,ef=new mo,nf=new Lr,Pd=[],Id=[],Ld=new Float32Array(16),Dd=new Float32Array(9),Nd=new Float32Array(4);function Ys(s,t,e){let i=s[0];if(i<=0||i>0)return s;let n=t*e,r=Pd[n];if(r===void 0&&(r=new Float32Array(n),Pd[n]=r),t!==0){i.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function Ee(s,t){if(s.length!==t.length)return!1;for(let e=0,i=s.length;e<i;e++)if(s[e]!==t[e])return!1;return!0}function Ae(s,t){for(let e=0,i=t.length;e<i;e++)s[e]=t[e]}function El(s,t){let e=Id[t];e===void 0&&(e=new Int32Array(t),Id[t]=e);for(let i=0;i!==t;++i)e[i]=s.allocateTextureUnit();return e}function Kg(s,t){let e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function jg(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ee(e,t))return;s.uniform2fv(this.addr,t),Ae(e,t)}}function Qg(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ee(e,t))return;s.uniform3fv(this.addr,t),Ae(e,t)}}function tx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ee(e,t))return;s.uniform4fv(this.addr,t),Ae(e,t)}}function ex(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(Ee(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Ae(e,t)}else{if(Ee(e,i))return;Nd.set(i),s.uniformMatrix2fv(this.addr,!1,Nd),Ae(e,i)}}function ix(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(Ee(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Ae(e,t)}else{if(Ee(e,i))return;Dd.set(i),s.uniformMatrix3fv(this.addr,!1,Dd),Ae(e,i)}}function nx(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(Ee(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Ae(e,t)}else{if(Ee(e,i))return;Ld.set(i),s.uniformMatrix4fv(this.addr,!1,Ld),Ae(e,i)}}function sx(s,t){let e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function rx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ee(e,t))return;s.uniform2iv(this.addr,t),Ae(e,t)}}function ax(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ee(e,t))return;s.uniform3iv(this.addr,t),Ae(e,t)}}function ox(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ee(e,t))return;s.uniform4iv(this.addr,t),Ae(e,t)}}function lx(s,t){let e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function cx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ee(e,t))return;s.uniform2uiv(this.addr,t),Ae(e,t)}}function hx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ee(e,t))return;s.uniform3uiv(this.addr,t),Ae(e,t)}}function ux(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ee(e,t))return;s.uniform4uiv(this.addr,t),Ae(e,t)}}function Al(s){return s.version===0&&(s.compareFunction=th,s.needsUpdate=!0),s}function dx(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_2D_SHADOW?r=Al(jd):r=Kd,e.setTexture2D(t||r,n)}function fx(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture3D(t||ef,n)}function px(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=Al(Qd):r=nf,e.setTextureCube(t||r,n)}function mx(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture2DArray(t||tf,n)}function gx(s){switch(s){case 5126:return Kg;case 35664:return jg;case 35665:return Qg;case 35666:return tx;case 35674:return ex;case 35675:return ix;case 35676:return nx;case 5124:case 35670:return sx;case 35667:case 35671:return rx;case 35668:case 35672:return ax;case 35669:case 35673:return ox;case 5125:return lx;case 36294:return cx;case 36295:return hx;case 36296:return ux;case 35678:case 36198:case 36298:case 36306:case 35682:return dx;case 35679:case 36299:case 36307:return fx;case 35680:case 36300:case 36308:case 36293:return px;case 36289:case 36303:case 36311:case 36292:return mx}}function xx(s,t){s.uniform1fv(this.addr,t)}function vx(s,t){let e=Ys(t,this.size,2);s.uniform2fv(this.addr,e)}function _x(s,t){let e=Ys(t,this.size,3);s.uniform3fv(this.addr,e)}function yx(s,t){let e=Ys(t,this.size,4);s.uniform4fv(this.addr,e)}function Mx(s,t){let e=Ys(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function bx(s,t){let e=Ys(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function Sx(s,t){let e=Ys(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function wx(s,t){s.uniform1iv(this.addr,t)}function Tx(s,t){s.uniform2iv(this.addr,t)}function Ex(s,t){s.uniform3iv(this.addr,t)}function Ax(s,t){s.uniform4iv(this.addr,t)}function Rx(s,t){s.uniform1uiv(this.addr,t)}function Cx(s,t){s.uniform2uiv(this.addr,t)}function Px(s,t){s.uniform3uiv(this.addr,t)}function Ix(s,t){s.uniform4uiv(this.addr,t)}function Lx(s,t,e){let i=this.cache,n=t.length,r=El(e,n);Ee(i,r)||(s.uniform1iv(this.addr,r),Ae(i,r));let a;this.type===s.SAMPLER_2D_SHADOW?a=Al(jd):a=Kd;for(let o=0;o!==n;++o)e.setTexture2D(t[o]||a,r[o])}function Dx(s,t,e){let i=this.cache,n=t.length,r=El(e,n);Ee(i,r)||(s.uniform1iv(this.addr,r),Ae(i,r));for(let a=0;a!==n;++a)e.setTexture3D(t[a]||ef,r[a])}function Nx(s,t,e){let i=this.cache,n=t.length,r=El(e,n);Ee(i,r)||(s.uniform1iv(this.addr,r),Ae(i,r));let a;this.type===s.SAMPLER_CUBE_SHADOW?a=Al(Qd):a=nf;for(let o=0;o!==n;++o)e.setTextureCube(t[o]||a,r[o])}function Ux(s,t,e){let i=this.cache,n=t.length,r=El(e,n);Ee(i,r)||(s.uniform1iv(this.addr,r),Ae(i,r));for(let a=0;a!==n;++a)e.setTexture2DArray(t[a]||tf,r[a])}function Fx(s){switch(s){case 5126:return xx;case 35664:return vx;case 35665:return _x;case 35666:return yx;case 35674:return Mx;case 35675:return bx;case 35676:return Sx;case 5124:case 35670:return wx;case 35667:case 35671:return Tx;case 35668:case 35672:return Ex;case 35669:case 35673:return Ax;case 5125:return Rx;case 36294:return Cx;case 36295:return Px;case 36296:return Ix;case 35678:case 36198:case 36298:case 36306:case 35682:return Lx;case 35679:case 36299:case 36307:return Dx;case 35680:case 36300:case 36308:case 36293:return Nx;case 36289:case 36303:case 36311:case 36292:return Ux}}var uh=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=gx(e.type)}},dh=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Fx(e.type)}},fh=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let n=this.seq;for(let r=0,a=n.length;r!==a;++r){let o=n[r];o.setValue(t,e[o.id],i)}}},ch=/(\w+)(\])?(\[|\.)?/g;function Ud(s,t){s.seq.push(t),s.map[t.id]=t}function Ox(s,t,e){let i=s.name,n=i.length;for(ch.lastIndex=0;;){let r=ch.exec(i),a=ch.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===n){Ud(e,c===void 0?new uh(o,s,t):new dh(o,s,t));break}else{let u=e.map[o];u===void 0&&(u=new fh(o),Ud(e,u)),e=u}}}var qs=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);Ox(o,l,this)}let n=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?n.push(a):r.push(a);n.length>0&&(this.seq=n.concat(r))}setValue(t,e,i,n){let r=this.map[e];r!==void 0&&r.setValue(t,i,n)}setOptional(t,e,i){let n=e[i];n!==void 0&&this.setValue(t,i,n)}static upload(t,e,i,n){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,n)}}static seqWithValue(t,e){let i=[];for(let n=0,r=t.length;n!==r;++n){let a=t[n];a.id in e&&i.push(a)}return i}};function Fd(s,t,e){let i=s.createShader(t);return s.shaderSource(i,e),s.compileShader(i),i}var Bx=37297,kx=0;function zx(s,t){let e=s.split(`
`),i=[],n=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=n;a<r;a++){let o=a+1;i.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return i.join(`
`)}var Od=new Lt;function Hx(s){Vt._getMatrix(Od,Vt.workingColorSpace,s);let t=`mat3( ${Od.elements.map(e=>e.toFixed(4))} )`;switch(Vt.getTransfer(s)){case br:return[t,"LinearTransferOETF"];case Kt:return[t,"sRGBTransferOETF"];default:return Ct("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function Bd(s,t,e){let i=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+zx(s.getShaderSource(t),o)}else return r}function Vx(s,t){let e=Hx(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Gx={[ta]:"Linear",[ea]:"Reinhard",[ia]:"Cineon",[ns]:"ACESFilmic",[sa]:"AgX",[ra]:"Neutral",[na]:"Custom"};function Wx(s,t){let e=Gx[t];return e===void 0?(Ct("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Sl=new I;function Xx(){Vt.getLuminanceCoefficients(Sl);let s=Sl.x.toFixed(4),t=Sl.y.toFixed(4),e=Sl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function qx(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(pa).join(`
`)}function Yx(s){let t=[];for(let e in s){let i=s[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function $x(s,t){let e={},i=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let n=0;n<i;n++){let r=s.getActiveAttrib(t,n),a=r.name,o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function pa(s){return s!==""}function kd(s,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function zd(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Zx=/^[ \t]*#include +<([\w\d./]+)>/gm;function ph(s){return s.replace(Zx,Jx)}function Jx(s,t){let e=zt[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return ph(e)}var Kx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Hd(s){return s.replace(Kx,jx)}function jx(s,t,e,i){let n="";for(let r=parseInt(t);r<parseInt(e);r++)n+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return n}function Vd(s){let t=`precision ${s.precision} float;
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
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var Qx={[Qr]:"SHADOWMAP_TYPE_PCF",[Vs]:"SHADOWMAP_TYPE_VSM"};function tv(s){return Qx[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var ev={[Gs]:"ENVMAP_MODE_REFRACTION"};function iv(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":ev[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}var nv={[Wc]:"ENVMAP_BLENDING_MULTIPLY",[id]:"ENVMAP_BLENDING_MIX",[nd]:"ENVMAP_BLENDING_ADD"};function sv(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":nv[s.combine]||"ENVMAP_BLENDING_NONE"}function rv(s,t,e,i){let n=s.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=tv(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=iv(e),u=sv(e),d=qx(e),f=Yx(r),m=n.createProgram(),_,p,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(_=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(pa).join(`
`),_.length>0&&(_+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(pa).join(`
`),p.length>0&&(p+=`
`)):(_=[Vd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(pa).join(`
`),p=[Vd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Gi?"#define TONE_MAPPING":"",e.toneMapping!==Gi?zt.tonemapping_pars_fragment:"",e.toneMapping!==Gi?Wx("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",zt.colorspace_pars_fragment,Vx("linearToOutputTexel",e.outputColorSpace),Xx(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(pa).join(`
`)),a=ph(a),a=kd(a,e),a=zd(a,e),o=ph(o),o=kd(o,e),o=zd(o,e),a=Hd(a),o=Hd(o),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,_=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+_,p=["#define varying in",e.glslVersion===eh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===eh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let y=g+_+a,M=g+p+o,v=Fd(n,n.VERTEX_SHADER,y),w=Fd(n,n.FRAGMENT_SHADER,M);n.attachShader(m,v),n.attachShader(m,w),e.index0AttributeName!==void 0?n.bindAttribLocation(m,0,e.index0AttributeName):e.hasPositionAttribute===!0&&n.bindAttribLocation(m,0,"position"),n.linkProgram(m);function S(E){if(s.debug.checkShaderErrors){let P=n.getProgramInfoLog(m)||"",U=n.getShaderInfoLog(v)||"",z=n.getShaderInfoLog(w)||"",L=P.trim(),H=U.trim(),X=z.trim(),V=!0,tt=!0;if(n.getProgramParameter(m,n.LINK_STATUS)===!1)if(V=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(n,m,v,w);else{let W=Bd(n,v,"vertex"),j=Bd(n,w,"fragment");It("WebGLProgram: Shader Error "+n.getError()+" - VALIDATE_STATUS "+n.getProgramParameter(m,n.VALIDATE_STATUS)+`

Material Name: `+E.name+`
Material Type: `+E.type+`

Program Info Log: `+L+`
`+W+`
`+j)}else L!==""?Ct("WebGLProgram: Program Info Log:",L):(H===""||X==="")&&(tt=!1);tt&&(E.diagnostics={runnable:V,programLog:L,vertexShader:{log:H,prefix:_},fragmentShader:{log:X,prefix:p}})}n.deleteShader(v),n.deleteShader(w),x=new qs(n,m),b=$x(n,m)}let x;this.getUniforms=function(){return x===void 0&&S(this),x};let b;this.getAttributes=function(){return b===void 0&&S(this),b};let R=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return R===!1&&(R=n.getProgramParameter(m,Bx)),R},this.destroy=function(){i.releaseStatesOfProgram(this),n.deleteProgram(m),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=kx++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=v,this.fragmentShader=w,this}var av=0,mh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){let n=this._getShaderCacheForMaterial(t);return n.has(e)===!1&&(n.add(e),e.usedTimes++),n.has(i)===!1&&(n.add(i),i.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new gh(t),e.set(t,i)),i}},gh=class{constructor(t){this.id=av++,this.code=t,this.usedTimes=0}};function ov(s){return s===Bn||s===ua||s===da}function lv(s,t,e,i,n,r){let a=new Tr,o=new mh,l=new Set,c=[],h=new Map,u=i.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(x){return l.add(x),x===0?"uv":`uv${x}`}function m(x,b,R,E,P,U){let z=E.fog,L=P.geometry,H=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?E.environment:null,X=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,V=t.get(x.envMap||H,X),tt=d[x.type],W=i.precision;x.precision!==null&&(W=i.getMaxPrecision(x.precision),W!==x.precision&&Ct("WebGLProgram.getParameters:",x.precision,"not supported, using",W,"instead."));let j=L.morphAttributes.position||L.morphAttributes.normal||L.morphAttributes.color,Q=j!==void 0?j.length:0,St=0;L.morphAttributes.position!==void 0&&(St=1),L.morphAttributes.normal!==void 0&&(St=2),L.morphAttributes.color!==void 0&&(St=3);let Nt,Z,gt,yt;if(tt){let pt=Xi[tt];Nt=pt.vertexShader,Z=pt.fragmentShader}else{Nt=x.vertexShader,Z=x.fragmentShader;let pt=o.getVertexShaderStage(x),te=o.getFragmentShaderStage(x);o.update(x,pt,te),gt=pt.id,yt=te.id}let At=s.getRenderTarget(),xt=s.state.buffers.depth.getReversed(),Ft=P.isInstancedMesh===!0,ve=P.isBatchedMesh===!0,Pt=!!x.map,Qt=!!x.matcap,ie=!!V,Xt=ie&&V.isPMREMTexture===!0,Ne=!!x.aoMap,be=!!x.lightMap,Qe=!!x.bumpMap&&x.wireframe===!1,de=!!x.normalMap,Bi=!!x.displacementMap,Re=!!x.emissiveMap,pi=!!x.metalnessMap,mi=!!x.roughnessMap,gi=x.anisotropy>0,F=x.clearcoat>0,xi=x.diffuseRoughness>0,le=x.dispersion>0,ce=x.retroreflectivity>0,ft=x.iridescence>0,Se=x.sheen>0,Rt=x.transmission>0,Dt=gi&&!!x.anisotropyMap,C=F&&!!x.clearcoatMap,T=F&&!!x.clearcoatNormalMap,B=F&&!!x.clearcoatRoughnessMap,et=xi&&!!x.diffuseRoughnessMap,K=ft&&!!x.iridescenceMap,rt=ft&&!!x.iridescenceThicknessMap,ut=Se&&!!x.sheenColorMap,Y=Se&&!!x.sheenRoughnessMap,$=!!x.specularMap,ot=!!x.specularColorMap,D=!!x.specularIntensityMap,J=Rt&&!!x.transmissionMap,q=Rt&&!!x.thicknessMap,lt=!!x.gradientMap,st=!!x.alphaMap,at=x.alphaTest>0,Tt=!!x.alphaHash,kt=!!x.extensions,it=Gi;x.toneMapped&&(At===null||At.isXRRenderTarget===!0)&&(it=s.toneMapping);let Et=Xt?V.isCompressedCubeTexture?V.image[0].mipmaps:V.mipmaps:null,Ot={shaderID:tt,shaderType:x.type,shaderName:x.name,vertexShader:Nt,fragmentShader:Z,defines:x.defines,customVertexShaderID:gt,customFragmentShaderID:yt,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:W,batching:ve,batchingColor:ve&&P._colorsTexture!==null,instancing:Ft,instancingColor:Ft&&P.instanceColor!==null,instancingMorph:Ft&&P.morphTexture!==null,outputColorSpace:At===null?s.outputColorSpace:At.isXRRenderTarget===!0?At.texture.colorSpace:Vt.workingColorSpace,alphaToCoverage:!!x.alphaToCoverage,map:Pt,matcap:Qt,envMap:ie,envMapMode:ie&&V.mapping,envMapPMREM:Xt,envMapMaxLod:Xt?Et.length-1:null,envMapSize:Xt?Et[0].width:null,aoMap:Ne,lightMap:be,bumpMap:Qe,normalMap:de,displacementMap:Bi,emissiveMap:Re,normalMapObjectSpace:de&&x.normalMapType===ad,normalMapTangentSpace:de&&x.normalMapType===Ml,packedNormalMap:de&&x.normalMapType===Ml&&ov(x.normalMap.format),metalnessMap:pi,roughnessMap:mi,anisotropy:gi,anisotropyMap:Dt,clearcoat:F,clearcoatMap:C,clearcoatNormalMap:T,clearcoatRoughnessMap:B,diffuseRoughness:xi,diffuseRoughnessMap:et,dispersion:le,retroreflection:ce,iridescence:ft,iridescenceMap:K,iridescenceThicknessMap:rt,sheen:Se,sheenColorMap:ut,sheenRoughnessMap:Y,specularMap:$,specularColorMap:ot,specularIntensityMap:D,transmission:Rt,transmissionMap:J,thicknessMap:q,gradientMap:lt,opaque:x.transparent===!1&&x.blending===On&&x.alphaToCoverage===!1,alphaMap:st,alphaTest:at,alphaHash:Tt,combine:x.combine,mapUv:Pt&&f(x.map.channel),aoMapUv:Ne&&f(x.aoMap.channel),lightMapUv:be&&f(x.lightMap.channel),bumpMapUv:Qe&&f(x.bumpMap.channel),normalMapUv:de&&f(x.normalMap.channel),displacementMapUv:Bi&&f(x.displacementMap.channel),emissiveMapUv:Re&&f(x.emissiveMap.channel),metalnessMapUv:pi&&f(x.metalnessMap.channel),roughnessMapUv:mi&&f(x.roughnessMap.channel),anisotropyMapUv:Dt&&f(x.anisotropyMap.channel),clearcoatMapUv:C&&f(x.clearcoatMap.channel),clearcoatNormalMapUv:T&&f(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:B&&f(x.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:et&&f(x.diffuseRoughnessMap.channel),iridescenceMapUv:K&&f(x.iridescenceMap.channel),iridescenceThicknessMapUv:rt&&f(x.iridescenceThicknessMap.channel),sheenColorMapUv:ut&&f(x.sheenColorMap.channel),sheenRoughnessMapUv:Y&&f(x.sheenRoughnessMap.channel),specularMapUv:$&&f(x.specularMap.channel),specularColorMapUv:ot&&f(x.specularColorMap.channel),specularIntensityMapUv:D&&f(x.specularIntensityMap.channel),transmissionMapUv:J&&f(x.transmissionMap.channel),thicknessMapUv:q&&f(x.thicknessMap.channel),alphaMapUv:st&&f(x.alphaMap.channel),vertexTangents:!!L.attributes.tangent&&(de||gi),vertexNormals:!!L.attributes.normal,vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!L.attributes.color&&L.attributes.color.itemSize===4,pointsUvs:P.isPoints===!0&&!!L.attributes.uv&&(Pt||st),fog:!!z,useFog:x.fog===!0,fogExp2:!!z&&z.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||L.attributes.normal===void 0&&de===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:xt,skinning:P.isSkinnedMesh===!0,hasPositionAttribute:L.attributes.position!==void 0,morphTargets:L.morphAttributes.position!==void 0,morphNormals:L.morphAttributes.normal!==void 0,morphColors:L.morphAttributes.color!==void 0,morphTargetsCount:Q,morphTextureStride:St,numSunLights:b.sun.length,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numSunLightShadows:b.sunShadowMap.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numLightProbeGrids:U.filter(pt=>pt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:x.dithering,shadowMapEnabled:s.shadowMap.enabled&&R.length>0,shadowMapType:s.shadowMap.type,toneMapping:it,decodeVideoTexture:Pt&&x.map.isVideoTexture===!0&&Vt.getTransfer(x.map.colorSpace)===Kt,decodeVideoTextureEmissive:Re&&x.emissiveMap.isVideoTexture===!0&&Vt.getTransfer(x.emissiveMap.colorSpace)===Kt,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===me,flipSided:x.side===Fe,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:kt&&x.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(kt&&x.extensions.multiDraw===!0||ve)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return Ot.vertexUv1s=l.has(1),Ot.vertexUv2s=l.has(2),Ot.vertexUv3s=l.has(3),l.clear(),Ot}function _(x){let b=[];if(x.shaderID?b.push(x.shaderID):(b.push(x.customVertexShaderID),b.push(x.customFragmentShaderID)),x.defines!==void 0)for(let R in x.defines)b.push(R),b.push(x.defines[R]);return x.isRawShaderMaterial===!1&&(p(b,x),g(b,x),b.push(s.outputColorSpace)),b.push(x.customProgramCacheKey),b.join()}function p(x,b){x.push(b.precision),x.push(b.outputColorSpace),x.push(b.envMapMode),x.push(b.envMapPMREM),x.push(b.envMapMaxLod),x.push(b.envMapSize),x.push(b.mapUv),x.push(b.alphaMapUv),x.push(b.lightMapUv),x.push(b.aoMapUv),x.push(b.bumpMapUv),x.push(b.normalMapUv),x.push(b.displacementMapUv),x.push(b.emissiveMapUv),x.push(b.metalnessMapUv),x.push(b.roughnessMapUv),x.push(b.anisotropyMapUv),x.push(b.clearcoatMapUv),x.push(b.clearcoatNormalMapUv),x.push(b.clearcoatRoughnessMapUv),x.push(b.diffuseRoughnessMapUv),x.push(b.iridescenceMapUv),x.push(b.iridescenceThicknessMapUv),x.push(b.sheenColorMapUv),x.push(b.sheenRoughnessMapUv),x.push(b.specularMapUv),x.push(b.specularColorMapUv),x.push(b.specularIntensityMapUv),x.push(b.transmissionMapUv),x.push(b.thicknessMapUv),x.push(b.combine),x.push(b.fogExp2),x.push(b.sizeAttenuation),x.push(b.morphTargetsCount),x.push(b.numSunLights),x.push(b.numDirLights),x.push(b.numPointLights),x.push(b.numSpotLights),x.push(b.numSpotLightMaps),x.push(b.numHemiLights),x.push(b.numRectAreaLights),x.push(b.numSunLightShadows),x.push(b.numDirLightShadows),x.push(b.numPointLightShadows),x.push(b.numSpotLightShadows),x.push(b.numSpotLightShadowsWithMaps),x.push(b.numLightProbes),x.push(b.numLightProbeGrids),x.push(b.shadowMapType),x.push(b.toneMapping),x.push(b.numClippingPlanes),x.push(b.numClipIntersection),x.push(b.depthPacking)}function g(x,b){a.disableAll(),b.instancing&&a.enable(0),b.instancingColor&&a.enable(1),b.instancingMorph&&a.enable(2),b.matcap&&a.enable(3),b.envMap&&a.enable(4),b.normalMapObjectSpace&&a.enable(5),b.normalMapTangentSpace&&a.enable(6),b.clearcoat&&a.enable(7),b.iridescence&&a.enable(8),b.alphaTest&&a.enable(9),b.vertexColors&&a.enable(10),b.vertexAlphas&&a.enable(11),b.vertexUv1s&&a.enable(12),b.vertexUv2s&&a.enable(13),b.vertexUv3s&&a.enable(14),b.vertexTangents&&a.enable(15),b.anisotropy&&a.enable(16),b.alphaHash&&a.enable(17),b.batching&&a.enable(18),b.dispersion&&a.enable(19),b.retroreflection&&a.enable(24),b.diffuseRoughness&&a.enable(25),b.batchingColor&&a.enable(20),b.gradientMap&&a.enable(21),b.packedNormalMap&&a.enable(22),b.vertexNormals&&a.enable(23),x.push(a.mask),a.disableAll(),b.fog&&a.enable(0),b.useFog&&a.enable(1),b.flatShading&&a.enable(2),b.logarithmicDepthBuffer&&a.enable(3),b.reversedDepthBuffer&&a.enable(4),b.skinning&&a.enable(5),b.morphTargets&&a.enable(6),b.morphNormals&&a.enable(7),b.morphColors&&a.enable(8),b.premultipliedAlpha&&a.enable(9),b.shadowMapEnabled&&a.enable(10),b.doubleSided&&a.enable(11),b.flipSided&&a.enable(12),b.useDepthPacking&&a.enable(13),b.dithering&&a.enable(14),b.transmission&&a.enable(15),b.sheen&&a.enable(16),b.opaque&&a.enable(17),b.pointsUvs&&a.enable(18),b.decodeVideoTexture&&a.enable(19),b.decodeVideoTextureEmissive&&a.enable(20),b.alphaToCoverage&&a.enable(21),b.numLightProbeGrids>0&&a.enable(22),b.hasPositionAttribute&&a.enable(23),x.push(a.mask)}function y(x){let b=d[x.type],R;if(b){let E=Xi[b];R=fn.clone(E.uniforms)}else R=x.uniforms;return R}function M(x,b){let R=h.get(b);return R!==void 0?++R.usedTimes:(R=new rv(s,b,x,n),c.push(R),h.set(b,R)),R}function v(x){if(--x.usedTimes===0){let b=c.indexOf(x);c[b]=c[c.length-1],c.pop(),h.delete(x.cacheKey),x.destroy()}}function w(x){o.remove(x)}function S(){o.dispose()}return{getParameters:m,getProgramCacheKey:_,getUniforms:y,acquireProgram:M,releaseProgram:v,releaseShaderCache:w,programs:c,dispose:S}}function cv(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function i(a){s.delete(a)}function n(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:i,update:n,dispose:r}}function hv(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.materialVariant!==t.materialVariant?s.materialVariant-t.materialVariant:s.z!==t.z?s.z-t.z:s.id-t.id}function Gd(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function Wd(){let s=[],t=0,e=[],i=[],n=[];function r(){t=0,e.length=0,i.length=0,n.length=0}function a(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function o(d,f,m,_,p,g){let y=s[t];return y===void 0?(y={id:d.id,object:d,geometry:f,material:m,materialVariant:a(d),groupOrder:_,renderOrder:d.renderOrder,z:p,group:g},s[t]=y):(y.id=d.id,y.object=d,y.geometry=f,y.material=m,y.materialVariant=a(d),y.groupOrder=_,y.renderOrder=d.renderOrder,y.z=p,y.group=g),t++,y}function l(d,f,m,_,p,g,y){y.reversedDepth===!0&&(p=-p);let M=o(d,f,m,_,p,g);m.transmission>0?i.push(M):m.transparent===!0?n.push(M):e.push(M)}function c(d,f,m,_,p,g){let y=o(d,f,m,_,p,g);m.transmission>0?i.unshift(y):m.transparent===!0?n.unshift(y):e.unshift(y)}function h(d,f){e.length>1&&e.sort(d||hv),i.length>1&&i.sort(f||Gd),n.length>1&&n.sort(f||Gd)}function u(){for(let d=t,f=s.length;d<f;d++){let m=s[d];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:e,transmissive:i,transparent:n,init:r,push:l,unshift:c,finish:u,sort:h}}function uv(){let s=new WeakMap;function t(i,n){let r=s.get(i),a;return r===void 0?(a=new Wd,s.set(i,[a])):n>=r.length?(a=new Wd,r.push(a)):a=r[n],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function dv(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new I,color:new nt};break;case"SpotLight":e={position:new I,direction:new I,color:new nt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new I,color:new nt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new I,skyColor:new nt,groundColor:new nt};break;case"RectAreaLight":e={color:new nt,position:new I,halfWidth:new I,halfHeight:new I};break}return s[t.id]=e,e}}}function fv(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ht};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ht};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ht,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}var pv=0;function mv(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function gv(s){let t=new dv,e=fv(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new I);let n=new I,r=new Zt,a=new Zt;function o(c){let h=0,u=0,d=0;for(let U=0;U<9;U++)i.probe[U].set(0,0,0);let f=0,m=0,_=0,p=0,g=0,y=0,M=0,v=0,w=0,S=0,x=0,b=0,R=0,E=0;c.sort(mv);for(let U=0,z=c.length;U<z;U++){let L=c[U],H=L.color,X=L.intensity,V=L.distance,tt=null;if(L.shadow&&L.shadow.map&&(L.shadow.map.texture.format===Bn?tt=L.shadow.map.texture:tt=L.shadow.map.depthTexture||L.shadow.map.texture),L.isAmbientLight)h+=H.r*X,u+=H.g*X,d+=H.b*X;else if(L.isLightProbe){for(let W=0;W<9;W++)i.probe[W].addScaledVector(L.sh.coefficients[W],X);E++}else if(L.isSunLight){let W=t.get(L);if(W.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let j=L.shadow,Q=e.get(L);Q.shadowIntensity=j.intensity,Q.shadowBias=j.bias,Q.shadowNormalBias=j.normalBias,Q.shadowRadius=j.radius,Q.shadowMapSize.copy(j.mapSize).multiply(j.getFrameExtents()),i.sunShadow[m]=Q,i.sunShadowMap[m]=tt;let St=j.getViewportCount();for(let Nt=0;Nt<St;Nt++)i.sunShadowMatrix[_+Nt]=j.getMatrix(Nt),i.sunShadowCascade[_+Nt]=j._cascadeData[Nt];_+=St,m++}i.sun[f]=W,f++}else if(L.isDirectionalLight){let W=t.get(L);if(W.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let j=L.shadow,Q=e.get(L);Q.shadowIntensity=j.intensity,Q.shadowBias=j.bias,Q.shadowNormalBias=j.normalBias,Q.shadowRadius=j.radius,Q.shadowMapSize=j.mapSize,i.directionalShadow[p]=Q,i.directionalShadowMap[p]=tt,i.directionalShadowMatrix[p]=L.shadow.matrix,w++}i.directional[p]=W,p++}else if(L.isSpotLight){let W=t.get(L);W.position.setFromMatrixPosition(L.matrixWorld),W.color.copy(H).multiplyScalar(X),W.distance=V,W.coneCos=Math.cos(L.angle),W.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),W.decay=L.decay,i.spot[y]=W;let j=L.shadow;if(L.map&&(i.spotLightMap[b]=L.map,b++,j.updateMatrices(L),L.castShadow&&R++),i.spotLightMatrix[y]=j.matrix,L.castShadow){let Q=e.get(L);Q.shadowIntensity=j.intensity,Q.shadowBias=j.bias,Q.shadowNormalBias=j.normalBias,Q.shadowRadius=j.radius,Q.shadowMapSize=j.mapSize,i.spotShadow[y]=Q,i.spotShadowMap[y]=tt,x++}y++}else if(L.isRectAreaLight){let W=t.get(L);W.color.copy(H).multiplyScalar(X),W.halfWidth.set(L.width*.5,0,0),W.halfHeight.set(0,L.height*.5,0),i.rectArea[M]=W,M++}else if(L.isPointLight){let W=t.get(L);if(W.color.copy(L.color).multiplyScalar(L.intensity),W.distance=L.distance,W.decay=L.decay,L.castShadow){let j=L.shadow,Q=e.get(L);Q.shadowIntensity=j.intensity,Q.shadowBias=j.bias,Q.shadowNormalBias=j.normalBias,Q.shadowRadius=j.radius,Q.shadowMapSize=j.mapSize,Q.shadowCameraNear=j.camera.near,Q.shadowCameraFar=j.camera.far,i.pointShadow[g]=Q,i.pointShadowMap[g]=tt,i.pointShadowMatrix[g]=L.shadow.matrix,S++}i.point[g]=W,g++}else if(L.isHemisphereLight){let W=t.get(L);W.skyColor.copy(L.color).multiplyScalar(X),W.groundColor.copy(L.groundColor).multiplyScalar(X),i.hemi[v]=W,v++}}M>0&&(s.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=mt.LTC_FLOAT_1,i.rectAreaLTC2=mt.LTC_FLOAT_2):(i.rectAreaLTC1=mt.LTC_HALF_1,i.rectAreaLTC2=mt.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=d;let P=i.hash;(P.sunLength!==f||P.directionalLength!==p||P.pointLength!==g||P.spotLength!==y||P.rectAreaLength!==M||P.hemiLength!==v||P.numSunShadows!==m||P.numDirectionalShadows!==w||P.numPointShadows!==S||P.numSpotShadows!==x||P.numSpotMaps!==b||P.numLightProbes!==E)&&(i.sun.length=f,i.directional.length=p,i.spot.length=y,i.rectArea.length=M,i.point.length=g,i.hemi.length=v,i.sunShadow.length=m,i.sunShadowMap.length=m,i.sunShadowMatrix.length=_,i.sunShadowCascade.length=_,i.directionalShadow.length=w,i.directionalShadowMap.length=w,i.directionalShadowMatrix.length=w,i.pointShadow.length=S,i.pointShadowMap.length=S,i.pointShadowMatrix.length=S,i.spotShadow.length=x,i.spotShadowMap.length=x,i.spotLightMatrix.length=x+b-R,i.spotLightMap.length=b,i.numSpotLightShadowsWithMaps=R,i.numLightProbes=E,P.sunLength=f,P.directionalLength=p,P.pointLength=g,P.spotLength=y,P.rectAreaLength=M,P.hemiLength=v,P.numSunShadows=m,P.numDirectionalShadows=w,P.numPointShadows=S,P.numSpotShadows=x,P.numSpotMaps=b,P.numLightProbes=E,i.version=pv++)}function l(c,h){let u=0,d=0,f=0,m=0,_=0,p=0,g=h.matrixWorldInverse;for(let y=0,M=c.length;y<M;y++){let v=c[y];if(v.isSunLight){let w=i.sun[u];w.direction.setFromMatrixPosition(v.matrixWorld),w.direction.transformDirection(g),u++}else if(v.isDirectionalLight){let w=i.directional[d];w.direction.setFromMatrixPosition(v.matrixWorld),n.setFromMatrixPosition(v.target.matrixWorld),w.direction.sub(n),w.direction.transformDirection(g),d++}else if(v.isSpotLight){let w=i.spot[m];w.position.setFromMatrixPosition(v.matrixWorld),w.position.applyMatrix4(g),w.direction.setFromMatrixPosition(v.matrixWorld),n.setFromMatrixPosition(v.target.matrixWorld),w.direction.sub(n),w.direction.transformDirection(g),m++}else if(v.isRectAreaLight){let w=i.rectArea[_];w.position.setFromMatrixPosition(v.matrixWorld),w.position.applyMatrix4(g),a.identity(),r.copy(v.matrixWorld),r.premultiply(g),a.extractRotation(r),w.halfWidth.set(v.width*.5,0,0),w.halfHeight.set(0,v.height*.5,0),w.halfWidth.applyMatrix4(a),w.halfHeight.applyMatrix4(a),_++}else if(v.isPointLight){let w=i.point[f];w.position.setFromMatrixPosition(v.matrixWorld),w.position.applyMatrix4(g),f++}else if(v.isHemisphereLight){let w=i.hemi[p];w.direction.setFromMatrixPosition(v.matrixWorld),w.direction.transformDirection(g),p++}}}return{setup:o,setupView:l,state:i}}function Xd(s){let t=new gv(s),e=[],i=[],n=[];function r(u){h.camera=u,e.length=0,i.length=0,n.length=0}function a(u){u.isLightProbeGrid?n.push(u):e.push(u)}function o(u){i.push(u)}function l(){t.setup(e),n.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){t.setupView(e,u)}let h={lightsArray:e,shadowsArray:i,lightProbeGridArray:n,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function xv(s){let t=new WeakMap;function e(n,r=0){let a=t.get(n),o;return a===void 0?(o=new Xd(s),t.set(n,[o])):r>=a.length?(o=new Xd(s),a.push(o)):o=a[r],o}function i(){t=new WeakMap}return{get:e,dispose:i}}var vv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,_v=`uniform sampler2D shadow_pass;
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
}`,yv=[new I(1,0,0),new I(-1,0,0),new I(0,1,0),new I(0,-1,0),new I(0,0,1),new I(0,0,-1)],Mv=[new I(0,-1,0),new I(0,-1,0),new I(0,0,1),new I(0,0,-1),new I(0,-1,0),new I(0,-1,0)],qd=new Zt,fa=new I,hh=new I;function bv(s,t,e){let i=new Rn,n=new ht,r=new ht,a=new he,o=new bo,l=new So,c={},h=e.maxTextureSize,u={[Fn]:Fe,[Fe]:Fn,[me]:me},d=new oe({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ht},radius:{value:4}},vertexShader:vv,fragmentShader:_v}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let m=new ae;m.setAttribute("position",new ee(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new $t(m,d),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Qr;let g=this.type;this.render=function(S,x,b){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||S.length===0)return;this.type===Ou&&(Ct("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Qr);let R=s.getRenderTarget(),E=s.getActiveCubeFace(),P=s.getActiveMipmapLevel(),U=s.state;U.setBlending(cn),U.buffers.depth.getReversed()===!0?U.buffers.color.setClear(0,0,0,0):U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);let z=g!==this.type;z&&x.traverse(function(L){L.material&&(Array.isArray(L.material)?L.material.forEach(H=>H.needsUpdate=!0):L.material.needsUpdate=!0)});for(let L=0,H=S.length;L<H;L++){let X=S[L],V=X.shadow;if(V===void 0){Ct("WebGLShadowMap:",X,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;n.copy(V.mapSize);let tt=V.getFrameExtents();n.multiply(tt),r.copy(V.mapSize),(n.x>h||n.y>h)&&(n.x>h&&(r.x=Math.floor(h/tt.x),n.x=r.x*tt.x,V.mapSize.x=r.x),n.y>h&&(r.y=Math.floor(h/tt.y),n.y=r.y*tt.y,V.mapSize.y=r.y));let W=s.state.buffers.depth.getReversed();if(V.camera._reversedDepth=W,V.map===null||z===!0){if(V.map!==null&&(V.map.depthTexture!==null&&(V.map.depthTexture.dispose(),V.map.depthTexture=null),V.map.dispose()),this.type===Vs){if(X.isPointLight){Ct("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}V.map=new we(n.x,n.y,{format:Bn,type:Oe,minFilter:$e,magFilter:$e,generateMipmaps:!1}),V.map.texture.name=X.name+".shadowMap",V.map.depthTexture=new ln(n.x,n.y,Ti),V.map.depthTexture.name=X.name+".shadowMapDepth",V.map.depthTexture.format=sn,V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=Le,V.map.depthTexture.magFilter=Le}else X.isPointLight?(V.map=new ma(n.x),V.map.depthTexture=new Nr(n.x,Ni)):(V.map=new we(n.x,n.y),V.map.depthTexture=new ln(n.x,n.y,Ni)),V.map.depthTexture.name=X.name+".shadowMap",V.map.depthTexture.format=sn,this.type===Qr?(V.map.depthTexture.compareFunction=W?Qc:jc,V.map.depthTexture.minFilter=$e,V.map.depthTexture.magFilter=$e):(V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=Le,V.map.depthTexture.magFilter=Le);V.camera.updateProjectionMatrix()}V.map.isWebGLCubeRenderTarget!==!0&&(V.map.width!==n.x||V.map.height!==n.y)&&V.map.setSize(n.x,n.y);let j=V.map.isWebGLCubeRenderTarget?6:V.getViewportCount();X.isPointLight!==!0&&V.updateMatrices(X,b);let Q=(V.camera.layers.mask&4294967294)!==0?V.camera.layers:b.layers;for(let St=0;St<j;St++){let Nt=V.getCamera(St);if(X.isPointLight){let Z=V.camera,gt=V.matrix,yt=X.distance||Z.far;yt!==Z.far&&(Z.far=yt,Z.updateProjectionMatrix()),fa.setFromMatrixPosition(X.matrixWorld),Z.position.copy(fa),hh.copy(Z.position),hh.add(yv[St]),Z.up.copy(Mv[St]),Z.lookAt(hh),Z.updateMatrixWorld(),gt.makeTranslation(-fa.x,-fa.y,-fa.z),qd.multiplyMatrices(Z.projectionMatrix,Z.matrixWorldInverse),V._frustum.setFromProjectionMatrix(qd,Z.coordinateSystem,Z.reversedDepth)}if(V.map.isWebGLCubeRenderTarget)s.setRenderTarget(V.map,St),s.clear();else{St===0&&(s.setRenderTarget(V.map),s.clear());let Z=V.getViewport(St);a.set(r.x*Z.x,r.y*Z.y,r.x*Z.z,r.y*Z.w),U.viewport(a)}i=V.getFrustum(St),v(x,b,Nt,X,Q,this.type)}V.isPointLightShadow!==!0&&this.type===Vs&&y(V,b),V.needsUpdate=!1}g=this.type,p.needsUpdate=!1,s.setRenderTarget(R,E,P)};function y(S,x){let b=t.update(_);d.defines.VSM_SAMPLES!==S.blurSamples&&(d.defines.VSM_SAMPLES=S.blurSamples,f.defines.VSM_SAMPLES=S.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),S.mapPass===null?S.mapPass=new we(n.x,n.y,{format:Bn,type:Oe}):(S.mapPass.width!==S.map.width||S.mapPass.height!==S.map.height)&&S.mapPass.setSize(S.map.width,S.map.height),d.uniforms.shadow_pass.value=S.map.depthTexture,d.uniforms.resolution.value.set(S.map.width,S.map.height),d.uniforms.radius.value=S.radius,s.setRenderTarget(S.mapPass),s.clear(),s.renderBufferDirect(x,null,b,d,_,null),f.uniforms.shadow_pass.value=S.mapPass.texture,f.uniforms.resolution.value.set(S.map.width,S.map.height),f.uniforms.radius.value=S.radius,s.setRenderTarget(S.map),s.clear(),s.renderBufferDirect(x,null,b,f,_,null)}function M(S,x,b,R){let E=null,P=b.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(P!==void 0)E=P;else if(E=b.isPointLight===!0?l:o,s.localClippingEnabled&&x.clipShadows===!0&&Array.isArray(x.clippingPlanes)&&x.clippingPlanes.length!==0||x.displacementMap&&x.displacementScale!==0||x.alphaMap&&x.alphaTest>0||x.map&&x.alphaTest>0||x.alphaToCoverage===!0){let U=E.uuid,z=x.uuid,L=c[U];L===void 0&&(L={},c[U]=L);let H=L[z];H===void 0&&(H=E.clone(),L[z]=H,x.addEventListener("dispose",w)),E=H}if(E.visible=x.visible,E.wireframe=x.wireframe,R===Vs?E.side=x.shadowSide!==null?x.shadowSide:x.side:E.side=x.shadowSide!==null?x.shadowSide:u[x.side],E.alphaMap=x.alphaMap,E.alphaTest=x.alphaToCoverage===!0?.5:x.alphaTest,E.map=x.map,E.clipShadows=x.clipShadows,E.clippingPlanes=x.clippingPlanes,E.clipIntersection=x.clipIntersection,E.displacementMap=x.displacementMap,E.displacementScale=x.displacementScale,E.displacementBias=x.displacementBias,E.wireframeLinewidth=x.wireframeLinewidth,E.linewidth=x.linewidth,b.isPointLight===!0&&E.isMeshDistanceMaterial===!0){let U=s.properties.get(E);U.light=b}return E}function v(S,x,b,R,E,P){if(S.visible===!1)return;if(S.layers.test(E)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&P===Vs)&&(!S.frustumCulled||S.intersectsFrustum(i))){S.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,S.matrixWorld);let L=t.update(S),H=S.material;if(Array.isArray(H)){let X=L.groups;for(let V=0,tt=X.length;V<tt;V++){let W=X[V],j=H[W.materialIndex];if(j&&j.visible){let Q=M(S,j,R,P);S.onBeforeShadow(s,S,x,b,L,Q,W),s.renderBufferDirect(b,null,L,Q,S,W),S.onAfterShadow(s,S,x,b,L,Q,W)}}}else if(H.visible){let X=M(S,H,R,P);S.onBeforeShadow(s,S,x,b,L,X,null),s.renderBufferDirect(b,null,L,X,S,null),S.onAfterShadow(s,S,x,b,L,X,null)}}let z=S.children;for(let L=0,H=z.length;L<H;L++)v(z[L],x,b,R,E,P)}function w(S){S.target.removeEventListener("dispose",w);for(let b in c){let R=c[b],E=S.target.uuid;E in R&&(R[E].dispose(),delete R[E])}}}function Sv(s,t){function e(){let D=!1,J=new he,q=null,lt=new he(0,0,0,0);return{setMask:function(st){q!==st&&!D&&(s.colorMask(st,st,st,st),q=st)},setLocked:function(st){D=st},setClear:function(st,at,Tt,kt,it){it===!0&&(st*=kt,at*=kt,Tt*=kt),J.set(st,at,Tt,kt),lt.equals(J)===!1&&(s.clearColor(st,at,Tt,kt),lt.copy(J))},reset:function(){D=!1,q=null,lt.set(-1,0,0,0)}}}function i(){let D=!1,J=!1,q=null,lt=null,st=null;return{setReversed:function(at){if(J!==at){let Tt=t.get("EXT_clip_control");at?Tt.clipControlEXT(Tt.LOWER_LEFT_EXT,Tt.ZERO_TO_ONE_EXT):Tt.clipControlEXT(Tt.LOWER_LEFT_EXT,Tt.NEGATIVE_ONE_TO_ONE_EXT),J=at;let kt=st;st=null,this.setClear(kt)}},getReversed:function(){return J},setTest:function(at){at?xt(s.DEPTH_TEST):Ft(s.DEPTH_TEST)},setMask:function(at){q!==at&&!D&&(s.depthMask(at),q=at)},setFunc:function(at){if(J&&(at=xd[at]),lt!==at){switch(at){case eo:s.depthFunc(s.NEVER);break;case io:s.depthFunc(s.ALWAYS);break;case no:s.depthFunc(s.LESS);break;case Ps:s.depthFunc(s.LEQUAL);break;case so:s.depthFunc(s.EQUAL);break;case ro:s.depthFunc(s.GEQUAL);break;case ao:s.depthFunc(s.GREATER);break;case oo:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}lt=at}},setLocked:function(at){D=at},setClear:function(at){st!==at&&(st=at,J&&(at=1-at),s.clearDepth(at))},reset:function(){D=!1,q=null,lt=null,st=null,J=!1}}}function n(){let D=!1,J=null,q=null,lt=null,st=null,at=null,Tt=null,kt=null,it=null;return{setTest:function(Et){D||(Et?xt(s.STENCIL_TEST):Ft(s.STENCIL_TEST))},setMask:function(Et){J!==Et&&!D&&(s.stencilMask(Et),J=Et)},setFunc:function(Et,Ot,pt){(q!==Et||lt!==Ot||st!==pt)&&(s.stencilFunc(Et,Ot,pt),q=Et,lt=Ot,st=pt)},setOp:function(Et,Ot,pt){(at!==Et||Tt!==Ot||kt!==pt)&&(s.stencilOp(Et,Ot,pt),at=Et,Tt=Ot,kt=pt)},setLocked:function(Et){D=Et},setClear:function(Et){it!==Et&&(s.clearStencil(Et),it=Et)},reset:function(){D=!1,J=null,q=null,lt=null,st=null,at=null,Tt=null,kt=null,it=null}}}let r=new e,a=new i,o=new n,l={},c=new WeakMap,h={},u={},d={},f=new WeakMap,m=[],_=null,p=!1,g=null,y=null,M=null,v=null,w=null,S=null,x=null,b=new nt(0,0,0),R=0,E=!1,P=null,U=null,z=null,L=null,H=null,X=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),V=!1,tt=0,W=s.getParameter(s.VERSION);W.indexOf("WebGL")!==-1?(tt=parseFloat(/^WebGL (\d)/.exec(W)[1]),V=tt>=1):W.indexOf("OpenGL ES")!==-1&&(tt=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),V=tt>=2);let j=null,Q={},St=s.getParameter(s.SCISSOR_BOX),Nt=s.getParameter(s.VIEWPORT),Z=new he().fromArray(St),gt=new he().fromArray(Nt);function yt(D,J,q,lt){let st=new Uint8Array(4),at=s.createTexture();s.bindTexture(D,at),s.texParameteri(D,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(D,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Tt=0;Tt<q;Tt++)D===s.TEXTURE_3D||D===s.TEXTURE_2D_ARRAY?s.texImage3D(J,0,s.RGBA,1,1,lt,0,s.RGBA,s.UNSIGNED_BYTE,st):s.texImage2D(J+Tt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,st);return at}let At={};At[s.TEXTURE_2D]=yt(s.TEXTURE_2D,s.TEXTURE_2D,1),At[s.TEXTURE_CUBE_MAP]=yt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),At[s.TEXTURE_2D_ARRAY]=yt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),At[s.TEXTURE_3D]=yt(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),xt(s.DEPTH_TEST),a.setFunc(Ps),Qe(!1),de(kc),xt(s.CULL_FACE),Ne(cn);function xt(D){h[D]!==!0&&(s.enable(D),h[D]=!0)}function Ft(D){h[D]!==!1&&(s.disable(D),h[D]=!1)}function ve(D,J){return d[D]!==J?(s.bindFramebuffer(D,J),d[D]=J,D===s.DRAW_FRAMEBUFFER&&(d[s.FRAMEBUFFER]=J),D===s.FRAMEBUFFER&&(d[s.DRAW_FRAMEBUFFER]=J),!0):!1}function Pt(D,J){let q=m,lt=!1;if(D){q=f.get(J),q===void 0&&(q=[],f.set(J,q));let st=D.textures;if(q.length!==st.length||q[0]!==s.COLOR_ATTACHMENT0){for(let at=0,Tt=st.length;at<Tt;at++)q[at]=s.COLOR_ATTACHMENT0+at;q.length=st.length,lt=!0}}else q[0]!==s.BACK&&(q[0]=s.BACK,lt=!0);lt&&s.drawBuffers(q)}function Qt(D){return _!==D?(s.useProgram(D),_=D,!0):!1}let ie={[is]:s.FUNC_ADD,[ku]:s.FUNC_SUBTRACT,[zu]:s.FUNC_REVERSE_SUBTRACT};ie[Hu]=s.MIN,ie[Vu]=s.MAX;let Xt={[Gu]:s.ZERO,[Wu]:s.ONE,[Xu]:s.SRC_COLOR,[Vc]:s.SRC_ALPHA,[Ku]:s.SRC_ALPHA_SATURATE,[Zu]:s.DST_COLOR,[Yu]:s.DST_ALPHA,[qu]:s.ONE_MINUS_SRC_COLOR,[Gc]:s.ONE_MINUS_SRC_ALPHA,[Ju]:s.ONE_MINUS_DST_COLOR,[$u]:s.ONE_MINUS_DST_ALPHA,[ju]:s.CONSTANT_COLOR,[Qu]:s.ONE_MINUS_CONSTANT_COLOR,[td]:s.CONSTANT_ALPHA,[ed]:s.ONE_MINUS_CONSTANT_ALPHA};function Ne(D,J,q,lt,st,at,Tt,kt,it,Et){if(D===cn){p===!0&&(Ft(s.BLEND),p=!1);return}if(p===!1&&(xt(s.BLEND),p=!0),D!==Bu){if(D!==g||Et!==E){if((y!==is||w!==is)&&(s.blendEquation(s.FUNC_ADD),y=is,w=is),Et)switch(D){case On:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case wi:s.blendFunc(s.ONE,s.ONE);break;case zc:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Hc:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:It("WebGLState: Invalid blending: ",D);break}else switch(D){case On:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case wi:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case zc:It("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Hc:It("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:It("WebGLState: Invalid blending: ",D);break}M=null,v=null,S=null,x=null,b.set(0,0,0),R=0,g=D,E=Et}return}st=st||J,at=at||q,Tt=Tt||lt,(J!==y||st!==w)&&(s.blendEquationSeparate(ie[J],ie[st]),y=J,w=st),(q!==M||lt!==v||at!==S||Tt!==x)&&(s.blendFuncSeparate(Xt[q],Xt[lt],Xt[at],Xt[Tt]),M=q,v=lt,S=at,x=Tt),(kt.equals(b)===!1||it!==R)&&(s.blendColor(kt.r,kt.g,kt.b,it),b.copy(kt),R=it),g=D,E=!1}function be(D,J){D.side===me?Ft(s.CULL_FACE):xt(s.CULL_FACE);let q=D.side===Fe;J&&(q=!q),Qe(q),D.blending===On&&D.transparent===!1?Ne(cn):Ne(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),a.setFunc(D.depthFunc),a.setTest(D.depthTest),a.setMask(D.depthWrite),r.setMask(D.colorWrite);let lt=D.stencilWrite;o.setTest(lt),lt&&(o.setMask(D.stencilWriteMask),o.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),o.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),Re(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?xt(s.SAMPLE_ALPHA_TO_COVERAGE):Ft(s.SAMPLE_ALPHA_TO_COVERAGE)}function Qe(D){P!==D&&(D?s.frontFace(s.CW):s.frontFace(s.CCW),P=D)}function de(D){D!==Uu?(xt(s.CULL_FACE),D!==U&&(D===kc?s.cullFace(s.BACK):D===Fu?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Ft(s.CULL_FACE),U=D}function Bi(D){D!==z&&(V&&s.lineWidth(D),z=D)}function Re(D,J,q){D?(xt(s.POLYGON_OFFSET_FILL),(L!==J||H!==q)&&(L=J,H=q,a.getReversed()&&(J=-J,q=-q),s.polygonOffset(J,q))):Ft(s.POLYGON_OFFSET_FILL)}function pi(D){D?xt(s.SCISSOR_TEST):Ft(s.SCISSOR_TEST)}function mi(D){D===void 0&&(D=s.TEXTURE0+X-1),j!==D&&(s.activeTexture(D),j=D)}function gi(D,J,q){q===void 0&&(j===null?q=s.TEXTURE0+X-1:q=j);let lt=Q[q];lt===void 0&&(lt={type:void 0,texture:void 0},Q[q]=lt),(lt.type!==D||lt.texture!==J)&&(j!==q&&(s.activeTexture(q),j=q),s.bindTexture(D,J||At[D]),lt.type=D,lt.texture=J)}function F(){let D=Q[j];D!==void 0&&D.type!==void 0&&(s.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function xi(){try{s.compressedTexImage2D(...arguments)}catch(D){It("WebGLState:",D)}}function le(){try{s.compressedTexImage3D(...arguments)}catch(D){It("WebGLState:",D)}}function ce(){try{s.texSubImage2D(...arguments)}catch(D){It("WebGLState:",D)}}function ft(){try{s.texSubImage3D(...arguments)}catch(D){It("WebGLState:",D)}}function Se(){try{s.compressedTexSubImage2D(...arguments)}catch(D){It("WebGLState:",D)}}function Rt(){try{s.compressedTexSubImage3D(...arguments)}catch(D){It("WebGLState:",D)}}function Dt(){try{s.texStorage2D(...arguments)}catch(D){It("WebGLState:",D)}}function C(){try{s.texStorage3D(...arguments)}catch(D){It("WebGLState:",D)}}function T(){try{s.texImage2D(...arguments)}catch(D){It("WebGLState:",D)}}function B(){try{s.texImage3D(...arguments)}catch(D){It("WebGLState:",D)}}function et(D){return u[D]!==void 0?u[D]:s.getParameter(D)}function K(D,J){u[D]!==J&&(s.pixelStorei(D,J),u[D]=J)}function rt(D){Z.equals(D)===!1&&(s.scissor(D.x,D.y,D.z,D.w),Z.copy(D))}function ut(D){gt.equals(D)===!1&&(s.viewport(D.x,D.y,D.z,D.w),gt.copy(D))}function Y(D,J){let q=c.get(J);q===void 0&&(q=new WeakMap,c.set(J,q));let lt=q.get(D);lt===void 0&&(lt=s.getUniformBlockIndex(J,D.name),s.uniformBlockBinding(J,lt,lt),q.set(D,lt))}function $(D,J,q){let st=c.get(J).get(D);l[st]!==q&&(s.bindBufferBase(s.UNIFORM_BUFFER,st,q),l[st]=q)}function ot(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},u={},j=null,Q={},d={},l={},f=new WeakMap,m=[],_=null,p=!1,g=null,y=null,M=null,v=null,w=null,S=null,x=null,b=new nt(0,0,0),R=0,E=!1,P=null,U=null,z=null,L=null,H=null,Z.set(0,0,s.canvas.width,s.canvas.height),gt.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:xt,disable:Ft,bindFramebuffer:ve,drawBuffers:Pt,useProgram:Qt,setBlending:Ne,setMaterial:be,setFlipSided:Qe,setCullFace:de,setLineWidth:Bi,setPolygonOffset:Re,setScissorTest:pi,activeTexture:mi,bindTexture:gi,unbindTexture:F,compressedTexImage2D:xi,compressedTexImage3D:le,texImage2D:T,texImage3D:B,pixelStorei:K,getParameter:et,updateUBOMapping:Y,uniformBlockBinding:$,texStorage2D:Dt,texStorage3D:C,texSubImage2D:ce,texSubImage3D:ft,compressedTexSubImage2D:Se,compressedTexSubImage3D:Rt,scissor:rt,viewport:ut,reset:ot}}function wv(s,t,e,i,n,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ht,h=new WeakMap,u=new Set,d,f=new WeakMap,m=new Set,_=new FinalizationRegistry(C=>m.delete(C)),p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(C,T){return p?new OffscreenCanvas(C,T):Sr("canvas")}function y(C,T,B){let et=1,K=Dt(C);if((K.width>B||K.height>B)&&(et=B/Math.max(K.width,K.height)),et<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){let rt=Math.floor(et*K.width),ut=Math.floor(et*K.height);d===void 0&&(d=g(rt,ut));let Y=T?g(rt,ut):d;return Y.width=rt,Y.height=ut,Y.getContext("2d").drawImage(C,0,0,rt,ut),Ct("WebGLRenderer: Texture has been resized from ("+K.width+"x"+K.height+") to ("+rt+"x"+ut+")."),Y}else return"data"in C&&Ct("WebGLRenderer: Image in DataTexture is too big ("+K.width+"x"+K.height+")."),C;return C}function M(C){return C.generateMipmaps}function v(C){s.generateMipmap(C)}function w(C){return C.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?s.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function S(C,T,B,et,K,rt=!1){if(C!==null){if(s[C]!==void 0)return s[C];Ct("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let ut;et&&(ut=t.get("EXT_texture_norm16"),ut||Ct("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Y=T;if(T===s.RED&&(B===s.FLOAT&&(Y=s.R32F),B===s.HALF_FLOAT&&(Y=s.R16F),B===s.UNSIGNED_BYTE&&(Y=s.R8),B===s.UNSIGNED_SHORT&&ut&&(Y=ut.R16_EXT),B===s.SHORT&&ut&&(Y=ut.R16_SNORM_EXT)),T===s.RED_INTEGER&&(B===s.UNSIGNED_BYTE&&(Y=s.R8UI),B===s.UNSIGNED_SHORT&&(Y=s.R16UI),B===s.UNSIGNED_INT&&(Y=s.R32UI),B===s.BYTE&&(Y=s.R8I),B===s.SHORT&&(Y=s.R16I),B===s.INT&&(Y=s.R32I)),T===s.RG&&(B===s.FLOAT&&(Y=s.RG32F),B===s.HALF_FLOAT&&(Y=s.RG16F),B===s.UNSIGNED_BYTE&&(Y=s.RG8),B===s.UNSIGNED_SHORT&&ut&&(Y=ut.RG16_EXT),B===s.SHORT&&ut&&(Y=ut.RG16_SNORM_EXT)),T===s.RG_INTEGER&&(B===s.UNSIGNED_BYTE&&(Y=s.RG8UI),B===s.UNSIGNED_SHORT&&(Y=s.RG16UI),B===s.UNSIGNED_INT&&(Y=s.RG32UI),B===s.BYTE&&(Y=s.RG8I),B===s.SHORT&&(Y=s.RG16I),B===s.INT&&(Y=s.RG32I)),T===s.RGB_INTEGER&&(B===s.UNSIGNED_BYTE&&(Y=s.RGB8UI),B===s.UNSIGNED_SHORT&&(Y=s.RGB16UI),B===s.UNSIGNED_INT&&(Y=s.RGB32UI),B===s.BYTE&&(Y=s.RGB8I),B===s.SHORT&&(Y=s.RGB16I),B===s.INT&&(Y=s.RGB32I)),T===s.RGBA_INTEGER&&(B===s.UNSIGNED_BYTE&&(Y=s.RGBA8UI),B===s.UNSIGNED_SHORT&&(Y=s.RGBA16UI),B===s.UNSIGNED_INT&&(Y=s.RGBA32UI),B===s.BYTE&&(Y=s.RGBA8I),B===s.SHORT&&(Y=s.RGBA16I),B===s.INT&&(Y=s.RGBA32I)),T===s.RGB&&(B===s.UNSIGNED_SHORT&&ut&&(Y=ut.RGB16_EXT),B===s.SHORT&&ut&&(Y=ut.RGB16_SNORM_EXT),B===s.UNSIGNED_INT_5_9_9_9_REV&&(Y=s.RGB9_E5),B===s.UNSIGNED_INT_10F_11F_11F_REV&&(Y=s.R11F_G11F_B10F)),T===s.RGBA){let $=rt?br:Vt.getTransfer(K);B===s.FLOAT&&(Y=s.RGBA32F),B===s.HALF_FLOAT&&(Y=s.RGBA16F),B===s.UNSIGNED_BYTE&&(Y=$===Kt?s.SRGB8_ALPHA8:s.RGBA8),B===s.UNSIGNED_SHORT&&ut&&(Y=ut.RGBA16_EXT),B===s.SHORT&&ut&&(Y=ut.RGBA16_SNORM_EXT),B===s.UNSIGNED_SHORT_4_4_4_4&&(Y=s.RGBA4),B===s.UNSIGNED_SHORT_5_5_5_1&&(Y=s.RGB5_A1)}return(Y===s.R16F||Y===s.R32F||Y===s.RG16F||Y===s.RG32F||Y===s.RGBA16F||Y===s.RGBA32F)&&t.get("EXT_color_buffer_float"),Y}function x(C,T){let B;return C?T===null||T===Ni||T===rs?B=s.DEPTH24_STENCIL8:T===Ti?B=s.DEPTH32F_STENCIL8:T===Ws&&(B=s.DEPTH24_STENCIL8,Ct("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===Ni||T===rs?B=s.DEPTH_COMPONENT24:T===Ti?B=s.DEPTH_COMPONENT32F:T===Ws&&(B=s.DEPTH_COMPONENT16),B}function b(C,T){return M(C)===!0||C.isFramebufferTexture&&C.minFilter!==Le&&C.minFilter!==$e?Math.log2(Math.max(T.width,T.height))+1:C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?T.mipmaps.length:1}function R(C){let T=new WeakRef(C);i.get(C).__ref=T,m.add(T),_.register(C,T,T)}function E(C){let T=i.get(C).__ref;T!==void 0&&(m.delete(T),_.unregister(T))}function P(C){z(C.target)}function U(C){L(C.target)}function z(C){C.removeEventListener("dispose",P),E(C),X(C),C.isVideoTexture&&h.delete(C),C.isHTMLTexture&&u.delete(C)}function L(C){C.removeEventListener("dispose",U),E(C),tt(C)}function H(){for(let C of m){let T=C.deref();T!==void 0&&(T.isRenderTarget===!0?L(T):z(T))}m.clear(),u.clear()}function X(C){let T=i.get(C);if(T.__webglInit===void 0)return;let B=C.source,et=f.get(B);if(et){let K=et[T.__cacheKey];K.usedTimes--,K.usedTimes===0&&V(C),Object.keys(et).length===0&&f.delete(B)}i.remove(C)}function V(C){let T=i.get(C);s.deleteTexture(T.__webglTexture);let B=C.source,et=f.get(B);delete et[T.__cacheKey],a.memory.textures--}function tt(C){let T=i.get(C);T.__depthDisposeCallback&&T.__depthDisposeCallback();let B=C.depthTexture;if(B&&B.renderTarget===C&&z(B),C.isWebGLCubeRenderTarget)for(let K=0;K<6;K++){if(Array.isArray(T.__webglFramebuffer[K]))for(let rt=0;rt<T.__webglFramebuffer[K].length;rt++)s.deleteFramebuffer(T.__webglFramebuffer[K][rt]);else s.deleteFramebuffer(T.__webglFramebuffer[K]);T.__webglDepthbuffer&&s.deleteRenderbuffer(T.__webglDepthbuffer[K])}else{if(Array.isArray(T.__webglFramebuffer))for(let K=0;K<T.__webglFramebuffer.length;K++)s.deleteFramebuffer(T.__webglFramebuffer[K]);else s.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&s.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&s.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let K=0;K<T.__webglColorRenderbuffer.length;K++)T.__webglColorRenderbuffer[K]&&s.deleteRenderbuffer(T.__webglColorRenderbuffer[K]);T.__webglDepthRenderbuffer&&s.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let et=C.textures;for(let K=0,rt=et.length;K<rt;K++){let ut=i.get(et[K]);ut.__webglTexture&&(s.deleteTexture(ut.__webglTexture),a.memory.textures--),i.remove(et[K])}i.remove(C)}let W=0;function j(){W=0}function Q(){return W}function St(C){W=C}function Nt(){let C=W;return C>=n.maxTextures&&Ct("WebGLTextures: Trying to use "+(C+1)+" texture units while this GPU supports only "+n.maxTextures),W+=1,C}function Z(C){let T=[];return T.push(C.wrapS),T.push(C.wrapT),T.push(C.wrapR||0),T.push(C.magFilter),T.push(C.minFilter),T.push(C.anisotropy),T.push(C.internalFormat),T.push(C.format),T.push(C.type),T.push(C.generateMipmaps),T.push(C.mipmapsAutoUpdate),T.push(C.premultiplyAlpha),T.push(C.flipY),T.push(C.unpackAlignment),T.push(C.colorSpace),T.join()}function gt(C,T){let B=i.get(C);if(C.isVideoTexture&&Se(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&B.__version!==C.version){let et=C.image;if(et===null)Ct("WebGLRenderer: Texture marked for update but no image data found.");else if(et.complete===!1)Ct("WebGLRenderer: Texture marked for update but image is incomplete");else{be(B,C,T);return}}else C.isExternalTexture&&(B.__webglTexture=C.sourceTexture?C.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,B.__webglTexture,s.TEXTURE0+T)}function yt(C,T){let B=i.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&B.__version!==C.version){be(B,C,T);return}else C.isExternalTexture&&(B.__webglTexture=C.sourceTexture?C.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,B.__webglTexture,s.TEXTURE0+T)}function At(C,T){let B=i.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&B.__version!==C.version){be(B,C,T);return}e.bindTexture(s.TEXTURE_3D,B.__webglTexture,s.TEXTURE0+T)}function xt(C,T){let B=i.get(C);if(C.version>0&&B.__version!==C.version){Qe(B,C,T);return}e.bindTexture(s.TEXTURE_CUBE_MAP,B.__webglTexture,s.TEXTURE0+T)}let Ft={[lo]:s.REPEAT,[zi]:s.CLAMP_TO_EDGE,[co]:s.MIRRORED_REPEAT},ve={[Le]:s.NEAREST,[sd]:s.NEAREST_MIPMAP_NEAREST,[aa]:s.NEAREST_MIPMAP_LINEAR,[$e]:s.LINEAR,[Oo]:s.LINEAR_MIPMAP_NEAREST,[hn]:s.LINEAR_MIPMAP_LINEAR},Pt={[ld]:s.NEVER,[th]:s.ALWAYS,[cd]:s.LESS,[jc]:s.LEQUAL,[hd]:s.EQUAL,[Qc]:s.GEQUAL,[ud]:s.GREATER,[dd]:s.NOTEQUAL};function Qt(C,T){if(T.type===Ti&&t.has("OES_texture_float_linear")===!1&&(T.magFilter===$e||T.magFilter===Oo||T.magFilter===aa||T.magFilter===hn||T.minFilter===$e||T.minFilter===Oo||T.minFilter===aa||T.minFilter===hn)&&Ct("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(C,s.TEXTURE_WRAP_S,Ft[T.wrapS]),s.texParameteri(C,s.TEXTURE_WRAP_T,Ft[T.wrapT]),(C===s.TEXTURE_3D||C===s.TEXTURE_2D_ARRAY)&&s.texParameteri(C,s.TEXTURE_WRAP_R,Ft[T.wrapR]),s.texParameteri(C,s.TEXTURE_MAG_FILTER,ve[T.magFilter]),s.texParameteri(C,s.TEXTURE_MIN_FILTER,ve[T.minFilter]),T.compareFunction&&(s.texParameteri(C,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(C,s.TEXTURE_COMPARE_FUNC,Pt[T.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===Le||T.minFilter!==aa&&T.minFilter!==hn||T.type===Ti&&t.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||i.get(T).__currentAnisotropy){let B=t.get("EXT_texture_filter_anisotropic");s.texParameterf(C,B.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,n.getMaxAnisotropy())),i.get(T).__currentAnisotropy=T.anisotropy}}}function ie(C,T){let B=!1;C.__webglInit===void 0&&(C.__webglInit=!0,T.addEventListener("dispose",P),R(T));let et=T.source,K=f.get(et);K===void 0&&(K={},f.set(et,K));let rt=Z(T);if(rt!==C.__cacheKey){K[rt]===void 0&&(K[rt]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,B=!0),K[rt].usedTimes++;let ut=K[C.__cacheKey];ut!==void 0&&(K[C.__cacheKey].usedTimes--,ut.usedTimes===0&&V(T)),C.__cacheKey=rt,C.__webglTexture=K[rt].texture}return B}function Xt(C,T,B){return Math.floor(Math.floor(C/B)/T)}function Ne(C,T,B,et){let rt=C.updateRanges;if(rt.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,T.width,T.height,B,et,T.data);else{rt.sort((D,J)=>D.start-J.start);let ut=0;for(let D=1;D<rt.length;D++){let J=rt[ut],q=rt[D],lt=J.start+J.count,st=Xt(q.start,T.width,4),at=Xt(J.start,T.width,4);q.start<=lt+1&&st===at&&Xt(q.start+q.count-1,T.width,4)===st?J.count=Math.max(J.count,q.start+q.count-J.start):(++ut,rt[ut]=q)}rt.length=ut+1;let Y=e.getParameter(s.UNPACK_ROW_LENGTH),$=e.getParameter(s.UNPACK_SKIP_PIXELS),ot=e.getParameter(s.UNPACK_SKIP_ROWS);e.pixelStorei(s.UNPACK_ROW_LENGTH,T.width);for(let D=0,J=rt.length;D<J;D++){let q=rt[D],lt=Math.floor(q.start/4),st=Math.ceil(q.count/4),at=lt%T.width,Tt=Math.floor(lt/T.width),kt=st,it=1;e.pixelStorei(s.UNPACK_SKIP_PIXELS,at),e.pixelStorei(s.UNPACK_SKIP_ROWS,Tt),e.texSubImage2D(s.TEXTURE_2D,0,at,Tt,kt,it,B,et,T.data)}C.clearUpdateRanges(),e.pixelStorei(s.UNPACK_ROW_LENGTH,Y),e.pixelStorei(s.UNPACK_SKIP_PIXELS,$),e.pixelStorei(s.UNPACK_SKIP_ROWS,ot)}}function be(C,T,B){let et=s.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(et=s.TEXTURE_2D_ARRAY),T.isData3DTexture&&(et=s.TEXTURE_3D);let K=ie(C,T),rt=T.source;e.bindTexture(et,C.__webglTexture,s.TEXTURE0+B);let ut=i.get(rt);if(rt.version!==ut.__version||K===!0){if(e.activeTexture(s.TEXTURE0+B),(typeof ImageBitmap<"u"&&T.image instanceof ImageBitmap)===!1){let it=Vt.getPrimaries(Vt.workingColorSpace),Et=T.colorSpace===dn?null:Vt.getPrimaries(T.colorSpace),Ot=T.colorSpace===dn||it===Et?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,T.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ot)}e.pixelStorei(s.UNPACK_ALIGNMENT,T.unpackAlignment);let $=y(T.image,!1,n.maxTextureSize);$=Rt(T,$);let ot=r.convert(T.format,T.colorSpace),D=r.convert(T.type),J=S(T.internalFormat,ot,D,T.normalized,T.colorSpace,T.isVideoTexture);Qt(et,T);let q,lt=T.mipmaps,st=T.isVideoTexture!==!0,at=ut.__version===void 0||K===!0,Tt=rt.dataReady,kt=b(T,$);if(T.isDepthTexture)J=x(T.format===un,T.type),at&&(st?e.texStorage2D(s.TEXTURE_2D,1,J,$.width,$.height):e.texImage2D(s.TEXTURE_2D,0,J,$.width,$.height,0,ot,D,null));else if(T.isDataTexture)if(lt.length>0){st&&at&&e.texStorage2D(s.TEXTURE_2D,kt,J,lt[0].width,lt[0].height);for(let it=0,Et=lt.length;it<Et;it++)q=lt[it],st?Tt&&e.texSubImage2D(s.TEXTURE_2D,it,0,0,q.width,q.height,ot,D,q.data):e.texImage2D(s.TEXTURE_2D,it,J,q.width,q.height,0,ot,D,q.data);T.generateMipmaps=!1}else st?(at&&e.texStorage2D(s.TEXTURE_2D,kt,J,$.width,$.height),Tt&&Ne(T,$,ot,D)):e.texImage2D(s.TEXTURE_2D,0,J,$.width,$.height,0,ot,D,$.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){st&&at&&e.texStorage3D(s.TEXTURE_2D_ARRAY,kt,J,lt[0].width,lt[0].height,$.depth);for(let it=0,Et=lt.length;it<Et;it++)if(q=lt[it],T.format!==Ui)if(ot!==null)if(st){if(Tt)if(T.layerUpdates.size>0){let Ot=lh(q.width,q.height,T.format,T.type);for(let pt of T.layerUpdates){let te=q.data.subarray(pt*Ot/q.data.BYTES_PER_ELEMENT,(pt+1)*Ot/q.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,it,0,0,pt,q.width,q.height,1,ot,te)}}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,it,0,0,0,q.width,q.height,$.depth,ot,q.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,it,J,q.width,q.height,$.depth,0,q.data,0,0);else Ct("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else st?Tt&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,it,0,0,0,q.width,q.height,$.depth,ot,D,q.data):e.texImage3D(s.TEXTURE_2D_ARRAY,it,J,q.width,q.height,$.depth,0,ot,D,q.data);T.layerUpdates.size>0&&T.clearLayerUpdates()}else{st&&at&&e.texStorage2D(s.TEXTURE_2D,kt,J,lt[0].width,lt[0].height);for(let it=0,Et=lt.length;it<Et;it++)q=lt[it],T.format!==Ui?ot!==null?st?Tt&&e.compressedTexSubImage2D(s.TEXTURE_2D,it,0,0,q.width,q.height,ot,q.data):e.compressedTexImage2D(s.TEXTURE_2D,it,J,q.width,q.height,0,q.data):Ct("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):st?Tt&&e.texSubImage2D(s.TEXTURE_2D,it,0,0,q.width,q.height,ot,D,q.data):e.texImage2D(s.TEXTURE_2D,it,J,q.width,q.height,0,ot,D,q.data)}else if(T.isDataArrayTexture)if(st){if(at&&e.texStorage3D(s.TEXTURE_2D_ARRAY,kt,J,$.width,$.height,$.depth),Tt)if(T.layerUpdates.size>0){let it=lh($.width,$.height,T.format,T.type);for(let Et of T.layerUpdates){let Ot=$.data.subarray(Et*it/$.data.BYTES_PER_ELEMENT,(Et+1)*it/$.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,Et,$.width,$.height,1,ot,D,Ot)}T.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,$.width,$.height,$.depth,ot,D,$.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,J,$.width,$.height,$.depth,0,ot,D,$.data);else if(T.isData3DTexture)st?(at&&e.texStorage3D(s.TEXTURE_3D,kt,J,$.width,$.height,$.depth),Tt&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,$.width,$.height,$.depth,ot,D,$.data)):e.texImage3D(s.TEXTURE_3D,0,J,$.width,$.height,$.depth,0,ot,D,$.data);else if(T.isFramebufferTexture){if(at)if(st)e.texStorage2D(s.TEXTURE_2D,kt,J,$.width,$.height);else{let it=$.width,Et=$.height;for(let Ot=0;Ot<kt;Ot++)e.texImage2D(s.TEXTURE_2D,Ot,J,it,Et,0,ot,D,null),it>>=1,Et>>=1}}else if(T.isHTMLTexture){if("texElementImage2D"in s){let it=s.canvas;if(it.hasAttribute("layoutsubtree")||it.setAttribute("layoutsubtree","true"),$.parentNode!==it){it.appendChild($),u.add(T),it.onpaint=Et=>{let Ot=Et.changedElements;for(let pt of u)Ot.includes(pt.image)&&(pt.needsUpdate=!0)},it.requestPaint();return}if(s.texElementImage2D.length===3)s.texElementImage2D(s.TEXTURE_2D,s.RGBA8,$);else{let Ot=s.RGBA,pt=s.RGBA,te=s.UNSIGNED_BYTE;s.texElementImage2D(s.TEXTURE_2D,0,Ot,pt,te,$)}s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(lt.length>0){if(st&&at){let it=Dt(lt[0]);e.texStorage2D(s.TEXTURE_2D,kt,J,it.width,it.height)}for(let it=0,Et=lt.length;it<Et;it++)q=lt[it],st?Tt&&e.texSubImage2D(s.TEXTURE_2D,it,0,0,ot,D,q):e.texImage2D(s.TEXTURE_2D,it,J,ot,D,q);T.generateMipmaps=!1}else if(st){if(at){let it=Dt($);e.texStorage2D(s.TEXTURE_2D,kt,J,it.width,it.height)}Tt&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,ot,D,$)}else e.texImage2D(s.TEXTURE_2D,0,J,ot,D,$);M(T)&&T.mipmapsAutoUpdate===!0&&v(et),ut.__version=rt.version,T.onUpdate&&T.onUpdate(T)}C.__version=T.version}function Qe(C,T,B){if(T.image.length!==6)return;let et=ie(C,T),K=T.source;e.bindTexture(s.TEXTURE_CUBE_MAP,C.__webglTexture,s.TEXTURE0+B);let rt=i.get(K);if(K.version!==rt.__version||et===!0){e.activeTexture(s.TEXTURE0+B);let ut=Vt.getPrimaries(Vt.workingColorSpace),Y=T.colorSpace===dn?null:Vt.getPrimaries(T.colorSpace),$=T.colorSpace===dn||ut===Y?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,T.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),e.pixelStorei(s.UNPACK_ALIGNMENT,T.unpackAlignment),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,$);let ot=T.isCompressedTexture||T.image[0].isCompressedTexture,D=T.image[0]&&T.image[0].isDataTexture,J=[];for(let pt=0;pt<6;pt++)!ot&&!D?J[pt]=y(T.image[pt],!0,n.maxCubemapSize):J[pt]=D?T.image[pt].image:T.image[pt],J[pt]=Rt(T,J[pt]);let q=J[0],lt=r.convert(T.format,T.colorSpace),st=r.convert(T.type),at=S(T.internalFormat,lt,st,T.normalized,T.colorSpace),Tt=T.isVideoTexture!==!0,kt=rt.__version===void 0||et===!0,it=K.dataReady,Et=b(T,q);Qt(s.TEXTURE_CUBE_MAP,T);let Ot;if(T.isDepthTexture){if(at=x(T.format===un,T.type),kt)if(Tt)e.texStorage2D(s.TEXTURE_CUBE_MAP,1,at,q.width,q.height);else for(let pt=0;pt<6;pt++)e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pt,0,at,q.width,q.height,0,lt,st,null)}else if(ot){Tt&&kt&&e.texStorage2D(s.TEXTURE_CUBE_MAP,Et,at,q.width,q.height);for(let pt=0;pt<6;pt++){Ot=J[pt].mipmaps;for(let te=0;te<Ot.length;te++){let Ce=Ot[te];T.format!==Ui?lt!==null?Tt?it&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pt,te,0,0,Ce.width,Ce.height,lt,Ce.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pt,te,at,Ce.width,Ce.height,0,Ce.data):Ct("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Tt?it&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pt,te,0,0,Ce.width,Ce.height,lt,st,Ce.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pt,te,at,Ce.width,Ce.height,0,lt,st,Ce.data)}}}else{if(Ot=T.mipmaps,Tt&&kt){Ot.length>0&&Et++;let pt=Dt(J[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,Et,at,pt.width,pt.height)}for(let pt=0;pt<6;pt++)if(D){Tt?it&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pt,0,0,0,J[pt].width,J[pt].height,lt,st,J[pt].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pt,0,at,J[pt].width,J[pt].height,0,lt,st,J[pt].data);for(let te=0;te<Ot.length;te++){let yn=Ot[te].image[pt].image;Tt?it&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pt,te+1,0,0,yn.width,yn.height,lt,st,yn.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pt,te+1,at,yn.width,yn.height,0,lt,st,yn.data)}}else{Tt?it&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pt,0,0,0,lt,st,J[pt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pt,0,at,lt,st,J[pt]);for(let te=0;te<Ot.length;te++){let Ce=Ot[te];Tt?it&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pt,te+1,0,0,lt,st,Ce.image[pt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+pt,te+1,at,lt,st,Ce.image[pt])}}}M(T)&&T.mipmapsAutoUpdate===!0&&v(s.TEXTURE_CUBE_MAP),rt.__version=K.version,T.onUpdate&&T.onUpdate(T)}C.__version=T.version}function de(C,T,B,et,K,rt){let ut=r.convert(B.format,B.colorSpace),Y=r.convert(B.type),$=S(B.internalFormat,ut,Y,B.normalized,B.colorSpace),ot=i.get(T),D=i.get(B);if(D.__renderTarget=T,!ot.__hasExternalTextures){let J=Math.max(1,T.width>>rt),q=Math.max(1,T.height>>rt);K===s.TEXTURE_3D||K===s.TEXTURE_2D_ARRAY?e.texImage3D(K,rt,$,J,q,T.depth,0,ut,Y,null):e.texImage2D(K,rt,$,J,q,0,ut,Y,null)}e.bindFramebuffer(s.FRAMEBUFFER,C),ft(T)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,et,K,D.__webglTexture,0,ce(T)):(K===s.TEXTURE_2D||K>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&K<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,et,K,D.__webglTexture,rt),e.bindFramebuffer(s.FRAMEBUFFER,null)}function Bi(C,T,B){if(s.bindRenderbuffer(s.RENDERBUFFER,C),T.depthBuffer){let et=T.depthTexture,K=et&&et.isDepthTexture?et.type:null,rt=x(T.stencilBuffer,K),ut=T.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;ft(T)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,ce(T),rt,T.width,T.height):B?s.renderbufferStorageMultisample(s.RENDERBUFFER,ce(T),rt,T.width,T.height):s.renderbufferStorage(s.RENDERBUFFER,rt,T.width,T.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,ut,s.RENDERBUFFER,C)}else{let et=T.textures;for(let K=0;K<et.length;K++){let rt=et[K],ut=r.convert(rt.format,rt.colorSpace),Y=r.convert(rt.type),$=S(rt.internalFormat,ut,Y,rt.normalized,rt.colorSpace);ft(T)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,ce(T),$,T.width,T.height):B?s.renderbufferStorageMultisample(s.RENDERBUFFER,ce(T),$,T.width,T.height):s.renderbufferStorage(s.RENDERBUFFER,$,T.width,T.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Re(C,T,B){let et=T.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,C),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let K=i.get(T.depthTexture);K.__renderTarget=T;let rt=et?T.depthTexture.image[0]:T.depthTexture.image;(!K.__webglTexture||rt.width!==T.width||rt.height!==T.height)&&(rt.width=T.width,rt.height=T.height,T.depthTexture.needsUpdate=!0),et?xt(T.depthTexture,0):gt(T.depthTexture,0);let ut=K.__webglTexture,Y=ce(T),$=et?s.TEXTURE_CUBE_MAP_POSITIVE_X+B:s.TEXTURE_2D,ot=T.depthTexture.format===un?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(T.depthTexture.format===sn)ft(T)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,ot,$,ut,0,Y):s.framebufferTexture2D(s.FRAMEBUFFER,ot,$,ut,0);else if(T.depthTexture.format===un)ft(T)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,ot,$,ut,0,Y):s.framebufferTexture2D(s.FRAMEBUFFER,ot,$,ut,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function pi(C){let T=i.get(C),B=C.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==C.depthTexture){let et=C.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),et){let K=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,et.removeEventListener("dispose",K)};et.addEventListener("dispose",K),T.__depthDisposeCallback=K}T.__boundDepthTexture=et}if(C.depthTexture&&!T.__autoAllocateDepthBuffer)if(B)for(let et=0;et<6;et++)Re(T.__webglFramebuffer[et],C,et);else C.texture.mipmaps.length>0?Re(T.__webglFramebuffer[0],C,0):Re(T.__webglFramebuffer,C,0);else if(B){T.__webglDepthbuffer=[];for(let et=0;et<6;et++)if(e.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer[et]),T.__webglDepthbuffer[et]===void 0)T.__webglDepthbuffer[et]=s.createRenderbuffer(),Bi(T.__webglDepthbuffer[et],C,!1);else{let K=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,rt=T.__webglDepthbuffer[et];s.bindRenderbuffer(s.RENDERBUFFER,rt),s.framebufferRenderbuffer(s.FRAMEBUFFER,K,s.RENDERBUFFER,rt)}}else if(C.texture.mipmaps.length>0?e.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=s.createRenderbuffer(),Bi(T.__webglDepthbuffer,C,!1);else{let K=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,rt=T.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,rt),s.framebufferRenderbuffer(s.FRAMEBUFFER,K,s.RENDERBUFFER,rt)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function mi(C,T,B){let et=i.get(C);T!==void 0&&de(et.__webglFramebuffer,C,C.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),B!==void 0&&pi(C)}function gi(C){let T=C.texture,B=i.get(C),et=i.get(T);C.addEventListener("dispose",U),R(C);let K=C.textures,rt=C.isWebGLCubeRenderTarget===!0,ut=K.length>1;if(ut||(et.__webglTexture===void 0&&(et.__webglTexture=s.createTexture()),et.__version=T.version,a.memory.textures++),rt){B.__webglFramebuffer=[];for(let Y=0;Y<6;Y++)if(T.mipmaps.length>0){B.__webglFramebuffer[Y]=[];for(let $=0;$<T.mipmaps.length;$++)B.__webglFramebuffer[Y][$]=s.createFramebuffer()}else B.__webglFramebuffer[Y]=s.createFramebuffer()}else{if(T.mipmaps.length>0){B.__webglFramebuffer=[];for(let Y=0;Y<T.mipmaps.length;Y++)B.__webglFramebuffer[Y]=s.createFramebuffer()}else B.__webglFramebuffer=s.createFramebuffer();if(ut)for(let Y=0,$=K.length;Y<$;Y++){let ot=i.get(K[Y]);ot.__webglTexture===void 0&&(ot.__webglTexture=s.createTexture(),a.memory.textures++)}if(C.samples>0&&ft(C)===!1){B.__webglMultisampledFramebuffer=s.createFramebuffer(),B.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let Y=0;Y<K.length;Y++){let $=K[Y];B.__webglColorRenderbuffer[Y]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,B.__webglColorRenderbuffer[Y]);let ot=r.convert($.format,$.colorSpace),D=r.convert($.type),J=S($.internalFormat,ot,D,$.normalized,$.colorSpace,C.isXRRenderTarget===!0),q=ce(C);s.renderbufferStorageMultisample(s.RENDERBUFFER,q,J,C.width,C.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Y,s.RENDERBUFFER,B.__webglColorRenderbuffer[Y])}s.bindRenderbuffer(s.RENDERBUFFER,null),C.depthBuffer&&(B.__webglDepthRenderbuffer=s.createRenderbuffer(),Bi(B.__webglDepthRenderbuffer,C,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(rt){e.bindTexture(s.TEXTURE_CUBE_MAP,et.__webglTexture),Qt(s.TEXTURE_CUBE_MAP,T);for(let Y=0;Y<6;Y++)if(T.mipmaps.length>0)for(let $=0;$<T.mipmaps.length;$++)de(B.__webglFramebuffer[Y][$],C,T,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+Y,$);else de(B.__webglFramebuffer[Y],C,T,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0);M(T)?v(s.TEXTURE_CUBE_MAP):T.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),e.unbindTexture()}else if(ut){for(let Y=0,$=K.length;Y<$;Y++){let ot=K[Y],D=i.get(ot),J=s.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(J=C.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(J,D.__webglTexture),Qt(J,ot),de(B.__webglFramebuffer,C,ot,s.COLOR_ATTACHMENT0+Y,J,0),M(ot)&&v(J)}e.unbindTexture()}else{let Y=s.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(Y=C.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(Y,et.__webglTexture),Qt(Y,T),T.mipmaps.length>0)for(let $=0;$<T.mipmaps.length;$++)de(B.__webglFramebuffer[$],C,T,s.COLOR_ATTACHMENT0,Y,$);else de(B.__webglFramebuffer,C,T,s.COLOR_ATTACHMENT0,Y,0);M(T)?v(Y):T.mipmaps.length>0&&s.texParameteri(Y,s.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),e.unbindTexture()}C.depthBuffer&&pi(C)}function F(C){let T=C.textures;for(let B=0,et=T.length;B<et;B++){let K=T[B];if(M(K)&&K.mipmapsAutoUpdate===!0){let rt=w(C),ut=i.get(K).__webglTexture;e.bindTexture(rt,ut),v(rt),e.unbindTexture()}}}let xi=[];function le(C){if(C.samples>0){if(ft(C)===!1){let T=C.textures,B=C.width,et=C.height,K=s.COLOR_BUFFER_BIT,rt=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ut=i.get(C),Y=T.length>1;if(Y)for(let ot=0;ot<T.length;ot++)e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ot,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ot,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,ut.__webglMultisampledFramebuffer),C.texture.mipmaps.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ut.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ut.__webglFramebuffer);for(let ot=0;ot<T.length;ot++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(K|=s.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(K|=s.STENCIL_BUFFER_BIT)),Y){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,ut.__webglColorRenderbuffer[ot]);let D=i.get(T[ot]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,D,0)}s.blitFramebuffer(0,0,B,et,0,0,B,et,K,s.NEAREST),l===!0&&(xi.length=0,xi.push(s.COLOR_ATTACHMENT0+ot),C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&xi.push(rt),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,xi))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),Y)for(let ot=0;ot<T.length;ot++){e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ot,s.RENDERBUFFER,ut.__webglColorRenderbuffer[ot]);let D=i.get(T[ot]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ot,s.TEXTURE_2D,D,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ut.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&l){let T=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[T])}}}function ce(C){return Math.min(n.maxSamples,C.samples)}function ft(C){let T=i.get(C);return C.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function Se(C){let T=a.render.frame;h.get(C)!==T&&(h.set(C,T),C.update())}function Rt(C,T){let B=C.colorSpace,et=C.format,K=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||B!==Mr&&B!==dn&&(Vt.getTransfer(B)===Kt?(et!==Ui||K!==ei)&&Ct("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):It("WebGLTextures: Unsupported texture color space:",B)),T}function Dt(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=Nt,this.resetTextureUnits=j,this.getTextureUnits=Q,this.setTextureUnits=St,this.setTexture2D=gt,this.setTexture2DArray=yt,this.setTexture3D=At,this.setTextureCube=xt,this.rebindTextures=mi,this.setupRenderTarget=gi,this.updateRenderTargetMipmap=F,this.updateMultisampleRenderTarget=le,this.setupDepthRenderbuffer=pi,this.setupFrameBufferTexture=de,this.useMultisampledRTT=ft,this.dispose=H}function Tv(s,t){function e(i,n=dn){let r,a=Vt.getTransfer(n);if(i===ei)return s.UNSIGNED_BYTE;if(i===ko)return s.UNSIGNED_SHORT_4_4_4_4;if(i===zo)return s.UNSIGNED_SHORT_5_5_5_1;if(i===$c)return s.UNSIGNED_INT_5_9_9_9_REV;if(i===Zc)return s.UNSIGNED_INT_10F_11F_11F_REV;if(i===qc)return s.BYTE;if(i===Yc)return s.SHORT;if(i===Ws)return s.UNSIGNED_SHORT;if(i===Bo)return s.INT;if(i===Ni)return s.UNSIGNED_INT;if(i===Ti)return s.FLOAT;if(i===Oe)return s.HALF_FLOAT;if(i===Jc)return s.ALPHA;if(i===Kc)return s.RGB;if(i===Ui)return s.RGBA;if(i===sn)return s.DEPTH_COMPONENT;if(i===un)return s.DEPTH_STENCIL;if(i===Ho)return s.RED;if(i===Vo)return s.RED_INTEGER;if(i===Bn)return s.RG;if(i===Go)return s.RG_INTEGER;if(i===Wo)return s.RGBA_INTEGER;if(i===oa||i===la||i===ca||i===ha)if(a===Kt)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===oa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===la)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===ca)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===ha)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===oa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===la)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===ca)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===ha)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Xo||i===qo||i===Yo||i===$o)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Xo)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===qo)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Yo)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===$o)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Zo||i===Jo||i===Ko||i===jo||i===Qo||i===ua||i===tl)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Zo||i===Jo)return a===Kt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Ko)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===jo)return r.COMPRESSED_R11_EAC;if(i===Qo)return r.COMPRESSED_SIGNED_R11_EAC;if(i===ua)return r.COMPRESSED_RG11_EAC;if(i===tl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===el||i===il||i===nl||i===sl||i===rl||i===al||i===ol||i===ll||i===cl||i===hl||i===ul||i===dl||i===fl||i===pl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===el)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===il)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===nl)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===sl)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===rl)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===al)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===ol)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===ll)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===cl)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===hl)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===ul)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===dl)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===fl)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===pl)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===ml||i===gl||i===xl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===ml)return a===Kt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===gl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===xl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===vl||i===_l||i===da||i===yl)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===vl)return r.COMPRESSED_RED_RGTC1_EXT;if(i===_l)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===da)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===yl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===rs?s.UNSIGNED_INT_24_8:s[i]!==void 0?s[i]:null}return{convert:e}}var Ev=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Av=`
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

}`,xh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let i=new Ur(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new oe({vertexShader:Ev,fragmentShader:Av,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new $t(new Si(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},vh=class extends Hi{constructor(t,e){super();let i=this,n=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,m=null,_=typeof XRWebGLBinding<"u",p=new xh,g={},y=e.getContextAttributes(),M=null,v=null,w=[],S=[],x=new ht,b=null,R=null,E=new Ge;E.viewport=new he;let P=new Ge;P.viewport=new he;let U=[E,P],z=new No,L=null,H=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let gt=w[Z];return gt===void 0&&(gt=new Ns,w[Z]=gt),gt.getTargetRaySpace()},this.getControllerGrip=function(Z){let gt=w[Z];return gt===void 0&&(gt=new Ns,w[Z]=gt),gt.getGripSpace()},this.getHand=function(Z){let gt=w[Z];return gt===void 0&&(gt=new Ns,w[Z]=gt),gt.getHandSpace()};function X(Z){let gt=S.indexOf(Z.inputSource);if(gt===-1)return;let yt=w[gt];yt!==void 0&&(yt.update(Z.inputSource,Z.frame,c||a),yt.dispatchEvent({type:Z.type,data:Z.inputSource}))}function V(){n.removeEventListener("select",X),n.removeEventListener("selectstart",X),n.removeEventListener("selectend",X),n.removeEventListener("squeeze",X),n.removeEventListener("squeezestart",X),n.removeEventListener("squeezeend",X),n.removeEventListener("end",V),n.removeEventListener("inputsourceschange",tt);for(let Z=0;Z<w.length;Z++){let gt=S[Z];gt!==null&&(S[Z]=null,w[Z].disconnect(gt))}L=null,H=null,p.reset();for(let Z in g)delete g[Z];if(t.setRenderTarget(M),f=null,d=null,u=null,n=null,v=null,Nt.stop(),i.isPresenting=!1,t.setPixelRatio(b),t.setSize(x.width,x.height,!1),R!==null){let Z=R.camera;Z.fov=R.fov,Z.zoom=R.zoom,Z.updateProjectionMatrix(),R=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){r=Z,i.isPresenting===!0&&Ct("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){o=Z,i.isPresenting===!0&&Ct("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Z){c=Z},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&_&&(u=new XRWebGLBinding(n,e)),u},this.getFrame=function(){return m},this.getSession=function(){return n},this.setSession=async function(Z){if(n=Z,n!==null){if(M=t.getRenderTarget(),n.addEventListener("select",X),n.addEventListener("selectstart",X),n.addEventListener("selectend",X),n.addEventListener("squeeze",X),n.addEventListener("squeezestart",X),n.addEventListener("squeezeend",X),n.addEventListener("end",V),n.addEventListener("inputsourceschange",tt),y.xrCompatible!==!0&&await e.makeXRCompatible(),b=t.getPixelRatio(),t.getSize(x),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let yt=null,At=null,xt=null;y.depth&&(xt=y.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,yt=y.stencil?un:sn,At=y.stencil?rs:Ni);let Ft={colorFormat:e.RGBA8,depthFormat:xt,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(Ft),n.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),v=new we(d.textureWidth,d.textureHeight,{format:Ui,type:ei,depthTexture:new ln(d.textureWidth,d.textureHeight,At,void 0,void 0,void 0,void 0,void 0,void 0,yt),stencilBuffer:y.stencil,colorSpace:t.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let yt={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(n,e,yt),n.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),v=new we(f.framebufferWidth,f.framebufferHeight,{format:Ui,type:ei,colorSpace:t.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await n.requestReferenceSpace(o),Nt.setContext(n),Nt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(n!==null)return n.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function tt(Z){for(let gt=0;gt<Z.removed.length;gt++){let yt=Z.removed[gt],At=S.indexOf(yt);At>=0&&(S[At]=null,w[At].disconnect(yt))}for(let gt=0;gt<Z.added.length;gt++){let yt=Z.added[gt],At=S.indexOf(yt);if(At===-1){for(let Ft=0;Ft<w.length;Ft++)if(Ft>=S.length){S.push(yt),At=Ft;break}else if(S[Ft]===null){S[Ft]=yt,At=Ft;break}if(At===-1)break}let xt=w[At];xt&&xt.connect(yt)}}function W(Z,gt){gt===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(gt.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(n===null)return;let gt=Z.near,yt=Z.far;p.texture!==null&&(p.depthNear>0&&(gt=p.depthNear),p.depthFar>0&&(yt=p.depthFar)),z.near=P.near=E.near=gt,z.far=P.far=E.far=yt,(L!==z.near||H!==z.far)&&(n.updateRenderState({depthNear:z.near,depthFar:z.far}),L=z.near,H=z.far),z.layers.mask=Z.layers.mask|6,E.layers.mask=z.layers.mask&-5,P.layers.mask=z.layers.mask&-3;let At=Z.parent,xt=z.cameras;W(z,At);for(let Ft=0;Ft<xt.length;Ft++)W(xt[Ft],At);z.projectionMatrix.copy(E.projectionMatrix),z.projectionMatrixInverse.copy(E.projectionMatrixInverse),R===null&&Z.isPerspectiveCamera&&(R={camera:Z,fov:Z.fov,zoom:Z.zoom}),j(Z,z,At)};function j(Z,gt,yt){yt===null?Z.matrix.copy(gt.matrixWorld):(Z.matrix.copy(yt.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(gt.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(gt.projectionMatrix),Z.projectionMatrixInverse.copy(gt.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=uo*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return z},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(Z){l=Z,d!==null&&(d.fixedFoveation=Z),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Z)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(z)},this.getCameraTexture=function(Z){return g[Z]};let Q=null;function St(Z,gt){if(h=gt.getViewerPose(c||a),m=gt,h!==null){let yt=h.views;f!==null&&(t.setRenderTargetFramebuffer(v,f.framebuffer),t.setRenderTarget(v));let At=!1;yt.length!==z.cameras.length&&(z.cameras.length=0,At=!0);for(let Pt=0;Pt<yt.length;Pt++){let Qt=yt[Pt],ie=null;if(f!==null)ie=f.getViewport(Qt);else{let Ne=u.getViewSubImage(d,Qt);ie=Ne.viewport,Pt===0&&(t.setRenderTargetTextures(v,Ne.colorTexture,Ne.depthStencilTexture),t.setRenderTarget(v))}let Xt=U[Pt];Xt===void 0&&(Xt=new Ge,Xt.layers.enable(Pt),Xt.viewport=new he,U[Pt]=Xt),Xt.matrix.fromArray(Qt.transform.matrix),Xt.matrix.decompose(Xt.position,Xt.quaternion,Xt.scale),Xt.projectionMatrix.fromArray(Qt.projectionMatrix),Xt.projectionMatrixInverse.copy(Xt.projectionMatrix).invert(),Xt.viewport.set(ie.x,ie.y,ie.width,ie.height),Pt===0&&(z.matrix.copy(Xt.matrix),z.matrix.decompose(z.position,z.quaternion,z.scale)),At===!0&&z.cameras.push(Xt)}let xt=n.enabledFeatures;if(xt&&xt.includes("depth-sensing")&&n.depthUsage=="gpu-optimized"&&_){u=i.getBinding();let Pt=u.getDepthInformation(yt[0]);Pt&&Pt.isValid&&Pt.texture&&p.init(Pt,n.renderState)}if(xt&&xt.includes("camera-access")&&_){t.state.unbindTexture(),u=i.getBinding();for(let Pt=0;Pt<yt.length;Pt++){let Qt=yt[Pt].camera;if(Qt){let ie=g[Qt];ie||(ie=new Ur,g[Qt]=ie);let Xt=u.getCameraImage(Qt);ie.sourceTexture=Xt}}}}for(let yt=0;yt<w.length;yt++){let At=S[yt],xt=w[yt];At!==null&&xt!==void 0&&xt.update(At,gt,c||a)}Q&&Q(Z,gt),gt.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:gt}),m=null}let Nt=new Yd;Nt.setAnimationLoop(St),this.setAnimationLoop=function(Z){Q=Z},this.dispose=function(){}}},Rv=new Zt,sf=new Lt;sf.set(-1,0,0,0,1,0,0,0,1);function Cv(s,t){function e(p,g){p.matrixAutoUpdate===!0&&p.updateMatrix(),g.value.copy(p.matrix)}function i(p,g){g.color.getRGB(p.fogColor.value,rh(s)),g.isFog?(p.fogNear.value=g.near,p.fogFar.value=g.far):g.isFogExp2&&(p.fogDensity.value=g.density)}function n(p,g,y,M,v){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(p,g):g.isMeshLambertMaterial?(r(p,g),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(p,g),u(p,g)):g.isMeshPhongMaterial?(r(p,g),h(p,g),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(p,g),d(p,g),g.isMeshPhysicalMaterial&&f(p,g,v)):g.isMeshMatcapMaterial?(r(p,g),m(p,g)):g.isMeshDepthMaterial?r(p,g):g.isMeshDistanceMaterial?(r(p,g),_(p,g)):g.isMeshNormalMaterial?r(p,g):g.isLineBasicMaterial?(a(p,g),g.isLineDashedMaterial&&o(p,g)):g.isPointsMaterial?l(p,g,y,M):g.isSpriteMaterial?c(p,g):g.isShadowMaterial?(p.color.value.copy(g.color),p.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(p,g){p.opacity.value=g.opacity,g.color&&p.diffuse.value.copy(g.color),g.emissive&&p.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(p.map.value=g.map,e(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,e(g.alphaMap,p.alphaMapTransform)),g.bumpMap&&(p.bumpMap.value=g.bumpMap,e(g.bumpMap,p.bumpMapTransform),p.bumpScale.value=g.bumpScale,g.side===Fe&&(p.bumpScale.value*=-1)),g.normalMap&&(p.normalMap.value=g.normalMap,e(g.normalMap,p.normalMapTransform),p.normalScale.value.copy(g.normalScale),g.side===Fe&&p.normalScale.value.negate()),g.displacementMap&&(p.displacementMap.value=g.displacementMap,e(g.displacementMap,p.displacementMapTransform),p.displacementScale.value=g.displacementScale,p.displacementBias.value=g.displacementBias),g.emissiveMap&&(p.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,p.emissiveMapTransform)),g.specularMap&&(p.specularMap.value=g.specularMap,e(g.specularMap,p.specularMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest);let y=t.get(g),M=y.envMap,v=y.envMapRotation;M&&(p.envMap.value=M,p.envMapRotation.value.setFromMatrix4(Rv.makeRotationFromEuler(v)).transpose(),M.isCubeTexture&&M.isRenderTargetTexture===!1&&p.envMapRotation.value.premultiply(sf),p.reflectivity.value=g.reflectivity,p.ior.value=g.ior,p.refractionRatio.value=g.refractionRatio),g.lightMap&&(p.lightMap.value=g.lightMap,p.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,p.lightMapTransform)),g.aoMap&&(p.aoMap.value=g.aoMap,p.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,p.aoMapTransform))}function a(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,g.map&&(p.map.value=g.map,e(g.map,p.mapTransform))}function o(p,g){p.dashSize.value=g.dashSize,p.totalSize.value=g.dashSize+g.gapSize,p.scale.value=g.scale}function l(p,g,y,M){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.size.value=g.size*y,p.scale.value=M*.5,g.map&&(p.map.value=g.map,e(g.map,p.uvTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,e(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function c(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.rotation.value=g.rotation,g.map&&(p.map.value=g.map,e(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,e(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function h(p,g){p.specular.value.copy(g.specular),p.shininess.value=Math.max(g.shininess,1e-4)}function u(p,g){g.gradientMap&&(p.gradientMap.value=g.gradientMap)}function d(p,g){p.metalness.value=g.metalness,g.metalnessMap&&(p.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,p.metalnessMapTransform)),p.roughness.value=g.roughness,g.roughnessMap&&(p.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,p.roughnessMapTransform)),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)}function f(p,g,y){p.ior.value=g.ior,g.diffuseRoughness>0&&(p.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(p.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,p.diffuseRoughnessMapTransform))),g.sheen>0&&(p.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),p.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(p.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,p.sheenColorMapTransform)),g.sheenRoughnessMap&&(p.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,p.sheenRoughnessMapTransform))),g.clearcoat>0&&(p.clearcoat.value=g.clearcoat,p.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(p.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,p.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(p.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Fe&&p.clearcoatNormalScale.value.negate())),g.dispersion>0&&(p.dispersion.value=g.dispersion),g.retroreflectivity>0&&(p.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(p.iridescence.value=g.iridescence,p.iridescenceIOR.value=g.iridescenceIOR,p.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,p.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(p.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,p.iridescenceMapTransform)),g.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),g.transmission>0&&(p.transmission.value=g.transmission,p.transmissionSamplerMap.value=y.texture,p.transmissionSamplerSize.value.set(y.width,y.height),g.transmissionMap&&(p.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,p.transmissionMapTransform)),p.thickness.value=g.thickness,g.thicknessMap&&(p.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=g.attenuationDistance,p.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(p.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(p.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=g.specularIntensity,p.specularColor.value.copy(g.specularColor),g.specularColorMap&&(p.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,p.specularColorMapTransform)),g.specularIntensityMap&&(p.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,p.specularIntensityMapTransform))}function m(p,g){g.matcap&&(p.matcap.value=g.matcap)}function _(p,g){let y=t.get(g).light;p.referencePosition.value.setFromMatrixPosition(y.matrixWorld),p.nearDistance.value=y.shadow.camera.near,p.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:n}}function Pv(s,t,e,i){let n={},r={};function a(y,M){let v=M.program;i.uniformBlockBinding(y,v,n[y.id])}function o(y,M){let v=n[y.id];v===void 0&&(m(y),v=l(y),n[y.id]=v,y.addEventListener("dispose",p));let w=M.program;i.updateUBOMapping(y,w);let S=t.render.frame;r[y.id]!==S&&(c(y),r[y.id]=S)}function l(y){let M=s.createBuffer(),v=y.__size,w=y.usage;return s.bindBuffer(s.UNIFORM_BUFFER,M),s.bufferData(s.UNIFORM_BUFFER,v,w),s.bindBuffer(s.UNIFORM_BUFFER,null),M}function c(y){let M=n[y.id],v=y.uniforms,w=y.__cache;s.bindBuffer(s.UNIFORM_BUFFER,M);for(let S=0,x=v.length;S<x;S++){let b=v[S];if(Array.isArray(b))for(let R=0,E=b.length;R<E;R++)h(b[R],S,R,w);else h(b,S,0,w)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function h(y,M,v,w){if(d(y,M,v,w)===!0){let S=y.__offset,x=y.value;if(Array.isArray(x)){let b=0;for(let R=0;R<x.length;R++){let E=x[R],P=_(E,!0);u(E,y.__data,b),b+=P.storage/Float32Array.BYTES_PER_ELEMENT}}else u(x,y.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,S,y.__data)}}function u(y,M,v){typeof y=="number"||typeof y=="boolean"?M[v]=y:y.isMatrix3?(M[v]=y.elements[0],M[v+1]=y.elements[1],M[v+2]=y.elements[2],M[v+3]=0,M[v+4]=y.elements[3],M[v+5]=y.elements[4],M[v+6]=y.elements[5],M[v+7]=0,M[v+8]=y.elements[6],M[v+9]=y.elements[7],M[v+10]=y.elements[8],M[v+11]=0):ArrayBuffer.isView(y)?M.set(y.subarray(0,M.length-v),v):y.toArray(M,v)}function d(y,M,v,w){let S=y.value,x=M+"_"+v;if(Array.isArray(S)){w[x]===void 0&&(w[x]=[]);let b=w[x],R=!1;for(let E=0;E<S.length;E++)f(S[E],b,E)===!0&&(R=!0);return R}return f(S,w,x)}function f(y,M,v){if(M[v]===void 0)return typeof y=="number"||typeof y=="boolean"?M[v]=y:ArrayBuffer.isView(y)?M[v]=y.slice():M[v]=y.clone(),!0;{let w=M[v];if(typeof y=="number"||typeof y=="boolean"){if(w!==y)return M[v]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(w.equals(y)===!1)return w.copy(y),!0}}return!1}function m(y){let M=y.uniforms,v=0,w=16;for(let x=0,b=M.length;x<b;x++){let R=Array.isArray(M[x])?M[x]:[M[x]];for(let E=0,P=R.length;E<P;E++){let U=R[E],z=Array.isArray(U.value)?U.value:[U.value],L=Array.isArray(M[x])||Array.isArray(U.value),H=v;for(let V=0,tt=z.length;V<tt;V++){let W=z[V],j=_(W,L),Q=v%w,St=Q%j.boundary,Nt=Q+St;v+=St,Nt!==0&&w-Nt<j.storage&&(v+=w-Nt),V===0&&(H=v),v+=j.storage}let X=U.type==="int"?Int32Array:U.type==="uint"?Uint32Array:Float32Array;U.__data=new X((v-H)/Float32Array.BYTES_PER_ELEMENT),U.__offset=H}}let S=v%w;return S>0&&(v+=w-S),y.__size=v,y.__cache={},this}function _(y,M){let v={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(v.boundary=4,v.storage=4):y.isVector2?(v.boundary=8,v.storage=8):y.isVector3||y.isColor?(v.boundary=16,v.storage=12):y.isVector4?(v.boundary=16,v.storage=16):y.isMatrix3?(v.boundary=16,v.storage=48):y.isMatrix4?(v.boundary=16,v.storage=64):y.isTexture?Ct("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(v.boundary=16,v.storage=y.byteLength):Ct("WebGLRenderer: Unsupported uniform value type.",y),M===!0&&(v.boundary=16,v.storage=Math.ceil(v.storage/16)*16),v}function p(y){let M=y.target;M.removeEventListener("dispose",p),s.deleteBuffer(n[M.id]),delete n[M.id],delete r[M.id]}function g(){for(let y in n)s.deleteBuffer(n[y]);n={},r={}}return{bind:a,update:o,dispose:g}}var Iv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Wi=null;function Lv(){return Wi===null&&(Wi=new Ir(Iv,16,16,Bn,Oe),Wi.name="DFG_LUT",Wi.minFilter=$e,Wi.magFilter=$e,Wi.wrapS=zi,Wi.wrapT=zi,Wi.generateMipmaps=!1,Wi.needsUpdate=!0),Wi}var Tl=class{constructor(t={}){let{canvas:e=pd(),context:i=null,depth:n=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=ei}=t;this.isWebGLRenderer=!0;let m;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=i.getContextAttributes().alpha}else m=a;let _=f,p=new Set([Wo,Go,Vo]),g=new Set([ei,Ni,Ws,rs,ko,zo]),y=new Uint32Array(4),M=new Int32Array(4),v={textures:[],min:[],max:[],resolution:[]},w=null,S=null,x=[],b=[],R=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Gi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let E=this,P=!1,U=null,z=null,L=null,H=null;this._outputColorSpace=ai;let X=0,V=0,tt=null,W=-1,j=null,Q=new he,St=new he,Nt=null,Z=new nt(0),gt=0,yt=e.width,At=e.height,xt=1,Ft=null,ve=null,Pt=new he(0,0,yt,At),Qt=new he(0,0,yt,At),ie=!1,Xt=new Rn,Ne=new go,be=!1,Qe=!1,de=new Zt,Bi=new I,Re=new he,pi={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},mi=!1;function gi(){return tt===null?xt:1}let F=i;function xi(A,N){return e.getContext(A,N)}let le,ce,ft,Se,Rt,Dt,C,T,B,et,K,rt,ut,Y,$,ot,D,J,q,lt,st,at,Tt;try{let A={alpha:!0,depth:n,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"187"}`),e.addEventListener("webglcontextlost",Et,!1),e.addEventListener("webglcontextrestored",Ot,!1),e.addEventListener("webglcontextcreationerror",pt,!1),F===null){let N="webgl2";if(F=xi(N,A),F===null)throw xi(N)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}kt()}catch(A){throw e.removeEventListener("webglcontextlost",Et,!1),e.removeEventListener("webglcontextrestored",Ot,!1),e.removeEventListener("webglcontextcreationerror",pt,!1),It("WebGLRenderer: "+A.message),A}function kt(){le=new Gg(F),le.init(),st=new Tv(F,le),ce=new Lg(F,le,t,st),ft=new Sv(F,le),ce.reversedDepthBuffer&&d&&ft.buffers.depth.setReversed(!0),z=F.createFramebuffer(),L=F.createFramebuffer(),H=F.createFramebuffer(),Se=new qg(F),Rt=new cv,Dt=new wv(F,le,ft,Rt,ce,st,Se),C=new Vg(E),T=new $p(F),at=new Pg(F,T),B=new Wg(F,T,Se,at),et=new $g(F,B,T,at,Se),J=new Yg(F,ce,Dt),$=new Dg(Rt),K=new lv(E,C,le,ce,at,$),rt=new Cv(E,Rt),ut=new uv,Y=new xv(le),D=new Cg(E,C,ft,et,m,l),ot=new bv(E,et,ce),Tt=new Pv(F,Se,ce,ft),q=new Ig(F,le,Se),lt=new Xg(F,le,Se),Se.programs=K.programs,E.capabilities=ce,E.extensions=le,E.properties=Rt,E.renderLists=ut,E.shadowMap=ot,E.state=ft,E.info=Se}_!==ei&&(R=new Jg(_,e.width,e.height,o,n,r));let it=new vh(E,F);this.xr=it,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let A=le.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){let A=le.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return xt},this.setPixelRatio=function(A){A!==void 0&&(xt=A,this.setSize(yt,At,!1))},this.getSize=function(A){return A.set(yt,At)},this.setSize=function(A,N,G=!0){if(it.isPresenting){Ct("WebGLRenderer: Can't change size while VR device is presenting.");return}yt=A,At=N,e.width=Math.floor(A*xt),e.height=Math.floor(N*xt),G===!0&&(e.style.width=A+"px",e.style.height=N+"px"),R!==null&&R.setSize(e.width,e.height),this.setViewport(0,0,A,N)},this.getDrawingBufferSize=function(A){return A.set(yt*xt,At*xt).floor()},this.setDrawingBufferSize=function(A,N,G){yt=A,At=N,xt=G,e.width=Math.floor(A*G),e.height=Math.floor(N*G),this.setViewport(0,0,A,N)},this.setEffects=function(A){if(_===ei){It("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(A){for(let N=0;N<A.length;N++)if(A[N].isOutputPass===!0){Ct("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}R.setEffects(A||[])},this.getCurrentViewport=function(A){return A.copy(Q)},this.getViewport=function(A){return A.copy(Pt)},this.setViewport=function(A,N,G,O){A.isVector4?Pt.set(A.x,A.y,A.z,A.w):Pt.set(A,N,G,O),ft.viewport(Q.copy(Pt).multiplyScalar(gi()).round())},this.getScissor=function(A){return A.copy(Qt)},this.setScissor=function(A,N,G,O){A.isVector4?Qt.set(A.x,A.y,A.z,A.w):Qt.set(A,N,G,O),ft.scissor(St.copy(Qt).multiplyScalar(gi()).round())},this.getScissorTest=function(){return ie},this.setScissorTest=function(A){ft.setScissorTest(ie=A)},this.setOpaqueSort=function(A){Ft=A},this.setTransparentSort=function(A){ve=A},this.getClearColor=function(A){return A.copy(D.getClearColor())},this.setClearColor=function(){D.setClearColor(...arguments)},this.getClearAlpha=function(){return D.getClearAlpha()},this.setClearAlpha=function(){D.setClearAlpha(...arguments)},this.clear=function(A=!0,N=!0,G=!0){let O=0;if(A){let k=!1;if(tt!==null){let dt=tt.texture.format;k=p.has(dt)}if(k){let dt=tt.texture.type,_t=g.has(dt),ct=D.getClearColor(),vt=D.getClearAlpha(),wt=ct.r,Ut=ct.g,qt=ct.b;_t?(y[0]=wt,y[1]=Ut,y[2]=qt,y[3]=vt,F.clearBufferuiv(F.COLOR,0,y)):(M[0]=wt,M[1]=Ut,M[2]=qt,M[3]=vt,F.clearBufferiv(F.COLOR,0,M))}else O|=F.COLOR_BUFFER_BIT}N&&(O|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),G&&(O|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),O!==0&&F.clear(O)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(A){A.setRenderer(this),U=A},this.dispose=function(){e.removeEventListener("webglcontextlost",Et,!1),e.removeEventListener("webglcontextrestored",Ot,!1),e.removeEventListener("webglcontextcreationerror",pt,!1),D.dispose(),ut.dispose(),Y.dispose(),Dt.dispose(),Rt.dispose(),C.dispose(),et.dispose(),B.dispose(),at.dispose(),Tt.dispose(),K.dispose(),it.dispose(),it.removeEventListener("sessionstart",qh),it.removeEventListener("sessionend",Yh),Wn.stop()};function Et(A){A.preventDefault(),ih("WebGLRenderer: Context Lost."),P=!0}function Ot(){ih("WebGLRenderer: Context Restored."),P=!1;let A=Se.autoReset,N=ot.enabled,G=ot.autoUpdate,O=ot.needsUpdate,k=ot.type;kt(),Se.autoReset=A,ot.enabled=N,ot.autoUpdate=G,ot.needsUpdate=O,ot.type=k}function pt(A){It("WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function te(A){let N=A.target;N.removeEventListener("dispose",te),Ce(N)}function Ce(A){yn(A),Rt.remove(A)}function yn(A){let N=Rt.get(A).programs;N!==void 0&&(N.forEach(function(G){K.releaseProgram(G)}),A.isShaderMaterial&&K.releaseShaderCache(A))}this.renderBufferDirect=function(A,N,G,O,k,dt){N===null&&(N=pi);let _t=k.isMesh&&k.matrixWorld.determinantAffine()<0,ct=Rf(A,N,G,O,k);ft.setMaterial(O,_t);let vt=G.index,wt=1;if(O.wireframe===!0){if(vt=B.getWireframeAttribute(G),vt===void 0)return;wt=2}let Ut=G.drawRange,qt=G.attributes.position,Mt=Ut.start*wt,Yt=(Ut.start+Ut.count)*wt;dt!==null&&(Mt=Math.max(Mt,dt.start*wt),Yt=Math.min(Yt,(dt.start+dt.count)*wt)),vt!==null?(Mt=Math.max(Mt,0),Yt=Math.min(Yt,vt.count)):qt!=null&&(Mt=Math.max(Mt,0),Yt=Math.min(Yt,qt.count));let _e=Yt-Mt;if(_e<0||_e===1/0)return;at.setup(k,O,ct,G,vt);let se,ne=q;if(vt!==null&&(se=T.get(vt),ne=lt,ne.setIndex(se)),k.isMesh)O.wireframe===!0?(ft.setLineWidth(O.wireframeLinewidth*gi()),ne.setMode(F.LINES)):ne.setMode(F.TRIANGLES);else if(k.isLine){let ke=O.linewidth;ke===void 0&&(ke=1),ft.setLineWidth(ke*gi()),k.isLineSegments?ne.setMode(F.LINES):k.isLineLoop?ne.setMode(F.LINE_LOOP):ne.setMode(F.LINE_STRIP)}else k.isPoints?ne.setMode(F.POINTS):k.isSprite&&ne.setMode(F.TRIANGLES);if(k.isBatchedMesh)if(le.get("WEBGL_multi_draw"))ne.renderMultiDraw(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount);else{let ke=k._multiDrawStarts,bt=k._multiDrawCounts,Ye=k._multiDrawCount,jt=vt?T.get(vt).bytesPerElement:1,Xn=Rt.get(O).currentProgram.getUniforms();for(let ze=0;ze<Ye;ze++)Xn.setValue(F,"_gl_DrawID",ze),ne.render(ke[ze]/jt,bt[ze])}else if(k.isInstancedMesh)ne.renderInstances(Mt,_e,k.count);else if(G.isInstancedBufferGeometry){let ke=G._maxInstanceCount!==void 0?G._maxInstanceCount:1/0,bt=Math.min(G.instanceCount,ke);ne.renderInstances(Mt,_e,bt)}else ne.render(Mt,_e)};function Xh(A,N,G,O){U!==null&&A.isNodeMaterial&&U.setObject(O,A),be===!0&&$.setState(A,G,!1),A.transparent===!0&&A.side===me&&A.forceSinglePass===!1?(A.side=Fe,A.needsUpdate=!0,cr(A,N,O),A.side=Fn,A.needsUpdate=!0,cr(A,N,O),A.side=me):cr(A,N,O)}this.compile=function(A,N,G=null){G===null&&(G=A),U!==null&&U.renderStart(A,N,G),S=Y.get(G),S.init(N),b.push(S),G.traverseVisible(function(k){k.isLight&&k.layers.test(N.layers)&&(S.pushLight(k),k.castShadow&&S.pushShadow(k))}),A!==G&&A.traverseVisible(function(k){k.isLight&&k.layers.test(N.layers)&&(S.pushLight(k),k.castShadow&&S.pushShadow(k))}),S.setupLights(),U!==null&&U.updateLights(S.state.lightsArray),Qe=this.localClippingEnabled,be=$.init(this.clippingPlanes,Qe),be===!0&&$.setGlobalState(this.clippingPlanes,N),U!==null&&ot.render(S.state.shadowsArray,G,N);let O=new Set;return A.traverse(function(k){if(!(k.isMesh||k.isPoints||k.isLine||k.isSprite))return;let dt=k.material;if(dt)if(Array.isArray(dt))for(let _t=0;_t<dt.length;_t++){let ct=dt[_t];Xh(ct,G,N,k),O.add(ct)}else Xh(dt,G,N,k),O.add(dt)}),S=b.pop(),U!==null&&U.renderEnd(),O},this.compileAsync=function(A,N,G=null){let O=this.compile(A,N,G);return new Promise(k=>{function dt(){if(O.forEach(function(_t){let vt=Rt.get(_t).currentProgram;(vt===void 0||vt.isReady())&&O.delete(_t)}),O.size===0){k(A);return}setTimeout(dt,10)}le.get("KHR_parallel_shader_compile")!==null?dt():setTimeout(dt,10)})};let Ql=null;function Ef(A){Ql&&Ql(A)}function qh(){Wn.stop()}function Yh(){Wn.start()}let Wn=new Yd;Wn.setAnimationLoop(Ef),typeof self<"u"&&Wn.setContext(self),this.setAnimationLoop=function(A){Ql=A,it.setAnimationLoop(A),A===null?Wn.stop():Wn.start()},it.addEventListener("sessionstart",qh),it.addEventListener("sessionend",Yh),this.render=function(A,N){if(N!==void 0&&N.isCamera!==!0){It("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;U!==null&&U.renderStart(A,N);let G=it.enabled===!0&&it.isPresenting===!0,O=R!==null&&(tt===null||G)&&R.begin(E,tt);if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),N.parent===null&&N.matrixWorldAutoUpdate===!0&&N.updateMatrixWorld(),it.enabled===!0&&it.isPresenting===!0&&(R===null||R.isCompositing()===!1)&&(it.cameraAutoUpdate===!0&&it.updateCamera(N),N=it.getCamera()),A.isScene===!0&&A.onBeforeRender(E,A,N,tt),S=Y.get(A,b.length),S.init(N),S.state.textureUnits=Dt.getTextureUnits(),b.push(S),de.multiplyMatrices(N.projectionMatrix,N.matrixWorldInverse),N.isArrayCamera?Ne.setFromArrayCamera(N):Xt.setFromProjectionMatrix(de,_i,N.reversedDepth),Qe=this.localClippingEnabled,be=$.init(this.clippingPlanes,Qe),w=ut.get(A,x.length),w.init(),x.push(w),this.info.render.frame++,it.enabled===!0&&it.isPresenting===!0){let _t=E.xr.getDepthSensingMesh();_t!==null&&tc(_t,N,-1/0,E.sortObjects)}tc(A,N,0,E.sortObjects),w.finish(),U!==null&&U.updateLights(S.state.lightsArray),E.sortObjects===!0&&w.sort(Ft,ve),mi=it.enabled===!1||it.isPresenting===!1||it.hasDepthSensing()===!1,mi&&D.addToRenderList(w,A),this.info.autoReset===!0&&this.info.reset(),be===!0&&$.beginShadows();let k=S.state.shadowsArray;if(ot.render(k,A,N),be===!0&&$.endShadows(),(O&&R.hasRenderPass())===!1){let _t=w.opaque,ct=w.transmissive;if(S.setupLights(),N.isArrayCamera){let vt=N.cameras;if(ct.length>0)for(let wt=0,Ut=vt.length;wt<Ut;wt++){let qt=vt[wt];Zh(_t,ct,A,qt)}mi&&D.render(A);for(let wt=0,Ut=vt.length;wt<Ut;wt++){let qt=vt[wt];$h(w,A,qt,qt.viewport)}}else ct.length>0&&Zh(_t,ct,A,N),mi&&D.render(A),$h(w,A,N)}tt!==null&&V===0&&(Dt.updateMultisampleRenderTarget(tt),Dt.updateRenderTargetMipmap(tt)),O&&R.end(E),A.isScene===!0&&A.onAfterRender(E,A,N),at.resetDefaultState(),W=-1,j=null,b.pop(),b.length>0?(S=b[b.length-1],Dt.setTextureUnits(S.state.textureUnits),be===!0&&$.setGlobalState(E.clippingPlanes,S.state.camera)):S=null,x.pop(),x.length>0?w=x[x.length-1]:w=null,U!==null&&U.renderEnd()};function tc(A,N,G,O){if(A.visible===!1)return;if(A.layers.test(N.layers)){if(A.isGroup)G=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(N);else if(A.isLight)S.pushLight(A),A.castShadow&&S.pushShadow(A);else if(A.isSprite){let _t=N.isArrayCamera?Ne:Xt;if(!A.frustumCulled||A.intersectsFrustum(_t)){O&&Re.setFromMatrixPosition(A.matrixWorld).applyMatrix4(de);let ct=et.update(A),vt=A.material;vt.visible&&w.push(A,ct,vt,G,Re.z,null,N)}}else if(A.isMesh||A.isLine||A.isPoints){let _t=N.isArrayCamera?Ne:Xt;if(!A.frustumCulled||A.intersectsFrustum(_t)){let ct=et.update(A),vt=A.material;if(O&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),Re.copy(A.boundingSphere.center)):(ct.boundingSphere===null&&ct.computeBoundingSphere(),Re.copy(ct.boundingSphere.center)),Re.applyMatrix4(A.matrixWorld).applyMatrix4(de)),Array.isArray(vt)){let wt=ct.groups;for(let Ut=0,qt=wt.length;Ut<qt;Ut++){let Mt=wt[Ut],Yt=vt[Mt.materialIndex];Yt&&Yt.visible&&w.push(A,ct,Yt,G,Re.z,Mt,N)}}else vt.visible&&w.push(A,ct,vt,G,Re.z,null,N)}}}let dt=A.children;for(let _t=0,ct=dt.length;_t<ct;_t++)tc(dt[_t],N,G,O)}function $h(A,N,G,O){let{opaque:k,transmissive:dt,transparent:_t}=A;S.setupLightsView(G),be===!0&&$.setGlobalState(E.clippingPlanes,G),O&&ft.viewport(Q.copy(O)),k.length>0&&Ea(k,N,G),dt.length>0&&Ea(dt,N,G),_t.length>0&&Ea(_t,N,G),ft.buffers.depth.setTest(!0),ft.buffers.depth.setMask(!0),ft.buffers.color.setMask(!0),ft.setPolygonOffset(!1)}function Zh(A,N,G,O){if((G.isScene===!0?G.overrideMaterial:null)!==null)return;if(S.state.transmissionRenderTarget[O.id]===void 0){let Mt=le.has("EXT_color_buffer_half_float")||le.has("EXT_color_buffer_float");S.state.transmissionRenderTarget[O.id]=new we(1,1,{generateMipmaps:!0,type:Mt?Oe:ei,minFilter:hn,samples:Math.max(4,ce.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Vt.workingColorSpace})}let dt=S.state.transmissionRenderTarget[O.id],_t=O.viewport||Q;dt.setSize(_t.z*E.transmissionResolutionScale,_t.w*E.transmissionResolutionScale);let ct=E.getRenderTarget(),vt=E.getActiveCubeFace(),wt=E.getActiveMipmapLevel();E.setRenderTarget(dt),E.getClearColor(Z),gt=E.getClearAlpha(),gt<1&&E.setClearColor(16777215,.5),E.clear(),mi&&D.render(G);let Ut=E.toneMapping;E.toneMapping=Gi;let qt=O.viewport;if(O.viewport!==void 0&&(O.viewport=void 0),S.setupLightsView(O),be===!0&&$.setGlobalState(E.clippingPlanes,O),Ea(A,G,O),Dt.updateMultisampleRenderTarget(dt),Dt.updateRenderTargetMipmap(dt),le.has("WEBGL_multisampled_render_to_texture")===!1){let Mt=!1;for(let Yt=0,_e=N.length;Yt<_e;Yt++){let se=N[Yt],{object:ne,geometry:ke,material:bt,group:Ye}=se;if(bt.side===me&&ne.layers.test(O.layers)){let jt=bt.side;bt.side=Fe,bt.needsUpdate=!0,Jh(ne,G,O,ke,bt,Ye),bt.side=jt,bt.needsUpdate=!0,Mt=!0}}Mt===!0&&(Dt.updateMultisampleRenderTarget(dt),Dt.updateRenderTargetMipmap(dt))}E.setRenderTarget(ct,vt,wt),E.setClearColor(Z,gt),qt!==void 0&&(O.viewport=qt),E.toneMapping=Ut}function Ea(A,N,G){let O=N.isScene===!0?N.overrideMaterial:null;for(let k=0,dt=A.length;k<dt;k++){let _t=A[k],{object:ct,geometry:vt,group:wt}=_t,Ut=_t.material;Ut.allowOverride===!0&&O!==null&&(Ut=O),ct.layers.test(G.layers)&&Jh(ct,N,G,vt,Ut,wt)}}function Jh(A,N,G,O,k,dt){U!==null&&k.isNodeMaterial&&U.setObject(A,k),A.onBeforeRender(E,N,G,O,k,dt),A.modelViewMatrix.multiplyMatrices(G.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),k.onBeforeRender(E,N,G,O,A,dt),k.transparent===!0&&k.side===me&&k.forceSinglePass===!1?(k.side=Fe,k.needsUpdate=!0,E.renderBufferDirect(G,N,O,k,A,dt),k.side=Fn,k.needsUpdate=!0,E.renderBufferDirect(G,N,O,k,A,dt),k.side=me):E.renderBufferDirect(G,N,O,k,A,dt),A.onAfterRender(E,N,G,O,k,dt)}function Kh(A){let N=0;for(let G of A)G.texture!==null&&N++;return N}function cr(A,N,G){N.isScene!==!0&&(N=pi);let O=Rt.get(A),k=S.state.lights,dt=S.state.shadowsArray,_t=k.state.version,ct=K.getParameters(A,k.state,dt,N,G,S.state.lightProbeGridArray),vt=K.getProgramCacheKey(ct),wt=O.programs;O.environment=A.isMeshStandardMaterial||A.isMeshLambertMaterial||A.isMeshPhongMaterial?N.environment:null,O.fog=N.fog;let Ut=A.isMeshStandardMaterial||A.isMeshLambertMaterial&&!A.envMap||A.isMeshPhongMaterial&&!A.envMap;O.envMap=C.get(A.envMap||O.environment,Ut),O.envMapRotation=O.environment!==null&&A.envMap===null?N.environmentRotation:A.envMapRotation,wt===void 0&&(A.addEventListener("dispose",te),wt=new Map,O.programs=wt,O.programVariants=new Map);let qt=wt.get(vt);if(qt!==void 0){if(O.currentProgram===qt&&O.lightsStateVersion===_t)return Qh(A,ct),qt}else ct.uniforms=K.getUniforms(A),U!==null&&A.isNodeMaterial&&U.build(A,G,ct),A.onBeforeCompile(ct,E),qt=K.acquireProgram(ct,vt),wt.set(vt,qt),O.uniforms=ct.uniforms;let Mt=O.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(Mt.clippingPlanes=$.uniform),Qh(A,ct),O.needsLights=Pf(A),O.lightsStateVersion=_t,O.needsLights&&(Mt.ambientLightColor.value=k.state.ambient,Mt.lightProbe.value=k.state.probe,Mt.sunLights.value=k.state.sun,Mt.sunLightShadows.value=k.state.sunShadow,Mt.directionalLights.value=k.state.directional,Mt.directionalLightShadows.value=k.state.directionalShadow,Mt.spotLights.value=k.state.spot,Mt.spotLightShadows.value=k.state.spotShadow,Mt.rectAreaLights.value=k.state.rectArea,Mt.ltc_1.value=k.state.rectAreaLTC1,Mt.ltc_2.value=k.state.rectAreaLTC2,Mt.pointLights.value=k.state.point,Mt.pointLightShadows.value=k.state.pointShadow,Mt.hemisphereLights.value=k.state.hemi,Mt.sunShadowMatrix.value=k.state.sunShadowMatrix,Mt.sunShadowCascade.value=k.state.sunShadowCascade,Mt.directionalShadowMatrix.value=k.state.directionalShadowMatrix,Mt.spotLightMatrix.value=k.state.spotLightMatrix,Mt.spotLightMap.value=k.state.spotLightMap,Mt.pointShadowMatrix.value=k.state.pointShadowMatrix),O.numLightProbeGrids=Kh(S.state.lightProbeGridArray),O.currentProgram=qt,O.uniformsList=null,qt}function Af(A,N,G,O,k){let dt=Rt.get(A),_t=dt.currentProgram.id+","+O+","+k,ct=dt.programVariants.get(_t);return ct===void 0?(ct=cr(A,N,G),dt.programVariants.set(_t,ct)):(dt.currentProgram=ct,dt.uniformsList=null,dt.outputColorSpace=O,dt.toneMapping=k),ct}function jh(A){if(A.uniformsList===null){let N=A.currentProgram.getUniforms();A.uniformsList=qs.seqWithValue(N.seq,A.uniforms)}return A.uniformsList}function Qh(A,N){let G=Rt.get(A);G.outputColorSpace=N.outputColorSpace,G.batching=N.batching,G.batchingColor=N.batchingColor,G.instancing=N.instancing,G.instancingColor=N.instancingColor,G.instancingMorph=N.instancingMorph,G.skinning=N.skinning,G.morphTargets=N.morphTargets,G.morphNormals=N.morphNormals,G.morphColors=N.morphColors,G.morphTargetsCount=N.morphTargetsCount,G.numClippingPlanes=N.numClippingPlanes,G.numIntersection=N.numClipIntersection,G.vertexAlphas=N.vertexAlphas,G.vertexTangents=N.vertexTangents,G.toneMapping=N.toneMapping}function Rf(A,N,G,O,k){N.isScene!==!0&&(N=pi),Dt.resetTextureUnits();let dt=N.fog,_t=O.isMeshStandardMaterial||O.isMeshLambertMaterial||O.isMeshPhongMaterial?N.environment:null,ct=tt===null?E.outputColorSpace:tt.isXRRenderTarget===!0?tt.texture.colorSpace:Vt.workingColorSpace,vt=O.isMeshStandardMaterial||O.isMeshLambertMaterial&&!O.envMap||O.isMeshPhongMaterial&&!O.envMap,wt=C.get(O.envMap||_t,vt),Ut=O.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,qt=!!G.attributes.tangent&&(!!O.normalMap||O.anisotropy>0),Mt=!!G.morphAttributes.position,Yt=!!G.morphAttributes.normal,_e=!!G.morphAttributes.color,se=Gi;O.toneMapped&&(tt===null||tt.isXRRenderTarget===!0)&&(se=E.toneMapping);let ne=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,ke=ne!==void 0?ne.length:0,bt=Rt.get(O),Ye=S.state.lights;if(be===!0&&(Qe===!0||A!==j)){let fe=A===j&&O.id===W;$.setState(O,A,fe)}let jt=!1,Xn=!1;O.version===bt.__version?bt.needsLights&&bt.lightsStateVersion!==Ye.state.version||k.isBatchedMesh&&bt.batching===!1||!k.isBatchedMesh&&bt.batching===!0||k.isBatchedMesh&&bt.batchingColor===!0&&k._colorsTexture===null||k.isBatchedMesh&&bt.batchingColor===!1&&k._colorsTexture!==null||k.isInstancedMesh&&bt.instancing===!1||!k.isInstancedMesh&&bt.instancing===!0||k.isSkinnedMesh&&bt.skinning===!1||!k.isSkinnedMesh&&bt.skinning===!0||k.isInstancedMesh&&bt.instancingColor===!0&&k.instanceColor===null||k.isInstancedMesh&&bt.instancingColor===!1&&k.instanceColor!==null||k.isInstancedMesh&&bt.instancingMorph===!0&&k.morphTexture===null||k.isInstancedMesh&&bt.instancingMorph===!1&&k.morphTexture!==null||bt.envMap!==wt||O.fog===!0&&bt.fog!==dt||bt.numClippingPlanes!==void 0&&(bt.numClippingPlanes!==$.numPlanes||bt.numIntersection!==$.numIntersection)||bt.vertexAlphas!==Ut||bt.vertexTangents!==qt||bt.morphTargets!==Mt||bt.morphNormals!==Yt||bt.morphColors!==_e||bt.morphTargetsCount!==ke||bt.numLightProbeGrids!==Kh(S.state.lightProbeGridArray)?jt=!0:(bt.outputColorSpace!==ct||bt.toneMapping!==se)&&(Xn=!0):(jt=!0,bt.__version=O.version);let ze=bt.currentProgram;(jt===!0||Xn===!0)&&(ze=Xn===!0?Af(O,N,k,ct,se):cr(O,N,k),U&&O.isNodeMaterial&&U.onUpdateProgram(O,ze,bt));let Aa=!1,Mn=!1,qn=!1,Jt=ze.getUniforms(),Ue=bt.uniforms;if(ft.useProgram(ze.program)&&(Aa=!0,Mn=!0,qn=!0),O.id!==W&&(W=O.id,Mn=!0),Aa||j!==A){ft.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),Jt.setValue(F,"projectionMatrix",A.projectionMatrix),Jt.setValue(F,"viewMatrix",A.matrixWorldInverse);let Pe=Jt.map.cameraPosition;Pe!==void 0&&Pe.setValue(F,Bi.setFromMatrixPosition(A.matrixWorld)),ce.logarithmicDepthBuffer&&Jt.setValue(F,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(O.isMeshPhongMaterial||O.isMeshToonMaterial||O.isMeshLambertMaterial||O.isMeshBasicMaterial||O.isMeshStandardMaterial||O.isShaderMaterial)&&Jt.setValue(F,"isOrthographic",A.isOrthographicCamera===!0),j!==A&&(j=A,Mn=!0,qn=!0)}if(bt.needsLights&&(Ye.state.sunShadowMap.length>0&&Jt.setValue(F,"sunShadowMap",Ye.state.sunShadowMap,Dt),Ye.state.directionalShadowMap.length>0&&Jt.setValue(F,"directionalShadowMap",Ye.state.directionalShadowMap,Dt),Ye.state.spotShadowMap.length>0&&Jt.setValue(F,"spotShadowMap",Ye.state.spotShadowMap,Dt),Ye.state.pointShadowMap.length>0&&Jt.setValue(F,"pointShadowMap",Ye.state.pointShadowMap,Dt)),k.isSkinnedMesh){Jt.setOptional(F,k,"bindMatrix"),Jt.setOptional(F,k,"bindMatrixInverse");let fe=k.skeleton;fe&&(fe.boneTexture===null&&fe.computeBoneTexture(),Jt.setValue(F,"boneTexture",fe.boneTexture,Dt))}k.isBatchedMesh&&(Jt.setOptional(F,k,"batchingTexture"),Jt.setValue(F,"batchingTexture",k._matricesTexture,Dt),Jt.setOptional(F,k,"batchingIdTexture"),Jt.setValue(F,"batchingIdTexture",k._indirectTexture,Dt),Jt.setOptional(F,k,"batchingColorTexture"),k._colorsTexture!==null&&Jt.setValue(F,"batchingColorTexture",k._colorsTexture,Dt));let Ri=G.morphAttributes;if((Ri.position!==void 0||Ri.normal!==void 0||Ri.color!==void 0)&&J.update(k,G,ze),(Mn||bt.receiveShadow!==k.receiveShadow)&&(bt.receiveShadow=k.receiveShadow,Jt.setValue(F,"receiveShadow",k.receiveShadow)),(O.isMeshStandardMaterial||O.isMeshLambertMaterial||O.isMeshPhongMaterial)&&O.envMap===null&&N.environment!==null&&(Ue.envMapIntensity.value=N.environmentIntensity),Ue.dfgLUT!==void 0&&(Ue.dfgLUT.value=Lv()),Mn){if(Jt.setValue(F,"toneMappingExposure",E.toneMappingExposure),bt.needsLights&&Cf(Ue,qn),dt&&O.fog===!0&&rt.refreshFogUniforms(Ue,dt),rt.refreshMaterialUniforms(Ue,O,xt,At,S.state.transmissionRenderTarget[A.id]),bt.needsLights&&bt.numLightProbeGrids>0){let fe=v,Pe=0;for(let Ji of S.state.lightProbeGridArray)Ji.texture!==null&&(fe.textures[Pe]=Ji.texture,fe.min[Pe]=Ji.boundingBox.min,fe.max[Pe]=Ji.boundingBox.max,fe.resolution[Pe]=Ji.resolution,Pe++);for(let Ji in fe)fe[Ji].length=Pe;Ue.probesSH.value=fe.textures,Ue.probesMin.value=fe.min,Ue.probesMax.value=fe.max,Ue.probesResolution.value=fe.resolution}qs.upload(F,jh(bt),Ue,Dt)}if(O.isShaderMaterial&&O.uniformsNeedUpdate===!0&&(qs.upload(F,jh(bt),Ue,Dt),O.uniformsNeedUpdate=!1),O.isSpriteMaterial&&Jt.setValue(F,"center",k.center),Jt.setValue(F,"modelViewMatrix",k.modelViewMatrix),Jt.setValue(F,"normalMatrix",k.normalMatrix),Jt.setValue(F,"modelMatrix",k.matrixWorld),O.uniformsGroups!==void 0){let fe=O.uniformsGroups;for(let Pe=0,Ji=fe.length;Pe<Ji;Pe++){let eu=fe[Pe];Tt.update(eu,ze),Tt.bind(eu,ze)}}return ze}function Cf(A,N){A.ambientLightColor.needsUpdate=N,A.lightProbe.needsUpdate=N,A.sunLights.needsUpdate=N,A.sunLightShadows.needsUpdate=N,A.directionalLights.needsUpdate=N,A.directionalLightShadows.needsUpdate=N,A.pointLights.needsUpdate=N,A.pointLightShadows.needsUpdate=N,A.spotLights.needsUpdate=N,A.spotLightShadows.needsUpdate=N,A.rectAreaLights.needsUpdate=N,A.hemisphereLights.needsUpdate=N}function Pf(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return X},this.getActiveMipmapLevel=function(){return V},this.getRenderTarget=function(){return tt},this.setRenderTargetTextures=function(A,N,G){let O=Rt.get(A);O.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,O.__autoAllocateDepthBuffer===!1&&(O.__useRenderToTexture=!1),Rt.get(A.texture).__webglTexture=N,Rt.get(A.depthTexture).__webglTexture=O.__autoAllocateDepthBuffer?void 0:G,O.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,N){let G=Rt.get(A);G.__webglFramebuffer=N,G.__useDefaultFramebuffer=N===void 0},this.setRenderTarget=function(A,N=0,G=0){tt=A,X=N,V=G;let O=null,k=!1,dt=!1;if(A){let ct=Rt.get(A);if(ct.__useDefaultFramebuffer!==void 0){ft.bindFramebuffer(F.FRAMEBUFFER,ct.__webglFramebuffer),Q.copy(A.viewport),St.copy(A.scissor),Nt=A.scissorTest,ft.viewport(Q),ft.scissor(St),ft.setScissorTest(Nt),W=-1;return}else if(ct.__webglFramebuffer===void 0)Dt.setupRenderTarget(A);else if(ct.__hasExternalTextures)Dt.rebindTextures(A,Rt.get(A.texture).__webglTexture,Rt.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){let Ut=A.depthTexture;if(ct.__boundDepthTexture!==Ut){if(Ut!==null&&Rt.has(Ut)&&(A.width!==Ut.image.width||A.height!==Ut.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Dt.setupDepthRenderbuffer(A)}}let vt=A.texture;(vt.isData3DTexture||vt.isDataArrayTexture||vt.isCompressedArrayTexture)&&(dt=!0);let wt=Rt.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(wt[N])?O=wt[N][G]:O=wt[N],k=!0):A.samples>0&&Dt.useMultisampledRTT(A)===!1?O=Rt.get(A).__webglMultisampledFramebuffer:Array.isArray(wt)?O=wt[G]:O=wt,Q.copy(A.viewport),St.copy(A.scissor),Nt=A.scissorTest}else Q.copy(Pt).multiplyScalar(xt).floor(),St.copy(Qt).multiplyScalar(xt).floor(),Nt=ie;if(G!==0&&(O=z),ft.bindFramebuffer(F.FRAMEBUFFER,O)&&ft.drawBuffers(A,O),ft.viewport(Q),ft.scissor(St),ft.setScissorTest(Nt),k){let ct=Rt.get(A.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+N,ct.__webglTexture,G)}else if(dt){let ct=N;for(let vt=0;vt<A.textures.length;vt++){let wt=Rt.get(A.textures[vt]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+vt,wt.__webglTexture,G,ct)}}else if(A!==null&&G!==0){let ct=Rt.get(A.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,ct.__webglTexture,G)}W=-1};function tu(A){let N=Rt.get(A);return(N.__readFormat!==A.format||N.__readType!==A.type)&&(N.__readFormat=A.format,N.__readType=A.type,N.__formatReadable=ce.textureFormatReadable(A.format),N.__typeReadable=ce.textureTypeReadable(A.type)),N}this.readRenderTargetPixels=function(A,N,G,O,k,dt,_t,ct=0){if(!(A&&A.isWebGLRenderTarget)){It("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let vt=Rt.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&_t!==void 0&&(vt=vt[_t],Array.isArray(vt)&&(vt=vt[0])),vt){ft.bindFramebuffer(F.FRAMEBUFFER,vt);try{let wt=A.textures[ct],Ut=wt.format,qt=wt.type;A.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+ct);let Mt=tu(wt);if(Mt.__formatReadable===!1){It("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Mt.__typeReadable===!1){It("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}N>=0&&N<=A.width-O&&G>=0&&G<=A.height-k&&F.readPixels(N,G,O,k,st.convert(Ut),st.convert(qt),dt)}finally{let wt=tt!==null?Rt.get(tt).__webglFramebuffer:null;ft.bindFramebuffer(F.FRAMEBUFFER,wt)}}},this.readRenderTargetPixelsAsync=async function(A,N,G,O,k,dt,_t,ct=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let vt=Rt.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&_t!==void 0&&(vt=vt[_t],Array.isArray(vt)&&(vt=vt[0])),vt)if(N>=0&&N<=A.width-O&&G>=0&&G<=A.height-k){ft.bindFramebuffer(F.FRAMEBUFFER,vt);let wt=A.textures[ct],Ut=wt.format,qt=wt.type;A.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+ct);let Mt=tu(wt);if(Mt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Mt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Yt=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,Yt),F.bufferData(F.PIXEL_PACK_BUFFER,dt.byteLength,F.STREAM_READ),F.readPixels(N,G,O,k,st.convert(Ut),st.convert(qt),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null);let _e=tt!==null?Rt.get(tt).__webglFramebuffer:null;ft.bindFramebuffer(F.FRAMEBUFFER,_e);let se=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await gd(F,se,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,Yt),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,dt),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(Yt),F.deleteSync(se),dt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,N=null,G=0){let O=Math.pow(2,-G),k=Math.floor(A.image.width*O),dt=Math.floor(A.image.height*O),_t=N!==null?N.x:0,ct=N!==null?N.y:0;Dt.setTexture2D(A,0),F.copyTexSubImage2D(F.TEXTURE_2D,G,0,0,_t,ct,k,dt),ft.unbindTexture()},this.copyTextureToTexture=function(A,N,G=null,O=null,k=0,dt=0){let _t,ct,vt,wt,Ut,qt,Mt,Yt,_e,se=A.isCompressedTexture?A.mipmaps[dt]:A.image;if(G!==null)_t=G.max.x-G.min.x,ct=G.max.y-G.min.y,vt=G.isBox3?G.max.z-G.min.z:1,wt=G.min.x,Ut=G.min.y,qt=G.isBox3?G.min.z:0;else{let Jt=Math.pow(2,-k);_t=Math.floor(se.width*Jt),ct=Math.floor(se.height*Jt),A.isDataArrayTexture?vt=se.depth:A.isData3DTexture?vt=Math.floor(se.depth*Jt):vt=1,wt=0,Ut=0,qt=0}O!==null?(Mt=O.x,Yt=O.y,_e=O.z):(Mt=0,Yt=0,_e=0);let ne=st.convert(N.format),ke=st.convert(N.type),bt;N.isData3DTexture?(Dt.setTexture3D(N,0),bt=F.TEXTURE_3D):N.isDataArrayTexture||N.isCompressedArrayTexture?(Dt.setTexture2DArray(N,0),bt=F.TEXTURE_2D_ARRAY):(Dt.setTexture2D(N,0),bt=F.TEXTURE_2D),ft.activeTexture(F.TEXTURE0),ft.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,N.flipY),ft.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,N.premultiplyAlpha),ft.pixelStorei(F.UNPACK_ALIGNMENT,N.unpackAlignment);let Ye=ft.getParameter(F.UNPACK_ROW_LENGTH),jt=ft.getParameter(F.UNPACK_IMAGE_HEIGHT),Xn=ft.getParameter(F.UNPACK_SKIP_PIXELS),ze=ft.getParameter(F.UNPACK_SKIP_ROWS),Aa=ft.getParameter(F.UNPACK_SKIP_IMAGES);ft.pixelStorei(F.UNPACK_ROW_LENGTH,se.width),ft.pixelStorei(F.UNPACK_IMAGE_HEIGHT,se.height),ft.pixelStorei(F.UNPACK_SKIP_PIXELS,wt),ft.pixelStorei(F.UNPACK_SKIP_ROWS,Ut),ft.pixelStorei(F.UNPACK_SKIP_IMAGES,qt);let Mn=A.isDataArrayTexture||A.isData3DTexture,qn=N.isDataArrayTexture||N.isData3DTexture;if(A.isDepthTexture){let Jt=Rt.get(A),Ue=Rt.get(N),Ri=Rt.get(Jt.__renderTarget),fe=Rt.get(Ue.__renderTarget);ft.bindFramebuffer(F.READ_FRAMEBUFFER,Ri.__webglFramebuffer),ft.bindFramebuffer(F.DRAW_FRAMEBUFFER,fe.__webglFramebuffer);for(let Pe=0;Pe<vt;Pe++)Mn&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Rt.get(A).__webglTexture,k,qt+Pe),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Rt.get(N).__webglTexture,dt,_e+Pe)),F.blitFramebuffer(wt,Ut,wt+_t,Ut+ct,Mt,Yt,Mt+_t,Yt+ct,F.DEPTH_BUFFER_BIT,F.NEAREST);ft.bindFramebuffer(F.READ_FRAMEBUFFER,null),ft.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(k!==0||A.isRenderTargetTexture||Rt.has(A)){let Jt=Rt.get(A),Ue=Rt.get(N);ft.bindFramebuffer(F.READ_FRAMEBUFFER,L),ft.bindFramebuffer(F.DRAW_FRAMEBUFFER,H);for(let Ri=0;Ri<vt;Ri++)Mn?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Jt.__webglTexture,k,qt+Ri):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,Jt.__webglTexture,k),qn?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Ue.__webglTexture,dt,_e+Ri):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,Ue.__webglTexture,dt),k!==0?F.blitFramebuffer(wt,Ut,wt+_t,Ut+ct,Mt,Yt,Mt+_t,Yt+ct,F.COLOR_BUFFER_BIT,F.NEAREST):qn?F.copyTexSubImage3D(bt,dt,Mt,Yt,_e+Ri,wt,Ut,_t,ct):F.copyTexSubImage2D(bt,dt,Mt,Yt,wt,Ut,_t,ct);ft.bindFramebuffer(F.READ_FRAMEBUFFER,null),ft.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else qn?A.isDataTexture||A.isData3DTexture?F.texSubImage3D(bt,dt,Mt,Yt,_e,_t,ct,vt,ne,ke,se.data):N.isCompressedArrayTexture?F.compressedTexSubImage3D(bt,dt,Mt,Yt,_e,_t,ct,vt,ne,se.data):F.texSubImage3D(bt,dt,Mt,Yt,_e,_t,ct,vt,ne,ke,se):A.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,dt,Mt,Yt,_t,ct,ne,ke,se.data):A.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,dt,Mt,Yt,se.width,se.height,ne,se.data):F.texSubImage2D(F.TEXTURE_2D,dt,Mt,Yt,_t,ct,ne,ke,se);ft.pixelStorei(F.UNPACK_ROW_LENGTH,Ye),ft.pixelStorei(F.UNPACK_IMAGE_HEIGHT,jt),ft.pixelStorei(F.UNPACK_SKIP_PIXELS,Xn),ft.pixelStorei(F.UNPACK_SKIP_ROWS,ze),ft.pixelStorei(F.UNPACK_SKIP_IMAGES,Aa),dt===0&&N.generateMipmaps===!0&&N.mipmapsAutoUpdate===!0&&F.generateMipmap(bt),ft.unbindTexture()},this.initRenderTarget=function(A){Rt.get(A).__webglFramebuffer===void 0&&Dt.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?Dt.setTextureCube(A,0):A.isData3DTexture?Dt.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?Dt.setTexture2DArray(A,0):Dt.setTexture2D(A,0),ft.unbindTexture()},this.resetState=function(){X=0,V=0,tt=null,ft.reset(),at.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return _i}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=Vt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Vt._getUnpackColorSpace()}};var $s={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};var hi=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},Dv=new es(-1,1,1,-1,0,1),_h=class extends ae{constructor(){super(),this.setAttribute("position",new Ht([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Ht([0,2,0,0,2,0],2))}},Nv=new _h,kn=class{constructor(t){this._mesh=new $t(Nv,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,Dv)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}};var Zs=class extends hi{constructor(t,e="tDiffuse"){super(),this.textureID=e,this.uniforms=null,this.material=null,t instanceof oe?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=fn.clone(t.uniforms),this.material=new oe({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this._fsQuad=new kn(this.material)}render(t,e,i){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=i.texture),this._fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var xa=class extends hi{constructor(t,e){super(),this.scene=t,this.camera=e,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,e,i){let n=t.getContext(),r=t.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(n.REPLACE,n.REPLACE,n.REPLACE),r.buffers.stencil.setFunc(n.ALWAYS,a,4294967295),r.buffers.stencil.setClear(o),r.buffers.stencil.setLocked(!0),t.setRenderTarget(i),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(e),this.clear&&t.clear(),t.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(n.EQUAL,1,4294967295),r.buffers.stencil.setOp(n.KEEP,n.KEEP,n.KEEP),r.buffers.stencil.setLocked(!0)}},Rl=class extends hi{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}};var Cl=class{constructor(t,e){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),e===void 0){let i=t.getSize(new ht);this._width=i.width,this._height=i.height,e=new we(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Oe}),e.texture.name="EffectComposer.rt1"}else this._width=e.width,this._height=e.height;this.renderTarget1=e,this.renderTarget2=e.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Zs($s),this.copyPass.material.blending=cn,this.timer=new jr}swapBuffers(){let t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,e){this.passes.splice(e,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){let e=this.passes.indexOf(t);e!==-1&&this.passes.splice(e,1)}isLastEnabledPass(t){for(let e=t+1;e<this.passes.length;e++)if(this.passes[e].enabled)return!1;return!0}render(t){this.timer.update(),t===void 0&&(t=this.timer.getDelta());let e=this.renderer.getRenderTarget(),i=!1;for(let n=0,r=this.passes.length;n<r;n++){let a=this.passes[n];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(n),a.render(this.renderer,this.writeBuffer,this.readBuffer,t,i),a.needsSwap){if(i){let o=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),l.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}xa!==void 0&&(a instanceof xa?i=!0:a instanceof Rl&&(i=!1))}}this.renderer.setRenderTarget(e)}reset(t){if(t===void 0){let e=this.renderer.getSize(new ht);this._pixelRatio=this.renderer.getPixelRatio(),this._width=e.width,this._height=e.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,e){this._width=t,this._height=e;let i=this._width*this._pixelRatio,n=this._height*this._pixelRatio;this.renderTarget1.setSize(i,n),this.renderTarget2.setSize(i,n);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(i,n)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var Pl=class extends hi{constructor(t,e,i=null,n=null,r=null){super(),this.scene=t,this.camera=e,this.overrideMaterial=i,this.clearColor=n,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new nt}render(t,e,i){let n=t.autoClear;t.autoClear=!1;let r,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(r=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:i),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),t.autoClear=n}};var rf={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new nt(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`};var Js=class s extends hi{constructor(t,e=1,i,n){super(),this.strength=e,this.radius=i,this.threshold=n,this.resolution=t!==void 0?new ht(t.x,t.y):new ht(256,256),this.clearColor=new nt(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new we(r,a,{type:Oe,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let h=0;h<this.nMips;h++){let u=new we(r,a,{type:Oe,depthBuffer:!1});u.texture.name="UnrealBloomPass.h"+h,u.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(u);let d=new we(r,a,{type:Oe,depthBuffer:!1});d.texture.name="UnrealBloomPass.v"+h,d.texture.generateMipmaps=!1,this.renderTargetsVertical.push(d),r=Math.round(r/2),a=Math.round(a/2)}let o=rf;this.highPassUniforms=fn.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=n,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new oe({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let l=[6,10,14,18,22];r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let h=0;h<this.nMips;h++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[h])),this.separableBlurMaterials[h].uniforms.invSize.value=new ht(1/r,1/a),r=Math.round(r/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new I(1,1,1),new I(1,1,1),new I(1,1,1),new I(1,1,1),new I(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=fn.clone($s.uniforms),this.blendMaterial=new oe({uniforms:this.copyUniforms,vertexShader:$s.vertexShader,fragmentShader:$s.fragmentShader,premultipliedAlpha:!0,blending:wi,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new nt,this._oldClearAlpha=1,this._basic=new Mi,this._fsQuad=new kn(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(t,e){let i=Math.round(t/2),n=Math.round(e/2);this.renderTargetBright.setSize(i,n);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(i,n),this.renderTargetsVertical[r].setSize(i,n),this.separableBlurMaterials[r].uniforms.invSize.value=new ht(1/i,1/n),i=Math.round(i/2),n=Math.round(n/2)}render(t,e,i,n,r){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let a=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),r&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=i.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=i.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let o=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this._fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=o.texture,this.separableBlurMaterials[l].uniforms.direction.value=s.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[l]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=s.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[l]),t.clear(),this._fsQuad.render(t),o=this.renderTargetsVertical[l];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(i),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=a}_getSeparableBlurMaterial(t){let e=[],i=t/3;for(let a=0;a<t;a++)e.push(.39894*Math.exp(-.5*a*a/(i*i))/i);let n=[],r=[];for(let a=1;a<t;a+=2){let o=e[a],l=a+1<t?e[a+1]:0,c=o+l;n.push((a*o+(a+1)*l)/c),r.push(c)}return new oe({defines:{KERNEL_PAIRS:n.length},uniforms:{colorTexture:{value:null},invSize:{value:new ht(.5,.5)},direction:{value:new ht(.5,.5)},centerWeight:{value:e[0]},gaussianOffsets:{value:n},gaussianWeights:{value:r}},vertexShader:`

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

				}`})}_getCompositeMaterial(t){return new oe({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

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

				}`})}};Js.BlurDirectionX=new ht(1,0);Js.BlurDirectionY=new ht(0,1);var va={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`};var Il=class extends hi{constructor(){super(),this.isOutputPass=!0,this.uniforms=fn.clone(va.uniforms),this.material=new ks({name:va.name,uniforms:this.uniforms,vertexShader:va.vertexShader,fragmentShader:va.fragmentShader}),this._fsQuad=new kn(this.material),this._outputColorSpace=null,this._toneMapping=null}render(t,e,i){this.uniforms.tDiffuse.value=i.texture,this.uniforms.toneMappingExposure.value=t.toneMappingExposure,(this._outputColorSpace!==t.outputColorSpace||this._toneMapping!==t.toneMapping)&&(this._outputColorSpace=t.outputColorSpace,this._toneMapping=t.toneMapping,this.material.defines={},Vt.getTransfer(this._outputColorSpace)===Kt&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===ta?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===ea?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===ia?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===ns?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===sa?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===ra?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===na&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};function Ll(s,t=!1){let e=s[0].index!==null,i=new Set(Object.keys(s[0].attributes)),n=new Set(Object.keys(s[0].morphAttributes)),r={},a={},o=s[0].morphTargetsRelative,l=new ae;l.morphTargetsRelative=o;let c=0;for(let h=0;h<s.length;++h){let u=s[h],d=0,f=0;if(e!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let m in u.attributes){if(!i.has(m))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+m+'" attribute exists among all geometries, or in none of them.'),null;r[m]===void 0&&(r[m]=[]),r[m].push(u.attributes[m]),d++}if(d!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let m in u.morphAttributes){if(!n.has(m))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(u.morphAttributes[m].length!==s[0].morphAttributes[m].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+m+'" morph attribute.'),null;a[m]===void 0&&(a[m]=[]),a[m].push(u.morphAttributes[m]),f++}if(f!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(t){let m;if(e)m=u.index.count;else if(u.attributes.position!==void 0)m=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,m,h),c+=m}}if(e){let h=0,u=[];for(let d=0;d<s.length;++d){let f=s[d].index;for(let m=0;m<f.count;++m)u.push(f.getX(m)+h);h+=s[d].attributes.position.count}l.setIndex(u)}for(let h in r){let u=af(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(let h in a){let u=a[h][0].length;if(u!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let d=0;d<u;++d){let f=[];for(let _=0;_<a[h].length;++_)f.push(a[h][_][d]);let m=af(f);if(!m)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(m)}}}return l}function af(s){let t,e,i,n=-1,r=0;for(let c=0;c<s.length;++c){let h=s[c];if(t===void 0&&(t=h.array.constructor),t!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=h.itemSize),e!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=h.normalized),i!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(n===-1&&(n=h.gpuType),n!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*e}let a=new t(r),o=new ee(a,e,i),l=0;for(let c=0;c<s.length;++c){let h=s[c];if(h.isInterleavedBufferAttribute){let u=l/e;for(let d=0,f=h.count;d<f;d++)for(let m=0;m<e;m++){let _=h.getComponent(d,m);o.setComponent(d+u,m,_)}}else a.set(h.array,l);l+=h.count*e}return n!==void 0&&(o.gpuType=n),o}function lf(s,t=1e-4){t=Math.max(t,Number.EPSILON);let e={},i=s.getIndex(),n=s.getAttribute("position"),r=i?i.count:n.count,a=0,o=Object.keys(s.attributes),l=[],c=new Map,h=[],u=["getX","getY","getZ","getW"],d=t*.5,f=Math.log10(1/t),m=Math.pow(10,f),_=d*m;for(let g=0;g<r;g++){let y=i?i.getX(g):g,M="";for(let v=0,w=o.length;v<w;v++){let S=o[v],x=s.getAttribute(S),b=x.itemSize;for(let R=0;R<b;R++)M+=`${Math.trunc(x[u[R]](y)*m+_)},`}M in e?h.push(e[M]):(l.push(y),e[M]=a,h.push(a),a++)}let p=s.clone();for(let g in s.attributes)p.setAttribute(g,of(s.attributes[g],l,c));for(let g in s.morphAttributes)p.morphAttributes[g]=s.morphAttributes[g].map(y=>of(y,l,c));return p.setIndex(h),p}function of(s,t,e=new Map){let i=s.isInterleavedBufferAttribute,n=i?s.data:s,r=i?n.stride:s.itemSize,a=i?e.get(n):void 0;if(a===void 0){let l=new n.array.constructor(t.length*r);for(let c=0;c<t.length;c++)for(let h=0;h<r;h++)l[c*r+h]=n.array[t[c]*r+h];a=i?new n.constructor(l,r,n.meshPerAttribute):new s.constructor(l,s.itemSize,s.normalized,s.meshPerAttribute),a.setUsage(n.usage),i&&e.set(n,a)}let o=i?new s.constructor(a,s.itemSize,s.offset,s.normalized):a;return o.name=s.name,i||(o.gpuType=s.gpuType),o}function ii(s){return function(){s|=0,s=s+1831565813|0;let t=Math.imul(s^s>>>15,1|s);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}var Uv=.5*(Math.sqrt(3)-1),_a=(3-Math.sqrt(3))/6,yh=[[1,1],[-1,1],[1,-1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]];function ya(s=1){let t=ii(s),e=new Uint8Array(256);for(let n=0;n<256;n++)e[n]=n;for(let n=255;n>0;n--){let r=t()*(n+1)|0,a=e[n];e[n]=e[r],e[r]=a}let i=new Uint8Array(512);for(let n=0;n<512;n++)i[n]=e[n&255];return function(n,r){let a=(n+r)*Uv,o=Math.floor(n+a),l=Math.floor(r+a),c=(o+l)*_a,h=n-(o-c),u=r-(l-c),d=h>u?1:0,f=h>u?0:1,m=h-d+_a,_=u-f+_a,p=h-1+2*_a,g=u-1+2*_a,y=o&255,M=l&255,v=0,w=.5-h*h-u*u;if(w>0){let b=yh[i[y+i[M]]&7];w*=w,v+=w*w*(b[0]*h+b[1]*u)}let S=.5-m*m-_*_;if(S>0){let b=yh[i[y+d+i[M+f]]&7];S*=S,v+=S*S*(b[0]*m+b[1]*_)}let x=.5-p*p-g*g;if(x>0){let b=yh[i[y+1+i[M+1]]&7];x*=x,v+=x*x*(b[0]*p+b[1]*g)}return 70*v}}function pn(s,t,e,i=4,n=2,r=.5){let a=1,o=1,l=0,c=0;for(let h=0;h<i;h++)l+=a*s(t*o,e*o),c+=a,a*=r,o*=n;return l/c}function Dl(s,t,e,i=4){let n=1,r=1,a=0,o=0;for(let l=0;l<i;l++){let c=1-Math.abs(s(t*r,e*r));a+=n*c*c,o+=n,n*=.5,r*=2.1}return a/o}var xe=(s,t,e)=>s<t?t:s>e?e:s,Ke=(s,t,e)=>s+(t-s)*e,De=(s,t,e)=>{let i=xe((e-s)/(t-s),0,1);return i*i*(3-2*i)},Xe=(s,t,e,i)=>Ke(s,t,1-Math.exp(-e*i));var Mh={protein:{name:"Protein",color:"#ff9a4a",short:"PRO"},fat:{name:"Fat",color:"#ffd84a",short:"FAT"},mineral:{name:"Minerals",color:"#4fe3ff",short:"MIN"},mutagen:{name:"Mutagen",color:"#c77dff",short:"MUT"}},ui=["protein","fat","mineral","mutagen"],Nl={minnow:{name:"Silverside",model:"minnow",len:.22,hp:1,dmg:0,speed:6.5,kind:"school",xp:1,food:3,drops:{protein:1},band:"mid"},icefish:{name:"Glassfin",model:"icefish",len:.3,hp:1,dmg:0,speed:7,kind:"school",xp:1.2,food:3,drops:{protein:1},band:"mid"},reeffish:{name:"Parrotfish",model:"parrot",len:.55,hp:7,dmg:0,speed:5.5,kind:"prey",xp:3,food:6,drops:{protein:2},band:"low"},crab:{name:"Reef Crab",model:"crab",len:.42,hp:9,dmg:2,speed:1.6,kind:"floor",xp:3,food:5,drops:{protein:1,mineral:1},band:"floor"},turtle:{name:"Sea Turtle",model:"turtle",len:1.3,hp:42,dmg:3,speed:3.2,kind:"passive",xp:10,food:16,drops:{fat:3,protein:2},band:"mid"},barracuda:{name:"Barracuda",model:"barracuda",len:1.45,hp:24,dmg:6,speed:10,kind:"predator",xp:9,food:10,drops:{protein:4},band:"mid",aggro:24},grouper:{name:"Brute Grouper",model:"grouper",len:1.8,hp:50,dmg:7,speed:4.6,kind:"territorial",xp:12,food:18,drops:{protein:4,fat:2},band:"low",aggro:9},redfin:{name:"Redfin",model:"redfin",len:.45,hp:8,dmg:2.4,speed:9.5,kind:"swarm",xp:2.5,food:4,drops:{protein:1},band:"mid",aggro:20},eel:{name:"Moray",model:"eel",len:2.3,hp:34,dmg:9,speed:7,kind:"ambush",xp:11,food:12,drops:{protein:3,mineral:2},band:"floor",aggro:12},jelly:{name:"Lantern Jelly",model:"jelly",len:.8,hp:6,dmg:3,speed:.8,kind:"drifter",xp:3,food:3,drops:{mutagen:.25},band:"mid"},seal:{name:"Ringed Seal",model:"seal",len:1.7,hp:30,dmg:3,speed:9,kind:"prey",xp:12,food:20,drops:{fat:5,protein:2},band:"high"},swordfish:{name:"Swordfish",model:"swordfish",len:3,hp:55,dmg:12,speed:13,kind:"predator",xp:18,food:16,drops:{protein:5,mineral:2},band:"mid",aggro:34,charger:!0},hammer:{name:"Hammerhead",model:"hammer",len:3.8,hp:80,dmg:13,speed:9,kind:"predator",xp:22,food:22,drops:{protein:6,mutagen:.35},band:"mid",aggro:30},orca:{name:"Orca",model:"orca",len:7,hp:220,dmg:22,speed:10,kind:"predator",xp:60,food:45,drops:{fat:14,protein:8,mutagen:1},band:"mid",aggro:40},angler:{name:"Lampjaw",model:"angler",len:1.2,hp:36,dmg:11,speed:4,kind:"ambush",xp:12,food:10,drops:{protein:3,mutagen:.4},band:"low",aggro:14},squid:{name:"Rift Squid",model:"squid",len:2.6,hp:48,dmg:9,speed:8,kind:"predator",xp:16,food:14,drops:{protein:4,mineral:3},band:"mid",aggro:22,inker:!0}},Ei={lagoon:{id:"lagoon",name:"Sunlit Shallows",lv:[1,9],fog:2066088,fogDeep:739946,density:.019,hunger:1,spawns:[["minnow",6,[10,18]],["reeffish",5,[1,3]],["crab",3,[1,2]],["turtle",2,[1,1]],["barracuda",1.6,[1,2]]]},kelp:{id:"kelp",name:"Swaying Kelpwood",lv:[7,15],fog:1931882,fogDeep:736570,density:.024,hunger:1.15,spawns:[["minnow",3,[10,16]],["reeffish",2,[1,3]],["eel",3,[1,1]],["grouper",3,[1,1]],["barracuda",3,[1,3]],["turtle",1,[1,1]],["crab",2,[1,2]]]},ruins:{id:"ruins",name:"Drowned Colonnade",lv:[13,23],fog:1728412,fogDeep:666709,density:.022,hunger:1.25,spawns:[["redfin",4,[5,9]],["grouper",2,[1,1]],["eel",2,[1,1]],["barracuda",2,[2,3]],["hammer",2.2,[1,2]],["reeffish",2,[2,4]],["minnow",2,[12,18]]]},glacier:{id:"glacier",name:"Shiverdeep Shelf",lv:[21,33],fog:2854840,fogDeep:868198,density:.02,hunger:1.4,spawns:[["seal",4,[1,3]],["swordfish",3,[1,1]],["hammer",2,[1,2]],["orca",1,[1,1]],["jelly",2,[3,6]],["icefish",3,[12,20]]]},abyss:{id:"abyss",name:"The Black Rift",lv:[31,46],fog:663872,fogDeep:132623,density:.03,hunger:1.6,spawns:[["angler",4,[1,2]],["squid",3,[1,2]],["jelly",3,[4,7]],["swordfish",1,[1,1]],["eel",1.5,[1,1]],["icefish",1.5,[10,16]]]}};var Be=[{id:"gnarljaw",name:"GNARLJAW",title:"Tyrant of the Shallows",species:"barracuda",len:5.2,lvl:10,zone:"lagoon",lair:[-150,160],hpMul:9,dmgMul:1.4,pattern:["lunge3","lunge","ring"]},{id:"moray",name:"MOTHER MORAY",title:"Coil of the Kelpwood",species:"eel",len:10,lvl:16,zone:"kelp",lair:[-500,70],hpMul:10,dmgMul:1.45,pattern:["lunge","summon","lunge3","ring"],adds:"eel"},{id:"ironhead",name:"IRONHEAD",title:"Warden of the Colonnade",species:"hammer",len:11,lvl:24,zone:"ruins",lair:[520,-30],hpMul:10,dmgMul:1.5,pattern:["charge","ring","lunge3","summon"],adds:"redfin"},{id:"frostmaw",name:"FROSTMAW",title:"Matriarch Under the Ice",species:"orca",len:17,lvl:34,zone:"glacier",lair:[-50,-540],hpMul:9,dmgMul:1.5,pattern:["charge","lunge","ring","summon"],adds:"seal"},{id:"palecoil",name:"THE PALE COIL",title:"That Which Sleeps Below",species:"squid",len:34,lvl:47,zone:"abyss",lair:[40,600],hpMul:12,dmgMul:1.55,pattern:["ink","lunge3","ring","summon","charge"],adds:"angler"}],di=[{name:"Pup",cap:10,color:"#9fd9ff"},{name:"Juvenile",cap:16,color:"#7dffb0"},{name:"Adolescent",cap:24,color:"#ffe066"},{name:"Adult",cap:34,color:"#ff9a4a"},{name:"Elder",cap:47,color:"#ff5a6a"},{name:"Leviathan",cap:60,color:"#c77dff"}],Ma=[{id:"jaws",name:"Serrated Jaws",icon:"\u{1F9B7}",desc:"+12% bite damage",cost:{protein:22,mineral:3},g:1.36,max:40},{id:"hide",name:"Thick Hide",icon:"\u{1F6E1}",desc:"+12% max health",cost:{protein:18,fat:5},g:1.36,max:40},{id:"fins",name:"Sleek Fins",icon:"\u3030",desc:"+5% swim speed",cost:{protein:16},g:1.34,max:30},{id:"tail",name:"Powerful Tail",icon:"\u27C6",desc:"+15% stamina, +12% tail whip",cost:{protein:10,fat:8},g:1.36,max:30},{id:"gut",name:"Iron Gut",icon:"\u25CD",desc:"+15% hunger capacity, -4% hunger drain",cost:{protein:26},g:1.36,max:30},{id:"metab",name:"Metabolism",icon:"\u271A",desc:"+12% food healing, +0.2%/s regen",cost:{protein:12,fat:10},g:1.37,max:30},{id:"senses",name:"Lateral Line",icon:"\u25CE",desc:"+18% pickup radius, +10% sonar range",cost:{mineral:10},g:1.38,max:25},{id:"instinct",name:"Apex Instinct",icon:"\u2726",desc:"+10% growth XP, +6% resource gain",cost:{mineral:18,mutagen:2},g:1.4,max:30}],Ks=[{id:"remora",name:"Remora Colony",desc:"Remoras scavenge protein for you, even while you are away.",res:"protein",rate:.3,cost:{protein:60},g:1.55,max:30},{id:"clams",name:"Pearl Clam Beds",desc:"Clams slowly grow mineral-rich pearls.",res:"mineral",rate:.05,cost:{protein:140,mineral:15},g:1.6,max:30},{id:"blubber",name:"Seal Rookery",desc:"A rookery nearby leaves fat-rich leftovers.",res:"fat",rate:.08,cost:{protein:200,fat:40},g:1.6,max:30}],bh=8*3600,je={coral:{name:"Coral",color:"#ff7a45",glow:16738864,desc:"Armor, thorns and regeneration"},storm:{name:"Storm",color:"#3fe0ff",glow:3201279,desc:"Speed and chain lightning"},abyssal:{name:"Abyssal",color:"#b46bff",glow:10506495,desc:"Lifesteal, crits and growth"},glacial:{name:"Glacial",color:"#cfefff",glow:11462399,desc:"Endurance, slows and evasion"},neutral:{name:"Wild",color:"#9fe870",glow:10479728,desc:"Scavenging and raw power"}},cs={C:{name:"Common",color:"#b8c4cc",weight:1},R:{name:"Rare",color:"#4fa8ff",weight:2},E:{name:"Epic",color:"#c060ff",weight:3},L:{name:"Legendary",color:"#ffb02e",weight:4}},js=[{id:"coralplate",fam:"coral",r:"C",name:"Coralplate Scales",fx:{hpPct:.08},text:"+{hpPct} max health"},{id:"barbed",fam:"coral",r:"R",name:"Barbed Dermis",fx:{thorns:.15},text:"Reflect {thorns} of damage taken"},{id:"mender",fam:"coral",r:"R",name:"Reef Mender",fx:{regen:.004},text:"+{regen} health regen /s"},{id:"bulwark",fam:"coral",r:"E",name:"Bulwark Bone",fx:{dmgReduce:.05},text:"-{dmgReduce} damage taken"},{id:"heartreef",fam:"coral",r:"L",name:"Heart of the Reef",fx:{hpPct:.15},text:"+{hpPct} max health. Unlocks THORN SHELL",ability:"thornshell"},{id:"staticfins",fam:"storm",r:"C",name:"Static Fins",fx:{speedPct:.05},text:"+{speedPct} swim speed"},{id:"chargedbite",fam:"storm",r:"R",name:"Charged Bite",fx:{chain:.1},text:"{chain} chance for bites to chain lightning"},{id:"captail",fam:"storm",r:"R",name:"Capacitor Tail",fx:{whipPct:.25},text:"+{whipPct} tail whip damage"},{id:"overcurrent",fam:"storm",r:"E",name:"Overcurrent",fx:{boostCost:.12},text:"-{boostCost} boost stamina cost"},{id:"eyestorm",fam:"storm",r:"L",name:"Eye of the Storm",fx:{speedPct:.08},text:"+{speedPct} speed. Unlocks STORM PULSE",ability:"stormpulse"},{id:"blackteeth",fam:"abyssal",r:"C",name:"Black Teeth",fx:{bitePct:.07},text:"+{bitePct} bite damage"},{id:"bloodthirst",fam:"abyssal",r:"R",name:"Bloodthirst",fx:{lifesteal:.03},text:"{lifesteal} lifesteal on bites"},{id:"deephunger",fam:"abyssal",r:"R",name:"Deep Hunger",fx:{xpPct:.12},text:"+{xpPct} growth XP"},{id:"predmark",fam:"abyssal",r:"E",name:"Predator's Mark",fx:{crit:.05},text:"+{crit} critical bite chance"},{id:"mawrift",fam:"abyssal",r:"L",name:"Maw of the Rift",fx:{bitePct:.12},text:"+{bitePct} bite. Unlocks BLOOD FRENZY",ability:"frenzy"},{id:"rimegut",fam:"glacial",r:"C",name:"Rime Gut",fx:{hungerDrain:.07},text:"-{hungerDrain} hunger drain"},{id:"coldblood",fam:"glacial",r:"R",name:"Cold Blood",fx:{staminaPct:.12},text:"+{staminaPct} stamina"},{id:"frostbite",fam:"glacial",r:"R",name:"Frostbite",fx:{slow:.08},text:"Bites slow prey by {slow}"},{id:"glacialinst",fam:"glacial",r:"E",name:"Glacial Instinct",fx:{dodgeCd:.1},text:"-{dodgeCd} dodge cooldown"},{id:"heartwinter",fam:"glacial",r:"L",name:"Heart of Winter",fx:{staminaPct:.15},text:"+{staminaPct} stamina. Unlocks FROST NOVA",ability:"frostnova"},{id:"scavenger",fam:"neutral",r:"C",name:"Scavenger",fx:{resPct:.08},text:"+{resPct} resource gain"},{id:"magsense",fam:"neutral",r:"C",name:"Magnetic Sense",fx:{magnetPct:.15},text:"+{magnetPct} pickup radius"},{id:"pearldiver",fam:"neutral",r:"R",name:"Pearl Diver",fx:{cachePct:.2},text:"+{cachePct} sunken cache loot"},{id:"bloodline",fam:"neutral",r:"E",name:"Apex Bloodline",fx:{allPct:.05},text:"+{allPct} bite damage and health"}],Sh=Object.fromEntries(js.map(s=>[s.id,s])),hs=[0,1,3,6,11,19,31,50],qi={thornshell:{name:"Thorn Shell",fam:"coral",cd:22,desc:"For 6s take 50% less damage and reflect 100% of it."},stormpulse:{name:"Storm Pulse",fam:"storm",cd:14,desc:"Discharge lightning into everything nearby and stun it."},frenzy:{name:"Blood Frenzy",fam:"abyssal",cd:24,desc:"For 8s bite 60% harder and 40% faster, with lifesteal."},frostnova:{name:"Frost Nova",fam:"glacial",cd:18,desc:"Freeze nearby creatures solid for 4s."}},wh=[{id:"reef",name:"Reef Pack",cards:3,cost:{protein:70,fat:20},g:1.1,odds:{C:72,R:24,E:4,L:0},color:"#2ec4b6",unlock:0,desc:"3 mutations. Mostly common."},{id:"deep",name:"Deep Pack",cards:4,cost:{mineral:45,mutagen:6},g:1.08,odds:{C:45,R:37,E:14,L:4},color:"#5a6cff",unlock:0,guarantee:"R",desc:"4 mutations. Rare or better guaranteed."},{id:"levi",name:"Leviathan Pack",cards:5,cost:{mutagen:28,fat:120},g:1.07,odds:{C:18,R:40,E:30,L:12},color:"#ffb02e",unlock:2,guarantee:"E",desc:"5 mutations. Epic or better guaranteed. Unlocks after the 2nd apex."}];function Fi(s){let t=s.map(e=>{let i=e.index?e.toNonIndexed():e;for(let n of Object.keys(i.attributes))n!=="position"&&n!=="normal"&&i.deleteAttribute(n);return i.getAttribute("normal")||i.computeVertexNormals(),i});return Ll(t,!1)}var Ul=800,$i=740,ba=ya(1337),tr=ya(42),Eh=ya(9001),cf={ruins:0,abyss:Math.PI/2,kelp:Math.PI,glacier:-Math.PI/2},uf=[[95,-120,30,26],[-185,-45,26,22],[150,135,22,20],[-60,230,18,16]],mn=new I(0,0,0);function Yi(s,t){let e=Math.hypot(s,t),i=De(200,330,e),n=Math.atan2(t,s),r={lagoon:1-i,ruins:0,abyss:0,kelp:0,glacier:0};if(i>0){let a=0;for(let[o,l]of Object.entries(cf)){let c=n-l;for(;c>Math.PI;)c-=2*Math.PI;for(;c<-Math.PI;)c+=2*Math.PI;let h=Math.max(0,Math.cos(c)),u=Math.pow(h,4);r[o]=u,a+=u}for(let o of Object.keys(cf))r[o]=r[o]/(a||1)*i}return r}function fi(s,t){let e=Yi(s,t),i="lagoon",n=-1;for(let[r,a]of Object.entries(e))a>n&&(n=a,i=r);return i}function Bl(s,t,e=Math.random){let i=fi(s,t),n=Ei[i],r=Math.hypot(s,t),a=i==="lagoon"?xe(r/240,0,1):xe((r-270)/380,0,1);return Math.max(1,Math.round(Ke(n.lv[0],n.lv[1],a)+(e()-.5)*2.4))}function Fv(s,t){let e=-17+pn(ba,s*.008,t*.008,4)*6+pn(tr,s*.05,t*.05,2)*.8,i=Math.hypot(s,t);e-=7*Math.exp(-(i*i)/512),e+=5*Math.exp(-((i-26)*(i-26))/50)*(.6+.4*tr(s*.1,t*.1));for(let[n,r,a,o]of uf){let l=(s-n)*(s-n)+(t-r)*(t-r);e+=o*Math.exp(-l/(2*a*a))*(1+.15*ba(s*.05,t*.05))}return e}var Ov=(s,t)=>-34+pn(ba,s*.01,t*.01,4)*9+Dl(Eh,s*.02,t*.02,3)*4;function Bv(s,t){let e=-44+pn(tr,s*.009,t*.009,4)*6,i=Math.round(e/3)*3;return Ke(e,i,.55)+pn(Eh,s*.08,t*.08,2)*.5}var kv=(s,t)=>-66+Dl(ba,s*.011,t*.011,4)*30+pn(tr,s*.03,t*.03,2)*3;function zv(s,t){let e=Math.hypot(s,t);return-58-125*De(330,520,e)+pn(Eh,s*.012,t*.012,4)*12+Dl(tr,s*.03,t*.03,2)*6}function Gt(s,t){let e=Yi(s,t),i=0;e.lagoon>0&&(i+=e.lagoon*Fv(s,t)),e.kelp>.001&&(i+=e.kelp*Ov(s,t)),e.ruins>.001&&(i+=e.ruins*Bv(s,t)),e.glacier>.001&&(i+=e.glacier*kv(s,t)),e.abyss>.001&&(i+=e.abyss*zv(s,t));let n=Math.hypot(s,t);return n>660&&(i=Ke(i,16+pn(ba,s*.01,t*.01,3)*14,De(660,770,n))),i}var Hv=`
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
`,Qs={uTime:{value:0},uCaus:{value:1}};function Ai(s,{sway:t=0,swayH:e=1}={}){return s.onBeforeCompile=i=>{i.uniforms.uTime=Qs.uTime,i.uniforms.uCaus=Qs.uCaus,i.vertexShader=i.vertexShader.replace("#include <common>",`#include <common>
uniform float uTime;
varying vec3 vWPos;`).replace("#include <begin_vertex>",`#include <begin_vertex>
        vec4 wp0 = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
        wp0 = instanceMatrix * wp0;
        #endif
        vec3 wpos = (modelMatrix * wp0).xyz;
        ${t>0?`float sh = pow(clamp(position.y / ${e.toFixed(2)}, 0.0, 1.0), 1.6);
        transformed.x += sin(uTime * 0.9 + wpos.x * 0.15 + wpos.z * 0.1) * ${t.toFixed(2)} * sh;
        transformed.z += cos(uTime * 0.7 + wpos.z * 0.13) * ${(t*.6).toFixed(2)} * sh;`:""}
        vWPos = wpos;`),i.fragmentShader=i.fragmentShader.replace("#include <common>",`#include <common>
`+Hv).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
        float cdep = clamp(exp(vWPos.y * 0.028), 0.0, 1.0) * step(vWPos.y, 0.5);
        float cup = clamp(normal.y * 0.5 + 0.6, 0.0, 1.0);
        float cs = causticF(vWPos.xz * 0.16, uTime * 0.9) * 0.7 + causticF(vWPos.xz * 0.31 + 3.7, uTime * 1.2) * 0.45;
        totalEmissiveRadiance += diffuseColor.rgb * cs * cdep * uCaus * 0.85 * cup;`)},s.customProgramCacheKey=()=>"caus"+t+"_"+e,s}var Th=class{constructor(){this.cell=40,this.map=new Map,this.list=[]}key(t,e){return t*73856093^e*19349663}add(t){this.list.push(t);let e=t.r,i=Math.floor((t.x-e)/this.cell),n=Math.floor((t.x+e)/this.cell),r=Math.floor((t.z-e)/this.cell),a=Math.floor((t.z+e)/this.cell);for(let o=i;o<=n;o++)for(let l=r;l<=a;l++){let c=this.key(o,l);this.map.has(c)||this.map.set(c,[]),this.map.get(c).push(t)}}query(t,e){return this.map.get(this.key(Math.floor(t/this.cell),Math.floor(e/this.cell)))||Vv}resolve(t,e,i){let n=!1,r=this.query(t.x,t.z);for(let a=0;a<r.length;a++){let o=r[a];if(o.type==="s"){let l=t.x-o.x,c=t.y-o.y,h=t.z-o.z,u=l*l+c*c+h*h,d=o.r+e;if(u<d*d&&u>1e-6){let f=Math.sqrt(u),m=(d-f)/f;t.x+=l*m,t.y+=c*m,t.z+=h*m,n=!0,i&&i.set(l/f,c/f,h/f)}}else{if(t.y<o.y0-e||t.y>o.y1+e)continue;let l=t.x-o.x,c=t.z-o.z,h=l*l+c*c,u=o.r+e;if(h<u*u&&h>1e-6){let d=Math.sqrt(h);if(t.y>o.y1)t.y=o.y1+e;else{let f=(u-d)/d;t.x+=l*f,t.z+=c*f}n=!0,i&&i.set(l/d,0,c/d)}}}return n}},Vv=[];function Fl(s,t=2,e=.28){let i=new Qn(1,t+1);i.deleteAttribute("normal"),i.deleteAttribute("uv"),i=lf(i);let n=ya(s),r=i.getAttribute("position"),a=new I;for(let o=0;o<r.count;o++){a.fromBufferAttribute(r,o);let l=1+e*(n(a.x*1.7+a.y,a.z*1.7-a.y)*.7+n(a.x*4,a.z*4+a.y*3)*.3);a.multiplyScalar(l),r.setXYZ(o,a.x,a.y,a.z)}return i.computeVertexNormals(),i}function Gv(s){let t=ii(s),e=[],i=(n,r,a,o,l,c,h)=>{let u=new ti(c*.6,c,l,5,1);u.translate(0,l/2,0);let d=new Ze().setFromUnitVectors(new I(0,1,0),o);if(u.applyQuaternion(d),u.translate(n,r,a),e.push(u),h<=0){let _=new Te(c*.75,6,4),p=o.clone().multiplyScalar(l);_.translate(n+p.x,r+p.y,a+p.z),e.push(_);return}let f=o.clone().multiplyScalar(l).add(new I(n,r,a)),m=2+t()*2|0;for(let _=0;_<m;_++){let p=o.clone().add(new I((t()-.5)*1.4,t()*.5,(t()-.5)*1.4)).normalize();i(f.x,f.y,f.z,p,l*(.6+t()*.25),c*.7,h-1)}};for(let n=0;n<3;n++)i((t()-.5)*.4,0,(t()-.5)*.4,new I((t()-.5)*.6,1,(t()-.5)*.6).normalize(),.6,.12,3);for(let n of e)n.deleteAttribute("uv");return Fi(e.map(n=>(n.index,n)),!1)}function Wv(){let s=new Te(1,28,16,0,Math.PI*2,0,Math.PI*.6),t=s.getAttribute("position"),e=new I;for(let i=0;i<t.count;i++){e.fromBufferAttribute(t,i);let n=1+.05*Math.sin(e.x*18+Math.sin(e.z*9)*3)*Math.cos(e.z*17+e.y*6);e.multiplyScalar(n),e.y*=.75,t.setXYZ(i,e.x,e.y-.15,e.z)}return s.computeVertexNormals(),s}function Xv(s){let t=ii(s),e=[];for(let i=0;i<9;i++){let n=.22+t()*.22,r=new Te(n,10,8);r.translate((t()-.5)*1.3,n*.7+(i>5?n*1.2:0),(t()-.5)*1.3),e.push(r)}return Fi(e,!1)}function qv(s){let t=ii(s),e=[];for(let i=0;i<5;i++){let n=.6+t()*1,r=.1+t()*.08,a=new ti(r*1.2,r,n,8,1,!0);a.translate((t()-.5)*.6,n/2,(t()-.5)*.6),e.push(a)}return Fi(e,!1)}function Yv(){let s=new In;return s.moveTo(-.08,0),s.quadraticCurveTo(-1.1,.4,-.9,1.2),s.quadraticCurveTo(0,1.7,.9,1.2),s.quadraticCurveTo(1.1,.4,.08,0),new ts(s,6)}function $v(s,t=7,e=1){let i=ii(s),n=[];for(let r=0;r<t;r++){let a=new Si(.08,e*(.6+i()*.6),1,4);a.translate(0,a.parameters.height/2,0),a.rotateY(i()*Math.PI),a.translate((i()-.5)*.6,0,(i()-.5)*.6),n.push(a)}return Fi(n,!1)}function hf(s,t){let e=ii(s),i=[],n=new ti(.06,.1,t,4,14);n.translate(0,t/2,0),i.push(n);for(let r=1.5;r<t-.5;r+=1.1+e()*.8){let a=new Si(.45,1.8,1,3);a.translate(.25,.7,0),a.rotateZ(-.6+(e()-.5)*.3),a.rotateY(e()*Math.PI*2),a.translate(0,r,0),i.push(a)}return Fi(i.map(r=>(r.deleteAttribute("uv"),r)),!1)}function Zv(){let s=new ti(1,1,1,24,1),t=s.getAttribute("position");for(let e=0;e<t.count;e++){let i=t.getX(e),n=t.getZ(e),r=Math.atan2(n,i),a=1-.06*Math.max(0,Math.cos(r*12)),o=Math.hypot(i,n);o>.01&&(t.setX(e,i/o*a),t.setZ(e,n/o*a))}return s.translate(0,.5,0),s.computeVertexNormals(),s}var Ol=class{constructor(t,e="high"){this.scene=t,this.q=e,this.colliders=new Th,this.caches=[],this.crystals=[],this.vents=[],this.group=new oi,t.add(this.group),this.rnd=ii(777),this.buildTerrain(),this.buildWater(),this.buildSky(),this.buildLights(),this.buildProps(),this.buildRays(),this.buildSnow()}buildTerrain(){let t=this.q==="low"?200:300,e=new Si(Ul*2,Ul*2,t,t);e.rotateX(-Math.PI/2);let i=e.getAttribute("position"),n=new Float32Array(i.count*3),r=new nt(12890499),a=new nt(9405538),o=new nt(7039586),l=new nt(6053952),c=new nt(9407098),h=new nt(13624558),u=new nt(6124678),d=new nt(1711140),f=new nt(6262586),m=new nt(15786672),_=new nt,p=new nt;for(let M=0;M<i.count;M++){let v=i.getX(M),w=i.getZ(M),S=Gt(v,w);i.setY(M,S)}e.computeVertexNormals();let g=e.getAttribute("normal");for(let M=0;M<i.count;M++){let v=i.getX(M),w=i.getZ(M),S=i.getY(M),x=Yi(v,w),b=1-g.getY(M),R=tr(v*.07,w*.07)*.08;p.setRGB(0,0,0),_.copy(r).lerp(a,xe(-S/30,0,1)).lerp(o,De(.15,.4,b)),p.add(_.multiplyScalar(x.lagoon)),_.copy(l).lerp(o,De(.2,.45,b)),p.add(_.multiplyScalar(x.kelp)),_.copy(c).lerp(o,De(.2,.5,b)),p.add(_.multiplyScalar(x.ruins)),_.copy(h).lerp(u,De(.12,.35,b)),p.add(_.multiplyScalar(x.glacier)),_.copy(d).lerp(new nt(2761776),De(.2,.5,b)),p.add(_.multiplyScalar(x.abyss)),S>-1.5&&p.lerp(m,De(-1.5,.5,S)),S>2.5&&p.lerp(f,De(2.5,5,S)*(1-De(.35,.6,b))),p.multiplyScalar(1+R),n[M*3]=p.r,n[M*3+1]=p.g,n[M*3+2]=p.b}e.setAttribute("color",new ee(n,3));let y=Ai(new ue({vertexColors:!0,roughness:.95,metalness:0}));this.terrain=new $t(e,y),this.terrain.receiveShadow=!1,this.group.add(this.terrain)}buildWater(){let t=new Si(Ul*2.6,Ul*2.6,160,160);t.rotateX(-Math.PI/2),this.waterU={uTime:Qs.uTime,uFogColor:{value:new nt(2066088)},uFogDensity:{value:.011},uSunDir:{value:new I(.3,.85,-.4).normalize()},uAbove:{value:0}};let e=new oe({uniforms:this.waterU,transparent:!0,side:me,depthWrite:!1,vertexShader:`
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
        uniform float uTime; uniform vec3 uFogColor; uniform float uFogDensity; uniform vec3 uSunDir; uniform float uAbove;
        varying vec3 vW; varying float vDepth;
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
            vec3 deep = vec3(0.02, 0.24, 0.32), sky = vec3(0.62, 0.8, 0.96);
            col = mix(deep, sky, 0.12 + 0.75 * fr);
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
            vec3 skyc = vec3(0.75, 0.95, 1.0);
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
        }`});this.water=new $t(t,e),this.water.renderOrder=5,this.water.frustumCulled=!1,this.group.add(this.water)}buildSky(){let t=new Te(3500,32,16),e=new oe({side:Fe,depthWrite:!1,fog:!1,uniforms:{uSun:{value:new I(.3,.85,-.4).normalize()}},vertexShader:"varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",fragmentShader:`uniform vec3 uSun; varying vec3 vD;
        void main(){
          float y = vD.y;
          vec3 hor = vec3(0.78, 0.9, 0.98), zen = vec3(0.22, 0.52, 0.9), below = vec3(0.1, 0.35, 0.45);
          vec3 c = y > 0.0 ? mix(hor, zen, pow(y, 0.55)) : mix(hor, below, min(1.0, -y * 6.0));
          float s = max(dot(vD, uSun), 0.0);
          c += vec3(1.0, 0.9, 0.7) * (pow(s, 900.0) * 8.0 + pow(s, 12.0) * 0.25);
          float cl = sin(vD.x * 9.0 + sin(vD.z * 7.0)) * sin(vD.z * 8.0 + vD.x * 3.0);
          c = mix(c, vec3(1.0), smoothstep(0.45, 0.9, cl) * smoothstep(0.03, 0.25, y) * 0.55);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`});this.sky=new $t(t,e),this.sky.renderOrder=-10,this.sky.frustumCulled=!1,this.group.add(this.sky)}buildLights(){this.hemi=new Yr(10476799,666170,1.4),this.sun=new Kr(16773853,2.4),this.sun.position.set(300,800,-400),this.camLight=new Jr(8370431,0,60,1.2),this.scene.add(this.hemi,this.sun,this.camLight)}scatter(t,e,i,n,r={}){let a=new Di(t,e,i),o=new Zt,l=new Ze,c=new I,h=new I,u=new I(0,1,0),d=0,f=0,m=this.rnd,_=r.colors;for(;d<i&&f<i*40;){f++;let p=(m()*2-1)*$i,g=(m()*2-1)*$i,y=n(p,g,m);if(!y)continue;let M=Gt(p,g);h.set(p,M+(y.dy||0),g);let v=y.s||1;c.set(v*(y.sx||1),v*(y.sy||1),v*(y.sz||1)),l.setFromAxisAngle(u,m()*Math.PI*2),y.tilt&&l.multiply(new Ze().setFromEuler(new yi((m()-.5)*y.tilt,0,(m()-.5)*y.tilt))),o.compose(h,l,c),a.setMatrixAt(d,o),_&&a.setColorAt(d,_[m()*_.length|0]),y.col&&this.colliders.add(y.col(h,v)),d++}return a.count=d,a.instanceMatrix.needsUpdate=!0,a.instanceColor&&(a.instanceColor.needsUpdate=!0),a.frustumCulled=!1,this.group.add(a),a}buildProps(){let t=this.q==="low"?.5:this.q==="med"?.75:1,e=_=>Math.round(_*t),i=Yi,n=_=>Ai(new ue(Object.assign({roughness:.9},_))),r=_=>_.map(p=>new nt(p)),a=Fl(5,2,.3);this.scatter(a,n({color:9078136}),e(900),(_,p,g)=>{if(Gt(_,p)>1)return null;let M=i(_,p),v=.6+Math.pow(g(),3)*(M.glacier>.5?9:6);return{s:v,sy:.6+g()*.5,dy:-v*.25,col:v>2.2?(w,S)=>({type:"s",x:w.x,y:w.y,z:w.z,r:S*.85}):null}},{colors:r([9078136,7828330,10130050,7240576,5920080])});let o=r([16740193,16752451,15952096,16697943,4774907,16744115,10181046]),l=(_,p)=>{let g=i(_,p);return Gt(_,p)<-3&&g.lagoon+g.ruins*.8+g.kelp*.2>.45};for(let _=0;_<3;_++)this.scatter(Gv(10+_),n({roughness:.7}),e(380),(p,g,y)=>l(p,g)&&y()<.8?{s:.8+y()*1.6}:null,{colors:o});this.scatter(Wv(),n({roughness:.8}),e(320),(_,p,g)=>l(_,p)?{s:.5+g()*1.6}:null,{colors:r([14262374,13203546,10469226,14725328])}),this.scatter(Xv(3),n({roughness:.6}),e(260),(_,p,g)=>l(_,p)?{s:.7+g()*1.5}:null,{colors:r([16751164,16757575,16744272,16755021])}),this.scatter(qv(4),n({roughness:.8,side:me}),e(260),(_,p,g)=>l(_,p)?{s:.8+g()*1.4}:null,{colors:r([11558143,16765286,3854786,16735631])}),this.scatter(Yv(),n({roughness:.7,side:me}),e(200),(_,p,g)=>l(_,p)?{s:.8+g()*1.6}:null,{colors:r([12597547,9323693,15105570,15844367])});let c=n({color:16777215,side:me,roughness:.8});Ai(c,{sway:.35,swayH:1.4}),this.scatter($v(7,8,1.4),c,e(1400),(_,p,g)=>{let y=i(_,p);return Gt(_,p)<-2&&y.lagoon+y.kelp>.6?{s:.8+g()*.9}:null},{colors:r([6266426,8172354,5016128,10275941])});let h=n({color:16777215,side:me,roughness:.7});Ai(h,{sway:1.6,swayH:22});let u=22;this.scatter(hf(11,u),h,e(1300),(_,p,g)=>{let y=i(_,p),M=Gt(_,p);if(y.kelp<.5&&!(y.lagoon>.3&&y.kelp>.2)&&!(y.glacier>.4&&g()<.05))return null;let v=Math.min((-M-4)/u,.7+g()*.7);return v>.3?{s:v,sx:1,sz:1}:null},{colors:r([8030762,9411125,7043618,10526784])}),this.buildRuins(),this.buildIce(),this.buildAbyss(),this.buildIslands(),this.buildDen();let d=ii(4242),f={lagoon:7,kelp:7,ruins:9,glacier:8,abyss:9};for(let[_,p]of Object.entries(f)){let g=0,y=0;for(;g<p&&y<4e3;){y++;let M=(d()*2-1)*700,v=(d()*2-1)*700;if(fi(M,v)!==_||Math.hypot(M,v)<40)continue;let w=Gt(M,v);w>-6||(this.caches.push({x:M,y:w,z:v,zone:_}),g++)}}let m={kelp:3,ruins:4,glacier:5,abyss:7,lagoon:2};for(let[_,p]of Object.entries(m)){let g=0,y=0;for(;g<p&&y<4e3;){y++;let M=(d()*2-1)*700,v=(d()*2-1)*700;if(fi(M,v)!==_||Math.hypot(M,v)<60)continue;let w=Gt(M,v);w>-8||(this.crystals.push({x:M,y:w,z:v,zone:_}),g++)}}}buildRuins(){let t=Ai(new ue({color:13222056,roughness:.85})),e=Ai(new ue({color:10261634,roughness:.9})),i=Zv(),n=[],r=[],a=ii(99),o=(d,f,m,_,p,g,y,M=0,v=0,w=0)=>{let S=new bi(f,m,_);S.rotateX(v),S.rotateZ(w),S.rotateY(M),S.translate(p,g,y),S.deleteAttribute("uv"),d.push(S)},l=(d,f,m,_,p,g)=>{let y=i.clone();y.scale(p,_,p),y.translate(d,m,f),y.deleteAttribute("uv"),n.push(y),o(r,p*2.6,p*.6,p*2.6,d,m+p*.3,f),g||o(r,p*2.8,p*.7,p*2.8,d,m+_+p*.35,f),this.colliders.add({type:"c",x:d,z:f,r:p*1.05,y0:m-5,y1:m+_+(g?0:p*.7)})},c=[],h=0;for(;c.length<9&&h<3e3;){h++;let d=(a()-.5)*1.3,f=300+a()*330,m=Math.cos(d)*f,_=Math.sin(d)*f;fi(m,_)==="ruins"&&(c.some(p=>Math.hypot(p.x-m,p.z-_)<75)||c.push({x:m,z:_,ry:a()*Math.PI}))}for(let d of c){let f=Gt(d.x,d.z)-.5,m=18+a()*10,_=28+a()*14,p=11+a()*6,g=.95+a()*.3,y=Math.cos(d.ry),M=Math.sin(d.ry),v=(R,E)=>[d.x+R*y-E*M,d.z+R*M+E*y];for(let R=0;R<3;R++){let[E,P]=v(0,0);o(r,m+6-R*2,1.2,_+6-R*2,E,f+.6+R*1.2,P,-d.ry)}let w=f+3.6,S=Math.round(m/5.5),x=Math.round(_/5.5),b=a()<.6;for(let R=0;R<=S;R++)for(let E=0;E<=x;E++){if(R>0&&R<S&&E>0&&E<x)continue;let P=-m/2+m*R/S,U=-_/2+_*E/x,[z,L]=v(P,U),H=a()<(b?.25:.55),X=H?p*(.25+a()*.5):p;if(l(z,L,w,X,g,H),H&&a()<.6){let[V,tt]=v(P+(a()-.5)*8,U+(a()-.5)*8),W=i.clone();W.scale(g,2.2+a()*2,g),W.translate(0,-1.2,0),W.rotateZ(Math.PI/2),W.rotateY(a()*Math.PI),W.translate(V,Gt(V,tt)+g*.8,tt),W.deleteAttribute("uv"),n.push(W)}}if(b){for(let R of[-1,1]){let[E,P]=v(R*m/2,0);o(r,g*2.4,1.4,_+g*2,E,w+p+g*.7+.7,P,-d.ry)}if(a()<.6)for(let R of[-1,1]){let[E,P]=v(0,R*_/2);o(r,m+g*2,1.4,g*2.4,E,w+p+g*.7+.7,P,-d.ry)}}for(let R=0;R<4;R++){let[E,P]=v((a()-.5)*(m+14),(a()-.5)*(_+14));o(r,3+a()*4,.8,2+a()*3,E,Gt(E,P)+.4,P,a()*3,(a()-.5)*.5,(a()-.5)*.5)}}let u=Be.find(d=>d.id==="ironhead").lair;for(let d=0;d<10;d++)for(let f of[-1,1]){let m=u[0]-110+d*11,_=u[1]+f*13;l(m,_,Gt(m,_)-.5,14+(d%3===0?-6:0),1.2,d%3===0)}for(let d=0;d<10;d++){let f=(a()-.5)*1.3,m=300+a()*330,_=Math.cos(f)*m,p=Math.sin(f)*m;if(fi(_,p)!=="ruins")continue;let g=new Bs(7,1.1,8,20,Math.PI);g.rotateY(a()*Math.PI),g.translate(_,Gt(_,p)-.5,p),g.deleteAttribute("uv"),n.push(g)}n.length&&this.group.add(new $t(Fi(n,!1),t)),r.length&&this.group.add(new $t(Fi(r,!1),e))}buildIce(){let t=Ai(new ue({color:12575730,roughness:.22,metalness:.05,emissive:670293,emissiveIntensity:.55})),e=Fl(21,2,.42),i=ii(31),n=[],r=[];for(let _=0;_<70;_++){let p=-Math.PI/2+(i()-.5)*1.5,g=260+i()*450,y=Math.cos(p)*g,M=Math.sin(p)*g;if(fi(y,M)!=="glacier")continue;let v=10+i()*22;n.push({x:y,z:M,s:v,sy:.5+i()*.9})}let a=new Zt,o=new Ze,l=new I,c=new I,h=new Di(e,t,n.length);n.forEach((_,p)=>{c.set(_.x,-_.s*_.sy*.35,_.z),o.setFromEuler(new yi(i()*.3,i()*6,i()*.3)),l.set(_.s,_.s*_.sy,_.s*(.8+i()*.4)),a.compose(c,o,l),h.setMatrixAt(p,a),this.colliders.add({type:"s",x:_.x,y:c.y,z:_.z,r:_.s*_.sy*.85})}),h.frustumCulled=!1,this.group.add(h);let u=new Cn(1,1,7,4),d=u.getAttribute("position");for(let _=0;_<d.count;_++){let p=d.getY(_),g=1+.18*Math.sin(_*12.9898);d.setX(_,d.getX(_)*g),d.setZ(_,d.getZ(_)*g),d.setY(_,p+.5)}u.computeVertexNormals(),this.scatter(u,t,160,(_,p,g)=>Yi(_,p).glacier<.6?null:{s:3+g()*6,sy:3+g()*4,tilt:.3,dy:-1,col:(M,v)=>({type:"c",x:M.x,z:M.z,r:v*.7,y0:M.y,y1:M.y+v*3.5})});let f=new Di(Fl(77,1,.35),t,14),m=0;for(let _ of n)m>=14||i()>.3||(c.set(_.x+4,2,_.z-3),l.set(_.s*.5,_.s*.45,_.s*.5),o.identity(),a.compose(c,o,l),f.setMatrixAt(m++,a));f.count=m,f.frustumCulled=!1,this.group.add(f)}buildAbyss(){let t=new ue({color:1056800,emissive:3211216,emissiveIntensity:1.6,roughness:.6}),e=new ti(.12,.16,1,6);e.translate(0,.5,0),this.scatter(e,Ai(new ue({color:15261904,roughness:.6})),700,(M,v,w)=>Yi(M,v).abyss>.6&&Gt(M,v)<-70?{s:1,sy:1+w()*3,tilt:.4}:null);let i=new Te(.35,8,6);this.scatter(i,t,500,(M,v,w)=>Yi(M,v).abyss>.6?{s:.6+w()*1.6,dy:.2}:null,{colors:[new nt(3211216),new nt(8019199),new nt(16732120)]});let n=new ue({color:1052696,emissive:8019199,emissiveIntensity:1.2,roughness:.6}),r=hf(5,10);this.scatter(r,n,260,(M,v,w)=>Yi(M,v).abyss>.55?{s:.6+w()*.8}:null);let a=Ai(new ue({color:2761252,roughness:.95,emissive:4198408,emissiveIntensity:.5})),o=new ti(.8,2.6,6,8,3,!0);o.translate(0,3,0);let l=ii(55),c=0,h=new Di(o,a,30),u=new Zt;for(let M=0;M<600&&c<30;M++){let v=(l()*2-1)*700,w=(l()*2-1)*700;if(Yi(v,w).abyss<.7)continue;let S=Gt(v,w);S>-90||(u.makeTranslation(v,S-.5,w),h.setMatrixAt(c++,u),this.vents.push(new I(v,S+6,w)),this.colliders.add({type:"c",x:v,z:w,r:2.2,y0:S-2,y1:S+6}))}h.count=c,h.frustumCulled=!1,this.group.add(h);let d=Ai(new ue({color:14209728,roughness:.7})),f=Be.find(M=>M.id==="palecoil").lair,m=f[0]-60,_=f[1]-70,p=Gt(m,_),g=[];for(let M=0;M<16;M++){let v=_+M*5.5,w=Gt(m,v)+9+Math.sin(M/15*Math.PI)*6,S=new Te(1.6,8,6);if(S.translate(m,w,v),g.push(S),M>1&&M<14)for(let x of[-1,1]){let b=14*Math.sin(M/15*Math.PI)+4,R=new Pn(new I(m,w,v),new I(m+x*b,w+4,v),new I(m+x*b*.9,Gt(m+x*b,v)+.5,v+2)),E=new Ln(R,10,.55,5,!1);g.push(E),this.colliders.add({type:"s",x:m+x*b*.8,y:w-2,z:v,r:2.2})}}let y=new Te(7,14,10);y.scale(1,.7,1.4),y.translate(m,p+6,_-10),g.push(y),this.colliders.add({type:"s",x:m,y:p+6,z:_-10,r:7.5}),this.group.add(new $t(Fi(g.map(M=>(M.deleteAttribute("uv"),M)),!1),d))}buildIslands(){let t=new ue({color:9071173,roughness:.9}),e=new ue({color:4165434,roughness:.7,side:me}),i=ii(12),n=[],r=[];for(let[a,o,l]of uf)for(let c=0;c<6;c++){let h=a+(i()-.5)*l*.9,u=o+(i()-.5)*l*.9,d=Gt(h,u);if(d<1.5)continue;let f=7+i()*5,m=(i()-.5)*3,_=new Pn(new I(h,d-.5,u),new I(h+m*.3,d+f*.5,u),new I(h+m,d+f,u+m*.4));n.push(new Ln(_,8,.28,6,!1));let p=_.getPoint(1);for(let g=0;g<7;g++){let y=g/7*Math.PI*2+i(),M=new Si(1.2,5.5,1,4),v=M.getAttribute("position");for(let w=0;w<v.count;w++){let S=v.getY(w)+2.75;v.setY(w,S),v.setZ(w,-.12*S*S),v.setX(w,v.getX(w)*(1-S/6))}M.rotateX(-Math.PI/2+.35),M.rotateY(y),M.translate(p.x,p.y,p.z),r.push(M)}}n.length&&this.group.add(new $t(Fi(n.map(a=>(a.deleteAttribute("uv"),a)),!1),t)),r.length&&this.group.add(new $t(Fi(r.map(a=>(a.deleteAttribute("uv"),a)),!1),e))}buildDen(){let t=Ai(new ue({color:8222570,roughness:.95})),e=[],i=ii(8);for(let o=0;o<14;o++){let l=o/14*Math.PI*2,c=24+i()*4,h=Math.cos(l)*c,u=Math.sin(l)*c,d=Gt(h,u),f=Fl(100+o,1,.35),m=4+i()*4;f.scale(m,m*(1.2+i()),m),f.translate(h,d+m*.3,u),e.push(f),this.colliders.add({type:"s",x:h,y:d+m*.3,z:u,r:m*.95})}for(let o=0;o<3;o++){let l=o/3*Math.PI*2+.5,c=new Bs(10,2.4,8,16,Math.PI);c.rotateY(l);let h=Math.cos(l)*22,u=Math.sin(l)*22;c.translate(h,Gt(h,u)-2,u),e.push(c)}this.group.add(new $t(Fi(e.map(o=>(o.deleteAttribute("uv"),o)),!1),t));let n=new Cn(.08,1,4);n.translate(0,.5,0);let r=new ue({color:1060912,emissive:4259792,emissiveIntensity:.7});Ai(r,{sway:.2,swayH:1}),this.denAnemones=this.scatter(n,r,600,(o,l,c)=>Math.hypot(o,l)<20?{s:.5+c()*.6,tilt:.9}:null,{colors:[new nt(4259792),new nt(16740544),new nt(16764992)]}),this.denY=Gt(0,0);let a=new ti(2.5,6,80,16,1,!0);a.translate(0,40,0),this.beacon=new $t(a,new Mi({color:4259792,transparent:!0,opacity:.08,blending:wi,depthWrite:!1,side:me,fog:!1})),this.beacon.position.set(0,this.denY,0),this.group.add(this.beacon)}buildRays(){let t=document.createElement("canvas");t.width=64,t.height=256;let e=t.getContext("2d"),i=e.createLinearGradient(0,0,0,256);i.addColorStop(0,"rgba(255,255,255,1)"),i.addColorStop(.5,"rgba(255,255,255,0.35)"),i.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=i,e.fillRect(0,0,64,256);let n=e.createLinearGradient(0,0,64,0);n.addColorStop(0,"rgba(0,0,0,1)"),n.addColorStop(.5,"rgba(0,0,0,0)"),n.addColorStop(1,"rgba(0,0,0,1)"),e.globalCompositeOperation="destination-out",e.fillStyle=n,e.fillRect(0,0,64,256);let r=new Dr(t);this.rays=[],this.rayU={uVis:{value:1}};for(let a=0;a<22;a++){let o=new Mi({map:r,color:12578815,transparent:!0,opacity:0,blending:wi,depthWrite:!1,side:me,fog:!1}),l=new Si(1,1);l.translate(0,-.5,0);let c=new $t(l,o);c.userData={ox:(Math.random()-.5)*160,oz:(Math.random()-.5)*160,w:3+Math.random()*9,h:50+Math.random()*50,ph:Math.random()*6.28,base:.05+Math.random()*.08},c.frustumCulled=!1,c.renderOrder=6,this.rays.push(c),this.group.add(c)}}buildSnow(){let t=this.q==="low"?1200:2600,e=new Float32Array(t*3),i=new Float32Array(t);for(let a=0;a<t;a++)e[a*3]=Math.random()*70,e[a*3+1]=Math.random()*70,e[a*3+2]=Math.random()*70,i[a]=.5+Math.random()*1.5;let n=new ae;n.setAttribute("position",new ee(e,3)),n.setAttribute("aSize",new ee(i,1)),this.snowU={uCam:{value:new I},uTime:Qs.uTime,uCol:{value:new nt(13626111)},uAlpha:{value:.55},uPx:{value:1}};let r=new oe({uniforms:this.snowU,transparent:!0,depthWrite:!1,blending:wi,vertexShader:`uniform vec3 uCam; uniform float uTime; uniform float uPx; attribute float aSize; varying float vA;
        void main(){
          vec3 p = position + vec3(sin(uTime*0.3+position.y)*0.6, -uTime*0.25, cos(uTime*0.2+position.x)*0.6);
          p = mod(p - uCam + 35.0, 70.0) - 35.0 + uCam;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          float d = -mv.z; vA = smoothstep(35.0, 6.0, d) * step(p.y, 0.0);
          gl_PointSize = aSize * uPx * 60.0 / max(d, 1.0);
          gl_Position = projectionMatrix * mv;
        }`,fragmentShader:`uniform vec3 uCol; uniform float uAlpha; varying float vA;
        void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.1, d) * vA * uAlpha; gl_FragColor = vec4(uCol * a, a); }`});this.snow=new Kn(n,r),this.snow.frustumCulled=!1,this.group.add(this.snow)}update(t,e,i,n,r){Qs.uTime.value=e;let a=i.position,o=a.y<0,l=Yi(a.x,a.z),c=new nt(0,0,0),h=new nt(0,0,0),u=0;for(let[_,p]of Object.entries(l))p<=0||(c.add(new nt(Ei[_].fog).multiplyScalar(p)),h.add(new nt(Ei[_].fogDeep).multiplyScalar(p)),u+=Ei[_].density*p);let d=Math.max(0,-a.y),f=De(0,120,d);c.lerp(h,f),o?(n.fog.color.copy(c),n.fog.density=u*(1+f*.4),n.background=c,this.waterU.uFogColor.value.copy(c),this.waterU.uFogDensity.value=n.fog.density,this.hemi.intensity=Ke(1.25,.22,f),this.hemi.color.copy(c).lerp(new nt(16777215),.3),this.hemi.groundColor.setHex(399394),this.sun.intensity=Ke(1.9,.12,De(0,90,d)),this.sun.color.setHex(12578559),this.camLight.intensity=Ke(0,900,De(50,140,d)*(l.abyss+l.glacier*.4)),Qs.uCaus.value=1-l.abyss*.9,this.snow.visible=!0,this.snowU.uCol.value.copy(c).lerp(new nt(16777215),.6)):(n.fog.color.setHex(11128806),n.fog.density=.0016,n.background=new nt(11128806),this.hemi.intensity=1.6,this.hemi.color.setHex(13625599),this.hemi.groundColor.setHex(2775658),this.sun.intensity=3,this.sun.color.setHex(16773853),this.camLight.intensity=0,this.snow.visible=!1),this.snowU.uCam.value.copy(a),this.water.position.x=Math.round(a.x/20)*20,this.water.position.z=Math.round(a.z/20)*20,this.sky.position.copy(a);let m=o?(1-De(10,85,d))*(1-l.abyss):0;for(let _ of this.rays){let p=_.userData;_.position.set(p.ox+160*Math.round((a.x-p.ox)/160),0,p.oz+160*Math.round((a.z-p.oz)/160)),_.scale.set(p.w,p.h,1),_.rotation.set(0,Math.atan2(a.x-_.position.x,a.z-_.position.z),0),_.rotateZ(.18);let g=Math.hypot(a.x-_.position.x,a.z-_.position.z);_.material.opacity=m*p.base*(.6+.4*Math.sin(e*.5+p.ph))*De(90,25,g)*De(3,12,g),_.visible=_.material.opacity>.003}this.beacon&&(this.beacon.material.opacity=.05+.03*Math.sin(e*2))}};var kl=class{constructor(t,e,i){this.max=e,this.n=0;let n=new ae;this.pos=new Float32Array(e*3),this.col=new Float32Array(e*3),this.size=new Float32Array(e),this.alpha=new Float32Array(e),this.kind=new Float32Array(e),n.setAttribute("position",new ee(this.pos,3).setUsage(as)),n.setAttribute("color",new ee(this.col,3).setUsage(as)),n.setAttribute("aSize",new ee(this.size,1).setUsage(as)),n.setAttribute("aAlpha",new ee(this.alpha,1).setUsage(as)),n.setAttribute("aKind",new ee(this.kind,1).setUsage(as)),this.u={uPx:{value:1},uFogColor:{value:new nt},uFogDensity:{value:.01}};let r=new oe({uniforms:this.u,transparent:!0,depthWrite:!1,blending:i?wi:On,vertexShader:`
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
        }`,vertexColors:!0});this.points=new Kn(n,r),this.points.frustumCulled=!1,this.points.renderOrder=i?8:7,t.add(this.points),this.vel=new Float32Array(e*3),this.life=new Float32Array(e),this.maxLife=new Float32Array(e),this.s0=new Float32Array(e),this.s1=new Float32Array(e),this.a0=new Float32Array(e),this.drag=new Float32Array(e),this.grav=new Float32Array(e)}spawn(t,e,i,n,r,a,o,l,c,h,u,d,f,m=0,_=1.5,p=0){let g=this.n<this.max?this.n++:Math.random()*this.max|0,y=g*3;this.pos[y]=t,this.pos[y+1]=e,this.pos[y+2]=i,this.vel[y]=n,this.vel[y+1]=r,this.vel[y+2]=a,this.col[y]=u,this.col[y+1]=d,this.col[y+2]=f,this.life[g]=o,this.maxLife[g]=o,this.s0[g]=l,this.s1[g]=c,this.a0[g]=h,this.kind[g]=m,this.drag[g]=_,this.grav[g]=p}update(t){let e=0;for(;e<this.n;){if(this.life[e]-=t,this.life[e]<=0){let o=--this.n;if(e!==o){for(let l=0;l<3;l++)this.pos[e*3+l]=this.pos[o*3+l],this.vel[e*3+l]=this.vel[o*3+l],this.col[e*3+l]=this.col[o*3+l];this.life[e]=this.life[o],this.maxLife[e]=this.maxLife[o],this.s0[e]=this.s0[o],this.s1[e]=this.s1[o],this.a0[e]=this.a0[o],this.kind[e]=this.kind[o],this.drag[e]=this.drag[o],this.grav[e]=this.grav[o]}continue}let n=e*3,r=Math.exp(-this.drag[e]*t);this.vel[n]*=r,this.vel[n+1]=this.vel[n+1]*r+this.grav[e]*t,this.vel[n+2]*=r,this.pos[n]+=this.vel[n]*t,this.pos[n+1]+=this.vel[n+1]*t,this.pos[n+2]+=this.vel[n+2]*t,this.kind[e]===1&&this.pos[n+1]>-.1&&(this.life[e]=0);let a=1-this.life[e]/this.maxLife[e];this.size[e]=this.s0[e]+(this.s1[e]-this.s0[e])*Math.sqrt(a),this.alpha[e]=this.a0[e]*(a<.1?a/.1:1-Math.pow((a-.1)/.9,1.5)),e++}let i=this.points.geometry;i.setDrawRange(0,this.n);for(let n of["position","color","aSize","aAlpha","aKind"])i.getAttribute(n).needsUpdate=!0}},zl=class{constructor(t,e){this.scene=t,this.camera=e,this.soft=new kl(t,3500,!1),this.glow=new kl(t,3e3,!0),this.shocks=[],this.layer=document.getElementById("fx-layer"),this.texts=[],this.v=new I}setFog(t,e,i){for(let n of[this.soft,this.glow])n.u.uFogColor.value.copy(t),n.u.uFogDensity.value=e,n.u.uPx.value=i}blood(t,e=1,i=14,n=null){for(let r=0;r<i;r++){let a=e*(.6+Math.random()*.8),o=(Math.random()-.5)*2.4*e+(n?n.x*2*e:0),l=(Math.random()-.5)*2*e+(n?n.y*2*e:0),c=(Math.random()-.5)*2.4*e+(n?n.z*2*e:0),h=.55+Math.random()*.35;this.soft.spawn(t.x+(Math.random()-.5)*e*.5,t.y+(Math.random()-.5)*e*.5,t.z+(Math.random()-.5)*e*.5,o,l,c,2.2+Math.random()*2.5,a*.4,a*(2.2+Math.random()*1.6),.75,.42*h,.02,.03*h,0,1.2,.05)}for(let r=0;r<i/3;r++)this.soft.spawn(t.x,t.y,t.z,(Math.random()-.5)*6*e,(Math.random()-.3)*5*e,(Math.random()-.5)*6*e,.8+Math.random()*.5,e*.12,e*.25,.9,.6,.03,.04,2,3,-2)}ink(t,e=1){for(let i=0;i<28;i++){let n=e*(1+Math.random());this.soft.spawn(t.x,t.y,t.z,(Math.random()-.5)*5*e,(Math.random()-.5)*4*e,(Math.random()-.5)*5*e,4+Math.random()*3,n,n*5,.95,.02,.02,.04,0,1,0)}}bubbles(t,e=6,i=.5,n=1){for(let r=0;r<e;r++)this.glow.spawn(t.x+(Math.random()-.5)*i,t.y+(Math.random()-.5)*i,t.z+(Math.random()-.5)*i,(Math.random()-.5)*.6,.6+Math.random()*1.2,(Math.random()-.5)*.6,1.5+Math.random()*2.5,.05*n,.12*n,.45,.75,.9,1,1,.4,2.5)}wake(t,e,i,n=2){for(let r=0;r<n;r++)this.glow.spawn(t.x+(Math.random()-.5)*i*.3,t.y+(Math.random()-.5)*i*.3,t.z+(Math.random()-.5)*i*.3,-e.x*2+(Math.random()-.5),-e.y*2+Math.random()*.8,-e.z*2+(Math.random()-.5),.8+Math.random(),.03*i+.02,.09*i+.04,.4,.8,.92,1,1,1.5,2)}sparks(t,e,i=14,n=6,r=.15,a=.6){let o=new nt(e);for(let l=0;l<i;l++){let c=new I().randomDirection().multiplyScalar(n*(.4+Math.random()*.8));this.glow.spawn(t.x,t.y,t.z,c.x,c.y,c.z,a*(.6+Math.random()*.8),r,r*.3,1,o.r,o.g,o.b,2,3,0)}}pickupGlow(t,e,i=.6){let n=new nt(e);this.glow.spawn(t.x,t.y,t.z,0,.5,0,.35,i,i*2.5,.9,n.r,n.g,n.b,2,2,0)}splash(t,e=1){for(let i=0;i<40*Math.min(2,e);i++){let n=Math.random()*Math.PI*2,r=(1+Math.random()*4)*e;this.glow.spawn(t.x+Math.cos(n)*e*.5,.2,t.z+Math.sin(n)*e*.5,Math.cos(n)*r,(4+Math.random()*7)*Math.sqrt(e),Math.sin(n)*r,1+Math.random()*.8,.15*e,.5*e,.85,.92,.97,1,2,.4,-14)}for(let i=0;i<18;i++)this.soft.spawn(t.x+(Math.random()-.5)*e*2,.3,t.z+(Math.random()-.5)*e*2,(Math.random()-.5)*2,.6+Math.random(),(Math.random()-.5)*2,1.5+Math.random(),e*.6,e*2.4,.5,.9,.96,1,0,1.5,0);this.bubbles(new I(t.x,-1.5,t.z),30,e*2.5,e)}sand(t,e=1){for(let i=0;i<10;i++)this.soft.spawn(t.x,t.y,t.z,(Math.random()-.5)*3*e,Math.random()*1.5*e,(Math.random()-.5)*3*e,2+Math.random()*2,e*.5,e*2.5,.4,.75,.7,.55,0,1.4,0)}shock(t,e,i,n=.5,r={}){let a=this.shocks.find(o=>!o.active);if(!a){let o=new oe({transparent:!0,depthWrite:!1,blending:wi,side:me,uniforms:{uCol:{value:new nt},uA:{value:1}},vertexShader:"varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }",fragmentShader:"uniform vec3 uCol; uniform float uA; varying vec3 vN; varying vec3 vV; void main(){ float f = 1.0 - abs(dot(vN, vV)); f = pow(f, 2.5); gl_FragColor = vec4(uCol * (f + 0.05) * uA, 1.0); }"});a={mesh:new $t(new Te(1,32,20),o),active:!1},a.mesh.renderOrder=9,this.scene.add(a.mesh),this.shocks.push(a)}return a.active=!0,a.t=0,a.dur=n,a.r=e,a.grow=r.grow??!0,a.follow=r.follow||null,a.base=r.alpha??1,a.mesh.visible=!0,a.mesh.position.copy(t),a.mesh.material.uniforms.uCol.value.set(i),a.mesh.scale.setScalar(a.grow?.01:e),a}text(t,e,i="",n=.9){let r=this.texts.find(a=>!a.active);if(!r){let a=document.createElement("div");a.className="ftext",this.layer.appendChild(a),r={el:a,active:!1},this.texts.push(r)}return r.active=!0,r.t=0,r.life=n,r.pos=t.clone(),r.el.textContent=e,r.el.className="ftext "+i,r.el.style.display="block",r.dx=(Math.random()-.5)*40,r}update(t){this.soft.update(t),this.glow.update(t);for(let n of this.shocks){if(!n.active)continue;n.t+=t;let r=n.t/n.dur;if(r>=1){n.active=!1,n.mesh.visible=!1;continue}n.follow&&n.mesh.position.copy(n.follow),n.grow&&n.mesh.scale.setScalar(Math.max(.01,n.r*(1-Math.pow(1-r,3)))),n.mesh.material.uniforms.uA.value=n.base*(n.grow?1-r:(.5+.5*Math.sin(n.t*18))*(r<.9?1:(1-r)*10))}let e=innerWidth,i=innerHeight;for(let n of this.texts){if(!n.active)continue;if(n.t+=t,n.t>n.life){n.active=!1,n.el.style.display="none";continue}if(this.v.copy(n.pos).project(this.camera),this.v.z>1){n.el.style.display="none";continue}n.el.style.display="block";let r=(this.v.x*.5+.5)*e+n.dx*(n.t/n.life),a=(-this.v.y*.5+.5)*i-60*(n.t/n.life),o=n.t/n.life;n.el.style.transform=`translate(${r}px, ${a}px) translate(-50%,-50%) scale(${o<.12?.6+o*4:1.08-o*.15})`,n.el.style.opacity=o<.7?1:(1-o)/.3}}};var Hl=class{constructor(){this.ctx=null,this.intensity=0,this.boss=0,this.under=!0,this.vol=.8,this.musicVol=.6}init(){if(this.ctx){this.ctx.state==="suspended"&&this.ctx.resume();return}let t=window.AudioContext||window.webkitAudioContext;if(!t)return;let e=this.ctx=new t;this.master=e.createGain(),this.master.gain.value=this.vol,this.muffle=e.createBiquadFilter(),this.muffle.type="lowpass",this.muffle.frequency.value=1400,this.muffle.Q.value=.4,this.comp=e.createDynamicsCompressor(),this.comp.threshold.value=-16,this.comp.ratio.value=4,this.muffle.connect(this.comp),this.comp.connect(this.master),this.master.connect(e.destination),this.sfx=e.createGain(),this.sfx.gain.value=.9,this.sfx.connect(this.muffle),this.ui=e.createGain(),this.ui.gain.value=.7,this.ui.connect(this.comp),this.music=e.createGain(),this.music.gain.value=this.musicVol*.5,this.music.connect(this.comp),this.verb=e.createConvolver();let i=e.sampleRate*2.6,n=e.createBuffer(2,i,e.sampleRate);for(let h=0;h<2;h++){let u=n.getChannelData(h);for(let d=0;d<i;d++)u[d]=(Math.random()*2-1)*Math.pow(1-d/i,2.6)}this.verb.buffer=n,this.verbGain=e.createGain(),this.verbGain.gain.value=.35,this.sfx.connect(this.verb),this.music.connect(this.verb),this.verb.connect(this.verbGain),this.verbGain.connect(this.muffle);let r=e.createBuffer(1,e.sampleRate*2,e.sampleRate),a=r.getChannelData(0),o=0;for(let h=0;h<a.length;h++){let u=Math.random()*2-1;a[h]=u}this.noiseBuf=r;let l=e.createBuffer(1,e.sampleRate*4,e.sampleRate),c=l.getChannelData(0);for(let h=0;h<c.length;h++){let u=Math.random()*2-1;o=(o+.02*u)/1.02,c[h]=o*3.5}this.brownBuf=l,this.startAmbience(),this.startMusic()}setVolume(t,e){this.vol=t,this.musicVol=e,this.ctx&&(this.master.gain.setTargetAtTime(t,this.ctx.currentTime,.05),this.music.gain.setTargetAtTime(e*.5,this.ctx.currentTime,.1))}setUnderwater(t){if(!this.ctx||t===this.under)return;this.under=t;let e=this.ctx.currentTime;this.muffle.frequency.setTargetAtTime(t?1400:16e3,e,.08),this.ambUnder.gain.setTargetAtTime(t?.5:0,e,.1),this.ambAbove.gain.setTargetAtTime(t?0:.35,e,.1)}startAmbience(){let t=this.ctx,e=t.createBufferSource();e.buffer=this.brownBuf,e.loop=!0;let i=t.createBiquadFilter();i.type="lowpass",i.frequency.value=380,this.ambUnder=t.createGain(),this.ambUnder.gain.value=.5;let n=t.createOscillator();n.frequency.value=.07;let r=t.createGain();r.gain.value=140,n.connect(r),r.connect(i.frequency),n.start(),e.connect(i),i.connect(this.ambUnder),this.ambUnder.connect(this.comp),e.start();let a=t.createBufferSource();a.buffer=this.noiseBuf,a.loop=!0;let o=t.createBiquadFilter();o.type="bandpass",o.frequency.value=700,o.Q.value=.6,this.ambAbove=t.createGain(),this.ambAbove.gain.value=0;let l=t.createOscillator();l.frequency.value=.18;let c=t.createGain();c.gain.value=.15,l.connect(c),c.connect(this.ambAbove.gain),l.start(),a.connect(o),o.connect(this.ambAbove),this.ambAbove.connect(this.comp),a.start()}startMusic(){let t=this.ctx;this.beat=0,this.nextT=t.currentTime+.2,this.prog=[[50,57,62,65],[46,53,58,62],[48,55,60,63],[45,52,57,60]],this.chord=0}mtof(t){return 440*Math.pow(2,(t-69)/12)}schedule(){if(!this.ctx)return;let t=this.ctx,i=60/(84+this.intensity*18+this.boss*10)/2;for(;this.nextT<t.currentTime+.25;){let n=this.nextT,r=this.beat%32;r===0&&(this.chord=(this.chord+1)%this.prog.length,this.pad(n,this.prog[this.chord],i*32));let a=this.prog[this.chord][0]-12;(r%4===0||this.intensity>.4&&r%4===3)&&this.bass(n,this.mtof(a),i*1.5,.22+this.intensity*.15),this.intensity>.25&&((r%8===0||r%8===5)&&this.drum(n,55,.5*this.intensity+.2*this.boss),r%8===4&&this.snare(n,.12*this.intensity+.1*this.boss),this.intensity>.6&&r%2===1&&this.hat(n,.04)),this.boss>.5&&r%16===8&&this.brass(n,this.mtof(a+12),i*6),this.intensity<.3&&r%16===10&&Math.random()<.5&&this.bell(n,this.mtof(this.prog[this.chord][1+(Math.random()*3|0)]+12),.05),Math.random()<.004&&this.under&&this.whale(n),this.beat++,this.nextT+=i}}pad(t,e,i){let n=this.ctx,r=n.createGain();r.gain.setValueAtTime(0,t),r.gain.linearRampToValueAtTime(.06,t+2),r.gain.linearRampToValueAtTime(0,t+i+1.5);let a=n.createBiquadFilter();a.type="lowpass",a.frequency.value=700+this.intensity*900,a.Q.value=.7,r.connect(a),a.connect(this.music);for(let o of e)for(let l of[-7,7]){let c=n.createOscillator();c.type="sawtooth",c.frequency.value=this.mtof(o),c.detune.value=l,c.connect(r),c.start(t),c.stop(t+i+2)}}bass(t,e,i,n){let r=this.ctx,a=r.createOscillator();a.type="triangle",a.frequency.value=e;let o=r.createGain();o.gain.setValueAtTime(n,t),o.gain.exponentialRampToValueAtTime(.001,t+i),a.connect(o),o.connect(this.music),a.start(t),a.stop(t+i+.05)}drum(t,e,i){let n=this.ctx,r=n.createOscillator();r.frequency.setValueAtTime(e*2.2,t),r.frequency.exponentialRampToValueAtTime(e,t+.12);let a=n.createGain();a.gain.setValueAtTime(i,t),a.gain.exponentialRampToValueAtTime(.001,t+.45),r.connect(a),a.connect(this.music),r.start(t),r.stop(t+.5)}snare(t,e){let i=this.ctx,n=i.createBufferSource();n.buffer=this.noiseBuf;let r=i.createBiquadFilter();r.type="bandpass",r.frequency.value=1200;let a=i.createGain();a.gain.setValueAtTime(e,t),a.gain.exponentialRampToValueAtTime(.001,t+.2),n.connect(r),r.connect(a),a.connect(this.music),n.start(t,Math.random()),n.stop(t+.25)}hat(t,e){let i=this.ctx,n=i.createBufferSource();n.buffer=this.noiseBuf;let r=i.createBiquadFilter();r.type="highpass",r.frequency.value=6e3;let a=i.createGain();a.gain.setValueAtTime(e,t),a.gain.exponentialRampToValueAtTime(.001,t+.05),n.connect(r),r.connect(a),a.connect(this.music),n.start(t,Math.random()),n.stop(t+.08)}brass(t,e,i){let n=this.ctx,r=n.createGain();r.gain.setValueAtTime(0,t),r.gain.linearRampToValueAtTime(.09,t+.15),r.gain.exponentialRampToValueAtTime(.001,t+i);let a=n.createBiquadFilter();a.type="lowpass",a.frequency.setValueAtTime(400,t),a.frequency.linearRampToValueAtTime(1600,t+.2),a.frequency.linearRampToValueAtTime(500,t+i);for(let o of[0,7,-5]){let l=n.createOscillator();l.type="sawtooth",l.frequency.value=e,l.detune.value=o,l.connect(a),l.start(t),l.stop(t+i)}a.connect(r),r.connect(this.music)}bell(t,e,i){let n=this.ctx;for(let[r,a]of[[1,1],[2.76,.4],[5.4,.2]]){let o=n.createOscillator();o.frequency.value=e*r;let l=n.createGain();l.gain.setValueAtTime(i*a,t),l.gain.exponentialRampToValueAtTime(1e-4,t+2.5),o.connect(l),l.connect(this.music),o.start(t),o.stop(t+2.6)}}whale(t){let e=this.ctx,i=e.createOscillator();i.type="sine";let n=180+Math.random()*200;i.frequency.setValueAtTime(n,t),i.frequency.linearRampToValueAtTime(n*(1.3+Math.random()*.6),t+1.2),i.frequency.linearRampToValueAtTime(n*.8,t+2.6);let r=e.createGain();r.gain.setValueAtTime(0,t),r.gain.linearRampToValueAtTime(.05,t+.5),r.gain.linearRampToValueAtTime(0,t+2.8),i.connect(r),r.connect(this.sfx),i.start(t),i.stop(t+3)}_noise(t,e,i,n,r,a,o=this.sfx,l=null){let c=this.ctx,h=c.createBufferSource();h.buffer=this.noiseBuf;let u=c.createBiquadFilter();u.type=i,u.frequency.setValueAtTime(n,t),u.Q.value=r,l&&u.frequency.exponentialRampToValueAtTime(l,t+e);let d=c.createGain();d.gain.setValueAtTime(a,t),d.gain.exponentialRampToValueAtTime(.001,t+e),h.connect(u),u.connect(d),d.connect(o),h.start(t,Math.random()*1.5),h.stop(t+e+.02)}_tone(t,e,i,n,r,a,o=this.sfx,l=.005){let c=this.ctx,h=c.createOscillator();h.type=e,h.frequency.setValueAtTime(i,t),n&&h.frequency.exponentialRampToValueAtTime(n,t+r);let u=c.createGain();u.gain.setValueAtTime(1e-4,t),u.gain.linearRampToValueAtTime(a,t+l),u.gain.exponentialRampToValueAtTime(.001,t+r),h.connect(u),u.connect(o),h.start(t),h.stop(t+r+.02)}play(t,e={}){if(!this.ctx)return;let i=this.ctx.currentTime,n=e.pitch??1,r=e.vol??1;switch(t){case"bite":this._noise(i,.08,"bandpass",2400*n,1.2,.5*r),this._tone(i,"sine",140*n,50,.18,.7*r);break;case"crunch":for(let a=0;a<4;a++)this._noise(i+a*.035,.05,"bandpass",(1400+Math.random()*1800)*n,2,.35*r);this._tone(i,"sine",90,40,.25,.6*r);break;case"miss":this._noise(i,.12,"bandpass",900,.8,.25*r,this.sfx,300);break;case"gulp":this._tone(i,"sine",300*n,90,.18,.4*r),this._tone(i+.07,"sine",220*n,70,.15,.3*r);break;case"whip":this._noise(i,.3,"bandpass",500,1,.6*r,this.sfx,2200),this._tone(i,"sine",70,35,.3,.6*r);break;case"dash":this._noise(i,.35,"bandpass",400,.7,.5*r,this.sfx,1800);break;case"hurt":this._tone(i,"sawtooth",120,45,.3,.35*r),this._noise(i,.2,"lowpass",600,1,.5*r);break;case"pickup":this._tone(i,"sine",700*n,1100*n,.09,.12*r,this.ui);break;case"levelup":{[0,4,7,12,16,19].forEach((o,l)=>this._tone(i+l*.07,"triangle",523*Math.pow(2,o/12),null,.6,.18,this.ui,.01)),this._tone(i,"sine",80,160,1.2,.4,this.ui,.2);break}case"splash":this._noise(i,.7*r+.2,"highpass",900,.5,.7*Math.min(1.5,r)),this._noise(i,.5,"lowpass",300,1,.6*r);break;case"sonar":this._tone(i,"sine",1300,1250,.6,.25,this.ui,.005),this._tone(i+.35,"sine",1300,1250,.6,.1,this.ui,.005),this._tone(i+.7,"sine",1300,1250,.6,.04,this.ui,.005);break;case"crit":this._tone(i,"square",900,300,.12,.12,this.ui),this._noise(i,.1,"highpass",3e3,1,.3);break;case"parry":this._tone(i,"triangle",1500,900,.3,.25,this.ui),this._noise(i,.2,"bandpass",3500,3,.4),this._tone(i,"sine",90,40,.4,.7);break;case"roar":this._tone(i,"sawtooth",70*n,45*n,1.4,.45*r,this.sfx,.15),this._tone(i,"sawtooth",73*n,46*n,1.4,.35*r,this.sfx,.15),this._noise(i,1.2,"lowpass",500,2,.5*r);break;case"warn":this._tone(i,"sine",300,600,.25,.18,this.ui);break;case"zap":this._noise(i,.25,"bandpass",4e3,4,.5),this._tone(i,"square",1800,200,.2,.1);break;case"freeze":this._noise(i,.6,"highpass",5e3,1,.3),this._tone(i,"triangle",2400,1200,.5,.1,this.ui);break;case"shell":this._tone(i,"triangle",200,400,.4,.3),this._noise(i,.3,"bandpass",800,2,.3);break;case"frenzy":this._tone(i,"sawtooth",110,220,.6,.3),this._tone(i,"sawtooth",165,330,.6,.2);break;case"chest":[0,4,7,11,14].forEach((a,o)=>this._tone(i+o*.06,"sine",660*Math.pow(2,a/12),null,.5,.14,this.ui));break;case"click":this._tone(i,"sine",900,600,.05,.12,this.ui);break;case"buy":this._tone(i,"triangle",600,900,.12,.18,this.ui),this._tone(i+.06,"triangle",900,1300,.12,.14,this.ui);break;case"deny":this._tone(i,"square",180,140,.15,.08,this.ui);break;case"pack":this._noise(i,.4,"highpass",2500,1,.4,this.ui,8e3),this._tone(i,"sine",200,800,.4,.2,this.ui);break;case"flip":this._noise(i,.08,"bandpass",3e3,2,.3,this.ui);break;case"rare":[0,7,12].forEach((a,o)=>this._tone(i+o*.05,"triangle",784*Math.pow(2,a/12),null,.7,.15,this.ui));break;case"legend":[0,4,7,12,16,19,24].forEach((a,o)=>this._tone(i+o*.05,"triangle",523*Math.pow(2,a/12),null,1.2,.16,this.ui)),this._tone(i,"sine",65,130,1.5,.4,this.ui,.1);break;case"death":this._tone(i,"sawtooth",200,40,1.8,.35,this.ui,.05),this._noise(i,1.5,"lowpass",400,1,.4,this.ui);break;case"heart":this._tone(i,"sine",60,40,.15,.5*r,this.ui),this._tone(i+.18,"sine",55,38,.15,.35*r,this.ui);break;case"stamina":this._tone(i,"sine",400,300,.1,.05,this.ui);break}}};var Vl=class{constructor(t){this.canvas=t,this.down=new Set,this.pressed=new Set,this.mdx=0,this.mdy=0,this.mouse=[!1,!1,!1],this.mPressed=[!1,!1,!1],this.locked=!1,this.wheel=0,this.enabled=!0,addEventListener("keydown",e=>{if(e.repeat)return;let i=e.code;this.down.add(i),this.pressed.add(i),["Space","Tab","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","ControlLeft"].includes(i)&&e.preventDefault()}),addEventListener("keyup",e=>{this.down.delete(e.code)}),addEventListener("blur",()=>{this.down.clear(),this.mouse=[!1,!1,!1]}),addEventListener("mousemove",e=>{this.locked?(this.mdx+=e.movementX,this.mdy+=e.movementY):this.mouse[0]&&this.dragLook&&(this.mdx+=e.movementX,this.mdy+=e.movementY)}),t.addEventListener("mousedown",e=>{this.mouse[e.button]=!0,this.mPressed[e.button]=!0,this.wantLock&&!this.locked&&this.requestLock()}),addEventListener("mouseup",e=>{this.mouse[e.button]=!1}),t.addEventListener("contextmenu",e=>e.preventDefault()),addEventListener("wheel",e=>{this.wheel+=Math.sign(e.deltaY)},{passive:!0}),document.addEventListener("pointerlockchange",()=>{this.locked=document.pointerLockElement===t}),this.wantLock=!1}requestLock(){try{let t=this.canvas.requestPointerLock({unadjustedMovement:!1});t&&t.catch&&t.catch(()=>{})}catch{}}exitLock(){document.pointerLockElement&&document.exitPointerLock()}key(t){return this.down.has(t)}hit(t){return this.pressed.has(t)}any(...t){return t.some(e=>this.down.has(e))}anyHit(...t){return t.some(e=>this.pressed.has(e))}endFrame(){this.pressed.clear(),this.mPressed=[!1,!1,!1],this.mdx=0,this.mdy=0,this.wheel=0}};var Jv=`
attribute float aSpine;
attribute float aPart;
attribute float aGlow;
uniform float uTime, uPhase, uAmp, uFreq, uBend, uJaw, uFlap, uPulse;
uniform vec3 uHinge;
varying float vGlow;
#ifdef USE_INSTANCING
attribute float aIPhase;
#endif
`,Kv=`
vec3 transformed = vec3(position);
float ph = uPhase;
#ifdef USE_INSTANCING
ph += aIPhase;
#endif
vGlow = aGlow;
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
`,jv=`
uniform vec3 uGlowCol;
uniform vec3 uRim;
uniform float uHit;
uniform float uFreeze;
varying float vGlow;
`,Qv=`
#include <emissivemap_fragment>
float rimT = 1.0 - abs(dot(normal, normalize(vViewPosition)));
totalEmissiveRadiance += uRim * pow(rimT, 3.0) * 0.9;
totalEmissiveRadiance += vGlow * uGlowCol;
totalEmissiveRadiance += uHit * vec3(1.0, 0.28, 0.22);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.75, 0.92, 1.0), uFreeze * 0.7);
totalEmissiveRadiance += uFreeze * vec3(0.1, 0.25, 0.4);
`;function Ch(s={}){let t={uTime:{value:0},uPhase:{value:Math.random()*6.28},uAmp:{value:.06},uFreq:{value:7},uBend:{value:0},uJaw:{value:0},uFlap:{value:.35},uPulse:{value:0},uHinge:{value:new I(0,-.03,.3)},uGlowCol:{value:new nt(s.glow??0)},uRim:{value:new nt(s.rim??2781082)},uHit:{value:0},uFreeze:{value:0}},e=new ue({vertexColors:!0,roughness:s.rough??.48,metalness:s.metal??.05,side:me,transparent:!!s.transparent,opacity:s.opacity??1,depthWrite:!s.transparent});return e.userData.u=t,e.onBeforeCompile=i=>{Object.assign(i.uniforms,t),i.vertexShader=i.vertexShader.replace("#include <common>",`#include <common>
`+Jv).replace("#include <begin_vertex>",Kv),i.fragmentShader=i.fragmentShader.replace("#include <common>",`#include <common>
`+jv).replace("#include <emissivemap_fragment>",Qv)},e.customProgramCacheKey=()=>"swim-v3"+(s.transparent?"t":""),e}var Bt=s=>new nt(s),df=(s,t,e)=>new nt().copy(s).lerp(t,Math.max(0,Math.min(1,e))),ff=(s,t,e)=>{let i=Math.max(0,Math.min(1,(e-s)/(t-s)));return i*i*(3-2*i)};function Gl(s,t,e,i,n){if(s<t)return Math.pow(Math.sin(s/t*Math.PI/2),e);let r=(s-t)/(1-t);return n+(1-n)*Math.pow(Math.cos(r*Math.PI/2),i)}function Hn(s,{color:t,colorFn:e,part:i=0,glow:n=0}){s.deleteAttribute("uv"),s.index===null&&(s=s),s.getAttribute("normal")||s.computeVertexNormals();let r=s.getAttribute("position").count,a=new Float32Array(r*3),o=new Float32Array(r),l=new Float32Array(r),c=s.getAttribute("position");for(let h=0;h<r;h++){let u=e?e(c.getX(h),c.getY(h),c.getZ(h)):t;a[h*3]=u.r,a[h*3+1]=u.g,a[h*3+2]=u.b,o[h]=i,l[h]=typeof n=="function"?n(c.getX(h),c.getY(h),c.getZ(h)):n}return s.setAttribute("color",new ee(a,3)),s.setAttribute("aPart",new ee(o,1)),s.setAttribute("aGlow",new ee(l,1)),s}function Rh({segs:s=40,rings:t=16,prof:e,colorFn:i,glowFn:n,u0:r=0,u1:a=1,a0:o=0,a1:l=Math.PI*2,closed:c=!0,scale:h=1,part:u=0,yOff:d=0}){let f=[],m=[],_=[],p=[],g=c?t:t+1;for(let M=0;M<=s;M++){let v=r+(a-r)*(M/s),w=e(v),S=.5-v;for(let x=0;x<g;x++){let b=o+(l-o)*(x/t),R=Math.sin(b),E=Math.cos(b);f.push(R*w.w*h,w.cy+d+E*w.h*h,S);let P=i(v,E,R);m.push(P.r,P.g,P.b),_.push(n?n(v,E,R):0)}}for(let M=0;M<s;M++)for(let v=0;v<t;v++){let w=c?(v+1)%t:v+1,S=M*g+v,x=M*g+w,b=(M+1)*g+v,R=(M+1)*g+w;p.push(S,x,b,x,R,b)}let y=new ae;return y.setAttribute("position",new Ht(f,3)),y.setAttribute("color",new Ht(m,3)),y.setAttribute("aGlow",new Ht(_,1)),y.setAttribute("aPart",new Ht(new Array(f.length/3).fill(u),1)),y.setIndex(p),y.computeVertexNormals(),y}function zn(s,t,e,i=0,n=0){let r=new In;r.moveTo(s[0][0],s[0][1]);for(let l=1;l<s.length;l++)r.lineTo(s[l][0],s[l][1]);let a=new ts(r,4),o=a.getAttribute("position");for(let l=0;l<o.count;l++){let[c,h,u]=t(o.getX(l),o.getY(l));o.setXYZ(l,c,h,u)}return a.computeVertexNormals(),Hn(a,{colorFn:(l,c,h)=>e(l,c,h),part:i,glow:n})}function Oi(s,t=4,e=!0){let i=[],n=s.length;for(let r=0;r<(e?n:n-1);r++){let a=s[(r-1+n)%n],o=s[r],l=s[(r+1)%n],c=s[(r+2)%n];for(let h=0;h<t;h++){let u=h/t,d=u*u,f=d*u;i.push([.5*(2*o[0]+(-a[0]+l[0])*u+(2*a[0]-5*o[0]+4*l[0]-c[0])*d+(-a[0]+3*o[0]-3*l[0]+c[0])*f),.5*(2*o[1]+(-a[1]+l[1])*u+(2*a[1]-5*o[1]+4*l[1]-c[1])*d+(-a[1]+3*o[1]-3*l[1]+c[1])*f)])}}return i}function gn(s,t,e,i,n,r=1,a=1,o=1,l=0,c=0,h=10){let u=new Te(s,h,Math.max(6,h-2));return u.scale(r,a,o),u.translate(t,e,i),Hn(u,{color:n,part:l,glow:c})}function Zi(s,t,e,i,n,r,a,o,l,c=0,h=0,u=6){let d=new Cn(s,t,u);return d.translate(0,t/2,0),d.rotateX(r),d.rotateY(a),d.rotateZ(o),d.translate(e,i,n),Hn(d,{color:l,part:c,glow:h})}function er(s,t,e,i,n=4,r=5,a=0){let o=new Fs(s.map(f=>new I(...f))),l=new Ln(o,Math.max(6,s.length*4),1,r,!1),c=l.getAttribute("position"),h=Math.max(6,s.length*4),u=r+1,d=new I;for(let f=0;f<=h;f++){let m=f/h,_=o.getPointAt(m),p=t+(e-t)*m;for(let g=0;g<u;g++){let y=f*u+g;d.fromBufferAttribute(c,y).sub(_).multiplyScalar(p).add(_),c.setXYZ(y,d.x,d.y,d.z)}}return l.computeVertexNormals(),Hn(l,{color:i,part:n,glow:a})}function Sa(s){let t=Ll(s,!1),e=t.getAttribute("position"),i=new Float32Array(e.count);for(let n=0;n<e.count;n++)i[n]=.5-e.getZ(n);return t.setAttribute("aSpine",new ee(i,1)),t.computeBoundingSphere(),t}function pf(s){let t=s.w,e=s.h,i=v=>({w:t[0]*Gl(v,t[1],t[2],t[3],t[4]),h:e[0]*Gl(v,e[1],e[2],e[3],e[4]),cy:s.cy?s.cy(v):0}),n=Bt(s.top),r=Bt(s.belly),a=(v,w,S)=>{let x=ff(s.line??-.25,(s.line??-.25)+.35,w),b=df(r,n,x);return s.pattern&&(b=s.pattern(v,w,S,b)||b),b},o=s.jaw?s.jaw.u:0,l=Bt(4853010),c=(v,w,S)=>s.jaw&&v<o*.97&&w<-.25?l:a(v,w,S),h=[],u=s.glowFn||null,d=Rh({segs:s.segs||40,rings:s.rings||16,prof:i,colorFn:c,glowFn:u});h.push(d);let f={prof:i,top:n,belly:r,shade:a},m=v=>{let w=i(v);return w.cy+w.h},_=v=>{let w=i(v);return w.cy-w.h};f.topAt=m,f.botAt=_;let p=Bt(s.finCol??s.top).multiplyScalar(s.finMul??.85),g=Bt(s.finTip??s.finCol??s.top).multiplyScalar(.55),y=(v,w)=>(S,x,b)=>df(p,g,ff(v,w,Math.abs(x)+Math.abs(S)*.5));if(s.jaw){let v=s.jaw.u,w=Rh({segs:10,rings:10,u0:.012,u1:v,a0:Math.PI*.58,a1:Math.PI*1.42,closed:!1,scale:1.07,part:1,prof:i,colorFn:(x,b,R)=>a(x,b,R),yOff:-.004});h.push(w);let S=i(v);if(f.hinge=new I(0,S.cy-S.h*.35,.5-v),s.jaw.teeth){let x=Bt(16052194),b=s.jaw.teeth;for(let R=-1;R<=1;R+=2)for(let E=0;E<b;E++){let P=.025+(v*.85-.025)*(E/(b-1)),U=i(P),z=Math.PI*(.5+.13+.05*(1-E/b)),L=Math.sin(z)*U.w*.94*R,H=U.cy+Math.cos(z)*U.h*.94,X=s.jaw.tooth??.022;h.push(Zi(X*.38,X,L,H,.5-P,Math.PI,0,R*.25,x,0));let V=H-.012;h.push(Zi(X*.32,X*.85,L*1.03,V-.004,.5-P-.006,0,0,-R*.25,x,1))}}}if(s.eye){let v=s.eye,w=i(v.u);for(let S=-1;S<=1;S+=2){let x=v.ang??1.2,b=Math.sin(x)*w.w*S*.98,R=w.cy+Math.cos(x)*w.h*.98;h.push(gn(v.r,b,R,.5-v.u,Bt(v.color??329224),1,1,1,0,v.glow??.35,8))}}for(let v of s.fins||[])if(v.t==="dorsal"){let w=.5-v.u0,S=.5-v.u1,x=m(v.u0)-.012,b=m(v.u1)-.012,R=v.h,E=v.sweep??.08,P=w-(w-S)*.55-E,U=Math.max(x,b)+R,z=v.low?[[w,x],[w-(w-S)*.15,x+R],[S+(w-S)*.1,b+R*.9],[S-.01,b]]:Oi([[w,x],[w-(w-S)*.3,x+R*.55],[P,U],[P+.02,U-R*.3],[S+.004,b+R*.12],[S-.01,b-.004]],3);h.push(zn(z,(L,H)=>[0,H,L],y(x,U),0,v.glow??0))}else if(v.t==="ventral"){let w=.5-v.u0,S=.5-v.u1,x=_(v.u0)+.01,b=_(v.u1)+.01,R=Oi([[w,x],[w-(w-S)*.5-(v.sweep??.03),Math.min(x,b)-v.h],[S,b]],3);h.push(zn(R,(E,P)=>[0,P,E],y(0,1),0))}else if(v.t==="caudal"){let w=v.u??.95,S=.5-w,x=i(w).cy,b=v.len??.16,R=v.h??.2,E;if(v.style==="shark"?E=Oi([[S+.05,x+.02],[S-b*.45,x+R*.55],[S-b,x+R],[S-b*.7,x+R*.55],[S-b*.32,x+.01],[S-b*.55,x-R*.55],[S-b*.3,x-R*.3],[S+.04,x-.02]],3):v.style==="fork"?E=Oi([[S+.03,x+.015],[S-b,x+R],[S-b*.75,x+R*.5],[S-b*.45,x],[S-b*.75,x-R*.5],[S-b,x-R],[S+.03,x-.015]],3):v.style==="lunate"?E=Oi([[S+.02,x+.01],[S-b*.6,x+R*.7],[S-b,x+R],[S-b*.55,x+R*.35],[S-b*.4,x],[S-b*.55,x-R*.35],[S-b,x-R],[S-b*.6,x-R*.7],[S+.02,x-.01]],3):E=Oi([[S+.03,x+.02],[S-b*.6,x+R*.9],[S-b,x+R*.45],[S-b*1.05,x],[S-b,x-R*.45],[S-b*.6,x-R*.9],[S+.03,x-.02]],3),v.style==="fluke"){let P=Oi([[S+.04,.02],[S-b*.5,R*.7],[S-b,R],[S-b*.75,R*.45],[S-b*.6,0],[S-b*.75,-R*.45],[S-b,-R],[S-b*.5,-R*.7],[S+.04,-.02]],3);h.push(zn(P,(U,z)=>[z,x,U],y(0,1),0))}else h.push(zn(E,(P,U)=>[0,U,P],y(0,R),0,v.glow??0))}else if(v.t==="pect"){let w=v.u,S=i(w),x=.5-w,b=v.len,R=v.w??b*.45,E=Oi([[0,0],[-R*.3,b*.45],[-R*.9,b],[-R*.75,b*.8],[-R*.9,b*.3],[-R*.7,0]],3);for(let P=-1;P<=1;P+=2){let U=S.w*.82*P,z=S.cy-S.h*(v.low??.45),L=v.droop??.45,H=v.back??.35;h.push(zn(E,(X,V)=>[U+P*V*(1-L*.4),z-V*L,x+X-V*H],y(0,b),P<0?2:3,v.glow??0))}}return s.extras&&s.extras(h,f),{geo:Sa(h),hinge:f.hinge||new I(0,-.03,.3)}}var t_=[.082,.3,.55,1.15,.09],e_=[.098,.36,.72,1.2,.11];function i_(s=null){let t={null:{top:5204088,belly:15331056,glow:0},coral:{top:8015944,belly:15917782,glow:16738864},storm:{top:3955322,belly:14873343,glow:3201279},abyssal:{top:2761270,belly:13222102,glow:10506495},glacial:{top:8166576,belly:16055295,glow:11462399}}[s??"null"],e=(i,n,r)=>s?s==="storm"?Math.abs(n-.05)<.07&&i>.2&&i<.92?1.6:0:s==="abyssal"?n>.55&&Math.sin(i*46)>.75&&i>.25&&i<.85?.9:0:s==="coral"?n>.2&&Math.sin(i*30+r*6)>.85&&i>.2?.5:0:s==="glacial"&&n>-.1&&n<.5&&Math.sin(i*60)>.92?.7:0:0;return{w:t_,h:e_,cy:i=>-.012*Math.sin(i*Math.PI),top:t.top,belly:t.belly,line:-.28,glow:t.glow,pattern:(i,n,r,a)=>{let o=Math.sin(i*37+r*5)*Math.sin(i*23-n*7)*.05;return a=a.clone().multiplyScalar(1+o),i>.21&&i<.27&&n>-.1&&n<.55&&a.lerp(Bt(10136758),.25),a},glowFn:e,jaw:{u:.19,teeth:9,tooth:.022},eye:{u:.095,ang:1.15,r:.014,glow:s==="abyssal"?1.2:s==="storm"?.8:.15},fins:[{t:"dorsal",u0:.33,u1:.5,h:.15,sweep:.06},{t:"dorsal",u0:.74,u1:.79,h:.035,sweep:.01},{t:"ventral",u0:.6,u1:.66,h:.04},{t:"ventral",u0:.76,u1:.8,h:.03},{t:"pect",u:.27,len:.22,w:.11,droop:.5,back:.5},{t:"caudal",style:"shark",u:.955,len:.17,h:.22}],finTip:t.top,extras:(i,n)=>{if(s==="coral"){let r=Bt(16747093);for(let a=0;a<9;a++){let o=.16+a*.075,l=n.topAt(o);o>.31&&o<.52||i.push(Zi(.012,.035-a*.002,0,l-.006,.5-o,-.45,0,0,r,0,.35))}for(let a=-1;a<=1;a+=2)for(let o=0;o<5;o++){let l=.35+o*.08,c=n.prof(l);i.push(Zi(.008,.02,a*c.w*.9,c.cy+c.h*.3,.5-l,-.6,0,-a*1.1,r,0,.3))}}if(s==="glacial"){let r=Bt(14677759);for(let a=0;a<4;a++)i.push(Zi(.01,.06+a*.01,0,n.topAt(.37)+.03+a*.02,.13-a*.03,-.9,0,a%2?.3:-.3,r,0,.8));for(let a=-1;a<=1;a+=2)i.push(Zi(.012,.07,a*.2,-.17,.08,-1.2,0,a*.6,r,a<0?2:3,.7))}if(s==="storm"){let r=Bt(10481919);for(let a=0;a<3;a++)i.push(Zi(.007,.05,0,n.topAt(.4)+.05+a*.03,.09-a*.025,-1,0,0,r,0,1.4))}if(s==="abyssal"){let r=Bt(1709092);for(let a=0;a<6;a++){let o=.58+a*.05;i.push(Zi(.01,.03,0,n.topAt(o)-.004,.5-o,-.7,0,0,r,0,.25))}}}}}var n_={minnow:()=>({w:[.06,.32,.6,1.1,.1],h:[.1,.35,.7,1.1,.12],top:6262694,belly:15267071,line:-.1,pattern:(s,t,e,i)=>Math.abs(t-.1)<.12?i.clone().lerp(Bt(13625855),.6):i,eye:{u:.1,r:.03,ang:1.25},segs:12,rings:8,fins:[{t:"dorsal",u0:.38,u1:.52,h:.08},{t:"caudal",style:"fork",len:.16,h:.13}]}),icefish:()=>({w:[.05,.3,.6,1.1,.1],h:[.08,.33,.7,1.1,.12],top:10278122,belly:15924223,line:-.1,glowFn:(s,t)=>Math.abs(t)<.12&&s>.2&&s<.85?.6:0,eye:{u:.09,r:.03,glow:.5},segs:12,rings:8,fins:[{t:"dorsal",u0:.35,u1:.62,h:.06,low:!0},{t:"caudal",style:"fork",len:.15,h:.12}]}),parrot:()=>({w:[.09,.35,.55,1,.16],h:[.17,.38,.6,1,.16],top:2339738,belly:16748467,line:-.45,pattern:(s,t,e,i)=>{let n=Math.sin(s*60+t*4)>.6?.82:1,r=i.clone().multiplyScalar(n);return s<.12&&r.lerp(Bt(4904191),.5),r},jaw:{u:.08},eye:{u:.13,r:.024,ang:1},segs:18,rings:12,fins:[{t:"dorsal",u0:.22,u1:.8,h:.06,low:!0},{t:"ventral",u0:.55,u1:.8,h:.05},{t:"pect",u:.3,len:.14,droop:.2,back:.6},{t:"caudal",style:"round",len:.17,h:.18}],finCol:16738976,finMul:1}),barracuda:()=>({w:[.05,.4,.7,1,.12],h:[.06,.42,.75,1,.14],top:6123384,belly:14936814,line:-.2,pattern:(s,t,e,i)=>t>-.2&&s>.2&&s<.85&&Math.sin(s*70-t*2)>.55?i.clone().multiplyScalar(.55):i,jaw:{u:.13,teeth:7,tooth:.02},eye:{u:.1,r:.017,ang:1},segs:30,rings:12,fins:[{t:"dorsal",u0:.36,u1:.44,h:.07},{t:"dorsal",u0:.66,u1:.72,h:.05},{t:"ventral",u0:.66,u1:.72,h:.04},{t:"pect",u:.24,len:.1,droop:.3},{t:"caudal",style:"fork",len:.12,h:.13}]}),grouper:()=>({w:[.13,.33,.45,1,.16],h:[.15,.38,.5,1,.16],top:7033398,belly:13218703,line:-.6,pattern:(s,t,e,i)=>{let n=Math.sin(s*44)*Math.sin(t*9+e*5);return n>.55?i.clone().multiplyScalar(.6):n<-.75?i.clone().lerp(Bt(15259568),.35):i},jaw:{u:.16,teeth:5,tooth:.016},eye:{u:.12,r:.022,ang:.95},segs:24,rings:14,fins:[{t:"dorsal",u0:.3,u1:.82,h:.07,low:!0},{t:"ventral",u0:.6,u1:.83,h:.07},{t:"pect",u:.3,len:.17,droop:.15,back:.6},{t:"caudal",style:"round",len:.15,h:.17}]}),redfin:()=>({w:[.08,.35,.55,1,.15],h:[.21,.38,.6,1,.14],top:7306374,belly:14170143,line:-.35,pattern:(s,t,e,i)=>Math.sin(s*80+t*12)>.8?i.clone().multiplyScalar(.8):i,jaw:{u:.12,teeth:6,tooth:.024},eye:{u:.1,r:.03,ang:.9,color:16722448,glow:1},segs:18,rings:12,fins:[{t:"dorsal",u0:.45,u1:.6,h:.08},{t:"ventral",u0:.55,u1:.75,h:.08},{t:"pect",u:.28,len:.12},{t:"caudal",style:"fork",len:.16,h:.16}],finCol:14170658,finMul:1,finTip:5246992}),eel:()=>({w:[.04,.12,.6,.35,.05],h:[.045,.14,.6,.35,.05],top:4872746,belly:9083466,line:-.6,pattern:(s,t,e,i)=>Math.sin(s*90+e*6)*Math.sin(s*37-t*5)>.3?i.clone().lerp(Bt(13156464),.45):i,jaw:{u:.06,teeth:6,tooth:.012},eye:{u:.035,r:.008,ang:.8},segs:60,rings:10,fins:[{t:"dorsal",u0:.1,u1:.98,h:.03,low:!0},{t:"ventral",u0:.5,u1:.98,h:.02}]}),swordfish:()=>({w:[.06,.32,.6,1.1,.07],h:[.08,.32,.7,1.1,.08],top:2308444,belly:13030110,line:-.15,eye:{u:.075,r:.016,ang:1},segs:32,rings:14,jaw:{u:.07},fins:[{t:"dorsal",u0:.2,u1:.3,h:.17,sweep:.02},{t:"pect",u:.23,len:.16,droop:.6,back:.8},{t:"caudal",style:"lunate",len:.13,h:.2}],extras:s=>{s.push(Zi(.012,.36,0,.005,.47,Math.PI/2,0,0,Bt(2767442)))}}),hammer:()=>({w:[.075,.32,.55,1.15,.09],h:[.095,.38,.72,1.2,.11],top:7109234,belly:15132896,line:-.28,cy:s=>-.01*Math.sin(s*Math.PI),jaw:{u:.17,teeth:7,tooth:.016},segs:38,rings:14,fins:[{t:"dorsal",u0:.3,u1:.43,h:.2,sweep:.05},{t:"dorsal",u0:.74,u1:.78,h:.04},{t:"ventral",u0:.6,u1:.65,h:.04},{t:"pect",u:.27,len:.19,droop:.5,back:.5},{t:"caudal",style:"shark",u:.955,len:.19,h:.24}],extras:s=>{let t=Bt(7109234),e=new Te(.5,16,8);e.scale(.27,.035,.07),e.translate(0,0,.45),s.push(Hn(e,{colorFn:(i,n)=>n<-.005?Bt(15132896):t}));for(let i=-1;i<=1;i+=2)s.push(gn(.016,i*.135,0,.45,Bt(526344),1,1,1,0,.2,8))}}),orca:()=>({w:[.12,.38,.5,1.2,.09],h:[.13,.4,.55,1.25,.09],top:855826,belly:16054006,line:-.5,pattern:(s,t,e,i)=>s>.12&&s<.24&&t>.05&&t<.55?Bt(16054006):s>.42&&s<.6&&t>.8?Bt(8226188):s>.55&&s<.78&&t<0&&t>-.6&&Math.abs(e)>.6?Bt(16054006):i,jaw:{u:.14,teeth:7,tooth:.016},eye:{u:.12,r:.01,ang:1.3},segs:36,rings:16,fins:[{t:"dorsal",u0:.38,u1:.52,h:.22,sweep:0},{t:"pect",u:.27,len:.16,w:.12,droop:.6,back:.35},{t:"caudal",style:"fluke",u:.96,len:.13,h:.17}],finCol:855826,finMul:1,rim:3824250}),seal:()=>({w:[.13,.4,.45,1.2,.1],h:[.12,.42,.45,1.25,.09],top:6120031,belly:12104870,line:-.4,pattern:(s,t,e,i)=>Math.sin(s*50+e*9)*Math.sin(t*11)>.6?i.clone().multiplyScalar(.6):i,eye:{u:.07,r:.022,ang:.9},segs:24,rings:14,fins:[{t:"pect",u:.28,len:.13,droop:.4,back:.6},{t:"caudal",style:"fluke",u:.95,len:.14,h:.12}]}),angler:()=>({w:[.2,.28,.4,1,.1],h:[.2,.3,.4,1,.1],top:2759704,belly:4861478,line:-.5,pattern:(s,t,e,i)=>Math.sin(s*70)*Math.sin(e*13+t*7)>.5?i.clone().multiplyScalar(.6):i,jaw:{u:.22,teeth:8,tooth:.06},eye:{u:.12,r:.018,ang:.7,glow:.8,color:10157952},segs:20,rings:14,fins:[{t:"dorsal",u0:.55,u1:.8,h:.06,low:!0},{t:"pect",u:.4,len:.12,droop:.2},{t:"caudal",style:"round",len:.15,h:.15}],extras:s=>{s.push(er([[0,.16,.3],[0,.32,.34],[0,.36,.48],[0,.3,.56]],.008,.005,Bt(2759704),0)),s.push(gn(.04,0,.29,.57,Bt(13631386),1,1,1,0,3,10))},glow:10157936})};function s_(){let s=[],t=Bt(5917226),e=Bt(3023892),i=Bt(14272144),n=Bt(7305802),r=new Te(.5,22,14);r.scale(.62,.26,.78),s.push(Hn(r,{colorFn:(a,o,l)=>o<-.02?i:Math.abs(Math.sin(a*22))<.12||Math.abs(Math.sin(l*16+a*3))<.1?e:t.clone().multiplyScalar(.9+.2*Math.sin(a*9+l*7))})),s.push(gn(.1,0,.02,.45,n,.9,.75,1.3));for(let a=-1;a<=1;a+=2){s.push(gn(.014,a*.065,.05,.53,Bt(328965),1,1,1,0,.1,6));let o=Oi([[0,0],[.05,.12],[.02,.48],[-.04,.5],[-.1,.2],[-.08,0]],3);s.push(zn(o,(c,h)=>[a*(.22+h*.9),-.03-h*.05,.2+c-h*.25],()=>n,a<0?2:3));let l=Oi([[0,0],[.03,.08],[-.03,.18],[-.08,.05]],3);s.push(zn(l,(c,h)=>[a*(.2+h*.6),-.04,-.28+c-h*.25],()=>n,a<0?2:3))}return{geo:Sa(s),hinge:new I(0,0,.45),noWave:!0}}function r_(){let s=[],t=Bt(11879722),e=Bt(6954770),i=Bt(14248506),n=new Te(.5,16,10);n.scale(.9,.38,.62),s.push(Hn(n,{colorFn:(r,a)=>a>.08?t.clone().multiplyScalar(1.1):a<-.05?Bt(15255968):t}));for(let r=-1;r<=1;r+=2){s.push(gn(.03,r*.1,.17,.27,Bt(1052688),1,1,1,0,.1,6)),s.push(gn(.12,r*.38,0,.42,i,1,.7,1.3,r<0?2:3)),s.push(Zi(.05,.16,r*.42,0,.5,Math.PI/2,0,0,e,r<0?2:3));for(let a=0;a<3;a++){let o=.15-a*.18;s.push(er([[r*.35,0,o],[r*.62,.12,o-.02],[r*.78,-.18,o-.05]],.035,.015,t,r<0?2:3))}}return{geo:Sa(s),hinge:new I,noWave:!0}}function a_(){let s=[],t=new Te(.5,18,10,0,Math.PI*2,0,Math.PI*.55);t.scale(.7,.7,.55),t.rotateX(Math.PI/2),t.translate(0,0,.25),s.push(Hn(t,{color:Bt(14203135),part:5,glow:(i,n,r)=>.4+.6*Math.max(0,1-Math.hypot(i,n)*3)}));let e=i=>Math.sin(i*91.3)*.5+.5;for(let i=0;i<10;i++){let n=i/10*Math.PI*2,r=.2+e(i)*.08;s.push(er([[Math.cos(n)*r,Math.sin(n)*r,.12],[Math.cos(n)*r*.8,Math.sin(n)*r*.8,-.2],[Math.cos(n)*r*.9,Math.sin(n)*r*.9,-.55-e(i+3)*.3]],.012,.004,Bt(15784191),4,4,.6))}for(let i=0;i<4;i++){let n=i/4*Math.PI*2+.4;s.push(er([[Math.cos(n)*.06,Math.sin(n)*.06,.15],[Math.cos(n)*.1,Math.sin(n)*.1,-.1],[Math.cos(n)*.04,Math.sin(n)*.04,-.4]],.03,.012,Bt(16751320),4,5,.9))}return{geo:Sa(s),hinge:new I,jelly:!0}}function mf(s=!1){let t=[],e=Bt(s?15259856:10103338),i=Bt(s?13146768:5902352),n=r=>({w:.085*Gl(r,.75,.55,.9,.55),h:.085*Gl(r,.75,.55,.9,.55),cy:0});t.push(Rh({segs:24,rings:14,u0:0,u1:.42,prof:r=>n(r/.42*.95),colorFn:(r,a,o)=>Math.sin(r*80+o*7)*Math.sin(a*9)>.5?i:e})),t.push(gn(.07,0,0,.06,e,1,.9,1.1));for(let r=-1;r<=1;r+=2)t.push(gn(.03,r*.06,.01,.06,Bt(s?10149887:16764992),1,1,1,0,s?2.2:.8,8));for(let r=-1;r<=1;r+=2){let a=Oi([[.48,0],[.42,.11],[.3,.05],[.28,0]],3);t.push(zn(a,(o,l)=>[r*(l+.02),0,o],()=>e,0))}for(let r=0;r<8;r++){let a=r/8*Math.PI*2,o=Math.cos(a)*.045,l=Math.sin(a)*.045;t.push(er([[o,l,0],[o*1.6,l*1.6,-.14],[o*1.3,l*1.3,-.3],[o*.8,l*.8,-.42]],.022,.004,e,4,5))}for(let r=-1;r<=1;r+=2)t.push(er([[r*.02,0,0],[r*.05,.02,-.25],[r*.04,-.02,-.55],[r*.06,0,-.75],[r*.08,.01,-.82]],.012,.03,e,4,5));return{geo:Sa(t),hinge:new I,squid:!0}}var Ah=new Map;function Ph(s){if(Ah.has(s))return Ah.get(s);let t;if(s==="turtle")t=s_();else if(s==="crab")t=r_();else if(s==="jelly")t=a_();else if(s==="squid")t=mf(!1);else if(s==="palesquid")t=mf(!0);else if(s.startsWith("shark")){let e=s.split(":")[1]||null,i=i_(e==="none"?null:e);t=pf(i),t.glow=i.glow}else{let e=n_[s]();t=pf(e),t.glow=e.glow,t.rim=e.rim}return Ah.set(s,t),t}var ir={minnow:{amp:.09,freq:13},icefish:{amp:.09,freq:12},parrot:{amp:.07,freq:7},barracuda:{amp:.05,freq:8},grouper:{amp:.05,freq:5},redfin:{amp:.08,freq:11},eel:{amp:.09,freq:6},swordfish:{amp:.04,freq:7},hammer:{amp:.06,freq:5.5},orca:{amp:0,freq:3,flukeY:.05},seal:{amp:.03,freq:6},angler:{amp:.04,freq:4},turtle:{amp:0,freq:5,flap:.6},crab:{amp:0,freq:18,flap:.25},jelly:{amp:.04,freq:3,pulse:.12},squid:{amp:.05,freq:5},palesquid:{amp:.05,freq:3.5},shark:{amp:.06,freq:6.5}};function Wl(s,t={}){let e=Ph(s),i=Ch({glow:t.glow??e.glow??16777215,rim:t.rim??e.rim,rough:t.rough});e.hinge&&i.userData.u.uHinge.value.copy(e.hinge);let n=ir[s.split(":")[0]]||ir.shark;i.userData.u.uAmp.value=n.amp,i.userData.u.uFreq.value=n.freq,i.userData.u.uFlap.value=n.flap??.35,i.userData.u.uPulse.value=n.pulse??0,s==="jelly"&&(i.transparent=!0,i.opacity=.75,i.depthWrite=!1);let r=new $t(e.geo,i);return r.frustumCulled=!0,r}var xn=()=>new I,nr=new I(0,1,0),o_=new I(0,0,1),Ih=xn(),gf=xn(),xf=new Zt,Vn=xn(),_f=xn(),sr=xn();function rr(s,t,e=0){let i=Math.abs(t.y)>.97?o_:nr;Ih.crossVectors(i,t).normalize(),gf.crossVectors(t,Ih).normalize(),xf.makeBasis(Ih,gf,t),s.quaternion.setFromRotationMatrix(xf),e&&s.rotateZ(e)}function us(s,t,e){let i=s.angleTo(t);return i<1e-4?0:(i>3&&(t=sr.copy(t).addScaledVector(nr,.4).normalize()),s.lerp(t,Math.min(1,e/i)).normalize(),i)}function Fh(s,t,e,i){let n=t.x-s.x,r=t.y-s.y,a=t.z-s.z,o=xe(((e.x-s.x)*n+(e.y-s.y)*r+(e.z-s.z)*a)/(n*n+r*r+a*a||1),0,1);return i.set(s.x+n*o,s.y+r*o,s.z+a*o)}var l_=1,Lh=class{constructor(t,e,i,n,r={}){this.game=t,this.id=l_++,this.spId=e,this.sp=Nl[e],this.boss=r.boss||null,this.lvl=i;let a=Ei[r.zone||"lagoon"],o=this.boss?1:(1+.02*Math.max(0,i-a.lv[0]))*(.88+Math.random()*.24);this.len=this.boss?this.boss.len:this.sp.len*o;let l=Math.pow(1.19,i-1);this.maxHp=this.sp.hp*l*(this.boss?this.boss.hpMul:1)*(this.len/this.sp.len)**.5,this.hp=this.maxHp,this.dmg=this.sp.dmg*l*(this.boss?this.boss.dmgMul:1),this.baseSpeed=this.sp.speed*(.9+Math.random()*.2)*(this.boss?1.25:1)*Math.pow(this.len/this.sp.len,.25),this.speed=this.baseSpeed*.4,this.pos=n.clone(),this.dir=new I(Math.random()-.5,0,Math.random()-.5).normalize(),this.kb=xn(),this.want=this.dir.clone(),this.state="wander",this.st=0,this.wanderT=0,this.alive=!0,this.stun=0,this.slow=0,this.freeze=0,this.flash=0,this.jaw=0,this.bend=0,this.roll=0,this.aggro=!1,this.hitOnce=!1,this.group=r.group||null,this.home=n.clone(),this.lastHurt=0,this.zone=r.zone||"lagoon",this.stingCd=0,this.patternI=0,this.lungesLeft=0,this.phase2=!1,this.marked=0;let c=this.boss&&this.boss.id==="palecoil"?"palesquid":this.sp.model;this.mesh=Wl(c,this.boss?{rim:8400928}:{}),this.mesh.scale.setScalar(this.len),this.u=this.mesh.material.userData.u,this.anim=ir[c]||ir.shark,this.isJelly=c==="jelly",this.isFloor=this.sp.kind==="floor",this.isJelly&&this.dir.set(0,1,0),this.boss&&this.u.uGlowCol.value.setHex(this.boss.id==="palecoil"?10149887:16724e3),t.scene.add(this.mesh),rr(this.mesh,this.dir),this.mesh.position.copy(this.pos)}get mouth(){return Vn.copy(this.pos).addScaledVector(this.dir,this.len*.45)}seg(t,e){t.copy(this.pos).addScaledVector(this.dir,this.len*.42),e.copy(this.pos).addScaledVector(this.dir,-this.len*.4)}isHostile(){return["predator","territorial","swarm","ambush"].includes(this.sp.kind)||!!this.boss}threatTo(t){return!this.boss&&t>this.len*2.4}remove(){this.alive=!1,this.game.scene.remove(this.mesh),this.mesh.material.dispose()}hurt(t,e,i={}){if(!this.alive)return 0;if(this.hp-=t,this.flash=1,this.lastHurt=this.game.time,this.aggro=!0,this.group)for(let n of this.game.ents.creatures)n.group===this.group&&(n.aggro=!0);return i.kb&&this.kb.addScaledVector(i.kb,this.boss?.15:1),this.sp.inker&&!this.boss&&Math.random()<.5&&this.state!=="flee"&&(this.game.fx.ink(this.pos,this.len*.6),this.state="flee",this.st=2.5),this.boss&&!this.phase2&&this.hp<this.maxHp*.5&&(this.phase2=!0,this.game.audio.play("roar",{pitch:.8}),this.game.hud.banner(this.boss.name+" IS ENRAGED","Its attacks grow faster","enrage"),this.game.shake(.6)),this.hp<=0&&this.die(e),t}die(t){this.alive&&(this.alive=!1,this.game.onCreatureKilled(this,t),this.game.scene.remove(this.mesh),this.mesh.material.dispose())}update(t,e){let i=this.game,n=this.sp;if(this.st-=t,this.flash=Math.max(0,this.flash-t*5),this.stingCd-=t,this.marked-=t,this.freeze>0){this.freeze-=t,this.u.uFreeze.value=Math.min(1,this.freeze*2),this.u.uAmp.value=0,this.speed=0,this.applyMove(t),this.syncMesh(t,0);return}if(this.u.uFreeze.value=0,this.stun>0){this.stun-=t,this.speed=Xe(this.speed,0,3,t),this.state=this.boss?"hunt":this.state==="lunge"||this.state==="windup"?"recover":this.state,this.applyMove(t),this.syncMesh(t,0);return}let r=this.slow>0?.55:1;this.slow-=t;let a=_f.copy(e.pos).sub(this.pos),o=a.length(),l=e.alive&&!i.inDen,c=this.baseSpeed*.45,h=(this.boss?1.6:2.6)*r,u=l&&this.threatTo(e.len)&&o<10+e.len*4;if(n.kind==="drifter")this.st<=0&&(this.want.set((Math.random()-.5)*.6,1,(Math.random()-.5)*.6).normalize(),this.st=3+Math.random()*3),this.pos.y>-4&&(this.want.y=-1),c=this.baseSpeed,l&&o<this.len*.6+e.len*.4&&this.stingCd<=0&&e.len<this.len*6&&(e.takeDamage(this.dmg,this,!0),this.stingCd=1.2,i.fx.sparks(e.pos,16744672,6,3,.15));else if(u||this.state==="flee"&&this.st>0||(n.kind==="prey"||n.kind==="passive")&&l&&o<7+e.len*3&&e.len>this.len*.5||n.kind==="floor"&&l&&o<4+e.len*2&&e.len>this.len*2.5)this.state!=="flee"&&(this.state="flee",this.st=2+Math.random()*2),this.want.copy(a).multiplyScalar(-1).normalize(),this.want.x+=Math.sin(i.time*2+this.id)*.4,this.want.z+=Math.cos(i.time*1.7+this.id)*.4,n.band==="high"&&this.pos.y<-8&&(this.want.y+=.3),this.want.normalize(),c=this.baseSpeed*(n.kind==="passive"?1.1:1.45),h*=1.4;else if(this.isHostile()&&l&&(this.aggro||this.boss||o<(n.aggro||15)+(n.kind==="territorial"?0:e.len))&&!(this.boss===null&&o>90))this.aggro=!0,this.combat(t,e,a,o),c=this.cWantSpeed,h=this.cTurn*r;else{if(this.state!=="wander"&&(this.state="wander"),this.aggro&&o>70&&(this.aggro=!1),this.wanderT-=t,this.wanderT<=0){this.wanderT=2+Math.random()*4;let w=Math.random()*Math.PI*2;this.want.set(Math.cos(w),(Math.random()-.5)*.35,Math.sin(w)),(n.kind==="ambush"||this.boss)&&(this.want.copy(this.home).sub(this.pos).setY(0),this.want.lengthSq()<4&&this.want.set(Math.cos(w),0,Math.sin(w)),this.want.normalize())}c=this.baseSpeed*(n.kind==="ambush"?.18:.42),this.boss&&(this.hp=Math.min(this.maxHp,this.hp+this.maxHp*.05*t),this.pos.distanceTo(this.home)>30&&(this.want.copy(this.home).sub(this.pos).normalize(),c=this.baseSpeed*.8))}if(this.isHostile()&&!this.boss){let w=Math.hypot(this.pos.x-mn.x,this.pos.z-mn.z);w<42&&(this.want.x+=this.pos.x/(w||1)*1.5,this.want.z+=this.pos.z/(w||1)*1.5,this.want.normalize(),(this.state==="lunge"||this.state==="windup")&&(this.state="recover"))}let d=Gt(this.pos.x,this.pos.z);if(!this.isJelly&&this.state==="wander"){let w=n.band==="floor"?d+1:n.band==="low"?d+3+this.len:n.band==="high"?Math.max(d+3,-4):Ke(d+4,-3,.45);this.want.y+=xe((w-this.pos.y)*.06,-.5,.5),this.want.normalize()}let f=this.len*2+this.speed*.6,m=this.pos.x+this.dir.x*f,_=this.pos.z+this.dir.z*f,p=this.pos.y+this.dir.y*f,g=Gt(m,_);p<g+this.len*.6+.5&&!this.isFloor&&(this.want.y=Math.max(this.want.y,.7),this.want.normalize()),p>-this.len*.5-.5&&!this.isJelly&&(this.want.y=Math.min(this.want.y,-.3),this.want.normalize());let y=Math.hypot(this.pos.x,this.pos.z);y>$i-40&&(this.want.x-=this.pos.x/y,this.want.z-=this.pos.z/y,this.want.normalize()),this.speed=Xe(this.speed,c*r,2.5,t);let M=sr.copy(this.dir);this.isFloor&&(this.want.y=0,this.want.lengthSq()<.01&&this.want.set(1,0,0),this.want.normalize()),us(this.dir,this.want,h*t),this.isFloor&&(this.dir.y=0,this.dir.normalize());let v=(M.x*this.dir.z-M.z*this.dir.x)/Math.max(t,.001);this.bend=Xe(this.bend,xe(-v*.12,-.3,.3),6,t),this.roll=Xe(this.roll,xe(v*.35,-.7,.7),4,t),this.applyMove(t),this.syncMesh(t,this.speed/this.baseSpeed)}combat(t,e,i,n){let r=this.sp,a=this.game,o=this.boss&&this.phase2?.75:1,l=this.len*.55+e.len*.5+1.2;this.cTurn=this.boss?2:3.2;let c=sr.copy(i).normalize();switch(this.state){case"windup":{this.want.copy(c),this.cWantSpeed=this.baseSpeed*.15,this.cTurn=5,this.jaw=Math.min(1,this.jaw+t*3),this.u.uHit.value=.35+.35*Math.sin(a.time*30),this.st<=0&&(this.state=this.pattern==="charge"?"charge":"lunge",this.st=this.pattern==="charge"?1.4:r.charger?.9:.4,this.hitOnce=!1,this.want.copy(e.pos).addScaledVector(e.vel,.25).sub(this.pos).normalize(),this.dir.copy(this.want),a.audio.play("dash",{vol:.5}));break}case"lunge":case"charge":{let h=this.state==="charge"?3.4:r.charger?3.3:2.7;if(this.cWantSpeed=this.baseSpeed*h,this.speed=Math.max(this.speed,this.baseSpeed*h*.9),this.cTurn=this.state==="charge"?.6:1.4,this.want.copy(c),this.jaw=this.st>.12?1:0,!this.hitOnce){let u=Vn.copy(this.pos).addScaledVector(this.dir,this.len*.45),d=xn(),f=xn();if(e.seg(d,f),Fh(d,f,u,xn()).distanceTo(u)<this.len*.18+e.len*.14+.45){this.hitOnce=!0;let _=this.state==="charge"?1.6:1;e.takeDamage(this.dmg*_,this),e.parryWindow>0,this.st=Math.min(this.st,.1)}}if(this.st<=0){if(this.jaw=0,this.lungesLeft>0){this.lungesLeft--,this.state="windup",this.st=.32*o;break}this.state="recover",this.st=(this.boss?1.2:1.1+Math.random()*.7)*o}break}case"recover":{this.cWantSpeed=this.baseSpeed*.9,this.want.copy(c).cross(nr).normalize().addScaledVector(c,n<l*2?-.6:.3).normalize(),this.jaw=Math.max(0,this.jaw-t*4),this.st<=0&&(this.state="hunt");break}case"ring":{if(this.cWantSpeed=0,this.cTurn=1,this.want.copy(c),this.u.uHit.value=.5+.5*Math.sin(a.time*20),this.st<=0){let h=this.ringR;a.fx.shock(this.pos,h,16730666,.45),a.shake(.5),a.audio.play("whip",{vol:1.2}),a.fx.bubbles(this.pos,40,h*.6,2),e.pos.distanceTo(this.pos)<h+e.len*.3&&e.takeDamage(this.dmg*1.3,this),this.state="recover",this.st=1}break}case"ink":{this.cWantSpeed=this.baseSpeed*2.2,this.cTurn=3,this.want.copy(c).multiplyScalar(-1).addScaledVector(nr,.2).normalize(),this.st<=0&&(this.state="hunt");break}default:{this.state="hunt",this.jaw=Math.max(0,this.jaw-t*3),this.want.copy(c);let h=this.boss?.7:.35;n<l*3&&this.want.addScaledVector(Vn.copy(c).cross(nr).normalize(),h*Math.sin(this.id+a.time*.5)).normalize(),this.cWantSpeed=this.baseSpeed*(n>l*3?1.25:.8),this.st<=-.6*o&&n<(this.sp.charger?l*4.5:l*2.2)+(this.boss?4:0)&&this.startAttack(e);break}}}startAttack(t){let e=this.game,i="lunge";if(this.boss){let r=this.boss.pattern;i=r[this.patternI%r.length],this.patternI++}else this.sp.charger&&(i="charge");this.pattern=i;let n=this.boss&&this.phase2?.75:1;if(i==="ring"){this.state="ring",this.st=1.4*n,this.ringR=this.len*.9+7,e.fx.shock(this.pos,this.ringR,16722448,this.st,{grow:!1,follow:this.pos,alpha:.7}),e.hud.warnAttack("Shockwave!"),e.audio.play("roar",{pitch:1.2,vol:.6});return}if(i==="summon"){let r=this.phase2?4:3;for(let a=0;a<r;a++){let o=this.pos.clone().add(new I((Math.random()-.5)*16,(Math.random()-.2)*6,(Math.random()-.5)*16));o.y=Math.min(-2,Math.max(Gt(o.x,o.z)+2,o.y));let l=e.ents.spawnCreature(this.boss.adds||"barracuda",Math.max(1,this.lvl-4),o,{zone:this.zone,group:"boss"+this.id});l&&(l.aggro=!0,l.state="hunt")}e.audio.play("roar",{pitch:1.4,vol:.5}),e.hud.warnAttack("Reinforcements!"),this.state="recover",this.st=1.5;return}if(i==="ink"){e.fx.ink(this.pos,this.len*.25),this.state="ink",this.st=1.6,t.pos.distanceTo(this.pos)<this.len*1.2+6&&e.hud.inked(3);return}this.state="windup",this.st=(i==="charge"?.95:this.sp.charger?.7:this.sp.kind==="swarm"?.35:.5)*n,this.boss&&i==="lunge3"?this.lungesLeft=2:this.lungesLeft=0,t.pos.distanceTo(this.pos)<40&&e.hud.threat(this)}applyMove(t){let e=Vn.copy(this.dir).multiplyScalar(this.speed).add(this.kb);this.kb.multiplyScalar(Math.exp(-4*t)),this.pos.addScaledVector(e,t);let n=Gt(this.pos.x,this.pos.z)+(this.isFloor?this.len*.18:this.len*.25+.2);this.pos.y<n&&(this.pos.y=this.isFloor?n:Ke(this.pos.y,n,.5)+.02),this.isFloor&&(this.pos.y=n);let r=-this.len*.25-.3;this.pos.y>r&&(this.pos.y=r),this.game.world.colliders.resolve(this.pos,this.len*.3)&&(this.want.y+=.3)}syncMesh(t,e){this.mesh.position.copy(this.pos),this.isJelly?rr(this.mesh,this.dir.y>.3?this.dir:nr,0):rr(this.mesh,this.dir,this.roll);let i=this.u;i.uTime.value=this.game.time,i.uAmp.value=this.anim.amp*(.5+Math.min(1.6,e)*.7),i.uFreq.value=this.anim.freq*(.6+Math.min(2.5,e)*.5),i.uBend.value=this.bend,i.uJaw.value=this.jaw*.55,this.state!=="windup"&&this.state!=="ring"&&(i.uHit.value=this.flash)}},Dh=class{constructor(t,e,i,n,r,a){this.game=t,this.spId=e,this.sp=Nl[e],this.lvl=i,this.zone=a;let o=Ph(this.sp.model);this.mat=Ch({rim:4886704});let l=ir[this.sp.model];this.mat.userData.u.uAmp.value=l.amp,this.mat.userData.u.uFreq.value=l.freq;let c=o.geo.clone(),h=new Float32Array(r);for(let u=0;u<r;u++)h[u]=Math.random()*6.28;c.setAttribute("aIPhase",new on(h,1)),this.mesh=new Di(c,this.mat,r),this.mesh.frustumCulled=!1,t.scene.add(this.mesh),this.fish=[],this.center=n.clone(),this.goal=n.clone(),this.len=this.sp.len*(.9+Math.random()*.2);for(let u=0;u<r;u++)this.fish.push({p:n.clone().add(new I((Math.random()-.5)*4,(Math.random()-.5)*2,(Math.random()-.5)*4)),v:new I(Math.random()-.5,0,Math.random()-.5).multiplyScalar(2),alive:!0});this.alive=r,this.goalT=0,this.dummy=new Me}get pos(){return this.center}update(t,e){let i=this.game;if(this.goalT-=t,this.goalT<=0){this.goalT=3+Math.random()*4;let u=Math.random()*Math.PI*2;this.goal.set(this.center.x+Math.cos(u)*18,0,this.center.z+Math.sin(u)*18);let d=Gt(this.goal.x,this.goal.z);this.goal.y=Ke(d+3,-2,.3+Math.random()*.5),Math.hypot(this.goal.x,this.goal.z)>$i-40&&this.goal.multiplyScalar(.9)}let n=Vn.set(0,0,0),r=0;for(let u of this.fish)u.alive&&(n.add(u.p),r++);r&&this.center.copy(n.multiplyScalar(1/r));let a=e.pos.distanceTo(this.center),o=5+e.len*3,l=this.sp.speed,c=0,h=this.dummy;for(let u of this.fish){if(!u.alive){h.scale.setScalar(0),h.updateMatrix(),this.mesh.setMatrixAt(c++,h.matrix);continue}let d=_f.copy(this.goal).sub(u.p).multiplyScalar(.35);d.addScaledVector(sr.copy(this.center).sub(u.p),.6);for(let p=0;p<3;p++){let g=this.fish[(c+1+p*3)%this.fish.length];if(g===u||!g.alive)continue;let y=u.p.x-g.p.x,M=u.p.y-g.p.y,v=u.p.z-g.p.z,w=y*y+M*M+v*v;w<.5&&w>1e-5&&(d.x+=y/w*.4,d.y+=M/w*.4,d.z+=v/w*.4)}if(e.alive&&a<o+8){let p=u.p.x-e.pos.x,g=u.p.y-e.pos.y,y=u.p.z-e.pos.z,M=Math.sqrt(p*p+g*g+y*y);if(M<o){let v=(o-M)/o*30/(M+.3);d.x+=p*v,d.y+=g*v*.5,d.z+=y*v}}u.v.addScaledVector(d,t);let f=u.v.length(),m=l*(a<o?1.8:.8);f>m&&u.v.multiplyScalar(m/f),f<1&&u.v.multiplyScalar(1.2),u.p.addScaledVector(u.v,t);let _=Gt(u.p.x,u.p.z)+.6;u.p.y<_&&(u.p.y=_,u.v.y=Math.abs(u.v.y)),u.p.y>-.6&&(u.p.y=-.6,u.v.y=-Math.abs(u.v.y)),h.position.copy(u.p),sr.copy(u.v).normalize(),rr(h,sr,0),h.scale.setScalar(this.len),h.updateMatrix(),this.mesh.setMatrixAt(c++,h.matrix)}this.mesh.instanceMatrix.needsUpdate=!0,this.mat.userData.u.uTime.value=i.time}eatNear(t,e,i){let n=0;for(let r of this.fish)!r.alive||n>=i||r.p.distanceToSquared(t)<e*e&&(r.alive=!1,this.alive--,n++,this.game.fx.blood(r.p,.25,3));return n}remove(){this.game.scene.remove(this.mesh),this.mesh.geometry.dispose(),this.mat.dispose()}},vf={protein:16751178,fat:16767050,mineral:5235711,mutagen:13073919},Nh=class{constructor(t){this.game=t,this.max=400;let e=new Qn(.18,1),i=new Mi({color:16777215,fog:!1});this.mesh=new Di(e,i,this.max),this.mesh.instanceColor=new on(new Float32Array(this.max*3),3),this.mesh.frustumCulled=!1,this.mesh.count=0,t.scene.add(this.mesh),this.list=[],this.d=new Me,this.pickChain=0,this.pickT=0}spawn(t,e,i,n,r=1){this.list.length>=this.max&&this.list.shift();let a=new I().randomDirection().multiplyScalar(2+Math.random()*3*Math.sqrt(r));this.list.push({p:t.clone(),v:a,res:e,amt:i,food:n,t:0,s:Math.min(3.5,.75+Math.sqrt(r)*.55)*(e==="mutagen"?1.4:1),ph:Math.random()*6})}clear(){this.list.length=0,this.mesh.count=0}update(t,e){let i=this.game;this.pickT-=t,this.pickT<=0&&(this.pickChain=0);let n=new nt,r=e.stats.magnet,a=0;for(let o=this.list.length-1;o>=0;o--){let l=this.list[o];l.t+=t;let c=e.pos.x-l.p.x,h=e.pos.y-l.p.y,u=e.pos.z-l.p.z,d=Math.sqrt(c*c+h*h+u*u);if(l.t>.35&&e.alive&&d<r){let m=(1-d/r)*60+18;l.v.x+=c/d*m*t,l.v.y+=h/d*m*t,l.v.z+=u/d*m*t}l.v.multiplyScalar(Math.exp(-2.2*t)),l.v.y-=.3*t,l.p.addScaledVector(l.v,t);let f=Gt(l.p.x,l.p.z)+.3;if(l.p.y<f&&(l.p.y=f),l.p.y>-.2&&(l.p.y=-.2),l.t>.25&&e.alive&&d<e.len*.4+.7){i.collectOrb(l,this.pickChain++),this.pickT=.6,i.fx.pickupGlow(l.p,vf[l.res],.25*l.s),this.list.splice(o,1);continue}if(l.t>45){this.list.splice(o,1);continue}}for(let o of this.list){if(a>=this.max)break;this.d.position.copy(o.p);let l=1+.18*Math.sin(i.time*6+o.ph);this.d.scale.setScalar(o.s*l*(o.t>40?(45-o.t)/5:1)),this.d.rotation.set(o.ph+i.time,o.ph*2+i.time*.7,0),this.d.updateMatrix(),this.mesh.setMatrixAt(a,this.d.matrix),n.setHex(vf[o.res]).multiplyScalar(1.6),this.mesh.setColorAt(a,n),a++}this.mesh.count=a,this.mesh.instanceMatrix.needsUpdate=!0,this.mesh.instanceColor&&(this.mesh.instanceColor.needsUpdate=!0)}};function c_(){let s=new oi,t=new ue({color:6965802,roughness:.85}),e=new ue({color:9075280,roughness:.4,metalness:.7}),i=new Mi({color:16765802}),n=new $t(new bi(1.6,.9,1),t);n.position.y=.45,s.add(n);for(let l of[-.6,.6]){let c=new $t(new bi(.12,.95,1.05),e);c.position.set(l,.47,0),s.add(c)}let r=new oi;r.position.set(0,.9,-.5),s.add(r);let a=new $t(new ti(.5,.5,1.6,10,1,!1,0,Math.PI),t);a.rotation.z=Math.PI/2,a.position.set(0,0,.5),r.add(a);let o=new $t(new bi(1.5,.06,.95),i);return o.position.y=.9,s.add(o),s.userData.lid=r,s.userData.seam=o,s}function h_(){let s=new oi,t=new ue({color:5909130,emissive:11555071,emissiveIntensity:1.4,roughness:.2,metalness:.2});for(let e=0;e<7;e++){let i=1.2+Math.random()*2.2,n=new $t(new Xr(.4,0),t);n.scale.set(.6+Math.random()*.4,i,.6+Math.random()*.4),n.position.set((Math.random()-.5)*1.6,i*.35,(Math.random()-.5)*1.6),n.rotation.set((Math.random()-.5)*.8,Math.random()*3,(Math.random()-.5)*.8),s.add(n)}return s.userData.mat=t,s}var Xl=class{constructor(t){this.game=t,this.creatures=[],this.schools=[],this.orbs=new Nh(t),this.spawnT=0,this.caches=[],this.crystals=[],this.bosses={};for(let e of t.world.caches){let i=c_();i.position.set(e.x,e.y-.1,e.z),i.rotation.y=Math.random()*6,i.scale.setScalar(1.3),t.scene.add(i),this.caches.push({...e,mesh:i,opened:!1,pos:new I(e.x,e.y+.7,e.z),seen:!1,lvl:Bl(e.x,e.z,()=>.5)})}for(let e of t.world.crystals){let i=h_();i.position.set(e.x,e.y-.2,e.z),i.scale.setScalar(1.6),t.scene.add(i),this.crystals.push({...e,mesh:i,hp:3,broken:!1,pos:new I(e.x,e.y+1.2,e.z),seen:!1,lvl:Bl(e.x,e.z,()=>.5)})}}resetDive(){for(let t of this.creatures)t.remove();for(let t of this.schools)t.remove();this.creatures=[],this.schools=[],this.bosses={},this.orbs.clear();for(let t of this.caches)t.opened=!1,t.mesh.userData.lid.rotation.x=0,t.mesh.userData.seam.visible=!0;for(let t of this.crystals)t.broken=!1,t.hp=3,t.mesh.visible=!0}spawnCreature(t,e,i,n={}){let r=n.zone||fi(i.x,i.z),a=new Lh(this.game,t,e,i,{...n,zone:r});return this.creatures.push(a),a}spawnBoss(t){let[e,i]=t.lair,n=Math.min(-t.len*.6-2,Gt(e,i)+t.len*.6+4),r=this.spawnCreature(t.species,t.lvl,new I(e,n,i),{boss:t,zone:t.zone});return r.home.set(e,n,i),this.bosses[t.id]=r,r}spawnTick(t){let e=this.game,i=e.quality==="low"?.6:e.quality==="med"?.8:1,n=Math.round(30*i),r=Math.round(7*i),a=Math.hypot(t.pos.x,t.pos.z);for(let l of Be){let c=Math.hypot(t.pos.x-l.lair[0],t.pos.z-l.lair[1]),h=this.bosses[l.id];!h&&c<130&&!e.run.bossesKilled.includes(l.id)&&(this.spawnBoss(l),e.hud.bossNear(l)),h&&h.alive&&c>280&&(h.remove(),this.creatures.splice(this.creatures.indexOf(h),1),delete this.bosses[l.id])}for(let l=this.creatures.length-1;l>=0;l--){let c=this.creatures[l];c.boss||c.pos.distanceTo(t.pos)>175+t.len*4&&(c.remove(),this.creatures.splice(l,1))}for(let l=this.schools.length-1;l>=0;l--){let c=this.schools[l];(c.alive<=0||c.center.distanceTo(t.pos)>180)&&(c.remove(),this.schools.splice(l,1))}let o=this.creatures.filter(l=>!l.boss).length;for(let l=0;l<3&&!(o>=n&&this.schools.length>=r);l++){let c=Math.random()*Math.PI*2,h=55+Math.random()*70+t.len*2,u=t.pos.x+Math.cos(c)*h,d=t.pos.z+Math.sin(c)*h;if(Math.hypot(u,d)>$i-30)continue;let f=Gt(u,d);if(f>-5)continue;let m=fi(u,d),_=Ei[m],p=_.spawns.reduce((P,U)=>P+U[1],0),g=Math.random()*p,y=_.spawns[0];for(let P of _.spawns)if(g-=P[1],g<=0){y=P;break}let[M,,[v,w]]=y,S=Nl[M],x=Bl(u,d),b=S.band,R=b==="floor"?f+1:b==="high"?Math.max(f+3,-3-Math.random()*6):b==="low"?f+2+Math.random()*4:Ke(f+3,-3,Math.random()),E=new I(u,Math.min(-1.5,R),d);if(S.kind==="school"){if(this.schools.length>=r)continue;let P=v+(Math.random()*(w-v+1)|0);this.schools.push(new Dh(e,M,x,E,P,m))}else{if(o>=n||Math.hypot(u,d)<50&&S.kind!=="prey"&&S.kind!=="floor"&&S.kind!=="passive")continue;let P=v+(Math.random()*(w-v+1)|0),U=P>1?"g"+Math.random():null;for(let z=0;z<P;z++){let L=E.clone().add(new I((Math.random()-.5)*5,(Math.random()-.5)*2,(Math.random()-.5)*5));this.spawnCreature(M,Math.max(1,x+(Math.random()*3|0)-1),L,{zone:m,group:U})}}}}update(t,e){this.spawnT-=t,this.spawnT<=0&&(this.spawnT=.5,this.spawnTick(e));for(let n=this.creatures.length-1;n>=0;n--){let r=this.creatures[n];if(!r.alive){this.creatures.splice(n,1);continue}if(e.latched===r){r.syncMesh(t,2);continue}r.update(t,e)}for(let n of this.schools)n.update(t,e);this.orbs.update(t,e);let i=this.game.time;for(let n of this.caches){if(n.opened){n.mesh.userData.lid.rotation.x=Xe(n.mesh.userData.lid.rotation.x,-1.9,4,t);continue}n.mesh.userData.seam.material.color.setHSL(.12,1,.55+.2*Math.sin(i*3))}for(let n of this.crystals)n.broken||(n.mesh.userData.mat.emissiveIntensity=1.1+.6*Math.sin(i*2.5+n.x))}nearestTarget(t,e,i,n,r){let a=null,o=1e9;for(let l of this.creatures){if(!l.alive||r&&!r(l))continue;Vn.copy(l.pos).sub(t);let c=Vn.length()-l.len*.4;if(c>i)continue;let h=e.angleTo(Vn);if(h>n)continue;let u=c+h*i*.6;u<o&&(o=u,a=l)}return a}};var Oh=new I(0,1,0),u_=new I,ql=new I,ar=new I,qe=new I,Yl=class{constructor(t){this.game=t,this.pos=new I(0,-12,8),this.vel=new I,this.dir=new I(0,0,1),this.speed=0,this.alive=!0,this.mesh=null,this.aspect=void 0,this.bend=0,this.roll=0,this.jaw=0,this.cd={bite:0,whip:0,dodge:0,sonar:0,ability:0},this.iframes=0,this.biteT=-1,this.biteTarget=null,this.whipT=-1,this.latched=null,this.latchT=0,this.thrashT=0,this.airborne=!1,this.airT=0,this.maxAirY=0,this.combo=0,this.comboT=0,this.buff={shell:0,frenzy:0},this.lastHurt=-10,this.parryWindow=0,this.stamina=100,this.exhausted=!1,this.hurtDir=new I,this.heartT=0}setStats(t,e=!0){let i=this.stats&&e?this.hp/this.stats.maxHp:1;this.stats=t,this.len=t.len,this.hp=t.maxHp*Math.min(1,i),(this.aspect!==t.aspect||!this.mesh)&&this.rebuildMesh(t.aspect),this.mesh.scale.setScalar(this.len)}rebuildMesh(t){this.mesh&&(this.game.scene.remove(this.mesh),this.mesh.material.dispose()),this.aspect=t;let e="shark:"+(t||"none"),i=t?je[t]:null;this.mesh=Wl(e,{glow:i?i.glow:0,rim:3835576,rough:.42}),this.u=this.mesh.material.userData.u,this.game.scene.add(this.mesh)}resetForDive(){let t=this.stats;this.hp=t.maxHp,this.hunger=t.hungerMax,this.stamina=t.stamina,this.alive=!0;let e=Gt(0,6)+4;this.pos.set(0,e,6),this.vel.set(0,0,0),this.dir.set(0,0,1),this.speed=0,this.cd={bite:0,whip:0,dodge:0,sonar:0,ability:0},this.latched=null,this.biteT=-1,this.whipT=-1,this.airborne=!1,this.combo=0,this.buff={shell:0,frenzy:0},this.iframes=0,this.exhausted=!1,this.mesh.visible=!0}get mouth(){return u_.copy(this.pos).addScaledVector(this.dir,this.len*.47)}seg(t,e){t.copy(this.pos).addScaledVector(this.dir,this.len*.45),e.copy(this.pos).addScaledVector(this.dir,-this.len*.42)}update(t,e,i){let n=this.game,r=this.stats;if(!this.alive){this.deathUpdate(t);return}for(let S in this.cd)this.cd[S]=Math.max(0,this.cd[S]-t);this.iframes-=t,this.parryWindow-=t,this.comboT-=t,this.comboT<=0&&this.combo>0&&(this.combo=0),this.buff.shell-=t,this.buff.frenzy-=t;let a=(e.any("KeyW","ArrowUp")?1:0)-(e.any("KeyS","ArrowDown")?1:0),o=(e.any("KeyD")?1:0)-(e.any("KeyA")?1:0),l=(e.any("Space")?1:0)-(e.any("KeyC","ControlLeft","ControlRight")?1:0),c=i.forward,h=i.right,u=ql.set(0,0,0).addScaledVector(c,a).addScaledVector(h,o).addScaledVector(Oh,l*.9),d=u.lengthSq()>.01,f=e.any("ShiftLeft","ShiftRight")&&d,m=!1;f&&!this.exhausted&&this.stamina>0?(m=!0,this.stamina-=26*r.boostCost*t,this.stamina<=0&&(this.exhausted=!0,n.audio.play("stamina"))):this.stamina=Math.min(r.stamina,this.stamina+18*t*(d?1:1.6)),this.exhausted&&this.stamina>r.stamina*.35&&(this.exhausted=!1),this.boosting=m;let _=d?r.speed*(m?1.85:1):r.speed*.12;this.buff.frenzy>0&&(_*=1.15),this.latched&&(_*=.25),d?u.normalize():u.copy(this.dir).setY(this.dir.y*.9).normalize();let p=ar.copy(this.dir);if(!this.airborne){let S=(m?2.6:3.6)*(this.latched?.5:1)/Math.pow(Math.max(1,this.len),.12);(d||this.biteT<0)&&us(this.dir,u,S*t),this.speed=Xe(this.speed,_,d?2.4:1.2,t)}let g=(p.x*this.dir.z-p.z*this.dir.x)/Math.max(t,.001);if(this.bend=Xe(this.bend,xe(-g*.11,-.32,.32),7,t),this.roll=Xe(this.roll,xe(g*.42,-.85,.85),5,t),this.airborne)this.vel.y-=24*t,this.vel.multiplyScalar(Math.exp(-.15*t)),qe.copy(this.vel).normalize(),us(this.dir,qe,4*t),d&&(this.vel.x+=u.x*4*t,this.vel.z+=u.z*4*t),this.airT+=t,this.maxAirY=Math.max(this.maxAirY,this.pos.y),this.pos.addScaledVector(this.vel,t),this.pos.y<0&&this.landInWater();else{let S=qe.copy(this.dir).multiplyScalar(this.speed);this.vel.lerp(S,1-Math.exp(-5*t)),this.pos.addScaledVector(this.vel,t);let x=-this.len*.12;this.pos.y>x&&(this.vel.y>4.5&&this.speed>r.speed*.9?(this.airborne=!0,this.airT=0,this.maxAirY=0,this.vel.y*=1.25,n.fx.splash(this.pos,this.len*.8),n.audio.play("splash",{vol:.6})):(this.pos.y=x,this.vel.y>0&&(this.vel.y=0),this.dir.y>.1&&(this.dir.y*=.9,this.dir.normalize())))}let M=Gt(this.pos.x,this.pos.z)+this.len*.2+.15;this.pos.y<M&&(this.pos.y=M,this.vel.y<0&&(this.vel.y=0),this.dir.y<-.2&&(this.dir.y=Ke(this.dir.y,0,.3),this.dir.normalize())),n.world.colliders.resolve(this.pos,this.len*.22)&&(this.speed*=.96);let v=Math.hypot(this.pos.x,this.pos.z);v>$i&&(this.pos.x*=$i/v,this.pos.z*=$i/v),(e.mPressed[0]||e.hit("KeyJ"))&&this.cd.bite<=0&&!this.airborne&&this.startBite(),(e.mPressed[2]||e.hit("KeyE")||e.hit("KeyK"))&&this.cd.whip<=0&&!this.airborne&&this.tailWhip(),(e.hit("KeyQ")||e.hit("KeyL"))&&this.cd.dodge<=0&&this.stamina>12&&this.dodge(d?u:this.dir),e.hit("KeyF")&&this.cd.sonar<=0&&this.sonar(),e.hit("KeyR")&&this.useAbility(),this.latched&&this.updateLatch(t,e.mouse[0]||e.key("KeyJ")),this.biteT>=0&&this.updateBite(t),this.whipT>=0&&(this.whipT+=t,this.bend=Math.sin(this.whipT*26)*.5*(1-this.whipT/.4),this.whipT>.4&&(this.whipT=-1));let w=n.currentZone?n.zoneHunger:1;n.inDen||(this.hunger-=r.hungerDrain*w*(m?1.5:1)*t),this.hunger<=0&&(this.hunger=0,this.hp-=r.maxHp*.022*t,this.hp<=0&&this.die("starved")),this.hp=Math.min(r.maxHp,this.hp+r.maxHp*r.regen*t*(n.inDen?8:1)),this.buff.shell>0&&Math.random()<t*20&&n.fx.sparks(ar.copy(this.pos).add(new I().randomDirection().multiplyScalar(this.len*.4)),16742981,1,1,.2*this.len,.4),this.buff.frenzy>0&&Math.random()<t*14&&n.fx.blood(this.pos,this.len*.25,1),this.hp/r.maxHp<.3&&(this.heartT-=t,this.heartT<=0&&(n.audio.play("heart",{vol:1-this.hp/r.maxHp}),this.heartT=.9)),(m||this.speed>r.speed*1.2)&&!this.airborne&&Math.random()<t*30&&n.fx.wake(ar.copy(this.pos).addScaledVector(this.dir,-this.len*.5),this.dir,this.len,1),this.syncMesh(t)}syncMesh(t){let e=this.mesh;e.position.copy(this.pos),rr(e,this.dir,this.roll);let i=this.u,n=this.game,r=this.speed/this.stats.speed;i.uTime.value=n.time,i.uAmp.value=(this.airborne?.12:.035+Math.min(1.8,r)*.045)+(this.latched?.04:0),i.uFreq.value=this.airborne?9:3.5+Math.min(1.9,r)*4.2+(this.latched?6:0),i.uBend.value=this.bend,i.uJaw.value=this.jaw,i.uHit.value=Math.max(0,1-(n.time-this.lastHurt)*5)*.8+(this.buff.frenzy>0?.25+.1*Math.sin(n.time*12):0),e.visible=this.alive||this.deathT<3}landInWater(){let t=this.game;this.airborne=!1;let e=this.maxAirY,i=Math.abs(this.vel.y);if(this.pos.y=-.2,t.fx.splash(this.pos,this.len*(.8+Math.min(2,e*.15))),t.audio.play("splash",{vol:.6+Math.min(1.2,e*.1)}),t.shake(.2+Math.min(.6,e*.04)),this.airT>.55){let n=this.len*1.4+3+Math.min(6,e*.5),r=this.stats.bite*(.6+Math.min(1.4,e*.12)),a=0;for(let o of t.ents.creatures)!o.alive||o.pos.distanceTo(this.pos)>n+o.len*.4||(qe.copy(o.pos).sub(this.pos).normalize().multiplyScalar(10),t.damageCreature(o,r,{kb:qe,stun:1.2,src:"slam"}),a++);t.fx.shock(new I(this.pos.x,-1,this.pos.z),n,12578815,.5),t.hud.toast(a?`BREACH SLAM \xD7${a}`:"BREACH!","breach"),t.run.breaches++}this.vel.y=Math.max(this.vel.y,-i*.3),this.dir.y=Math.max(this.dir.y,-.6),this.dir.normalize()}startBite(){let t=this.game,e=this.stats,i=this.buff.frenzy>0?.6:1;this.cd.bite=e.biteCd*i,this.biteT=0,this.bitHit=!1;let n=this.len*1.2+3.2,r=t.lockTarget&&t.lockTarget.alive&&t.lockTarget.pos.distanceTo(this.pos)<n+t.lockTarget.len*.5?t.lockTarget:null;r||(r=t.ents.nearestTarget(this.pos,this.dir,n,1.05,null)),this.biteTarget=r;let a=this.dir;if(r)qe.copy(r.pos).sub(this.pos).normalize(),us(this.dir,qe,1.2),a=this.dir;else{let l=this.findBiteablePoint(n);l&&(qe.copy(l).sub(this.pos).normalize(),us(this.dir,qe,1))}let o=Math.min(14,5+e.speed*.6)*(this.latched?0:1);this.vel.addScaledVector(a,o),this.speed=Math.max(this.speed,e.speed*.9),t.audio.play("dash",{vol:.25})}findBiteablePoint(t){let e=this.game,i=null,n=t;for(let r of e.ents.schools)for(let a of r.fish)if(a.alive){let o=a.p.distanceTo(this.pos);o<n&&this.dir.angleTo(ar.copy(a.p).sub(this.pos))<1&&(n=o,i=a.p)}for(let r of e.ents.caches)if(!r.opened){let a=r.pos.distanceTo(this.pos);a<n+1.5&&(n=a,i=r.pos)}for(let r of e.ents.crystals)if(!r.broken){let a=r.pos.distanceTo(this.pos);a<n+1.5&&(n=a,i=r.pos)}return i}updateBite(t){let e=this.game;this.biteT+=t;let i=this.biteT;this.jaw=i<.09?i/.09*.62:i<.15?.62*(1-(i-.09)/.06):0,!this.bitHit&&i>=.12&&(this.bitHit=!0,this.resolveBite()),i>.22&&(this.biteT=-1,this.jaw=0)}resolveBite(){let t=this.game,e=this.stats,i=this.mouth.clone(),n=this.len*.32+1,r=!1,a=this.biteTarget,o=h=>{if(!h||!h.alive)return!1;h.seg(ql,ar);let u=Fh(ql,ar,i,qe);return u.distanceTo(i)>n+h.len*.18?!1:(this.biteCreature(h,u.clone()),!0)};if(o(a))r=!0;else for(let h of t.ents.creatures)if(h!==a&&o(h)){r=!0;break}let l=2+Math.floor(this.len*1.5),c=0;for(let h of t.ents.schools){let u=h.eatNear(i,n+.4,l-c);u&&(c+=u,t.eatSchoolFish(h,u,i))}c&&(r=!0,t.audio.play("gulp",{pitch:1.2}));for(let h of t.ents.caches)!h.opened&&h.pos.distanceTo(i)<n+1.6&&(t.openCache(h),r=!0);for(let h of t.ents.crystals)!h.broken&&h.pos.distanceTo(i)<n+2&&(t.hitCrystal(h),r=!0);r||t.audio.play("miss")}biteCreature(t,e){let i=this.game,n=this.stats,r=Math.random()<n.crit,a=n.bite*(r?2:1)*(1+.04*Math.min(this.combo,15))*(this.buff.frenzy>0?1.6:1);t.stun>0&&t.boss&&(a*=1.5);let o=!t.boss&&(t.len<this.len*.45||t.hp<=a)&&t.len<this.len*.9;if(this.combo++,this.comboT=2.2,i.run.bestCombo=Math.max(i.run.bestCombo,this.combo),o){i.damageCreature(t,t.hp+1,{src:"bite",crit:r,at:e,swallow:!0}),i.audio.play("crunch",{pitch:1.1}),i.hitstop(.045),i.shake(.18);return}i.damageCreature(t,a,{src:"bite",crit:r,at:e,kb:qe.copy(this.dir).multiplyScalar(t.boss?2:5)}),n.slow>0&&(t.slow=3),i.audio.play("bite",{pitch:r?.8:1}),i.hitstop(r?.08:.05),i.shake(r?.35:.22),t.alive&&!t.boss&&!t.isJelly&&t.len<this.len*1.25&&(this.latched=t,this.latchT=0,this.thrashT=.15,t.state="recover",t.st=1.5),n.lifesteal>0&&this.heal(a*n.lifesteal),this.buff.frenzy>0&&this.heal(a*.12),n.chain>0&&Math.random()<n.chain&&i.chainLightning(t,a*.6)}updateLatch(t,e){let i=this.game,n=this.latched;if(!n||!n.alive){this.latched=null;return}this.latchT+=t;let r=this.mouth;if(n.pos.lerp(r,1-Math.exp(-20*t)),n.dir.copy(this.dir).cross(Oh).normalize(),n.stun=.2,this.jaw=.25,this.thrashT-=t,this.thrashT<=0){this.thrashT=e?.2:.38;let a=this.stats.bite*(e?.42:.25)*(this.buff.frenzy>0?1.6:1);this.bend=(Math.random()<.5?-1:1)*.45,this.roll+=(Math.random()-.5)*.6,i.damageCreature(n,a,{src:"thrash",at:r.clone()}),i.fx.blood(r,Math.max(.6,n.len*.5),8),i.shake(.16),i.audio.play("crunch",{vol:.6,pitch:.9+Math.random()*.3}),this.stats.lifesteal>0&&this.heal(a*this.stats.lifesteal)}(this.latchT>(e?1.6:.9)||!n.alive)&&(n.alive&&(n.kb.copy(this.dir).cross(Oh).multiplyScalar(8*(Math.random()<.5?-1:1)),n.stun=.6),this.latched=null)}tailWhip(){let t=this.game,e=this.stats;this.cd.whip=2,this.whipT=0,this.latched&&(this.latched=null);let i=this.len*1.1+2.8;t.audio.play("whip");let n=ql.copy(this.pos).addScaledVector(this.dir,-this.len*.35);t.fx.shock(n,i,9429247,.35),t.fx.bubbles(n,20,i*.5,Math.max(1,this.len*.5));let r=!1;for(let a of t.ents.creatures){if(!a.alive||a.pos.distanceTo(this.pos)-a.len*.4>i)continue;let l=a.state==="windup"||a.state==="lunge"||a.state==="charge";qe.copy(a.pos).sub(this.pos).normalize().multiplyScalar(l?14:9);let c=e.bite*e.whip*(l?2:1);t.damageCreature(a,c,{kb:qe,stun:l?a.boss?2.2:2.8:1,src:"whip"}),l&&(r=!0,a.state=a.boss?"hunt":"recover",a.st=1.5,t.fx.sparks(a.pos,16777215,22,9,.25*Math.max(1,a.len*.4)))}r&&(t.audio.play("parry"),t.hud.toast("PARRY!","parry"),t.slowmo(.35,.35),t.shake(.4),t.run.parries++)}dodge(t){let e=this.game;this.cd.dodge=this.stats.dodgeCd,this.stamina-=12,this.iframes=.38,qe.copy(t).normalize(),this.vel.addScaledVector(qe,16+this.stats.speed*.9),us(this.dir,qe,.9),this.roll+=2.2*(Math.random()<.5?-1:1),this.latched&&(this.latched=null),e.fx.bubbles(this.pos,24,this.len*.6,Math.max(1,this.len*.4)),e.audio.play("dash")}sonar(){let t=this.game,e=this.stats;this.cd.sonar=16,t.audio.play("sonar"),t.fx.shock(this.pos.clone(),e.sonar,6351103,1.6);for(let i of t.ents.creatures)i.pos.distanceTo(this.pos)<e.sonar&&(i.marked=12);for(let i of t.ents.caches)!i.opened&&i.pos.distanceTo(this.pos)<e.sonar*1.6&&(i.seen=!0);for(let i of t.ents.crystals)!i.broken&&i.pos.distanceTo(this.pos)<e.sonar*1.6&&(i.seen=!0);t.hud.sonarPing()}useAbility(){let t=this.game,e=t.save.ability;if(!e||this.cd.ability>0){e||t.hud.toast("No ability equipped: open Mutation packs in the den","hint");return}let i=qi[e];this.cd.ability=i.cd;let n=this.stats;if(e==="thornshell"&&(this.buff.shell=6,t.audio.play("shell"),t.fx.shock(this.pos,this.len*1.2+2,16742981,6,{grow:!1,follow:this.pos,alpha:.35})),e==="frenzy"&&(this.buff.frenzy=8,t.audio.play("frenzy"),t.fx.blood(this.pos,this.len,20),t.hud.toast("BLOOD FRENZY","frenzy")),e==="stormpulse"){let r=this.len*2+10;t.audio.play("zap"),t.fx.shock(this.pos,r,3201279,.5);for(let a of t.ents.creatures)a.alive&&a.pos.distanceTo(this.pos)<r&&(t.damageCreature(a,n.bite*1.8,{stun:2,src:"storm"}),t.lightning(this.pos,a.pos))}if(e==="frostnova"){let r=this.len*2+9;t.audio.play("freeze"),t.fx.shock(this.pos,r,13628671,.6),t.fx.sparks(this.pos,14677759,60,r*.9,.3,1);for(let a of t.ents.creatures)a.alive&&a.pos.distanceTo(this.pos)<r&&(a.freeze=a.boss?1.8:4,t.damageCreature(a,n.bite*.8,{src:"frost"}))}}heal(t){this.hp=Math.min(this.stats.maxHp,this.hp+t)}takeDamage(t,e,i=!1){let n=this.game,r=this.stats;if(!this.alive||n.inDen)return;if(this.iframes>0&&!i){n.hud.toast("DODGED","dodge");return}let a=t*(1-r.dmgReduce)*(this.buff.shell>0?.5:1);if(this.hp-=a,this.lastHurt=n.time,e&&e.alive&&e.pos){this.hurtDir.copy(e.pos).sub(this.pos).normalize();let o=r.thorns+(this.buff.shell>0?1:0);o>0&&n.damageCreature(e,a*o,{src:"thorns"}),i||this.vel.addScaledVector(this.hurtDir,-6)}n.fx.blood(this.pos,Math.max(.5,this.len*.45),i?3:10),i||(n.audio.play("hurt"),n.shake(.35),n.hud.hurt(Math.min(1,a/r.maxHp*3))),this.latched&&!i&&Math.random()<.5&&(this.latched=null),this.hp<=0&&this.die(e?e.boss?e.boss.name:e.sp.name:"unknown")}die(t){this.alive&&(this.alive=!1,this.deathT=0,this.latched=null,this.cause=t,this.game.fx.blood(this.pos,this.len*1.5,40),this.game.audio.play("death"),this.game.onPlayerDeath(t))}deathUpdate(t){this.deathT+=t,this.vel.multiplyScalar(Math.exp(-1.5*t)),this.pos.addScaledVector(this.vel,t),this.pos.y-=t*1.2,this.roll=Xe(this.roll,Math.PI,1.5,t),this.speed=0,this.syncMesh(t),this.u.uAmp.value=.01}};var yf="tidemaw-save-v1";function wa(){return{v:1,level:1,xp:0,bosses:{},res:{protein:0,fat:0,mineral:0,mutagen:0},upg:Object.fromEntries(Ma.map(s=>[s.id,0])),colony:Object.fromEntries(Ks.map(s=>[s.id,0])),colonyBank:{protein:0,fat:0,mineral:0,mutagen:0},cards:{},packsOpened:{reef:0,deep:0,levi:0},ability:null,bloodline:0,lastSeen:Date.now(),stats:{dives:0,kills:0,deaths:0,bestCombo:0,eaten:0,bestLevelDive:0},settings:{sens:1,invertY:!1,vol:.8,music:.6,quality:"high",shake:1},seen:{}}}function Mf(){try{let s=localStorage.getItem(yf);if(!s)return wa();let t=JSON.parse(s),e=wa();for(let i of Object.keys(e))t[i]===void 0&&(t[i]=e[i]);for(let i of["res","upg","colony","colonyBank","packsOpened","stats","settings"])t[i]=Object.assign({},e[i],t[i]);return t}catch(s){return console.warn("save load failed",s),wa()}}function ni(s){s.lastSeen=Date.now();try{localStorage.setItem(yf,JSON.stringify(s))}catch{}}var Gn=s=>Math.round(10*Math.pow(1.245,s-1));function vn(s){let t=0;for(let e of Be)s.bosses[e.id]&&t++;return Math.min(t,di.length-1)}var or=s=>di[vn(s)].cap;function lr(s){let t=0;for(let e=1;e<hs.length;e++)s>=hs[e]&&(t=e);return t}function Bh(s){let t={coral:0,storm:0,abyssal:0,glacial:0,neutral:0};for(let[e,i]of Object.entries(s.cards)){let n=Sh[e];n&&(t[n.fam]+=lr(i))}return t}function d_(s){let t=Bh(s),e=null,i=3;for(let n of["coral","storm","abyssal","glacial"])t[n]>i&&(i=t[n],e=n);return e}function kh(s){let t=[];for(let e of js)e.ability&&(s.cards[e.id]||0)>0&&t.push(e.ability);return t}function Ta(s,t){let e={};for(let[i,n]of Object.entries(s.cost))e[i]=Math.ceil(n*Math.pow(s.g,t));return e}function _n(s,t){return Object.entries(t).every(([e,i])=>(s.res[e]||0)>=i)}function $l(s,t){for(let[e,i]of Object.entries(t))s.res[e]-=i}function zh(s){let t={protein:0,fat:0,mineral:0,mutagen:0};for(let e of Ks){let i=s.colony[e.id]||0;i>0&&(t[e.res]+=e.rate*i*Math.pow(1.12,i-1)*(1+.5*s.bloodline))}return t}function Zl(s,t){let e=zh(s),i=bh;for(let n of ui)s.colonyBank[n]=Math.min((s.colonyBank[n]||0)+e[n]*t,e[n]*i)}function bf(s){let t=Math.min(bh,Math.max(0,(Date.now()-(s.lastSeen||Date.now()))/1e3));return Zl(s,t),t}function Jl(s){let t=s.level,e=s.upg,i={};for(let[h,u]of Object.entries(s.cards)){let d=Sh[h];if(!d)continue;let f=lr(u);for(let[m,_]of Object.entries(d.fx))i[m]=(i[m]||0)+_*f}let n=h=>i[h]||0,r=vn(s),a=1+.3*s.bloodline,o=Math.pow(1.19,t-1),l=.7*Math.pow(1.075,t-1)*(1+.04*r);return{level:t,stage:r,len:l,maxHp:40*o*(1+.12*e.hide)*(1+n("hpPct")+n("allPct"))*a,bite:9*o*(1+.12*e.jaws)*(1+n("bitePct")+n("allPct"))*a,speed:(5.2+3.1*Math.pow(l,.62))*(1+.05*e.fins+n("speedPct")),stamina:100*(1+.15*e.tail+n("staminaPct")),hungerMax:100*(1+.15*e.gut),hungerDrain:1.35*Math.max(.25,1-.04*e.gut-n("hungerDrain")),foodHeal:.045*(1+.12*e.metab),regen:.002*e.metab+n("regen"),magnet:(2.2+l*1.6)*(1+.18*e.senses+n("magnetPct")),sonar:(70+30*l)*(1+.1*e.senses),whip:.65*(1+.12*e.tail+n("whipPct")),xpMul:(1+.1*e.instinct+n("xpPct"))*(1+.25*s.bloodline),resMul:(1+.06*e.instinct+n("resPct"))*(1+.5*s.bloodline),thorns:n("thorns"),dmgReduce:Math.min(.6,n("dmgReduce")),chain:Math.min(.8,n("chain")),boostCost:Math.max(.3,1-n("boostCost")),lifesteal:n("lifesteal"),crit:Math.min(.7,n("crit")+.04),slow:Math.min(.7,n("slow")),dodgeCd:1.1*Math.max(.35,1-n("dodgeCd")),cachePct:n("cachePct"),biteCd:.42,aspect:d_(s)}}function Sf(s){return Be.filter(t=>s.bosses[t.id]).length}var ge=s=>(s=Math.floor(s),s<1e3?""+s:s<1e6?(s/1e3).toFixed(s<1e4?1:0)+"K":s<1e9?(s/1e6).toFixed(s<1e7?2:1)+"M":(s/1e9).toFixed(2)+"B"),wf=s=>document.getElementById(s),ds=(s,t,e)=>{let i=document.createElement(s);return t&&(i.className=t),e!==void 0&&(i.innerHTML=e),i},Kl=class{constructor(t){this.game=t,this.root=wf("hud"),this.root.innerHTML=`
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
      <div class="v-starve" id="h-vstarve"></div>`,this.els={};for(let n of["hp","hpghost","hpt","hun","hunt","sta","lvl","xpring","stage","cap","zone","depth","zlv","strip","boss","bname","btitle","bhp","bghost","res","ab","combo","cnum","target","tlv","tname","thp","tstate","banner","b1","b2","toasts","hint","prompt","ret","markers","threats","vhurt","vlow","vink","vstarve","badge"])this.els[n]=wf("h-"+n);this.resEls={};for(let n of ui){let r=ds("div","res-row",`<i class="gem ${n}"></i><b>0</b><span class="gain"></span>`);this.els.res.appendChild(r),this.resEls[n]={row:r,val:r.querySelector("b"),gain:r.querySelector(".gain"),shown:0}}let e=[["bite","BITE","LMB"],["whip","TAIL","RMB"],["dodge","DODGE","Q"],["sonar","SONAR","F"],["ability","ABILITY","R"]];this.abEls={};for(let[n,r,a]of e){let o=ds("div","ab",`<div class="ab-ring"><div class="ab-ico ico-${n}"></div><div class="ab-cd"></div></div><div class="ab-key">${a}</div><div class="ab-name">${r}</div>`);this.els.ab.appendChild(o),this.abEls[n]={el:o,cd:o.querySelector(".ab-cd"),name:o.querySelector(".ab-name")}}let i=["N","NE","E","SE","S","SW","W","NW"];this.tickEls=[];for(let n=0;n<72;n++){let r=n*5,a=r%45===0,o=ds("div","c-tick"+(a?" major":"")+(r%15===0?" mid":""),a?i[r/45]:"");this.els.strip.appendChild(o),this.tickEls.push({el:o,deg:r})}this.compMarks=new Map,this.worldMarks=new Map,this.toastList=[],this.bannerT=0,this.hurtV=0,this.inkT=0,this.v=new I,this.hpGhost=1,this.bGhost=1,this.threatList=[],this.hintQueue=[],this.hintT=0}show(t){this.root.style.display=t?"block":"none"}banner(t,e,i=""){this.els.b1.textContent=t,this.els.b2.textContent=e||"",this.els.banner.className="banner show "+i,this.bannerT=3.2}toast(t,e=""){let i=ds("div","toast "+e,t);for(this.els.toasts.appendChild(i),setTimeout(()=>i.classList.add("out"),1100),setTimeout(()=>i.remove(),1600);this.els.toasts.children.length>4;)this.els.toasts.firstChild.remove()}hint(t,e=6){this.hintQueue.push({text:t,dur:e})}hurt(t){this.hurtV=Math.min(1,this.hurtV+.4+t)}inked(t){this.inkT=t}warnAttack(t){this.toast("\u26A0 "+t,"warn"),this.game.audio.play("warn")}threat(t){this.threatList.push({c:t,t:.8})}sonarPing(){this.toast("SONAR PULSE","sonar")}bossNear(t){this.banner(t.name,t.title+" \xB7 Lv "+t.lvl,"boss"),this.game.audio.play("roar",{pitch:.9,vol:.7})}update(t){let e=this.game,i=e.player,n=i.stats,r=e.save;if(!n)return;let a=this.els,o=Math.max(0,i.hp/n.maxHp);a.hp.style.width=o*100+"%",this.hpGhost=o>this.hpGhost?o:this.hpGhost-t*.35,this.hpGhost<o&&(this.hpGhost=o),a.hpghost.style.width=this.hpGhost*100+"%",a.hpt.textContent=`${ge(Math.max(0,i.hp))} / ${ge(n.maxHp)}`;let l=i.hunger/n.hungerMax;a.hun.style.width=l*100+"%",a.hun.parentElement.classList.toggle("warn",l<.25),a.hunt.textContent=l<.25?i.hunger<=0?"STARVING":"HUNGRY":"",a.sta.style.width=i.stamina/n.stamina*100+"%",a.sta.parentElement.classList.toggle("ex",i.exhausted),a.lvl.textContent=r.level;let c=Gn(r.level),h=or(r),u=r.level>=h?1:r.xp/c;a.xpring.style.strokeDashoffset=(113.1*(1-u)).toFixed(1);let d=di[vn(r)];a.stage.textContent=d.name.toUpperCase(),a.badge.style.setProperty("--sc",d.color),a.cap.textContent=r.level>=h?" \xB7 EVOLUTION LOCKED":"",a.vlow.style.opacity=o<.3?(.35+.35*Math.sin(e.time*6))*(1-o/.3):0,a.vstarve.style.opacity=i.hunger<=0?.5+.2*Math.sin(e.time*4):0,this.hurtV=Math.max(0,this.hurtV-t*1.8),a.vhurt.style.opacity=this.hurtV,this.inkT-=t,a.vink.style.opacity=this.inkT>0?Math.min(.92,this.inkT):0;let f=fi(i.pos.x,i.pos.z),m=Ei[f];if(f!==this.lastZone){if(this.lastZone){let E=r.level+3<m.lv[0];this.banner(m.name.toUpperCase(),`Creature levels ${m.lv[0]}-${m.lv[1]}${E?" \xB7 DANGER":""}`,E?"danger":"zone")}this.lastZone=f}a.zone.textContent=m.name,a.depth.textContent=i.pos.y>0?"AIRBORNE":`${Math.round(-i.pos.y)} m`,a.zlv.textContent=`Lv ${m.lv[0]}-${m.lv[1]}`,a.zlv.className=r.level+3<m.lv[0]?"danger":r.level>m.lv[1]+2?"easy":"";let _=(Math.atan2(e.cam.forward.x,-e.cam.forward.z)*180/Math.PI+360)%360,p=520,g=p/180;for(let E of this.tickEls){let P=E.deg-_;for(;P>180;)P-=360;for(;P<-180;)P+=360;let U=Math.abs(P)<90;E.el.style.display=U?"block":"none",U&&(E.el.style.transform=`translateX(${P*g}px)`)}let y=[];y.push({id:"den",x:mn.x,z:mn.z,cls:"m-den",label:"\u2302"});for(let E of Be){let P=r.bosses[E.id];y.push({id:"b"+E.id,x:E.lair[0],z:E.lair[1],cls:P?"m-boss done":"m-boss",label:"\u2620"})}for(let E of e.ents.caches)E.seen&&!E.opened&&y.push({id:"c"+E.x,x:E.x,z:E.z,cls:"m-cache",label:"\u25C6"});for(let E of e.ents.crystals)E.seen&&!E.broken&&y.push({id:"k"+E.x,x:E.x,z:E.z,cls:"m-crys",label:"\u2726"});let M=new Set;for(let E of y){M.add(E.id);let P=this.compMarks.get(E.id);P||(P=ds("div","c-mark "+E.cls,`<b>${E.label}</b><small></small>`),this.els.strip.appendChild(P),this.compMarks.set(E.id,P)),P.className="c-mark "+E.cls;let z=(Math.atan2(E.x-i.pos.x,-(E.z-i.pos.z))*180/Math.PI+360)%360-_;for(;z>180;)z-=360;for(;z<-180;)z+=360;let L=Math.hypot(E.x-i.pos.x,E.z-i.pos.z),H=Math.max(-88,Math.min(88,z));P.style.transform=`translateX(${H*g}px)`,P.style.opacity=Math.abs(z)>88?.35:1,P.querySelector("small").textContent=L>30?Math.round(L)+"m":""}for(let[E,P]of this.compMarks)M.has(E)||(P.remove(),this.compMarks.delete(E));for(let E of ui){let P=this.resEls[E],U=e.run?e.run.res[E]:0;P.val.textContent=ge(r.res[E]+U),P.gain.textContent=U>=1?"+"+ge(U):"",Math.floor(U)!==P.shown&&(P.shown=Math.floor(U),P.row.classList.remove("pop"),P.row.offsetWidth,P.row.classList.add("pop"))}let v={bite:n.biteCd,whip:2,dodge:n.dodgeCd,sonar:16,ability:r.ability?qi[r.ability].cd:1};for(let[E,P]of Object.entries(this.abEls)){let U=i.cd[E]/v[E];P.cd.style.background=U>0?`conic-gradient(rgba(0,10,20,0.78) ${U*360}deg, transparent 0)`:"transparent",P.el.classList.toggle("ready",U<=0)}let w=r.ability;this.abEls.ability.el.style.display=w?"":"none",w&&(this.abEls.ability.name.textContent=qi[w].name.toUpperCase(),this.abEls.ability.el.style.setProperty("--ac",je[qi[w].fam].color)),i.combo>=2?(a.combo.classList.add("show"),a.cnum.textContent="\xD7"+i.combo,a.combo.style.setProperty("--k",Math.min(1,i.comboT/2.2))):a.combo.classList.remove("show");let S=e.lockTarget&&e.lockTarget.alive?e.lockTarget:i.latched||e.focusTarget;if(S&&S.alive&&!S.boss)if(this.v.copy(S.pos).addScaledVector(e.camera.up,S.len*.6+.5).project(e.camera),this.v.z<1){a.target.style.display="block",a.target.style.transform=`translate(${(this.v.x*.5+.5)*innerWidth}px, ${(-this.v.y*.5+.5)*innerHeight}px) translate(-50%, -100%)`,a.tname.textContent=S.sp.name,a.tlv.textContent=S.lvl;let E=S.lvl-r.level;a.tlv.className="t-lv "+(E>=5?"skull":E>=2?"red":E>=-2?"yellow":E>=-6?"green":"grey"),a.thp.style.width=Math.max(0,S.hp/S.maxHp*100)+"%",a.tstate.textContent=S.len<i.len*.45?"DEVOURABLE":i.latched===S?"THRASHING":S.state==="windup"?"! ATTACKING":"",a.tstate.className="t-state "+(S.state==="windup"?"warn":"")}else a.target.style.display="none";else a.target.style.display="none";a.ret.classList.toggle("locked",!!(e.lockTarget&&e.lockTarget.alive));let x=e.activeBoss;if(x&&x.alive&&x.pos.distanceTo(i.pos)<140){a.boss.classList.add("show"),a.bname.textContent=x.boss.name,a.btitle.textContent=`${x.boss.title} \xB7 Lv ${x.lvl}${x.phase2?" \xB7 ENRAGED":""}`;let E=Math.max(0,x.hp/x.maxHp);a.bhp.style.width=E*100+"%",this.bGhost=Math.max(E,this.bGhost-t*.25),a.bghost.style.width=this.bGhost*100+"%"}else a.boss.classList.remove("show"),this.bGhost=1;let b=[];for(let E of e.ents.creatures)E.alive&&E.marked>0&&E!==S&&b.push({id:"c"+E.id,p:E.pos,cls:"w-crea "+(E.isHostile()&&E.lvl>=r.level-2?"hostile":"prey"),txt:E.lvl});for(let E of e.ents.caches)!E.opened&&(E.seen||E.pos.distanceTo(i.pos)<35)&&b.push({id:"k"+E.x,p:E.pos,cls:"w-cache",txt:"\u25C6"});for(let E of e.ents.crystals)!E.broken&&(E.seen||E.pos.distanceTo(i.pos)<35)&&b.push({id:"y"+E.x,p:E.pos,cls:"w-crys",txt:"\u2726"});let R=new Set;for(let E of b){if(this.v.copy(E.p).project(e.camera),this.v.z>1||Math.abs(this.v.x)>1.05||Math.abs(this.v.y)>1.05)continue;R.add(E.id);let P=this.worldMarks.get(E.id);P||(P=ds("div","w-mark"),this.els.markers.appendChild(P),this.worldMarks.set(E.id,P)),P.className="w-mark "+E.cls,P.textContent=E.txt,P.style.transform=`translate(${(this.v.x*.5+.5)*innerWidth}px, ${(-this.v.y*.5+.5)*innerHeight}px) translate(-50%,-50%)`}for(let[E,P]of this.worldMarks)R.has(E)||(P.remove(),this.worldMarks.delete(E));this.els.threats.innerHTML="",this.threatList=this.threatList.filter(E=>(E.t-=t)>0&&E.c.alive);for(let E of e.ents.creatures){if(!E.alive||E.state!=="windup"&&E.state!=="charge"&&E.state!=="ring"||E.pos.distanceTo(i.pos)>45)continue;this.v.copy(E.pos).project(e.camera);let P=this.v.z<1&&Math.abs(this.v.x)<.95&&Math.abs(this.v.y)<.95,U=ds("div","threat"+(P?" on":""));if(P)U.style.transform=`translate(${(this.v.x*.5+.5)*innerWidth}px, ${(-this.v.y*.5+.5)*innerHeight}px) translate(-50%,-50%)`;else{let z=this.v.clone().sub(e.camera.position),L=E.pos.clone().applyMatrix4(e.camera.matrixWorldInverse),H=Math.atan2(L.x,L.y),X=Math.min(innerWidth,innerHeight)*.36;U.style.transform=`translate(${innerWidth/2+Math.sin(H)*X}px, ${innerHeight/2-Math.cos(H)*X}px) translate(-50%,-50%) rotate(${H}rad)`}this.els.threats.appendChild(U)}if(this.bannerT>0&&(this.bannerT-=t,this.bannerT<=0&&a.banner.classList.remove("show")),this.hintT-=t,this.hintT<=0)if(this.hintQueue.length){let E=this.hintQueue.shift();a.hint.innerHTML=E.text,a.hint.classList.add("show"),this.hintT=E.dur}else a.hint.classList.remove("show");e.inDen&&e.run&&e.run.leftDen?(a.prompt.innerHTML="Hold <kbd>X</kbd> to rest in the den and bank your haul"+(e.bankHold>0?`<div class="hold"><i style="width:${e.bankHold/1*100}%"></i></div>`:""),a.prompt.classList.add("show")):i.latched?(a.prompt.innerHTML="Hold <kbd>LMB</kbd> to thrash",a.prompt.classList.add("show")):a.prompt.classList.remove("show")}};var fs=s=>document.getElementById(s),Hh=s=>String(s).replace(/[&<>]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;"})[t]);function Vh(s,t){return Object.entries(t).map(([e,i])=>`<span class="cost ${s.res[e]>=i?"":"no"}"><i class="gem ${e}"></i>${ge(i)}</span>`).join("")}function Tf(s,t){let e=s.text;for(let[i,n]of Object.entries(s.fx)){let r=n*Math.max(1,t),a=["hpPct","thorns","dmgReduce","speedPct","chain","whipPct","boostCost","bitePct","lifesteal","xpPct","crit","hungerDrain","staminaPct","slow","dodgeCd","resPct","magnetPct","cachePct","allPct"].includes(i),o=i==="regen"?(r*100).toFixed(1)+"%":a?Math.round(r*100)+"%":r;e=e.replace("{"+i+"}",o)}return e}var jl=class{constructor(t){this.game=t,this.root=fs("den"),this.tab="upgrades",this.buyMode=1,this.root.innerHTML=`
      <div class="den-top">
        <div class="den-title"><b>THE DEN</b><span>Rest, grow, and mutate</span></div>
        <div class="den-res" id="d-res"></div>
        <button class="btn-dive" id="d-dive">DIVE <small>Space</small></button>
      </div>
      <div class="den-left" id="d-left"></div>
      <div class="den-right">
        <div class="tabs" id="d-tabs">
          <button data-t="upgrades">Upgrades</button><button data-t="packs">Mutations</button><button data-t="colony">Colony</button><button data-t="apex">Apex</button>
        </div>
        <div class="tab-body" id="d-body"></div>
      </div>
      <div class="den-hint">Drag to orbit your shark \xB7 Space to dive \xB7 Esc for settings</div>`,fs("d-dive").onclick=()=>{t.audio.play("click"),t.startDive()};for(let e of this.root.querySelectorAll("#d-tabs button"))e.onclick=()=>{this.tab=e.dataset.t,t.audio.play("click"),this.render()};this.root.addEventListener("click",e=>this.onClick(e)),this.packEl=fs("pack"),this.resultsEl=fs("results")}show(t){this.root.style.display=t?"grid":"none",t&&this.render()}render(){let t=this.game,e=t.save;fs("d-res").innerHTML=ui.map(n=>`<div class="dres"><i class="gem ${n}"></i><b>${ge(e.res[n])}</b><span>${Mh[n].name}</span></div>`).join("");for(let n of this.root.querySelectorAll("#d-tabs button"))n.classList.toggle("on",n.dataset.t===this.tab);this.renderLeft();let i=fs("d-body");this.tab==="upgrades"?i.innerHTML=this.upgradesHtml():this.tab==="packs"?i.innerHTML=this.packsHtml():this.tab==="colony"?i.innerHTML=this.colonyHtml():i.innerHTML=this.apexHtml()}renderLeft(){let t=this.game,e=t.save,i=Jl(e),n=di[vn(e)],r=or(e),a=Gn(e.level),o=Be.find(u=>!e.bosses[u.id]),l=e.level>=r,c=i.aspect?je[i.aspect]:null,h=(u,d,f="")=>`<div class="srow ${f}"><span>${u}</span><b>${d}</b></div>`;fs("d-left").innerHTML=`
      <div class="card-shark">
        <div class="cs-stage" style="--sc:${n.color}">${n.name.toUpperCase()}${e.bloodline?` <em>\xB7 BLOODLINE ${e.bloodline}</em>`:""}</div>
        <div class="cs-lvl"><b>LV ${e.level}</b><span>/ ${r}</span></div>
        <div class="xpbar"><i style="width:${l?100:(e.xp/a*100).toFixed(1)}%"></i><span>${l?"EVOLUTION LOCKED":`${ge(e.xp)} / ${ge(a)} XP`}</span></div>
        ${l&&o?`<div class="cs-lock">Defeat <b>${o.name}</b> (${Hh(o.title)}) to evolve into a <b>${di[Math.min(di.length-1,vn(e)+1)].name}</b>.</div>`:""}
        ${c?`<div class="cs-aspect" style="--fc:${c.color}">${c.name.toUpperCase()} ASPECT</div>`:""}
        <div class="stats">
          ${h("Length",i.len.toFixed(2)+" m")}
          ${h("Health",ge(i.maxHp))}
          ${h("Bite",ge(i.bite))}
          ${h("Speed",i.speed.toFixed(1)+" m/s")}
          ${h("Stamina",ge(i.stamina))}
          ${h("Hunger",ge(i.hungerMax)+` <small>(-${i.hungerDrain.toFixed(2)}/s)</small>`)}
          ${h("Pickup radius",i.magnet.toFixed(1)+" m")}
          ${h("Critical",Math.round(i.crit*100)+"%")}
          ${i.lifesteal?h("Lifesteal",Math.round(i.lifesteal*100)+"%"):""}
          ${i.thorns?h("Thorns",Math.round(i.thorns*100)+"%"):""}
          ${i.dmgReduce?h("Damage taken","-"+Math.round(i.dmgReduce*100)+"%"):""}
          ${i.chain?h("Chain lightning",Math.round(i.chain*100)+"%"):""}
          ${h("Growth XP","\xD7"+i.xpMul.toFixed(2))}
          ${h("Resource gain","\xD7"+i.resMul.toFixed(2))}
        </div>
        <div class="cs-runs">Dives ${e.stats.dives} \xB7 Kills ${ge(e.stats.kills)} \xB7 Best chain \xD7${e.stats.bestCombo}</div>
      </div>`}upgradesHtml(){let t=this.game.save,i=`<div class="buymode">Buy ${[1,10,"max"].map(n=>`<button data-bm="${n}" class="${this.buyMode===n?"on":""}">${n==="max"?"MAX":"\xD7"+n}</button>`).join("")}</div><div class="uplist">`;for(let n of Ma){let r=t.upg[n.id],{n:a,cost:o}=this.bulkCost(n,r),l=r>=n.max,c=!l&&a>0&&_n(t,o);i+=`<div class="up ${c?"ok":""}">
        <div class="up-ico">${n.icon}</div>
        <div class="up-main"><div class="up-name">${n.name} <span>LV ${r}${l?" (MAX)":""}</span></div><div class="up-desc">${n.desc}</div></div>
        <div class="up-buy">${l?'<div class="maxed">MAXED</div>':`<div class="costs">${Vh(t,o)}</div><button data-up="${n.id}" ${c?"":"disabled"}>${a>1?"BUY \xD7"+a:"BUY"}</button>`}</div>
      </div>`}return i+"</div>"}bulkCost(t,e){let i=this.game.save,n=this.buyMode==="max"?999:this.buyMode,r={},a=0;for(let o=0;o<n&&e+o<t.max;o++){let l=Ta(t,e+o),c={...r};for(let[h,u]of Object.entries(l))c[h]=(c[h]||0)+u;if(this.buyMode==="max"&&!_n(i,c)&&a>0||(Object.assign(r,c),a++,this.buyMode==="max"&&!_n(i,r)))break}return a===0?{n:1,cost:Ta(t,e)}:{n:a,cost:r}}packsHtml(){let t=this.game.save,e=Sf(t),i='<div class="packs">';for(let a of wh){let o=e<a.unlock,l=this.packCost(a),c=!o&&_n(t,l);i+=`<div class="pk ${o?"locked":""}" style="--pc:${a.color}">
        <div class="pk-art"><div class="pk-foil"></div><b>${a.name.split(" ")[0].toUpperCase()}</b><small>\xD7${a.cards}</small></div>
        <div class="pk-name">${a.name}</div><div class="pk-desc">${a.desc}</div>
        <div class="pk-odds">${Object.entries(a.odds).filter(([,h])=>h>0).map(([h,u])=>`<span style="color:${cs[h].color}">${cs[h].name[0]} ${u}%</span>`).join(" ")}</div>
        ${o?`<div class="pk-lock">Defeat ${a.unlock} apex predators</div>`:`<div class="costs">${Vh(t,l)}</div><button data-pack="${a.id}" ${c?"":"disabled"}>OPEN</button>`}
      </div>`}i+="</div>";let n=Bh(t);i+='<div class="fams">'+["coral","storm","abyssal","glacial","neutral"].map(a=>`<div class="fam" style="--fc:${je[a].color}"><b>${je[a].name}</b><span>${n[a]}</span><small>${je[a].desc}</small></div>`).join("")+"</div>",i+='<div class="fam-note">The family with the most mutation levels (4+) becomes your <b>Aspect</b> and visibly changes your shark.</div>';let r=kh(t);i+='<div class="abil-row"><span>Active ability <kbd>R</kbd>:</span>'+(r.length?r.map(a=>`<button data-abil="${a}" class="${t.ability===a?"on":""}" style="--fc:${je[qi[a].fam].color}" title="${Hh(qi[a].desc)}">${qi[a].name}</button>`).join(""):"<em>Find a Legendary mutation to unlock one.</em>")+"</div>",i+='<div class="coll">';for(let a of js){let o=t.cards[a.id]||0,l=lr(o),c=hs[l+1];i+=o?`<div class="mcard r${a.r}" style="--fc:${je[a.fam].color};--rc:${cs[a.r].color}">
          <div class="mc-head"><span class="mc-fam">${je[a.fam].name}</span><span class="mc-lv">LV ${l}</span></div>
          <div class="mc-name">${a.name}</div><div class="mc-text">${Tf(a,l)}</div>
          <div class="mc-copies"><i style="width:${c?Math.min(100,(o-hs[l])/(c-hs[l])*100):100}%"></i><span>${c?`${o}/${c}`:"MAX"}</span></div>
        </div>`:`<div class="mcard unknown r${a.r}" style="--rc:${cs[a.r].color}"><div class="mc-q">?</div><div class="mc-text">${cs[a.r].name} ${je[a.fam].name}</div></div>`}return i+"</div>"}packCost(t){let e=this.game.save.packsOpened[t.id]||0,i={};for(let[n,r]of Object.entries(t.cost))i[n]=Math.ceil(r*Math.pow(t.g,Math.min(e,40)));return i}colonyHtml(){let t=this.game.save,e=zh(t),i=t.colonyBank,n=ui.some(a=>i[a]>=1),r=`<div class="colony-bank"><div><b>Colony stores</b><span>Gathers while you dive and while you're away (up to 8h)</span></div>
      <div class="cb-vals">${ui.filter(a=>e[a]>0||i[a]>0).map(a=>`<span><i class="gem ${a}"></i>${ge(i[a])} <small>+${e[a].toFixed(2)}/s</small></span>`).join("")||"<em>Build your colony below.</em>"}</div>
      <button data-collect="1" ${n?"":"disabled"}>COLLECT</button></div><div class="uplist">`;for(let a of Ks){let o=t.colony[a.id],l=Ta(a,o),c=o<a.max&&_n(t,l);r+=`<div class="up ${c?"ok":""}"><div class="up-ico"><i class="gem ${a.res}"></i></div>
        <div class="up-main"><div class="up-name">${a.name} <span>LV ${o}</span></div><div class="up-desc">${a.desc}</div></div>
        <div class="up-buy"><div class="costs">${Vh(t,l)}</div><button data-col="${a.id}" ${c?"":"disabled"}>${o?"EXPAND":"BUILD"}</button></div></div>`}return r+"</div>"}apexHtml(){let t=this.game.save,e='<div class="apex">';Be.forEach((n,r)=>{let a=!!t.bosses[n.id],o=di[Math.min(di.length-1,r+1)];e+=`<div class="ap ${a?"done":""}"><div class="ap-skull">${a?"\u2714":"\u2620"}</div>
        <div class="ap-main"><div class="ap-name">${n.name} <span>Lv ${n.lvl}</span></div><div class="ap-title">${n.title}</div>
        <div class="ap-reward">${a?"Defeated \xB7 ":"Reward: "}evolve to <b style="color:${o.color}">${o.name}</b> (level cap ${o.cap})</div></div>
        <div class="ap-where">${n.zone==="lagoon"?"Shallows":n.zone==="kelp"?"Kelpwood (west)":n.zone==="ruins"?"Colonnade (east)":n.zone==="glacier"?"Shiverdeep (north)":"Black Rift (south)"}</div></div>`}),e+="</div>";let i=Be.every(n=>t.bosses[n.id]);return e+=`<div class="bloodline"><b>BLOODLINE</b><p>Once all five apex predators have fallen, you can be reborn as a pup of a stronger bloodline. You reset your level, stage and upgrades but keep your mutations and colony. You gain <b>+30% health and bite</b>, <b>+25% growth XP</b> and <b>+50% resources</b> per bloodline, forever.</p>
      <button data-bloodline="1" ${i?"":"disabled"}>${i?"BE REBORN":"Defeat every apex first"}</button></div>`,e+='<div class="danger-zone"><button data-wipe="1">Erase save</button></div>',e}onClick(t){let e=this.game,i=e.save,n=t.target.closest("button");if(n){if(n.dataset.bm){this.buyMode=n.dataset.bm==="max"?"max":+n.dataset.bm,e.audio.play("click"),this.render();return}if(n.dataset.up){let r=Ma.find(l=>l.id===n.dataset.up),{n:a,cost:o}=this.bulkCost(r,i.upg[r.id]);if(!_n(i,o)){e.audio.play("deny");return}$l(i,o),i.upg[r.id]+=a,e.audio.play("buy"),e.refreshStats(),ni(i),this.render();return}if(n.dataset.col){let r=Ks.find(o=>o.id===n.dataset.col),a=Ta(r,i.colony[r.id]);if(!_n(i,a)){e.audio.play("deny");return}$l(i,a),i.colony[r.id]++,e.audio.play("buy"),ni(i),this.render();return}if(n.dataset.collect){for(let r of ui){let a=Math.floor(i.colonyBank[r]);i.res[r]+=a,i.colonyBank[r]-=a}e.audio.play("chest"),ni(i),this.render();return}if(n.dataset.pack){this.openPack(wh.find(r=>r.id===n.dataset.pack));return}if(n.dataset.abil){i.ability=n.dataset.abil,e.audio.play("click"),ni(i),this.render();return}if(n.dataset.bloodline){if(!confirm("Be reborn into a stronger bloodline? Level, stage and upgrades reset. Mutations and colony are kept."))return;i.bloodline++,i.level=1,i.xp=0,i.bosses={};for(let r of Object.keys(i.upg))i.upg[r]=0;e.audio.play("legend"),e.refreshStats(),ni(i),this.render();return}if(n.dataset.wipe){if(!confirm("Erase all progress? This cannot be undone."))return;let r=wa();r.settings=i.settings,Object.keys(i).forEach(a=>delete i[a]),Object.assign(i,r),e.refreshStats(),ni(i),this.render();return}}}rollCard(t,e){let i=["C","R","E","L"],n=0;for(let l of Object.values(t.odds))n+=l;let r=Math.random()*n,a="C";for(let l of i)if(r-=t.odds[l],r<=0){a=l;break}e&&i.indexOf(a)<i.indexOf(e)&&(a=e);let o=js.filter(l=>l.r===a);return o[Math.random()*o.length|0]}openPack(t){let e=this.game,i=e.save,n=this.packCost(t);if(!_n(i,n)){e.audio.play("deny");return}$l(i,n),i.packsOpened[t.id]=(i.packsOpened[t.id]||0)+1;let r=[];for(let l=0;l<t.cards;l++)r.push(this.rollCard(t,l===t.cards-1?t.guarantee:null));r.sort((l,c)=>"CREL".indexOf(l.r)-"CREL".indexOf(c.r));let a={},o=r.map(l=>{let c=i.cards[l.id]||0;a[l.id]===void 0&&(a[l.id]=c),i.cards[l.id]=c+1;let h=lr(c),u=lr(c+1);return{c:l,isNew:c===0,lvUp:u>h&&c>0,lv:u}});if(!i.ability){let l=kh(i);l.length&&(i.ability=l[0])}ni(i),e.refreshStats(),this.showPack(t,o)}showPack(t,e){let i=this.game,n=this.packEl;n.style.display="flex",n.innerHTML=`<div class="pk-stage"><div class="pk-big" style="--pc:${t.color}"><div class="pk-foil"></div><b>${t.name.toUpperCase()}</b><small>Click to tear open</small></div></div>
      <div class="pk-cards"></div><div class="pk-actions"><button class="pk-reveal">REVEAL ALL</button><button class="pk-done">DONE</button></div>`;let r=n.querySelector(".pk-big"),a=n.querySelector(".pk-cards"),o=n.querySelector(".pk-reveal"),l=n.querySelector(".pk-done");o.style.display="none",l.style.display="none",i.audio.play("pack");let c=!1,h=0,u=(d,f)=>{d.classList.contains("flipped")||(d.classList.add("flipped"),h++,i.audio.play(f.c.r==="L"?"legend":f.c.r==="E"||f.c.r==="R"?"rare":"flip"),h===e.length&&(o.style.display="none",l.style.display=""))};r.onclick=()=>{c||(c=!0,r.classList.add("tear"),i.audio.play("pack"),setTimeout(()=>{r.style.display="none",e.forEach((d,f)=>{let m=d.c,_=je[m.fam],p=cs[m.r],g=document.createElement("div");g.className=`flipcard r${m.r}`,g.style.setProperty("--fc",_.color),g.style.setProperty("--rc",p.color),g.style.animationDelay=f*.09+"s",g.innerHTML=`<div class="fc-inner"><div class="fc-back" style="--pc:${t.color}"><span>\u2726</span></div>
            <div class="fc-front"><div class="fc-rar">${p.name}</div><div class="fc-fam">${_.name}</div><div class="fc-name">${m.name}</div>
            <div class="fc-text">${Tf(m,d.lv)}</div>
            <div class="fc-tag">${d.isNew?'<b class="new">NEW!</b>':d.lvUp?`<b class="up">LEVEL UP \u2192 ${d.lv}</b>`:"+1 copy"}</div></div></div>`,g.onclick=()=>u(g,d),a.appendChild(g)}),o.style.display=""},420))},o.onclick=()=>{[...a.children].forEach((d,f)=>setTimeout(()=>u(d,e[f]),f*160))},l.onclick=()=>{n.style.display="none",n.innerHTML="",i.audio.play("click"),this.render()}}showResults(t,e,i){let n=this.game,r=this.resultsEl;r.style.display="flex";let a=ui.map(c=>`<div class="rr"><i class="gem ${c}"></i><span>${Mh[c].name}</span><b>+${ge(i[c])}</b>${e&&t.res[c]>=1?`<s>${ge(t.res[c])}</s>`:""}</div>`).join(""),o=Math.floor(t.time/60),l=Math.floor(t.time%60);r.innerHTML=`<div class="res-card ${e?"dead":""}">
      <div class="rc-title">${e?"DEVOURED":"SAFE IN THE DEN"}</div>
      <div class="rc-sub">${e?`Killed by ${Hh(t.cause||"the deep")}. You kept ${Math.round(n.deathKeep*100)}% of your haul.`:"You banked your entire haul."}</div>
      <div class="rc-grid">
        <div class="rc-haul">${a}</div>
        <div class="rc-stats">
          <div><span>Dive time</span><b>${o}:${String(l).padStart(2,"0")}</b></div>
          <div><span>Kills</span><b>${t.kills}</b></div>
          <div><span>Baitfish eaten</span><b>${t.fish}</b></div>
          <div><span>Best chain</span><b>\xD7${t.bestCombo}</b></div>
          <div><span>Parries</span><b>${t.parries}</b></div>
          <div><span>Breaches</span><b>${t.breaches}</b></div>
          <div><span>Caches opened</span><b>${t.caches}</b></div>
          <div class="lv"><span>Level</span><b>${t.startLevel} \u2192 ${n.save.level}</b></div>
          ${t.bossesKilled.length?`<div class="boss"><span>Apex slain</span><b>${t.bossesKilled.map(c=>Be.find(h=>h.id===c).name).join(", ")}</b></div>`:""}
        </div>
      </div>
      <button class="rc-go">CONTINUE</button></div>`,r.querySelector(".rc-go").onclick=()=>{r.style.display="none",n.audio.play("click"),n.enterDen()}}};var Gh=new I(0,1,0),f_={uniforms:{tDiffuse:{value:null},uTime:{value:0},uUnder:{value:1},uHurt:{value:0},uLow:{value:0},uAberr:{value:0},uRes:{value:new ht(1,1)}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",fragmentShader:`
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
    }`},Wh=class{constructor(){this.canvas=document.getElementById("c"),this.save=Mf(),this.offlineSec=bf(this.save),this.quality=this.save.settings.quality||"high";let t=new URLSearchParams(location.search);t.get("q")&&(this.quality=t.get("q")),this.params=t;let e=this.renderer=new Tl({canvas:this.canvas,antialias:this.quality!=="low",powerPreference:"high-performance"});e.toneMapping=ns,e.toneMappingExposure=1.05,this.pxRatio=Math.min(devicePixelRatio,this.quality==="high"?1.5:this.quality==="med"?1.15:.85),e.setPixelRatio(this.pxRatio),this.scene=new Ar,this.scene.fog=new Er(2066088,.011),this.scene.background=new nt(2066088),this.camera=new Ge(68,1,.1,5e3),this.scene.add(this.camera),this.composer=new Cl(e),this.composer.addPass(new Pl(this.scene,this.camera)),this.quality!=="low"&&(this.bloom=new Js(new ht(256,256),.5,.55,.82),this.composer.addPass(this.bloom)),this.final=new Zs(f_),this.composer.addPass(this.final),this.composer.addPass(new Il),this.world=new Ol(this.scene,this.quality),this.fx=new zl(this.scene,this.camera),this.audio=new Hl,this.audio.vol=this.save.settings.vol,this.audio.musicVol=this.save.settings.music,this.input=new Vl(this.canvas),this.ents=new Xl(this),this.player=new Yl(this),this.hud=new Kl(this),this.den=new jl(this),this.refreshStats(!1),this.player.resetForDive(),this.cam={yaw:Math.PI,pitch:-.12,zoom:1,pos:new I(0,-10,-8),forward:new I(0,0,1),right:new I(-1,0,0),trauma:0,look:new I,fov:68},this.time=0,this.timeScale=1,this.hitstopT=0,this.slowT=0,this.slowK=1,this.mode="title",this.run=null,this.deathKeep=.7,this.bankHold=0,this.activeBoss=null,this.lockTarget=null,this.focusTarget=null,this.inDen=!1,this.denOrbit=0,addEventListener("resize",()=>this.resize()),this.resize(),this.setupMenus(),document.getElementById("loading").style.display="none",this.hud.show(!1),this.last=performance.now(),window.__game=this,t.get("mode")==="dive"?this.startDive():t.get("mode")==="den"?this.enterDen():this.showTitle(),requestAnimationFrame(i=>this.frame(i)),setInterval(()=>{this.mode!=="dive"&&ni(this.save)},15e3),addEventListener("beforeunload",()=>ni(this.save))}resize(){let t=innerWidth,e=innerHeight;this.renderer.setSize(t,e,!1),this.composer.setSize(t,e),this.camera.aspect=t/e,this.camera.updateProjectionMatrix(),this.final.uniforms.uRes.value.set(t,e),this.fx.setFog(this.scene.fog.color,this.scene.fog.density,this.pxRatio*e/900)}refreshStats(t=!0){this.stats=Jl(this.save),this.player.setStats(this.stats,t)}setupMenus(){let t=document.getElementById("title");t.addEventListener("click",()=>{this.mode==="title"&&(this.audio.init(),this.audio.setVolume(this.save.settings.vol,this.save.settings.music),t.classList.add("out"),setTimeout(()=>{t.style.display="none"},600),this.save.stats.dives===0?this.startDive():this.enterDen())});let e=document.getElementById("pause");e.addEventListener("click",i=>{let n=i.target.closest("button");n&&(this.audio.play("click"),n.dataset.a==="resume"&&this.setPaused(!1),n.dataset.a==="abandon"&&(this.setPaused(!1),this.endDive(!0,"abandoned dive")))}),e.addEventListener("input",i=>{let n=i.target,r=this.save.settings;n.name==="sens"&&(r.sens=+n.value),n.name==="vol"&&(r.vol=+n.value),n.name==="music"&&(r.music=+n.value),n.name==="invert"&&(r.invertY=n.checked),n.name==="shake"&&(r.shake=+n.value),n.name==="quality"&&(r.quality=n.value,document.getElementById("p-qnote").textContent="Applies after reload"),this.audio.setVolume(r.vol,r.music),ni(this.save)}),addEventListener("keydown",i=>{(i.code==="Escape"||i.code==="KeyP")&&(this.mode==="dive"?this.setPaused(!0):this.mode==="pause"&&this.setPaused(!1)),i.code==="Space"&&this.mode==="den"&&document.getElementById("pack").style.display!=="flex"&&(i.preventDefault(),this.startDive())}),document.addEventListener("pointerlockchange",()=>{!document.pointerLockElement&&this.mode==="dive"&&this.player.alive&&this.setPaused(!0)})}setPaused(t){let e=document.getElementById("pause");if(t){this.mode="pause",this.input.exitLock();let i=this.save.settings;e.style.display="flex",e.querySelector("[name=sens]").value=i.sens,e.querySelector("[name=vol]").value=i.vol,e.querySelector("[name=music]").value=i.music,e.querySelector("[name=invert]").checked=i.invertY,e.querySelector("[name=quality]").value=i.quality,e.querySelector("[name=shake]").value=i.shake}else e.style.display="none",this.mode="dive",this.input.requestLock()}showTitle(){this.mode="title",document.getElementById("title").style.display="flex",this.player.pos.set(30,-9,-40),this.player.dir.set(.3,0,1).normalize()}startDive(){if(this.mode==="dive")return;this.den.show(!1),document.getElementById("results").style.display="none",this.refreshStats(!1),this.ents.resetDive(),this.player.resetForDive(),this.run={res:{protein:0,fat:0,mineral:0,mutagen:0},kills:0,fish:0,bestCombo:0,parries:0,breaches:0,caches:0,time:0,startLevel:this.save.level,bossesKilled:[],leftDen:!1,cause:""},this.save.stats.dives++,this.mode="dive",this.hud.show(!0),this.hud.lastZone=null,this.cam.yaw=Math.atan2(this.player.dir.x,this.player.dir.z),this.cam.pitch=-.15,this.cam.pos.copy(this.player.pos).addScaledVector(this.player.dir,-5),this.input.wantLock=!0,this.input.dragLook=!0,this.input.requestLock(),this.lockTarget=null,this.activeBoss=null,this.save.stats.dives===1?(this.hud.banner("TIDEMAW","You are small. The ocean is not. Eat, grow and survive.","intro"),this.hud.hint("<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> swim \xB7 <kbd>Mouse</kbd> look \xB7 <kbd>Space</kbd>/<kbd>C</kbd> rise / dive",7),this.hud.hint("<kbd>LMB</kbd> bite. Swallow small fish whole and collect the glowing <b>resources</b>",7),this.hud.hint("<kbd>Shift</kbd> burst \xB7 <kbd>Q</kbd> dodge \xB7 Race up through the surface to <b>breach</b>",7),this.hud.hint("Hunger always drains. Keep eating! Barracuda will hunt you, so pick your fights",7),this.hud.hint("<kbd>RMB</kbd> tail whip. Whip an attacker mid-lunge to <b>PARRY</b> it",7),this.hud.hint("<kbd>F</kbd> sonar reveals <b>sunken caches</b>. Come back to the glowing den to bank your haul",8)):this.hud.hint("Banking: return to the den <b>\u2302</b> and hold <kbd>X</kbd>. Dying keeps only 70% of the haul",6)}endDive(t,e){if(!this.run)return;let i=t?this.deathKeep:1,n={};for(let r of ui)n[r]=Math.floor(this.run.res[r]*i),this.save.res[r]+=n[r];this.run.cause=e,t&&this.save.stats.deaths++,this.save.stats.bestCombo=Math.max(this.save.stats.bestCombo,this.run.bestCombo),Zl(this.save,0),ni(this.save),this.mode="results",this.input.wantLock=!1,this.input.exitLock(),this.hud.show(!1),this.den.showResults(this.run,t,n),this.run.done=!0}enterDen(){this.mode="den",this.hud.show(!1),this.input.wantLock=!1,this.input.exitLock(),this.input.dragLook=!0,this.ents.resetDive(),this.refreshStats(!1),this.player.alive=!0,this.player.mesh.visible=!0,this.player.pos.set(8,this.world.denY+5,0),this.den.show(!0),this.audio.intensity=0,this.audio.boss=0}onPlayerDeath(t){this.hud.banner("DEVOURED","by "+t,"death"),this.slowmo(1.2,.3),setTimeout(()=>{(this.mode==="dive"||this.mode==="pause")&&this.endDive(!0,t)},2600)}shake(t){this.cam.trauma=Math.min(1,this.cam.trauma+t*(this.save.settings.shake??1))}hitstop(t){this.hitstopT=Math.max(this.hitstopT,t)}slowmo(t,e){this.slowT=t,this.slowK=e}addXp(t){let e=this.save;e.xp+=t*this.stats.xpMul;let i=or(e),n=!1;for(;e.level<i&&e.xp>=Gn(e.level);)e.xp-=Gn(e.level),e.level++,n=!0;if(e.level>=i&&(e.xp=Math.min(e.xp,Gn(e.level))),n){let r=this.stats;if(this.refreshStats(!0),this.player.heal(this.stats.maxHp*.35),this.player.hunger=Math.min(this.stats.hungerMax,this.player.hunger+25),this.hud.banner("GROWTH \xB7 LEVEL "+e.level,`Health ${ge(r.maxHp)} \u2192 ${ge(this.stats.maxHp)}   Bite ${ge(r.bite)} \u2192 ${ge(this.stats.bite)}   Length ${r.len.toFixed(2)} \u2192 ${this.stats.len.toFixed(2)} m`,"level"),this.audio.play("levelup"),this.fx.shock(this.player.pos,this.player.len*3+3,10481919,.8),this.fx.sparks(this.player.pos,12580607,40,6+this.player.len*2,.25*Math.max(1,this.player.len*.5),1),this.player.growPulse=1,e.level>=i){let a=Be.find(o=>!e.bosses[o.id]);a&&setTimeout(()=>this.hud.banner("EVOLUTION LOCKED",`Defeat ${a.name} to grow beyond level ${i}`,"danger"),3300)}}}dropRewards(t,e){let i=t.sp,n=this.stats,r=Math.pow(1.15,t.lvl-1)*n.resMul,a=Math.pow(t.len/i.len,.8),o=t.boss?25:1,l=i.food*Math.sqrt(a)*(t.boss?4:1),c=t.pos.clone(),h=[];for(let[d,f]of Object.entries(i.drops)){let m=f*r*a*o;d==="mutagen"&&!t.boss&&(m=Math.random()<f?Math.max(1,Math.pow(1.08,t.lvl-1))*n.resMul:0),m>0&&h.push([d,m])}if(t.boss&&h.push(["mutagen",(8+t.lvl*.6)*n.resMul]),e){for(let[d,f]of h)this.run.res[d]+=f;this.feed(l),this.fx.text(c,"DEVOURED","devour",.8);return}let u=h.filter(([d])=>d==="protein").length||h.length;for(let[d,f]of h){let m=xe(Math.round(Math.sqrt(f)*1.2),1,t.boss?30:9),_=d==="protein"||u===h.length;for(let p=0;p<m;p++)this.ents.orbs.spawn(c,d,f/m,_?l/(m*(u||1)):0,t.len)}}feed(t){let e=this.player,i=this.stats;e.hunger=Math.min(i.hungerMax,e.hunger+t*1.5),e.heal(i.maxHp*i.foodHeal*t/8)}onCreatureKilled(t,e){let i=this.run;if(!i)return;i.kills++,this.save.stats.kills++;let n=t.sp.xp*Math.pow(1.22,t.lvl-1)*Math.pow(t.len/t.sp.len,.6)*(t.boss?30:1);this.addXp(n);let r=e&&e.swallow;if(this.dropRewards(t,r),this.fx.blood(t.pos,Math.max(.6,t.len*.7),r?10:26),this.lockTarget===t&&(this.lockTarget=null),t.boss){let a=t.boss;i.bossesKilled.push(a.id);let o=!this.save.bosses[a.id];if(this.save.bosses[a.id]=!0,this.activeBoss=null,this.slowmo(1.5,.25),this.shake(1),this.audio.play("legend"),o){let l=di[vn(this.save)];this.hud.banner("APEX DEFEATED \xB7 "+a.name,`You may now evolve: ${l.name.toUpperCase()} (level cap ${l.cap})`,"boss"),this.refreshStats(!0),this.addXp(0)}else this.hud.banner("APEX DEFEATED",a.name,"boss");ni(this.save)}}eatSchoolFish(t,e,i){let n=t.sp,r=this.stats,a=Math.pow(1.15,t.lvl-1)*r.resMul;this.run.res.protein+=n.drops.protein*a*e,this.run.fish+=e,this.run.kills+=e,this.save.stats.kills+=e,this.feed(n.food*e),this.addXp(n.xp*Math.pow(1.22,t.lvl-1)*e),this.fx.text(i,"+"+e+" FISH","fish",.7),this.player.combo+=e,this.player.comboT=2.2,this.run.bestCombo=Math.max(this.run.bestCombo,this.player.combo)}collectOrb(t,e){this.run.res[t.res]+=t.amt,t.food&&this.feed(t.food),this.audio.play("pickup",{pitch:Math.min(2.2,1+e*.06)})}damageCreature(t,e,i={}){if(!t.alive)return;let n=i.at||t.pos;i.stun&&(t.stun=Math.max(t.stun,i.stun)),t.boss&&(this.activeBoss=t);let r=!!i.swallow;t.hurt(e,{swallow:r},{kb:i.kb}),r||(this.fx.blood(n,Math.max(.5,Math.min(t.len,this.player.len*1.5)*.45),i.src==="thrash"?5:12),this.fx.text(n,ge(Math.max(1,e)),i.crit?"crit":i.src==="thorns"?"thorns":i.src==="storm"?"storm":"",i.crit?1.1:.8),i.crit&&(this.audio.play("crit"),this.fx.sparks(n,16756782,12,5,.2)))}chainLightning(t,e){let i=0;for(let n of this.ents.creatures)i>=2||n===t||!n.alive||n.pos.distanceTo(t.pos)>12||(this.lightning(t.pos,n.pos),this.damageCreature(n,e,{stun:.6,src:"storm"}),i++);i&&this.audio.play("zap")}lightning(t,e){for(let n=0;n<=10;n++){let r=t.clone().lerp(e,n/10).add(new I().randomDirection().multiplyScalar(n&&n<10?.6:0));this.fx.sparks(r,8384767,2,1.5,.35,.3)}}openCache(t){t.opened=!0;let e=this.stats,i=t.lvl,n=Math.pow(1.15,i-1)*e.resMul*(1+e.cachePct),r=[["mineral",6*n],["protein",8*n],["fat",3*n]];Math.random()<.6&&r.push(["mutagen",(1+Math.random()*2)*Math.pow(1.08,i-1)*e.resMul*(1+e.cachePct)]);for(let[a,o]of r){let l=xe(Math.round(Math.sqrt(o)),2,8);for(let c=0;c<l;c++)this.ents.orbs.spawn(t.pos,a,o/l,0,1.5)}this.audio.play("chest"),this.fx.sparks(t.pos,16765802,30,6,.3,1),this.fx.sand(t.pos,1.5),this.hud.toast("SUNKEN CACHE","cache"),this.run.caches++,this.shake(.2)}hitCrystal(t){if(t.hp--,this.audio.play("crit"),this.fx.sparks(t.pos,13073919,16,5,.25,.7),this.shake(.15),t.hp<=0){t.broken=!0,t.mesh.visible=!1;let e=(3+t.lvl*.12)*Math.pow(1.06,t.lvl-1)*this.stats.resMul,i=xe(Math.round(e),3,10);for(let n=0;n<i;n++)this.ents.orbs.spawn(t.pos,"mutagen",e/i,0,1.5);this.hud.toast("MUTAGEN CRYSTAL","crys")}}updateCamera(t,e=!0){let i=this.cam,n=this.input,r=this.player,a=this.save.settings;if(this.mode==="dive"||this.mode==="den"){let m=.0022*a.sens;i.yaw-=n.mdx*m,i.pitch-=n.mdy*m*(a.invertY?-1:1),i.yaw+=((n.key("ArrowLeft")?1:0)-(n.key("ArrowRight")?1:0))*2.2*t,i.pitch+=(n.key("ArrowUp")&&this.mode==="den"?1:0)*0,i.zoom=xe(i.zoom+n.wheel*.08,.55,1.8)}if(this.lockTarget&&this.lockTarget.alive&&this.mode==="dive"){let m=this.lockTarget.pos.clone().sub(r.pos),_=Math.atan2(m.x,m.z),p=Math.atan2(m.y,Math.hypot(m.x,m.z)),g=_-i.yaw;for(;g>Math.PI;)g-=2*Math.PI;for(;g<-Math.PI;)g+=2*Math.PI;i.yaw+=g*(1-Math.exp(-6*t)),i.pitch=Xe(i.pitch,p*.7-.1,5,t)}i.pitch=xe(i.pitch,-1.25,1.05),i.forward.set(Math.sin(i.yaw)*Math.cos(i.pitch),Math.sin(i.pitch),Math.cos(i.yaw)*Math.cos(i.pitch)),i.right.crossVectors(i.forward,Gh).normalize();let o=r.len,l=r.pos.clone().addScaledVector(Gh,o*.35+.3),c=(o*3.3+1.4)*i.zoom,h=l.clone().addScaledVector(i.forward,-c).addScaledVector(Gh,o*.25),u=Gt(h.x,h.z)+.8;h.y<u&&(h.y=u),r.pos.y<0&&!r.airborne?h.y=Math.min(h.y,-.4):h.y>-.4&&h.y<.4&&(h.y=.4),i.pos.lerp(h,1-Math.exp(-(e?12:3)*t)),this.camera.position.copy(i.pos),i.look.copy(l).addScaledVector(i.forward,o*1.5),this.camera.lookAt(i.look),i.trauma=Math.max(0,i.trauma-t*1.6);let d=i.trauma*i.trauma;if(d>0){let m=this.time*40;this.camera.rotateX(Math.sin(m*1.1)*.03*d),this.camera.rotateY(Math.sin(m*.9+1)*.03*d),this.camera.rotateZ(Math.sin(m*1.3+2)*.04*d)}let f=66+(r.boosting?9:0)+(r.buff.frenzy>0?4:0)+Math.min(6,r.len*.15);i.fov=Xe(i.fov,f,4,t),this.camera.fov=i.fov,this.camera.updateProjectionMatrix()}frame(t){requestAnimationFrame(l=>this.frame(l));let e=Math.min(.05,(t-this.last)/1e3);this.last=t;let i=1;this.hitstopT>0&&(this.hitstopT-=e,i=.05),this.slowT>0&&(this.slowT-=e,i=Math.min(i,this.slowK));let n=e*i;this.mode!=="pause"&&(this.time+=n),Zl(this.save,e);let r=this.player;if(this.mode==="dive"){this.run.time+=n,(this.input.hit("Tab")||this.input.mPressed[1])&&(this.lockTarget?this.lockTarget=null:this.lockTarget=this.ents.nearestTarget(r.pos,this.cam.forward,60,.8,null)),this.lockTarget&&(!this.lockTarget.alive||this.lockTarget.pos.distanceTo(r.pos)>80)&&(this.lockTarget=null),this.focusTarget=this.ents.nearestTarget(r.pos,this.cam.forward,30+r.len*2,.45,null);let l=Math.hypot(r.pos.x-mn.x,r.pos.z-mn.z);this.inDen=l<20&&r.pos.y<this.world.denY+18,!this.inDen&&l>30&&(this.run.leftDen=!0),this.inDen&&this.run.leftDen&&this.input.key("KeyX")?(this.bankHold+=e,this.bankHold>=1&&(this.bankHold=0,this.endDive(!1,""))):this.bankHold=0;let c=fi(r.pos.x,r.pos.z);this.currentZone=c,this.zoneHunger=Ei[c].hunger,r.update(n,this.input,this.cam),this.ents.update(n,r);let h=0;for(let u of this.ents.creatures)u.alive&&u.aggro&&u.isHostile()&&u.pos.distanceTo(r.pos)<50&&h++;this.audio.intensity=Xe(this.audio.intensity,Math.min(1,h*.35),1.5,e),this.audio.boss=Xe(this.audio.boss,this.activeBoss&&this.activeBoss.alive&&this.activeBoss.pos.distanceTo(r.pos)<120?1:0,1,e),this.activeBoss&&!this.activeBoss.alive&&(this.activeBoss=null);for(let u of Object.values(this.ents.bosses))u.alive&&u.pos.distanceTo(r.pos)<70&&(this.activeBoss=u);this.updateCamera(n),this.hud.update(e)}else if(this.mode==="den"||this.mode==="results"){this.denOrbit+=e*.35;let l=this.denOrbit,c=7+r.len*1.5,h=this.world.denY+4+r.len*.6+Math.sin(l*1.3)*1.2,u=new I(Math.cos(l)*c,h,Math.sin(l)*c),d=u.clone().sub(r.pos);d.lengthSq()>1e-4&&r.dir.lerp(d.normalize(),1-Math.exp(-3*e)).normalize(),r.pos.lerp(u,1-Math.exp(-2*e)),r.speed=r.stats.speed*.5,r.bend=-.12,r.roll=-.3,r.syncMesh(e),this.input.mouse[0]&&this.mode==="den"?(this.cam.yaw-=this.input.mdx*.005,this.cam.pitch-=this.input.mdy*.004):this.cam.yaw+=e*.05,this.cam.pitch=xe(this.cam.pitch,-.6,.6);let f=c*1.6+10+r.len*2;this.cam.forward.set(Math.sin(this.cam.yaw)*Math.cos(this.cam.pitch),Math.sin(this.cam.pitch),Math.cos(this.cam.yaw)*Math.cos(this.cam.pitch));let m=new I(0,this.world.denY+4+r.len*.5,0);this.cam.pos.copy(m).addScaledVector(this.cam.forward,-f),this.cam.pos.y=Math.max(this.cam.pos.y,Gt(this.cam.pos.x,this.cam.pos.z)+1),this.camera.position.copy(this.cam.pos),this.camera.lookAt(m),this.camera.fov=55,this.camera.updateProjectionMatrix(),this.mode==="den"&&Math.random()<e*2&&this.den.renderLeftLight?.()}else if(this.mode==="title"){let l=this.time*.05;r.pos.set(Math.sin(l)*60,-9+Math.sin(l*3)*2,Math.cos(l)*60),r.dir.set(Math.cos(l),Math.cos(l*3)*.1,-Math.sin(l)).normalize(),r.speed=r.stats.speed,r.bend=.05,r.syncMesh(e),this.camera.position.copy(r.pos).addScaledVector(r.dir,3.5).add(new I(Math.sin(l*2)*3-2.5,.6,2.5)),this.camera.lookAt(r.pos.clone().addScaledVector(r.dir,-.3)),this.camera.fov=50,this.camera.updateProjectionMatrix()}r.growPulse>0&&(r.growPulse-=e*1.5,r.mesh.scale.setScalar(r.len*(1+Math.sin(r.growPulse*Math.PI)*.12))),this.world.update(e,this.time,this.camera,this.scene);let a=this.camera.position.y<0;this.audio.setUnderwater(a),this.audio.ctx&&this.audio.schedule(),this.fx.setFog(this.scene.fog.color,this.scene.fog.density,this.pxRatio*innerHeight/900),this.mode!=="pause"&&this.fx.update(n);let o=this.final.uniforms;o.uTime.value=this.time,o.uUnder.value=a?1:0,o.uHurt.value=this.mode==="dive"?Math.max(this.hud.hurtV*.8,r.hp/r.stats.maxHp<.3?.35:0):0,o.uLow.value=this.mode==="dive"?xe(1-r.hp/r.stats.maxHp/.35,0,1):0,o.uAberr.value=this.hud.hurtV+(r.boosting?.3:0),this.bloom&&(this.bloom.strength=a?.55:.35),this.composer.render(e),this.input.endFrame()}};window.addEventListener("DOMContentLoaded",()=>{try{new Wh}catch(s){console.error(s),document.getElementById("loading").innerHTML="<b>TIDEMAW failed to start</b><br>"+String(s&&s.message||s)+"<br><small>WebGL is required.</small>"}});})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
