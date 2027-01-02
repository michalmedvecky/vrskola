/*The MIT License

Copyright © 2010-2024 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
*/
(()=>{/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */var Mp=0,Uu=1,bp=2;var Hf=1,Uh=2,Ii=3,yi=0,Tn=1,Te=2,tr=0,ds=1,ha=2,Nu=3,Fu=4,Sp=5,wr=100,wp=101,Tp=102,Ap=103,Ep=104,Cp=200,Rp=201,Pp=202,Ip=203,dc=204,pc=205,Lp=206,Dp=207,Up=208,Np=209,Fp=210,Op=211,Bp=212,kp=213,zp=214,mc=0,gc=1,xc=2,xs=3,_c=4,vc=5,yc=6,Mc=7,Xa=0,Lr=1,Vp=2,er=0,Hp=1,Gp=2,Wp=3,Xp=4,qp=5,Yp=6,Zp=7;var Gf=300,_s=301,vs=302,Ks=303,bc=304,qa=306,Ar=1e3,ri=1001,Sc=1002,wn=1003,Jp=1004;var Po=1005;var Nn=1006,Dl=1007;var Di=1008;var Ni=1009,Wf=1010,Xf=1011,$s=1012,Nh=1013,Er=1014,vi=1015,ho=1016,Fh=1017,Oh=1018,ys=1020,qf=35902,Yf=1021,Zf=1022,si=1023,Jf=1024,jf=1025,ps=1026,Ms=1027,Bh=1028,kh=1029,Kf=1030,zh=1031;var Vh=1033,ra=33776,sa=33777,oa=33778,aa=33779,wc=35840,Tc=35841,Ac=35842,Ec=35843,Cc=36196,Rc=37492,Pc=37496,Ic=37808,Lc=37809,Dc=37810,Uc=37811,Nc=37812,Fc=37813,Oc=37814,Bc=37815,kc=37816,zc=37817,Vc=37818,Hc=37819,Gc=37820,Wc=37821,la=36492,Xc=36494,qc=36495,$f=36283,Yc=36284,Zc=36285,Jc=36286;var ua=2300,jc=2301,Ul=2302,Ou=2400,Bu=2401,ku=2402;var jp=3200,Kp=3201;var Hh=0,$p=1,Qi="",Hn="srgb",rr="srgb-linear",Gh="display-p3",Ya="display-p3-linear",fa="linear",ve="srgb",da="rec709",pa="p3";var Jr=7680;var zu=519,Qp=512,t0=513,e0=514,Qf=515,n0=516,i0=517,r0=518,s0=519,Vu=35044;var Hu="300 es",Ui=2e3,ma=2001,nr=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let i=this._listeners;return i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let r=this._listeners[t];if(r!==void 0){let s=r.indexOf(e);s!==-1&&r.splice(s,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let i=this._listeners[t.type];if(i!==void 0){t.target=this;let r=i.slice(0);for(let s=0,o=r.length;s<o;s++)r[s].call(this,t);t.target=null}}},ln=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Gu=1234567,Xs=Math.PI/180,bs=180/Math.PI;function Dr(){let n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(ln[n&255]+ln[n>>8&255]+ln[n>>16&255]+ln[n>>24&255]+"-"+ln[t&255]+ln[t>>8&255]+"-"+ln[t>>16&15|64]+ln[t>>24&255]+"-"+ln[e&63|128]+ln[e>>8&255]+"-"+ln[e>>16&255]+ln[e>>24&255]+ln[i&255]+ln[i>>8&255]+ln[i>>16&255]+ln[i>>24&255]).toLowerCase()}function on(n,t,e){return Math.max(t,Math.min(e,n))}function Wh(n,t){return(n%t+t)%t}function o0(n,t,e,i,r){return i+(n-t)*(r-i)/(e-t)}function a0(n,t,e){return n!==t?(e-n)/(t-n):0}function qs(n,t,e){return(1-e)*n+e*t}function l0(n,t,e,i){return qs(n,t,1-Math.exp(-e*i))}function c0(n,t=1){return t-Math.abs(Wh(n,t*2)-t)}function h0(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*(3-2*n))}function u0(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*n*(n*(n*6-15)+10))}function f0(n,t){return n+Math.floor(Math.random()*(t-n+1))}function d0(n,t){return n+Math.random()*(t-n)}function p0(n){return n*(.5-Math.random())}function m0(n){n!==void 0&&(Gu=n);let t=Gu+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function g0(n){return n*Xs}function x0(n){return n*bs}function _0(n){return(n&n-1)===0&&n!==0}function v0(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function y0(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function M0(n,t,e,i,r){let s=Math.cos,o=Math.sin,a=s(e/2),l=o(e/2),c=s((t+i)/2),h=o((t+i)/2),u=s((t-i)/2),d=o((t-i)/2),f=s((i-t)/2),g=o((i-t)/2);switch(r){case"XYX":n.set(a*h,l*u,l*d,a*c);break;case"YZY":n.set(l*d,a*h,l*u,a*c);break;case"ZXZ":n.set(l*u,l*d,a*h,a*c);break;case"XZX":n.set(a*h,l*g,l*f,a*c);break;case"YXY":n.set(l*f,a*h,l*g,a*c);break;case"ZYZ":n.set(l*g,l*f,a*h,a*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+r)}}function hs(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function mn(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var ui={DEG2RAD:Xs,RAD2DEG:bs,generateUUID:Dr,clamp:on,euclideanModulo:Wh,mapLinear:o0,inverseLerp:a0,lerp:qs,damp:l0,pingpong:c0,smoothstep:h0,smootherstep:u0,randInt:f0,randFloat:d0,randFloatSpread:p0,seededRandom:m0,degToRad:g0,radToDeg:x0,isPowerOfTwo:_0,ceilPowerOfTwo:v0,floorPowerOfTwo:y0,setQuaternionFromProperEuler:M0,normalize:mn,denormalize:hs},dt=class n{constructor(t=0,e=0){n.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6],this.y=r[1]*e+r[4]*i+r[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(on(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),r=Math.sin(e),s=this.x-t.x,o=this.y-t.y;return this.x=s*i-o*r+t.x,this.y=s*r+o*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Kt=class n{constructor(t,e,i,r,s,o,a,l,c){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,r,s,o,a,l,c)}set(t,e,i,r,s,o,a,l,c){let h=this.elements;return h[0]=t,h[1]=r,h[2]=a,h[3]=e,h[4]=s,h[5]=l,h[6]=i,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,r=e.elements,s=this.elements,o=i[0],a=i[3],l=i[6],c=i[1],h=i[4],u=i[7],d=i[2],f=i[5],g=i[8],x=r[0],p=r[3],m=r[6],y=r[1],_=r[4],M=r[7],P=r[2],A=r[5],T=r[8];return s[0]=o*x+a*y+l*P,s[3]=o*p+a*_+l*A,s[6]=o*m+a*M+l*T,s[1]=c*x+h*y+u*P,s[4]=c*p+h*_+u*A,s[7]=c*m+h*M+u*T,s[2]=d*x+f*y+g*P,s[5]=d*p+f*_+g*A,s[8]=d*m+f*M+g*T,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],r=t[2],s=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-i*s*h+i*a*l+r*s*c-r*o*l}invert(){let t=this.elements,e=t[0],i=t[1],r=t[2],s=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=h*o-a*c,d=a*l-h*s,f=c*s-o*l,g=e*u+i*d+r*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/g;return t[0]=u*x,t[1]=(r*c-h*i)*x,t[2]=(a*i-r*o)*x,t[3]=d*x,t[4]=(h*e-r*l)*x,t[5]=(r*s-a*e)*x,t[6]=f*x,t[7]=(i*l-c*e)*x,t[8]=(o*e-i*s)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,r,s,o,a){let l=Math.cos(s),c=Math.sin(s);return this.set(i*l,i*c,-i*(l*o+c*a)+o+t,-r*c,r*l,-r*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Nl.makeScale(t,e)),this}rotate(t){return this.premultiply(Nl.makeRotation(-t)),this}translate(t,e){return this.premultiply(Nl.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let r=0;r<9;r++)if(e[r]!==i[r])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Nl=new Kt;function td(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function ga(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function b0(){let n=ga("canvas");return n.style.display="block",n}var Wu={};function ca(n){n in Wu||(Wu[n]=!0,console.warn(n))}function S0(n,t,e){return new Promise(function(i,r){function s(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:r();break;case n.TIMEOUT_EXPIRED:setTimeout(s,e);break;default:i()}}setTimeout(s,e)})}function w0(n){let t=n.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function T0(n){let t=n.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var Xu=new Kt().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),qu=new Kt().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),Fs={[rr]:{transfer:fa,primaries:da,luminanceCoefficients:[.2126,.7152,.0722],toReference:n=>n,fromReference:n=>n},[Hn]:{transfer:ve,primaries:da,luminanceCoefficients:[.2126,.7152,.0722],toReference:n=>n.convertSRGBToLinear(),fromReference:n=>n.convertLinearToSRGB()},[Ya]:{transfer:fa,primaries:pa,luminanceCoefficients:[.2289,.6917,.0793],toReference:n=>n.applyMatrix3(qu),fromReference:n=>n.applyMatrix3(Xu)},[Gh]:{transfer:ve,primaries:pa,luminanceCoefficients:[.2289,.6917,.0793],toReference:n=>n.convertSRGBToLinear().applyMatrix3(qu),fromReference:n=>n.applyMatrix3(Xu).convertLinearToSRGB()}},A0=new Set([rr,Ya]),ce={enabled:!0,_workingColorSpace:rr,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(n){if(!A0.has(n))throw new Error(`Unsupported working color space, "${n}".`);this._workingColorSpace=n},convert:function(n,t,e){if(this.enabled===!1||t===e||!t||!e)return n;let i=Fs[t].toReference,r=Fs[e].fromReference;return r(i(n))},fromWorkingColorSpace:function(n,t){return this.convert(n,this._workingColorSpace,t)},toWorkingColorSpace:function(n,t){return this.convert(n,t,this._workingColorSpace)},getPrimaries:function(n){return Fs[n].primaries},getTransfer:function(n){return n===Qi?fa:Fs[n].transfer},getLuminanceCoefficients:function(n,t=this._workingColorSpace){return n.fromArray(Fs[t].luminanceCoefficients)}};function ms(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Fl(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var jr,Kc=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{jr===void 0&&(jr=ga("canvas")),jr.width=t.width,jr.height=t.height;let i=jr.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),e=jr}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=ga("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let r=i.getImageData(0,0,t.width,t.height),s=r.data;for(let o=0;o<s.length;o++)s[o]=ms(s[o]/255)*255;return i.putImageData(r,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(ms(e[i]/255)*255):e[i]=ms(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},E0=0,xa=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:E0++}),this.uuid=Dr(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let o=0,a=r.length;o<a;o++)r[o].isDataTexture?s.push(Ol(r[o].image)):s.push(Ol(r[o]))}else s=Ol(r);i.url=s}return e||(t.images[this.uuid]=i),i}};function Ol(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Kc.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var C0=0,xn=class n extends nr{constructor(t=n.DEFAULT_IMAGE,e=n.DEFAULT_MAPPING,i=ri,r=ri,s=Nn,o=Di,a=si,l=Ni,c=n.DEFAULT_ANISOTROPY,h=Qi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:C0++}),this.uuid=Dr(),this.name="",this.source=new xa(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=r,this.magFilter=s,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new dt(0,0),this.repeat=new dt(1,1),this.center=new dt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Kt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Gf)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Ar:t.x=t.x-Math.floor(t.x);break;case ri:t.x=t.x<0?0:1;break;case Sc:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Ar:t.y=t.y-Math.floor(t.y);break;case ri:t.y=t.y<0?0:1;break;case Sc:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};xn.DEFAULT_IMAGE=null;xn.DEFAULT_MAPPING=Gf;xn.DEFAULT_ANISOTROPY=1;var se=class n{constructor(t=0,e=0,i=0,r=1){n.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=r}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,r){return this.x=t,this.y=e,this.z=i,this.w=r,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,r=this.z,s=this.w,o=t.elements;return this.x=o[0]*e+o[4]*i+o[8]*r+o[12]*s,this.y=o[1]*e+o[5]*i+o[9]*r+o[13]*s,this.z=o[2]*e+o[6]*i+o[10]*r+o[14]*s,this.w=o[3]*e+o[7]*i+o[11]*r+o[15]*s,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,r,s,l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],g=l[9],x=l[2],p=l[6],m=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-x)<.01&&Math.abs(g-p)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+x)<.1&&Math.abs(g+p)<.1&&Math.abs(c+f+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let _=(c+1)/2,M=(f+1)/2,P=(m+1)/2,A=(h+d)/4,T=(u+x)/4,I=(g+p)/4;return _>M&&_>P?_<.01?(i=0,r=.707106781,s=.707106781):(i=Math.sqrt(_),r=A/i,s=T/i):M>P?M<.01?(i=.707106781,r=0,s=.707106781):(r=Math.sqrt(M),i=A/r,s=I/r):P<.01?(i=.707106781,r=.707106781,s=0):(s=Math.sqrt(P),i=T/s,r=I/s),this.set(i,r,s,e),this}let y=Math.sqrt((p-g)*(p-g)+(u-x)*(u-x)+(d-h)*(d-h));return Math.abs(y)<.001&&(y=1),this.x=(p-g)/y,this.y=(u-x)/y,this.z=(d-h)/y,this.w=Math.acos((c+f+m-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},$c=class extends nr{constructor(t=1,e=1,i={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new se(0,0,t,e),this.scissorTest=!1,this.viewport=new se(0,0,t,e);let r={width:t,height:e,depth:1};i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Nn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},i);let s=new xn(r,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace);s.flipY=!1,s.generateMipmaps=i.generateMipmaps,s.internalFormat=i.internalFormat,this.textures=[];let o=i.count;for(let a=0;a<o;a++)this.textures[a]=s.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=t,this.textures[r].image.height=e,this.textures[r].image.depth=i;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let i=0,r=t.textures.length;i<r;i++)this.textures[i]=t.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0;let e=Object.assign({},t.texture.image);return this.texture.source=new xa(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},oi=class extends $c{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},_a=class extends xn{constructor(t=null,e=1,i=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:r},this.magFilter=wn,this.minFilter=wn,this.wrapR=ri,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Qc=class extends xn{constructor(t=null,e=1,i=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:r},this.magFilter=wn,this.minFilter=wn,this.wrapR=ri,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var tn=class{constructor(t=0,e=0,i=0,r=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=r}static slerpFlat(t,e,i,r,s,o,a){let l=i[r+0],c=i[r+1],h=i[r+2],u=i[r+3],d=s[o+0],f=s[o+1],g=s[o+2],x=s[o+3];if(a===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(a===1){t[e+0]=d,t[e+1]=f,t[e+2]=g,t[e+3]=x;return}if(u!==x||l!==d||c!==f||h!==g){let p=1-a,m=l*d+c*f+h*g+u*x,y=m>=0?1:-1,_=1-m*m;if(_>Number.EPSILON){let P=Math.sqrt(_),A=Math.atan2(P,m*y);p=Math.sin(p*A)/P,a=Math.sin(a*A)/P}let M=a*y;if(l=l*p+d*M,c=c*p+f*M,h=h*p+g*M,u=u*p+x*M,p===1-a){let P=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=P,c*=P,h*=P,u*=P}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,i,r,s,o){let a=i[r],l=i[r+1],c=i[r+2],h=i[r+3],u=s[o],d=s[o+1],f=s[o+2],g=s[o+3];return t[e]=a*g+h*u+l*f-c*d,t[e+1]=l*g+h*d+c*u-a*f,t[e+2]=c*g+h*f+a*d-l*u,t[e+3]=h*g-a*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,r){return this._x=t,this._y=e,this._z=i,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,r=t._y,s=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(i/2),h=a(r/2),u=a(s/2),d=l(i/2),f=l(r/2),g=l(s/2);switch(o){case"XYZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"YXZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"ZXY":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"ZYX":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"YZX":this._x=d*h*u+c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u-d*f*g;break;case"XZY":this._x=d*h*u-c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u+d*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,r=Math.sin(i);return this._x=t.x*r,this._y=t.y*r,this._z=t.z*r,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],r=e[4],s=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=i+a+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(s-c)*f,this._z=(o-r)*f}else if(i>a&&i>u){let f=2*Math.sqrt(1+i-a-u);this._w=(h-l)/f,this._x=.25*f,this._y=(r+o)/f,this._z=(s+c)/f}else if(a>u){let f=2*Math.sqrt(1+a-i-u);this._w=(s-c)/f,this._x=(r+o)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-i-a);this._w=(o-r)/f,this._x=(s+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<Number.EPSILON?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(on(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let r=Math.min(1,e/i);return this.slerp(t,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,r=t._y,s=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=i*h+o*a+r*c-s*l,this._y=r*h+o*l+s*a-i*c,this._z=s*h+o*c+i*l-r*a,this._w=o*h-i*a-r*l-s*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let i=this._x,r=this._y,s=this._z,o=this._w,a=o*t._w+i*t._x+r*t._y+s*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=i,this._y=r,this._z=s,this;let l=1-a*a;if(l<=Number.EPSILON){let f=1-e;return this._w=f*o+e*this._w,this._x=f*i+e*this._x,this._y=f*r+e*this._y,this._z=f*s+e*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,a),u=Math.sin((1-e)*h)/c,d=Math.sin(e*h)/c;return this._w=o*u+this._w*d,this._x=i*u+this._x*d,this._y=r*u+this._y*d,this._z=s*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),r=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(r*Math.sin(t),r*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},L=class n{constructor(t=0,e=0,i=0){n.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Yu.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Yu.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,r=this.z,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6]*r,this.y=s[1]*e+s[4]*i+s[7]*r,this.z=s[2]*e+s[5]*i+s[8]*r,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,r=this.z,s=t.elements,o=1/(s[3]*e+s[7]*i+s[11]*r+s[15]);return this.x=(s[0]*e+s[4]*i+s[8]*r+s[12])*o,this.y=(s[1]*e+s[5]*i+s[9]*r+s[13])*o,this.z=(s[2]*e+s[6]*i+s[10]*r+s[14])*o,this}applyQuaternion(t){let e=this.x,i=this.y,r=this.z,s=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*r-a*i),h=2*(a*e-s*r),u=2*(s*i-o*e);return this.x=e+l*c+o*u-a*h,this.y=i+l*h+a*c-s*u,this.z=r+l*u+s*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,r=this.z,s=t.elements;return this.x=s[0]*e+s[4]*i+s[8]*r,this.y=s[1]*e+s[5]*i+s[9]*r,this.z=s[2]*e+s[6]*i+s[10]*r,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,r=t.y,s=t.z,o=e.x,a=e.y,l=e.z;return this.x=r*l-s*a,this.y=s*o-i*l,this.z=i*a-r*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Bl.copy(this).projectOnVector(t),this.sub(Bl)}reflect(t){return this.sub(Bl.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(on(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,r=this.z-t.z;return e*e+i*i+r*r}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let r=Math.sin(e)*t;return this.x=r*Math.sin(i),this.y=Math.cos(e)*t,this.z=r*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),r=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=r,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Bl=new L,Yu=new tn,Fi=class{constructor(t=new L(1/0,1/0,1/0),e=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(ti.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(ti.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=ti.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let s=i.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=s.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,ti):ti.fromBufferAttribute(s,o),ti.applyMatrix4(t.matrixWorld),this.expandByPoint(ti);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Io.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Io.copy(i.boundingBox)),Io.applyMatrix4(t.matrixWorld),this.union(Io)}let r=t.children;for(let s=0,o=r.length;s<o;s++)this.expandByObject(r[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,ti),ti.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Os),Lo.subVectors(this.max,Os),Kr.subVectors(t.a,Os),$r.subVectors(t.b,Os),Qr.subVectors(t.c,Os),Yi.subVectors($r,Kr),Zi.subVectors(Qr,$r),xr.subVectors(Kr,Qr);let e=[0,-Yi.z,Yi.y,0,-Zi.z,Zi.y,0,-xr.z,xr.y,Yi.z,0,-Yi.x,Zi.z,0,-Zi.x,xr.z,0,-xr.x,-Yi.y,Yi.x,0,-Zi.y,Zi.x,0,-xr.y,xr.x,0];return!kl(e,Kr,$r,Qr,Lo)||(e=[1,0,0,0,1,0,0,0,1],!kl(e,Kr,$r,Qr,Lo))?!1:(Do.crossVectors(Yi,Zi),e=[Do.x,Do.y,Do.z],kl(e,Kr,$r,Qr,Lo))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,ti).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(ti).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Ai[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Ai[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Ai[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Ai[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Ai[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Ai[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Ai[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Ai[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Ai),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},Ai=[new L,new L,new L,new L,new L,new L,new L,new L],ti=new L,Io=new Fi,Kr=new L,$r=new L,Qr=new L,Yi=new L,Zi=new L,xr=new L,Os=new L,Lo=new L,Do=new L,_r=new L;function kl(n,t,e,i,r){for(let s=0,o=n.length-3;s<=o;s+=3){_r.fromArray(n,s);let a=r.x*Math.abs(_r.x)+r.y*Math.abs(_r.y)+r.z*Math.abs(_r.z),l=t.dot(_r),c=e.dot(_r),h=i.dot(_r);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var R0=new Fi,Bs=new L,zl=new L,ir=class{constructor(t=new L,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):R0.setFromPoints(t).getCenter(i);let r=0;for(let s=0,o=t.length;s<o;s++)r=Math.max(r,i.distanceToSquared(t[s]));return this.radius=Math.sqrt(r),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Bs.subVectors(t,this.center);let e=Bs.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),r=(i-this.radius)*.5;this.center.addScaledVector(Bs,r/i),this.radius+=r}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(zl.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Bs.copy(t.center).add(zl)),this.expandByPoint(Bs.copy(t.center).sub(zl))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},Ei=new L,Vl=new L,Uo=new L,Ji=new L,Hl=new L,No=new L,Gl=new L,va=class{constructor(t=new L,e=new L(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Ei)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Ei.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Ei.copy(this.origin).addScaledVector(this.direction,e),Ei.distanceToSquared(t))}distanceSqToSegment(t,e,i,r){Vl.copy(t).add(e).multiplyScalar(.5),Uo.copy(e).sub(t).normalize(),Ji.copy(this.origin).sub(Vl);let s=t.distanceTo(e)*.5,o=-this.direction.dot(Uo),a=Ji.dot(this.direction),l=-Ji.dot(Uo),c=Ji.lengthSq(),h=Math.abs(1-o*o),u,d,f,g;if(h>0)if(u=o*l-a,d=o*a-l,g=s*h,u>=0)if(d>=-g)if(d<=g){let x=1/h;u*=x,d*=x,f=u*(u+o*d+2*a)+d*(o*u+d+2*l)+c}else d=s,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d=-s,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d<=-g?(u=Math.max(0,-(-o*s+a)),d=u>0?-s:Math.min(Math.max(-s,-l),s),f=-u*u+d*(d+2*l)+c):d<=g?(u=0,d=Math.min(Math.max(-s,-l),s),f=d*(d+2*l)+c):(u=Math.max(0,-(o*s+a)),d=u>0?s:Math.min(Math.max(-s,-l),s),f=-u*u+d*(d+2*l)+c);else d=o>0?-s:s,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(Vl).addScaledVector(Uo,d),f}intersectSphere(t,e){Ei.subVectors(t.center,this.origin);let i=Ei.dot(this.direction),r=Ei.dot(Ei)-i*i,s=t.radius*t.radius;if(r>s)return null;let o=Math.sqrt(s-r),a=i-o,l=i+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,r,s,o,a,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(i=(t.min.x-d.x)*c,r=(t.max.x-d.x)*c):(i=(t.max.x-d.x)*c,r=(t.min.x-d.x)*c),h>=0?(s=(t.min.y-d.y)*h,o=(t.max.y-d.y)*h):(s=(t.max.y-d.y)*h,o=(t.min.y-d.y)*h),i>o||s>r||((s>i||isNaN(i))&&(i=s),(o<r||isNaN(r))&&(r=o),u>=0?(a=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(a=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),i>l||a>r)||((a>i||i!==i)&&(i=a),(l<r||r!==r)&&(r=l),r<0)?null:this.at(i>=0?i:r,e)}intersectsBox(t){return this.intersectBox(t,Ei)!==null}intersectTriangle(t,e,i,r,s){Hl.subVectors(e,t),No.subVectors(i,t),Gl.crossVectors(Hl,No);let o=this.direction.dot(Gl),a;if(o>0){if(r)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Ji.subVectors(this.origin,t);let l=a*this.direction.dot(No.crossVectors(Ji,No));if(l<0)return null;let c=a*this.direction.dot(Hl.cross(Ji));if(c<0||l+c>o)return null;let h=-a*Ji.dot(Gl);return h<0?null:this.at(h/o,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ne=class n{constructor(t,e,i,r,s,o,a,l,c,h,u,d,f,g,x,p){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,r,s,o,a,l,c,h,u,d,f,g,x,p)}set(t,e,i,r,s,o,a,l,c,h,u,d,f,g,x,p){let m=this.elements;return m[0]=t,m[4]=e,m[8]=i,m[12]=r,m[1]=s,m[5]=o,m[9]=a,m[13]=l,m[2]=c,m[6]=h,m[10]=u,m[14]=d,m[3]=f,m[7]=g,m[11]=x,m[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,i=t.elements,r=1/ts.setFromMatrixColumn(t,0).length(),s=1/ts.setFromMatrixColumn(t,1).length(),o=1/ts.setFromMatrixColumn(t,2).length();return e[0]=i[0]*r,e[1]=i[1]*r,e[2]=i[2]*r,e[3]=0,e[4]=i[4]*s,e[5]=i[5]*s,e[6]=i[6]*s,e[7]=0,e[8]=i[8]*o,e[9]=i[9]*o,e[10]=i[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,r=t.y,s=t.z,o=Math.cos(i),a=Math.sin(i),l=Math.cos(r),c=Math.sin(r),h=Math.cos(s),u=Math.sin(s);if(t.order==="XYZ"){let d=o*h,f=o*u,g=a*h,x=a*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+g*c,e[5]=d-x*c,e[9]=-a*l,e[2]=x-d*c,e[6]=g+f*c,e[10]=o*l}else if(t.order==="YXZ"){let d=l*h,f=l*u,g=c*h,x=c*u;e[0]=d+x*a,e[4]=g*a-f,e[8]=o*c,e[1]=o*u,e[5]=o*h,e[9]=-a,e[2]=f*a-g,e[6]=x+d*a,e[10]=o*l}else if(t.order==="ZXY"){let d=l*h,f=l*u,g=c*h,x=c*u;e[0]=d-x*a,e[4]=-o*u,e[8]=g+f*a,e[1]=f+g*a,e[5]=o*h,e[9]=x-d*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){let d=o*h,f=o*u,g=a*h,x=a*u;e[0]=l*h,e[4]=g*c-f,e[8]=d*c+x,e[1]=l*u,e[5]=x*c+d,e[9]=f*c-g,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){let d=o*l,f=o*c,g=a*l,x=a*c;e[0]=l*h,e[4]=x-d*u,e[8]=g*u+f,e[1]=u,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=f*u+g,e[10]=d-x*u}else if(t.order==="XZY"){let d=o*l,f=o*c,g=a*l,x=a*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+x,e[5]=o*h,e[9]=f*u-g,e[2]=g*u-f,e[6]=a*h,e[10]=x*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(P0,t,I0)}lookAt(t,e,i){let r=this.elements;return Dn.subVectors(t,e),Dn.lengthSq()===0&&(Dn.z=1),Dn.normalize(),ji.crossVectors(i,Dn),ji.lengthSq()===0&&(Math.abs(i.z)===1?Dn.x+=1e-4:Dn.z+=1e-4,Dn.normalize(),ji.crossVectors(i,Dn)),ji.normalize(),Fo.crossVectors(Dn,ji),r[0]=ji.x,r[4]=Fo.x,r[8]=Dn.x,r[1]=ji.y,r[5]=Fo.y,r[9]=Dn.y,r[2]=ji.z,r[6]=Fo.z,r[10]=Dn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,r=e.elements,s=this.elements,o=i[0],a=i[4],l=i[8],c=i[12],h=i[1],u=i[5],d=i[9],f=i[13],g=i[2],x=i[6],p=i[10],m=i[14],y=i[3],_=i[7],M=i[11],P=i[15],A=r[0],T=r[4],I=r[8],D=r[12],v=r[1],S=r[5],F=r[9],z=r[13],V=r[2],H=r[6],U=r[10],Q=r[14],G=r[3],it=r[7],gt=r[11],xt=r[15];return s[0]=o*A+a*v+l*V+c*G,s[4]=o*T+a*S+l*H+c*it,s[8]=o*I+a*F+l*U+c*gt,s[12]=o*D+a*z+l*Q+c*xt,s[1]=h*A+u*v+d*V+f*G,s[5]=h*T+u*S+d*H+f*it,s[9]=h*I+u*F+d*U+f*gt,s[13]=h*D+u*z+d*Q+f*xt,s[2]=g*A+x*v+p*V+m*G,s[6]=g*T+x*S+p*H+m*it,s[10]=g*I+x*F+p*U+m*gt,s[14]=g*D+x*z+p*Q+m*xt,s[3]=y*A+_*v+M*V+P*G,s[7]=y*T+_*S+M*H+P*it,s[11]=y*I+_*F+M*U+P*gt,s[15]=y*D+_*z+M*Q+P*xt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],r=t[8],s=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],g=t[3],x=t[7],p=t[11],m=t[15];return g*(+s*l*u-r*c*u-s*a*d+i*c*d+r*a*f-i*l*f)+x*(+e*l*f-e*c*d+s*o*d-r*o*f+r*c*h-s*l*h)+p*(+e*c*u-e*a*f-s*o*u+i*o*f+s*a*h-i*c*h)+m*(-r*a*h-e*l*u+e*a*d+r*o*u-i*o*d+i*l*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let r=this.elements;return t.isVector3?(r[12]=t.x,r[13]=t.y,r[14]=t.z):(r[12]=t,r[13]=e,r[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],r=t[2],s=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],g=t[12],x=t[13],p=t[14],m=t[15],y=u*p*c-x*d*c+x*l*f-a*p*f-u*l*m+a*d*m,_=g*d*c-h*p*c-g*l*f+o*p*f+h*l*m-o*d*m,M=h*x*c-g*u*c+g*a*f-o*x*f-h*a*m+o*u*m,P=g*u*l-h*x*l-g*a*d+o*x*d+h*a*p-o*u*p,A=e*y+i*_+r*M+s*P;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let T=1/A;return t[0]=y*T,t[1]=(x*d*s-u*p*s-x*r*f+i*p*f+u*r*m-i*d*m)*T,t[2]=(a*p*s-x*l*s+x*r*c-i*p*c-a*r*m+i*l*m)*T,t[3]=(u*l*s-a*d*s-u*r*c+i*d*c+a*r*f-i*l*f)*T,t[4]=_*T,t[5]=(h*p*s-g*d*s+g*r*f-e*p*f-h*r*m+e*d*m)*T,t[6]=(g*l*s-o*p*s-g*r*c+e*p*c+o*r*m-e*l*m)*T,t[7]=(o*d*s-h*l*s+h*r*c-e*d*c-o*r*f+e*l*f)*T,t[8]=M*T,t[9]=(g*u*s-h*x*s-g*i*f+e*x*f+h*i*m-e*u*m)*T,t[10]=(o*x*s-g*a*s+g*i*c-e*x*c-o*i*m+e*a*m)*T,t[11]=(h*a*s-o*u*s-h*i*c+e*u*c+o*i*f-e*a*f)*T,t[12]=P*T,t[13]=(h*x*r-g*u*r+g*i*d-e*x*d-h*i*p+e*u*p)*T,t[14]=(g*a*r-o*x*r-g*i*l+e*x*l+o*i*p-e*a*p)*T,t[15]=(o*u*r-h*a*r+h*i*l-e*u*l-o*i*d+e*a*d)*T,this}scale(t){let e=this.elements,i=t.x,r=t.y,s=t.z;return e[0]*=i,e[4]*=r,e[8]*=s,e[1]*=i,e[5]*=r,e[9]*=s,e[2]*=i,e[6]*=r,e[10]*=s,e[3]*=i,e[7]*=r,e[11]*=s,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],r=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,r))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),r=Math.sin(e),s=1-i,o=t.x,a=t.y,l=t.z,c=s*o,h=s*a;return this.set(c*o+i,c*a-r*l,c*l+r*a,0,c*a+r*l,h*a+i,h*l-r*o,0,c*l-r*a,h*l+r*o,s*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,r,s,o){return this.set(1,i,s,0,t,1,o,0,e,r,1,0,0,0,0,1),this}compose(t,e,i){let r=this.elements,s=e._x,o=e._y,a=e._z,l=e._w,c=s+s,h=o+o,u=a+a,d=s*c,f=s*h,g=s*u,x=o*h,p=o*u,m=a*u,y=l*c,_=l*h,M=l*u,P=i.x,A=i.y,T=i.z;return r[0]=(1-(x+m))*P,r[1]=(f+M)*P,r[2]=(g-_)*P,r[3]=0,r[4]=(f-M)*A,r[5]=(1-(d+m))*A,r[6]=(p+y)*A,r[7]=0,r[8]=(g+_)*T,r[9]=(p-y)*T,r[10]=(1-(d+x))*T,r[11]=0,r[12]=t.x,r[13]=t.y,r[14]=t.z,r[15]=1,this}decompose(t,e,i){let r=this.elements,s=ts.set(r[0],r[1],r[2]).length(),o=ts.set(r[4],r[5],r[6]).length(),a=ts.set(r[8],r[9],r[10]).length();this.determinant()<0&&(s=-s),t.x=r[12],t.y=r[13],t.z=r[14],ei.copy(this);let c=1/s,h=1/o,u=1/a;return ei.elements[0]*=c,ei.elements[1]*=c,ei.elements[2]*=c,ei.elements[4]*=h,ei.elements[5]*=h,ei.elements[6]*=h,ei.elements[8]*=u,ei.elements[9]*=u,ei.elements[10]*=u,e.setFromRotationMatrix(ei),i.x=s,i.y=o,i.z=a,this}makePerspective(t,e,i,r,s,o,a=Ui){let l=this.elements,c=2*s/(e-t),h=2*s/(i-r),u=(e+t)/(e-t),d=(i+r)/(i-r),f,g;if(a===Ui)f=-(o+s)/(o-s),g=-2*o*s/(o-s);else if(a===ma)f=-o/(o-s),g=-o*s/(o-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,i,r,s,o,a=Ui){let l=this.elements,c=1/(e-t),h=1/(i-r),u=1/(o-s),d=(e+t)*c,f=(i+r)*h,g,x;if(a===Ui)g=(o+s)*u,x=-2*u;else if(a===ma)g=s*u,x=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-d,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-f,l[2]=0,l[6]=0,l[10]=x,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let r=0;r<16;r++)if(e[r]!==i[r])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}},ts=new L,ei=new ne,P0=new L(0,0,0),I0=new L(1,1,1),ji=new L,Fo=new L,Dn=new L,Zu=new ne,Ju=new tn,_n=class n{constructor(t=0,e=0,i=0,r=n.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=r}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,r=this._order){return this._x=t,this._y=e,this._z=i,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let r=t.elements,s=r[0],o=r[4],a=r[8],l=r[1],c=r[5],h=r[9],u=r[2],d=r[6],f=r[10];switch(e){case"XYZ":this._y=Math.asin(on(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,s)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-on(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(on(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-on(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(on(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-on(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,s)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Zu.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Zu,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Ju.setFromEuler(this),this.setFromQuaternion(Ju,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};_n.DEFAULT_ORDER="XYZ";var ya=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},L0=0,ju=new L,es=new tn,Ci=new ne,Oo=new L,ks=new L,D0=new L,U0=new tn,Ku=new L(1,0,0),$u=new L(0,1,0),Qu=new L(0,0,1),tf={type:"added"},N0={type:"removed"},ns={type:"childadded",child:null},Wl={type:"childremoved",child:null},Fe=class n extends nr{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:L0++}),this.uuid=Dr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let t=new L,e=new _n,i=new tn,r=new L(1,1,1);function s(){i.setFromEuler(e,!1)}function o(){e.setFromQuaternion(i,void 0,!1)}e._onChange(s),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new ne},normalMatrix:{value:new Kt}}),this.matrix=new ne,this.matrixWorld=new ne,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ya,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return es.setFromAxisAngle(t,e),this.quaternion.multiply(es),this}rotateOnWorldAxis(t,e){return es.setFromAxisAngle(t,e),this.quaternion.premultiply(es),this}rotateX(t){return this.rotateOnAxis(Ku,t)}rotateY(t){return this.rotateOnAxis($u,t)}rotateZ(t){return this.rotateOnAxis(Qu,t)}translateOnAxis(t,e){return ju.copy(t).applyQuaternion(this.quaternion),this.position.add(ju.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Ku,t)}translateY(t){return this.translateOnAxis($u,t)}translateZ(t){return this.translateOnAxis(Qu,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Ci.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Oo.copy(t):Oo.set(t,e,i);let r=this.parent;this.updateWorldMatrix(!0,!1),ks.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ci.lookAt(ks,Oo,this.up):Ci.lookAt(Oo,ks,this.up),this.quaternion.setFromRotationMatrix(Ci),r&&(Ci.extractRotation(r.matrixWorld),es.setFromRotationMatrix(Ci),this.quaternion.premultiply(es.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(tf),ns.child=t,this.dispatchEvent(ns),ns.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(N0),Wl.child=t,this.dispatchEvent(Wl),Wl.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Ci.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Ci.multiply(t.parent.matrixWorld)),t.applyMatrix4(Ci),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(tf),ns.child=t,this.dispatchEvent(ns),ns.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,r=this.children.length;i<r;i++){let o=this.children[i].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let r=this.children;for(let s=0,o=r.length;s<o;s++)r[s].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ks,t,D0),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ks,U0,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let i=0,r=e.length;i<r;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,r=e.length;i<r;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,r=e.length;i<r;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let r=this.children;for(let s=0,o=r.length;s<o;s++)r[s].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let r={};r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.visibility=this._visibility,r.active=this._active,r.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.geometryCount=this._geometryCount,r.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(r.boundingSphere={center:r.boundingSphere.center.toArray(),radius:r.boundingSphere.radius}),this.boundingBox!==null&&(r.boundingBox={min:r.boundingBox.min.toArray(),max:r.boundingBox.max.toArray()}));function s(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];s(t.shapes,u)}else s(t.shapes,l)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(s(t.materials,this.material[l]));r.material=a}else r.material=s(t.materials,this.material);if(this.children.length>0){r.children=[];for(let a=0;a<this.children.length;a++)r.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){r.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];r.animations.push(s(t.animations,l))}}if(e){let a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),u=o(t.shapes),d=o(t.skeletons),f=o(t.animations),g=o(t.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),d.length>0&&(i.skeletons=d),f.length>0&&(i.animations=f),g.length>0&&(i.nodes=g)}return i.object=r,i;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let r=t.children[i];this.add(r.clone())}return this}};Fe.DEFAULT_UP=new L(0,1,0);Fe.DEFAULT_MATRIX_AUTO_UPDATE=!0;Fe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ni=new L,Ri=new L,Xl=new L,Pi=new L,is=new L,rs=new L,ef=new L,ql=new L,Yl=new L,Zl=new L,Jl=new se,jl=new se,Kl=new se,Li=class n{constructor(t=new L,e=new L,i=new L){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,r){r.subVectors(i,e),ni.subVectors(t,e),r.cross(ni);let s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(t,e,i,r,s){ni.subVectors(r,e),Ri.subVectors(i,e),Xl.subVectors(t,e);let o=ni.dot(ni),a=ni.dot(Ri),l=ni.dot(Xl),c=Ri.dot(Ri),h=Ri.dot(Xl),u=o*c-a*a;if(u===0)return s.set(0,0,0),null;let d=1/u,f=(c*l-a*h)*d,g=(o*h-a*l)*d;return s.set(1-f-g,g,f)}static containsPoint(t,e,i,r){return this.getBarycoord(t,e,i,r,Pi)===null?!1:Pi.x>=0&&Pi.y>=0&&Pi.x+Pi.y<=1}static getInterpolation(t,e,i,r,s,o,a,l){return this.getBarycoord(t,e,i,r,Pi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,Pi.x),l.addScaledVector(o,Pi.y),l.addScaledVector(a,Pi.z),l)}static getInterpolatedAttribute(t,e,i,r,s,o){return Jl.setScalar(0),jl.setScalar(0),Kl.setScalar(0),Jl.fromBufferAttribute(t,e),jl.fromBufferAttribute(t,i),Kl.fromBufferAttribute(t,r),o.setScalar(0),o.addScaledVector(Jl,s.x),o.addScaledVector(jl,s.y),o.addScaledVector(Kl,s.z),o}static isFrontFacing(t,e,i,r){return ni.subVectors(i,e),Ri.subVectors(t,e),ni.cross(Ri).dot(r)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,r){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[r]),this}setFromAttributeAndIndices(t,e,i,r){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,r),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return ni.subVectors(this.c,this.b),Ri.subVectors(this.a,this.b),ni.cross(Ri).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return n.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return n.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,r,s){return n.getInterpolation(t,this.a,this.b,this.c,e,i,r,s)}containsPoint(t){return n.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return n.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,r=this.b,s=this.c,o,a;is.subVectors(r,i),rs.subVectors(s,i),ql.subVectors(t,i);let l=is.dot(ql),c=rs.dot(ql);if(l<=0&&c<=0)return e.copy(i);Yl.subVectors(t,r);let h=is.dot(Yl),u=rs.dot(Yl);if(h>=0&&u<=h)return e.copy(r);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return o=l/(l-h),e.copy(i).addScaledVector(is,o);Zl.subVectors(t,s);let f=is.dot(Zl),g=rs.dot(Zl);if(g>=0&&f<=g)return e.copy(s);let x=f*c-l*g;if(x<=0&&c>=0&&g<=0)return a=c/(c-g),e.copy(i).addScaledVector(rs,a);let p=h*g-f*u;if(p<=0&&u-h>=0&&f-g>=0)return ef.subVectors(s,r),a=(u-h)/(u-h+(f-g)),e.copy(r).addScaledVector(ef,a);let m=1/(p+x+d);return o=x*m,a=d*m,e.copy(i).addScaledVector(is,o).addScaledVector(rs,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},ed={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ki={h:0,s:0,l:0},Bo={h:0,s:0,l:0};function $l(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}var Rt=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let r=t;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Hn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ce.toWorkingColorSpace(this,e),this}setRGB(t,e,i,r=ce.workingColorSpace){return this.r=t,this.g=e,this.b=i,ce.toWorkingColorSpace(this,r),this}setHSL(t,e,i,r=ce.workingColorSpace){if(t=Wh(t,1),e=on(e,0,1),i=on(i,0,1),e===0)this.r=this.g=this.b=i;else{let s=i<=.5?i*(1+e):i+e-i*e,o=2*i-s;this.r=$l(o,s,t+1/3),this.g=$l(o,s,t),this.b=$l(o,s,t-1/3)}return ce.toWorkingColorSpace(this,r),this}setStyle(t,e=Hn){function i(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(t)){let s,o=r[1],a=r[2];switch(o){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,e);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(t)){let s=r[1],o=s.length;if(o===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(s,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Hn){let i=ed[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=ms(t.r),this.g=ms(t.g),this.b=ms(t.b),this}copyLinearToSRGB(t){return this.r=Fl(t.r),this.g=Fl(t.g),this.b=Fl(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Hn){return ce.fromWorkingColorSpace(cn.copy(this),t),Math.round(on(cn.r*255,0,255))*65536+Math.round(on(cn.g*255,0,255))*256+Math.round(on(cn.b*255,0,255))}getHexString(t=Hn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ce.workingColorSpace){ce.fromWorkingColorSpace(cn.copy(this),e);let i=cn.r,r=cn.g,s=cn.b,o=Math.max(i,r,s),a=Math.min(i,r,s),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case i:l=(r-s)/u+(r<s?6:0);break;case r:l=(s-i)/u+2;break;case s:l=(i-r)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=ce.workingColorSpace){return ce.fromWorkingColorSpace(cn.copy(this),e),t.r=cn.r,t.g=cn.g,t.b=cn.b,t}getStyle(t=Hn){ce.fromWorkingColorSpace(cn.copy(this),t);let e=cn.r,i=cn.g,r=cn.b;return t!==Hn?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(r*255)})`}offsetHSL(t,e,i){return this.getHSL(Ki),this.setHSL(Ki.h+t,Ki.s+e,Ki.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Ki),t.getHSL(Bo);let i=qs(Ki.h,Bo.h,e),r=qs(Ki.s,Bo.s,e),s=qs(Ki.l,Bo.l,e);return this.setHSL(i,r,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,r=this.b,s=t.elements;return this.r=s[0]*e+s[3]*i+s[6]*r,this.g=s[1]*e+s[4]*i+s[7]*r,this.b=s[2]*e+s[5]*i+s[8]*r,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},cn=new Rt;Rt.NAMES=ed;var F0=0,Oi=class extends nr{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:F0++}),this.uuid=Dr(),this.name="",this.type="Material",this.blending=ds,this.side=yi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=dc,this.blendDst=pc,this.blendEquation=wr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Rt(0,0,0),this.blendAlpha=0,this.depthFunc=xs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=zu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Jr,this.stencilZFail=Jr,this.stencilZPass=Jr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let r=this[e];if(r===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(i):r&&r.isVector3&&i&&i.isVector3?r.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==ds&&(i.blending=this.blending),this.side!==yi&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==dc&&(i.blendSrc=this.blendSrc),this.blendDst!==pc&&(i.blendDst=this.blendDst),this.blendEquation!==wr&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==xs&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==zu&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Jr&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Jr&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Jr&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function r(s){let o=[];for(let a in s){let l=s[a];delete l.metadata,o.push(l)}return o}if(e){let s=r(t.textures),o=r(t.images);s.length>0&&(i.textures=s),o.length>0&&(i.images=o)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let r=e.length;i=new Array(r);for(let s=0;s!==r;++s)i[s]=e[s].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},ai=class extends Oi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Rt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new _n,this.combine=Xa,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Ve=new L,ko=new dt,an=class{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=Vu,this.updateRanges=[],this.gpuType=vi,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[t+r]=e.array[i+r];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)ko.fromBufferAttribute(this,e),ko.applyMatrix3(t),this.setXY(e,ko.x,ko.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Ve.fromBufferAttribute(this,e),Ve.applyMatrix3(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Ve.fromBufferAttribute(this,e),Ve.applyMatrix4(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ve.fromBufferAttribute(this,e),Ve.applyNormalMatrix(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ve.fromBufferAttribute(this,e),Ve.transformDirection(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=hs(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=mn(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=hs(e,this.array)),e}setX(t,e){return this.normalized&&(e=mn(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=hs(e,this.array)),e}setY(t,e){return this.normalized&&(e=mn(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=hs(e,this.array)),e}setZ(t,e){return this.normalized&&(e=mn(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=hs(e,this.array)),e}setW(t,e){return this.normalized&&(e=mn(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=mn(e,this.array),i=mn(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,r){return t*=this.itemSize,this.normalized&&(e=mn(e,this.array),i=mn(i,this.array),r=mn(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=r,this}setXYZW(t,e,i,r,s){return t*=this.itemSize,this.normalized&&(e=mn(e,this.array),i=mn(i,this.array),r=mn(r,this.array),s=mn(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=r,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Vu&&(t.usage=this.usage),t}};var Ma=class extends an{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var ba=class extends an{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var $t=class extends an{constructor(t,e,i){super(new Float32Array(t),e,i)}},O0=0,Vn=new ne,Ql=new Fe,ss=new L,Un=new Fi,zs=new Fi,Qe=new L,de=class n extends nr{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:O0++}),this.uuid=Dr(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(td(t)?ba:Ma)(t,1):this.index=t,this}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let s=new Kt().getNormalMatrix(t);i.applyNormalMatrix(s),i.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(t),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Vn.makeRotationFromQuaternion(t),this.applyMatrix4(Vn),this}rotateX(t){return Vn.makeRotationX(t),this.applyMatrix4(Vn),this}rotateY(t){return Vn.makeRotationY(t),this.applyMatrix4(Vn),this}rotateZ(t){return Vn.makeRotationZ(t),this.applyMatrix4(Vn),this}translate(t,e,i){return Vn.makeTranslation(t,e,i),this.applyMatrix4(Vn),this}scale(t,e,i){return Vn.makeScale(t,e,i),this.applyMatrix4(Vn),this}lookAt(t){return Ql.lookAt(t),Ql.updateMatrix(),this.applyMatrix4(Ql.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ss).negate(),this.translate(ss.x,ss.y,ss.z),this}setFromPoints(t){let e=[];for(let i=0,r=t.length;i<r;i++){let s=t[i];e.push(s.x,s.y,s.z||0)}return this.setAttribute("position",new $t(e,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Fi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,r=e.length;i<r;i++){let s=e[i];Un.setFromBufferAttribute(s),this.morphTargetsRelative?(Qe.addVectors(this.boundingBox.min,Un.min),this.boundingBox.expandByPoint(Qe),Qe.addVectors(this.boundingBox.max,Un.max),this.boundingBox.expandByPoint(Qe)):(this.boundingBox.expandByPoint(Un.min),this.boundingBox.expandByPoint(Un.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ir);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(t){let i=this.boundingSphere.center;if(Un.setFromBufferAttribute(t),e)for(let s=0,o=e.length;s<o;s++){let a=e[s];zs.setFromBufferAttribute(a),this.morphTargetsRelative?(Qe.addVectors(Un.min,zs.min),Un.expandByPoint(Qe),Qe.addVectors(Un.max,zs.max),Un.expandByPoint(Qe)):(Un.expandByPoint(zs.min),Un.expandByPoint(zs.max))}Un.getCenter(i);let r=0;for(let s=0,o=t.count;s<o;s++)Qe.fromBufferAttribute(t,s),r=Math.max(r,i.distanceToSquared(Qe));if(e)for(let s=0,o=e.length;s<o;s++){let a=e[s],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)Qe.fromBufferAttribute(a,c),l&&(ss.fromBufferAttribute(t,c),Qe.add(ss)),r=Math.max(r,i.distanceToSquared(Qe))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,r=e.normal,s=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new an(new Float32Array(4*i.count),4));let o=this.getAttribute("tangent"),a=[],l=[];for(let I=0;I<i.count;I++)a[I]=new L,l[I]=new L;let c=new L,h=new L,u=new L,d=new dt,f=new dt,g=new dt,x=new L,p=new L;function m(I,D,v){c.fromBufferAttribute(i,I),h.fromBufferAttribute(i,D),u.fromBufferAttribute(i,v),d.fromBufferAttribute(s,I),f.fromBufferAttribute(s,D),g.fromBufferAttribute(s,v),h.sub(c),u.sub(c),f.sub(d),g.sub(d);let S=1/(f.x*g.y-g.x*f.y);isFinite(S)&&(x.copy(h).multiplyScalar(g.y).addScaledVector(u,-f.y).multiplyScalar(S),p.copy(u).multiplyScalar(f.x).addScaledVector(h,-g.x).multiplyScalar(S),a[I].add(x),a[D].add(x),a[v].add(x),l[I].add(p),l[D].add(p),l[v].add(p))}let y=this.groups;y.length===0&&(y=[{start:0,count:t.count}]);for(let I=0,D=y.length;I<D;++I){let v=y[I],S=v.start,F=v.count;for(let z=S,V=S+F;z<V;z+=3)m(t.getX(z+0),t.getX(z+1),t.getX(z+2))}let _=new L,M=new L,P=new L,A=new L;function T(I){P.fromBufferAttribute(r,I),A.copy(P);let D=a[I];_.copy(D),_.sub(P.multiplyScalar(P.dot(D))).normalize(),M.crossVectors(A,D);let S=M.dot(l[I])<0?-1:1;o.setXYZW(I,_.x,_.y,_.z,S)}for(let I=0,D=y.length;I<D;++I){let v=y[I],S=v.start,F=v.count;for(let z=S,V=S+F;z<V;z+=3)T(t.getX(z+0)),T(t.getX(z+1)),T(t.getX(z+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new an(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let d=0,f=i.count;d<f;d++)i.setXYZ(d,0,0,0);let r=new L,s=new L,o=new L,a=new L,l=new L,c=new L,h=new L,u=new L;if(t)for(let d=0,f=t.count;d<f;d+=3){let g=t.getX(d+0),x=t.getX(d+1),p=t.getX(d+2);r.fromBufferAttribute(e,g),s.fromBufferAttribute(e,x),o.fromBufferAttribute(e,p),h.subVectors(o,s),u.subVectors(r,s),h.cross(u),a.fromBufferAttribute(i,g),l.fromBufferAttribute(i,x),c.fromBufferAttribute(i,p),a.add(h),l.add(h),c.add(h),i.setXYZ(g,a.x,a.y,a.z),i.setXYZ(x,l.x,l.y,l.z),i.setXYZ(p,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)r.fromBufferAttribute(e,d+0),s.fromBufferAttribute(e,d+1),o.fromBufferAttribute(e,d+2),h.subVectors(o,s),u.subVectors(r,s),h.cross(u),i.setXYZ(d+0,h.x,h.y,h.z),i.setXYZ(d+1,h.x,h.y,h.z),i.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Qe.fromBufferAttribute(t,e),Qe.normalize(),t.setXYZ(e,Qe.x,Qe.y,Qe.z)}toNonIndexed(){function t(a,l){let c=a.array,h=a.itemSize,u=a.normalized,d=new c.constructor(l.length*h),f=0,g=0;for(let x=0,p=l.length;x<p;x++){a.isInterleavedBufferAttribute?f=l[x]*a.data.stride+a.offset:f=l[x]*h;for(let m=0;m<h;m++)d[g++]=c[f++]}return new an(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new n,i=this.index.array,r=this.attributes;for(let a in r){let l=r[a],c=t(l,i);e.setAttribute(a,c)}let s=this.morphAttributes;for(let a in s){let l=[],c=s[a];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=t(d,i);l.push(f)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let l in i){let c=i[l];t.data.attributes[l]=c.toJSON(t.data)}let r={},s=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(r[l]=h,s=!0)}s&&(t.data.morphAttributes=r,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone(e));let r=t.attributes;for(let c in r){let h=r[c];this.setAttribute(c,h.clone(e))}let s=t.morphAttributes;for(let c in s){let h=[],u=s[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,h=o.length;c<h;c++){let u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},nf=new ne,vr=new va,zo=new ir,rf=new L,Vo=new L,Ho=new L,Go=new L,tc=new L,Wo=new L,sf=new L,Xo=new L,re=class extends Fe{constructor(t=new de,e=new ai){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let r=e[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=r.length;s<o;s++){let a=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}getVertexPosition(t,e){let i=this.geometry,r=i.attributes.position,s=i.morphAttributes.position,o=i.morphTargetsRelative;e.fromBufferAttribute(r,t);let a=this.morphTargetInfluences;if(s&&a){Wo.set(0,0,0);for(let l=0,c=s.length;l<c;l++){let h=a[l],u=s[l];h!==0&&(tc.fromBufferAttribute(u,t),o?Wo.addScaledVector(tc,h):Wo.addScaledVector(tc.sub(e),h))}e.add(Wo)}return e}raycast(t,e){let i=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),zo.copy(i.boundingSphere),zo.applyMatrix4(s),vr.copy(t.ray).recast(t.near),!(zo.containsPoint(vr.origin)===!1&&(vr.intersectSphere(zo,rf)===null||vr.origin.distanceToSquared(rf)>(t.far-t.near)**2))&&(nf.copy(s).invert(),vr.copy(t.ray).applyMatrix4(nf),!(i.boundingBox!==null&&vr.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,vr)))}_computeIntersections(t,e,i){let r,s=this.geometry,o=this.material,a=s.index,l=s.attributes.position,c=s.attributes.uv,h=s.attributes.uv1,u=s.attributes.normal,d=s.groups,f=s.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,x=d.length;g<x;g++){let p=d[g],m=o[p.materialIndex],y=Math.max(p.start,f.start),_=Math.min(a.count,Math.min(p.start+p.count,f.start+f.count));for(let M=y,P=_;M<P;M+=3){let A=a.getX(M),T=a.getX(M+1),I=a.getX(M+2);r=qo(this,m,t,i,c,h,u,A,T,I),r&&(r.faceIndex=Math.floor(M/3),r.face.materialIndex=p.materialIndex,e.push(r))}}else{let g=Math.max(0,f.start),x=Math.min(a.count,f.start+f.count);for(let p=g,m=x;p<m;p+=3){let y=a.getX(p),_=a.getX(p+1),M=a.getX(p+2);r=qo(this,o,t,i,c,h,u,y,_,M),r&&(r.faceIndex=Math.floor(p/3),e.push(r))}}else if(l!==void 0)if(Array.isArray(o))for(let g=0,x=d.length;g<x;g++){let p=d[g],m=o[p.materialIndex],y=Math.max(p.start,f.start),_=Math.min(l.count,Math.min(p.start+p.count,f.start+f.count));for(let M=y,P=_;M<P;M+=3){let A=M,T=M+1,I=M+2;r=qo(this,m,t,i,c,h,u,A,T,I),r&&(r.faceIndex=Math.floor(M/3),r.face.materialIndex=p.materialIndex,e.push(r))}}else{let g=Math.max(0,f.start),x=Math.min(l.count,f.start+f.count);for(let p=g,m=x;p<m;p+=3){let y=p,_=p+1,M=p+2;r=qo(this,o,t,i,c,h,u,y,_,M),r&&(r.faceIndex=Math.floor(p/3),e.push(r))}}}};function B0(n,t,e,i,r,s,o,a){let l;if(t.side===Tn?l=i.intersectTriangle(o,s,r,!0,a):l=i.intersectTriangle(r,s,o,t.side===yi,a),l===null)return null;Xo.copy(a),Xo.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(Xo);return c<e.near||c>e.far?null:{distance:c,point:Xo.clone(),object:n}}function qo(n,t,e,i,r,s,o,a,l,c){n.getVertexPosition(a,Vo),n.getVertexPosition(l,Ho),n.getVertexPosition(c,Go);let h=B0(n,t,e,i,Vo,Ho,Go,sf);if(h){let u=new L;Li.getBarycoord(sf,Vo,Ho,Go,u),r&&(h.uv=Li.getInterpolatedAttribute(r,a,l,c,u,new dt)),s&&(h.uv1=Li.getInterpolatedAttribute(s,a,l,c,u,new dt)),o&&(h.normal=Li.getInterpolatedAttribute(o,a,l,c,u,new L),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let d={a,b:l,c,normal:new L,materialIndex:0};Li.getNormal(Vo,Ho,Go,d.normal),h.face=d,h.barycoord=u}return h}var li=class n extends de{constructor(t=1,e=1,i=1,r=1,s=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:r,heightSegments:s,depthSegments:o};let a=this;r=Math.floor(r),s=Math.floor(s),o=Math.floor(o);let l=[],c=[],h=[],u=[],d=0,f=0;g("z","y","x",-1,-1,i,e,t,o,s,0),g("z","y","x",1,-1,i,e,-t,o,s,1),g("x","z","y",1,1,t,i,e,r,o,2),g("x","z","y",1,-1,t,i,-e,r,o,3),g("x","y","z",1,-1,t,e,i,r,s,4),g("x","y","z",-1,-1,t,e,-i,r,s,5),this.setIndex(l),this.setAttribute("position",new $t(c,3)),this.setAttribute("normal",new $t(h,3)),this.setAttribute("uv",new $t(u,2));function g(x,p,m,y,_,M,P,A,T,I,D){let v=M/T,S=P/I,F=M/2,z=P/2,V=A/2,H=T+1,U=I+1,Q=0,G=0,it=new L;for(let gt=0;gt<U;gt++){let xt=gt*S-z;for(let Lt=0;Lt<H;Lt++){let Zt=Lt*v-F;it[x]=Zt*y,it[p]=xt*_,it[m]=V,c.push(it.x,it.y,it.z),it[x]=0,it[p]=0,it[m]=A>0?1:-1,h.push(it.x,it.y,it.z),u.push(Lt/T),u.push(1-gt/I),Q+=1}}for(let gt=0;gt<I;gt++)for(let xt=0;xt<T;xt++){let Lt=d+xt+H*gt,Zt=d+xt+H*(gt+1),J=d+(xt+1)+H*(gt+1),rt=d+(xt+1)+H*gt;l.push(Lt,Zt,rt),l.push(Zt,J,rt),G+=6}a.addGroup(f,G,D),f+=G,d+=Q}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function Ss(n){let t={};for(let e in n){t[e]={};for(let i in n[e]){let r=n[e][i];r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)?r.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=r.clone():Array.isArray(r)?t[e][i]=r.slice():t[e][i]=r}}return t}function gn(n){let t={};for(let e=0;e<n.length;e++){let i=Ss(n[e]);for(let r in i)t[r]=i[r]}return t}function k0(n){let t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function nd(n){let t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ce.workingColorSpace}var Za={clone:Ss,merge:gn},z0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,V0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Gn=class extends Oi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=z0,this.fragmentShader=V0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Ss(t.uniforms),this.uniformsGroups=k0(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let r in this.uniforms){let o=this.uniforms[r].value;o&&o.isTexture?e.uniforms[r]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[r]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[r]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[r]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[r]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[r]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[r]={type:"m4",value:o.toArray()}:e.uniforms[r]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let r in this.extensions)this.extensions[r]===!0&&(i[r]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}},Sa=class extends Fe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ne,this.projectionMatrix=new ne,this.projectionMatrixInverse=new ne,this.coordinateSystem=Ui}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},$i=new L,of=new dt,af=new dt,Ze=class extends Sa{constructor(t=50,e=1,i=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=r,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=bs*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Xs*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return bs*2*Math.atan(Math.tan(Xs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){$i.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set($i.x,$i.y).multiplyScalar(-t/$i.z),$i.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set($i.x,$i.y).multiplyScalar(-t/$i.z)}getViewSize(t,e){return this.getViewBounds(t,of,af),e.subVectors(af,of)}setViewOffset(t,e,i,r,s,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Xs*.5*this.fov)/this.zoom,i=2*e,r=this.aspect*i,s=-.5*r,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;s+=o.offsetX*r/l,e-=o.offsetY*i/c,r*=o.width/l,i*=o.height/c}let a=this.filmOffset;a!==0&&(s+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,e,e-i,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},os=-90,as=1,th=class extends Fe{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new Ze(os,as,t,e);r.layers=this.layers,this.add(r);let s=new Ze(os,as,t,e);s.layers=this.layers,this.add(s);let o=new Ze(os,as,t,e);o.layers=this.layers,this.add(o);let a=new Ze(os,as,t,e);a.layers=this.layers,this.add(a);let l=new Ze(os,as,t,e);l.layers=this.layers,this.add(l);let c=new Ze(os,as,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,r,s,o,a,l]=e;for(let c of e)this.remove(c);if(t===Ui)i.up.set(0,1,0),i.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===ma)i.up.set(0,-1,0),i.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:r}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[s,o,a,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;let x=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,r),t.render(e,s),t.setRenderTarget(i,1,r),t.render(e,o),t.setRenderTarget(i,2,r),t.render(e,a),t.setRenderTarget(i,3,r),t.render(e,l),t.setRenderTarget(i,4,r),t.render(e,c),i.texture.generateMipmaps=x,t.setRenderTarget(i,5,r),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=g,i.texture.needsPMREMUpdate=!0}},wa=class extends xn{constructor(t,e,i,r,s,o,a,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:_s,super(t,e,i,r,s,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},eh=class extends oi{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},r=[i,i,i,i,i,i];this.texture=new wa(r,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:Nn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new li(5,5,5),s=new Gn({name:"CubemapFromEquirect",uniforms:Ss(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Tn,blending:tr});s.uniforms.tEquirect.value=e;let o=new re(r,s),a=e.minFilter;return e.minFilter===Di&&(e.minFilter=Nn),new th(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,i,r){let s=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,i,r);t.setRenderTarget(s)}},ec=new L,H0=new L,G0=new Kt,ii=class{constructor(t=new L(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,r){return this.normal.set(t,e,i),this.constant=r,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let r=ec.subVectors(i,e).cross(H0.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(r,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let i=t.delta(ec),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let s=-(t.start.dot(this.normal)+this.constant)/r;return s<0||s>1?null:e.copy(t.start).addScaledVector(i,s)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||G0.getNormalMatrix(t),r=this.coplanarPoint(ec).applyMatrix4(t),s=this.normal.applyMatrix3(i).normalize();return this.constant=-r.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},yr=new ir,Yo=new L,Qs=class{constructor(t=new ii,e=new ii,i=new ii,r=new ii,s=new ii,o=new ii){this.planes=[t,e,i,r,s,o]}set(t,e,i,r,s,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(i),a[3].copy(r),a[4].copy(s),a[5].copy(o),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Ui){let i=this.planes,r=t.elements,s=r[0],o=r[1],a=r[2],l=r[3],c=r[4],h=r[5],u=r[6],d=r[7],f=r[8],g=r[9],x=r[10],p=r[11],m=r[12],y=r[13],_=r[14],M=r[15];if(i[0].setComponents(l-s,d-c,p-f,M-m).normalize(),i[1].setComponents(l+s,d+c,p+f,M+m).normalize(),i[2].setComponents(l+o,d+h,p+g,M+y).normalize(),i[3].setComponents(l-o,d-h,p-g,M-y).normalize(),i[4].setComponents(l-a,d-u,p-x,M-_).normalize(),e===Ui)i[5].setComponents(l+a,d+u,p+x,M+_).normalize();else if(e===ma)i[5].setComponents(a,u,x,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),yr.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),yr.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(yr)}intersectsSprite(t){return yr.center.set(0,0,0),yr.radius=.7071067811865476,yr.applyMatrix4(t.matrixWorld),this.intersectsSphere(yr)}intersectsSphere(t){let e=this.planes,i=t.center,r=-t.radius;for(let s=0;s<6;s++)if(e[s].distanceToPoint(i)<r)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let r=e[i];if(Yo.x=r.normal.x>0?t.max.x:t.min.x,Yo.y=r.normal.y>0?t.max.y:t.min.y,Yo.z=r.normal.z>0?t.max.z:t.min.z,r.distanceToPoint(Yo)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function id(){let n=null,t=!1,e=null,i=null;function r(s,o){e(s,o),i=n.requestAnimationFrame(r)}return{start:function(){t!==!0&&e!==null&&(i=n.requestAnimationFrame(r),t=!0)},stop:function(){n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(s){e=s},setContext:function(s){n=s}}}function W0(n){let t=new WeakMap;function e(a,l){let c=a.array,h=a.usage,u=c.byteLength,d=n.createBuffer();n.bindBuffer(l,d),n.bufferData(l,c,h),a.onUploadCallback();let f;if(c instanceof Float32Array)f=n.FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?f=n.HALF_FLOAT:f=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=n.SHORT;else if(c instanceof Uint32Array)f=n.UNSIGNED_INT;else if(c instanceof Int32Array)f=n.INT;else if(c instanceof Int8Array)f=n.BYTE;else if(c instanceof Uint8Array)f=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function i(a,l,c){let h=l.array,u=l.updateRanges;if(n.bindBuffer(c,a),u.length===0)n.bufferSubData(c,0,h);else{u.sort((f,g)=>f.start-g.start);let d=0;for(let f=1;f<u.length;f++){let g=u[d],x=u[f];x.start<=g.start+g.count+1?g.count=Math.max(g.count,x.start+x.count-g.start):(++d,u[d]=x)}u.length=d+1;for(let f=0,g=u.length;f<g;f++){let x=u[f];n.bufferSubData(c,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function r(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function s(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=t.get(a);l&&(n.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,a,l),c.version=a.version}}return{get:r,remove:s,update:o}}var en=class n extends de{constructor(t=1,e=1,i=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:r};let s=t/2,o=e/2,a=Math.floor(i),l=Math.floor(r),c=a+1,h=l+1,u=t/a,d=e/l,f=[],g=[],x=[],p=[];for(let m=0;m<h;m++){let y=m*d-o;for(let _=0;_<c;_++){let M=_*u-s;g.push(M,-y,0),x.push(0,0,1),p.push(_/a),p.push(1-m/l)}}for(let m=0;m<l;m++)for(let y=0;y<a;y++){let _=y+c*m,M=y+c*(m+1),P=y+1+c*(m+1),A=y+1+c*m;f.push(_,M,A),f.push(M,P,A)}this.setIndex(f),this.setAttribute("position",new $t(g,3)),this.setAttribute("normal",new $t(x,3)),this.setAttribute("uv",new $t(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.widthSegments,t.heightSegments)}},X0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,q0=`#ifdef USE_ALPHAHASH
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
#endif`,Y0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Z0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,J0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,j0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,K0=`#ifdef USE_AOMAP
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
#endif`,$0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Q0=`#ifdef USE_BATCHING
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
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,tm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,em=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,nm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,im=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,rm=`#ifdef USE_IRIDESCENCE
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
#endif`,sm=`#ifdef USE_BUMPMAP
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
#endif`,om=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,am=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,lm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,cm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,hm=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,um=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,fm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,dm=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,pm=`#define PI 3.141592653589793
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
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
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
} // validated`,mm=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,gm=`vec3 transformedNormal = objectNormal;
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
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,xm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,_m=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,vm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,ym=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Mm="gl_FragColor = linearToOutputTexel( gl_FragColor );",bm=`
const mat3 LINEAR_SRGB_TO_LINEAR_DISPLAY_P3 = mat3(
	vec3( 0.8224621, 0.177538, 0.0 ),
	vec3( 0.0331941, 0.9668058, 0.0 ),
	vec3( 0.0170827, 0.0723974, 0.9105199 )
);
const mat3 LINEAR_DISPLAY_P3_TO_LINEAR_SRGB = mat3(
	vec3( 1.2249401, - 0.2249404, 0.0 ),
	vec3( - 0.0420569, 1.0420571, 0.0 ),
	vec3( - 0.0196376, - 0.0786361, 1.0982735 )
);
vec4 LinearSRGBToLinearDisplayP3( in vec4 value ) {
	return vec4( value.rgb * LINEAR_SRGB_TO_LINEAR_DISPLAY_P3, value.a );
}
vec4 LinearDisplayP3ToLinearSRGB( in vec4 value ) {
	return vec4( value.rgb * LINEAR_DISPLAY_P3_TO_LINEAR_SRGB, value.a );
}
vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Sm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,wm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif

#endif`,Tm=`#ifdef USE_ENVMAP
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
#endif`,Am=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS

		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Em=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Cm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Rm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Pm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Im=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Lm=`#ifdef USE_GRADIENTMAP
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
}`,Dm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Um=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Nm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Fm=`uniform bool receiveShadow;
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
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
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
#endif`,Om=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Bm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,km=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,zm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Vm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Hm=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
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
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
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
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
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
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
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
#endif`,Gm=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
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
		vec3 iridescenceF0;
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
		float v = 0.5 / ( gv + gl );
		return saturate(v);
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
		float roughness = material.clearcoatRoughness;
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
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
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
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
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
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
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
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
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
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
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
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Wm=`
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
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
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
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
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
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Xm=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,qm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Ym=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Zm=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Jm=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,jm=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Km=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );

	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,$m=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Qm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,tg=`#if defined( USE_POINTS_UV )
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
#endif`,eg=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,ng=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,ig=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,rg=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,sg=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,og=`#ifdef USE_MORPHTARGETS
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
#endif`,ag=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,lg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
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
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,cg=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,hg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,ug=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,fg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,dg=`#ifdef USE_NORMALMAP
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
#endif`,pg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,mg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,gg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,xg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,_g=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,vg=`vec3 packNormalToRGB( const in vec3 normal ) {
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
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,yg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Mg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,bg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Sg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,wg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Tg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Ag=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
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
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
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
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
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
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;

		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Eg=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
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
#endif`,Cg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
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
#endif`,Rg=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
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
	#if NUM_POINT_LIGHT_SHADOWS > 0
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
}`,Pg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Ig=`#ifdef USE_SKINNING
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
#endif`,Lg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Dg=`#ifdef USE_SKINNING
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
#endif`,Ug=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Ng=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Fg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Og=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Bg=`#ifdef USE_TRANSMISSION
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
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,kg=`#ifdef USE_TRANSMISSION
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
#endif`,zg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Vg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Hg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Gg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Wg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Xg=`uniform sampler2D t2D;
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
}`,qg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Yg=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Zg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Jg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jg=`#include <common>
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
}`,Kg=`#if DEPTH_PACKING == 3200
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
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,$g=`#define DISTANCE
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
}`,Qg=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,t1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,e1=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,n1=`uniform float scale;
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
}`,i1=`uniform vec3 diffuse;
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
}`,r1=`#include <common>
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
}`,s1=`uniform vec3 diffuse;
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
}`,o1=`#define LAMBERT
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
}`,a1=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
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
}`,l1=`#define MATCAP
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
}`,c1=`#define MATCAP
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
}`,h1=`#define NORMAL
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
}`,u1=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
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
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,f1=`#define PHONG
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
}`,d1=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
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
}`,p1=`#define STANDARD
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
}`,m1=`#define STANDARD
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
#ifdef USE_DISPERSION
	uniform float dispersion;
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
#include <packing>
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
#include <cube_uv_reflection_fragment>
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
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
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
}`,g1=`#define TOON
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
}`,x1=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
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
}`,_1=`uniform float size;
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
}`,v1=`uniform vec3 diffuse;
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
}`,y1=`#include <common>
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
}`,M1=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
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
}`,b1=`uniform float rotation;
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
}`,S1=`uniform vec3 diffuse;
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
}`,jt={alphahash_fragment:X0,alphahash_pars_fragment:q0,alphamap_fragment:Y0,alphamap_pars_fragment:Z0,alphatest_fragment:J0,alphatest_pars_fragment:j0,aomap_fragment:K0,aomap_pars_fragment:$0,batching_pars_vertex:Q0,batching_vertex:tm,begin_vertex:em,beginnormal_vertex:nm,bsdfs:im,iridescence_fragment:rm,bumpmap_pars_fragment:sm,clipping_planes_fragment:om,clipping_planes_pars_fragment:am,clipping_planes_pars_vertex:lm,clipping_planes_vertex:cm,color_fragment:hm,color_pars_fragment:um,color_pars_vertex:fm,color_vertex:dm,common:pm,cube_uv_reflection_fragment:mm,defaultnormal_vertex:gm,displacementmap_pars_vertex:xm,displacementmap_vertex:_m,emissivemap_fragment:vm,emissivemap_pars_fragment:ym,colorspace_fragment:Mm,colorspace_pars_fragment:bm,envmap_fragment:Sm,envmap_common_pars_fragment:wm,envmap_pars_fragment:Tm,envmap_pars_vertex:Am,envmap_physical_pars_fragment:Om,envmap_vertex:Em,fog_vertex:Cm,fog_pars_vertex:Rm,fog_fragment:Pm,fog_pars_fragment:Im,gradientmap_pars_fragment:Lm,lightmap_pars_fragment:Dm,lights_lambert_fragment:Um,lights_lambert_pars_fragment:Nm,lights_pars_begin:Fm,lights_toon_fragment:Bm,lights_toon_pars_fragment:km,lights_phong_fragment:zm,lights_phong_pars_fragment:Vm,lights_physical_fragment:Hm,lights_physical_pars_fragment:Gm,lights_fragment_begin:Wm,lights_fragment_maps:Xm,lights_fragment_end:qm,logdepthbuf_fragment:Ym,logdepthbuf_pars_fragment:Zm,logdepthbuf_pars_vertex:Jm,logdepthbuf_vertex:jm,map_fragment:Km,map_pars_fragment:$m,map_particle_fragment:Qm,map_particle_pars_fragment:tg,metalnessmap_fragment:eg,metalnessmap_pars_fragment:ng,morphinstance_vertex:ig,morphcolor_vertex:rg,morphnormal_vertex:sg,morphtarget_pars_vertex:og,morphtarget_vertex:ag,normal_fragment_begin:lg,normal_fragment_maps:cg,normal_pars_fragment:hg,normal_pars_vertex:ug,normal_vertex:fg,normalmap_pars_fragment:dg,clearcoat_normal_fragment_begin:pg,clearcoat_normal_fragment_maps:mg,clearcoat_pars_fragment:gg,iridescence_pars_fragment:xg,opaque_fragment:_g,packing:vg,premultiplied_alpha_fragment:yg,project_vertex:Mg,dithering_fragment:bg,dithering_pars_fragment:Sg,roughnessmap_fragment:wg,roughnessmap_pars_fragment:Tg,shadowmap_pars_fragment:Ag,shadowmap_pars_vertex:Eg,shadowmap_vertex:Cg,shadowmask_pars_fragment:Rg,skinbase_vertex:Pg,skinning_pars_vertex:Ig,skinning_vertex:Lg,skinnormal_vertex:Dg,specularmap_fragment:Ug,specularmap_pars_fragment:Ng,tonemapping_fragment:Fg,tonemapping_pars_fragment:Og,transmission_fragment:Bg,transmission_pars_fragment:kg,uv_pars_fragment:zg,uv_pars_vertex:Vg,uv_vertex:Hg,worldpos_vertex:Gg,background_vert:Wg,background_frag:Xg,backgroundCube_vert:qg,backgroundCube_frag:Yg,cube_vert:Zg,cube_frag:Jg,depth_vert:jg,depth_frag:Kg,distanceRGBA_vert:$g,distanceRGBA_frag:Qg,equirect_vert:t1,equirect_frag:e1,linedashed_vert:n1,linedashed_frag:i1,meshbasic_vert:r1,meshbasic_frag:s1,meshlambert_vert:o1,meshlambert_frag:a1,meshmatcap_vert:l1,meshmatcap_frag:c1,meshnormal_vert:h1,meshnormal_frag:u1,meshphong_vert:f1,meshphong_frag:d1,meshphysical_vert:p1,meshphysical_frag:m1,meshtoon_vert:g1,meshtoon_frag:x1,points_vert:_1,points_frag:v1,shadow_vert:y1,shadow_frag:M1,sprite_vert:b1,sprite_frag:S1},mt={common:{diffuse:{value:new Rt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Kt},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Kt}},envmap:{envMap:{value:null},envMapRotation:{value:new Kt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Kt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Kt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Kt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Kt},normalScale:{value:new dt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Kt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Kt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Kt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Kt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Rt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Rt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0},uvTransform:{value:new Kt}},sprite:{diffuse:{value:new Rt(16777215)},opacity:{value:1},center:{value:new dt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Kt},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0}}},_i={basic:{uniforms:gn([mt.common,mt.specularmap,mt.envmap,mt.aomap,mt.lightmap,mt.fog]),vertexShader:jt.meshbasic_vert,fragmentShader:jt.meshbasic_frag},lambert:{uniforms:gn([mt.common,mt.specularmap,mt.envmap,mt.aomap,mt.lightmap,mt.emissivemap,mt.bumpmap,mt.normalmap,mt.displacementmap,mt.fog,mt.lights,{emissive:{value:new Rt(0)}}]),vertexShader:jt.meshlambert_vert,fragmentShader:jt.meshlambert_frag},phong:{uniforms:gn([mt.common,mt.specularmap,mt.envmap,mt.aomap,mt.lightmap,mt.emissivemap,mt.bumpmap,mt.normalmap,mt.displacementmap,mt.fog,mt.lights,{emissive:{value:new Rt(0)},specular:{value:new Rt(1118481)},shininess:{value:30}}]),vertexShader:jt.meshphong_vert,fragmentShader:jt.meshphong_frag},standard:{uniforms:gn([mt.common,mt.envmap,mt.aomap,mt.lightmap,mt.emissivemap,mt.bumpmap,mt.normalmap,mt.displacementmap,mt.roughnessmap,mt.metalnessmap,mt.fog,mt.lights,{emissive:{value:new Rt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:jt.meshphysical_vert,fragmentShader:jt.meshphysical_frag},toon:{uniforms:gn([mt.common,mt.aomap,mt.lightmap,mt.emissivemap,mt.bumpmap,mt.normalmap,mt.displacementmap,mt.gradientmap,mt.fog,mt.lights,{emissive:{value:new Rt(0)}}]),vertexShader:jt.meshtoon_vert,fragmentShader:jt.meshtoon_frag},matcap:{uniforms:gn([mt.common,mt.bumpmap,mt.normalmap,mt.displacementmap,mt.fog,{matcap:{value:null}}]),vertexShader:jt.meshmatcap_vert,fragmentShader:jt.meshmatcap_frag},points:{uniforms:gn([mt.points,mt.fog]),vertexShader:jt.points_vert,fragmentShader:jt.points_frag},dashed:{uniforms:gn([mt.common,mt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:jt.linedashed_vert,fragmentShader:jt.linedashed_frag},depth:{uniforms:gn([mt.common,mt.displacementmap]),vertexShader:jt.depth_vert,fragmentShader:jt.depth_frag},normal:{uniforms:gn([mt.common,mt.bumpmap,mt.normalmap,mt.displacementmap,{opacity:{value:1}}]),vertexShader:jt.meshnormal_vert,fragmentShader:jt.meshnormal_frag},sprite:{uniforms:gn([mt.sprite,mt.fog]),vertexShader:jt.sprite_vert,fragmentShader:jt.sprite_frag},background:{uniforms:{uvTransform:{value:new Kt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:jt.background_vert,fragmentShader:jt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Kt}},vertexShader:jt.backgroundCube_vert,fragmentShader:jt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:jt.cube_vert,fragmentShader:jt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:jt.equirect_vert,fragmentShader:jt.equirect_frag},distanceRGBA:{uniforms:gn([mt.common,mt.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:jt.distanceRGBA_vert,fragmentShader:jt.distanceRGBA_frag},shadow:{uniforms:gn([mt.lights,mt.fog,{color:{value:new Rt(0)},opacity:{value:1}}]),vertexShader:jt.shadow_vert,fragmentShader:jt.shadow_frag}};_i.physical={uniforms:gn([_i.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Kt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Kt},clearcoatNormalScale:{value:new dt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Kt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Kt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Kt},sheen:{value:0},sheenColor:{value:new Rt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Kt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Kt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Kt},transmissionSamplerSize:{value:new dt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Kt},attenuationDistance:{value:0},attenuationColor:{value:new Rt(0)},specularColor:{value:new Rt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Kt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Kt},anisotropyVector:{value:new dt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Kt}}]),vertexShader:jt.meshphysical_vert,fragmentShader:jt.meshphysical_frag};var Zo={r:0,b:0,g:0},Mr=new _n,w1=new ne;function T1(n,t,e,i,r,s,o){let a=new Rt(0),l=s===!0?0:1,c,h,u=null,d=0,f=null;function g(y){let _=y.isScene===!0?y.background:null;return _&&_.isTexture&&(_=(y.backgroundBlurriness>0?e:t).get(_)),_}function x(y){let _=!1,M=g(y);M===null?m(a,l):M&&M.isColor&&(m(M,1),_=!0);let P=n.xr.getEnvironmentBlendMode();P==="additive"?i.buffers.color.setClear(0,0,0,1,o):P==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,o),(n.autoClear||_)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function p(y,_){let M=g(_);M&&(M.isCubeTexture||M.mapping===qa)?(h===void 0&&(h=new re(new li(1,1,1),new Gn({name:"BackgroundCubeMaterial",uniforms:Ss(_i.backgroundCube.uniforms),vertexShader:_i.backgroundCube.vertexShader,fragmentShader:_i.backgroundCube.fragmentShader,side:Tn,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(P,A,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(h)),Mr.copy(_.backgroundRotation),Mr.x*=-1,Mr.y*=-1,Mr.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(Mr.y*=-1,Mr.z*=-1),h.material.uniforms.envMap.value=M,h.material.uniforms.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(w1.makeRotationFromEuler(Mr)),h.material.toneMapped=ce.getTransfer(M.colorSpace)!==ve,(u!==M||d!==M.version||f!==n.toneMapping)&&(h.material.needsUpdate=!0,u=M,d=M.version,f=n.toneMapping),h.layers.enableAll(),y.unshift(h,h.geometry,h.material,0,0,null)):M&&M.isTexture&&(c===void 0&&(c=new re(new en(2,2),new Gn({name:"BackgroundMaterial",uniforms:Ss(_i.background.uniforms),vertexShader:_i.background.vertexShader,fragmentShader:_i.background.fragmentShader,side:yi,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=M,c.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,c.material.toneMapped=ce.getTransfer(M.colorSpace)!==ve,M.matrixAutoUpdate===!0&&M.updateMatrix(),c.material.uniforms.uvTransform.value.copy(M.matrix),(u!==M||d!==M.version||f!==n.toneMapping)&&(c.material.needsUpdate=!0,u=M,d=M.version,f=n.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function m(y,_){y.getRGB(Zo,nd(n)),i.buffers.color.setClear(Zo.r,Zo.g,Zo.b,_,o)}return{getClearColor:function(){return a},setClearColor:function(y,_=1){a.set(y),l=_,m(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(y){l=y,m(a,l)},render:x,addToRenderList:p}}function A1(n,t){let e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},r=d(null),s=r,o=!1;function a(v,S,F,z,V){let H=!1,U=u(z,F,S);s!==U&&(s=U,c(s.object)),H=f(v,z,F,V),H&&g(v,z,F,V),V!==null&&t.update(V,n.ELEMENT_ARRAY_BUFFER),(H||o)&&(o=!1,M(v,S,F,z),V!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(V).buffer))}function l(){return n.createVertexArray()}function c(v){return n.bindVertexArray(v)}function h(v){return n.deleteVertexArray(v)}function u(v,S,F){let z=F.wireframe===!0,V=i[v.id];V===void 0&&(V={},i[v.id]=V);let H=V[S.id];H===void 0&&(H={},V[S.id]=H);let U=H[z];return U===void 0&&(U=d(l()),H[z]=U),U}function d(v){let S=[],F=[],z=[];for(let V=0;V<e;V++)S[V]=0,F[V]=0,z[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:S,enabledAttributes:F,attributeDivisors:z,object:v,attributes:{},index:null}}function f(v,S,F,z){let V=s.attributes,H=S.attributes,U=0,Q=F.getAttributes();for(let G in Q)if(Q[G].location>=0){let gt=V[G],xt=H[G];if(xt===void 0&&(G==="instanceMatrix"&&v.instanceMatrix&&(xt=v.instanceMatrix),G==="instanceColor"&&v.instanceColor&&(xt=v.instanceColor)),gt===void 0||gt.attribute!==xt||xt&&gt.data!==xt.data)return!0;U++}return s.attributesNum!==U||s.index!==z}function g(v,S,F,z){let V={},H=S.attributes,U=0,Q=F.getAttributes();for(let G in Q)if(Q[G].location>=0){let gt=H[G];gt===void 0&&(G==="instanceMatrix"&&v.instanceMatrix&&(gt=v.instanceMatrix),G==="instanceColor"&&v.instanceColor&&(gt=v.instanceColor));let xt={};xt.attribute=gt,gt&&gt.data&&(xt.data=gt.data),V[G]=xt,U++}s.attributes=V,s.attributesNum=U,s.index=z}function x(){let v=s.newAttributes;for(let S=0,F=v.length;S<F;S++)v[S]=0}function p(v){m(v,0)}function m(v,S){let F=s.newAttributes,z=s.enabledAttributes,V=s.attributeDivisors;F[v]=1,z[v]===0&&(n.enableVertexAttribArray(v),z[v]=1),V[v]!==S&&(n.vertexAttribDivisor(v,S),V[v]=S)}function y(){let v=s.newAttributes,S=s.enabledAttributes;for(let F=0,z=S.length;F<z;F++)S[F]!==v[F]&&(n.disableVertexAttribArray(F),S[F]=0)}function _(v,S,F,z,V,H,U){U===!0?n.vertexAttribIPointer(v,S,F,V,H):n.vertexAttribPointer(v,S,F,z,V,H)}function M(v,S,F,z){x();let V=z.attributes,H=F.getAttributes(),U=S.defaultAttributeValues;for(let Q in H){let G=H[Q];if(G.location>=0){let it=V[Q];if(it===void 0&&(Q==="instanceMatrix"&&v.instanceMatrix&&(it=v.instanceMatrix),Q==="instanceColor"&&v.instanceColor&&(it=v.instanceColor)),it!==void 0){let gt=it.normalized,xt=it.itemSize,Lt=t.get(it);if(Lt===void 0)continue;let Zt=Lt.buffer,J=Lt.type,rt=Lt.bytesPerElement,wt=J===n.INT||J===n.UNSIGNED_INT||it.gpuType===Nh;if(it.isInterleavedBufferAttribute){let ut=it.data,Bt=ut.stride,kt=it.offset;if(ut.isInstancedInterleavedBuffer){for(let zt=0;zt<G.locationSize;zt++)m(G.location+zt,ut.meshPerAttribute);v.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=ut.meshPerAttribute*ut.count)}else for(let zt=0;zt<G.locationSize;zt++)p(G.location+zt);n.bindBuffer(n.ARRAY_BUFFER,Zt);for(let zt=0;zt<G.locationSize;zt++)_(G.location+zt,xt/G.locationSize,J,gt,Bt*rt,(kt+xt/G.locationSize*zt)*rt,wt)}else{if(it.isInstancedBufferAttribute){for(let ut=0;ut<G.locationSize;ut++)m(G.location+ut,it.meshPerAttribute);v.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=it.meshPerAttribute*it.count)}else for(let ut=0;ut<G.locationSize;ut++)p(G.location+ut);n.bindBuffer(n.ARRAY_BUFFER,Zt);for(let ut=0;ut<G.locationSize;ut++)_(G.location+ut,xt/G.locationSize,J,gt,xt*rt,xt/G.locationSize*ut*rt,wt)}}else if(U!==void 0){let gt=U[Q];if(gt!==void 0)switch(gt.length){case 2:n.vertexAttrib2fv(G.location,gt);break;case 3:n.vertexAttrib3fv(G.location,gt);break;case 4:n.vertexAttrib4fv(G.location,gt);break;default:n.vertexAttrib1fv(G.location,gt)}}}}y()}function P(){I();for(let v in i){let S=i[v];for(let F in S){let z=S[F];for(let V in z)h(z[V].object),delete z[V];delete S[F]}delete i[v]}}function A(v){if(i[v.id]===void 0)return;let S=i[v.id];for(let F in S){let z=S[F];for(let V in z)h(z[V].object),delete z[V];delete S[F]}delete i[v.id]}function T(v){for(let S in i){let F=i[S];if(F[v.id]===void 0)continue;let z=F[v.id];for(let V in z)h(z[V].object),delete z[V];delete F[v.id]}}function I(){D(),o=!0,s!==r&&(s=r,c(s.object))}function D(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:a,reset:I,resetDefaultState:D,dispose:P,releaseStatesOfGeometry:A,releaseStatesOfProgram:T,initAttributes:x,enableAttribute:p,disableUnusedAttributes:y}}function E1(n,t,e){let i;function r(c){i=c}function s(c,h){n.drawArrays(i,c,h),e.update(h,i,1)}function o(c,h,u){u!==0&&(n.drawArraysInstanced(i,c,h,u),e.update(h,i,u))}function a(c,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,h,0,u);let f=0;for(let g=0;g<u;g++)f+=h[g];e.update(f,i,1)}function l(c,h,u,d){if(u===0)return;let f=t.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<c.length;g++)o(c[g],h[g],d[g]);else{f.multiDrawArraysInstancedWEBGL(i,c,0,h,0,d,0,u);let g=0;for(let x=0;x<u;x++)g+=h[x];for(let x=0;x<d.length;x++)e.update(g,i,d[x])}}this.setMode=r,this.render=s,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function C1(n,t,e,i){let r;function s(){if(r!==void 0)return r;if(t.has("EXT_texture_filter_anisotropic")===!0){let T=t.get("EXT_texture_filter_anisotropic");r=n.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function o(T){return!(T!==si&&i.convert(T)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(T){let I=T===ho&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(T!==Ni&&i.convert(T)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==vi&&!I)}function l(T){if(T==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=e.logarithmicDepthBuffer===!0,d=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control");if(d===!0){let T=t.get("EXT_clip_control");T.clipControlEXT(T.LOWER_LEFT_EXT,T.ZERO_TO_ONE_EXT)}let f=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_TEXTURE_SIZE),p=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),m=n.getParameter(n.MAX_VERTEX_ATTRIBS),y=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),_=n.getParameter(n.MAX_VARYING_VECTORS),M=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),P=g>0,A=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reverseDepthBuffer:d,maxTextures:f,maxVertexTextures:g,maxTextureSize:x,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:y,maxVaryings:_,maxFragmentUniforms:M,vertexTextures:P,maxSamples:A}}function R1(n){let t=this,e=null,i=0,r=!1,s=!1,o=new ii,a=new Kt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||i!==0||r;return r=d,i=u.length,f},this.beginShadows=function(){s=!0,h(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){let g=u.clippingPlanes,x=u.clipIntersection,p=u.clipShadows,m=n.get(u);if(!r||g===null||g.length===0||s&&!p)s?h(null):c();else{let y=s?0:i,_=y*4,M=m.clippingState||null;l.value=M,M=h(g,d,_,f);for(let P=0;P!==_;++P)M[P]=e[P];m.clippingState=M,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(u,d,f,g){let x=u!==null?u.length:0,p=null;if(x!==0){if(p=l.value,g!==!0||p===null){let m=f+x*4,y=d.matrixWorldInverse;a.getNormalMatrix(y),(p===null||p.length<m)&&(p=new Float32Array(m));for(let _=0,M=f;_!==x;++_,M+=4)o.copy(u[_]).applyMatrix4(y,a),o.normal.toArray(p,M),p[M+3]=o.constant}l.value=p,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,p}}function P1(n){let t=new WeakMap;function e(o,a){return a===Ks?o.mapping=_s:a===bc&&(o.mapping=vs),o}function i(o){if(o&&o.isTexture){let a=o.mapping;if(a===Ks||a===bc)if(t.has(o)){let l=t.get(o).texture;return e(l,o.mapping)}else{let l=o.image;if(l&&l.height>0){let c=new eh(l.height);return c.fromEquirectangularTexture(n,o),t.set(o,c),o.addEventListener("dispose",r),e(c.texture,o.mapping)}else return null}}return o}function r(o){let a=o.target;a.removeEventListener("dispose",r);let l=t.get(a);l!==void 0&&(t.delete(a),l.dispose())}function s(){t=new WeakMap}return{get:i,dispose:s}}var Ta=class extends Sa{constructor(t=-1,e=1,i=1,r=-1,s=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=r,this.near=s,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,r,s,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,r=(this.top+this.bottom)/2,s=i-t,o=i+t,a=r+e,l=r-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,o=s+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(s,o,a,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},us=4,lf=[.125,.215,.35,.446,.526,.582],Tr=20,nc=new Ta,cf=new Rt,ic=null,rc=0,sc=0,oc=!1,Sr=(1+Math.sqrt(5))/2,ls=1/Sr,hf=[new L(-Sr,ls,0),new L(Sr,ls,0),new L(-ls,0,Sr),new L(ls,0,Sr),new L(0,Sr,-ls),new L(0,Sr,ls),new L(-1,1,-1),new L(1,1,-1),new L(-1,1,1),new L(1,1,1)],Aa=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,r=100){ic=this._renderer.getRenderTarget(),rc=this._renderer.getActiveCubeFace(),sc=this._renderer.getActiveMipmapLevel(),oc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(t,i,r,s),e>0&&this._blur(s,0,0,e),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=df(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ff(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(ic,rc,sc),this._renderer.xr.enabled=oc,t.scissorTest=!1,Jo(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===_s||t.mapping===vs?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),ic=this._renderer.getRenderTarget(),rc=this._renderer.getActiveCubeFace(),sc=this._renderer.getActiveMipmapLevel(),oc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:Nn,minFilter:Nn,generateMipmaps:!1,type:ho,format:si,colorSpace:rr,depthBuffer:!1},r=uf(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=uf(t,e,i);let{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=I1(s)),this._blurMaterial=L1(s,t,e)}return r}_compileMaterial(t){let e=new re(this._lodPlanes[0],t);this._renderer.compile(e,nc)}_sceneToCubeUV(t,e,i,r){let a=new Ze(90,1,e,i),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,d=h.toneMapping;h.getClearColor(cf),h.toneMapping=er,h.autoClear=!1;let f=new ai({name:"PMREM.Background",side:Tn,depthWrite:!1,depthTest:!1}),g=new re(new li,f),x=!1,p=t.background;p?p.isColor&&(f.color.copy(p),t.background=null,x=!0):(f.color.copy(cf),x=!0);for(let m=0;m<6;m++){let y=m%3;y===0?(a.up.set(0,l[m],0),a.lookAt(c[m],0,0)):y===1?(a.up.set(0,0,l[m]),a.lookAt(0,c[m],0)):(a.up.set(0,l[m],0),a.lookAt(0,0,c[m]));let _=this._cubeSize;Jo(r,y*_,m>2?_:0,_,_),h.setRenderTarget(r),x&&h.render(g,a),h.render(t,a)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=d,h.autoClear=u,t.background=p}_textureToCubeUV(t,e){let i=this._renderer,r=t.mapping===_s||t.mapping===vs;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=df()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=ff());let s=r?this._cubemapMaterial:this._equirectMaterial,o=new re(this._lodPlanes[0],s),a=s.uniforms;a.envMap.value=t;let l=this._cubeSize;Jo(e,0,0,3*l,2*l),i.setRenderTarget(e),i.render(o,nc)}_applyPMREM(t){let e=this._renderer,i=e.autoClear;e.autoClear=!1;let r=this._lodPlanes.length;for(let s=1;s<r;s++){let o=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),a=hf[(r-s-1)%hf.length];this._blur(t,s-1,s,o,a)}e.autoClear=i}_blur(t,e,i,r,s){let o=this._pingPongRenderTarget;this._halfBlur(t,o,e,i,r,"latitudinal",s),this._halfBlur(o,t,i,i,r,"longitudinal",s)}_halfBlur(t,e,i,r,s,o,a){let l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new re(this._lodPlanes[r],c),d=c.uniforms,f=this._sizeLods[i]-1,g=isFinite(s)?Math.PI/(2*f):2*Math.PI/(2*Tr-1),x=s/g,p=isFinite(s)?1+Math.floor(h*x):Tr;p>Tr&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${Tr}`);let m=[],y=0;for(let T=0;T<Tr;++T){let I=T/x,D=Math.exp(-I*I/2);m.push(D),T===0?y+=D:T<p&&(y+=2*D)}for(let T=0;T<m.length;T++)m[T]=m[T]/y;d.envMap.value=t.texture,d.samples.value=p,d.weights.value=m,d.latitudinal.value=o==="latitudinal",a&&(d.poleAxis.value=a);let{_lodMax:_}=this;d.dTheta.value=g,d.mipInt.value=_-i;let M=this._sizeLods[r],P=3*M*(r>_-us?r-_+us:0),A=4*(this._cubeSize-M);Jo(e,P,A,3*M,2*M),l.setRenderTarget(e),l.render(u,nc)}};function I1(n){let t=[],e=[],i=[],r=n,s=n-us+1+lf.length;for(let o=0;o<s;o++){let a=Math.pow(2,r);e.push(a);let l=1/a;o>n-us?l=lf[o-n+us-1]:o===0&&(l=0),i.push(l);let c=1/(a-2),h=-c,u=1+c,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,g=6,x=3,p=2,m=1,y=new Float32Array(x*g*f),_=new Float32Array(p*g*f),M=new Float32Array(m*g*f);for(let A=0;A<f;A++){let T=A%3*2/3-1,I=A>2?0:-1,D=[T,I,0,T+2/3,I,0,T+2/3,I+1,0,T,I,0,T+2/3,I+1,0,T,I+1,0];y.set(D,x*g*A),_.set(d,p*g*A);let v=[A,A,A,A,A,A];M.set(v,m*g*A)}let P=new de;P.setAttribute("position",new an(y,x)),P.setAttribute("uv",new an(_,p)),P.setAttribute("faceIndex",new an(M,m)),t.push(P),r>us&&r--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function uf(n,t,e){let i=new oi(n,t,e);return i.texture.mapping=qa,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Jo(n,t,e,i,r){n.viewport.set(t,e,i,r),n.scissor.set(t,e,i,r)}function L1(n,t,e){let i=new Float32Array(Tr),r=new L(0,1,0);return new Gn({name:"SphericalGaussianBlur",defines:{n:Tr,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:r}},vertexShader:Xh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:tr,depthTest:!1,depthWrite:!1})}function ff(){return new Gn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Xh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:tr,depthTest:!1,depthWrite:!1})}function df(){return new Gn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Xh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:tr,depthTest:!1,depthWrite:!1})}function Xh(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function D1(n){let t=new WeakMap,e=null;function i(a){if(a&&a.isTexture){let l=a.mapping,c=l===Ks||l===bc,h=l===_s||l===vs;if(c||h){let u=t.get(a),d=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==d)return e===null&&(e=new Aa(n)),u=c?e.fromEquirectangular(a,u):e.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),u.texture;if(u!==void 0)return u.texture;{let f=a.image;return c&&f&&f.height>0||h&&f&&r(f)?(e===null&&(e=new Aa(n)),u=c?e.fromEquirectangular(a):e.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),a.addEventListener("dispose",s),u.texture):null}}}return a}function r(a){let l=0,c=6;for(let h=0;h<c;h++)a[h]!==void 0&&l++;return l===c}function s(a){let l=a.target;l.removeEventListener("dispose",s);let c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:o}}function U1(n){let t={};function e(i){if(t[i]!==void 0)return t[i];let r;switch(i){case"WEBGL_depth_texture":r=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":r=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":r=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":r=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:r=n.getExtension(i)}return t[i]=r,r}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let r=e(i);return r===null&&ca("THREE.WebGLRenderer: "+i+" extension not supported."),r}}}function N1(n,t,e,i){let r={},s=new WeakMap;function o(u){let d=u.target;d.index!==null&&t.remove(d.index);for(let g in d.attributes)t.remove(d.attributes[g]);for(let g in d.morphAttributes){let x=d.morphAttributes[g];for(let p=0,m=x.length;p<m;p++)t.remove(x[p])}d.removeEventListener("dispose",o),delete r[d.id];let f=s.get(d);f&&(t.remove(f),s.delete(d)),i.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function a(u,d){return r[d.id]===!0||(d.addEventListener("dispose",o),r[d.id]=!0,e.memory.geometries++),d}function l(u){let d=u.attributes;for(let g in d)t.update(d[g],n.ARRAY_BUFFER);let f=u.morphAttributes;for(let g in f){let x=f[g];for(let p=0,m=x.length;p<m;p++)t.update(x[p],n.ARRAY_BUFFER)}}function c(u){let d=[],f=u.index,g=u.attributes.position,x=0;if(f!==null){let y=f.array;x=f.version;for(let _=0,M=y.length;_<M;_+=3){let P=y[_+0],A=y[_+1],T=y[_+2];d.push(P,A,A,T,T,P)}}else if(g!==void 0){let y=g.array;x=g.version;for(let _=0,M=y.length/3-1;_<M;_+=3){let P=_+0,A=_+1,T=_+2;d.push(P,A,A,T,T,P)}}else return;let p=new(td(d)?ba:Ma)(d,1);p.version=x;let m=s.get(u);m&&t.remove(m),s.set(u,p)}function h(u){let d=s.get(u);if(d){let f=u.index;f!==null&&d.version<f.version&&c(u)}else c(u);return s.get(u)}return{get:a,update:l,getWireframeAttribute:h}}function F1(n,t,e){let i;function r(d){i=d}let s,o;function a(d){s=d.type,o=d.bytesPerElement}function l(d,f){n.drawElements(i,f,s,d*o),e.update(f,i,1)}function c(d,f,g){g!==0&&(n.drawElementsInstanced(i,f,s,d*o,g),e.update(f,i,g))}function h(d,f,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,f,0,s,d,0,g);let p=0;for(let m=0;m<g;m++)p+=f[m];e.update(p,i,1)}function u(d,f,g,x){if(g===0)return;let p=t.get("WEBGL_multi_draw");if(p===null)for(let m=0;m<d.length;m++)c(d[m]/o,f[m],x[m]);else{p.multiDrawElementsInstancedWEBGL(i,f,0,s,d,0,x,0,g);let m=0;for(let y=0;y<g;y++)m+=f[y];for(let y=0;y<x.length;y++)e.update(m,i,x[y])}}this.setMode=r,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function O1(n){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,o,a){switch(e.calls++,o){case n.TRIANGLES:e.triangles+=a*(s/3);break;case n.LINES:e.lines+=a*(s/2);break;case n.LINE_STRIP:e.lines+=a*(s-1);break;case n.LINE_LOOP:e.lines+=a*s;break;case n.POINTS:e.points+=a*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function r(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:r,update:i}}function B1(n,t,e){let i=new WeakMap,r=new se;function s(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,d=i.get(a);if(d===void 0||d.count!==u){let D=function(){T.dispose(),i.delete(a),a.removeEventListener("dispose",D)};d!==void 0&&d.texture.dispose();let f=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,p=a.morphAttributes.position||[],m=a.morphAttributes.normal||[],y=a.morphAttributes.color||[],_=0;f===!0&&(_=1),g===!0&&(_=2),x===!0&&(_=3);let M=a.attributes.position.count*_,P=1;M>t.maxTextureSize&&(P=Math.ceil(M/t.maxTextureSize),M=t.maxTextureSize);let A=new Float32Array(M*P*4*u),T=new _a(A,M,P,u);T.type=vi,T.needsUpdate=!0;let I=_*4;for(let v=0;v<u;v++){let S=p[v],F=m[v],z=y[v],V=M*P*4*v;for(let H=0;H<S.count;H++){let U=H*I;f===!0&&(r.fromBufferAttribute(S,H),A[V+U+0]=r.x,A[V+U+1]=r.y,A[V+U+2]=r.z,A[V+U+3]=0),g===!0&&(r.fromBufferAttribute(F,H),A[V+U+4]=r.x,A[V+U+5]=r.y,A[V+U+6]=r.z,A[V+U+7]=0),x===!0&&(r.fromBufferAttribute(z,H),A[V+U+8]=r.x,A[V+U+9]=r.y,A[V+U+10]=r.z,A[V+U+11]=z.itemSize===4?r.w:1)}}d={count:u,texture:T,size:new dt(M,P)},i.set(a,d),a.addEventListener("dispose",D)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",o.morphTexture,e);else{let f=0;for(let x=0;x<c.length;x++)f+=c[x];let g=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(n,"morphTargetBaseInfluence",g),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(n,"morphTargetsTextureSize",d.size)}return{update:s}}function k1(n,t,e,i){let r=new WeakMap;function s(l){let c=i.render.frame,h=l.geometry,u=t.get(l,h);if(r.get(u)!==c&&(t.update(u),r.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),r.get(l)!==c&&(e.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,n.ARRAY_BUFFER),r.set(l,c))),l.isSkinnedMesh){let d=l.skeleton;r.get(d)!==c&&(d.update(),r.set(d,c))}return u}function o(){r=new WeakMap}function a(l){let c=l.target;c.removeEventListener("dispose",a),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:s,dispose:o}}var Ea=class extends xn{constructor(t,e,i,r,s,o,a,l,c,h=ps){if(h!==ps&&h!==Ms)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&h===ps&&(i=Er),i===void 0&&h===Ms&&(i=ys),super(null,r,s,o,a,l,h,i,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:wn,this.minFilter=l!==void 0?l:wn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},rd=new xn,pf=new Ea(1,1),sd=new _a,od=new Qc,ad=new wa,mf=[],gf=[],xf=new Float32Array(16),_f=new Float32Array(9),vf=new Float32Array(4);function Cs(n,t,e){let i=n[0];if(i<=0||i>0)return n;let r=t*e,s=mf[r];if(s===void 0&&(s=new Float32Array(r),mf[r]=s),t!==0){i.toArray(s,0);for(let o=1,a=0;o!==t;++o)a+=e,n[o].toArray(s,a)}return s}function je(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function Ke(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function Ja(n,t){let e=gf[t];e===void 0&&(e=new Int32Array(t),gf[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function z1(n,t){let e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function V1(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(je(e,t))return;n.uniform2fv(this.addr,t),Ke(e,t)}}function H1(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(je(e,t))return;n.uniform3fv(this.addr,t),Ke(e,t)}}function G1(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(je(e,t))return;n.uniform4fv(this.addr,t),Ke(e,t)}}function W1(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(je(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),Ke(e,t)}else{if(je(e,i))return;vf.set(i),n.uniformMatrix2fv(this.addr,!1,vf),Ke(e,i)}}function X1(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(je(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),Ke(e,t)}else{if(je(e,i))return;_f.set(i),n.uniformMatrix3fv(this.addr,!1,_f),Ke(e,i)}}function q1(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(je(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),Ke(e,t)}else{if(je(e,i))return;xf.set(i),n.uniformMatrix4fv(this.addr,!1,xf),Ke(e,i)}}function Y1(n,t){let e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function Z1(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(je(e,t))return;n.uniform2iv(this.addr,t),Ke(e,t)}}function J1(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(je(e,t))return;n.uniform3iv(this.addr,t),Ke(e,t)}}function j1(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(je(e,t))return;n.uniform4iv(this.addr,t),Ke(e,t)}}function K1(n,t){let e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function $1(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(je(e,t))return;n.uniform2uiv(this.addr,t),Ke(e,t)}}function Q1(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(je(e,t))return;n.uniform3uiv(this.addr,t),Ke(e,t)}}function tx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(je(e,t))return;n.uniform4uiv(this.addr,t),Ke(e,t)}}function ex(n,t,e){let i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r);let s;this.type===n.SAMPLER_2D_SHADOW?(pf.compareFunction=Qf,s=pf):s=rd,e.setTexture2D(t||s,r)}function nx(n,t,e){let i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),e.setTexture3D(t||od,r)}function ix(n,t,e){let i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),e.setTextureCube(t||ad,r)}function rx(n,t,e){let i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),e.setTexture2DArray(t||sd,r)}function sx(n){switch(n){case 5126:return z1;case 35664:return V1;case 35665:return H1;case 35666:return G1;case 35674:return W1;case 35675:return X1;case 35676:return q1;case 5124:case 35670:return Y1;case 35667:case 35671:return Z1;case 35668:case 35672:return J1;case 35669:case 35673:return j1;case 5125:return K1;case 36294:return $1;case 36295:return Q1;case 36296:return tx;case 35678:case 36198:case 36298:case 36306:case 35682:return ex;case 35679:case 36299:case 36307:return nx;case 35680:case 36300:case 36308:case 36293:return ix;case 36289:case 36303:case 36311:case 36292:return rx}}function ox(n,t){n.uniform1fv(this.addr,t)}function ax(n,t){let e=Cs(t,this.size,2);n.uniform2fv(this.addr,e)}function lx(n,t){let e=Cs(t,this.size,3);n.uniform3fv(this.addr,e)}function cx(n,t){let e=Cs(t,this.size,4);n.uniform4fv(this.addr,e)}function hx(n,t){let e=Cs(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function ux(n,t){let e=Cs(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function fx(n,t){let e=Cs(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function dx(n,t){n.uniform1iv(this.addr,t)}function px(n,t){n.uniform2iv(this.addr,t)}function mx(n,t){n.uniform3iv(this.addr,t)}function gx(n,t){n.uniform4iv(this.addr,t)}function xx(n,t){n.uniform1uiv(this.addr,t)}function _x(n,t){n.uniform2uiv(this.addr,t)}function vx(n,t){n.uniform3uiv(this.addr,t)}function yx(n,t){n.uniform4uiv(this.addr,t)}function Mx(n,t,e){let i=this.cache,r=t.length,s=Ja(e,r);je(i,s)||(n.uniform1iv(this.addr,s),Ke(i,s));for(let o=0;o!==r;++o)e.setTexture2D(t[o]||rd,s[o])}function bx(n,t,e){let i=this.cache,r=t.length,s=Ja(e,r);je(i,s)||(n.uniform1iv(this.addr,s),Ke(i,s));for(let o=0;o!==r;++o)e.setTexture3D(t[o]||od,s[o])}function Sx(n,t,e){let i=this.cache,r=t.length,s=Ja(e,r);je(i,s)||(n.uniform1iv(this.addr,s),Ke(i,s));for(let o=0;o!==r;++o)e.setTextureCube(t[o]||ad,s[o])}function wx(n,t,e){let i=this.cache,r=t.length,s=Ja(e,r);je(i,s)||(n.uniform1iv(this.addr,s),Ke(i,s));for(let o=0;o!==r;++o)e.setTexture2DArray(t[o]||sd,s[o])}function Tx(n){switch(n){case 5126:return ox;case 35664:return ax;case 35665:return lx;case 35666:return cx;case 35674:return hx;case 35675:return ux;case 35676:return fx;case 5124:case 35670:return dx;case 35667:case 35671:return px;case 35668:case 35672:return mx;case 35669:case 35673:return gx;case 5125:return xx;case 36294:return _x;case 36295:return vx;case 36296:return yx;case 35678:case 36198:case 36298:case 36306:case 35682:return Mx;case 35679:case 36299:case 36307:return bx;case 35680:case 36300:case 36308:case 36293:return Sx;case 36289:case 36303:case 36311:case 36292:return wx}}var nh=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=sx(e.type)}},ih=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Tx(e.type)}},rh=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let r=this.seq;for(let s=0,o=r.length;s!==o;++s){let a=r[s];a.setValue(t,e[a.id],i)}}},ac=/(\w+)(\])?(\[|\.)?/g;function yf(n,t){n.seq.push(t),n.map[t.id]=t}function Ax(n,t,e){let i=n.name,r=i.length;for(ac.lastIndex=0;;){let s=ac.exec(i),o=ac.lastIndex,a=s[1],l=s[2]==="]",c=s[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===r){yf(e,c===void 0?new nh(a,n,t):new ih(a,n,t));break}else{let u=e.map[a];u===void 0&&(u=new rh(a),yf(e,u)),e=u}}}var gs=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let r=0;r<i;++r){let s=t.getActiveUniform(e,r),o=t.getUniformLocation(e,s.name);Ax(s,o,this)}}setValue(t,e,i,r){let s=this.map[e];s!==void 0&&s.setValue(t,i,r)}setOptional(t,e,i){let r=e[i];r!==void 0&&this.setValue(t,i,r)}static upload(t,e,i,r){for(let s=0,o=e.length;s!==o;++s){let a=e[s],l=i[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,r)}}static seqWithValue(t,e){let i=[];for(let r=0,s=t.length;r!==s;++r){let o=t[r];o.id in e&&i.push(o)}return i}};function Mf(n,t,e){let i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}var Ex=37297,Cx=0;function Rx(n,t){let e=n.split(`
`),i=[],r=Math.max(t-6,0),s=Math.min(t+6,e.length);for(let o=r;o<s;o++){let a=o+1;i.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return i.join(`
`)}function Px(n){let t=ce.getPrimaries(ce.workingColorSpace),e=ce.getPrimaries(n),i;switch(t===e?i="":t===pa&&e===da?i="LinearDisplayP3ToLinearSRGB":t===da&&e===pa&&(i="LinearSRGBToLinearDisplayP3"),n){case rr:case Ya:return[i,"LinearTransferOETF"];case Hn:case Gh:return[i,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",n),[i,"LinearTransferOETF"]}}function bf(n,t,e){let i=n.getShaderParameter(t,n.COMPILE_STATUS),r=n.getShaderInfoLog(t).trim();if(i&&r==="")return"";let s=/ERROR: 0:(\d+)/.exec(r);if(s){let o=parseInt(s[1]);return e.toUpperCase()+`

`+r+`

`+Rx(n.getShaderSource(t),o)}else return r}function Ix(n,t){let e=Px(t);return`vec4 ${n}( vec4 value ) { return ${e[0]}( ${e[1]}( value ) ); }`}function Lx(n,t){let e;switch(t){case Hp:e="Linear";break;case Gp:e="Reinhard";break;case Wp:e="Cineon";break;case Xp:e="ACESFilmic";break;case Yp:e="AgX";break;case Zp:e="Neutral";break;case qp:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var jo=new L;function Dx(){ce.getLuminanceCoefficients(jo);let n=jo.x.toFixed(4),t=jo.y.toFixed(4),e=jo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Ux(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ws).join(`
`)}function Nx(n){let t=[];for(let e in n){let i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function Fx(n,t){let e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let r=0;r<i;r++){let s=n.getActiveAttrib(t,r),o=s.name,a=1;s.type===n.FLOAT_MAT2&&(a=2),s.type===n.FLOAT_MAT3&&(a=3),s.type===n.FLOAT_MAT4&&(a=4),e[o]={type:s.type,location:n.getAttribLocation(t,o),locationSize:a}}return e}function Ws(n){return n!==""}function Sf(n,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function wf(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Ox=/^[ \t]*#include +<([\w\d./]+)>/gm;function sh(n){return n.replace(Ox,kx)}var Bx=new Map;function kx(n,t){let e=jt[t];if(e===void 0){let i=Bx.get(t);if(i!==void 0)e=jt[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return sh(e)}var zx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Tf(n){return n.replace(zx,Vx)}function Vx(n,t,e,i){let r="";for(let s=parseInt(t);s<parseInt(e);s++)r+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function Af(n){let t=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?t+=`
#define HIGH_PRECISION`:n.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function Hx(n){let t="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===Hf?t="SHADOWMAP_TYPE_PCF":n.shadowMapType===Uh?t="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===Ii&&(t="SHADOWMAP_TYPE_VSM"),t}function Gx(n){let t="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case _s:case vs:t="ENVMAP_TYPE_CUBE";break;case qa:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Wx(n){let t="ENVMAP_MODE_REFLECTION";return n.envMap&&n.envMapMode===vs&&(t="ENVMAP_MODE_REFRACTION"),t}function Xx(n){let t="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case Xa:t="ENVMAP_BLENDING_MULTIPLY";break;case Lr:t="ENVMAP_BLENDING_MIX";break;case Vp:t="ENVMAP_BLENDING_ADD";break}return t}function qx(n){let t=n.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:i,maxMip:e}}function Yx(n,t,e,i){let r=n.getContext(),s=e.defines,o=e.vertexShader,a=e.fragmentShader,l=Hx(e),c=Gx(e),h=Wx(e),u=Xx(e),d=qx(e),f=Ux(e),g=Nx(s),x=r.createProgram(),p,m,y=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Ws).join(`
`),p.length>0&&(p+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Ws).join(`
`),m.length>0&&(m+=`
`)):(p=[Af(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ws).join(`
`),m=[Af(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==er?"#define TONE_MAPPING":"",e.toneMapping!==er?jt.tonemapping_pars_fragment:"",e.toneMapping!==er?Lx("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",jt.colorspace_pars_fragment,Ix("linearToOutputTexel",e.outputColorSpace),Dx(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Ws).join(`
`)),o=sh(o),o=Sf(o,e),o=wf(o,e),a=sh(a),a=Sf(a,e),a=wf(a,e),o=Tf(o),a=Tf(a),e.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,p=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,m=["#define varying in",e.glslVersion===Hu?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Hu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let _=y+p+o,M=y+m+a,P=Mf(r,r.VERTEX_SHADER,_),A=Mf(r,r.FRAGMENT_SHADER,M);r.attachShader(x,P),r.attachShader(x,A),e.index0AttributeName!==void 0?r.bindAttribLocation(x,0,e.index0AttributeName):e.morphTargets===!0&&r.bindAttribLocation(x,0,"position"),r.linkProgram(x);function T(S){if(n.debug.checkShaderErrors){let F=r.getProgramInfoLog(x).trim(),z=r.getShaderInfoLog(P).trim(),V=r.getShaderInfoLog(A).trim(),H=!0,U=!0;if(r.getProgramParameter(x,r.LINK_STATUS)===!1)if(H=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(r,x,P,A);else{let Q=bf(r,P,"vertex"),G=bf(r,A,"fragment");console.error("THREE.WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(x,r.VALIDATE_STATUS)+`

Material Name: `+S.name+`
Material Type: `+S.type+`

Program Info Log: `+F+`
`+Q+`
`+G)}else F!==""?console.warn("THREE.WebGLProgram: Program Info Log:",F):(z===""||V==="")&&(U=!1);U&&(S.diagnostics={runnable:H,programLog:F,vertexShader:{log:z,prefix:p},fragmentShader:{log:V,prefix:m}})}r.deleteShader(P),r.deleteShader(A),I=new gs(r,x),D=Fx(r,x)}let I;this.getUniforms=function(){return I===void 0&&T(this),I};let D;this.getAttributes=function(){return D===void 0&&T(this),D};let v=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return v===!1&&(v=r.getProgramParameter(x,Ex)),v},this.destroy=function(){i.releaseStatesOfProgram(this),r.deleteProgram(x),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Cx++,this.cacheKey=t,this.usedTimes=1,this.program=x,this.vertexShader=P,this.fragmentShader=A,this}var Zx=0,oh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,i=t.fragmentShader,r=this._getShaderStage(e),s=this._getShaderStage(i),o=this._getShaderCacheForMaterial(t);return o.has(r)===!1&&(o.add(r),r.usedTimes++),o.has(s)===!1&&(o.add(s),s.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new ah(t),e.set(t,i)),i}},ah=class{constructor(t){this.id=Zx++,this.code=t,this.usedTimes=0}};function Jx(n,t,e,i,r,s,o){let a=new ya,l=new oh,c=new Set,h=[],u=r.logarithmicDepthBuffer,d=r.reverseDepthBuffer,f=r.vertexTextures,g=r.precision,x={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(v){return c.add(v),v===0?"uv":`uv${v}`}function m(v,S,F,z,V){let H=z.fog,U=V.geometry,Q=v.isMeshStandardMaterial?z.environment:null,G=(v.isMeshStandardMaterial?e:t).get(v.envMap||Q),it=G&&G.mapping===qa?G.image.height:null,gt=x[v.type];v.precision!==null&&(g=r.getMaxPrecision(v.precision),g!==v.precision&&console.warn("THREE.WebGLProgram.getParameters:",v.precision,"not supported, using",g,"instead."));let xt=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,Lt=xt!==void 0?xt.length:0,Zt=0;U.morphAttributes.position!==void 0&&(Zt=1),U.morphAttributes.normal!==void 0&&(Zt=2),U.morphAttributes.color!==void 0&&(Zt=3);let J,rt,wt,ut;if(gt){let Ut=_i[gt];J=Ut.vertexShader,rt=Ut.fragmentShader}else J=v.vertexShader,rt=v.fragmentShader,l.update(v),wt=l.getVertexShaderID(v),ut=l.getFragmentShaderID(v);let Bt=n.getRenderTarget(),kt=V.isInstancedMesh===!0,zt=V.isBatchedMesh===!0,qt=!!v.map,$=!!v.matcap,R=!!G,at=!!v.aoMap,ct=!!v.lightMap,nt=!!v.bumpMap,lt=!!v.normalMap,Et=!!v.displacementMap,ft=!!v.emissiveMap,C=!!v.metalnessMap,b=!!v.roughnessMap,k=v.anisotropy>0,K=v.clearcoat>0,tt=v.dispersion>0,j=v.iridescence>0,vt=v.sheen>0,pt=v.transmission>0,yt=k&&!!v.anisotropyMap,Jt=K&&!!v.clearcoatMap,st=K&&!!v.clearcoatNormalMap,St=K&&!!v.clearcoatRoughnessMap,Vt=j&&!!v.iridescenceMap,Gt=j&&!!v.iridescenceThicknessMap,At=vt&&!!v.sheenColorMap,Qt=vt&&!!v.sheenRoughnessMap,Yt=!!v.specularMap,fe=!!v.specularColorMap,N=!!v.specularIntensityMap,Mt=pt&&!!v.transmissionMap,Z=pt&&!!v.thicknessMap,E=!!v.gradientMap,Y=!!v.alphaMap,X=v.alphaTest>0,_t=!!v.alphaHash,Pt=!!v.extensions,Dt=er;v.toneMapped&&(Bt===null||Bt.isXRRenderTarget===!0)&&(Dt=n.toneMapping);let et={shaderID:gt,shaderType:v.type,shaderName:v.name,vertexShader:J,fragmentShader:rt,defines:v.defines,customVertexShaderID:wt,customFragmentShaderID:ut,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:g,batching:zt,batchingColor:zt&&V._colorsTexture!==null,instancing:kt,instancingColor:kt&&V.instanceColor!==null,instancingMorph:kt&&V.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:Bt===null?n.outputColorSpace:Bt.isXRRenderTarget===!0?Bt.texture.colorSpace:rr,alphaToCoverage:!!v.alphaToCoverage,map:qt,matcap:$,envMap:R,envMapMode:R&&G.mapping,envMapCubeUVHeight:it,aoMap:at,lightMap:ct,bumpMap:nt,normalMap:lt,displacementMap:f&&Et,emissiveMap:ft,normalMapObjectSpace:lt&&v.normalMapType===$p,normalMapTangentSpace:lt&&v.normalMapType===Hh,metalnessMap:C,roughnessMap:b,anisotropy:k,anisotropyMap:yt,clearcoat:K,clearcoatMap:Jt,clearcoatNormalMap:st,clearcoatRoughnessMap:St,dispersion:tt,iridescence:j,iridescenceMap:Vt,iridescenceThicknessMap:Gt,sheen:vt,sheenColorMap:At,sheenRoughnessMap:Qt,specularMap:Yt,specularColorMap:fe,specularIntensityMap:N,transmission:pt,transmissionMap:Mt,thicknessMap:Z,gradientMap:E,opaque:v.transparent===!1&&v.blending===ds&&v.alphaToCoverage===!1,alphaMap:Y,alphaTest:X,alphaHash:_t,combine:v.combine,mapUv:qt&&p(v.map.channel),aoMapUv:at&&p(v.aoMap.channel),lightMapUv:ct&&p(v.lightMap.channel),bumpMapUv:nt&&p(v.bumpMap.channel),normalMapUv:lt&&p(v.normalMap.channel),displacementMapUv:Et&&p(v.displacementMap.channel),emissiveMapUv:ft&&p(v.emissiveMap.channel),metalnessMapUv:C&&p(v.metalnessMap.channel),roughnessMapUv:b&&p(v.roughnessMap.channel),anisotropyMapUv:yt&&p(v.anisotropyMap.channel),clearcoatMapUv:Jt&&p(v.clearcoatMap.channel),clearcoatNormalMapUv:st&&p(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:St&&p(v.clearcoatRoughnessMap.channel),iridescenceMapUv:Vt&&p(v.iridescenceMap.channel),iridescenceThicknessMapUv:Gt&&p(v.iridescenceThicknessMap.channel),sheenColorMapUv:At&&p(v.sheenColorMap.channel),sheenRoughnessMapUv:Qt&&p(v.sheenRoughnessMap.channel),specularMapUv:Yt&&p(v.specularMap.channel),specularColorMapUv:fe&&p(v.specularColorMap.channel),specularIntensityMapUv:N&&p(v.specularIntensityMap.channel),transmissionMapUv:Mt&&p(v.transmissionMap.channel),thicknessMapUv:Z&&p(v.thicknessMap.channel),alphaMapUv:Y&&p(v.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(lt||k),vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:V.isPoints===!0&&!!U.attributes.uv&&(qt||Y),fog:!!H,useFog:v.fog===!0,fogExp2:!!H&&H.isFogExp2,flatShading:v.flatShading===!0,sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:d,skinning:V.isSkinnedMesh===!0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:Lt,morphTextureStride:Zt,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:v.dithering,shadowMapEnabled:n.shadowMap.enabled&&F.length>0,shadowMapType:n.shadowMap.type,toneMapping:Dt,decodeVideoTexture:qt&&v.map.isVideoTexture===!0&&ce.getTransfer(v.map.colorSpace)===ve,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===Te,flipSided:v.side===Tn,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:Pt&&v.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Pt&&v.extensions.multiDraw===!0||zt)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return et.vertexUv1s=c.has(1),et.vertexUv2s=c.has(2),et.vertexUv3s=c.has(3),c.clear(),et}function y(v){let S=[];if(v.shaderID?S.push(v.shaderID):(S.push(v.customVertexShaderID),S.push(v.customFragmentShaderID)),v.defines!==void 0)for(let F in v.defines)S.push(F),S.push(v.defines[F]);return v.isRawShaderMaterial===!1&&(_(S,v),M(S,v),S.push(n.outputColorSpace)),S.push(v.customProgramCacheKey),S.join()}function _(v,S){v.push(S.precision),v.push(S.outputColorSpace),v.push(S.envMapMode),v.push(S.envMapCubeUVHeight),v.push(S.mapUv),v.push(S.alphaMapUv),v.push(S.lightMapUv),v.push(S.aoMapUv),v.push(S.bumpMapUv),v.push(S.normalMapUv),v.push(S.displacementMapUv),v.push(S.emissiveMapUv),v.push(S.metalnessMapUv),v.push(S.roughnessMapUv),v.push(S.anisotropyMapUv),v.push(S.clearcoatMapUv),v.push(S.clearcoatNormalMapUv),v.push(S.clearcoatRoughnessMapUv),v.push(S.iridescenceMapUv),v.push(S.iridescenceThicknessMapUv),v.push(S.sheenColorMapUv),v.push(S.sheenRoughnessMapUv),v.push(S.specularMapUv),v.push(S.specularColorMapUv),v.push(S.specularIntensityMapUv),v.push(S.transmissionMapUv),v.push(S.thicknessMapUv),v.push(S.combine),v.push(S.fogExp2),v.push(S.sizeAttenuation),v.push(S.morphTargetsCount),v.push(S.morphAttributeCount),v.push(S.numDirLights),v.push(S.numPointLights),v.push(S.numSpotLights),v.push(S.numSpotLightMaps),v.push(S.numHemiLights),v.push(S.numRectAreaLights),v.push(S.numDirLightShadows),v.push(S.numPointLightShadows),v.push(S.numSpotLightShadows),v.push(S.numSpotLightShadowsWithMaps),v.push(S.numLightProbes),v.push(S.shadowMapType),v.push(S.toneMapping),v.push(S.numClippingPlanes),v.push(S.numClipIntersection),v.push(S.depthPacking)}function M(v,S){a.disableAll(),S.supportsVertexTextures&&a.enable(0),S.instancing&&a.enable(1),S.instancingColor&&a.enable(2),S.instancingMorph&&a.enable(3),S.matcap&&a.enable(4),S.envMap&&a.enable(5),S.normalMapObjectSpace&&a.enable(6),S.normalMapTangentSpace&&a.enable(7),S.clearcoat&&a.enable(8),S.iridescence&&a.enable(9),S.alphaTest&&a.enable(10),S.vertexColors&&a.enable(11),S.vertexAlphas&&a.enable(12),S.vertexUv1s&&a.enable(13),S.vertexUv2s&&a.enable(14),S.vertexUv3s&&a.enable(15),S.vertexTangents&&a.enable(16),S.anisotropy&&a.enable(17),S.alphaHash&&a.enable(18),S.batching&&a.enable(19),S.dispersion&&a.enable(20),S.batchingColor&&a.enable(21),v.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reverseDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.alphaToCoverage&&a.enable(20),v.push(a.mask)}function P(v){let S=x[v.type],F;if(S){let z=_i[S];F=Za.clone(z.uniforms)}else F=v.uniforms;return F}function A(v,S){let F;for(let z=0,V=h.length;z<V;z++){let H=h[z];if(H.cacheKey===S){F=H,++F.usedTimes;break}}return F===void 0&&(F=new Yx(n,S,v,s),h.push(F)),F}function T(v){if(--v.usedTimes===0){let S=h.indexOf(v);h[S]=h[h.length-1],h.pop(),v.destroy()}}function I(v){l.remove(v)}function D(){l.dispose()}return{getParameters:m,getProgramCacheKey:y,getUniforms:P,acquireProgram:A,releaseProgram:T,releaseShaderCache:I,programs:h,dispose:D}}function jx(){let n=new WeakMap;function t(o){return n.has(o)}function e(o){let a=n.get(o);return a===void 0&&(a={},n.set(o,a)),a}function i(o){n.delete(o)}function r(o,a,l){n.get(o)[a]=l}function s(){n=new WeakMap}return{has:t,get:e,remove:i,update:r,dispose:s}}function Kx(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.z!==t.z?n.z-t.z:n.id-t.id}function Ef(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function Cf(){let n=[],t=0,e=[],i=[],r=[];function s(){t=0,e.length=0,i.length=0,r.length=0}function o(u,d,f,g,x,p){let m=n[t];return m===void 0?(m={id:u.id,object:u,geometry:d,material:f,groupOrder:g,renderOrder:u.renderOrder,z:x,group:p},n[t]=m):(m.id=u.id,m.object=u,m.geometry=d,m.material=f,m.groupOrder=g,m.renderOrder=u.renderOrder,m.z=x,m.group=p),t++,m}function a(u,d,f,g,x,p){let m=o(u,d,f,g,x,p);f.transmission>0?i.push(m):f.transparent===!0?r.push(m):e.push(m)}function l(u,d,f,g,x,p){let m=o(u,d,f,g,x,p);f.transmission>0?i.unshift(m):f.transparent===!0?r.unshift(m):e.unshift(m)}function c(u,d){e.length>1&&e.sort(u||Kx),i.length>1&&i.sort(d||Ef),r.length>1&&r.sort(d||Ef)}function h(){for(let u=t,d=n.length;u<d;u++){let f=n[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:i,transparent:r,init:s,push:a,unshift:l,finish:h,sort:c}}function $x(){let n=new WeakMap;function t(i,r){let s=n.get(i),o;return s===void 0?(o=new Cf,n.set(i,[o])):r>=s.length?(o=new Cf,s.push(o)):o=s[r],o}function e(){n=new WeakMap}return{get:t,dispose:e}}function Qx(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new L,color:new Rt};break;case"SpotLight":e={position:new L,direction:new L,color:new Rt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new L,color:new Rt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new L,skyColor:new Rt,groundColor:new Rt};break;case"RectAreaLight":e={color:new Rt,position:new L,halfWidth:new L,halfHeight:new L};break}return n[t.id]=e,e}}}function t_(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new dt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new dt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new dt,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}var e_=0;function n_(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function i_(n){let t=new Qx,e=t_(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new L);let r=new L,s=new ne,o=new ne;function a(c){let h=0,u=0,d=0;for(let D=0;D<9;D++)i.probe[D].set(0,0,0);let f=0,g=0,x=0,p=0,m=0,y=0,_=0,M=0,P=0,A=0,T=0;c.sort(n_);for(let D=0,v=c.length;D<v;D++){let S=c[D],F=S.color,z=S.intensity,V=S.distance,H=S.shadow&&S.shadow.map?S.shadow.map.texture:null;if(S.isAmbientLight)h+=F.r*z,u+=F.g*z,d+=F.b*z;else if(S.isLightProbe){for(let U=0;U<9;U++)i.probe[U].addScaledVector(S.sh.coefficients[U],z);T++}else if(S.isDirectionalLight){let U=t.get(S);if(U.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let Q=S.shadow,G=e.get(S);G.shadowIntensity=Q.intensity,G.shadowBias=Q.bias,G.shadowNormalBias=Q.normalBias,G.shadowRadius=Q.radius,G.shadowMapSize=Q.mapSize,i.directionalShadow[f]=G,i.directionalShadowMap[f]=H,i.directionalShadowMatrix[f]=S.shadow.matrix,y++}i.directional[f]=U,f++}else if(S.isSpotLight){let U=t.get(S);U.position.setFromMatrixPosition(S.matrixWorld),U.color.copy(F).multiplyScalar(z),U.distance=V,U.coneCos=Math.cos(S.angle),U.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),U.decay=S.decay,i.spot[x]=U;let Q=S.shadow;if(S.map&&(i.spotLightMap[P]=S.map,P++,Q.updateMatrices(S),S.castShadow&&A++),i.spotLightMatrix[x]=Q.matrix,S.castShadow){let G=e.get(S);G.shadowIntensity=Q.intensity,G.shadowBias=Q.bias,G.shadowNormalBias=Q.normalBias,G.shadowRadius=Q.radius,G.shadowMapSize=Q.mapSize,i.spotShadow[x]=G,i.spotShadowMap[x]=H,M++}x++}else if(S.isRectAreaLight){let U=t.get(S);U.color.copy(F).multiplyScalar(z),U.halfWidth.set(S.width*.5,0,0),U.halfHeight.set(0,S.height*.5,0),i.rectArea[p]=U,p++}else if(S.isPointLight){let U=t.get(S);if(U.color.copy(S.color).multiplyScalar(S.intensity),U.distance=S.distance,U.decay=S.decay,S.castShadow){let Q=S.shadow,G=e.get(S);G.shadowIntensity=Q.intensity,G.shadowBias=Q.bias,G.shadowNormalBias=Q.normalBias,G.shadowRadius=Q.radius,G.shadowMapSize=Q.mapSize,G.shadowCameraNear=Q.camera.near,G.shadowCameraFar=Q.camera.far,i.pointShadow[g]=G,i.pointShadowMap[g]=H,i.pointShadowMatrix[g]=S.shadow.matrix,_++}i.point[g]=U,g++}else if(S.isHemisphereLight){let U=t.get(S);U.skyColor.copy(S.color).multiplyScalar(z),U.groundColor.copy(S.groundColor).multiplyScalar(z),i.hemi[m]=U,m++}}p>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=mt.LTC_FLOAT_1,i.rectAreaLTC2=mt.LTC_FLOAT_2):(i.rectAreaLTC1=mt.LTC_HALF_1,i.rectAreaLTC2=mt.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=d;let I=i.hash;(I.directionalLength!==f||I.pointLength!==g||I.spotLength!==x||I.rectAreaLength!==p||I.hemiLength!==m||I.numDirectionalShadows!==y||I.numPointShadows!==_||I.numSpotShadows!==M||I.numSpotMaps!==P||I.numLightProbes!==T)&&(i.directional.length=f,i.spot.length=x,i.rectArea.length=p,i.point.length=g,i.hemi.length=m,i.directionalShadow.length=y,i.directionalShadowMap.length=y,i.pointShadow.length=_,i.pointShadowMap.length=_,i.spotShadow.length=M,i.spotShadowMap.length=M,i.directionalShadowMatrix.length=y,i.pointShadowMatrix.length=_,i.spotLightMatrix.length=M+P-A,i.spotLightMap.length=P,i.numSpotLightShadowsWithMaps=A,i.numLightProbes=T,I.directionalLength=f,I.pointLength=g,I.spotLength=x,I.rectAreaLength=p,I.hemiLength=m,I.numDirectionalShadows=y,I.numPointShadows=_,I.numSpotShadows=M,I.numSpotMaps=P,I.numLightProbes=T,i.version=e_++)}function l(c,h){let u=0,d=0,f=0,g=0,x=0,p=h.matrixWorldInverse;for(let m=0,y=c.length;m<y;m++){let _=c[m];if(_.isDirectionalLight){let M=i.directional[u];M.direction.setFromMatrixPosition(_.matrixWorld),r.setFromMatrixPosition(_.target.matrixWorld),M.direction.sub(r),M.direction.transformDirection(p),u++}else if(_.isSpotLight){let M=i.spot[f];M.position.setFromMatrixPosition(_.matrixWorld),M.position.applyMatrix4(p),M.direction.setFromMatrixPosition(_.matrixWorld),r.setFromMatrixPosition(_.target.matrixWorld),M.direction.sub(r),M.direction.transformDirection(p),f++}else if(_.isRectAreaLight){let M=i.rectArea[g];M.position.setFromMatrixPosition(_.matrixWorld),M.position.applyMatrix4(p),o.identity(),s.copy(_.matrixWorld),s.premultiply(p),o.extractRotation(s),M.halfWidth.set(_.width*.5,0,0),M.halfHeight.set(0,_.height*.5,0),M.halfWidth.applyMatrix4(o),M.halfHeight.applyMatrix4(o),g++}else if(_.isPointLight){let M=i.point[d];M.position.setFromMatrixPosition(_.matrixWorld),M.position.applyMatrix4(p),d++}else if(_.isHemisphereLight){let M=i.hemi[x];M.direction.setFromMatrixPosition(_.matrixWorld),M.direction.transformDirection(p),x++}}}return{setup:a,setupView:l,state:i}}function Rf(n){let t=new i_(n),e=[],i=[];function r(h){c.camera=h,e.length=0,i.length=0}function s(h){e.push(h)}function o(h){i.push(h)}function a(){t.setup(e)}function l(h){t.setupView(e,h)}let c={lightsArray:e,shadowsArray:i,camera:null,lights:t,transmissionRenderTarget:{}};return{init:r,state:c,setupLights:a,setupLightsView:l,pushLight:s,pushShadow:o}}function r_(n){let t=new WeakMap;function e(r,s=0){let o=t.get(r),a;return o===void 0?(a=new Rf(n),t.set(r,[a])):s>=o.length?(a=new Rf(n),o.push(a)):a=o[s],a}function i(){t=new WeakMap}return{get:e,dispose:i}}var lh=class extends Oi{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=jp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},ch=class extends Oi{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},s_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,o_=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function a_(n,t,e){let i=new Qs,r=new dt,s=new dt,o=new se,a=new lh({depthPacking:Kp}),l=new ch,c={},h=e.maxTextureSize,u={[yi]:Tn,[Tn]:yi,[Te]:Te},d=new Gn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new dt},radius:{value:4}},vertexShader:s_,fragmentShader:o_}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let g=new de;g.setAttribute("position",new an(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new re(g,d),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Hf;let m=this.type;this.render=function(A,T,I){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||A.length===0)return;let D=n.getRenderTarget(),v=n.getActiveCubeFace(),S=n.getActiveMipmapLevel(),F=n.state;F.setBlending(tr),F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);let z=m!==Ii&&this.type===Ii,V=m===Ii&&this.type!==Ii;for(let H=0,U=A.length;H<U;H++){let Q=A[H],G=Q.shadow;if(G===void 0){console.warn("THREE.WebGLShadowMap:",Q,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;r.copy(G.mapSize);let it=G.getFrameExtents();if(r.multiply(it),s.copy(G.mapSize),(r.x>h||r.y>h)&&(r.x>h&&(s.x=Math.floor(h/it.x),r.x=s.x*it.x,G.mapSize.x=s.x),r.y>h&&(s.y=Math.floor(h/it.y),r.y=s.y*it.y,G.mapSize.y=s.y)),G.map===null||z===!0||V===!0){let xt=this.type!==Ii?{minFilter:wn,magFilter:wn}:{};G.map!==null&&G.map.dispose(),G.map=new oi(r.x,r.y,xt),G.map.texture.name=Q.name+".shadowMap",G.camera.updateProjectionMatrix()}n.setRenderTarget(G.map),n.clear();let gt=G.getViewportCount();for(let xt=0;xt<gt;xt++){let Lt=G.getViewport(xt);o.set(s.x*Lt.x,s.y*Lt.y,s.x*Lt.z,s.y*Lt.w),F.viewport(o),G.updateMatrices(Q,xt),i=G.getFrustum(),M(T,I,G.camera,Q,this.type)}G.isPointLightShadow!==!0&&this.type===Ii&&y(G,I),G.needsUpdate=!1}m=this.type,p.needsUpdate=!1,n.setRenderTarget(D,v,S)};function y(A,T){let I=t.update(x);d.defines.VSM_SAMPLES!==A.blurSamples&&(d.defines.VSM_SAMPLES=A.blurSamples,f.defines.VSM_SAMPLES=A.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),A.mapPass===null&&(A.mapPass=new oi(r.x,r.y)),d.uniforms.shadow_pass.value=A.map.texture,d.uniforms.resolution.value=A.mapSize,d.uniforms.radius.value=A.radius,n.setRenderTarget(A.mapPass),n.clear(),n.renderBufferDirect(T,null,I,d,x,null),f.uniforms.shadow_pass.value=A.mapPass.texture,f.uniforms.resolution.value=A.mapSize,f.uniforms.radius.value=A.radius,n.setRenderTarget(A.map),n.clear(),n.renderBufferDirect(T,null,I,f,x,null)}function _(A,T,I,D){let v=null,S=I.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(S!==void 0)v=S;else if(v=I.isPointLight===!0?l:a,n.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0){let F=v.uuid,z=T.uuid,V=c[F];V===void 0&&(V={},c[F]=V);let H=V[z];H===void 0&&(H=v.clone(),V[z]=H,T.addEventListener("dispose",P)),v=H}if(v.visible=T.visible,v.wireframe=T.wireframe,D===Ii?v.side=T.shadowSide!==null?T.shadowSide:T.side:v.side=T.shadowSide!==null?T.shadowSide:u[T.side],v.alphaMap=T.alphaMap,v.alphaTest=T.alphaTest,v.map=T.map,v.clipShadows=T.clipShadows,v.clippingPlanes=T.clippingPlanes,v.clipIntersection=T.clipIntersection,v.displacementMap=T.displacementMap,v.displacementScale=T.displacementScale,v.displacementBias=T.displacementBias,v.wireframeLinewidth=T.wireframeLinewidth,v.linewidth=T.linewidth,I.isPointLight===!0&&v.isMeshDistanceMaterial===!0){let F=n.properties.get(v);F.light=I}return v}function M(A,T,I,D,v){if(A.visible===!1)return;if(A.layers.test(T.layers)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&v===Ii)&&(!A.frustumCulled||i.intersectsObject(A))){A.modelViewMatrix.multiplyMatrices(I.matrixWorldInverse,A.matrixWorld);let z=t.update(A),V=A.material;if(Array.isArray(V)){let H=z.groups;for(let U=0,Q=H.length;U<Q;U++){let G=H[U],it=V[G.materialIndex];if(it&&it.visible){let gt=_(A,it,D,v);A.onBeforeShadow(n,A,T,I,z,gt,G),n.renderBufferDirect(I,null,z,gt,A,G),A.onAfterShadow(n,A,T,I,z,gt,G)}}}else if(V.visible){let H=_(A,V,D,v);A.onBeforeShadow(n,A,T,I,z,H,null),n.renderBufferDirect(I,null,z,H,A,null),A.onAfterShadow(n,A,T,I,z,H,null)}}let F=A.children;for(let z=0,V=F.length;z<V;z++)M(F[z],T,I,D,v)}function P(A){A.target.removeEventListener("dispose",P);for(let I in c){let D=c[I],v=A.target.uuid;v in D&&(D[v].dispose(),delete D[v])}}}var l_={[mc]:gc,[xc]:yc,[_c]:Mc,[xs]:vc,[gc]:mc,[yc]:xc,[Mc]:_c,[vc]:xs};function c_(n){function t(){let N=!1,Mt=new se,Z=null,E=new se(0,0,0,0);return{setMask:function(Y){Z!==Y&&!N&&(n.colorMask(Y,Y,Y,Y),Z=Y)},setLocked:function(Y){N=Y},setClear:function(Y,X,_t,Pt,Dt){Dt===!0&&(Y*=Pt,X*=Pt,_t*=Pt),Mt.set(Y,X,_t,Pt),E.equals(Mt)===!1&&(n.clearColor(Y,X,_t,Pt),E.copy(Mt))},reset:function(){N=!1,Z=null,E.set(-1,0,0,0)}}}function e(){let N=!1,Mt=!1,Z=null,E=null,Y=null;return{setReversed:function(X){Mt=X},setTest:function(X){X?wt(n.DEPTH_TEST):ut(n.DEPTH_TEST)},setMask:function(X){Z!==X&&!N&&(n.depthMask(X),Z=X)},setFunc:function(X){if(Mt&&(X=l_[X]),E!==X){switch(X){case mc:n.depthFunc(n.NEVER);break;case gc:n.depthFunc(n.ALWAYS);break;case xc:n.depthFunc(n.LESS);break;case xs:n.depthFunc(n.LEQUAL);break;case _c:n.depthFunc(n.EQUAL);break;case vc:n.depthFunc(n.GEQUAL);break;case yc:n.depthFunc(n.GREATER);break;case Mc:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}E=X}},setLocked:function(X){N=X},setClear:function(X){Y!==X&&(n.clearDepth(X),Y=X)},reset:function(){N=!1,Z=null,E=null,Y=null}}}function i(){let N=!1,Mt=null,Z=null,E=null,Y=null,X=null,_t=null,Pt=null,Dt=null;return{setTest:function(et){N||(et?wt(n.STENCIL_TEST):ut(n.STENCIL_TEST))},setMask:function(et){Mt!==et&&!N&&(n.stencilMask(et),Mt=et)},setFunc:function(et,Ut,ee){(Z!==et||E!==Ut||Y!==ee)&&(n.stencilFunc(et,Ut,ee),Z=et,E=Ut,Y=ee)},setOp:function(et,Ut,ee){(X!==et||_t!==Ut||Pt!==ee)&&(n.stencilOp(et,Ut,ee),X=et,_t=Ut,Pt=ee)},setLocked:function(et){N=et},setClear:function(et){Dt!==et&&(n.clearStencil(et),Dt=et)},reset:function(){N=!1,Mt=null,Z=null,E=null,Y=null,X=null,_t=null,Pt=null,Dt=null}}}let r=new t,s=new e,o=new i,a=new WeakMap,l=new WeakMap,c={},h={},u=new WeakMap,d=[],f=null,g=!1,x=null,p=null,m=null,y=null,_=null,M=null,P=null,A=new Rt(0,0,0),T=0,I=!1,D=null,v=null,S=null,F=null,z=null,V=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),H=!1,U=0,Q=n.getParameter(n.VERSION);Q.indexOf("WebGL")!==-1?(U=parseFloat(/^WebGL (\d)/.exec(Q)[1]),H=U>=1):Q.indexOf("OpenGL ES")!==-1&&(U=parseFloat(/^OpenGL ES (\d)/.exec(Q)[1]),H=U>=2);let G=null,it={},gt=n.getParameter(n.SCISSOR_BOX),xt=n.getParameter(n.VIEWPORT),Lt=new se().fromArray(gt),Zt=new se().fromArray(xt);function J(N,Mt,Z,E){let Y=new Uint8Array(4),X=n.createTexture();n.bindTexture(N,X),n.texParameteri(N,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(N,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let _t=0;_t<Z;_t++)N===n.TEXTURE_3D||N===n.TEXTURE_2D_ARRAY?n.texImage3D(Mt,0,n.RGBA,1,1,E,0,n.RGBA,n.UNSIGNED_BYTE,Y):n.texImage2D(Mt+_t,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,Y);return X}let rt={};rt[n.TEXTURE_2D]=J(n.TEXTURE_2D,n.TEXTURE_2D,1),rt[n.TEXTURE_CUBE_MAP]=J(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),rt[n.TEXTURE_2D_ARRAY]=J(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),rt[n.TEXTURE_3D]=J(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),s.setClear(1),o.setClear(0),wt(n.DEPTH_TEST),s.setFunc(xs),ct(!1),nt(Uu),wt(n.CULL_FACE),R(tr);function wt(N){c[N]!==!0&&(n.enable(N),c[N]=!0)}function ut(N){c[N]!==!1&&(n.disable(N),c[N]=!1)}function Bt(N,Mt){return h[N]!==Mt?(n.bindFramebuffer(N,Mt),h[N]=Mt,N===n.DRAW_FRAMEBUFFER&&(h[n.FRAMEBUFFER]=Mt),N===n.FRAMEBUFFER&&(h[n.DRAW_FRAMEBUFFER]=Mt),!0):!1}function kt(N,Mt){let Z=d,E=!1;if(N){Z=u.get(Mt),Z===void 0&&(Z=[],u.set(Mt,Z));let Y=N.textures;if(Z.length!==Y.length||Z[0]!==n.COLOR_ATTACHMENT0){for(let X=0,_t=Y.length;X<_t;X++)Z[X]=n.COLOR_ATTACHMENT0+X;Z.length=Y.length,E=!0}}else Z[0]!==n.BACK&&(Z[0]=n.BACK,E=!0);E&&n.drawBuffers(Z)}function zt(N){return f!==N?(n.useProgram(N),f=N,!0):!1}let qt={[wr]:n.FUNC_ADD,[wp]:n.FUNC_SUBTRACT,[Tp]:n.FUNC_REVERSE_SUBTRACT};qt[Ap]=n.MIN,qt[Ep]=n.MAX;let $={[Cp]:n.ZERO,[Rp]:n.ONE,[Pp]:n.SRC_COLOR,[dc]:n.SRC_ALPHA,[Fp]:n.SRC_ALPHA_SATURATE,[Up]:n.DST_COLOR,[Lp]:n.DST_ALPHA,[Ip]:n.ONE_MINUS_SRC_COLOR,[pc]:n.ONE_MINUS_SRC_ALPHA,[Np]:n.ONE_MINUS_DST_COLOR,[Dp]:n.ONE_MINUS_DST_ALPHA,[Op]:n.CONSTANT_COLOR,[Bp]:n.ONE_MINUS_CONSTANT_COLOR,[kp]:n.CONSTANT_ALPHA,[zp]:n.ONE_MINUS_CONSTANT_ALPHA};function R(N,Mt,Z,E,Y,X,_t,Pt,Dt,et){if(N===tr){g===!0&&(ut(n.BLEND),g=!1);return}if(g===!1&&(wt(n.BLEND),g=!0),N!==Sp){if(N!==x||et!==I){if((p!==wr||_!==wr)&&(n.blendEquation(n.FUNC_ADD),p=wr,_=wr),et)switch(N){case ds:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ha:n.blendFunc(n.ONE,n.ONE);break;case Nu:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Fu:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",N);break}else switch(N){case ds:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ha:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case Nu:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Fu:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",N);break}m=null,y=null,M=null,P=null,A.set(0,0,0),T=0,x=N,I=et}return}Y=Y||Mt,X=X||Z,_t=_t||E,(Mt!==p||Y!==_)&&(n.blendEquationSeparate(qt[Mt],qt[Y]),p=Mt,_=Y),(Z!==m||E!==y||X!==M||_t!==P)&&(n.blendFuncSeparate($[Z],$[E],$[X],$[_t]),m=Z,y=E,M=X,P=_t),(Pt.equals(A)===!1||Dt!==T)&&(n.blendColor(Pt.r,Pt.g,Pt.b,Dt),A.copy(Pt),T=Dt),x=N,I=!1}function at(N,Mt){N.side===Te?ut(n.CULL_FACE):wt(n.CULL_FACE);let Z=N.side===Tn;Mt&&(Z=!Z),ct(Z),N.blending===ds&&N.transparent===!1?R(tr):R(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),s.setFunc(N.depthFunc),s.setTest(N.depthTest),s.setMask(N.depthWrite),r.setMask(N.colorWrite);let E=N.stencilWrite;o.setTest(E),E&&(o.setMask(N.stencilWriteMask),o.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),o.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),Et(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?wt(n.SAMPLE_ALPHA_TO_COVERAGE):ut(n.SAMPLE_ALPHA_TO_COVERAGE)}function ct(N){D!==N&&(N?n.frontFace(n.CW):n.frontFace(n.CCW),D=N)}function nt(N){N!==Mp?(wt(n.CULL_FACE),N!==v&&(N===Uu?n.cullFace(n.BACK):N===bp?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):ut(n.CULL_FACE),v=N}function lt(N){N!==S&&(H&&n.lineWidth(N),S=N)}function Et(N,Mt,Z){N?(wt(n.POLYGON_OFFSET_FILL),(F!==Mt||z!==Z)&&(n.polygonOffset(Mt,Z),F=Mt,z=Z)):ut(n.POLYGON_OFFSET_FILL)}function ft(N){N?wt(n.SCISSOR_TEST):ut(n.SCISSOR_TEST)}function C(N){N===void 0&&(N=n.TEXTURE0+V-1),G!==N&&(n.activeTexture(N),G=N)}function b(N,Mt,Z){Z===void 0&&(G===null?Z=n.TEXTURE0+V-1:Z=G);let E=it[Z];E===void 0&&(E={type:void 0,texture:void 0},it[Z]=E),(E.type!==N||E.texture!==Mt)&&(G!==Z&&(n.activeTexture(Z),G=Z),n.bindTexture(N,Mt||rt[N]),E.type=N,E.texture=Mt)}function k(){let N=it[G];N!==void 0&&N.type!==void 0&&(n.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function K(){try{n.compressedTexImage2D.apply(n,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function tt(){try{n.compressedTexImage3D.apply(n,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function j(){try{n.texSubImage2D.apply(n,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function vt(){try{n.texSubImage3D.apply(n,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function pt(){try{n.compressedTexSubImage2D.apply(n,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function yt(){try{n.compressedTexSubImage3D.apply(n,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Jt(){try{n.texStorage2D.apply(n,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function st(){try{n.texStorage3D.apply(n,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function St(){try{n.texImage2D.apply(n,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Vt(){try{n.texImage3D.apply(n,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Gt(N){Lt.equals(N)===!1&&(n.scissor(N.x,N.y,N.z,N.w),Lt.copy(N))}function At(N){Zt.equals(N)===!1&&(n.viewport(N.x,N.y,N.z,N.w),Zt.copy(N))}function Qt(N,Mt){let Z=l.get(Mt);Z===void 0&&(Z=new WeakMap,l.set(Mt,Z));let E=Z.get(N);E===void 0&&(E=n.getUniformBlockIndex(Mt,N.name),Z.set(N,E))}function Yt(N,Mt){let E=l.get(Mt).get(N);a.get(Mt)!==E&&(n.uniformBlockBinding(Mt,E,N.__bindingPointIndex),a.set(Mt,E))}function fe(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),c={},G=null,it={},h={},u=new WeakMap,d=[],f=null,g=!1,x=null,p=null,m=null,y=null,_=null,M=null,P=null,A=new Rt(0,0,0),T=0,I=!1,D=null,v=null,S=null,F=null,z=null,Lt.set(0,0,n.canvas.width,n.canvas.height),Zt.set(0,0,n.canvas.width,n.canvas.height),r.reset(),s.reset(),o.reset()}return{buffers:{color:r,depth:s,stencil:o},enable:wt,disable:ut,bindFramebuffer:Bt,drawBuffers:kt,useProgram:zt,setBlending:R,setMaterial:at,setFlipSided:ct,setCullFace:nt,setLineWidth:lt,setPolygonOffset:Et,setScissorTest:ft,activeTexture:C,bindTexture:b,unbindTexture:k,compressedTexImage2D:K,compressedTexImage3D:tt,texImage2D:St,texImage3D:Vt,updateUBOMapping:Qt,uniformBlockBinding:Yt,texStorage2D:Jt,texStorage3D:st,texSubImage2D:j,texSubImage3D:vt,compressedTexSubImage2D:pt,compressedTexSubImage3D:yt,scissor:Gt,viewport:At,reset:fe}}function Pf(n,t,e,i){let r=h_(i);switch(e){case Yf:return n*t;case Jf:return n*t;case jf:return n*t*2;case Bh:return n*t/r.components*r.byteLength;case kh:return n*t/r.components*r.byteLength;case Kf:return n*t*2/r.components*r.byteLength;case zh:return n*t*2/r.components*r.byteLength;case Zf:return n*t*3/r.components*r.byteLength;case si:return n*t*4/r.components*r.byteLength;case Vh:return n*t*4/r.components*r.byteLength;case ra:case sa:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case oa:case aa:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Tc:case Ec:return Math.max(n,16)*Math.max(t,8)/4;case wc:case Ac:return Math.max(n,8)*Math.max(t,8)/2;case Cc:case Rc:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Pc:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Ic:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Lc:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case Dc:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case Uc:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case Nc:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case Fc:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case Oc:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case Bc:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case kc:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case zc:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case Vc:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case Hc:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case Gc:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case Wc:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case la:case Xc:case qc:return Math.ceil(n/4)*Math.ceil(t/4)*16;case $f:case Yc:return Math.ceil(n/4)*Math.ceil(t/4)*8;case Zc:case Jc:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function h_(n){switch(n){case Ni:case Wf:return{byteLength:1,components:1};case $s:case Xf:case ho:return{byteLength:2,components:1};case Fh:case Oh:return{byteLength:2,components:4};case Er:case Nh:case vi:return{byteLength:4,components:1};case qf:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}function u_(n,t,e,i,r,s,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new dt,h=new WeakMap,u,d=new WeakMap,f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(C,b){return f?new OffscreenCanvas(C,b):ga("canvas")}function x(C,b,k){let K=1,tt=ft(C);if((tt.width>k||tt.height>k)&&(K=k/Math.max(tt.width,tt.height)),K<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){let j=Math.floor(K*tt.width),vt=Math.floor(K*tt.height);u===void 0&&(u=g(j,vt));let pt=b?g(j,vt):u;return pt.width=j,pt.height=vt,pt.getContext("2d").drawImage(C,0,0,j,vt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+tt.width+"x"+tt.height+") to ("+j+"x"+vt+")."),pt}else return"data"in C&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+tt.width+"x"+tt.height+")."),C;return C}function p(C){return C.generateMipmaps&&C.minFilter!==wn&&C.minFilter!==Nn}function m(C){n.generateMipmap(C)}function y(C,b,k,K,tt=!1){if(C!==null){if(n[C]!==void 0)return n[C];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let j=b;if(b===n.RED&&(k===n.FLOAT&&(j=n.R32F),k===n.HALF_FLOAT&&(j=n.R16F),k===n.UNSIGNED_BYTE&&(j=n.R8)),b===n.RED_INTEGER&&(k===n.UNSIGNED_BYTE&&(j=n.R8UI),k===n.UNSIGNED_SHORT&&(j=n.R16UI),k===n.UNSIGNED_INT&&(j=n.R32UI),k===n.BYTE&&(j=n.R8I),k===n.SHORT&&(j=n.R16I),k===n.INT&&(j=n.R32I)),b===n.RG&&(k===n.FLOAT&&(j=n.RG32F),k===n.HALF_FLOAT&&(j=n.RG16F),k===n.UNSIGNED_BYTE&&(j=n.RG8)),b===n.RG_INTEGER&&(k===n.UNSIGNED_BYTE&&(j=n.RG8UI),k===n.UNSIGNED_SHORT&&(j=n.RG16UI),k===n.UNSIGNED_INT&&(j=n.RG32UI),k===n.BYTE&&(j=n.RG8I),k===n.SHORT&&(j=n.RG16I),k===n.INT&&(j=n.RG32I)),b===n.RGB_INTEGER&&(k===n.UNSIGNED_BYTE&&(j=n.RGB8UI),k===n.UNSIGNED_SHORT&&(j=n.RGB16UI),k===n.UNSIGNED_INT&&(j=n.RGB32UI),k===n.BYTE&&(j=n.RGB8I),k===n.SHORT&&(j=n.RGB16I),k===n.INT&&(j=n.RGB32I)),b===n.RGBA_INTEGER&&(k===n.UNSIGNED_BYTE&&(j=n.RGBA8UI),k===n.UNSIGNED_SHORT&&(j=n.RGBA16UI),k===n.UNSIGNED_INT&&(j=n.RGBA32UI),k===n.BYTE&&(j=n.RGBA8I),k===n.SHORT&&(j=n.RGBA16I),k===n.INT&&(j=n.RGBA32I)),b===n.RGB&&k===n.UNSIGNED_INT_5_9_9_9_REV&&(j=n.RGB9_E5),b===n.RGBA){let vt=tt?fa:ce.getTransfer(K);k===n.FLOAT&&(j=n.RGBA32F),k===n.HALF_FLOAT&&(j=n.RGBA16F),k===n.UNSIGNED_BYTE&&(j=vt===ve?n.SRGB8_ALPHA8:n.RGBA8),k===n.UNSIGNED_SHORT_4_4_4_4&&(j=n.RGBA4),k===n.UNSIGNED_SHORT_5_5_5_1&&(j=n.RGB5_A1)}return(j===n.R16F||j===n.R32F||j===n.RG16F||j===n.RG32F||j===n.RGBA16F||j===n.RGBA32F)&&t.get("EXT_color_buffer_float"),j}function _(C,b){let k;return C?b===null||b===Er||b===ys?k=n.DEPTH24_STENCIL8:b===vi?k=n.DEPTH32F_STENCIL8:b===$s&&(k=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===Er||b===ys?k=n.DEPTH_COMPONENT24:b===vi?k=n.DEPTH_COMPONENT32F:b===$s&&(k=n.DEPTH_COMPONENT16),k}function M(C,b){return p(C)===!0||C.isFramebufferTexture&&C.minFilter!==wn&&C.minFilter!==Nn?Math.log2(Math.max(b.width,b.height))+1:C.mipmaps!==void 0&&C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?b.mipmaps.length:1}function P(C){let b=C.target;b.removeEventListener("dispose",P),T(b),b.isVideoTexture&&h.delete(b)}function A(C){let b=C.target;b.removeEventListener("dispose",A),D(b)}function T(C){let b=i.get(C);if(b.__webglInit===void 0)return;let k=C.source,K=d.get(k);if(K){let tt=K[b.__cacheKey];tt.usedTimes--,tt.usedTimes===0&&I(C),Object.keys(K).length===0&&d.delete(k)}i.remove(C)}function I(C){let b=i.get(C);n.deleteTexture(b.__webglTexture);let k=C.source,K=d.get(k);delete K[b.__cacheKey],o.memory.textures--}function D(C){let b=i.get(C);if(C.depthTexture&&C.depthTexture.dispose(),C.isWebGLCubeRenderTarget)for(let K=0;K<6;K++){if(Array.isArray(b.__webglFramebuffer[K]))for(let tt=0;tt<b.__webglFramebuffer[K].length;tt++)n.deleteFramebuffer(b.__webglFramebuffer[K][tt]);else n.deleteFramebuffer(b.__webglFramebuffer[K]);b.__webglDepthbuffer&&n.deleteRenderbuffer(b.__webglDepthbuffer[K])}else{if(Array.isArray(b.__webglFramebuffer))for(let K=0;K<b.__webglFramebuffer.length;K++)n.deleteFramebuffer(b.__webglFramebuffer[K]);else n.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&n.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&n.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let K=0;K<b.__webglColorRenderbuffer.length;K++)b.__webglColorRenderbuffer[K]&&n.deleteRenderbuffer(b.__webglColorRenderbuffer[K]);b.__webglDepthRenderbuffer&&n.deleteRenderbuffer(b.__webglDepthRenderbuffer)}let k=C.textures;for(let K=0,tt=k.length;K<tt;K++){let j=i.get(k[K]);j.__webglTexture&&(n.deleteTexture(j.__webglTexture),o.memory.textures--),i.remove(k[K])}i.remove(C)}let v=0;function S(){v=0}function F(){let C=v;return C>=r.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+C+" texture units while this GPU supports only "+r.maxTextures),v+=1,C}function z(C){let b=[];return b.push(C.wrapS),b.push(C.wrapT),b.push(C.wrapR||0),b.push(C.magFilter),b.push(C.minFilter),b.push(C.anisotropy),b.push(C.internalFormat),b.push(C.format),b.push(C.type),b.push(C.generateMipmaps),b.push(C.premultiplyAlpha),b.push(C.flipY),b.push(C.unpackAlignment),b.push(C.colorSpace),b.join()}function V(C,b){let k=i.get(C);if(C.isVideoTexture&&lt(C),C.isRenderTargetTexture===!1&&C.version>0&&k.__version!==C.version){let K=C.image;if(K===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(K.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Zt(k,C,b);return}}e.bindTexture(n.TEXTURE_2D,k.__webglTexture,n.TEXTURE0+b)}function H(C,b){let k=i.get(C);if(C.version>0&&k.__version!==C.version){Zt(k,C,b);return}e.bindTexture(n.TEXTURE_2D_ARRAY,k.__webglTexture,n.TEXTURE0+b)}function U(C,b){let k=i.get(C);if(C.version>0&&k.__version!==C.version){Zt(k,C,b);return}e.bindTexture(n.TEXTURE_3D,k.__webglTexture,n.TEXTURE0+b)}function Q(C,b){let k=i.get(C);if(C.version>0&&k.__version!==C.version){J(k,C,b);return}e.bindTexture(n.TEXTURE_CUBE_MAP,k.__webglTexture,n.TEXTURE0+b)}let G={[Ar]:n.REPEAT,[ri]:n.CLAMP_TO_EDGE,[Sc]:n.MIRRORED_REPEAT},it={[wn]:n.NEAREST,[Jp]:n.NEAREST_MIPMAP_NEAREST,[Po]:n.NEAREST_MIPMAP_LINEAR,[Nn]:n.LINEAR,[Dl]:n.LINEAR_MIPMAP_NEAREST,[Di]:n.LINEAR_MIPMAP_LINEAR},gt={[Qp]:n.NEVER,[s0]:n.ALWAYS,[t0]:n.LESS,[Qf]:n.LEQUAL,[e0]:n.EQUAL,[r0]:n.GEQUAL,[n0]:n.GREATER,[i0]:n.NOTEQUAL};function xt(C,b){if(b.type===vi&&t.has("OES_texture_float_linear")===!1&&(b.magFilter===Nn||b.magFilter===Dl||b.magFilter===Po||b.magFilter===Di||b.minFilter===Nn||b.minFilter===Dl||b.minFilter===Po||b.minFilter===Di)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(C,n.TEXTURE_WRAP_S,G[b.wrapS]),n.texParameteri(C,n.TEXTURE_WRAP_T,G[b.wrapT]),(C===n.TEXTURE_3D||C===n.TEXTURE_2D_ARRAY)&&n.texParameteri(C,n.TEXTURE_WRAP_R,G[b.wrapR]),n.texParameteri(C,n.TEXTURE_MAG_FILTER,it[b.magFilter]),n.texParameteri(C,n.TEXTURE_MIN_FILTER,it[b.minFilter]),b.compareFunction&&(n.texParameteri(C,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(C,n.TEXTURE_COMPARE_FUNC,gt[b.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===wn||b.minFilter!==Po&&b.minFilter!==Di||b.type===vi&&t.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||i.get(b).__currentAnisotropy){let k=t.get("EXT_texture_filter_anisotropic");n.texParameterf(C,k.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,r.getMaxAnisotropy())),i.get(b).__currentAnisotropy=b.anisotropy}}}function Lt(C,b){let k=!1;C.__webglInit===void 0&&(C.__webglInit=!0,b.addEventListener("dispose",P));let K=b.source,tt=d.get(K);tt===void 0&&(tt={},d.set(K,tt));let j=z(b);if(j!==C.__cacheKey){tt[j]===void 0&&(tt[j]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,k=!0),tt[j].usedTimes++;let vt=tt[C.__cacheKey];vt!==void 0&&(tt[C.__cacheKey].usedTimes--,vt.usedTimes===0&&I(b)),C.__cacheKey=j,C.__webglTexture=tt[j].texture}return k}function Zt(C,b,k){let K=n.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(K=n.TEXTURE_2D_ARRAY),b.isData3DTexture&&(K=n.TEXTURE_3D);let tt=Lt(C,b),j=b.source;e.bindTexture(K,C.__webglTexture,n.TEXTURE0+k);let vt=i.get(j);if(j.version!==vt.__version||tt===!0){e.activeTexture(n.TEXTURE0+k);let pt=ce.getPrimaries(ce.workingColorSpace),yt=b.colorSpace===Qi?null:ce.getPrimaries(b.colorSpace),Jt=b.colorSpace===Qi||pt===yt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,b.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,b.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Jt);let st=x(b.image,!1,r.maxTextureSize);st=Et(b,st);let St=s.convert(b.format,b.colorSpace),Vt=s.convert(b.type),Gt=y(b.internalFormat,St,Vt,b.colorSpace,b.isVideoTexture);xt(K,b);let At,Qt=b.mipmaps,Yt=b.isVideoTexture!==!0,fe=vt.__version===void 0||tt===!0,N=j.dataReady,Mt=M(b,st);if(b.isDepthTexture)Gt=_(b.format===Ms,b.type),fe&&(Yt?e.texStorage2D(n.TEXTURE_2D,1,Gt,st.width,st.height):e.texImage2D(n.TEXTURE_2D,0,Gt,st.width,st.height,0,St,Vt,null));else if(b.isDataTexture)if(Qt.length>0){Yt&&fe&&e.texStorage2D(n.TEXTURE_2D,Mt,Gt,Qt[0].width,Qt[0].height);for(let Z=0,E=Qt.length;Z<E;Z++)At=Qt[Z],Yt?N&&e.texSubImage2D(n.TEXTURE_2D,Z,0,0,At.width,At.height,St,Vt,At.data):e.texImage2D(n.TEXTURE_2D,Z,Gt,At.width,At.height,0,St,Vt,At.data);b.generateMipmaps=!1}else Yt?(fe&&e.texStorage2D(n.TEXTURE_2D,Mt,Gt,st.width,st.height),N&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,st.width,st.height,St,Vt,st.data)):e.texImage2D(n.TEXTURE_2D,0,Gt,st.width,st.height,0,St,Vt,st.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){Yt&&fe&&e.texStorage3D(n.TEXTURE_2D_ARRAY,Mt,Gt,Qt[0].width,Qt[0].height,st.depth);for(let Z=0,E=Qt.length;Z<E;Z++)if(At=Qt[Z],b.format!==si)if(St!==null)if(Yt){if(N)if(b.layerUpdates.size>0){let Y=Pf(At.width,At.height,b.format,b.type);for(let X of b.layerUpdates){let _t=At.data.subarray(X*Y/At.data.BYTES_PER_ELEMENT,(X+1)*Y/At.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,Z,0,0,X,At.width,At.height,1,St,_t,0,0)}b.clearLayerUpdates()}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,Z,0,0,0,At.width,At.height,st.depth,St,At.data,0,0)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,Z,Gt,At.width,At.height,st.depth,0,At.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Yt?N&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,Z,0,0,0,At.width,At.height,st.depth,St,Vt,At.data):e.texImage3D(n.TEXTURE_2D_ARRAY,Z,Gt,At.width,At.height,st.depth,0,St,Vt,At.data)}else{Yt&&fe&&e.texStorage2D(n.TEXTURE_2D,Mt,Gt,Qt[0].width,Qt[0].height);for(let Z=0,E=Qt.length;Z<E;Z++)At=Qt[Z],b.format!==si?St!==null?Yt?N&&e.compressedTexSubImage2D(n.TEXTURE_2D,Z,0,0,At.width,At.height,St,At.data):e.compressedTexImage2D(n.TEXTURE_2D,Z,Gt,At.width,At.height,0,At.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Yt?N&&e.texSubImage2D(n.TEXTURE_2D,Z,0,0,At.width,At.height,St,Vt,At.data):e.texImage2D(n.TEXTURE_2D,Z,Gt,At.width,At.height,0,St,Vt,At.data)}else if(b.isDataArrayTexture)if(Yt){if(fe&&e.texStorage3D(n.TEXTURE_2D_ARRAY,Mt,Gt,st.width,st.height,st.depth),N)if(b.layerUpdates.size>0){let Z=Pf(st.width,st.height,b.format,b.type);for(let E of b.layerUpdates){let Y=st.data.subarray(E*Z/st.data.BYTES_PER_ELEMENT,(E+1)*Z/st.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,E,st.width,st.height,1,St,Vt,Y)}b.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,st.width,st.height,st.depth,St,Vt,st.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,Gt,st.width,st.height,st.depth,0,St,Vt,st.data);else if(b.isData3DTexture)Yt?(fe&&e.texStorage3D(n.TEXTURE_3D,Mt,Gt,st.width,st.height,st.depth),N&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,st.width,st.height,st.depth,St,Vt,st.data)):e.texImage3D(n.TEXTURE_3D,0,Gt,st.width,st.height,st.depth,0,St,Vt,st.data);else if(b.isFramebufferTexture){if(fe)if(Yt)e.texStorage2D(n.TEXTURE_2D,Mt,Gt,st.width,st.height);else{let Z=st.width,E=st.height;for(let Y=0;Y<Mt;Y++)e.texImage2D(n.TEXTURE_2D,Y,Gt,Z,E,0,St,Vt,null),Z>>=1,E>>=1}}else if(Qt.length>0){if(Yt&&fe){let Z=ft(Qt[0]);e.texStorage2D(n.TEXTURE_2D,Mt,Gt,Z.width,Z.height)}for(let Z=0,E=Qt.length;Z<E;Z++)At=Qt[Z],Yt?N&&e.texSubImage2D(n.TEXTURE_2D,Z,0,0,St,Vt,At):e.texImage2D(n.TEXTURE_2D,Z,Gt,St,Vt,At);b.generateMipmaps=!1}else if(Yt){if(fe){let Z=ft(st);e.texStorage2D(n.TEXTURE_2D,Mt,Gt,Z.width,Z.height)}N&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,St,Vt,st)}else e.texImage2D(n.TEXTURE_2D,0,Gt,St,Vt,st);p(b)&&m(K),vt.__version=j.version,b.onUpdate&&b.onUpdate(b)}C.__version=b.version}function J(C,b,k){if(b.image.length!==6)return;let K=Lt(C,b),tt=b.source;e.bindTexture(n.TEXTURE_CUBE_MAP,C.__webglTexture,n.TEXTURE0+k);let j=i.get(tt);if(tt.version!==j.__version||K===!0){e.activeTexture(n.TEXTURE0+k);let vt=ce.getPrimaries(ce.workingColorSpace),pt=b.colorSpace===Qi?null:ce.getPrimaries(b.colorSpace),yt=b.colorSpace===Qi||vt===pt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,b.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,b.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,yt);let Jt=b.isCompressedTexture||b.image[0].isCompressedTexture,st=b.image[0]&&b.image[0].isDataTexture,St=[];for(let E=0;E<6;E++)!Jt&&!st?St[E]=x(b.image[E],!0,r.maxCubemapSize):St[E]=st?b.image[E].image:b.image[E],St[E]=Et(b,St[E]);let Vt=St[0],Gt=s.convert(b.format,b.colorSpace),At=s.convert(b.type),Qt=y(b.internalFormat,Gt,At,b.colorSpace),Yt=b.isVideoTexture!==!0,fe=j.__version===void 0||K===!0,N=tt.dataReady,Mt=M(b,Vt);xt(n.TEXTURE_CUBE_MAP,b);let Z;if(Jt){Yt&&fe&&e.texStorage2D(n.TEXTURE_CUBE_MAP,Mt,Qt,Vt.width,Vt.height);for(let E=0;E<6;E++){Z=St[E].mipmaps;for(let Y=0;Y<Z.length;Y++){let X=Z[Y];b.format!==si?Gt!==null?Yt?N&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+E,Y,0,0,X.width,X.height,Gt,X.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+E,Y,Qt,X.width,X.height,0,X.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Yt?N&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+E,Y,0,0,X.width,X.height,Gt,At,X.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+E,Y,Qt,X.width,X.height,0,Gt,At,X.data)}}}else{if(Z=b.mipmaps,Yt&&fe){Z.length>0&&Mt++;let E=ft(St[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,Mt,Qt,E.width,E.height)}for(let E=0;E<6;E++)if(st){Yt?N&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+E,0,0,0,St[E].width,St[E].height,Gt,At,St[E].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+E,0,Qt,St[E].width,St[E].height,0,Gt,At,St[E].data);for(let Y=0;Y<Z.length;Y++){let _t=Z[Y].image[E].image;Yt?N&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+E,Y+1,0,0,_t.width,_t.height,Gt,At,_t.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+E,Y+1,Qt,_t.width,_t.height,0,Gt,At,_t.data)}}else{Yt?N&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+E,0,0,0,Gt,At,St[E]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+E,0,Qt,Gt,At,St[E]);for(let Y=0;Y<Z.length;Y++){let X=Z[Y];Yt?N&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+E,Y+1,0,0,Gt,At,X.image[E]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+E,Y+1,Qt,Gt,At,X.image[E])}}}p(b)&&m(n.TEXTURE_CUBE_MAP),j.__version=tt.version,b.onUpdate&&b.onUpdate(b)}C.__version=b.version}function rt(C,b,k,K,tt,j){let vt=s.convert(k.format,k.colorSpace),pt=s.convert(k.type),yt=y(k.internalFormat,vt,pt,k.colorSpace);if(!i.get(b).__hasExternalTextures){let st=Math.max(1,b.width>>j),St=Math.max(1,b.height>>j);tt===n.TEXTURE_3D||tt===n.TEXTURE_2D_ARRAY?e.texImage3D(tt,j,yt,st,St,b.depth,0,vt,pt,null):e.texImage2D(tt,j,yt,st,St,0,vt,pt,null)}e.bindFramebuffer(n.FRAMEBUFFER,C),nt(b)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,K,tt,i.get(k).__webglTexture,0,ct(b)):(tt===n.TEXTURE_2D||tt>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&tt<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,K,tt,i.get(k).__webglTexture,j),e.bindFramebuffer(n.FRAMEBUFFER,null)}function wt(C,b,k){if(n.bindRenderbuffer(n.RENDERBUFFER,C),b.depthBuffer){let K=b.depthTexture,tt=K&&K.isDepthTexture?K.type:null,j=_(b.stencilBuffer,tt),vt=b.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,pt=ct(b);nt(b)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,pt,j,b.width,b.height):k?n.renderbufferStorageMultisample(n.RENDERBUFFER,pt,j,b.width,b.height):n.renderbufferStorage(n.RENDERBUFFER,j,b.width,b.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,vt,n.RENDERBUFFER,C)}else{let K=b.textures;for(let tt=0;tt<K.length;tt++){let j=K[tt],vt=s.convert(j.format,j.colorSpace),pt=s.convert(j.type),yt=y(j.internalFormat,vt,pt,j.colorSpace),Jt=ct(b);k&&nt(b)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Jt,yt,b.width,b.height):nt(b)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Jt,yt,b.width,b.height):n.renderbufferStorage(n.RENDERBUFFER,yt,b.width,b.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function ut(C,b){if(b&&b.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(n.FRAMEBUFFER,C),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!i.get(b.depthTexture).__webglTexture||b.depthTexture.image.width!==b.width||b.depthTexture.image.height!==b.height)&&(b.depthTexture.image.width=b.width,b.depthTexture.image.height=b.height,b.depthTexture.needsUpdate=!0),V(b.depthTexture,0);let K=i.get(b.depthTexture).__webglTexture,tt=ct(b);if(b.depthTexture.format===ps)nt(b)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,K,0,tt):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,K,0);else if(b.depthTexture.format===Ms)nt(b)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,K,0,tt):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,K,0);else throw new Error("Unknown depthTexture format")}function Bt(C){let b=i.get(C),k=C.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==C.depthTexture){let K=C.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),K){let tt=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,K.removeEventListener("dispose",tt)};K.addEventListener("dispose",tt),b.__depthDisposeCallback=tt}b.__boundDepthTexture=K}if(C.depthTexture&&!b.__autoAllocateDepthBuffer){if(k)throw new Error("target.depthTexture not supported in Cube render targets");ut(b.__webglFramebuffer,C)}else if(k){b.__webglDepthbuffer=[];for(let K=0;K<6;K++)if(e.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer[K]),b.__webglDepthbuffer[K]===void 0)b.__webglDepthbuffer[K]=n.createRenderbuffer(),wt(b.__webglDepthbuffer[K],C,!1);else{let tt=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,j=b.__webglDepthbuffer[K];n.bindRenderbuffer(n.RENDERBUFFER,j),n.framebufferRenderbuffer(n.FRAMEBUFFER,tt,n.RENDERBUFFER,j)}}else if(e.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=n.createRenderbuffer(),wt(b.__webglDepthbuffer,C,!1);else{let K=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,tt=b.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,tt),n.framebufferRenderbuffer(n.FRAMEBUFFER,K,n.RENDERBUFFER,tt)}e.bindFramebuffer(n.FRAMEBUFFER,null)}function kt(C,b,k){let K=i.get(C);b!==void 0&&rt(K.__webglFramebuffer,C,C.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),k!==void 0&&Bt(C)}function zt(C){let b=C.texture,k=i.get(C),K=i.get(b);C.addEventListener("dispose",A);let tt=C.textures,j=C.isWebGLCubeRenderTarget===!0,vt=tt.length>1;if(vt||(K.__webglTexture===void 0&&(K.__webglTexture=n.createTexture()),K.__version=b.version,o.memory.textures++),j){k.__webglFramebuffer=[];for(let pt=0;pt<6;pt++)if(b.mipmaps&&b.mipmaps.length>0){k.__webglFramebuffer[pt]=[];for(let yt=0;yt<b.mipmaps.length;yt++)k.__webglFramebuffer[pt][yt]=n.createFramebuffer()}else k.__webglFramebuffer[pt]=n.createFramebuffer()}else{if(b.mipmaps&&b.mipmaps.length>0){k.__webglFramebuffer=[];for(let pt=0;pt<b.mipmaps.length;pt++)k.__webglFramebuffer[pt]=n.createFramebuffer()}else k.__webglFramebuffer=n.createFramebuffer();if(vt)for(let pt=0,yt=tt.length;pt<yt;pt++){let Jt=i.get(tt[pt]);Jt.__webglTexture===void 0&&(Jt.__webglTexture=n.createTexture(),o.memory.textures++)}if(C.samples>0&&nt(C)===!1){k.__webglMultisampledFramebuffer=n.createFramebuffer(),k.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,k.__webglMultisampledFramebuffer);for(let pt=0;pt<tt.length;pt++){let yt=tt[pt];k.__webglColorRenderbuffer[pt]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,k.__webglColorRenderbuffer[pt]);let Jt=s.convert(yt.format,yt.colorSpace),st=s.convert(yt.type),St=y(yt.internalFormat,Jt,st,yt.colorSpace,C.isXRRenderTarget===!0),Vt=ct(C);n.renderbufferStorageMultisample(n.RENDERBUFFER,Vt,St,C.width,C.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+pt,n.RENDERBUFFER,k.__webglColorRenderbuffer[pt])}n.bindRenderbuffer(n.RENDERBUFFER,null),C.depthBuffer&&(k.__webglDepthRenderbuffer=n.createRenderbuffer(),wt(k.__webglDepthRenderbuffer,C,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(j){e.bindTexture(n.TEXTURE_CUBE_MAP,K.__webglTexture),xt(n.TEXTURE_CUBE_MAP,b);for(let pt=0;pt<6;pt++)if(b.mipmaps&&b.mipmaps.length>0)for(let yt=0;yt<b.mipmaps.length;yt++)rt(k.__webglFramebuffer[pt][yt],C,b,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+pt,yt);else rt(k.__webglFramebuffer[pt],C,b,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+pt,0);p(b)&&m(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(vt){for(let pt=0,yt=tt.length;pt<yt;pt++){let Jt=tt[pt],st=i.get(Jt);e.bindTexture(n.TEXTURE_2D,st.__webglTexture),xt(n.TEXTURE_2D,Jt),rt(k.__webglFramebuffer,C,Jt,n.COLOR_ATTACHMENT0+pt,n.TEXTURE_2D,0),p(Jt)&&m(n.TEXTURE_2D)}e.unbindTexture()}else{let pt=n.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(pt=C.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(pt,K.__webglTexture),xt(pt,b),b.mipmaps&&b.mipmaps.length>0)for(let yt=0;yt<b.mipmaps.length;yt++)rt(k.__webglFramebuffer[yt],C,b,n.COLOR_ATTACHMENT0,pt,yt);else rt(k.__webglFramebuffer,C,b,n.COLOR_ATTACHMENT0,pt,0);p(b)&&m(pt),e.unbindTexture()}C.depthBuffer&&Bt(C)}function qt(C){let b=C.textures;for(let k=0,K=b.length;k<K;k++){let tt=b[k];if(p(tt)){let j=C.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:n.TEXTURE_2D,vt=i.get(tt).__webglTexture;e.bindTexture(j,vt),m(j),e.unbindTexture()}}}let $=[],R=[];function at(C){if(C.samples>0){if(nt(C)===!1){let b=C.textures,k=C.width,K=C.height,tt=n.COLOR_BUFFER_BIT,j=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,vt=i.get(C),pt=b.length>1;if(pt)for(let yt=0;yt<b.length;yt++)e.bindFramebuffer(n.FRAMEBUFFER,vt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+yt,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,vt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+yt,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,vt.__webglMultisampledFramebuffer),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,vt.__webglFramebuffer);for(let yt=0;yt<b.length;yt++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(tt|=n.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(tt|=n.STENCIL_BUFFER_BIT)),pt){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,vt.__webglColorRenderbuffer[yt]);let Jt=i.get(b[yt]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Jt,0)}n.blitFramebuffer(0,0,k,K,0,0,k,K,tt,n.NEAREST),l===!0&&($.length=0,R.length=0,$.push(n.COLOR_ATTACHMENT0+yt),C.depthBuffer&&C.resolveDepthBuffer===!1&&($.push(j),R.push(j),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,R)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,$))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),pt)for(let yt=0;yt<b.length;yt++){e.bindFramebuffer(n.FRAMEBUFFER,vt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+yt,n.RENDERBUFFER,vt.__webglColorRenderbuffer[yt]);let Jt=i.get(b[yt]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,vt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+yt,n.TEXTURE_2D,Jt,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,vt.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.resolveDepthBuffer===!1&&l){let b=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[b])}}}function ct(C){return Math.min(r.maxSamples,C.samples)}function nt(C){let b=i.get(C);return C.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function lt(C){let b=o.render.frame;h.get(C)!==b&&(h.set(C,b),C.update())}function Et(C,b){let k=C.colorSpace,K=C.format,tt=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||k!==rr&&k!==Qi&&(ce.getTransfer(k)===ve?(K!==si||tt!==Ni)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",k)),b}function ft(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=F,this.resetTextureUnits=S,this.setTexture2D=V,this.setTexture2DArray=H,this.setTexture3D=U,this.setTextureCube=Q,this.rebindTextures=kt,this.setupRenderTarget=zt,this.updateRenderTargetMipmap=qt,this.updateMultisampleRenderTarget=at,this.setupDepthRenderbuffer=Bt,this.setupFrameBufferTexture=rt,this.useMultisampledRTT=nt}function f_(n,t){function e(i,r=Qi){let s,o=ce.getTransfer(r);if(i===Ni)return n.UNSIGNED_BYTE;if(i===Fh)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Oh)return n.UNSIGNED_SHORT_5_5_5_1;if(i===qf)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Wf)return n.BYTE;if(i===Xf)return n.SHORT;if(i===$s)return n.UNSIGNED_SHORT;if(i===Nh)return n.INT;if(i===Er)return n.UNSIGNED_INT;if(i===vi)return n.FLOAT;if(i===ho)return n.HALF_FLOAT;if(i===Yf)return n.ALPHA;if(i===Zf)return n.RGB;if(i===si)return n.RGBA;if(i===Jf)return n.LUMINANCE;if(i===jf)return n.LUMINANCE_ALPHA;if(i===ps)return n.DEPTH_COMPONENT;if(i===Ms)return n.DEPTH_STENCIL;if(i===Bh)return n.RED;if(i===kh)return n.RED_INTEGER;if(i===Kf)return n.RG;if(i===zh)return n.RG_INTEGER;if(i===Vh)return n.RGBA_INTEGER;if(i===ra||i===sa||i===oa||i===aa)if(o===ve)if(s=t.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===ra)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===sa)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===oa)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===aa)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=t.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===ra)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===sa)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===oa)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===aa)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===wc||i===Tc||i===Ac||i===Ec)if(s=t.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===wc)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Tc)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Ac)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Ec)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Cc||i===Rc||i===Pc)if(s=t.get("WEBGL_compressed_texture_etc"),s!==null){if(i===Cc||i===Rc)return o===ve?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===Pc)return o===ve?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Ic||i===Lc||i===Dc||i===Uc||i===Nc||i===Fc||i===Oc||i===Bc||i===kc||i===zc||i===Vc||i===Hc||i===Gc||i===Wc)if(s=t.get("WEBGL_compressed_texture_astc"),s!==null){if(i===Ic)return o===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Lc)return o===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Dc)return o===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Uc)return o===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Nc)return o===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Fc)return o===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Oc)return o===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Bc)return o===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===kc)return o===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===zc)return o===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Vc)return o===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Hc)return o===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Gc)return o===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Wc)return o===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===la||i===Xc||i===qc)if(s=t.get("EXT_texture_compression_bptc"),s!==null){if(i===la)return o===ve?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Xc)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===qc)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===$f||i===Yc||i===Zc||i===Jc)if(s=t.get("EXT_texture_compression_rgtc"),s!==null){if(i===la)return s.COMPRESSED_RED_RGTC1_EXT;if(i===Yc)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Zc)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Jc)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===ys?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}var hh=class extends Ze{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}},Je=class extends Fe{constructor(){super(),this.isGroup=!0,this.type="Group"}},d_={type:"move"},Ys=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Je,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Je,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Je,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let r=null,s=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(let x of t.hand.values()){let p=e.getJointPose(x,i),m=this._getHandJoint(c,x);p!==null&&(m.matrix.fromArray(p.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=p.radius),m.visible=p!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,g=.005;c.inputState.pinching&&d>f+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(s=e.getPose(t.gripSpace,i),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(r=e.getPose(t.targetRaySpace,i),r===null&&s!==null&&(r=s),r!==null&&(a.matrix.fromArray(r.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,r.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(r.linearVelocity)):a.hasLinearVelocity=!1,r.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(r.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(d_)))}return a!==null&&(a.visible=r!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new Je;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},p_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,m_=`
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

}`,uh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,i){if(this.texture===null){let r=new xn,s=t.properties.get(r);s.__webglTexture=e.texture,(e.depthNear!=i.depthNear||e.depthFar!=i.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=r}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new Gn({vertexShader:p_,fragmentShader:m_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new re(new en(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},fh=class extends nr{constructor(t,e){super();let i=this,r=null,s=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,g=null,x=new uh,p=e.getContextAttributes(),m=null,y=null,_=[],M=[],P=new dt,A=null,T=new Ze;T.layers.enable(1),T.viewport=new se;let I=new Ze;I.layers.enable(2),I.viewport=new se;let D=[T,I],v=new hh;v.layers.enable(1),v.layers.enable(2);let S=null,F=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(J){let rt=_[J];return rt===void 0&&(rt=new Ys,_[J]=rt),rt.getTargetRaySpace()},this.getControllerGrip=function(J){let rt=_[J];return rt===void 0&&(rt=new Ys,_[J]=rt),rt.getGripSpace()},this.getHand=function(J){let rt=_[J];return rt===void 0&&(rt=new Ys,_[J]=rt),rt.getHandSpace()};function z(J){let rt=M.indexOf(J.inputSource);if(rt===-1)return;let wt=_[rt];wt!==void 0&&(wt.update(J.inputSource,J.frame,c||o),wt.dispatchEvent({type:J.type,data:J.inputSource}))}function V(){r.removeEventListener("select",z),r.removeEventListener("selectstart",z),r.removeEventListener("selectend",z),r.removeEventListener("squeeze",z),r.removeEventListener("squeezestart",z),r.removeEventListener("squeezeend",z),r.removeEventListener("end",V),r.removeEventListener("inputsourceschange",H);for(let J=0;J<_.length;J++){let rt=M[J];rt!==null&&(M[J]=null,_[J].disconnect(rt))}S=null,F=null,x.reset(),t.setRenderTarget(m),f=null,d=null,u=null,r=null,y=null,Zt.stop(),i.isPresenting=!1,t.setPixelRatio(A),t.setSize(P.width,P.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(J){s=J,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(J){a=J,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(J){c=J},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return r},this.setSession=async function(J){if(r=J,r!==null){if(m=t.getRenderTarget(),r.addEventListener("select",z),r.addEventListener("selectstart",z),r.addEventListener("selectend",z),r.addEventListener("squeeze",z),r.addEventListener("squeezestart",z),r.addEventListener("squeezeend",z),r.addEventListener("end",V),r.addEventListener("inputsourceschange",H),p.xrCompatible!==!0&&await e.makeXRCompatible(),A=t.getPixelRatio(),t.getSize(P),r.renderState.layers===void 0){let rt={antialias:p.antialias,alpha:!0,depth:p.depth,stencil:p.stencil,framebufferScaleFactor:s};f=new XRWebGLLayer(r,e,rt),r.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new oi(f.framebufferWidth,f.framebufferHeight,{format:si,type:Ni,colorSpace:t.outputColorSpace,stencilBuffer:p.stencil})}else{let rt=null,wt=null,ut=null;p.depth&&(ut=p.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,rt=p.stencil?Ms:ps,wt=p.stencil?ys:Er);let Bt={colorFormat:e.RGBA8,depthFormat:ut,scaleFactor:s};u=new XRWebGLBinding(r,e),d=u.createProjectionLayer(Bt),r.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),y=new oi(d.textureWidth,d.textureHeight,{format:si,type:Ni,depthTexture:new Ea(d.textureWidth,d.textureHeight,wt,void 0,void 0,void 0,void 0,void 0,void 0,rt),stencilBuffer:p.stencil,colorSpace:t.outputColorSpace,samples:p.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await r.requestReferenceSpace(a),Zt.setContext(r),Zt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function H(J){for(let rt=0;rt<J.removed.length;rt++){let wt=J.removed[rt],ut=M.indexOf(wt);ut>=0&&(M[ut]=null,_[ut].disconnect(wt))}for(let rt=0;rt<J.added.length;rt++){let wt=J.added[rt],ut=M.indexOf(wt);if(ut===-1){for(let kt=0;kt<_.length;kt++)if(kt>=M.length){M.push(wt),ut=kt;break}else if(M[kt]===null){M[kt]=wt,ut=kt;break}if(ut===-1)break}let Bt=_[ut];Bt&&Bt.connect(wt)}}let U=new L,Q=new L;function G(J,rt,wt){U.setFromMatrixPosition(rt.matrixWorld),Q.setFromMatrixPosition(wt.matrixWorld);let ut=U.distanceTo(Q),Bt=rt.projectionMatrix.elements,kt=wt.projectionMatrix.elements,zt=Bt[14]/(Bt[10]-1),qt=Bt[14]/(Bt[10]+1),$=(Bt[9]+1)/Bt[5],R=(Bt[9]-1)/Bt[5],at=(Bt[8]-1)/Bt[0],ct=(kt[8]+1)/kt[0],nt=zt*at,lt=zt*ct,Et=ut/(-at+ct),ft=Et*-at;if(rt.matrixWorld.decompose(J.position,J.quaternion,J.scale),J.translateX(ft),J.translateZ(Et),J.matrixWorld.compose(J.position,J.quaternion,J.scale),J.matrixWorldInverse.copy(J.matrixWorld).invert(),Bt[10]===-1)J.projectionMatrix.copy(rt.projectionMatrix),J.projectionMatrixInverse.copy(rt.projectionMatrixInverse);else{let C=zt+Et,b=qt+Et,k=nt-ft,K=lt+(ut-ft),tt=$*qt/b*C,j=R*qt/b*C;J.projectionMatrix.makePerspective(k,K,tt,j,C,b),J.projectionMatrixInverse.copy(J.projectionMatrix).invert()}}function it(J,rt){rt===null?J.matrixWorld.copy(J.matrix):J.matrixWorld.multiplyMatrices(rt.matrixWorld,J.matrix),J.matrixWorldInverse.copy(J.matrixWorld).invert()}this.updateCamera=function(J){if(r===null)return;let rt=J.near,wt=J.far;x.texture!==null&&(x.depthNear>0&&(rt=x.depthNear),x.depthFar>0&&(wt=x.depthFar)),v.near=I.near=T.near=rt,v.far=I.far=T.far=wt,(S!==v.near||F!==v.far)&&(r.updateRenderState({depthNear:v.near,depthFar:v.far}),S=v.near,F=v.far);let ut=J.parent,Bt=v.cameras;it(v,ut);for(let kt=0;kt<Bt.length;kt++)it(Bt[kt],ut);Bt.length===2?G(v,T,I):v.projectionMatrix.copy(T.projectionMatrix),gt(J,v,ut)};function gt(J,rt,wt){wt===null?J.matrix.copy(rt.matrixWorld):(J.matrix.copy(wt.matrixWorld),J.matrix.invert(),J.matrix.multiply(rt.matrixWorld)),J.matrix.decompose(J.position,J.quaternion,J.scale),J.updateMatrixWorld(!0),J.projectionMatrix.copy(rt.projectionMatrix),J.projectionMatrixInverse.copy(rt.projectionMatrixInverse),J.isPerspectiveCamera&&(J.fov=bs*2*Math.atan(1/J.projectionMatrix.elements[5]),J.zoom=1)}this.getCamera=function(){return v},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(J){l=J,d!==null&&(d.fixedFoveation=J),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=J)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(v)};let xt=null;function Lt(J,rt){if(h=rt.getViewerPose(c||o),g=rt,h!==null){let wt=h.views;f!==null&&(t.setRenderTargetFramebuffer(y,f.framebuffer),t.setRenderTarget(y));let ut=!1;wt.length!==v.cameras.length&&(v.cameras.length=0,ut=!0);for(let kt=0;kt<wt.length;kt++){let zt=wt[kt],qt=null;if(f!==null)qt=f.getViewport(zt);else{let R=u.getViewSubImage(d,zt);qt=R.viewport,kt===0&&(t.setRenderTargetTextures(y,R.colorTexture,d.ignoreDepthValues?void 0:R.depthStencilTexture),t.setRenderTarget(y))}let $=D[kt];$===void 0&&($=new Ze,$.layers.enable(kt),$.viewport=new se,D[kt]=$),$.matrix.fromArray(zt.transform.matrix),$.matrix.decompose($.position,$.quaternion,$.scale),$.projectionMatrix.fromArray(zt.projectionMatrix),$.projectionMatrixInverse.copy($.projectionMatrix).invert(),$.viewport.set(qt.x,qt.y,qt.width,qt.height),kt===0&&(v.matrix.copy($.matrix),v.matrix.decompose(v.position,v.quaternion,v.scale)),ut===!0&&v.cameras.push($)}let Bt=r.enabledFeatures;if(Bt&&Bt.includes("depth-sensing")){let kt=u.getDepthInformation(wt[0]);kt&&kt.isValid&&kt.texture&&x.init(t,kt,r.renderState)}}for(let wt=0;wt<_.length;wt++){let ut=M[wt],Bt=_[wt];ut!==null&&Bt!==void 0&&Bt.update(ut,rt,c||o)}xt&&xt(J,rt),rt.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:rt}),g=null}let Zt=new id;Zt.setAnimationLoop(Lt),this.setAnimationLoop=function(J){xt=J},this.dispose=function(){}}},br=new _n,g_=new ne;function x_(n,t){function e(p,m){p.matrixAutoUpdate===!0&&p.updateMatrix(),m.value.copy(p.matrix)}function i(p,m){m.color.getRGB(p.fogColor.value,nd(n)),m.isFog?(p.fogNear.value=m.near,p.fogFar.value=m.far):m.isFogExp2&&(p.fogDensity.value=m.density)}function r(p,m,y,_,M){m.isMeshBasicMaterial||m.isMeshLambertMaterial?s(p,m):m.isMeshToonMaterial?(s(p,m),u(p,m)):m.isMeshPhongMaterial?(s(p,m),h(p,m)):m.isMeshStandardMaterial?(s(p,m),d(p,m),m.isMeshPhysicalMaterial&&f(p,m,M)):m.isMeshMatcapMaterial?(s(p,m),g(p,m)):m.isMeshDepthMaterial?s(p,m):m.isMeshDistanceMaterial?(s(p,m),x(p,m)):m.isMeshNormalMaterial?s(p,m):m.isLineBasicMaterial?(o(p,m),m.isLineDashedMaterial&&a(p,m)):m.isPointsMaterial?l(p,m,y,_):m.isSpriteMaterial?c(p,m):m.isShadowMaterial?(p.color.value.copy(m.color),p.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function s(p,m){p.opacity.value=m.opacity,m.color&&p.diffuse.value.copy(m.color),m.emissive&&p.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(p.map.value=m.map,e(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,e(m.alphaMap,p.alphaMapTransform)),m.bumpMap&&(p.bumpMap.value=m.bumpMap,e(m.bumpMap,p.bumpMapTransform),p.bumpScale.value=m.bumpScale,m.side===Tn&&(p.bumpScale.value*=-1)),m.normalMap&&(p.normalMap.value=m.normalMap,e(m.normalMap,p.normalMapTransform),p.normalScale.value.copy(m.normalScale),m.side===Tn&&p.normalScale.value.negate()),m.displacementMap&&(p.displacementMap.value=m.displacementMap,e(m.displacementMap,p.displacementMapTransform),p.displacementScale.value=m.displacementScale,p.displacementBias.value=m.displacementBias),m.emissiveMap&&(p.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,p.emissiveMapTransform)),m.specularMap&&(p.specularMap.value=m.specularMap,e(m.specularMap,p.specularMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest);let y=t.get(m),_=y.envMap,M=y.envMapRotation;_&&(p.envMap.value=_,br.copy(M),br.x*=-1,br.y*=-1,br.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(br.y*=-1,br.z*=-1),p.envMapRotation.value.setFromMatrix4(g_.makeRotationFromEuler(br)),p.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=m.reflectivity,p.ior.value=m.ior,p.refractionRatio.value=m.refractionRatio),m.lightMap&&(p.lightMap.value=m.lightMap,p.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,p.lightMapTransform)),m.aoMap&&(p.aoMap.value=m.aoMap,p.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,p.aoMapTransform))}function o(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,m.map&&(p.map.value=m.map,e(m.map,p.mapTransform))}function a(p,m){p.dashSize.value=m.dashSize,p.totalSize.value=m.dashSize+m.gapSize,p.scale.value=m.scale}function l(p,m,y,_){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.size.value=m.size*y,p.scale.value=_*.5,m.map&&(p.map.value=m.map,e(m.map,p.uvTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,e(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function c(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.rotation.value=m.rotation,m.map&&(p.map.value=m.map,e(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,e(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function h(p,m){p.specular.value.copy(m.specular),p.shininess.value=Math.max(m.shininess,1e-4)}function u(p,m){m.gradientMap&&(p.gradientMap.value=m.gradientMap)}function d(p,m){p.metalness.value=m.metalness,m.metalnessMap&&(p.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,p.metalnessMapTransform)),p.roughness.value=m.roughness,m.roughnessMap&&(p.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,p.roughnessMapTransform)),m.envMap&&(p.envMapIntensity.value=m.envMapIntensity)}function f(p,m,y){p.ior.value=m.ior,m.sheen>0&&(p.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),p.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(p.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,p.sheenColorMapTransform)),m.sheenRoughnessMap&&(p.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,p.sheenRoughnessMapTransform))),m.clearcoat>0&&(p.clearcoat.value=m.clearcoat,p.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(p.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,p.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(p.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Tn&&p.clearcoatNormalScale.value.negate())),m.dispersion>0&&(p.dispersion.value=m.dispersion),m.iridescence>0&&(p.iridescence.value=m.iridescence,p.iridescenceIOR.value=m.iridescenceIOR,p.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(p.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,p.iridescenceMapTransform)),m.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),m.transmission>0&&(p.transmission.value=m.transmission,p.transmissionSamplerMap.value=y.texture,p.transmissionSamplerSize.value.set(y.width,y.height),m.transmissionMap&&(p.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,p.transmissionMapTransform)),p.thickness.value=m.thickness,m.thicknessMap&&(p.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=m.attenuationDistance,p.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(p.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(p.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=m.specularIntensity,p.specularColor.value.copy(m.specularColor),m.specularColorMap&&(p.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,p.specularColorMapTransform)),m.specularIntensityMap&&(p.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,p.specularIntensityMapTransform))}function g(p,m){m.matcap&&(p.matcap.value=m.matcap)}function x(p,m){let y=t.get(m).light;p.referencePosition.value.setFromMatrixPosition(y.matrixWorld),p.nearDistance.value=y.shadow.camera.near,p.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:r}}function __(n,t,e,i){let r={},s={},o=[],a=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(y,_){let M=_.program;i.uniformBlockBinding(y,M)}function c(y,_){let M=r[y.id];M===void 0&&(g(y),M=h(y),r[y.id]=M,y.addEventListener("dispose",p));let P=_.program;i.updateUBOMapping(y,P);let A=t.render.frame;s[y.id]!==A&&(d(y),s[y.id]=A)}function h(y){let _=u();y.__bindingPointIndex=_;let M=n.createBuffer(),P=y.__size,A=y.usage;return n.bindBuffer(n.UNIFORM_BUFFER,M),n.bufferData(n.UNIFORM_BUFFER,P,A),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,_,M),M}function u(){for(let y=0;y<a;y++)if(o.indexOf(y)===-1)return o.push(y),y;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(y){let _=r[y.id],M=y.uniforms,P=y.__cache;n.bindBuffer(n.UNIFORM_BUFFER,_);for(let A=0,T=M.length;A<T;A++){let I=Array.isArray(M[A])?M[A]:[M[A]];for(let D=0,v=I.length;D<v;D++){let S=I[D];if(f(S,A,D,P)===!0){let F=S.__offset,z=Array.isArray(S.value)?S.value:[S.value],V=0;for(let H=0;H<z.length;H++){let U=z[H],Q=x(U);typeof U=="number"||typeof U=="boolean"?(S.__data[0]=U,n.bufferSubData(n.UNIFORM_BUFFER,F+V,S.__data)):U.isMatrix3?(S.__data[0]=U.elements[0],S.__data[1]=U.elements[1],S.__data[2]=U.elements[2],S.__data[3]=0,S.__data[4]=U.elements[3],S.__data[5]=U.elements[4],S.__data[6]=U.elements[5],S.__data[7]=0,S.__data[8]=U.elements[6],S.__data[9]=U.elements[7],S.__data[10]=U.elements[8],S.__data[11]=0):(U.toArray(S.__data,V),V+=Q.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,F,S.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function f(y,_,M,P){let A=y.value,T=_+"_"+M;if(P[T]===void 0)return typeof A=="number"||typeof A=="boolean"?P[T]=A:P[T]=A.clone(),!0;{let I=P[T];if(typeof A=="number"||typeof A=="boolean"){if(I!==A)return P[T]=A,!0}else if(I.equals(A)===!1)return I.copy(A),!0}return!1}function g(y){let _=y.uniforms,M=0,P=16;for(let T=0,I=_.length;T<I;T++){let D=Array.isArray(_[T])?_[T]:[_[T]];for(let v=0,S=D.length;v<S;v++){let F=D[v],z=Array.isArray(F.value)?F.value:[F.value];for(let V=0,H=z.length;V<H;V++){let U=z[V],Q=x(U),G=M%P,it=G%Q.boundary,gt=G+it;M+=it,gt!==0&&P-gt<Q.storage&&(M+=P-gt),F.__data=new Float32Array(Q.storage/Float32Array.BYTES_PER_ELEMENT),F.__offset=M,M+=Q.storage}}}let A=M%P;return A>0&&(M+=P-A),y.__size=M,y.__cache={},this}function x(y){let _={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(_.boundary=4,_.storage=4):y.isVector2?(_.boundary=8,_.storage=8):y.isVector3||y.isColor?(_.boundary=16,_.storage=12):y.isVector4?(_.boundary=16,_.storage=16):y.isMatrix3?(_.boundary=48,_.storage=48):y.isMatrix4?(_.boundary=64,_.storage=64):y.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",y),_}function p(y){let _=y.target;_.removeEventListener("dispose",p);let M=o.indexOf(_.__bindingPointIndex);o.splice(M,1),n.deleteBuffer(r[_.id]),delete r[_.id],delete s[_.id]}function m(){for(let y in r)n.deleteBuffer(r[y]);o=[],r={},s={}}return{bind:l,update:c,dispose:m}}var Ca=class{constructor(t={}){let{canvas:e=b0(),context:i=null,depth:r=!0,stencil:s=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1}=t;this.isWebGLRenderer=!0;let d;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=i.getContextAttributes().alpha}else d=o;let f=new Uint32Array(4),g=new Int32Array(4),x=null,p=null,m=[],y=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Hn,this.toneMapping=er,this.toneMappingExposure=1;let _=this,M=!1,P=0,A=0,T=null,I=-1,D=null,v=new se,S=new se,F=null,z=new Rt(0),V=0,H=e.width,U=e.height,Q=1,G=null,it=null,gt=new se(0,0,H,U),xt=new se(0,0,H,U),Lt=!1,Zt=new Qs,J=!1,rt=!1,wt=new ne,ut=new ne,Bt=new L,kt=new se,zt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},qt=!1;function $(){return T===null?Q:1}let R=i;function at(w,O){return e.getContext(w,O)}try{let w={alpha:!0,depth:r,stencil:s,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine","three.js r169"),e.addEventListener("webglcontextlost",E,!1),e.addEventListener("webglcontextrestored",Y,!1),e.addEventListener("webglcontextcreationerror",X,!1),R===null){let O="webgl2";if(R=at(O,w),R===null)throw at(O)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(w){throw console.error("THREE.WebGLRenderer: "+w.message),w}let ct,nt,lt,Et,ft,C,b,k,K,tt,j,vt,pt,yt,Jt,st,St,Vt,Gt,At,Qt,Yt,fe,N;function Mt(){ct=new U1(R),ct.init(),Yt=new f_(R,ct),nt=new C1(R,ct,t,Yt),lt=new c_(R),nt.reverseDepthBuffer&&lt.buffers.depth.setReversed(!0),Et=new O1(R),ft=new jx,C=new u_(R,ct,lt,ft,nt,Yt,Et),b=new P1(_),k=new D1(_),K=new W0(R),fe=new A1(R,K),tt=new N1(R,K,Et,fe),j=new k1(R,tt,K,Et),Gt=new B1(R,nt,C),st=new R1(ft),vt=new Jx(_,b,k,ct,nt,fe,st),pt=new x_(_,ft),yt=new $x,Jt=new r_(ct),Vt=new T1(_,b,k,lt,j,d,l),St=new a_(_,j,nt),N=new __(R,Et,nt,lt),At=new E1(R,ct,Et),Qt=new F1(R,ct,Et),Et.programs=vt.programs,_.capabilities=nt,_.extensions=ct,_.properties=ft,_.renderLists=yt,_.shadowMap=St,_.state=lt,_.info=Et}Mt();let Z=new fh(_,R);this.xr=Z,this.getContext=function(){return R},this.getContextAttributes=function(){return R.getContextAttributes()},this.forceContextLoss=function(){let w=ct.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=ct.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return Q},this.setPixelRatio=function(w){w!==void 0&&(Q=w,this.setSize(H,U,!1))},this.getSize=function(w){return w.set(H,U)},this.setSize=function(w,O,W=!0){if(Z.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}H=w,U=O,e.width=Math.floor(w*Q),e.height=Math.floor(O*Q),W===!0&&(e.style.width=w+"px",e.style.height=O+"px"),this.setViewport(0,0,w,O)},this.getDrawingBufferSize=function(w){return w.set(H*Q,U*Q).floor()},this.setDrawingBufferSize=function(w,O,W){H=w,U=O,Q=W,e.width=Math.floor(w*W),e.height=Math.floor(O*W),this.setViewport(0,0,w,O)},this.getCurrentViewport=function(w){return w.copy(v)},this.getViewport=function(w){return w.copy(gt)},this.setViewport=function(w,O,W,q){w.isVector4?gt.set(w.x,w.y,w.z,w.w):gt.set(w,O,W,q),lt.viewport(v.copy(gt).multiplyScalar(Q).round())},this.getScissor=function(w){return w.copy(xt)},this.setScissor=function(w,O,W,q){w.isVector4?xt.set(w.x,w.y,w.z,w.w):xt.set(w,O,W,q),lt.scissor(S.copy(xt).multiplyScalar(Q).round())},this.getScissorTest=function(){return Lt},this.setScissorTest=function(w){lt.setScissorTest(Lt=w)},this.setOpaqueSort=function(w){G=w},this.setTransparentSort=function(w){it=w},this.getClearColor=function(w){return w.copy(Vt.getClearColor())},this.setClearColor=function(){Vt.setClearColor.apply(Vt,arguments)},this.getClearAlpha=function(){return Vt.getClearAlpha()},this.setClearAlpha=function(){Vt.setClearAlpha.apply(Vt,arguments)},this.clear=function(w=!0,O=!0,W=!0){let q=0;if(w){let B=!1;if(T!==null){let ht=T.texture.format;B=ht===Vh||ht===zh||ht===kh}if(B){let ht=T.texture.type,bt=ht===Ni||ht===Er||ht===$s||ht===ys||ht===Fh||ht===Oh,Ct=Vt.getClearColor(),It=Vt.getClearAlpha(),Wt=Ct.r,Xt=Ct.g,Nt=Ct.b;bt?(f[0]=Wt,f[1]=Xt,f[2]=Nt,f[3]=It,R.clearBufferuiv(R.COLOR,0,f)):(g[0]=Wt,g[1]=Xt,g[2]=Nt,g[3]=It,R.clearBufferiv(R.COLOR,0,g))}else q|=R.COLOR_BUFFER_BIT}O&&(q|=R.DEPTH_BUFFER_BIT,R.clearDepth(this.capabilities.reverseDepthBuffer?0:1)),W&&(q|=R.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),R.clear(q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",E,!1),e.removeEventListener("webglcontextrestored",Y,!1),e.removeEventListener("webglcontextcreationerror",X,!1),yt.dispose(),Jt.dispose(),ft.dispose(),b.dispose(),k.dispose(),j.dispose(),fe.dispose(),N.dispose(),vt.dispose(),Z.dispose(),Z.removeEventListener("sessionstart",Pn),Z.removeEventListener("sessionend",ie),Ue.stop()};function E(w){w.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),M=!0}function Y(){console.log("THREE.WebGLRenderer: Context Restored."),M=!1;let w=Et.autoReset,O=St.enabled,W=St.autoUpdate,q=St.needsUpdate,B=St.type;Mt(),Et.autoReset=w,St.enabled=O,St.autoUpdate=W,St.needsUpdate=q,St.type=B}function X(w){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function _t(w){let O=w.target;O.removeEventListener("dispose",_t),Pt(O)}function Pt(w){Dt(w),ft.remove(w)}function Dt(w){let O=ft.get(w).programs;O!==void 0&&(O.forEach(function(W){vt.releaseProgram(W)}),w.isShaderMaterial&&vt.releaseShaderCache(w))}this.renderBufferDirect=function(w,O,W,q,B,ht){O===null&&(O=zt);let bt=B.isMesh&&B.matrixWorld.determinant()<0,Ct=xp(w,O,W,q,B);lt.setMaterial(q,bt);let It=W.index,Wt=1;if(q.wireframe===!0){if(It=tt.getWireframeAttribute(W),It===void 0)return;Wt=2}let Xt=W.drawRange,Nt=W.attributes.position,he=Xt.start*Wt,_e=(Xt.start+Xt.count)*Wt;ht!==null&&(he=Math.max(he,ht.start*Wt),_e=Math.min(_e,(ht.start+ht.count)*Wt)),It!==null?(he=Math.max(he,0),_e=Math.min(_e,It.count)):Nt!=null&&(he=Math.max(he,0),_e=Math.min(_e,Nt.count));let Ie=_e-he;if(Ie<0||Ie===1/0)return;fe.setup(B,q,Ct,W,It);let In,ae=At;if(It!==null&&(In=K.get(It),ae=Qt,ae.setIndex(In)),B.isMesh)q.wireframe===!0?(lt.setLineWidth(q.wireframeLinewidth*$()),ae.setMode(R.LINES)):ae.setMode(R.TRIANGLES);else if(B.isLine){let Ft=q.linewidth;Ft===void 0&&(Ft=1),lt.setLineWidth(Ft*$()),B.isLineSegments?ae.setMode(R.LINES):B.isLineLoop?ae.setMode(R.LINE_LOOP):ae.setMode(R.LINE_STRIP)}else B.isPoints?ae.setMode(R.POINTS):B.isSprite&&ae.setMode(R.TRIANGLES);if(B.isBatchedMesh)if(B._multiDrawInstances!==null)ae.renderMultiDrawInstances(B._multiDrawStarts,B._multiDrawCounts,B._multiDrawCount,B._multiDrawInstances);else if(ct.get("WEBGL_multi_draw"))ae.renderMultiDraw(B._multiDrawStarts,B._multiDrawCounts,B._multiDrawCount);else{let Ft=B._multiDrawStarts,sn=B._multiDrawCounts,le=B._multiDrawCount,Qn=It?K.get(It).bytesPerElement:1,Zr=ft.get(q).currentProgram.getUniforms();for(let Ln=0;Ln<le;Ln++)Zr.setValue(R,"_gl_DrawID",Ln),ae.render(Ft[Ln]/Qn,sn[Ln])}else if(B.isInstancedMesh)ae.renderInstances(he,Ie,B.count);else if(W.isInstancedBufferGeometry){let Ft=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,sn=Math.min(W.instanceCount,Ft);ae.renderInstances(he,Ie,sn)}else ae.render(he,Ie)};function et(w,O,W){w.transparent===!0&&w.side===Te&&w.forceSinglePass===!1?(w.side=Tn,w.needsUpdate=!0,Sn(w,O,W),w.side=yi,w.needsUpdate=!0,Sn(w,O,W),w.side=Te):Sn(w,O,W)}this.compile=function(w,O,W=null){W===null&&(W=w),p=Jt.get(W),p.init(O),y.push(p),W.traverseVisible(function(B){B.isLight&&B.layers.test(O.layers)&&(p.pushLight(B),B.castShadow&&p.pushShadow(B))}),w!==W&&w.traverseVisible(function(B){B.isLight&&B.layers.test(O.layers)&&(p.pushLight(B),B.castShadow&&p.pushShadow(B))}),p.setupLights();let q=new Set;return w.traverse(function(B){if(!(B.isMesh||B.isPoints||B.isLine||B.isSprite))return;let ht=B.material;if(ht)if(Array.isArray(ht))for(let bt=0;bt<ht.length;bt++){let Ct=ht[bt];et(Ct,W,B),q.add(Ct)}else et(ht,W,B),q.add(ht)}),y.pop(),p=null,q},this.compileAsync=function(w,O,W=null){let q=this.compile(w,O,W);return new Promise(B=>{function ht(){if(q.forEach(function(bt){ft.get(bt).currentProgram.isReady()&&q.delete(bt)}),q.size===0){B(w);return}setTimeout(ht,10)}ct.get("KHR_parallel_shader_compile")!==null?ht():setTimeout(ht,10)})};let Ut=null;function ee(w){Ut&&Ut(w)}function Pn(){Ue.stop()}function ie(){Ue.start()}let Ue=new id;Ue.setAnimationLoop(ee),typeof self<"u"&&Ue.setContext(self),this.setAnimationLoop=function(w){Ut=w,Z.setAnimationLoop(w),w===null?Ue.stop():Ue.start()},Z.addEventListener("sessionstart",Pn),Z.addEventListener("sessionend",ie),this.render=function(w,O){if(O!==void 0&&O.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(M===!0)return;if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),Z.enabled===!0&&Z.isPresenting===!0&&(Z.cameraAutoUpdate===!0&&Z.updateCamera(O),O=Z.getCamera()),w.isScene===!0&&w.onBeforeRender(_,w,O,T),p=Jt.get(w,y.length),p.init(O),y.push(p),ut.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),Zt.setFromProjectionMatrix(ut),rt=this.localClippingEnabled,J=st.init(this.clippingPlanes,rt),x=yt.get(w,m.length),x.init(),m.push(x),Z.enabled===!0&&Z.isPresenting===!0){let ht=_.xr.getDepthSensingMesh();ht!==null&&qr(ht,O,-1/0,_.sortObjects)}qr(w,O,0,_.sortObjects),x.finish(),_.sortObjects===!0&&x.sort(G,it),qt=Z.enabled===!1||Z.isPresenting===!1||Z.hasDepthSensing()===!1,qt&&Vt.addToRenderList(x,w),this.info.render.frame++,J===!0&&st.beginShadows();let W=p.state.shadowsArray;St.render(W,w,O),J===!0&&st.endShadows(),this.info.autoReset===!0&&this.info.reset();let q=x.opaque,B=x.transmissive;if(p.setupLights(),O.isArrayCamera){let ht=O.cameras;if(B.length>0)for(let bt=0,Ct=ht.length;bt<Ct;bt++){let It=ht[bt];Co(q,B,w,It)}qt&&Vt.render(w);for(let bt=0,Ct=ht.length;bt<Ct;bt++){let It=ht[bt];gr(x,w,It,It.viewport)}}else B.length>0&&Co(q,B,w,O),qt&&Vt.render(w),gr(x,w,O);T!==null&&(C.updateMultisampleRenderTarget(T),C.updateRenderTargetMipmap(T)),w.isScene===!0&&w.onAfterRender(_,w,O),fe.resetDefaultState(),I=-1,D=null,y.pop(),y.length>0?(p=y[y.length-1],J===!0&&st.setGlobalState(_.clippingPlanes,p.state.camera)):p=null,m.pop(),m.length>0?x=m[m.length-1]:x=null};function qr(w,O,W,q){if(w.visible===!1)return;if(w.layers.test(O.layers)){if(w.isGroup)W=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(O);else if(w.isLight)p.pushLight(w),w.castShadow&&p.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||Zt.intersectsSprite(w)){q&&kt.setFromMatrixPosition(w.matrixWorld).applyMatrix4(ut);let bt=j.update(w),Ct=w.material;Ct.visible&&x.push(w,bt,Ct,W,kt.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||Zt.intersectsObject(w))){let bt=j.update(w),Ct=w.material;if(q&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),kt.copy(w.boundingSphere.center)):(bt.boundingSphere===null&&bt.computeBoundingSphere(),kt.copy(bt.boundingSphere.center)),kt.applyMatrix4(w.matrixWorld).applyMatrix4(ut)),Array.isArray(Ct)){let It=bt.groups;for(let Wt=0,Xt=It.length;Wt<Xt;Wt++){let Nt=It[Wt],he=Ct[Nt.materialIndex];he&&he.visible&&x.push(w,bt,he,W,kt.z,Nt)}}else Ct.visible&&x.push(w,bt,Ct,W,kt.z,null)}}let ht=w.children;for(let bt=0,Ct=ht.length;bt<Ct;bt++)qr(ht[bt],O,W,q)}function gr(w,O,W,q){let B=w.opaque,ht=w.transmissive,bt=w.transparent;p.setupLightsView(W),J===!0&&st.setGlobalState(_.clippingPlanes,W),q&&lt.viewport(v.copy(q)),B.length>0&&Yr(B,O,W),ht.length>0&&Yr(ht,O,W),bt.length>0&&Yr(bt,O,W),lt.buffers.depth.setTest(!0),lt.buffers.depth.setMask(!0),lt.buffers.color.setMask(!0),lt.setPolygonOffset(!1)}function Co(w,O,W,q){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[q.id]===void 0&&(p.state.transmissionRenderTarget[q.id]=new oi(1,1,{generateMipmaps:!0,type:ct.has("EXT_color_buffer_half_float")||ct.has("EXT_color_buffer_float")?ho:Ni,minFilter:Di,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ce.workingColorSpace}));let ht=p.state.transmissionRenderTarget[q.id],bt=q.viewport||v;ht.setSize(bt.z,bt.w);let Ct=_.getRenderTarget();_.setRenderTarget(ht),_.getClearColor(z),V=_.getClearAlpha(),V<1&&_.setClearColor(16777215,.5),_.clear(),qt&&Vt.render(W);let It=_.toneMapping;_.toneMapping=er;let Wt=q.viewport;if(q.viewport!==void 0&&(q.viewport=void 0),p.setupLightsView(q),J===!0&&st.setGlobalState(_.clippingPlanes,q),Yr(w,W,q),C.updateMultisampleRenderTarget(ht),C.updateRenderTargetMipmap(ht),ct.has("WEBGL_multisampled_render_to_texture")===!1){let Xt=!1;for(let Nt=0,he=O.length;Nt<he;Nt++){let _e=O[Nt],Ie=_e.object,In=_e.geometry,ae=_e.material,Ft=_e.group;if(ae.side===Te&&Ie.layers.test(q.layers)){let sn=ae.side;ae.side=Tn,ae.needsUpdate=!0,Ro(Ie,W,q,In,ae,Ft),ae.side=sn,ae.needsUpdate=!0,Xt=!0}}Xt===!0&&(C.updateMultisampleRenderTarget(ht),C.updateRenderTargetMipmap(ht))}_.setRenderTarget(Ct),_.setClearColor(z,V),Wt!==void 0&&(q.viewport=Wt),_.toneMapping=It}function Yr(w,O,W){let q=O.isScene===!0?O.overrideMaterial:null;for(let B=0,ht=w.length;B<ht;B++){let bt=w[B],Ct=bt.object,It=bt.geometry,Wt=q===null?bt.material:q,Xt=bt.group;Ct.layers.test(W.layers)&&Ro(Ct,O,W,It,Wt,Xt)}}function Ro(w,O,W,q,B,ht){w.onBeforeRender(_,O,W,q,B,ht),w.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),B.onBeforeRender(_,O,W,q,w,ht),B.transparent===!0&&B.side===Te&&B.forceSinglePass===!1?(B.side=Tn,B.needsUpdate=!0,_.renderBufferDirect(W,O,q,B,w,ht),B.side=yi,B.needsUpdate=!0,_.renderBufferDirect(W,O,q,B,w,ht),B.side=Te):_.renderBufferDirect(W,O,q,B,w,ht),w.onAfterRender(_,O,W,q,B,ht)}function Sn(w,O,W){O.isScene!==!0&&(O=zt);let q=ft.get(w),B=p.state.lights,ht=p.state.shadowsArray,bt=B.state.version,Ct=vt.getParameters(w,B.state,ht,O,W),It=vt.getProgramCacheKey(Ct),Wt=q.programs;q.environment=w.isMeshStandardMaterial?O.environment:null,q.fog=O.fog,q.envMap=(w.isMeshStandardMaterial?k:b).get(w.envMap||q.environment),q.envMapRotation=q.environment!==null&&w.envMap===null?O.environmentRotation:w.envMapRotation,Wt===void 0&&(w.addEventListener("dispose",_t),Wt=new Map,q.programs=Wt);let Xt=Wt.get(It);if(Xt!==void 0){if(q.currentProgram===Xt&&q.lightsStateVersion===bt)return Xi(w,Ct),Xt}else Ct.uniforms=vt.getUniforms(w),w.onBeforeCompile(Ct,_),Xt=vt.acquireProgram(Ct,It),Wt.set(It,Xt),q.uniforms=Ct.uniforms;let Nt=q.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Nt.clippingPlanes=st.uniform),Xi(w,Ct),q.needsLights=vp(w),q.lightsStateVersion=bt,q.needsLights&&(Nt.ambientLightColor.value=B.state.ambient,Nt.lightProbe.value=B.state.probe,Nt.directionalLights.value=B.state.directional,Nt.directionalLightShadows.value=B.state.directionalShadow,Nt.spotLights.value=B.state.spot,Nt.spotLightShadows.value=B.state.spotShadow,Nt.rectAreaLights.value=B.state.rectArea,Nt.ltc_1.value=B.state.rectAreaLTC1,Nt.ltc_2.value=B.state.rectAreaLTC2,Nt.pointLights.value=B.state.point,Nt.pointLightShadows.value=B.state.pointShadow,Nt.hemisphereLights.value=B.state.hemi,Nt.directionalShadowMap.value=B.state.directionalShadowMap,Nt.directionalShadowMatrix.value=B.state.directionalShadowMatrix,Nt.spotShadowMap.value=B.state.spotShadowMap,Nt.spotLightMatrix.value=B.state.spotLightMatrix,Nt.spotLightMap.value=B.state.spotLightMap,Nt.pointShadowMap.value=B.state.pointShadowMap,Nt.pointShadowMatrix.value=B.state.pointShadowMatrix),q.currentProgram=Xt,q.uniformsList=null,Xt}function xi(w){if(w.uniformsList===null){let O=w.currentProgram.getUniforms();w.uniformsList=gs.seqWithValue(O.seq,w.uniforms)}return w.uniformsList}function Xi(w,O){let W=ft.get(w);W.outputColorSpace=O.outputColorSpace,W.batching=O.batching,W.batchingColor=O.batchingColor,W.instancing=O.instancing,W.instancingColor=O.instancingColor,W.instancingMorph=O.instancingMorph,W.skinning=O.skinning,W.morphTargets=O.morphTargets,W.morphNormals=O.morphNormals,W.morphColors=O.morphColors,W.morphTargetsCount=O.morphTargetsCount,W.numClippingPlanes=O.numClippingPlanes,W.numIntersection=O.numClipIntersection,W.vertexAlphas=O.vertexAlphas,W.vertexTangents=O.vertexTangents,W.toneMapping=O.toneMapping}function xp(w,O,W,q,B){O.isScene!==!0&&(O=zt),C.resetTextureUnits();let ht=O.fog,bt=q.isMeshStandardMaterial?O.environment:null,Ct=T===null?_.outputColorSpace:T.isXRRenderTarget===!0?T.texture.colorSpace:rr,It=(q.isMeshStandardMaterial?k:b).get(q.envMap||bt),Wt=q.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,Xt=!!W.attributes.tangent&&(!!q.normalMap||q.anisotropy>0),Nt=!!W.morphAttributes.position,he=!!W.morphAttributes.normal,_e=!!W.morphAttributes.color,Ie=er;q.toneMapped&&(T===null||T.isXRRenderTarget===!0)&&(Ie=_.toneMapping);let In=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,ae=In!==void 0?In.length:0,Ft=ft.get(q),sn=p.state.lights;if(J===!0&&(rt===!0||w!==D)){let zn=w===D&&q.id===I;st.setState(q,w,zn)}let le=!1;q.version===Ft.__version?(Ft.needsLights&&Ft.lightsStateVersion!==sn.state.version||Ft.outputColorSpace!==Ct||B.isBatchedMesh&&Ft.batching===!1||!B.isBatchedMesh&&Ft.batching===!0||B.isBatchedMesh&&Ft.batchingColor===!0&&B.colorTexture===null||B.isBatchedMesh&&Ft.batchingColor===!1&&B.colorTexture!==null||B.isInstancedMesh&&Ft.instancing===!1||!B.isInstancedMesh&&Ft.instancing===!0||B.isSkinnedMesh&&Ft.skinning===!1||!B.isSkinnedMesh&&Ft.skinning===!0||B.isInstancedMesh&&Ft.instancingColor===!0&&B.instanceColor===null||B.isInstancedMesh&&Ft.instancingColor===!1&&B.instanceColor!==null||B.isInstancedMesh&&Ft.instancingMorph===!0&&B.morphTexture===null||B.isInstancedMesh&&Ft.instancingMorph===!1&&B.morphTexture!==null||Ft.envMap!==It||q.fog===!0&&Ft.fog!==ht||Ft.numClippingPlanes!==void 0&&(Ft.numClippingPlanes!==st.numPlanes||Ft.numIntersection!==st.numIntersection)||Ft.vertexAlphas!==Wt||Ft.vertexTangents!==Xt||Ft.morphTargets!==Nt||Ft.morphNormals!==he||Ft.morphColors!==_e||Ft.toneMapping!==Ie||Ft.morphTargetsCount!==ae)&&(le=!0):(le=!0,Ft.__version=q.version);let Qn=Ft.currentProgram;le===!0&&(Qn=Sn(q,O,B));let Zr=!1,Ln=!1,Pl=!1,Ne=Qn.getUniforms(),qi=Ft.uniforms;if(lt.useProgram(Qn.program)&&(Zr=!0,Ln=!0,Pl=!0),q.id!==I&&(I=q.id,Ln=!0),Zr||D!==w){nt.reverseDepthBuffer?(wt.copy(w.projectionMatrix),w0(wt),T0(wt),Ne.setValue(R,"projectionMatrix",wt)):Ne.setValue(R,"projectionMatrix",w.projectionMatrix),Ne.setValue(R,"viewMatrix",w.matrixWorldInverse);let zn=Ne.map.cameraPosition;zn!==void 0&&zn.setValue(R,Bt.setFromMatrixPosition(w.matrixWorld)),nt.logarithmicDepthBuffer&&Ne.setValue(R,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(q.isMeshPhongMaterial||q.isMeshToonMaterial||q.isMeshLambertMaterial||q.isMeshBasicMaterial||q.isMeshStandardMaterial||q.isShaderMaterial)&&Ne.setValue(R,"isOrthographic",w.isOrthographicCamera===!0),D!==w&&(D=w,Ln=!0,Pl=!0)}if(B.isSkinnedMesh){Ne.setOptional(R,B,"bindMatrix"),Ne.setOptional(R,B,"bindMatrixInverse");let zn=B.skeleton;zn&&(zn.boneTexture===null&&zn.computeBoneTexture(),Ne.setValue(R,"boneTexture",zn.boneTexture,C))}B.isBatchedMesh&&(Ne.setOptional(R,B,"batchingTexture"),Ne.setValue(R,"batchingTexture",B._matricesTexture,C),Ne.setOptional(R,B,"batchingIdTexture"),Ne.setValue(R,"batchingIdTexture",B._indirectTexture,C),Ne.setOptional(R,B,"batchingColorTexture"),B._colorsTexture!==null&&Ne.setValue(R,"batchingColorTexture",B._colorsTexture,C));let Il=W.morphAttributes;if((Il.position!==void 0||Il.normal!==void 0||Il.color!==void 0)&&Gt.update(B,W,Qn),(Ln||Ft.receiveShadow!==B.receiveShadow)&&(Ft.receiveShadow=B.receiveShadow,Ne.setValue(R,"receiveShadow",B.receiveShadow)),q.isMeshGouraudMaterial&&q.envMap!==null&&(qi.envMap.value=It,qi.flipEnvMap.value=It.isCubeTexture&&It.isRenderTargetTexture===!1?-1:1),q.isMeshStandardMaterial&&q.envMap===null&&O.environment!==null&&(qi.envMapIntensity.value=O.environmentIntensity),Ln&&(Ne.setValue(R,"toneMappingExposure",_.toneMappingExposure),Ft.needsLights&&_p(qi,Pl),ht&&q.fog===!0&&pt.refreshFogUniforms(qi,ht),pt.refreshMaterialUniforms(qi,q,Q,U,p.state.transmissionRenderTarget[w.id]),gs.upload(R,xi(Ft),qi,C)),q.isShaderMaterial&&q.uniformsNeedUpdate===!0&&(gs.upload(R,xi(Ft),qi,C),q.uniformsNeedUpdate=!1),q.isSpriteMaterial&&Ne.setValue(R,"center",B.center),Ne.setValue(R,"modelViewMatrix",B.modelViewMatrix),Ne.setValue(R,"normalMatrix",B.normalMatrix),Ne.setValue(R,"modelMatrix",B.matrixWorld),q.isShaderMaterial||q.isRawShaderMaterial){let zn=q.uniformsGroups;for(let Ll=0,yp=zn.length;Ll<yp;Ll++){let Du=zn[Ll];N.update(Du,Qn),N.bind(Du,Qn)}}return Qn}function _p(w,O){w.ambientLightColor.needsUpdate=O,w.lightProbe.needsUpdate=O,w.directionalLights.needsUpdate=O,w.directionalLightShadows.needsUpdate=O,w.pointLights.needsUpdate=O,w.pointLightShadows.needsUpdate=O,w.spotLights.needsUpdate=O,w.spotLightShadows.needsUpdate=O,w.rectAreaLights.needsUpdate=O,w.hemisphereLights.needsUpdate=O}function vp(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return P},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return T},this.setRenderTargetTextures=function(w,O,W){ft.get(w.texture).__webglTexture=O,ft.get(w.depthTexture).__webglTexture=W;let q=ft.get(w);q.__hasExternalTextures=!0,q.__autoAllocateDepthBuffer=W===void 0,q.__autoAllocateDepthBuffer||ct.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),q.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(w,O){let W=ft.get(w);W.__webglFramebuffer=O,W.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(w,O=0,W=0){T=w,P=O,A=W;let q=!0,B=null,ht=!1,bt=!1;if(w){let It=ft.get(w);if(It.__useDefaultFramebuffer!==void 0)lt.bindFramebuffer(R.FRAMEBUFFER,null),q=!1;else if(It.__webglFramebuffer===void 0)C.setupRenderTarget(w);else if(It.__hasExternalTextures)C.rebindTextures(w,ft.get(w.texture).__webglTexture,ft.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let Nt=w.depthTexture;if(It.__boundDepthTexture!==Nt){if(Nt!==null&&ft.has(Nt)&&(w.width!==Nt.image.width||w.height!==Nt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");C.setupDepthRenderbuffer(w)}}let Wt=w.texture;(Wt.isData3DTexture||Wt.isDataArrayTexture||Wt.isCompressedArrayTexture)&&(bt=!0);let Xt=ft.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Xt[O])?B=Xt[O][W]:B=Xt[O],ht=!0):w.samples>0&&C.useMultisampledRTT(w)===!1?B=ft.get(w).__webglMultisampledFramebuffer:Array.isArray(Xt)?B=Xt[W]:B=Xt,v.copy(w.viewport),S.copy(w.scissor),F=w.scissorTest}else v.copy(gt).multiplyScalar(Q).floor(),S.copy(xt).multiplyScalar(Q).floor(),F=Lt;if(lt.bindFramebuffer(R.FRAMEBUFFER,B)&&q&&lt.drawBuffers(w,B),lt.viewport(v),lt.scissor(S),lt.setScissorTest(F),ht){let It=ft.get(w.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_CUBE_MAP_POSITIVE_X+O,It.__webglTexture,W)}else if(bt){let It=ft.get(w.texture),Wt=O||0;R.framebufferTextureLayer(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,It.__webglTexture,W||0,Wt)}I=-1},this.readRenderTargetPixels=function(w,O,W,q,B,ht,bt){if(!(w&&w.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ct=ft.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&bt!==void 0&&(Ct=Ct[bt]),Ct){lt.bindFramebuffer(R.FRAMEBUFFER,Ct);try{let It=w.texture,Wt=It.format,Xt=It.type;if(!nt.textureFormatReadable(Wt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!nt.textureTypeReadable(Xt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=w.width-q&&W>=0&&W<=w.height-B&&R.readPixels(O,W,q,B,Yt.convert(Wt),Yt.convert(Xt),ht)}finally{let It=T!==null?ft.get(T).__webglFramebuffer:null;lt.bindFramebuffer(R.FRAMEBUFFER,It)}}},this.readRenderTargetPixelsAsync=async function(w,O,W,q,B,ht,bt){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ct=ft.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&bt!==void 0&&(Ct=Ct[bt]),Ct){let It=w.texture,Wt=It.format,Xt=It.type;if(!nt.textureFormatReadable(Wt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!nt.textureTypeReadable(Xt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(O>=0&&O<=w.width-q&&W>=0&&W<=w.height-B){lt.bindFramebuffer(R.FRAMEBUFFER,Ct);let Nt=R.createBuffer();R.bindBuffer(R.PIXEL_PACK_BUFFER,Nt),R.bufferData(R.PIXEL_PACK_BUFFER,ht.byteLength,R.STREAM_READ),R.readPixels(O,W,q,B,Yt.convert(Wt),Yt.convert(Xt),0);let he=T!==null?ft.get(T).__webglFramebuffer:null;lt.bindFramebuffer(R.FRAMEBUFFER,he);let _e=R.fenceSync(R.SYNC_GPU_COMMANDS_COMPLETE,0);return R.flush(),await S0(R,_e,4),R.bindBuffer(R.PIXEL_PACK_BUFFER,Nt),R.getBufferSubData(R.PIXEL_PACK_BUFFER,0,ht),R.deleteBuffer(Nt),R.deleteSync(_e),ht}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(w,O=null,W=0){w.isTexture!==!0&&(ca("WebGLRenderer: copyFramebufferToTexture function signature has changed."),O=arguments[0]||null,w=arguments[1]);let q=Math.pow(2,-W),B=Math.floor(w.image.width*q),ht=Math.floor(w.image.height*q),bt=O!==null?O.x:0,Ct=O!==null?O.y:0;C.setTexture2D(w,0),R.copyTexSubImage2D(R.TEXTURE_2D,W,0,0,bt,Ct,B,ht),lt.unbindTexture()},this.copyTextureToTexture=function(w,O,W=null,q=null,B=0){w.isTexture!==!0&&(ca("WebGLRenderer: copyTextureToTexture function signature has changed."),q=arguments[0]||null,w=arguments[1],O=arguments[2],B=arguments[3]||0,W=null);let ht,bt,Ct,It,Wt,Xt;W!==null?(ht=W.max.x-W.min.x,bt=W.max.y-W.min.y,Ct=W.min.x,It=W.min.y):(ht=w.image.width,bt=w.image.height,Ct=0,It=0),q!==null?(Wt=q.x,Xt=q.y):(Wt=0,Xt=0);let Nt=Yt.convert(O.format),he=Yt.convert(O.type);C.setTexture2D(O,0),R.pixelStorei(R.UNPACK_FLIP_Y_WEBGL,O.flipY),R.pixelStorei(R.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),R.pixelStorei(R.UNPACK_ALIGNMENT,O.unpackAlignment);let _e=R.getParameter(R.UNPACK_ROW_LENGTH),Ie=R.getParameter(R.UNPACK_IMAGE_HEIGHT),In=R.getParameter(R.UNPACK_SKIP_PIXELS),ae=R.getParameter(R.UNPACK_SKIP_ROWS),Ft=R.getParameter(R.UNPACK_SKIP_IMAGES),sn=w.isCompressedTexture?w.mipmaps[B]:w.image;R.pixelStorei(R.UNPACK_ROW_LENGTH,sn.width),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,sn.height),R.pixelStorei(R.UNPACK_SKIP_PIXELS,Ct),R.pixelStorei(R.UNPACK_SKIP_ROWS,It),w.isDataTexture?R.texSubImage2D(R.TEXTURE_2D,B,Wt,Xt,ht,bt,Nt,he,sn.data):w.isCompressedTexture?R.compressedTexSubImage2D(R.TEXTURE_2D,B,Wt,Xt,sn.width,sn.height,Nt,sn.data):R.texSubImage2D(R.TEXTURE_2D,B,Wt,Xt,ht,bt,Nt,he,sn),R.pixelStorei(R.UNPACK_ROW_LENGTH,_e),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,Ie),R.pixelStorei(R.UNPACK_SKIP_PIXELS,In),R.pixelStorei(R.UNPACK_SKIP_ROWS,ae),R.pixelStorei(R.UNPACK_SKIP_IMAGES,Ft),B===0&&O.generateMipmaps&&R.generateMipmap(R.TEXTURE_2D),lt.unbindTexture()},this.copyTextureToTexture3D=function(w,O,W=null,q=null,B=0){w.isTexture!==!0&&(ca("WebGLRenderer: copyTextureToTexture3D function signature has changed."),W=arguments[0]||null,q=arguments[1]||null,w=arguments[2],O=arguments[3],B=arguments[4]||0);let ht,bt,Ct,It,Wt,Xt,Nt,he,_e,Ie=w.isCompressedTexture?w.mipmaps[B]:w.image;W!==null?(ht=W.max.x-W.min.x,bt=W.max.y-W.min.y,Ct=W.max.z-W.min.z,It=W.min.x,Wt=W.min.y,Xt=W.min.z):(ht=Ie.width,bt=Ie.height,Ct=Ie.depth,It=0,Wt=0,Xt=0),q!==null?(Nt=q.x,he=q.y,_e=q.z):(Nt=0,he=0,_e=0);let In=Yt.convert(O.format),ae=Yt.convert(O.type),Ft;if(O.isData3DTexture)C.setTexture3D(O,0),Ft=R.TEXTURE_3D;else if(O.isDataArrayTexture||O.isCompressedArrayTexture)C.setTexture2DArray(O,0),Ft=R.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}R.pixelStorei(R.UNPACK_FLIP_Y_WEBGL,O.flipY),R.pixelStorei(R.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),R.pixelStorei(R.UNPACK_ALIGNMENT,O.unpackAlignment);let sn=R.getParameter(R.UNPACK_ROW_LENGTH),le=R.getParameter(R.UNPACK_IMAGE_HEIGHT),Qn=R.getParameter(R.UNPACK_SKIP_PIXELS),Zr=R.getParameter(R.UNPACK_SKIP_ROWS),Ln=R.getParameter(R.UNPACK_SKIP_IMAGES);R.pixelStorei(R.UNPACK_ROW_LENGTH,Ie.width),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,Ie.height),R.pixelStorei(R.UNPACK_SKIP_PIXELS,It),R.pixelStorei(R.UNPACK_SKIP_ROWS,Wt),R.pixelStorei(R.UNPACK_SKIP_IMAGES,Xt),w.isDataTexture||w.isData3DTexture?R.texSubImage3D(Ft,B,Nt,he,_e,ht,bt,Ct,In,ae,Ie.data):O.isCompressedArrayTexture?R.compressedTexSubImage3D(Ft,B,Nt,he,_e,ht,bt,Ct,In,Ie.data):R.texSubImage3D(Ft,B,Nt,he,_e,ht,bt,Ct,In,ae,Ie),R.pixelStorei(R.UNPACK_ROW_LENGTH,sn),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,le),R.pixelStorei(R.UNPACK_SKIP_PIXELS,Qn),R.pixelStorei(R.UNPACK_SKIP_ROWS,Zr),R.pixelStorei(R.UNPACK_SKIP_IMAGES,Ln),B===0&&O.generateMipmaps&&R.generateMipmap(Ft),lt.unbindTexture()},this.initRenderTarget=function(w){ft.get(w).__webglFramebuffer===void 0&&C.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?C.setTextureCube(w,0):w.isData3DTexture?C.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?C.setTexture2DArray(w,0):C.setTexture2D(w,0),lt.unbindTexture()},this.resetState=function(){P=0,A=0,T=null,lt.reset(),fe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ui}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=t===Gh?"display-p3":"srgb",e.unpackColorSpace=ce.workingColorSpace===Ya?"display-p3":"srgb"}},Ra=class n{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new Rt(t),this.density=e}clone(){return new n(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var Pa=class extends Fe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new _n,this.environmentIntensity=1,this.environmentRotation=new _n,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}};var to=class extends xn{constructor(t=null,e=1,i=1,r,s,o,a,l,c=wn,h=wn,u,d){super(null,o,a,l,c,h,r,s,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var eo=class extends an{constructor(t,e,i,r=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},cs=new ne,If=new ne,Ko=[],Lf=new Fi,v_=new ne,Vs=new re,Hs=new ir,Cr=class extends re{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new eo(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let r=0;r<i;r++)this.setMatrixAt(r,v_)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Fi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,cs),Lf.copy(t.boundingBox).applyMatrix4(cs),this.boundingBox.union(Lf)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new ir),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,cs),Hs.copy(t.boundingSphere).applyMatrix4(cs),this.boundingSphere.union(Hs)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let i=e.morphTargetInfluences,r=this.morphTexture.source.data.data,s=i.length+1,o=t*s+1;for(let a=0;a<i.length;a++)i[a]=r[o+a]}raycast(t,e){let i=this.matrixWorld,r=this.count;if(Vs.geometry=this.geometry,Vs.material=this.material,Vs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Hs.copy(this.boundingSphere),Hs.applyMatrix4(i),t.ray.intersectsSphere(Hs)!==!1))for(let s=0;s<r;s++){this.getMatrixAt(s,cs),If.multiplyMatrices(i,cs),Vs.matrixWorld=If,Vs.raycast(t,Ko);for(let o=0,a=Ko.length;o<a;o++){let l=Ko[o];l.instanceId=s,l.object=this,e.push(l)}Ko.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new eo(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){let i=e.morphTargetInfluences,r=i.length+1;this.morphTexture===null&&(this.morphTexture=new to(new Float32Array(r*this.count),r,this.count,Bh,vi));let s=this.morphTexture.source.data.data,o=0;for(let c=0;c<i.length;c++)o+=i[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=r*t;s[l]=a,s.set(i,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}};var no=class extends Oi{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Rt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Df=new ne,dh=new va,$o=new ir,Qo=new L,Ia=class extends Fe{constructor(t=new de,e=new no){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){let i=this.geometry,r=this.matrixWorld,s=t.params.Points.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),$o.copy(i.boundingSphere),$o.applyMatrix4(r),$o.radius+=s,t.ray.intersectsSphere($o)===!1)return;Df.copy(r).invert(),dh.copy(t.ray).applyMatrix4(Df);let a=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=i.index,u=i.attributes.position;if(c!==null){let d=Math.max(0,o.start),f=Math.min(c.count,o.start+o.count);for(let g=d,x=f;g<x;g++){let p=c.getX(g);Qo.fromBufferAttribute(u,p),Uf(Qo,p,l,r,t,e,this)}}else{let d=Math.max(0,o.start),f=Math.min(u.count,o.start+o.count);for(let g=d,x=f;g<x;g++)Qo.fromBufferAttribute(u,g),Uf(Qo,g,l,r,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let r=e[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=r.length;s<o;s++){let a=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}};function Uf(n,t,e,i,r,s,o){let a=dh.distanceSqToPoint(n);if(a<e){let l=new L;dh.closestPointToPoint(n,l),l.applyMatrix4(i);let c=r.ray.origin.distanceTo(l);if(c<r.near||c>r.far)return;s.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var Wn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){let i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],i,r=this.getPoint(0),s=0;e.push(0);for(let o=1;o<=t;o++)i=this.getPoint(o/t),s+=i.distanceTo(r),e.push(s),r=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){let i=this.getLengths(),r=0,s=i.length,o;e?o=e:o=t*i[s-1];let a=0,l=s-1,c;for(;a<=l;)if(r=Math.floor(a+(l-a)/2),c=i[r]-o,c<0)a=r+1;else if(c>0)l=r-1;else{l=r;break}if(r=l,i[r]===o)return r/(s-1);let h=i[r],d=i[r+1]-h,f=(o-h)/d;return(r+f)/(s-1)}getTangent(t,e){let r=t-1e-4,s=t+1e-4;r<0&&(r=0),s>1&&(s=1);let o=this.getPoint(r),a=this.getPoint(s),l=e||(o.isVector2?new dt:new L);return l.copy(a).sub(o).normalize(),l}getTangentAt(t,e){let i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e){let i=new L,r=[],s=[],o=[],a=new L,l=new ne;for(let f=0;f<=t;f++){let g=f/t;r[f]=this.getTangentAt(g,new L)}s[0]=new L,o[0]=new L;let c=Number.MAX_VALUE,h=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);h<=c&&(c=h,i.set(1,0,0)),u<=c&&(c=u,i.set(0,1,0)),d<=c&&i.set(0,0,1),a.crossVectors(r[0],i).normalize(),s[0].crossVectors(r[0],a),o[0].crossVectors(r[0],s[0]);for(let f=1;f<=t;f++){if(s[f]=s[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(r[f-1],r[f]),a.length()>Number.EPSILON){a.normalize();let g=Math.acos(on(r[f-1].dot(r[f]),-1,1));s[f].applyMatrix4(l.makeRotationAxis(a,g))}o[f].crossVectors(r[f],s[f])}if(e===!0){let f=Math.acos(on(s[0].dot(s[t]),-1,1));f/=t,r[0].dot(a.crossVectors(s[0],s[t]))>0&&(f=-f);for(let g=1;g<=t;g++)s[g].applyMatrix4(l.makeRotationAxis(r[g],f*g)),o[g].crossVectors(r[g],s[g])}return{tangents:r,normals:s,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},io=class extends Wn{constructor(t=0,e=0,i=1,r=1,s=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=r,this.aStartAngle=s,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(t,e=new dt){let i=e,r=Math.PI*2,s=this.aEndAngle-this.aStartAngle,o=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=r;for(;s>r;)s-=r;s<Number.EPSILON&&(o?s=0:s=r),this.aClockwise===!0&&!o&&(s===r?s=-r:s=s-r);let a=this.aStartAngle+t*s,l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return i.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},ph=class extends io{constructor(t,e,i,r,s,o){super(t,e,i,i,r,s,o),this.isArcCurve=!0,this.type="ArcCurve"}};function qh(){let n=0,t=0,e=0,i=0;function r(s,o,a,l){n=s,t=a,e=-3*s+3*o-2*a-l,i=2*s-2*o+a+l}return{initCatmullRom:function(s,o,a,l,c){r(o,a,c*(a-s),c*(l-o))},initNonuniformCatmullRom:function(s,o,a,l,c,h,u){let d=(o-s)/c-(a-s)/(c+h)+(a-o)/h,f=(a-o)/h-(l-o)/(h+u)+(l-a)/u;d*=h,f*=h,r(o,a,d,f)},calc:function(s){let o=s*s,a=o*s;return n+t*s+e*o+i*a}}}var ta=new L,lc=new qh,cc=new qh,hc=new qh,ci=class extends Wn{constructor(t=[],e=!1,i="centripetal",r=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=r}getPoint(t,e=new L){let i=e,r=this.points,s=r.length,o=(s-(this.closed?0:1))*t,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/s)+1)*s:l===0&&a===s-1&&(a=s-2,l=1);let c,h;this.closed||a>0?c=r[(a-1)%s]:(ta.subVectors(r[0],r[1]).add(r[0]),c=ta);let u=r[a%s],d=r[(a+1)%s];if(this.closed||a+2<s?h=r[(a+2)%s]:(ta.subVectors(r[s-1],r[s-2]).add(r[s-1]),h=ta),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,g=Math.pow(c.distanceToSquared(u),f),x=Math.pow(u.distanceToSquared(d),f),p=Math.pow(d.distanceToSquared(h),f);x<1e-4&&(x=1),g<1e-4&&(g=x),p<1e-4&&(p=x),lc.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,g,x,p),cc.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,g,x,p),hc.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,g,x,p)}else this.curveType==="catmullrom"&&(lc.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),cc.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),hc.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return i.set(lc.calc(l),cc.calc(l),hc.calc(l)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let r=t.points[e];this.points.push(r.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let r=this.points[e];t.points.push(r.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let r=t.points[e];this.points.push(new L().fromArray(r))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function Nf(n,t,e,i,r){let s=(i-t)*.5,o=(r-e)*.5,a=n*n,l=n*a;return(2*e-2*i+s+o)*l+(-3*e+3*i-2*s-o)*a+s*n+e}function y_(n,t){let e=1-n;return e*e*t}function M_(n,t){return 2*(1-n)*n*t}function b_(n,t){return n*n*t}function Zs(n,t,e,i){return y_(n,t)+M_(n,e)+b_(n,i)}function S_(n,t){let e=1-n;return e*e*e*t}function w_(n,t){let e=1-n;return 3*e*e*n*t}function T_(n,t){return 3*(1-n)*n*n*t}function A_(n,t){return n*n*n*t}function Js(n,t,e,i,r){return S_(n,t)+w_(n,e)+T_(n,i)+A_(n,r)}var La=class extends Wn{constructor(t=new dt,e=new dt,i=new dt,r=new dt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=r}getPoint(t,e=new dt){let i=e,r=this.v0,s=this.v1,o=this.v2,a=this.v3;return i.set(Js(t,r.x,s.x,o.x,a.x),Js(t,r.y,s.y,o.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},mh=class extends Wn{constructor(t=new L,e=new L,i=new L,r=new L){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=r}getPoint(t,e=new L){let i=e,r=this.v0,s=this.v1,o=this.v2,a=this.v3;return i.set(Js(t,r.x,s.x,o.x,a.x),Js(t,r.y,s.y,o.y,a.y),Js(t,r.z,s.z,o.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Da=class extends Wn{constructor(t=new dt,e=new dt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new dt){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new dt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},gh=class extends Wn{constructor(t=new L,e=new L){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new L){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new L){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ua=class extends Wn{constructor(t=new dt,e=new dt,i=new dt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new dt){let i=e,r=this.v0,s=this.v1,o=this.v2;return i.set(Zs(t,r.x,s.x,o.x),Zs(t,r.y,s.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Na=class extends Wn{constructor(t=new L,e=new L,i=new L){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new L){let i=e,r=this.v0,s=this.v1,o=this.v2;return i.set(Zs(t,r.x,s.x,o.x),Zs(t,r.y,s.y,o.y),Zs(t,r.z,s.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Fa=class extends Wn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new dt){let i=e,r=this.points,s=(r.length-1)*t,o=Math.floor(s),a=s-o,l=r[o===0?o:o-1],c=r[o],h=r[o>r.length-2?r.length-1:o+1],u=r[o>r.length-3?r.length-1:o+2];return i.set(Nf(a,l.x,c.x,h.x,u.x),Nf(a,l.y,c.y,h.y,u.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let r=t.points[e];this.points.push(r.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let r=this.points[e];t.points.push(r.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let r=t.points[e];this.points.push(new dt().fromArray(r))}return this}},Oa=Object.freeze({__proto__:null,ArcCurve:ph,CatmullRomCurve3:ci,CubicBezierCurve:La,CubicBezierCurve3:mh,EllipseCurve:io,LineCurve:Da,LineCurve3:gh,QuadraticBezierCurve:Ua,QuadraticBezierCurve3:Na,SplineCurve:Fa}),xh=class extends Wn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Oa[i](e,t))}return this}getPoint(t,e){let i=t*this.getLength(),r=this.getCurveLengths(),s=0;for(;s<r.length;){if(r[s]>=i){let o=r[s]-i,a=this.curves[s],l=a.getLength(),c=l===0?0:1-o/l;return a.getPointAt(c,e)}s++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let i=0,r=this.curves.length;i<r;i++)e+=this.curves[i].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],i;for(let r=0,s=this.curves;r<s.length;r++){let o=s[r],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,l=o.getPoints(a);for(let c=0;c<l.length;c++){let h=l[c];i&&i.equals(h)||(e.push(h),i=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){let r=t.curves[e];this.curves.push(r.clone())}return this.autoClose=t.autoClose,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,i=this.curves.length;e<i;e++){let r=this.curves[e];t.curves.push(r.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){let r=t.curves[e];this.curves.push(new Oa[r.type]().fromJSON(r))}return this}},Ba=class extends xh{constructor(t){super(),this.type="Path",this.currentPoint=new dt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,i=t.length;e<i;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let i=new Da(this.currentPoint.clone(),new dt(t,e));return this.curves.push(i),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,i,r){let s=new Ua(this.currentPoint.clone(),new dt(t,e),new dt(i,r));return this.curves.push(s),this.currentPoint.set(i,r),this}bezierCurveTo(t,e,i,r,s,o){let a=new La(this.currentPoint.clone(),new dt(t,e),new dt(i,r),new dt(s,o));return this.curves.push(a),this.currentPoint.set(s,o),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),i=new Fa(e);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,i,r,s,o){let a=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+a,e+l,i,r,s,o),this}absarc(t,e,i,r,s,o){return this.absellipse(t,e,i,i,r,s,o),this}ellipse(t,e,i,r,s,o,a,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,i,r,s,o,a,l),this}absellipse(t,e,i,r,s,o,a,l){let c=new io(t,e,i,r,s,o,a,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}};var Bi=class n extends de{constructor(t=1,e=1,i=1,r=32,s=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:r,heightSegments:s,openEnded:o,thetaStart:a,thetaLength:l};let c=this;r=Math.floor(r),s=Math.floor(s);let h=[],u=[],d=[],f=[],g=0,x=[],p=i/2,m=0;y(),o===!1&&(t>0&&_(!0),e>0&&_(!1)),this.setIndex(h),this.setAttribute("position",new $t(u,3)),this.setAttribute("normal",new $t(d,3)),this.setAttribute("uv",new $t(f,2));function y(){let M=new L,P=new L,A=0,T=(e-t)/i;for(let I=0;I<=s;I++){let D=[],v=I/s,S=v*(e-t)+t;for(let F=0;F<=r;F++){let z=F/r,V=z*l+a,H=Math.sin(V),U=Math.cos(V);P.x=S*H,P.y=-v*i+p,P.z=S*U,u.push(P.x,P.y,P.z),M.set(H,T,U).normalize(),d.push(M.x,M.y,M.z),f.push(z,1-v),D.push(g++)}x.push(D)}for(let I=0;I<r;I++)for(let D=0;D<s;D++){let v=x[D][I],S=x[D+1][I],F=x[D+1][I+1],z=x[D][I+1];t>0&&(h.push(v,S,z),A+=3),e>0&&(h.push(S,F,z),A+=3)}c.addGroup(m,A,0),m+=A}function _(M){let P=g,A=new dt,T=new L,I=0,D=M===!0?t:e,v=M===!0?1:-1;for(let F=1;F<=r;F++)u.push(0,p*v,0),d.push(0,v,0),f.push(.5,.5),g++;let S=g;for(let F=0;F<=r;F++){let V=F/r*l+a,H=Math.cos(V),U=Math.sin(V);T.x=D*U,T.y=p*v,T.z=D*H,u.push(T.x,T.y,T.z),d.push(0,v,0),A.x=H*.5+.5,A.y=U*.5*v+.5,f.push(A.x,A.y),g++}for(let F=0;F<r;F++){let z=P+F,V=S+F;M===!0?h.push(V,V+1,z):h.push(V+1,V,z),I+=3}c.addGroup(m,I,M===!0?1:2),m+=I}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var _h=class n extends de{constructor(t=[],e=[],i=1,r=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:i,detail:r};let s=[],o=[];a(r),c(i),h(),this.setAttribute("position",new $t(s,3)),this.setAttribute("normal",new $t(s.slice(),3)),this.setAttribute("uv",new $t(o,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function a(y){let _=new L,M=new L,P=new L;for(let A=0;A<e.length;A+=3)f(e[A+0],_),f(e[A+1],M),f(e[A+2],P),l(_,M,P,y)}function l(y,_,M,P){let A=P+1,T=[];for(let I=0;I<=A;I++){T[I]=[];let D=y.clone().lerp(M,I/A),v=_.clone().lerp(M,I/A),S=A-I;for(let F=0;F<=S;F++)F===0&&I===A?T[I][F]=D:T[I][F]=D.clone().lerp(v,F/S)}for(let I=0;I<A;I++)for(let D=0;D<2*(A-I)-1;D++){let v=Math.floor(D/2);D%2===0?(d(T[I][v+1]),d(T[I+1][v]),d(T[I][v])):(d(T[I][v+1]),d(T[I+1][v+1]),d(T[I+1][v]))}}function c(y){let _=new L;for(let M=0;M<s.length;M+=3)_.x=s[M+0],_.y=s[M+1],_.z=s[M+2],_.normalize().multiplyScalar(y),s[M+0]=_.x,s[M+1]=_.y,s[M+2]=_.z}function h(){let y=new L;for(let _=0;_<s.length;_+=3){y.x=s[_+0],y.y=s[_+1],y.z=s[_+2];let M=p(y)/2/Math.PI+.5,P=m(y)/Math.PI+.5;o.push(M,1-P)}g(),u()}function u(){for(let y=0;y<o.length;y+=6){let _=o[y+0],M=o[y+2],P=o[y+4],A=Math.max(_,M,P),T=Math.min(_,M,P);A>.9&&T<.1&&(_<.2&&(o[y+0]+=1),M<.2&&(o[y+2]+=1),P<.2&&(o[y+4]+=1))}}function d(y){s.push(y.x,y.y,y.z)}function f(y,_){let M=y*3;_.x=t[M+0],_.y=t[M+1],_.z=t[M+2]}function g(){let y=new L,_=new L,M=new L,P=new L,A=new dt,T=new dt,I=new dt;for(let D=0,v=0;D<s.length;D+=9,v+=6){y.set(s[D+0],s[D+1],s[D+2]),_.set(s[D+3],s[D+4],s[D+5]),M.set(s[D+6],s[D+7],s[D+8]),A.set(o[v+0],o[v+1]),T.set(o[v+2],o[v+3]),I.set(o[v+4],o[v+5]),P.copy(y).add(_).add(M).divideScalar(3);let S=p(P);x(A,v+0,y,S),x(T,v+2,_,S),x(I,v+4,M,S)}}function x(y,_,M,P){P<0&&y.x===1&&(o[_]=y.x-1),M.x===0&&M.z===0&&(o[_]=P/2/Math.PI+.5)}function p(y){return Math.atan2(y.z,-y.x)}function m(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.vertices,t.indices,t.radius,t.details)}},ka=class n extends _h{constructor(t=1,e=0){let i=(1+Math.sqrt(5))/2,r=1/i,s=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-r,-i,0,-r,i,0,r,-i,0,r,i,-r,-i,0,-r,i,0,r,-i,0,r,i,0,-i,0,-r,i,0,-r,-i,0,r,i,0,r],o=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(s,o,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new n(t.radius,t.detail)}};var ws=class extends Ba{constructor(t){super(t),this.uuid=Dr(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let i=0,r=this.holes.length;i<r;i++)e[i]=this.holes[i].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){let r=t.holes[e];this.holes.push(r.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,i=this.holes.length;e<i;e++){let r=this.holes[e];t.holes.push(r.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){let r=t.holes[e];this.holes.push(new Ba().fromJSON(r))}return this}},E_={triangulate:function(n,t,e=2){let i=t&&t.length,r=i?t[0]*e:n.length,s=ld(n,0,r,e,!0),o=[];if(!s||s.next===s.prev)return o;let a,l,c,h,u,d,f;if(i&&(s=L_(n,t,s,e)),n.length>80*e){a=c=n[0],l=h=n[1];for(let g=e;g<r;g+=e)u=n[g],d=n[g+1],u<a&&(a=u),d<l&&(l=d),u>c&&(c=u),d>h&&(h=d);f=Math.max(c-a,h-l),f=f!==0?32767/f:0}return ro(s,o,e,a,l,f,0),o}};function ld(n,t,e,i,r){let s,o;if(r===G_(n,t,e,i)>0)for(s=t;s<e;s+=i)o=Ff(s,n[s],n[s+1],o);else for(s=e-i;s>=t;s-=i)o=Ff(s,n[s],n[s+1],o);return o&&ja(o,o.next)&&(oo(o),o=o.next),o}function Rr(n,t){if(!n)return n;t||(t=n);let e=n,i;do if(i=!1,!e.steiner&&(ja(e,e.next)||Ae(e.prev,e,e.next)===0)){if(oo(e),e=t=e.prev,e===e.next)break;i=!0}else e=e.next;while(i||e!==t);return t}function ro(n,t,e,i,r,s,o){if(!n)return;!o&&s&&O_(n,i,r,s);let a=n,l,c;for(;n.prev!==n.next;){if(l=n.prev,c=n.next,s?R_(n,i,r,s):C_(n)){t.push(l.i/e|0),t.push(n.i/e|0),t.push(c.i/e|0),oo(n),n=c.next,a=c.next;continue}if(n=c,n===a){o?o===1?(n=P_(Rr(n),t,e),ro(n,t,e,i,r,s,2)):o===2&&I_(n,t,e,i,r,s):ro(Rr(n),t,e,i,r,s,1);break}}}function C_(n){let t=n.prev,e=n,i=n.next;if(Ae(t,e,i)>=0)return!1;let r=t.x,s=e.x,o=i.x,a=t.y,l=e.y,c=i.y,h=r<s?r<o?r:o:s<o?s:o,u=a<l?a<c?a:c:l<c?l:c,d=r>s?r>o?r:o:s>o?s:o,f=a>l?a>c?a:c:l>c?l:c,g=i.next;for(;g!==t;){if(g.x>=h&&g.x<=d&&g.y>=u&&g.y<=f&&fs(r,a,s,l,o,c,g.x,g.y)&&Ae(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function R_(n,t,e,i){let r=n.prev,s=n,o=n.next;if(Ae(r,s,o)>=0)return!1;let a=r.x,l=s.x,c=o.x,h=r.y,u=s.y,d=o.y,f=a<l?a<c?a:c:l<c?l:c,g=h<u?h<d?h:d:u<d?u:d,x=a>l?a>c?a:c:l>c?l:c,p=h>u?h>d?h:d:u>d?u:d,m=vh(f,g,t,e,i),y=vh(x,p,t,e,i),_=n.prevZ,M=n.nextZ;for(;_&&_.z>=m&&M&&M.z<=y;){if(_.x>=f&&_.x<=x&&_.y>=g&&_.y<=p&&_!==r&&_!==o&&fs(a,h,l,u,c,d,_.x,_.y)&&Ae(_.prev,_,_.next)>=0||(_=_.prevZ,M.x>=f&&M.x<=x&&M.y>=g&&M.y<=p&&M!==r&&M!==o&&fs(a,h,l,u,c,d,M.x,M.y)&&Ae(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;_&&_.z>=m;){if(_.x>=f&&_.x<=x&&_.y>=g&&_.y<=p&&_!==r&&_!==o&&fs(a,h,l,u,c,d,_.x,_.y)&&Ae(_.prev,_,_.next)>=0)return!1;_=_.prevZ}for(;M&&M.z<=y;){if(M.x>=f&&M.x<=x&&M.y>=g&&M.y<=p&&M!==r&&M!==o&&fs(a,h,l,u,c,d,M.x,M.y)&&Ae(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function P_(n,t,e){let i=n;do{let r=i.prev,s=i.next.next;!ja(r,s)&&cd(r,i,i.next,s)&&so(r,s)&&so(s,r)&&(t.push(r.i/e|0),t.push(i.i/e|0),t.push(s.i/e|0),oo(i),oo(i.next),i=n=s),i=i.next}while(i!==n);return Rr(i)}function I_(n,t,e,i,r,s){let o=n;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&z_(o,a)){let l=hd(o,a);o=Rr(o,o.next),l=Rr(l,l.next),ro(o,t,e,i,r,s,0),ro(l,t,e,i,r,s,0);return}a=a.next}o=o.next}while(o!==n)}function L_(n,t,e,i){let r=[],s,o,a,l,c;for(s=0,o=t.length;s<o;s++)a=t[s]*i,l=s<o-1?t[s+1]*i:n.length,c=ld(n,a,l,i,!1),c===c.next&&(c.steiner=!0),r.push(k_(c));for(r.sort(D_),s=0;s<r.length;s++)e=U_(r[s],e);return e}function D_(n,t){return n.x-t.x}function U_(n,t){let e=N_(n,t);if(!e)return t;let i=hd(e,n);return Rr(i,i.next),Rr(e,e.next)}function N_(n,t){let e=t,i=-1/0,r,s=n.x,o=n.y;do{if(o<=e.y&&o>=e.next.y&&e.next.y!==e.y){let d=e.x+(o-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(d<=s&&d>i&&(i=d,r=e.x<e.next.x?e:e.next,d===s))return r}e=e.next}while(e!==t);if(!r)return null;let a=r,l=r.x,c=r.y,h=1/0,u;e=r;do s>=e.x&&e.x>=l&&s!==e.x&&fs(o<c?s:i,o,l,c,o<c?i:s,o,e.x,e.y)&&(u=Math.abs(o-e.y)/(s-e.x),so(e,n)&&(u<h||u===h&&(e.x>r.x||e.x===r.x&&F_(r,e)))&&(r=e,h=u)),e=e.next;while(e!==a);return r}function F_(n,t){return Ae(n.prev,n,t.prev)<0&&Ae(t.next,n,n.next)<0}function O_(n,t,e,i){let r=n;do r.z===0&&(r.z=vh(r.x,r.y,t,e,i)),r.prevZ=r.prev,r.nextZ=r.next,r=r.next;while(r!==n);r.prevZ.nextZ=null,r.prevZ=null,B_(r)}function B_(n){let t,e,i,r,s,o,a,l,c=1;do{for(e=n,n=null,s=null,o=0;e;){for(o++,i=e,a=0,t=0;t<c&&(a++,i=i.nextZ,!!i);t++);for(l=c;a>0||l>0&&i;)a!==0&&(l===0||!i||e.z<=i.z)?(r=e,e=e.nextZ,a--):(r=i,i=i.nextZ,l--),s?s.nextZ=r:n=r,r.prevZ=s,s=r;e=i}s.nextZ=null,c*=2}while(o>1);return n}function vh(n,t,e,i,r){return n=(n-e)*r|0,t=(t-i)*r|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,n|t<<1}function k_(n){let t=n,e=n;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==n);return e}function fs(n,t,e,i,r,s,o,a){return(r-o)*(t-a)>=(n-o)*(s-a)&&(n-o)*(i-a)>=(e-o)*(t-a)&&(e-o)*(s-a)>=(r-o)*(i-a)}function z_(n,t){return n.next.i!==t.i&&n.prev.i!==t.i&&!V_(n,t)&&(so(n,t)&&so(t,n)&&H_(n,t)&&(Ae(n.prev,n,t.prev)||Ae(n,t.prev,t))||ja(n,t)&&Ae(n.prev,n,n.next)>0&&Ae(t.prev,t,t.next)>0)}function Ae(n,t,e){return(t.y-n.y)*(e.x-t.x)-(t.x-n.x)*(e.y-t.y)}function ja(n,t){return n.x===t.x&&n.y===t.y}function cd(n,t,e,i){let r=na(Ae(n,t,e)),s=na(Ae(n,t,i)),o=na(Ae(e,i,n)),a=na(Ae(e,i,t));return!!(r!==s&&o!==a||r===0&&ea(n,e,t)||s===0&&ea(n,i,t)||o===0&&ea(e,n,i)||a===0&&ea(e,t,i))}function ea(n,t,e){return t.x<=Math.max(n.x,e.x)&&t.x>=Math.min(n.x,e.x)&&t.y<=Math.max(n.y,e.y)&&t.y>=Math.min(n.y,e.y)}function na(n){return n>0?1:n<0?-1:0}function V_(n,t){let e=n;do{if(e.i!==n.i&&e.next.i!==n.i&&e.i!==t.i&&e.next.i!==t.i&&cd(e,e.next,n,t))return!0;e=e.next}while(e!==n);return!1}function so(n,t){return Ae(n.prev,n,n.next)<0?Ae(n,t,n.next)>=0&&Ae(n,n.prev,t)>=0:Ae(n,t,n.prev)<0||Ae(n,n.next,t)<0}function H_(n,t){let e=n,i=!1,r=(n.x+t.x)/2,s=(n.y+t.y)/2;do e.y>s!=e.next.y>s&&e.next.y!==e.y&&r<(e.next.x-e.x)*(s-e.y)/(e.next.y-e.y)+e.x&&(i=!i),e=e.next;while(e!==n);return i}function hd(n,t){let e=new yh(n.i,n.x,n.y),i=new yh(t.i,t.x,t.y),r=n.next,s=t.prev;return n.next=t,t.prev=n,e.next=r,r.prev=e,i.next=e,e.prev=i,s.next=i,i.prev=s,i}function Ff(n,t,e,i){let r=new yh(n,t,e);return i?(r.next=i.next,r.prev=i,i.next.prev=r,i.next=r):(r.prev=r,r.next=r),r}function oo(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function yh(n,t,e){this.i=n,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function G_(n,t,e,i){let r=0;for(let s=t,o=e-i;s<e;s+=i)r+=(n[o]-n[s])*(n[s+1]+n[o+1]),o=s;return r}var js=class n{static area(t){let e=t.length,i=0;for(let r=e-1,s=0;s<e;r=s++)i+=t[r].x*t[s].y-t[s].x*t[r].y;return i*.5}static isClockWise(t){return n.area(t)<0}static triangulateShape(t,e){let i=[],r=[],s=[];Of(t),Bf(i,t);let o=t.length;e.forEach(Of);for(let l=0;l<e.length;l++)r.push(o),o+=e[l].length,Bf(i,e[l]);let a=E_.triangulate(i,r);for(let l=0;l<a.length;l+=3)s.push(a.slice(l,l+3));return s}};function Of(n){let t=n.length;t>2&&n[t-1].equals(n[0])&&n.pop()}function Bf(n,t){for(let e=0;e<t.length;e++)n.push(t[e].x),n.push(t[e].y)}var ao=class n extends de{constructor(t=new ws([new dt(.5,.5),new dt(-.5,.5),new dt(-.5,-.5),new dt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let i=this,r=[],s=[];for(let a=0,l=t.length;a<l;a++){let c=t[a];o(c)}this.setAttribute("position",new $t(r,3)),this.setAttribute("uv",new $t(s,2)),this.computeVertexNormals();function o(a){let l=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1,d=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,g=e.bevelSize!==void 0?e.bevelSize:f-.1,x=e.bevelOffset!==void 0?e.bevelOffset:0,p=e.bevelSegments!==void 0?e.bevelSegments:3,m=e.extrudePath,y=e.UVGenerator!==void 0?e.UVGenerator:W_,_,M=!1,P,A,T,I;m&&(_=m.getSpacedPoints(h),M=!0,d=!1,P=m.computeFrenetFrames(h,!1),A=new L,T=new L,I=new L),d||(p=0,f=0,g=0,x=0);let D=a.extractPoints(c),v=D.shape,S=D.holes;if(!js.isClockWise(v)){v=v.reverse();for(let $=0,R=S.length;$<R;$++){let at=S[$];js.isClockWise(at)&&(S[$]=at.reverse())}}let z=js.triangulateShape(v,S),V=v;for(let $=0,R=S.length;$<R;$++){let at=S[$];v=v.concat(at)}function H($,R,at){return R||console.error("THREE.ExtrudeGeometry: vec does not exist"),$.clone().addScaledVector(R,at)}let U=v.length,Q=z.length;function G($,R,at){let ct,nt,lt,Et=$.x-R.x,ft=$.y-R.y,C=at.x-$.x,b=at.y-$.y,k=Et*Et+ft*ft,K=Et*b-ft*C;if(Math.abs(K)>Number.EPSILON){let tt=Math.sqrt(k),j=Math.sqrt(C*C+b*b),vt=R.x-ft/tt,pt=R.y+Et/tt,yt=at.x-b/j,Jt=at.y+C/j,st=((yt-vt)*b-(Jt-pt)*C)/(Et*b-ft*C);ct=vt+Et*st-$.x,nt=pt+ft*st-$.y;let St=ct*ct+nt*nt;if(St<=2)return new dt(ct,nt);lt=Math.sqrt(St/2)}else{let tt=!1;Et>Number.EPSILON?C>Number.EPSILON&&(tt=!0):Et<-Number.EPSILON?C<-Number.EPSILON&&(tt=!0):Math.sign(ft)===Math.sign(b)&&(tt=!0),tt?(ct=-ft,nt=Et,lt=Math.sqrt(k)):(ct=Et,nt=ft,lt=Math.sqrt(k/2))}return new dt(ct/lt,nt/lt)}let it=[];for(let $=0,R=V.length,at=R-1,ct=$+1;$<R;$++,at++,ct++)at===R&&(at=0),ct===R&&(ct=0),it[$]=G(V[$],V[at],V[ct]);let gt=[],xt,Lt=it.concat();for(let $=0,R=S.length;$<R;$++){let at=S[$];xt=[];for(let ct=0,nt=at.length,lt=nt-1,Et=ct+1;ct<nt;ct++,lt++,Et++)lt===nt&&(lt=0),Et===nt&&(Et=0),xt[ct]=G(at[ct],at[lt],at[Et]);gt.push(xt),Lt=Lt.concat(xt)}for(let $=0;$<p;$++){let R=$/p,at=f*Math.cos(R*Math.PI/2),ct=g*Math.sin(R*Math.PI/2)+x;for(let nt=0,lt=V.length;nt<lt;nt++){let Et=H(V[nt],it[nt],ct);ut(Et.x,Et.y,-at)}for(let nt=0,lt=S.length;nt<lt;nt++){let Et=S[nt];xt=gt[nt];for(let ft=0,C=Et.length;ft<C;ft++){let b=H(Et[ft],xt[ft],ct);ut(b.x,b.y,-at)}}}let Zt=g+x;for(let $=0;$<U;$++){let R=d?H(v[$],Lt[$],Zt):v[$];M?(T.copy(P.normals[0]).multiplyScalar(R.x),A.copy(P.binormals[0]).multiplyScalar(R.y),I.copy(_[0]).add(T).add(A),ut(I.x,I.y,I.z)):ut(R.x,R.y,0)}for(let $=1;$<=h;$++)for(let R=0;R<U;R++){let at=d?H(v[R],Lt[R],Zt):v[R];M?(T.copy(P.normals[$]).multiplyScalar(at.x),A.copy(P.binormals[$]).multiplyScalar(at.y),I.copy(_[$]).add(T).add(A),ut(I.x,I.y,I.z)):ut(at.x,at.y,u/h*$)}for(let $=p-1;$>=0;$--){let R=$/p,at=f*Math.cos(R*Math.PI/2),ct=g*Math.sin(R*Math.PI/2)+x;for(let nt=0,lt=V.length;nt<lt;nt++){let Et=H(V[nt],it[nt],ct);ut(Et.x,Et.y,u+at)}for(let nt=0,lt=S.length;nt<lt;nt++){let Et=S[nt];xt=gt[nt];for(let ft=0,C=Et.length;ft<C;ft++){let b=H(Et[ft],xt[ft],ct);M?ut(b.x,b.y+_[h-1].y,_[h-1].x+at):ut(b.x,b.y,u+at)}}}J(),rt();function J(){let $=r.length/3;if(d){let R=0,at=U*R;for(let ct=0;ct<Q;ct++){let nt=z[ct];Bt(nt[2]+at,nt[1]+at,nt[0]+at)}R=h+p*2,at=U*R;for(let ct=0;ct<Q;ct++){let nt=z[ct];Bt(nt[0]+at,nt[1]+at,nt[2]+at)}}else{for(let R=0;R<Q;R++){let at=z[R];Bt(at[2],at[1],at[0])}for(let R=0;R<Q;R++){let at=z[R];Bt(at[0]+U*h,at[1]+U*h,at[2]+U*h)}}i.addGroup($,r.length/3-$,0)}function rt(){let $=r.length/3,R=0;wt(V,R),R+=V.length;for(let at=0,ct=S.length;at<ct;at++){let nt=S[at];wt(nt,R),R+=nt.length}i.addGroup($,r.length/3-$,1)}function wt($,R){let at=$.length;for(;--at>=0;){let ct=at,nt=at-1;nt<0&&(nt=$.length-1);for(let lt=0,Et=h+p*2;lt<Et;lt++){let ft=U*lt,C=U*(lt+1),b=R+ct+ft,k=R+nt+ft,K=R+nt+C,tt=R+ct+C;kt(b,k,K,tt)}}}function ut($,R,at){l.push($),l.push(R),l.push(at)}function Bt($,R,at){zt($),zt(R),zt(at);let ct=r.length/3,nt=y.generateTopUV(i,r,ct-3,ct-2,ct-1);qt(nt[0]),qt(nt[1]),qt(nt[2])}function kt($,R,at,ct){zt($),zt(R),zt(ct),zt(R),zt(at),zt(ct);let nt=r.length/3,lt=y.generateSideWallUV(i,r,nt-6,nt-3,nt-2,nt-1);qt(lt[0]),qt(lt[1]),qt(lt[3]),qt(lt[1]),qt(lt[2]),qt(lt[3])}function zt($){r.push(l[$*3+0]),r.push(l[$*3+1]),r.push(l[$*3+2])}function qt($){s.push($.x),s.push($.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,i=this.parameters.options;return X_(e,i,t)}static fromJSON(t,e){let i=[];for(let s=0,o=t.shapes.length;s<o;s++){let a=e[t.shapes[s]];i.push(a)}let r=t.options.extrudePath;return r!==void 0&&(t.options.extrudePath=new Oa[r.type]().fromJSON(r)),new n(i,t.options)}},W_={generateTopUV:function(n,t,e,i,r){let s=t[e*3],o=t[e*3+1],a=t[i*3],l=t[i*3+1],c=t[r*3],h=t[r*3+1];return[new dt(s,o),new dt(a,l),new dt(c,h)]},generateSideWallUV:function(n,t,e,i,r,s){let o=t[e*3],a=t[e*3+1],l=t[e*3+2],c=t[i*3],h=t[i*3+1],u=t[i*3+2],d=t[r*3],f=t[r*3+1],g=t[r*3+2],x=t[s*3],p=t[s*3+1],m=t[s*3+2];return Math.abs(a-h)<Math.abs(o-c)?[new dt(o,1-l),new dt(c,1-u),new dt(d,1-g),new dt(x,1-m)]:[new dt(a,1-l),new dt(h,1-u),new dt(f,1-g),new dt(p,1-m)]}};function X_(n,t,e){if(e.shapes=[],Array.isArray(n))for(let i=0,r=n.length;i<r;i++){let s=n[i];e.shapes.push(s.uuid)}else e.shapes.push(n.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var vn=class n extends de{constructor(t=1,e=32,i=16,r=0,s=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:r,phiLength:s,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let l=Math.min(o+a,Math.PI),c=0,h=[],u=new L,d=new L,f=[],g=[],x=[],p=[];for(let m=0;m<=i;m++){let y=[],_=m/i,M=0;m===0&&o===0?M=.5/e:m===i&&l===Math.PI&&(M=-.5/e);for(let P=0;P<=e;P++){let A=P/e;u.x=-t*Math.cos(r+A*s)*Math.sin(o+_*a),u.y=t*Math.cos(o+_*a),u.z=t*Math.sin(r+A*s)*Math.sin(o+_*a),g.push(u.x,u.y,u.z),d.copy(u).normalize(),x.push(d.x,d.y,d.z),p.push(A+M,1-_),y.push(c++)}h.push(y)}for(let m=0;m<i;m++)for(let y=0;y<e;y++){let _=h[m][y+1],M=h[m][y],P=h[m+1][y],A=h[m+1][y+1];(m!==0||o>0)&&f.push(_,M,A),(m!==i-1||l<Math.PI)&&f.push(M,P,A)}this.setIndex(f),this.setAttribute("position",new $t(g,3)),this.setAttribute("normal",new $t(x,3)),this.setAttribute("uv",new $t(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var za=class n extends de{constructor(t=1,e=.4,i=12,r=48,s=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:r,arc:s},i=Math.floor(i),r=Math.floor(r);let o=[],a=[],l=[],c=[],h=new L,u=new L,d=new L;for(let f=0;f<=i;f++)for(let g=0;g<=r;g++){let x=g/r*s,p=f/i*Math.PI*2;u.x=(t+e*Math.cos(p))*Math.cos(x),u.y=(t+e*Math.cos(p))*Math.sin(x),u.z=e*Math.sin(p),a.push(u.x,u.y,u.z),h.x=t*Math.cos(x),h.y=t*Math.sin(x),d.subVectors(u,h).normalize(),l.push(d.x,d.y,d.z),c.push(g/r),c.push(f/i)}for(let f=1;f<=i;f++)for(let g=1;g<=r;g++){let x=(r+1)*f+g-1,p=(r+1)*(f-1)+g-1,m=(r+1)*(f-1)+g,y=(r+1)*f+g;o.push(x,p,y),o.push(p,m,y)}this.setIndex(o),this.setAttribute("position",new $t(a,3)),this.setAttribute("normal",new $t(l,3)),this.setAttribute("uv",new $t(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}};var Va=class n extends de{constructor(t=new Na(new L(-1,-1,0),new L(-1,1,0),new L(1,1,0)),e=64,i=1,r=8,s=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:i,radialSegments:r,closed:s};let o=t.computeFrenetFrames(e,s);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;let a=new L,l=new L,c=new dt,h=new L,u=[],d=[],f=[],g=[];x(),this.setIndex(g),this.setAttribute("position",new $t(u,3)),this.setAttribute("normal",new $t(d,3)),this.setAttribute("uv",new $t(f,2));function x(){for(let _=0;_<e;_++)p(_);p(s===!1?e:0),y(),m()}function p(_){h=t.getPointAt(_/e,h);let M=o.normals[_],P=o.binormals[_];for(let A=0;A<=r;A++){let T=A/r*Math.PI*2,I=Math.sin(T),D=-Math.cos(T);l.x=D*M.x+I*P.x,l.y=D*M.y+I*P.y,l.z=D*M.z+I*P.z,l.normalize(),d.push(l.x,l.y,l.z),a.x=h.x+i*l.x,a.y=h.y+i*l.y,a.z=h.z+i*l.z,u.push(a.x,a.y,a.z)}}function m(){for(let _=1;_<=e;_++)for(let M=1;M<=r;M++){let P=(r+1)*(_-1)+(M-1),A=(r+1)*_+(M-1),T=(r+1)*_+M,I=(r+1)*(_-1)+M;g.push(P,A,I),g.push(A,T,I)}}function y(){for(let _=0;_<=e;_++)for(let M=0;M<=r;M++)c.x=_/e,c.y=M/r,f.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new n(new Oa[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};var Xn=class extends Oi{constructor(t){super(),this.isMeshPhongMaterial=!0,this.type="MeshPhongMaterial",this.color=new Rt(16777215),this.specular=new Rt(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Rt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Hh,this.normalScale=new dt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new _n,this.combine=Xa,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.specular.copy(t.specular),this.shininess=t.shininess,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var He=class extends Oi{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Rt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Rt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Hh,this.normalScale=new dt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new _n,this.combine=Xa,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};function ia(n,t,e){return!n||!e&&n.constructor===t?n:typeof t.BYTES_PER_ELEMENT=="number"?new t(n):Array.prototype.slice.call(n)}function q_(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}var Ts=class{constructor(t,e,i,r){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=r!==void 0?r:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,r=e[i],s=e[i-1];n:{t:{let o;e:{i:if(!(t<r)){for(let a=i+2;;){if(r===void 0){if(t<s)break i;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(s=r,r=e[++i],t<r)break t}o=e.length;break e}if(!(t>=s)){let a=e[1];t<a&&(i=2,s=a);for(let l=i-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(r=s,s=e[--i-1],t>=s)break t}o=i,i=0;break e}break n}for(;i<o;){let a=i+o>>>1;t<e[a]?o=a:i=a+1}if(r=e[i],s=e[i-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,s,r)}return this.interpolate_(i,s,t,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,r=this.valueSize,s=t*r;for(let o=0;o!==r;++o)e[o]=i[s+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Mh=class extends Ts{constructor(t,e,i,r){super(t,e,i,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ou,endingEnd:Ou}}intervalChanged_(t,e,i){let r=this.parameterPositions,s=t-2,o=t+1,a=r[s],l=r[o];if(a===void 0)switch(this.getSettings_().endingStart){case Bu:s=t,a=2*e-i;break;case ku:s=r.length-2,a=e+r[s]-r[s+1];break;default:s=t,a=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Bu:o=t,l=2*i-e;break;case ku:o=1,l=i+r[1]-r[0];break;default:o=t-1,l=e}let c=(i-e)*.5,h=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(l-i),this._offsetPrev=s*h,this._offsetNext=o*h}interpolate_(t,e,i,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,g=(i-e)/(r-e),x=g*g,p=x*g,m=-d*p+2*d*x-d*g,y=(1+d)*p+(-1.5-2*d)*x+(-.5+d)*g+1,_=(-1-f)*p+(1.5+f)*x+.5*g,M=f*p-f*x;for(let P=0;P!==a;++P)s[P]=m*o[h+P]+y*o[c+P]+_*o[l+P]+M*o[u+P];return s}},bh=class extends Ts{constructor(t,e,i,r){super(t,e,i,r)}interpolate_(t,e,i,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=(i-e)/(r-e),u=1-h;for(let d=0;d!==a;++d)s[d]=o[c+d]*u+o[l+d]*h;return s}},Sh=class extends Ts{constructor(t,e,i,r){super(t,e,i,r)}interpolate_(t){return this.copySampleValue_(t-1)}},hi=class{constructor(t,e,i,r){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=ia(e,this.TimeBufferType),this.values=ia(i,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:ia(t.times,Array),values:ia(t.values,Array)};let r=t.getInterpolation();r!==t.DefaultInterpolation&&(i.interpolation=r)}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new Sh(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new bh(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Mh(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case ua:e=this.InterpolantFactoryMethodDiscrete;break;case jc:e=this.InterpolantFactoryMethodLinear;break;case Ul:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return console.warn("THREE.KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ua;case this.InterpolantFactoryMethodLinear:return jc;case this.InterpolantFactoryMethodSmooth:return Ul}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,r=e.length;i!==r;++i)e[i]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,r=e.length;i!==r;++i)e[i]*=t}return this}trim(t,e){let i=this.times,r=i.length,s=0,o=r-1;for(;s!==r&&i[s]<t;)++s;for(;o!==-1&&i[o]>e;)--o;if(++o,s!==0||o!==r){s>=o&&(o=Math.max(o,1),s=o-1);let a=this.getValueSize();this.times=i.slice(s,o),this.values=this.values.slice(s*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,r=this.values,s=i.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==s;a++){let l=i[a];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,o),t=!1;break}o=l}if(r!==void 0&&q_(r))for(let a=0,l=r.length;a!==l;++a){let c=r[a];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),r=this.getInterpolation()===Ul,s=t.length-1,o=1;for(let a=1;a<s;++a){let l=!1,c=t[a],h=t[a+1];if(c!==h&&(a!==1||c!==t[0]))if(r)l=!0;else{let u=a*i,d=u-i,f=u+i;for(let g=0;g!==i;++g){let x=e[u+g];if(x!==e[d+g]||x!==e[f+g]){l=!0;break}}}if(l){if(a!==o){t[o]=t[a];let u=a*i,d=o*i;for(let f=0;f!==i;++f)e[d+f]=e[u+f]}++o}}if(s>0){t[o]=t[s];for(let a=s*i,l=o*i,c=0;c!==i;++c)e[l+c]=e[a+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,r=new i(this.name,t,e);return r.createInterpolant=this.createInterpolant,r}};hi.prototype.TimeBufferType=Float32Array;hi.prototype.ValueBufferType=Float32Array;hi.prototype.DefaultInterpolation=jc;var Pr=class extends hi{constructor(t,e,i){super(t,e,i)}};Pr.prototype.ValueTypeName="bool";Pr.prototype.ValueBufferType=Array;Pr.prototype.DefaultInterpolation=ua;Pr.prototype.InterpolantFactoryMethodLinear=void 0;Pr.prototype.InterpolantFactoryMethodSmooth=void 0;var wh=class extends hi{};wh.prototype.ValueTypeName="color";var Th=class extends hi{};Th.prototype.ValueTypeName="number";var Ah=class extends Ts{constructor(t,e,i,r){super(t,e,i,r)}interpolate_(t,e,i,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(i-e)/(r-e),c=t*a;for(let h=c+a;c!==h;c+=4)tn.slerpFlat(s,0,o,c-a,o,c,l);return s}},Ha=class extends hi{InterpolantFactoryMethodLinear(t){return new Ah(this.times,this.values,this.getValueSize(),t)}};Ha.prototype.ValueTypeName="quaternion";Ha.prototype.InterpolantFactoryMethodSmooth=void 0;var Ir=class extends hi{constructor(t,e,i){super(t,e,i)}};Ir.prototype.ValueTypeName="string";Ir.prototype.ValueBufferType=Array;Ir.prototype.DefaultInterpolation=ua;Ir.prototype.InterpolantFactoryMethodLinear=void 0;Ir.prototype.InterpolantFactoryMethodSmooth=void 0;var Eh=class extends hi{};Eh.prototype.ValueTypeName="vector";var Ch=class{constructor(t,e,i){let r=this,s=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this.itemStart=function(h){a++,s===!1&&r.onStart!==void 0&&r.onStart(h,o,a),s=!0},this.itemEnd=function(h){o++,r.onProgress!==void 0&&r.onProgress(h,o,a),o===a&&(s=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(h){r.onError!==void 0&&r.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],g=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return g}return null}}},Y_=new Ch,Rh=class{constructor(t){this.manager=t!==void 0?t:Y_,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let i=this;return new Promise(function(r,s){i.load(t,r,e,s)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};Rh.DEFAULT_MATERIAL_NAME="__DEFAULT";var As=class extends Fe{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Rt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}},Ga=class extends As{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Fe.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Rt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}},uc=new ne,kf=new L,zf=new L,lo=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new dt(512,512),this.map=null,this.mapPass=null,this.matrix=new ne,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Qs,this._frameExtents=new dt(1,1),this._viewportCount=1,this._viewports=[new se(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,i=this.matrix;kf.setFromMatrixPosition(t.matrixWorld),e.position.copy(kf),zf.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(zf),e.updateMatrixWorld(),uc.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(uc),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(uc)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},Ph=class extends lo{constructor(){super(new Ze(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(t){let e=this.camera,i=bs*2*t.angle*this.focus,r=this.mapSize.width/this.mapSize.height,s=t.distance||e.far;(i!==e.fov||r!==e.aspect||s!==e.far)&&(e.fov=i,e.aspect=r,e.far=s,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this}},Wa=class extends As{constructor(t,e,i=0,r=Math.PI/3,s=0,o=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Fe.DEFAULT_UP),this.updateMatrix(),this.target=new Fe,this.distance=i,this.angle=r,this.penumbra=s,this.decay=o,this.map=null,this.shadow=new Ph}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}},Vf=new ne,Gs=new L,fc=new L,Ih=class extends lo{constructor(){super(new Ze(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new dt(4,2),this._viewportCount=6,this._viewports=[new se(2,1,1,1),new se(0,1,1,1),new se(3,1,1,1),new se(1,1,1,1),new se(3,0,1,1),new se(1,0,1,1)],this._cubeDirections=[new L(1,0,0),new L(-1,0,0),new L(0,0,1),new L(0,0,-1),new L(0,1,0),new L(0,-1,0)],this._cubeUps=[new L(0,1,0),new L(0,1,0),new L(0,1,0),new L(0,1,0),new L(0,0,1),new L(0,0,-1)]}updateMatrices(t,e=0){let i=this.camera,r=this.matrix,s=t.distance||i.far;s!==i.far&&(i.far=s,i.updateProjectionMatrix()),Gs.setFromMatrixPosition(t.matrixWorld),i.position.copy(Gs),fc.copy(i.position),fc.add(this._cubeDirections[e]),i.up.copy(this._cubeUps[e]),i.lookAt(fc),i.updateMatrixWorld(),r.makeTranslation(-Gs.x,-Gs.y,-Gs.z),Vf.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Vf)}},co=class extends As{constructor(t,e,i=0,r=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=r,this.shadow=new Ih}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}},Lh=class extends lo{constructor(){super(new Ta(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Es=class extends As{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Fe.DEFAULT_UP),this.updateMatrix(),this.target=new Fe,this.shadow=new Lh}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var Yh="\\[\\]\\.:\\/",Z_=new RegExp("["+Yh+"]","g"),Zh="[^"+Yh+"]",J_="[^"+Yh.replace("\\.","")+"]",j_=/((?:WC+[\/:])*)/.source.replace("WC",Zh),K_=/(WCOD+)?/.source.replace("WCOD",J_),$_=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Zh),Q_=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Zh),tv=new RegExp("^"+j_+K_+$_+Q_+"$"),ev=["material","materials","bones","map"],Dh=class{constructor(t,e,i){let r=i||Se.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,r)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,r=this._bindings[i];r!==void 0&&r.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let r=this._targetGroup.nCachedObjects_,s=i.length;r!==s;++r)i[r].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},Se=class n{constructor(t,e,i){this.path=e,this.parsedPath=i||n.parseTrackName(e),this.node=n.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new n.Composite(t,e,i):new n(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Z_,"")}static parseTrackName(t){let e=tv.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},r=i.nodeName&&i.nodeName.lastIndexOf(".");if(r!==void 0&&r!==-1){let s=i.nodeName.substring(r+1);ev.indexOf(s)!==-1&&(i.nodeName=i.nodeName.substring(0,r),i.objectName=s)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(s){for(let o=0;o<s.length;o++){let a=s[o];if(a.name===e||a.uuid===e)return a;let l=i(a.children);if(l)return l}return null},r=i(t.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)t[e++]=i[r]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)i[r]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)i[r]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)i[r]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,r=e.propertyName,s=e.propertyIndex;if(t||(t=n.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=e.objectIndex;switch(i){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[r];if(o===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+r+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(s!==void 0){if(r==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[s]!==void 0&&(s=t.morphTargetDictionary[s])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=s}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=r;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Se.Composite=Dh;Se.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Se.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Se.prototype.GetterByBindingType=[Se.prototype._getValue_direct,Se.prototype._getValue_array,Se.prototype._getValue_arrayElement,Se.prototype._getValue_toArray];Se.prototype.SetterByBindingTypeAndVersioning=[[Se.prototype._setValue_direct,Se.prototype._setValue_direct_setNeedsUpdate,Se.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Se.prototype._setValue_array,Se.prototype._setValue_array_setNeedsUpdate,Se.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Se.prototype._setValue_arrayElement,Se.prototype._setValue_arrayElement_setNeedsUpdate,Se.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Se.prototype._setValue_fromArray,Se.prototype._setValue_fromArray_setNeedsUpdate,Se.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var py=new Float32Array(1);typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"169"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="169");var uo=L,nv=9879839,iv=new Xn({name:"Garnataurus \u2022 limetka",color:nv,shininess:27,specular:3422496,emissive:5600512,emissiveIntensity:.31}),ud=new ai({name:"B\xEDl\xE1",color:16777215}),sr=(n,t,e=0)=>new uo(e/100,(293-t)/100,(229-n)/100),Jh=[[222,141],[257,141],[257,244],[214,244],[214,201],[156,201],[156,185],[162,193],[167,183],[177,190],[177,184],[186,188],[186,174],[175,178],[175,171],[164,178],[163,166],[156,170],[156,157],[182,157],[190,129],[198,157],[203,143],[208,157],[222,157]];function Ur(n,t,e){let i=new Je;return i.name=t,i.position.copy(e),n.add(i),i}function Nr(n,t,e,i=new uo,r=iv){let s=new re(e,r);return s.name=t,s.position.copy(i),n.add(s),s}function Rs(n,t,e=.022){let i=new ci(t.map(r=>sr(...r).sub(n.position)));Nr(n,"Pa\u017Ee",new Va(i,28,e,12,!1)),Nr(n,"Prst",new vn(e,12,10),i.getPoint(1))}function rv(n){let t=[[244,268,16],[262,274,13.3],[282,281,11.3],[309,280,10.4],[329,271,9],[341,253,7.3],[344,238,4.6],[344,225,2.1],[344,222,.05]],e=new ci(t.map(([o,a,l])=>sr(o,a,l))),i=[],r=[];for(let o=0;o<=54;o++){let a=o/54,l=e.getPoint(a),c=e.getTangent(a);c.x=0,c.normalize();let h=l.x;l.x=0,l.sub(n.position);for(let u=0;u<32;u++){let d=u*Math.PI/16,f=Math.sin(d)*h,g=32*o+u,x=32*o+(u+1)%32;i.push(h*Math.cos(d),l.y+c.z*f,l.z-c.y*f),o&&r.push(g-32,x,g,x,g-32,x-32)}}let s=new de;s.setAttribute("position",new $t(i,3)),s.setIndex(r),s.computeVertexNormals(),Nr(n,"Zahnut\xE1 \u0161pi\u010Dka",s)}function fd(n,t){let e=Ur(n,"Garnataurus",new uo),i=Ur(e,"T\u011Blo",new uo);Nr(i,"B\u0159\xED\u0161ko",new vn(.393,56,36),sr(229,254));let r=Ur(i,"Hlava",sr(232,233)),s=new ws(Jh.map(([p,m])=>new dt((229-p)/100,(293-m)/100))),o=new ao(s,{depth:.334,bevelSegments:4,bevelThickness:.009,bevelSize:.0056,curveSegments:2});o.translate(0,0,-.167),o.rotateY(-Math.PI/2),Nr(r,"Profil podle znaku",o,r.position.clone().negate());let a=new ws(Jh.slice(6,18).map(([p,m])=>new dt((229-p)/100,(293-m)/100))),l=new ao(a,{depth:.325,bevelEnabled:!1});l.translate(0,0,-.1625),l.rotateY(-Math.PI/2),Nr(r,"\xDAsm\u011Bv",l,r.position.clone().negate(),ud);let c=Ur(r,"O\u010Di",sr(240,160).sub(r.position));for(let p of[-1,1])Nr(c,"Oko",new vn(.056,32,20).scale(.246,1,1),new uo(p*.176,0,0),ud);let h=Ur(i,"P\u0159edn\xED pa\u017Ee",sr(194,256,-5)),u=Ur(i,"Zadn\xED pa\u017Ee",sr(263,244,5));Rs(h,[[194,256,-5],[174,255,-11],[154,249,-15],[138,239,-17],[124,224,-19]]),Rs(h,[[138,239,-17],[142,233,-16],[142,219,-15]]),Rs(h,[[138,239,-17],[128,244,-17],[117,243,-17]]),Rs(u,[[263,244,5],[279,233,10],[295,216,14],[307,198,16]]),Rs(u,[[295,215,14],[290,208,15],[288,198,16]]),Rs(u,[[295,215,14],[304,218,14],[314,217,14]]);let d=Ur(i,"Ocas",sr(244,268));rv(d);let f=t?.(e,1.58,2.17),g=0,x=0;return{root:e,head:r,shadow:f,update(p,m,y,_=0,M=0){x=ui.damp(x,Math.min(1,y*.62),12,m),g+=m*(1.71+y*.61);let P=g%1,A=4*P*(1-P),T=Math.sin(2.5*p);i.position.y=x*A*.198,i.scale.y=1+.009*T+x*(A-.8)*.098,i.rotation.x=x*.085*Math.cos(P*6.28)+.014*T,r.rotation.x=-M*.18+T*.017,r.rotation.y=.076*Math.sin(p*1.6)+.072*Math.sin(_),c.scale.y=1-.93*Math.max(0,Math.cos(p*1.77+2))**260,h.rotation.x=.046*Math.sin(p*2.35)-x*.32*(A-.4)-M*.34,u.rotation.x=.098*Math.cos(p*2.51)+x*.28*(A-.4)+Math.max(0,M)*.21*Math.sin(p*7),d.rotation.y=.18*Math.sin(p*2.05)+.25*x*Math.cos(P*6.28),d.rotation.x=.055*T+x*.16*(A-.5),f?.scale.setScalar(1-.17*x*A)}}}function dd(){return'<svg viewBox="0 0 52 52" style="stroke:none"><circle cx="26" cy="26" r="25" fill="#96c11f"/><g transform="translate(-18 -14) scale(.19)" fill="white"><path d="M'+Jh.map(n=>n.join(" ")).join("L")+'Z"/><circle cx="229" cy="254" r="39"/><path d="M259 257Q331 293 343 222Q365 305 244 287Z"/><path d="M193 256Q150 258 123 223M117 243Q146 251 142 219M262 244Q288 232 307 198M288 198Q288 223 314 217" fill="none" stroke="white" stroke-width="6"/><circle cx="240" cy="160" r="6" fill="#96c11f"/></g></svg>'}var nn=new Je,ye=new Pa,Re=[],ki=[],di=[],An={},Ee={};nn.name="Garnataurus";ye.add(nn);var Ot=L,Mi=Math.PI/180,te=ui.clamp,jh=191618;function ot(n=0,t=1){return jh=Math.imul(jh,1664525)+1013904223>>>0,n+(t-n)*jh/4294967296}var Ge=n=>(n-846)*.16,We=n=>(n-1030)*.16,Qa=n=>n/.16+846,pd=n=>n/.16+1030;function Ce(n,t=n){let e=document.createElement("canvas");return e.width=n,e.height=t,e.getContext("2d")}function we(n,t=1){let e=new xn(n);return e.colorSpace=Hn,e.wrapS=e.wrapT=Ar,e.repeat.set(t,t),e.anisotropy=4,e.needsUpdate=!0,e}async function md(){await Promise.all(Object.keys(DATA).filter(n=>n!="relief").map(async n=>{let t=new Image;t.src="data:image/jpeg;base64,"+DATA[n],await t.decode(),Ee[n]=we(t),Ee[n].userData.mimeType="image/jpeg"})),Ee.day.mapping=Ks,ye.background=Ee.day,ye.backgroundRotation.y=1.8,ye.backgroundIntensity=1.38}var Ka=new Int16Array(Uint8Array.from(atob(DATA.relief),n=>n.charCodeAt(0)).buffer);function gd(n,t){let e=te(n/1.408+255.5,0,510.99),i=te(t/2.172+166.5,0,332.99),r=Math.floor(e)+Math.floor(i)*512;return e%=1,i%=1,((Ka[r]*(1-e)+Ka[r+1]*e)*(1-i)+(Ka[r+512]*(1-e)+Ka[r+513]*e)*i)*.01}var sv=[[-1900,110],[-1200,82],[-640,-60],[-220,-180],[225,-213],[612,-146],[852,-64],[1e3,7],[1100,92],[1215,205],[1390,357],[1482,433],[1570,556],[1634,640],[1775,703],[1940,746],[2130,832],[2260,980],[2320,1240],[2310,1730],[2230,2050],[1890,2900],[1500,3600]],Fn=new ci(sv.map(([n,t])=>new Ot(Ge(n),0,We(t)))).getSpacedPoints(235),Ps=1.32;function En(n,t){let e=1/0,i=0;for(let a=0;a<Fn.length;a++){let l=Fn[a],c=(n-l.x)**2+(t-l.z)**2;c<e&&(e=c,i=a)}let r=Fn[Math.max(0,i-1)],s=Fn[Math.min(i+1,Fn.length-1)];return((s.x-r.x)*(t-r.z)-(s.z-r.z)*(n-r.x))/Math.hypot(s.x-r.x,s.z-r.z)}function qn(n,t){return 9.5+1.25*Math.sin(n*.078+t*.023)+1.2*Math.cos(t*.135)+.55*Math.sin(n*.41-t*.31)+.23*Math.cos(t*1.6)+3*te((n-118)/45,0,1)}var $a=n=>(n=te(n,0,1),n*n*(3-2*n));function fo(n,t,e,i,r){let s=Ge(n),o=We(t),a=Math.cos(e*Mi),l=Math.sin(e*Mi),c=gd(s,o),h={x:s,z:o,c:a,s:l,w:i/2,d:r/2,h:c,porch:n===639&&t===721};return ki.push(h),h}function bi(n,t,e){let i=t-n.x,r=e-n.z;return Math.max(Math.abs(i*n.c+r*n.s)-n.w,Math.abs(r*n.c-i*n.s)-n.d)}function Yn(n,t){let e=gd(n,t),i=Math.abs(En(n,t))-qn(n,t);i<5?e=ui.lerp(Ps+te(.29*i,-1.7,1.3),Math.max(e,Ps+.95),$a((i-1)/4)):e=Math.max(Ps+.91,e);for(let r of ki){if(r.porch){let o=(n-r.x)*r.c+(t-r.z)*r.s,a=(t-r.z)*r.c-(n-r.x)*r.s;if(a>5.95&&a<21&&Math.abs(o)<8){let l=(1-$a((Math.abs(o)-2.5)/5.5))*(1-$a((a-9)/12));e=ui.lerp(e,r.h+.185+Math.max(0,a-9)*.103,l)}}if(Math.abs(n-r.x)>r.w+r.d+6||Math.abs(t-r.z)>r.w+r.d+6)continue;let s=bi(r,n,t);s<5&&(e=ui.lerp(r.h+te((e-r.h)*.36,-.4,.32),e,$a(s/5)))}return e}function Si(n,t,e=0){let i=Math.max(Ps,Yn(n,t));for(let r of di)if((r.level==null||r.level===e)&&bi(r,n,t)<.06){let s=te((t-r.z)*r.c-(n-r.x)*r.s+r.d,0,2*r.d);i=Math.max(i,r.y-s*r.slope)}return i}function xd(){function n(e,i=null,r={}){An[e]=new He({name:e,map:i,vertexColors:!0,side:Te,...r})}n("paint"),n("glass",null,{envMap:Ee.day,combine:Lr,reflectivity:.17}),n("timber",Ee.rough_wood),n("gravel",Ee.grass_path_2);let t=Ce(1024);t.translate(0,1024),t.rotate(-Math.PI/2),t.drawImage(Ee.rough_wood.image,0,0),t.resetTransform();for(let e=0;e<20;e++){let i=e*51.2;t.fillStyle="rgba(20,9,4,"+ot(.04,.23)+")",t.fillRect(0,i,1024,52),t.fillStyle="#160b07aa",t.fillRect(0,i,1024,5),t.fillStyle="#ffecc044",t.fillRect(0,i+6,1024,2)}n("boards",we(t.canvas)),t=Ce(1024),t.fillStyle="#655f58",t.fillRect(0,0,1024,1024);for(let e=0;e<16;e++)for(let i=-1;i<=8;i++){let r=i*128+e%2*64,s=e*64;t.fillStyle="hsl("+ot(24,46)+" 9% "+ot(47,73)+"%)",t.fillRect(r+2,s+2,124,60),t.fillStyle="#fff7",t.fillRect(r+3,s+3,122,3)}t.globalAlpha=.38,t.drawImage(Ee.grass_path_2.image,0,0),n("stone",we(t.canvas)),t=Ce(1024);for(let e=0;e<32;e++)for(let i=0;i<32;i++){let r=i*32,s=e*32,o=t.createLinearGradient(r,s,r+32,s),a=ot(65,84);[.78,.98,1,.96,.78,.62,.97].forEach((l,c)=>o.addColorStop(c/6,"hsl(22 11% "+a*l+"%)")),t.fillStyle=o,t.fillRect(r,s,32,32),t.fillStyle="#2a1a1b99",t.fillRect(r,s,32,3),t.fillStyle="#ffecdb77",t.fillRect(r,s+30,32,2)}t.globalAlpha=.14,t.drawImage(Ee.grass_path_2.image,0,0),n("tiles",we(t.canvas))}var ov=new li,av=new Bi(1,1,1,8),lv=new ka(1),cv={ceramic:1.55,oakFloor:3.26,awning:3.5,pine:3,parquet:2.6,cloth:.5,tiles:6,boards:3.3,stone:3.4,timber:2,gravel:3},Le=class{constructor(t,e,i,r=0,s=Yn(Ge(e),We(i))){this.name=t,this.x=Ge(e),this.z=We(i),this.y=s,this.a=r*Mi,this.batches={}}point(t,e,i){return new Ot(t,e,i).applyAxisAngle(new Ot(0,1,0),-this.a).add(new Ot(this.x,this.y,this.z))}deck(t,e,i,r,s,o=0){let a=this.point(t,e,i);di.push({x:a.x,y:a.y,z:a.z,w:r/2,d:s/2,slope:o,c:Math.cos(this.a),s:Math.sin(this.a)})}sign(t,e,i,r,s,o,a=0,l="#604328",c="#fff3d2"){let h=Ce(256,Math.round(256*o/s));h.fillStyle=l,h.fillRect(0,0,256,h.canvas.height),h.font="bold "+Math.floor(h.canvas.height*.72)+"px sans-serif",h.fillStyle=c,h.textAlign="center",h.textBaseline="middle",h.fillText(t,128,h.canvas.height*.51,234);let u="\u0160t\xEDtek "+t;An[u]??(An[u]=new He({name:u,map:we(h.canvas)}));let d=new en(s,o),f=this.batch(u),g=f.position.length/3;this.append(d,e,i,r,1,1,1,16777215,u,new tn().setFromAxisAngle(new Ot(0,1,0),a));for(let x=0;x<4;x++)f.uv[2*(g+x)]=d.attributes.uv.getX(x),f.uv[2*(g+x)+1]=d.attributes.uv.getY(x)}block(t,e,i,r,s=0){let o=this.point(t,0,e),a=this.a+s*Mi;Re.push({x:o.x,z:o.z,c:Math.cos(a),s:Math.sin(a),w:i/2,d:r/2,name:this.name})}batch(t){var e;return(e=this.batches)[t]??(e[t]={position:[],normal:[],uv:[],color:[],index:[]})}append(t,e,i,r,s,o,a,l,c="paint",h=new tn){let u=this.batch(c),d=u.position.length/3,f=new Ot,g=new Rt(l),x=t.attributes;for(let p=0;p<x.position.count;p++){f.fromBufferAttribute(x.position,p),f.set(f.x*s,f.y*o,f.z*a).applyQuaternion(h),u.position.push(e+f.x,i+f.y,r+f.z),f.fromBufferAttribute(x.normal,p);let m=Math.abs(f.x)>.6?a:s,y=Math.abs(f.y)>.6?a:o;f.applyQuaternion(h),u.normal.push(f.x,f.y,f.z);let _=cv[c]||1;u.uv.push(x.uv.getX(p)*m/_,x.uv.getY(p)*y/_),u.color.push(g.r,g.g,g.b)}if(t.index)for(let p of t.index.array)u.index.push(p+d);else for(let p=0;p<x.position.count;p++)u.index.push(d+p)}box(t,e,i,r,s,o,a,l,c=0,h=0,u=0){this.append(ov,t,e,i,r,s,o,a,l,new tn().setFromEuler(new _n(c,h,u,"YXZ")))}rock(t,e,i,r,s,o,a){this.append(lv,t,e,i,r,s,o,a,"paint",new tn().setFromAxisAngle(new Ot(0,1,0),ot(0,6)))}rod(t,e,i,r,s="paint",o=1){let a=new Ot(...t),l=new Ot(...e),c=l.clone().sub(a),h=a.lerp(l,.5);this.append(o===1?av:new Bi(o,1,1,7),h.x,h.y,h.z,i,c.length(),i,r,s,new tn().setFromUnitVectors(new Ot(0,1,0),c.normalize()))}tri(t,e,i,r,s="paint"){let o=this.batch(s),a=o.position.length/3,l=new Li(new Ot(...t),new Ot(...e),new Ot(...i)).getNormal(new Ot),c=new Rt(r);for(let h of[t,e,i])o.position.push(...h),o.normal.push(...l),o.color.push(c.r,c.g,c.b),o.uv.push((h[0]+h[2])/3.3,h[1]/3.3);o.index.push(a,a+1,a+2)}finish(t=nn){let e=new Je;e.name=this.name,e.position.set(this.x,this.y,this.z),e.rotation.y=-this.a;for(let[i,r]of Object.entries(this.batches)){let s=new de;s.setIndex(r.index);for(let a of["position","normal","uv","color"])s.setAttribute(a,new $t(r[a],a==="uv"?2:3));let o=new re(s,An[i]);o.castShadow=!["pane","shade","light","voile"].includes(i),o.receiveShadow=!0,o.name=i,e.add(o)}return t.add(e),e}};var po=new L;function Zn(n,t,e,i,r,s){let o=2*Math.PI*r/4,a=Math.max(s-2*r,0),l=Math.PI/4;po.copy(t),po[i]=0,po.normalize();let c=.5*o/(o+a),h=1-po.angleTo(n)/l;return Math.sign(po[e])===1?h*c:a/(o+a)+c+c*(1-h)}var tl=class extends li{constructor(t=1,e=1,i=1,r=2,s=.1){if(r=r*2+1,s=Math.min(t/2,e/2,i/2,s),super(1,1,1,r,r,r),r===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let a=new L,l=new L,c=new L(t,e,i).divideScalar(2).subScalar(s),h=this.attributes.position.array,u=this.attributes.normal.array,d=this.attributes.uv.array,f=h.length/6,g=new L,x=.5/r;for(let p=0,m=0;p<h.length;p+=3,m+=2)switch(a.fromArray(h,p),l.copy(a),l.x-=Math.sign(l.x)*x,l.y-=Math.sign(l.y)*x,l.z-=Math.sign(l.z)*x,l.normalize(),h[p+0]=c.x*Math.sign(a.x)+l.x*s,h[p+1]=c.y*Math.sign(a.y)+l.y*s,h[p+2]=c.z*Math.sign(a.z)+l.z*s,u[p+0]=l.x,u[p+1]=l.y,u[p+2]=l.z,Math.floor(p/f)){case 0:g.set(1,0,0),d[m+0]=Zn(g,l,"z","y",s,i),d[m+1]=1-Zn(g,l,"y","z",s,e);break;case 1:g.set(-1,0,0),d[m+0]=1-Zn(g,l,"z","y",s,i),d[m+1]=1-Zn(g,l,"y","z",s,e);break;case 2:g.set(0,1,0),d[m+0]=1-Zn(g,l,"x","z",s,t),d[m+1]=Zn(g,l,"z","x",s,i);break;case 3:g.set(0,-1,0),d[m+0]=1-Zn(g,l,"x","z",s,t),d[m+1]=1-Zn(g,l,"z","x",s,i);break;case 4:g.set(0,0,1),d[m+0]=1-Zn(g,l,"x","y",s,t),d[m+1]=1-Zn(g,l,"y","x",s,e);break;case 5:g.set(0,0,-1),d[m+0]=Zn(g,l,"x","y",s,t),d[m+1]=1-Zn(g,l,"y","x",s,e);break}}};var Oe=[-1,1],hn=16775647,Qh=14000210,Fr=15711359,el=5977121,eu=6436640,Kh=476;function Cn(){return Kh=Math.imul(Kh,1664525)+1013904223>>>0,Kh/4294967296}var un=[];function yd(){let n=Ce(1024);n.fillStyle="#ffddb0",n.fillRect(0,0,1024,1024),n.save(),n.globalAlpha=.52,n.translate(0,1024),n.rotate(-Math.PI/2),n.drawImage(Ee.rough_wood.image,0,0),n.restore();for(let o=0;o<20;o++){let a=o*51.2;n.fillStyle="rgba(113,64,26,"+(.03+Cn()*.16)+")",n.fillRect(0,a,1024,52),n.fillStyle="#351901b0",n.fillRect(0,a,1024,2.4),n.fillStyle="#fff4c777",n.fillRect(0,a+2.6,1024,1.8);for(let l=0;l<32;l++){let c=Cn()*1024,h=a+Cn()*49;n.strokeStyle="rgba(90,31,9,"+Cn()*.19+")",n.lineWidth=.4+Cn(),n.beginPath(),n.moveTo(c,h),n.quadraticCurveTo(c+80,h+Cn()*6,c+Cn()*320,h),n.stroke()}for(let l=0;l<3;l++){let c=Cn()*1024,h=a+12+Cn()*27;for(let u=1;u<=4;u++)n.strokeStyle="#50200544",n.beginPath(),n.ellipse(c,h,u*u*1.35,u*1.64,.01,0,Math.PI*2),n.stroke();n.fillStyle="#38100477",n.beginPath(),n.ellipse(c,h,Cn()*6+2,Cn()*2+1,0,0,Math.PI*2),n.fill()}}let t=we(n.canvas);t.userData.mimeType="image/jpeg";let e=(o,a={})=>An[o]=new He({name:o,vertexColors:!0,side:Te,...a});e("pine",{map:t}),An.parquet=new Xn({name:"Parkety",vertexColors:!0,map:t,shininess:27,specular:4798249}),e("light",{emissive:16770734,emissiveIntensity:1.55}),e("pane",{transparent:!0,opacity:.105,depthWrite:!1,envMap:Ee.day,reflectivity:.36,combine:Lr});let i=Ce(256);i.fillStyle="#f9f8ef",i.fillRect(0,0,256,256);for(let o=0;o<256;o+=4)i.fillStyle=o%32===0?"#51441d45":"#57482012",i.fillRect(o,0,1.3,256),i.fillRect(0,o,256,1.3);e("cloth",{map:we(i.canvas)});let r=Ce(128),s=r.createRadialGradient(64,64,5,64,64,64);s.addColorStop(0,"#1b080298"),s.addColorStop(.64,"#220e0366"),s.addColorStop(1,"#29180000"),r.fillStyle=s,r.fillRect(0,0,128,128),e("shade",{transparent:!0,map:we(r.canvas),depthWrite:!1})}var hv=new vn(1,10,7),_d=new en(1,1);function wi(n,t,e,i,r,s,o="paint"){n.append(hv,t,e,i,r,r,r,s,o)}function On(n,t,e,i,r,s,o,a,l=.05,c="cloth"){let h=new tl(r,s,o,2,l);n.append(h,t,e,i,1,1,1,a,c)}function or(n,t,e,i,r,s=.009){let o=n.batch("shade"),a=o.uv.length;n.append(_d,t,s,e,i,r,1,16777215,"shade",new tn().setFromAxisAngle(new Ot(1,0,0),-Math.PI/2));for(let l=0;l<8;l++)o.uv[a+l]=_d.attributes.uv.array[l]}function zi(n,t,e,i,r,s,o,a=[],l=15972230){let c=t==="x";function h(g,x,p,m,y,_,M,P="paint"){c?n.box(g,x,e+o*p,m,y,_,M,P):n.box(e+o*p,x,g,_,y,m,M,P)}function u(g,x){c?n.block(g,e,x,.17):n.block(e,g,.17,x)}function d(g,x,p,m){if(x-g<.001||m-p<.001)return;let y=(g+x)/2,_=(p+m)/2;h(y,_,0,x-g,m-p,.15,10847098,"boards"),h(y,_,-.089,x-g,m-p,.035,l,"pine"),p||h(y,.062,-.117,x-g,.124,.037,eu)}let f=i;for(let[g,x,p,m,y=4]of a){let _=g-x/2,M=g+x/2;d(f,_,0,s),u((f+_)/2,_-f),d(_,M,0,p),d(_,M,m,s),f=M;let P=(p+m)/2,A=m-p;if(p>0){u(g,x),h(g,P,0,x,A,.012,12641e3,"pane");for(let T=0;T<=y;T++)h(_+T*x/y,P,0,T===0||T===y?.088:T*2===y?.067:.037,A+.09,.226,hn);for(let T of[-.5,.04,.5])h(g,P+T*A,0,x+.09,.06,.231,hn);h(g,p-.044,-.029,x+.18,.06,.36,hn)}else{for(let T of[_,M])h(T,P,0,.088,A,.242,hn);h(g,m,0,x+.14,.108,.242,hn),h(g,.014,0,x,.028,.23,Fr,"pine")}}d(f,r,0,s),u((f+r)/2,r-f)}function tu(n,t,e,i,r,s=14649698){n.box(t,-.97,e,i+.055,1.76,r+.055,15128262,"stone"),n.box(t,-.05,e,i,.1,r,s,"parquet"),n.deck(t,0,e,i,r)}function Md(n,t,e,i=1,r=1.04){let s=e+i*r/2;n.box(t,.65,s,.062,1.29,r,16182744,"pine");for(let a=0;a<5;a++)n.box(t,.195+a*.21,s,.07,.009,r-.08,10586474);for(let a of[-1,1])n.box(t,1.72,s+r*.44*a,.065,.86,r*.12,hn);for(let a of[2.05,1.66,1.32])n.box(t,a,s,.074,a===1.66?.036:.13,r,hn);n.box(t,1.66,s,.069,.76,.045,hn),n.box(t,1.66,s,.012,.67,r*.84,12901085,"pane");let o=e+i*(r-.12);n.box(t,1,o,.084,.23,.06,9004346),n.rod([t-.094,1.04,o],[t+.094,1.04,o],.019,Qh);for(let a of Oe)n.rod([t+a*.094,1.04,o],[t+a*.094,1.04,o-i*.14],.019,Qh);n.block(t,s,.084,r)}function vd(n,t,e,i,r,s=!0){function o(a,l,c,h,u,d,f,g="paint"){s?n.box(t+a,l,e+r*c,h,u,d,f,g):n.box(t+r*c,l,e+a,d,u,h,f,g)}o(0,.52,-.208,i,1.04,.04,9197358);for(let a of[.05,.715,1.07])o(0,a,0,i,.044,.48,Fr,"pine");for(let a=0;a<=4;a++)o((a/4-.5)*i,.55,0,.035,1.03,.44,Fr,"pine");for(let a=0;a<4;a++){let l=(a/4-.375)*i;o(l,.38,.216,i/4-.014,.62,.045,16302982,"pine"),o(l+(a%2?-1:1)*i*.078,.6,.259,.041,.046,.039,11366459)}n.block(t,e,s?i:.48,s?.48:i),or(n,t,e,s?i*1.26:1.1,s?1.1:i*1.26)}function uv(n,t,e,i,r){n.block(t,e,.955,2.04),or(n,t,e,1.71,2.83);for(let o of Oe)for(let a of Oe)n.box(t+o*.432,1.04,e+a*.96,.083,2.08,.087,15656140);for(let o of[.34,1.58]){n.box(t,o,e,.91,.107,1.99,13413766);for(let a of Oe)n.box(t+.433*a,o+.047,e,.064,.148,1.95,15656140),n.box(t,o+.048,e+a*.959,.908,.146,.069,15656140),n.box(t,o+.327,e+a*.959,.816,.115,.06,15656140);On(n,t,o+.122,e,.827,.14,1.83,10144394),On(n,t,o+.228,e-r*.68,.678,.163,.39,12704624,.075),On(n,t,o+.23,e+r*.235,.804,.105,1.302,9553988),On(n,t,o+.287,e-r*.31,.81,.072,.237,12048745,.03);for(let a of Oe)n.box(t,o+.283,e+r*(.72+a*.028),.754,.003,.012,6459196)}n.box(t-i*.438,1.995,e+r*.21,.066,.136,1.49,15656140),n.box(t+i*.435,1.995,e,.065,.136,1.93,15656140);for(let o of Oe)n.box(t-i*.497,1.032,e-r*(.68+o*.19),.051,2.061,.049,el);for(let o=0;o<6;o++)n.box(t-i*.497,.234+o*.303,e-r*.68,.066,.043,.402,8409140)}function fv(n,t,e){n.block(t,e,1.92,1.42),or(n,t,e,2.87,2.02),n.box(t,.763,e,1.9,.072,.7,15780246,"pine");for(let i of Oe){n.box(t,.454,e+i*.585,1.89,.068,.245,16042641,"pine");for(let r of Oe)n.box(t+i*.706,.369,e,.091,.96,.095,Fr,"paint",r*.76);n.box(t+i*.706,.366,e,.09,.087,1.38,Fr)}}function dv(n){tu(n,0,-1.47,6.52,3.18,13346434),zi(n,"x",.042,-3.26,3.26,3.045,1,[[-2.63,.65,1.19,1.89,2],[-1.11,1.24,0,2.16],[1.11,1.24,0,2.16],[2.63,.65,1.19,1.89,2]],11303769),zi(n,"x",-2.979,-3.26,3.26,3.045,-1,[-2.44,-.8,.8,2.44].map(e=>[e,1.42,1.16,2.08,3]),10910814),n.box(0,2.945,-1.47,6.54,.085,3.18,11237464,"pine");for(let e of Oe){Md(n,e*.51,.03,-1,1.05),fv(n,e*1.52,-2.015),n.box(1.48*e,2.82,-1.53,.39,.066,.39,el),wi(n,1.48*e,2.791,-1.53,.121,hn,"light");let i=e*5.744;vd(n,7.79*e,0,1.48,-e,!1),tu(n,i,0,4.963,6.12),zi(n,"x",2.982,i-2.48,i+2.48,3.045,1,[[i,2.34,1.15,2.49,6]]),zi(n,"x",-2.982,i-2.48,i+2.48,3.045,-1),zi(n,"z",8.15*e,-2.91,2.91,3.045,e,[[0,1.87,1.15,2.44,6]]),zi(n,"z",3.343*e,-2.91,2.91,3.045,-e,[[-.587,1.274,0,2.16]]),n.box(3.21*e,1.08,-1.797,.064,2.14,1.08,hn,"pine"),n.block(3.21*e,-1.797,.08,1.08),n.box(3.516*e,2.39,.72,.24,.307,1.12,16776432),n.box(3.638*e,2.31,.72,.012,.048,.96,8747368);for(let r of Oe){vd(n,i,r*2.636,2.38,-r);for(let s of Oe)uv(n,i+s*1.702,r*1.838,s,r);n.box(i+r*1.18,2.966,0,2.68,.084,5.86,16699802,"pine",0,0,r*-.389),n.tri([i-2.38*r,2.41,r*2.89],[i,3.467,r*2.89],[i+2.38*r,2.41,r*2.89],15247735,"pine")}n.box(i,3.363,0,.15,.196,5.81,13732946,"pine"),n.box(i,3.223,0,.12,.061,1.36,hn,"light"),n.box(i,3.27,0,.163,.05,1.47,14799283);for(let r=0;r<8;r++){let s=-1.393-r*.054;n.box(e*3.496,1.063,s,.057+.049*Math.cos(r*2.7),2.105,.056,r%2?11044965:13608826,"cloth")}n.rod([e*3.515,2.155,-1.28],[e*3.515,2.155,-1.897],.022,Qh)}}function pv(n,t,e,i){n.box(t,.444,e,.414,.048,.383,14063706,"pine");for(let s of Oe)n.box(t+s*.154,.19,e,.023,.024,.337,14063706);n.box(t,.226,e,.324,.028,.028,14063706),or(n,t,e,.727,.666,.012);for(let s of Oe)for(let o of Oe)n.box(t+o*.158,.226,e+s*.144,.038,.475,.041,14063706,"paint",-s*.156,0,o*.178);for(let s=-3;s<=3;s++)n.box(t+s*.057,.671,e+i*.19,.021,.43,.024,14063706,"paint",i*.14);n.box(t,.878,e+i*.218,.422,.074,.042,14063706)}function mv(n,t){let e=t>7?3:5;for(let i=0;i<e;i++){let r=-5.31+1.828*i;n.box(r,.765,t,1.816,.052,.77,16513517),n.box(r,.701,t,1.71,.077,.69,Fr);for(let s of Oe){for(let o of Oe)n.box(r+o*.79,.369,t+.29*s,.064,.735,.064,12814668);for(let o=-1;o<=1;o++)pv(n,r+o*.59,t+s*.45,s)}or(n,r,t,3.55,2.4)}n.block(-6.224+e*.914,t,1.828*e,1.36)}function gv(n){n.block(.305,-.998,1.98,1.17),or(n,.305,-.695,3.4,1.97),n.box(.305,.81,-1,1.89,1.62,1.033,9598044);for(let i=0;i<14;i++)for(let r=-3;r<=3;r++){let s=Math.max(-.95,(r+i%2*.5)*.331-.163),o=Math.min(.95,(r+i%2*.5)*.331+.154);s<o&&n.box(.305+(s+o)/2,.06+i*.117,-.47,o-s,.107,.081,Cn()<.48?12686446:15320733,"stone")}n.box(.305,.962,-.397,1.41,.907,.113,2957083),n.box(.305,.969,-.335,1.29,.806,.026,1117708),n.box(.305,.46,-.38,1.62,.092,.25,5260350);for(let i=0;i<5;i++)n.rod([.305-.53,.58+i*.05,-.271],[.305+.48,.695-i*.03,-.264],.044,6042400);for(let i=-6;i<=6;i++)n.box(.305+.103*i,.962,-.217,.018,.838,.021,2169882);n.box(.305,1.665,-.97,2.057,.128,1.34,el);let e=new Bi(.445,1.41,1.54,4,1,!1,Math.PI/4);n.append(e,.305,2.48,-.965,1,1,.62,15851459);for(let i=0;i<9;i++){let r=Cn()*1.14;n.rock(.305+(Cn()-.5)*(1.56-.7*r),1.838+r,-.384-r*.276,.08,.063,.057,6833718)}n.box(.305,3.613,-1,.667,.96,.695,13867133,"stone")}function xv(n){n.block(4.99,-.421,3.85,.64),n.box(4.99,.53,-.42,3.82,1.06,.596,11364930,"pine");for(let t=0;t<24;t++)n.box(3.164+t*.159,.53,-.11,.037,1.06,.04,15907956);n.box(4.99,1.099,-.422,3.94,.09,.714,8734758,"pine"),n.sign("V\xDDDEJ",4.98,.59,-.068,1.19,.385,0,"#67381e","#ffe1a3");for(let t of[1.32,1.972,2.61]){n.box(5.3,t,-1.23,3.69,.062,.36,Fr,"pine");for(let e=0;e<8;e++){let i=4.05+e*.36;n.rod([i,t+.04,-1.235],[i,t+.233,-1.235],.067,[14737611,5732729,10832425][e%3]),n.rod([i,t+.23,-1.235],[i,t+.31,-1.235],.036,15063442)}}for(let t of[3.6,6.45])for(let e=0;e<6;e++)n.rod([t,1.14+e*.021,-.45],[t,1.16+e*.021,-.45],.134,16776437);n.box(-3.59,.897,-1.042,3.7,.12,.805,10316099),n.block(-3.59,-1.042,3.74,.81);for(let t of Oe)n.box(-3.59+t*1.72,.43,-1.042,.115,.86,.682,eu);n.box(-3.59,2.23,-1.37,3.78,1.98,.061,15789020,"cloth");for(let t=0;t<3;t++){let e=-4.5+t*.87;n.rod([e,.96,-1],[e,1.391,-1],.186,10791076),n.rod([e,1.391,-1],[e,1.432,-1],.203,5658196),wi(n,e,1.447,-1,.048,3552308),n.box(e,1.039,-.782,.045,.059,.131,4605001)}}function _v(n){let t=3.67;tu(n,0,3.54,16.1,10.28,13273446),zi(n,"x",-1.511,-8.05,8.05,t,-1,[],10442807),zi(n,"x",8.597,-8.05,8.05,t,1,[[-6.19,2.18,.846,2.195],[-3.1,2.18,.846,2.195],[0,2.23,0,2.3],[3.1,2.18,.846,2.195],[6.19,2.18,.846,2.195]],11955014);for(let e of Oe){zi(n,"z",e*7.972,-1.44,8.54,t,e,[.48,3.55,6.62].map(i=>[i,2.34,.83,2.2]),12084543),Md(n,e*1.057,8.64,1,1.03),n.box(e*1.058,2.174,9.155,.08,.157,1.027,hn);for(let i=0;i<3;i++)n.box(7.857*e,2.87,.48+i*3.07,.121,.124,3.06,eu);for(let i of Oe){let r=3.54+3.16*i;n.tri([7.98*e,t,r-1.98*i],[7.98*e,t+2.274,r-1.98*i],[7.98*e,t,r+1.98*i],9195319,"pine")}n.box(7.981*e,3.764,3.54,.133,.188,2.38,10049331,"pine"),n.box(7.981*e,5.484,3.54,.133,.874,2.38,10049331,"pine"),n.tri([7.98*e,5.9,2.36],[7.98*e,6.63,3.54],[7.98*e,5.9,4.72],9195319,"pine"),n.box(e*7.979,4.449,3.54,.022,1.21,2.331,12903670,"pane");for(let i=-2;i<=2;i++)n.box(7.978*e,4.449,3.54+i*.59,.15,1.27,.065,hn);for(let i of[-.61,0,.61])n.box(7.978*e,4.449+i,3.54,.157,.066,2.4,hn)}n.box(0,5.663,3.54,15.92,.133,2.41,12088910,"pine");for(let e of Oe){n.box(0,4.539,3.54+e*3.117,15.93,.115,4.57,12481358,"pine",e*.523),n.box(0,3.41,3.54+e*2.83,15.77,.165,.185,6895385);for(let i=-3;i<=3;i++){let r=i*2.39;if(n.box(r,4.463,3.54+e*3.111,.182,.284,4.58,6764831,"paint",e*.523),(e<0||i!==0)&&n.box(r,1.718,3.54+e*4.862,.188,3.436,.153,7618596),e===1)for(let s of Oe)n.box(r,3.983,3.54+s*2.83,.061,1.07,.061,7553575);n.box(r,5.55,3.54,.185,.16,2.41,7684650),n.box(r,3.31,3.54+e*2.83,1.21,.075,.153,14273974),n.box(r,3.261,3.54+e*2.83,1.13,.052,.107,hn,"light"),i%2&&(n.rod([r,3.43,3.54+e*2.31],[r,2.97,3.54+e*2.31],.011,el),wi(n,r,2.904,3.54+e*2.31,.119,hn,"light"))}}for(let e=-3;e<=3;e++){let i;for(let r=0;r<=24;r++){let s=-1.24+r*.399,o=e*2.37+.166*Math.sin(r*.27),a=3.19-.53*Math.sin(r*Math.PI/24)**2+.31*(e%2===0?1:0);i&&n.rod(i,[o,a,s],.007,3744279),r%2&&wi(n,o,a-.038,s,.033,16768929,"light"),i=[o,a,s]}}for(let e=0;e<4;e++)mv(n,1.184+2.05*e);gv(n),xv(n)}var $h={};function nu(n,t,e=!1){let i=e?"J\xEDdeln\xED s\xE1l":"Spole\u010Dn\xE1 veranda a lo\u017Enice";if(!$h[i]){let l=Re.length,c=di.length,h=new Le(i,846,1030,0,0);(e?_v:dv)(h),$h[i]={obj:h.finish(new Je),blocks:Re.splice(l),decks:di.splice(c)}}let{obj:r,blocks:s,decks:o}=$h[i];for(let l of s)n.block(l.x,l.z,2*l.w,2*l.d);for(let l of o)n.deck(l.x,l.y+t,l.z,2*l.w,2*l.d);let a=r.clone();a.position.set(n.x,n.y+t,n.z),a.rotation.y=-n.a,a.name=i+" "+un.length,nn.add(a),un.push({group:a,dining:e,base:n.y+t,name:n.name})}var kn=[],su=[],fn=2.82,me=[-1,1],Bn=15115358,Pe=16775662,De=5989218,Or=15920867,Is=11367228,mo=2.69,bd=551,Ti=()=>(bd=Math.imul(bd,1664525)+1013904223>>>0)/4294967296;function vv(){let n=Ce(1024);for(let i=0;i<20;i++){let r=i*51.2;for(let s=-1;s<4;s++){let o=s*342+i%3*114;n.fillStyle="hsl("+(29+Ti()*8)+" 54% "+(64+Ti()*14)+"%)",n.fillRect(o,r,342.5,52);for(let a=0;a<56;a++){let l=r+Ti()*51;n.fillStyle="rgba(104,56,19,"+Ti()*.13+")",n.fillRect(o+Ti()*90,l,Ti()*250,.4+Ti())}n.fillStyle="#653a183d",n.fillRect(o,r,1.3,52),n.fillRect(o,r,342,1.4),n.fillStyle="#fff5",n.fillRect(o,r+1.6,342,.81)}}n.save(),n.translate(0,1024),n.rotate(-Math.PI/2),n.globalAlpha=.19,n.drawImage(Ee.rough_wood.image,0,0),n.restore(),An.oakFloor=new Xn({name:"Dubov\xE1 podlaha",vertexColors:!0,map:we(n.canvas),shininess:45,specular:4468768});let t=Ce(512);t.fillStyle="#99948a",t.fillRect(0,0,512,512);for(let i=0;i<4;i++)for(let r=0;r<4;r++)t.fillStyle="hsl(35 12% "+(94+Ti()*5)+"%)",t.fillRect(r*128+1,i*128+1,126,126),t.fillStyle="#fff",t.fillRect(r*128+2,i*128+2,125,1);An.ceramic=new Xn({name:"Keramika",vertexColors:!0,map:we(t.canvas),specular:3421236}),An.chrome=new Xn({name:"Kov",vertexColors:!0,shininess:53,specular:10992833,envMap:Ee.day,combine:Lr,reflectivity:.24}),An.voile=new He({name:"Z\xE1clona",side:Te,transparent:!0,opacity:.32,vertexColors:!0,depthWrite:!1});let e=Ce(512);e.fillStyle="#fff2dd",e.fillRect(0,0,512,512);for(let i=0;i<512;i++)e.fillStyle="rgba(166,135,90,"+Ti()*.074+")",e.fillRect(0,i,512,1);for(let i=0;i<25;i++){let r=Ti()*512,s=e.createLinearGradient(r,0,r+14,0);s.addColorStop(0,"#80501000"),s.addColorStop(.4,"#8050100a"),s.addColorStop(.65,"#ffffff27"),s.addColorStop(1,"#ffffff00"),e.fillStyle=s,e.fillRect(r,0,14,512)}An.awning=new He({name:"Plachta",map:we(e.canvas),vertexColors:!0,emissive:16763781,emissiveIntensity:.23,side:Te})}function nl(n,t,e,i,r,s=0){let o=n.point(e,i,r),a=new Le(t,846,1030,n.a/Mi+s,o.y);return a.x=o.x,a.z=o.z,a}function Me(n,t,e,i,r,s=Or,o=mo,a=0,l="paint"){n.box(t,a+o/2,e,i,o,r,s,l),n.block(t,e,i,r)}function yv(n,t){for(let e=n;e<Re.length;e++)Re[e].level=t}function Mv(n,t,e,i,r){n.sign(r,t,1.69,e,.83,.225,i,"#25463f","#fff2c7")}function go(n,t,e){n.rod([t,mo,e],[t,2.447,e],.011,4470054),n.rod([t,2.48,e],[t,2.39,e],.045,7761764),wi(n,t,2.338,e,.132,Pe,"light")}function Sd(n,t,e,i,r,s){let o=s-r,a=(s+r)/2;n.box(t,a,e,i,o,.014,14150127,"pane");for(let l of me)n.box(t+l*i/2,a,e,.067,o+.097,.204,Pe),n.box(t,a+l*o/2,e,i+.1,.071,.209,Pe);n.box(t,r-.047,e+.046,i+.19,.058,.338,Pe),n.box(t,a,e-.012,.038,o,.106,Pe),n.box(t,a+.34,e-.02,i,.038,.115,Pe)}function ou(n,t,e=!1){let i=e?1.71:.785,r=2.32,s=-4.805;Me(n,0,s,6.25,.182,16113593,i),n.box(0,(r+fn)/2,s,6.25,fn-r,.182,16113593);for(let[a,l]of[[-2.476,1.298],[0,.382],[2.476,1.298]])n.box(a,(i+r)/2,s,l,r-i,.182,16113593);for(let a of me)Sd(n,a*1.01,s,1.638,i,r);function o(a,l,c,h){n.box(a,l,-4.704,c,h,.025,t)}o(0,i/2,6.13,i),o(0,(r+mo)/2,6.13,mo-r);for(let[a,l]of[[-2.448,1.238],[0,.382],[2.448,1.238]])o(a,(r+i)/2,l,r-i);n.box(0,.064,-4.67,6.15,.128,.05,8609859)}function wd(n,t){for(let e of me){let i=e*1.024;n.rod([i-1.024,2.4,-4.46],[i+1.024,2.4,-4.46],.025,Is);for(let r of me)wi(n,i+r*1.02,2.4,-4.46,.047,Is);for(let r=0;r<16;r++){let s=i+(r-7.5)*.11;n.box(s,1.526,-4.517,.123,1.685+.033*Math.sin(r),.006,16776440,"voile",0,(r%2?1:-1)*.434)}for(let r=0;r<8;r++){let s=e*(1.657+r*.053);n.box(s,1.34,-4.405,.077,2.089+.022*Math.sin(r),.017,t,"cloth",0,(r%2?1:-1)*.795),n.rod([s,2.35,-4.397],[s,2.417,-4.445],.009,15322256)}}n.box(.87,.421,-4.516,1.28,.556,.116,15657176);for(let e=0;e<26;e++)n.box(.261+e*.048,.421,-4.45,.019,.52,.021,Pe)}function bv(n,t,e,i,r=!0){for(let s of me)n.box(t+s*i/2,1.094,e,.084,2.188,.193,Is,"pine");if(n.box(t,2.172,e,i+.087,.105,.198,Is,"pine"),n.box(t,2.447,e,i,.493,.13,Or),r){let s=t+i*.5-.09;Me(n,s,e-.59,.061,1.04,14593142,2.094,.018,"pine"),n.box(s-.052,1.016,e-.985,.036,.213,.057,De,"chrome"),n.box(s-.107,1.042,e-.915,.048,.041,.171,De,"chrome")}}function au(n){for(let t of me){let e=1.8725*t;Me(n,e,0,2.505,.139),n.box(e,.065,-.076,2.505,.126,.041,8938060),n.box(e,.52,.074,2.505,1.034,.021,10070932),n.box(e,1.055,.084,2.505,.044,.035,6189406)}bv(n,0,0,1.24)}function iu(n,t,e,i,r,s){let o=r?2.002:.923,a=r?.9:2.025;or(n,t,e,o+.74,a+.74,.017),n.block(t,e,o,a);for(let l of me)for(let c of me)n.box(t+l*(o/2-.044),i?.981:.22,e+c*(a/2-.044),.078,i?1.96:.44,.078,Bn,"pine");for(let l of i?[.308,1.492]:[.331]){n.box(t,l,e,o,.155,a,i?Bn:9203553,"pine"),On(n,t,l+.151,e,o-.049,.154,a-.067,16775659),On(n,t+(r?-.693:0),l+.283,e-(r?0:.697),r?.405:.741,.164,r?.718:.438,s,.078),On(n,t+(r?.247:0),l+.286,e+(r?0:.214),r?1.27:.839,.111,r?.819:1.324,s,.044),On(n,t-(r?.292:0),l+.342,e-(r?0:.332),r?.194:.842,.084,r?.813:.225,s,.035);for(let c of[0,.032,.066])n.box(t+(r?.718+c:0),l+.342,e+(r?0:.718+c),r?.012:.768,.005,r?.761:.012,15790295)}if(i){for(let l of me)n.box(t+l*.432,1.892,e-.21,.055,.149,1.58,Bn,"pine"),n.box(t,1.9,e+l*.977,.916,.144,.065,Bn,"pine");for(let l of[.485,.892])n.box(t-.482,.961,e+l,.054,1.924,.056,Bn);for(let l=0;l<6;l++)n.box(t-.49,.189+l*.27,e+.684,.078,.037,.436,Bn)}}function Td(n,t,e){On(n,t,.795,e,.6,.176,.42,16513525,.078,"paint"),n.append(new vn(1,16,8),t,.881,e+.033,.233,.018,.14,12831174,"paint"),n.rod([t,.882,e+.028],[t,.905,e+.028],.026,De,"chrome"),n.rod([t,.875,e-.131],[t,1.027,e-.131],.027,10003622,"chrome"),n.rod([t,1.02,e-.14],[t,1.02,e+.014],.019,10003622,"chrome"),n.rod([t,.721,e],[t,.472,e],.034,10003622,"chrome"),n.rod([t,.473,e],[t,.472,e-.248],.037,10003622,"chrome"),n.block(t,e,.58,.41)}function Ad(n,t,e){n.box(t,.111,e,.926,.16,.922,11573625,"ceramic"),n.box(t,.196,e,.488,.013,.043,De,"chrome"),n.block(t,e,.936,.936);for(let r of me)n.box(t+r*.45,1.109,e+.447,.028,1.917,.026,De,"chrome"),n.box(t+.45,1.109,e+r*.45,.028,1.917,.026,De,"chrome");for(let r of[.191,2.033])n.box(t,r,e+.45,.927,.038,.033,De,"chrome"),n.box(t+.45,r,e,.033,.038,.927,De,"chrome");n.box(t,1.103,e+.448,.9,1.838,.016,10930383,"pane"),n.box(t+.45,1.103,e,.016,1.84,.9,10930383,"pane"),n.box(t+.315,1.043,e+.48,.027,.297,.039,12238522,"chrome"),n.rod([t-.38,.783,e],[t-.38,1.921,e],.016,11118501,"chrome"),n.rod([t-.38,1.87,e],[t-.218,1.915,e],.02,De,"chrome"),n.rod([t-.212,1.924,e],[t-.194,1.889,e],.088,De,"chrome"),n.rod([t-.362,1.048,e-.139],[t-.362,1.048,e+.139],.029,De,"chrome");let i;for(let r=0;r<=12;r++){let s=r/12,o=[t-.36+.165*s,1.025+.85*s-2.993*s*(1-s),e+.11*Math.sin(s*Math.PI)];i&&n.rod(i,o,.009,De,"chrome"),i=o}}function ru(n,t,e){On(n,t,.253,e,.419,.371,.523,16053228,.133,"paint"),On(n,t,.461,e,.448,.058,.552,16776953,.026,"paint"),n.box(t,.838,e+.275,.405,.738,.148,Pe),n.box(t,1.152,e+.184,.195,.112,.021,12239300,"chrome"),n.block(t,e,.454,.682)}function Sv(n){Me(n,-1.899,-2.085,2.247,.111),Me(n,-.817,-.26,.105,.415),Me(n,-.817,-1.749,.105,.647),n.box(-.817,2.393,-.952,.107,.596,.97,Or);for(let e of[-.466,-1.428])n.box(-.82,1.07,e,.154,2.137,.05,11699553);n.box(-.82,2.114,-.946,.154,.064,1.01,11699553),n.box(-1.949,.024,-1.037,2.157,.045,1.971,12167316,"ceramic");for(let e of[-2.016,-.089])n.box(-1.957,1.063,e,2.16,2.125,.027,16775927,"ceramic");n.box(-3.023,1.063,-1.047,.032,2.125,1.95,16775927,"ceramic");for(let[e,i]of[[-.27,.374],[-1.733,.596]])n.box(-.884,1.063,e,.024,2.125,i,16775927,"ceramic");Ad(n,-2.52,-1.526),Td(n,-1.478,-1.778),n.box(-1.472,1.474,-1.987,.628,.794,.02,13098463,"chrome"),n.box(-1.472,1.907,-1.935,.493,.041,.057,Pe,"light"),n.rod([-1.706,.879,-1.87],[-1.706,1.029,-1.87],.05,3434343),ru(n,-2.514,-.477),n.box(-1.831,.056,-1.031,.382,.018,.7,3683378,"cloth"),wi(n,-1.98,2.59,-1.021,.129,Pe,"light")}function wv(n,t){let e=t===1;ou(n,t===0?8414816:t===1?16772553:15328721),au(n),Sv(n),wd(n,[9006680,12103834,2570565][t]);let i=e?10267317:10144865;iu(n,-2.443,-3.35,!1,!1,i),iu(n,.022,-3.943,!1,!0,i),iu(n,2.387,-3.316,!0,!1,i),Me(n,2.728,-.826,.549,1.331,15977355,2.176,0,"pine");for(let r=0;r<5;r++)n.box(2.396,.228+r*.405,-.836,.131,.044,1.299,Bn);n.box(2.395,1.195,-1.452,.137,1.946,.05,Bn),n.box(2.395,1.195,-.205,.137,1.946,.05,Bn),n.box(1.623,.776,-.417,1.293,.086,.574,15977881,"pine");for(let r of me)n.box(1.623+r*.558,.39,-.417,.072,.77,.522,Bn);n.block(1.623,-.417,1.29,.582),go(n,.42,-2.01)}function Tv(n){ou(n,7377283),au(n),wd(n,8222819);for(let t of me){let e=t*1.609;n.box(e,.761,-2.61,1.574,.086,.81,il,"pine");for(let i of me){for(let r of me)n.box(e+i*.638,.38,-2.61+r*.31,.076,.761,.076,Bn);n.box(e,.447,-2.61+i*.813,1.651,.073,.285,Bn);for(let r of me)n.box(e+r*.59,.216,-2.61+i*.813,.073,.447,.27,Is)}n.block(e,-2.61,1.65,1.938),go(n,e,-2.61)}n.box(-2,.974,-.122,1.726,1.32,.08,3428421),n.box(-2,1.665,-.135,1.756,.06,.12,il)}var il=16177318;function Av(n,t){ou(n,Pe,!0),au(n),n.box(0,.01,-2.39,6.12,.025,4.62,12040631,"ceramic"),n.box(0,.834,-4.653,6.075,1.665,.041,Pe,"ceramic");for(let e=0;e<5;e++)Td(n,-.43+e*.676,-4.395);if(t){for(let e=0;e<2;e++)Ad(n,-2.5+e*1.09,-4.159);for(let e of[-1.97,-.88])Me(n,e,-3.762,.06,1.75,13750984,1.91,.132)}else{ru(n,2.501,-.517),Me(n,1.98,-.814,.051,1.46,14145745,1.877,.166);for(let e=0;e<2;e++)ru(n,-2.501+e*1.045,-.517),Me(n,-1.98+e*1.045,-.814,.051,1.46,14145745,1.877,.166)}for(let e of me)go(n,e*1.5,-2.39)}function Ev(n,t){let e=di.length;function i(r,s,o,a){n.box(r,-.068,s,o,.135,a,16113612,"oakFloor"),n.box(r,-.131,s,o,.01,a,16776438),n.deck(r,0,s,o,a)}i(0,2.4475,31.8,7.005);for(let r of me)i(r*9.6,-3.5025,12.6,4.895);i(t?2.6675:-2.6675,-3.5025,1.265,4.895),t||n.box(.6325,-.06,-3.5025,5.335,.12,4.895,9996662);for(let r=e;r<di.length;r++)di[r].level=t}function Cv(n,t){for(let r of me){Me(n,r*15.817,0,.165,11.9,16113593,fn);for(let s of[-3.45,3.45])Me(n,r*9.55,s,.128,4.82),Me(n,r*3.3,s,.128,4.82);Me(n,r*2.235,5.851,2.13,.185,16113593,fn),n.box(r*2.227,.092,5.742,2.08,.184,.042,9340023),Me(n,r*2.826,3.512,.661,2.199,13080930,.4),On(n,r*2.826,.452,3.512,.64,.118,2.207,7443593),n.box(r*3.14,.704,3.512,.113,.624,2.211,5338214)}if(t)Me(n,0,5.851,2.34,.185,16113593,.798),n.box(0,2.578,5.851,2.34,.484,.185,16113593),Sd(n,0,5.851,2.34,.798,2.342);else{n.box(0,2.53,5.851,2.34,.58,.181,16113593);for(let r of me)n.box(r*1.137,1.115,5.836,.094,2.23,.225,De),n.box(r*1.091,1.118,6.427,.059,2.217,1.122,il,"pine"),n.box(r*1.091,1.514,6.427,.076,.883,.892,6981258,"chrome"),n.block(r*1.091,6.427,.088,1.125)}let e=t?1:-1;Me(n,-e*.654,-1.051,5.293,.134,Or);let i=-e*2.654;Me(n,i,-3.46,1.299,4.705,15000020),Mv(n,0,-.965,0,t?"P\u0159\xEDzem\xED  \u2192":"\u2190  Do patra"),n.sign(t?"1. PATRO":"P\u0158\xCDZEM\xCD",0,2.153,-.965,1.269,.286,0,"#274b40","#ffe1a3");for(let r of me){let s=r*1.237;n.sign(t?r<0?"\u2190  B06 \u2013 B09":"B10 \u2013 B13  \u2192":r<0?"\u2190 B01 \xB7 Klubovna \xB7 WC":"B02 \u2013 B05  \u2192",s,1.672,-.964,1.425,.226,0,"#274b40","#fff3dc")}n.sign(t?"\u2193   P\u0159\xEDzem\xED":"\u2191   1. patro",e*2.636,1.586,-5.748,1.041,.282,0,"#274b40","#fff3dc");for(let r=-14;r<=14;r+=3.5)go(n,r,0);go(n,0,3.674)}function Rv(n){let s=.23941176470588238,o=-3.43;wi(n,1.49,5.356,o,.138,Pe,"light"),wi(n,-2.63,2.672,o,.117,Pe,"light");for(let c=0;c<17;c++){let h=fn*(c+1)/17,u=-2.035+s*(c+.5);n.box(u,h/2,o,s+.005,h,1.945,14075052,"stone"),n.box(u,h+.013,o,s+.019,.028,1.985,il,"pine"),n.box(u-s*.5,h+.024,o,.025,.018,1.971,7947814)}let a=n.point(0,0,o),l=n.a+Math.PI/2;di.push({x:a.x,z:a.z,y:n.y+fn,w:1.021,d:4.07/2,slope:fn/4.07,c:Math.cos(l),s:Math.sin(l),stairs:!0});for(let c of me){let h=o+c*.97;for(let u=0;u<=17;u++){let d=-2.035+s*u,f=fn*u/17;n.rod([d,f,h],[d,f+1.013,h],.021,De)}for(let u of[.48,1.011])n.rod([-2.035,u,h],[2.035,u+fn,h],.044,u===.48?De:Is);n.block(0,h,4.07,.074)}n.block(0,-1.76,4.07,1.383),n.block(0,-5.151,4.07,1.438),n.box(0,1.451,-1.757,4.07,2.902,1.392,Or),n.box(0,1.451,-5.12,4.07,2.902,1.445,Or);for(let c of me){let h=o+c*.99;n.box(0,fn+.512,h,4.046,1.025,.083,Or),n.box(0,fn+1.036,h,4.092,.056,.112,Bn)}Me(n,0,-5.856,6.6,.18,16113593,fn*2)}function Ed(n){vv();let t=.51;n.box(0,t-1.071,0,31.88,1.881,11.98,15128262,"stone");let e=nl(n,"B \xB7 Schodi\u0161t\u011B",0,t,0);Rv(e),e.finish();let i=0,r={};for(let s=0;s<=1;s++){let o=nl(n,"B \xB7 "+(s?"Patro":"P\u0159\xEDzem\xED"),0,t+fn*s,0),a=Re.length;Ev(o,s),Cv(o,s),s&&o.box(0,mo+.052,0,31.69,.102,11.815,Pe);for(let c of[-12.675,-6.425,6.425,12.675])for(let h of[-1,1]){let u=s||c>0||c===-6.425&&h===1?"bed":h===1?"club":c===-12.675?"wc":"bath",d=nl(o,"B",c,0,h*1.05,h>0?180:0),f=u==="bed"?"B"+String(++i).padStart(2,"0"):{club:"Klubovna",wc:"WC",bath:"Um\xFDv\xE1rna"}[u],g=u==="bed"?u+(i-1)%3:u;if(!r[g]){let p=new Le("Vybaven\xED",846,1030,0,0),m=Re.length;u==="bed"?wv(p,(i-1)%3):u==="club"?Tv(p):Av(p,u==="bath"),r[g]={mesh:p.finish(new Je),blocks:Re.splice(m)}}for(let p of r[g].blocks)d.block(p.x,p.z,p.w*2,p.d*2);let x=r[g].mesh.clone();x.name="Budova B \xB7 "+f,x.position.set(d.x,d.y,d.z),x.rotation.y=-d.a,nn.add(x),o.sign(f,c,2.419,h*.964,u==="bed"?.52:1.02,.224,h>0?Math.PI:0,"#214a40","#fff1d8"),su.push({name:f,kind:u,level:s,x:c,s:h,group:x,base:o.y})}yv(a,s);let l=o.finish();kn.push({group:l,name:o.name,level:s,base:o.y})}n.box(0,3.151,8.981,2.575,.461,.062,2377020),n.sign("B   UBYTOVNA",0,3.151,9.015,2.524,.424,0,"#24453c","#fff0cc")}function Pv(n,t){function i(r,s,o=.023){n.rod([t,...r],[t,...s],o,6117968)}for(let r of me){let s=[0,4.676*r],o=[4.03,4.676*r],a=[6.559,0],l=[0,4.451*r],c=[3.881,4.451*r],h=[6.296,0];i(s,o,.033),i(o,a,.033),i(l,c,.032),i(c,h,.032),i(o,c);let u=(d,f,g)=>[d[0]+(f[0]-d[0])*g,d[1]+(f[1]-d[1])*g];for(let[d,f,g,x,p]of[[s,o,l,c,9],[o,a,c,h,16]])for(let m=0;m<p;m++)i(u(m%2?g:d,m%2?x:f,m/p),u(m%2?d:g,m%2?f:x,(m+1)/p),.012);n.box(t,.044,4.56*r,.205,.087,.313,De),n.block(t,r*4.562,.117,.301)}}function Cd(n){let e=nl(n,"Hala \xB7 t\u011Blocvi\u010Dna",0,.485,0);n.box(0,.485-.908,0,22.37,1.66,9.91,9734008,"stone"),e.box(0,-.038,0,22.3,.078,9.847,16764807,"oakFloor"),e.box(10.488,.009,0,1.322,.017,9.51,11768691,"oakFloor"),e.deck(0,0,0,22.3,9.85);let i=4.2;for(let s of me){Me(e,0,4.855*s,22.3,.132,16711418,i,0,"awning"),e.box(0,.086,s*4.763,22.12,.166,.071,3422518);for(let o of[-10.54,10.54])e.box(o,2.1,4.933*s,1.231,4.2,.061,2383179);e.box(0,5.483,s*2.444,22.37,.092,5.605,16776176,"awning",s*.49);for(let o of[2.068,4.046])e.rod([-11,o,s*4.673],[11,o,s*4.673],.032,5721670);for(let o of[1.579,3.126]){let a=6.539-o*.54;e.rod([-11,a,s*o],[11,a,s*o],.028,5524802)}for(let o of[-10.855,8.448])e.rod([o,.111,s*4.597],[o+2.406,4.009,s*4.597],.011,De),e.rod([o,4.009,s*4.592],[o+2.406,.111,s*4.592],.011,De);e.tri([s*11.059,4.172,-4.88],[s*11.059,4.172,4.88],[s*11.059,6.828,0],Pe,"awning")}e.rod([-11,6.53,0],[11,6.53,0],.035,5589829);for(let s=0;s<=9;s++){let o=-10.89+2.42*s;Pv(e,o),s%2&&(e.rod([o,6.304,0],[o,6.077,0],.011,De),e.box(o,6.033,0,.259,.091,.613,De),e.box(o,5.976,0,.229,.05,.569,Pe,"light"))}for(let s of me){let o=11.082*s;if(Me(e,o,-3.527,.14,2.803,Pe,i,0,"awning"),s<0){Me(e,o,2.327,.14,.429,Pe,i,0,"awning"),Me(e,o,4.352,.14,1.148,Pe,i,0,"awning"),e.box(o,3.233,3.159,.14,1.934,1.239,Pe,"awning");for(let u of[2.543,3.782])e.box(o,1.176,u,.221,2.353,.081,De);e.box(o,2.293,3.166,.212,.12,1.311,De),e.box(o-.624,1.125,3.748,1.113,2.226,.074,Pe),e.block(o-.624,3.748,1.113,.074),Me(e,o,0,.139,4.261,2381127,i);for(let u=1;u<13;u++)e.box(o,.315*u,0,.167,.029,4.243,1919036)}else Me(e,o,3.527,.14,2.803,Pe,i,0,"awning"),e.box(o,3.93,0,.161,.55,4.243,2644035),e.rod([o,3.703,-2.131],[o,3.703,2.131],.172,2381127);for(let u of me)e.box(o,2.08,u*2.121,.24,4.16,.145,1525557);e.box(o,4.278,0,.256,.139,4.461,2052417);let a=s>0?0:3.162,l=s>0?4.22:1.28,c=e.point(11.15*s,0,a),h=e.a-s*Math.PI/2;di.push({x:c.x+Math.cos(e.a)*s*1.35,z:c.z+Math.sin(e.a)*s*1.35,y:e.y,w:l/2,d:1.35,slope:.408,c:Math.cos(h),s:Math.sin(h)});for(let u=0;u<9;u++)e.box((11.3+u*.3)*s,-.619-u*.123,a,.301,1.214,l,13286822,"stone")}e.sign("SPORTOVN\xCD HALA",11.19,4.829,0,2.968,.438,Math.PI/2,"#204b3c","#fff0d4");let r=e.finish();kn.push({group:r,name:e.name,base:e.y,hall:!0})}var Br=16775391,pi=4546885,rl=5583657,Pd=10847098,Ls=15128262,Iv=9525329,lu=4343620,Jn=[-1,1];function vo(n,t,e,i,r,s){let o=fo(t,e,i,r,s);return new Le(n,t,e,i,o.h)}function _o(n,t,e,i,r=2,s=1.28,o=0,a=4){let l=Math.cos(o*Mi),c=Math.sin(o*Mi);function h(u,d,f,g,x,p,m,y){n.box(t+l*u+c*f,e+d,i-c*u+l*f,g,x,p,m,y,0,o*Mi)}h(0,0,.03,r+.21,s+.22,.09,3549990),h(0,0,.084,r,s,.036,ot()<.5?3162172:1712931,"glass");for(let u=0;u<=a;u++)h(r*(u/a-.5),0,.123,u===0||u===a?.095:u*2===a?.075:.042,s+.12,.085,Br);for(let u of Jn)h(0,s*u/2,.12,r+.1,.085,.085,Br);h(0,s*.07,.122,r,.045,.066,Br),h(0,-s/2-.078,.15,r+.24,.055,.25,13289396)}function Lv(n,t,e,i){n.box(t,e+1,i,.99,2.1,.12,pi),n.box(t,e+1,i+.07,.82,1.98,.08,9195841,"boards"),_o(n,t,e+1.49,i+.08,.56,.63,0,2),n.box(t+.32,e+.94,i+.17,.18,.04,.08,Br)}function Id(n,t,e,i,r,s,o,a=Pd,l="boards"){n.box(t,s-.88,e,i+.08,1.76,r+.08,Ls,"stone"),n.box(t,s+.01,e,i+.16,.12,r+.16,6902598),n.box(t,s+o/2,e,i,o,r,a,l),n.block(t,e,i,r)}function ar(n,t,e,i,r,s,o,a=Iv,l=!1,c=Pd,h="boards",u=.41){let d=Math.hypot(i/2,o),f=Math.atan2(o,i/2);function g(x,p){return l?[t+p,e-x]:[t+x,e+p]}for(let x of Jn){let[p,m]=g(x*i/4,0),y=n.batch("tiles").position.length;if(n.box(p,s+o/2,m,d+u*1.11,.14,r+u*2,a,"tiles",0,l?Math.PI/2:0,-x*f),r===11.35){let A=n.batch("tiles").position;for(let T=y;T<A.length;T+=3)A[T]=Math.sign(A[T])*(3.46+Math.max(0,A[T+1]-s)*1.51)}let[_,M]=g(x*(i/2+u*.56),0);n.box(_,s-u*.63*Math.sin(f)-.03,M,.13,.18,r===11.35?6.55:r+u*2,lu,"paint",0,l?Math.PI/2:0);let P=(A,T)=>{let[I,D]=g(x*A,r*.5*x);return[I,T,D]};if(r!==11.35){r!==16.1&&n.tri(P(-i/2,s-.02),P(i/2,s-.02),P(0,s+o),c,h);for(let A of Jn){let[T,I]=g(i*.25*x,A*(r*.5+u));n.box(T,s+o/2-.027,I,d+u*1.11,.2,.11,7887175,"paint",0,l?Math.PI/2:0,-x*f)}}}n.box(t,s+o+.072,e,.22,.16,r===11.35?10.94:r+u*2+.1,a,"paint",0,l?Math.PI/2:0)}function xo(n,t,e,i,r,s){for(let o=0;o<s;o++)n.box(t,r-.57-o*.157,e+.16+o*.3,i,1.1,.32,Ls,"stone")}function Dv(n,t,e,i){let r=vo((i<47?"A":"C")+" \xB7 Sruby "+i+"\u2013"+(i+1),n,t,e,16.3,6.1),s=.69,o=s+3.1,a=i%4===1?8934988:7949124;nu(r,s+.055),ar(r,0,-.06,5.69,11.35,o,1.32,a,!0),r.box(0,s-.76,1.61,6.8,1.49,3.05,Ls,"stone"),r.box(0,s,1.65,6.95,.11,3.04,12092769,"timber");for(let l of Jn){let c=5.75*l;ar(r,c,0,4.95,6.12,o,1.6,a),_o(r,c,s+3.55,-3.065,1.13,.58,180,3),r.box(3.43*l,s+1.32,-3.17,.085,3.56,.095,9868426),r.box(3.06*l,.43,-3.33,.75,.6,.48,12040363),r.box(3.06*l,.43,-3.59,.48,.42,.04,6908260);for(let h of[.36,1.82,3.14])r.box(h*l,s+1.49,2.94,.118,3.1,.118,pi);for(let[h,u]of[[.18,.36],[2.52,1.48]]){r.box(h*l,s+.51,2.94,u,1,.1,10445906,"boards"),r.box(h*l,s+1.01,2.94,u+.08,.11,.17,pi);for(let d=0;d<u;d+=.145)r.box((h-u/2+d)*l,s+.51,3.015,.018,.98,.038,6373172)}r.sign(String(l>0?i+1:i),l*3.77,2.78,3.086,.41,.178,0,"#efc159","#382512"),r.rod([l*8.14,-.27,3.17],[l*8.14,o-.18,3.17],.067,pi),r.rod([l*8.14,o-.18,3.17],[l*8.45,o-.12,3.17],.07,pi),r.block(.18*l,2.94,.37,.15),r.block(2.51*l,2.94,1.46,.17),xo(r,l*1.08,3.12,1.26,s,8),r.deck(l*1.08,s+.047,4.32,1.37,2.4,.51),r.box(l*3.25,s+1.56,3.09,.09,3.18,.085,pi)}r.deck(0,s+.055,1.65,6.6,3.04),r.box(0,o-.22,2.98,6.64,.22,.19,pi),r.finish()}function Uv(){let n=vo("J\xEDdelna a kuchyn\u011B",718,1064,-123,16.1,18.3),t=.64,e=4.37;nu(n,t+.06,!0),ar(n,0,3.54,10.28,16.1,e,2.94,6965318,!0),Id(n,0,-5.38,15.95,7.53,t,3.31,16772559,"paint"),ar(n,0,-5.38,7.53,15.95,t+3.31,2,7688779,!0,8738880);for(let i of Jn){_o(n,i*8.02,t+1.55,-5.32,1.48,1.13,90*i);let r=3.72*i;ar(n,r,7.115,2.55,.87,e+1.165,.87,7358276,!1,8214599),n.box(r,e+.919,7.56,2.47,.517,.08,5715243);for(let s of Jn)n.rod([r+1.12*s,e+1.16,7.61],[r,e+1.88,7.61],.055,pi);n.box(r,e+1.48,7.61,.09,.81,.11,pi),n.box(i*8.06,t+1.72,8.7,.14,3.56,.14,pi),n.box(i*4.85,2.09,11.63,.65,3.64,.67,Ls,"stone"),xo(n,i*5.87,9.93,1.45,t+.06,10),n.deck(i*5.87,t+.06,11.43,1.45,3,.51),n.deck(i*5.62,t+.06,9.323,1.73,1.247),n.box(i*5.62,t-.172,9.323,1.73,.45,1.247,Ls,"stone")}n.box(1,6.07,-5.5,.78,3.45,.82,13943972,"stone"),n.box(1,7.86,-5.5,1.03,.22,1.05,lu);for(let i=-6;i<=6;i+=3)_o(n,i,2.15,-9.16,1.65,1.08,180);xo(n,0,11.93,2.3,t+.06,18),n.deck(0,t+.06,14.63,2.3,5.4,.51),n.box(0,t-.73,10.25,10,1.43,3.26,Ls,"stone"),n.box(0,t,10.25,10.3,.12,3.48,12683872,"timber"),n.box(0,4.03,10.2,10.66,.15,4.25,7554881,"tiles",.244);for(let i=-4;i<=4;i+=2)i&&n.box(i,2.15,11.72,.14,3.03,.14,pi);n.box(0,3.57,11.71,9.94,.13,.17,rl);for(let i of Jn){for(let r of[1.01,1.37,1.72])n.box(i*3.04,r,11.71,3.89,.13,.17,rl);n.block(3.04*i,11.71,3.89,.21),n.block(i*3,10.28,2.2,1.65),Rd(n,i*3,10.28,t+.08)}n.deck(0,t+.06,10.25,10.3,3.46),n.sign("J\xCDDELNA",0,3.52,11.86,2.04,.42);for(let i=-20;i<=-8;i+=3)for(let r of Jn)n.box(i,1.58,4.1+r*4.28,.11,4.1,.11,Br);ar(n,-14.21,4.1,8.55,11.86,3.3,1.38,16777215,!0,Br,"paint",.19);for(let i=-19;i<=-9;i+=3.8)for(let r of[1.9,6.1])Rd(n,i,r,.64),n.block(i,r,2,1.7);n.box(-14,-.27,4.1,12,1.78,8.5,13220779,"stone"),n.deck(-14,.62,4.1,12,8.5),xo(n,-13.7,8.36,5,.62,8),n.deck(-13.7,.62,9.56,5,2.4,.51),n.finish()}function Rd(n,t,e,i=0){n.box(t,i+.79,e,2.21,.09,.78,12882521);for(let r of Jn){n.box(t,i+.45,e+r*.74,2.18,.088,.32,12684114),n.box(t+.74*r,i+.37,e,.11,.13,1.78,rl);for(let s of Jn)n.box(t+.74*r,i+.39,e+s*.42,.09,.88,.13,rl,"paint",s*.49)}}function Nv(){let n=vo("B \xB7 Ubytovna",639,721,43,31.8,11.9);Ed(n),ar(n,0,0,11.9,31.8,6.15,2.33,12018248,!0,15916210,"paint");for(let t of Jn)n.box(t*2.52,1.56,8.36,.21,3.53,.21,Br),n.block(t*2.52,8.36,.21,.21),n.box(t*7,8.24,-.75,.8,2,.75,12687488,"stone"),n.box(t*15.81,3,6.1,.12,6,.12,lu);n.box(0,3.374,7.31,6,.2,3.31,12149571,"tiles",.089),n.box(0,-.07,6.721,5.46,1.16,1.61,13879996,"stone"),n.deck(0,.51,6.721,5.46,1.61),xo(n,0,7.52,5.45,.51,9),n.deck(0,.51,8.87,5.45,2.7,.51),n.finish()}function Fv(){let n=vo("Sportovn\xED hala",222,978,12,22.3,9.85);Cd(n),n.finish()}function Ld(){[[113,887,-72,39],[90,747,-53,41],[228,680,-61,43],[356,627,-62,45],[857,1350,-106,47],[985,1466,-105,49],[1096,1302,-103,51],[1034,1122,-119,53],[955,1229,-108,55]].forEach(n=>Dv(...n)),Uv(),Nv(),Fv();for(let[n,t,e,i,r,s]of[[391,1018,12,12,5.4,8408384],[9,901,-68,9,5],[842,1578,82,12,9],[998,1636,-15,9,7],[1041,1757,-15,9,7],[931,1855,-24,8,7],[962,1952,-20,8,7,10501674],[1029,2056,-18,11,13,7500404],[65,498,9,13,7],[210,522,14,8,6,12406834]]){let o=vo(n===391?"Kancel\xE1\u0159":"Vedlej\u0161\xED objekt",n,t,e,i,r);Id(o,0,0,i,r,.38,2.63),ar(o,0,0,r,i,3.01,r*.28,s,!0),Lv(o,0,.41,r/2);for(let a of Jn)_o(o,i*.31*a,1.91,r/2,1.48,1.13);o.finish()}}var sl=class extends re{constructor(t,e={}){super(t),this.isWater=!0;let i=this,r=e.textureWidth!==void 0?e.textureWidth:512,s=e.textureHeight!==void 0?e.textureHeight:512,o=e.clipBias!==void 0?e.clipBias:0,a=e.alpha!==void 0?e.alpha:1,l=e.time!==void 0?e.time:0,c=e.waterNormals!==void 0?e.waterNormals:null,h=e.sunDirection!==void 0?e.sunDirection:new L(.70707,.70707,0),u=new Rt(e.sunColor!==void 0?e.sunColor:16777215),d=new Rt(e.waterColor!==void 0?e.waterColor:8355711),f=e.eye!==void 0?e.eye:new L(0,0,0),g=e.distortionScale!==void 0?e.distortionScale:20,x=e.side!==void 0?e.side:yi,p=e.fog!==void 0?e.fog:!1,m=new ii,y=new L,_=new L,M=new L,P=new ne,A=new L(0,0,-1),T=new se,I=new L,D=new L,v=new se,S=new ne,F=new Ze,z=new oi(r,s),V={name:"MirrorShader",uniforms:Za.merge([mt.fog,mt.lights,{normalSampler:{value:null},mirrorSampler:{value:null},alpha:{value:1},time:{value:0},size:{value:1},distortionScale:{value:20},textureMatrix:{value:new ne},sunColor:{value:new Rt(8355711)},sunDirection:{value:new L(.70707,.70707,0)},eye:{value:new L},waterColor:{value:new Rt(5592405)}}]),vertexShader:`
				uniform mat4 textureMatrix;
				uniform float time;

				varying vec4 mirrorCoord;
				varying vec4 worldPosition;

				#include <common>
				#include <fog_pars_vertex>
				#include <shadowmap_pars_vertex>
				#include <logdepthbuf_pars_vertex>

				void main() {
					mirrorCoord = modelMatrix * vec4( position, 1.0 );
					worldPosition = mirrorCoord.xyzw;
					mirrorCoord = textureMatrix * mirrorCoord;
					vec4 mvPosition =  modelViewMatrix * vec4( position, 1.0 );
					gl_Position = projectionMatrix * mvPosition;

				#include <beginnormal_vertex>
				#include <defaultnormal_vertex>
				#include <logdepthbuf_vertex>
				#include <fog_vertex>
				#include <shadowmap_vertex>
			}`,fragmentShader:`
				uniform sampler2D mirrorSampler;
				uniform float alpha;
				uniform float time;
				uniform float size;
				uniform float distortionScale;
				uniform sampler2D normalSampler;
				uniform vec3 sunColor;
				uniform vec3 sunDirection;
				uniform vec3 eye;
				uniform vec3 waterColor;

				varying vec4 mirrorCoord;
				varying vec4 worldPosition;

				vec4 getNoise( vec2 uv ) {
					vec2 uv0 = ( uv / 103.0 ) + vec2(time / 17.0, time / 29.0);
					vec2 uv1 = uv / 107.0-vec2( time / -19.0, time / 31.0 );
					vec2 uv2 = uv / vec2( 8907.0, 9803.0 ) + vec2( time / 101.0, time / 97.0 );
					vec2 uv3 = uv / vec2( 1091.0, 1027.0 ) - vec2( time / 109.0, time / -113.0 );
					vec4 noise = texture2D( normalSampler, uv0 ) +
						texture2D( normalSampler, uv1 ) +
						texture2D( normalSampler, uv2 ) +
						texture2D( normalSampler, uv3 );
					return noise * 0.5 - 1.0;
				}

				void sunLight( const vec3 surfaceNormal, const vec3 eyeDirection, float shiny, float spec, float diffuse, inout vec3 diffuseColor, inout vec3 specularColor ) {
					vec3 reflection = normalize( reflect( -sunDirection, surfaceNormal ) );
					float direction = max( 0.0, dot( eyeDirection, reflection ) );
					specularColor += pow( direction, shiny ) * sunColor * spec;
					diffuseColor += max( dot( sunDirection, surfaceNormal ), 0.0 ) * sunColor * diffuse;
				}

				#include <common>
				#include <packing>
				#include <bsdfs>
				#include <fog_pars_fragment>
				#include <logdepthbuf_pars_fragment>
				#include <lights_pars_begin>
				#include <shadowmap_pars_fragment>
				#include <shadowmask_pars_fragment>

				void main() {

					#include <logdepthbuf_fragment>
					vec4 noise = getNoise( worldPosition.xz * size );
					vec3 surfaceNormal = normalize( noise.xzy * vec3( 1.5, 1.0, 1.5 ) );

					vec3 diffuseLight = vec3(0.0);
					vec3 specularLight = vec3(0.0);

					vec3 worldToEye = eye-worldPosition.xyz;
					vec3 eyeDirection = normalize( worldToEye );
					sunLight( surfaceNormal, eyeDirection, 100.0, 2.0, 0.5, diffuseLight, specularLight );

					float distance = length(worldToEye);

					vec2 distortion = surfaceNormal.xz * ( 0.001 + 1.0 / distance ) * distortionScale;
					vec3 reflectionSample = vec3( texture2D( mirrorSampler, mirrorCoord.xy / mirrorCoord.w + distortion ) );

					float theta = max( dot( eyeDirection, surfaceNormal ), 0.0 );
					float rf0 = 0.3;
					float reflectance = rf0 + ( 1.0 - rf0 ) * pow( ( 1.0 - theta ), 5.0 );
					vec3 scatter = max( 0.0, dot( surfaceNormal, eyeDirection ) ) * waterColor;
					vec3 albedo = mix( ( sunColor * diffuseLight * 0.3 + scatter ) * getShadowMask(), ( vec3( 0.1 ) + reflectionSample * 0.9 + reflectionSample * specularLight ), reflectance);
					vec3 outgoingLight = albedo;
					gl_FragColor = vec4( outgoingLight, alpha );

					#include <tonemapping_fragment>
					#include <colorspace_fragment>
					#include <fog_fragment>
				}`},H=new Gn({name:V.name,uniforms:Za.clone(V.uniforms),vertexShader:V.vertexShader,fragmentShader:V.fragmentShader,lights:!0,side:x,fog:p});H.uniforms.mirrorSampler.value=z.texture,H.uniforms.textureMatrix.value=S,H.uniforms.alpha.value=a,H.uniforms.time.value=l,H.uniforms.normalSampler.value=c,H.uniforms.sunColor.value=u,H.uniforms.waterColor.value=d,H.uniforms.sunDirection.value=h,H.uniforms.distortionScale.value=g,H.uniforms.eye.value=f,i.material=H,i.onBeforeRender=function(U,Q,G){if(_.setFromMatrixPosition(i.matrixWorld),M.setFromMatrixPosition(G.matrixWorld),P.extractRotation(i.matrixWorld),y.set(0,0,1),y.applyMatrix4(P),I.subVectors(_,M),I.dot(y)>0)return;I.reflect(y).negate(),I.add(_),P.extractRotation(G.matrixWorld),A.set(0,0,-1),A.applyMatrix4(P),A.add(M),D.subVectors(_,A),D.reflect(y).negate(),D.add(_),F.position.copy(I),F.up.set(0,1,0),F.up.applyMatrix4(P),F.up.reflect(y),F.lookAt(D),F.far=G.far,F.updateMatrixWorld(),F.projectionMatrix.copy(G.projectionMatrix),S.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),S.multiply(F.projectionMatrix),S.multiply(F.matrixWorldInverse),m.setFromNormalAndCoplanarPoint(y,_),m.applyMatrix4(F.matrixWorldInverse),T.set(m.normal.x,m.normal.y,m.normal.z,m.constant);let it=F.projectionMatrix;v.x=(Math.sign(T.x)+it.elements[8])/it.elements[0],v.y=(Math.sign(T.y)+it.elements[9])/it.elements[5],v.z=-1,v.w=(1+it.elements[10])/it.elements[14],T.multiplyScalar(2/T.dot(v)),it.elements[2]=T.x,it.elements[6]=T.y,it.elements[10]=T.z+1-o,it.elements[14]=T.w,f.setFromMatrixPosition(G.matrixWorld);let gt=U.getRenderTarget(),xt=U.xr.enabled,Lt=U.shadowMap.autoUpdate;i.visible=!1,U.xr.enabled=!1,U.shadowMap.autoUpdate=!1,U.setRenderTarget(z),U.state.buffers.depth.setMask(!0),U.autoClear===!1&&U.clear(),U.render(Q,F),i.visible=!0,U.xr.enabled=xt,U.shadowMap.autoUpdate=Lt,U.setRenderTarget(gt);let Zt=G.viewport;Zt!==void 0&&U.state.viewport(Zt)}}};var ol,jn,lr=720,$e=2048,Xe,yn,Dd;function Ud(){Xe=Ce($e),Xe.fillStyle="#000",Xe.fillRect(0,0,$e,$e),Xe.translate($e/2,$e/2),Xe.scale($e/lr,$e/lr),Xe.lineCap=Xe.lineJoin="round";function n(e,i,r=1){Xe.strokeStyle="rgba(255,0,0,"+r+")",Xe.lineWidth=e,Xe.beginPath();for(let[s,o]of i)Xe.lineTo(Ge(s),We(o));Xe.stroke()}let t=[[720,2400],[771,2030],[809,1812],[885,1680],[856,1560],[816,1430],[745,1263],[641,1115],[593,1065],[701,991],[803,927],[956,864],[998,810],[1050,674],[1112,562],[1140,518]];n(5,t,.42),n(2.62,t,.74),n(3.55,[[591,1062],[527,1002],[346,971],[171,930]],.58),n(3,[[869,1680],[972,1785],[985,1920],[834,1970]],.62),n(3,[[550,1045],[643,940],[787,862],[874,884],[1069,1009],[1200,1100]],.53),n(2.92,[[870,958],[795,884],[709,826],[530,659]],.95),n(2.15,[[-45,363],[331,409],[439,254],[513,194],[710,238],[939,302],[1135,384]],.76),n(2.12,[[108,668],[273,550],[336,401]],.62),n(1.35,[[110,917],[159,880],[142,782],[258,706],[391,657],[545,704],[687,833]],.52),n(1.5,[[834,958],[924,1103],[992,1151],[1002,1269],[930,1372],[1032,1424],[1031,1506]],.63),n(1.22,[[706,818],[808,673],[853,558],[874,484],[982,378]],.52),n(1.13,[[872,560],[987,641],[1068,700],[1083,747],[1166,837],[1363,828],[1605,930],[1982,1211]],.47),n(1.28,[[1112,562],[1212,484],[1271,398],[1303,360]],.83);for(let e of ki)Xe.save(),Xe.translate(e.x,e.z),Xe.rotate(Math.atan2(e.s,e.c)),Xe.fillStyle="#ff0000aa",Xe.fillRect(-e.w-.93,-e.d-.93,2*e.w+1.86,2*e.d+1.86),Xe.restore();n(2.51,[[614,748],[586,778],[539,811],[475,858],[419,901],[344,973],[291,992]],.81),Dd=Xe.getImageData(0,0,$e,$e).data,yn=Ce($e),yn.fillStyle="white",yn.fillRect(0,0,$e,$e),yn.translate($e/2,$e/2),yn.scale($e/lr,$e/lr);for(let e of ki){yn.save(),yn.translate(e.x,e.z),yn.rotate(Math.atan2(e.s,e.c)),yn.fillStyle="#160b0626";for(let i=0;i<1.6;i+=.23)yn.fillRect(-e.w-i,-e.d-i,(e.w+i)*2,(e.d+i)*2);yn.restore()}}function al(n,t){return Dd[4*(Math.floor((n/lr+.5)*$e)+$e*Math.floor((t/lr+.5)*$e))]}function cu(n,t,e,i=.8){let r=yn.createRadialGradient(n,t,0,n,t,e);r.addColorStop(0,"rgba(24,16,6,"+i+")"),r.addColorStop(1,"#3b2b1300"),yn.fillStyle=r,yn.fillRect(n-e,t-e,e*2,e*2)}function Nd(){let n=new en(lr,lr,464,464);n.rotateX(-Math.PI/2);let t=n.attributes.position;for(let s=0;s<t.count;s++){let o=t.getX(s),a=t.getZ(s);t.setY(s,Yn(o,a))}n.computeVertexNormals();let e=we(Xe.canvas),i=we(yn.canvas),r=new He({map:e});r.onBeforeCompile=s=>{Object.assign(s.uniforms,{ao:{value:i},lawn:{value:Ee.leafy_grass},rough:{value:Ee.brown_mud_leaves_01},trail:{value:Ee.grass_path_2},broad:{value:Ee.aerial_grass_rock}}),s.vertexShader=`varying float high;
`+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
high=position.y;`),s.fragmentShader=`varying float high; uniform sampler2D ao,lawn,rough,trail,broad;
`+s.fragmentShader.replace("#include <map_fragment>",`
  vec2 p=(vMapUv-.5)*720.;
  vec3 mixmap=texture2D(broad,p*.0102).rgb;
  vec3 base=texture2D(lawn,p*.288).rgb;
  vec3 grain=texture2D(lawn,p*.089).rgb;
  vec3 earth=texture2D(trail,p*.267).rgb;
  float shadow=texture2D(ao,vMapUv).g;
  float noise=clamp(.24*grain.g+.33*base.g+.17*earth.r+.26*mixmap.g,0.,.6);
  float road=texture2D(map,vMapUv+(grain.rg-.17)*.003).r;
  float shore=1.-smoothstep(1.4,2.4,high+noise*.55);
  vec3 grass=mix(vec3(.055,.155,.026),vec3(.278,.303,.066),smoothstep(.11,.33,mixmap.r*.68+grain.r*.32));
  grass*=clamp(.23+noise*1.73+base.g*2.14+grain.g*.46,.26,1.64);
  vec3 path=earth*vec3(1.47,1.36,1.19)+.05;
  vec3 finalColor=mix(grass,path,smoothstep(.03,.81,road*1.26+noise*.69-.115));
  finalColor=mix(finalColor,texture2D(rough,p*.19).rgb*vec3(.87,1.08,.67),max(shore,1.-smoothstep(.1,.43,shadow)));
  diffuseColor.rgb*=finalColor*(.36+.64*shadow);`)},ol=new re(n,r),ol.name="\xDAdol\xED S\xE1zavy \xB7 \u010C\xDAZK DMR 5G",ol.receiveShadow=!0,nn.add(ol)}function Fd(n){let t=new de,e=[],i=[],r=[];for(let c=0;c<Fn.length;c++){let h=Fn[Math.min(c+1,Fn.length-1)].clone().sub(Fn[Math.max(c-1,0)]).normalize();for(let d of[-1,1]){let f=Fn[c];e.push(f.x-h.z*23*d,-f.z-h.x*23*d,0),r.push((d+1)/2,c/5)}let u=c*2;c&&i.push(u-2,u-1,u,u,u-1,u+1)}t.setIndex(i),t.setAttribute("position",new $t(e,3)),t.setAttribute("uv",new $t(r,2)),t.computeVertexNormals();let s=256,o=new Uint8Array(s*s*4),a=new Float32Array(s*s);for(let c=0;c<48;c++){let h=Math.round(ot(-23,23)),u=Math.round(ot(-44,44)),d=ot(0,6);for(let f=0;f<s*s;f++)a[f]+=Math.sin((h*(f%s)+u*Math.floor(f/s))*6.283185/s+d)*2.7}for(let c=0;c<s*s;c++)o.set([128+a[c]-a[(c+1)%(s*s)],128+a[c]-a[(c+s)%(s*s)],251,255],c*4);let l=new to(o,s,s);l.wrapS=l.wrapT=Ar,l.magFilter=Nn,l.minFilter=Di,l.generateMipmaps=!0,l.needsUpdate=!0,jn=new sl(t,{textureWidth:768,textureHeight:512,waterNormals:l,distortionScale:2.4,waterColor:2506283,sunDirection:n.position.clone().normalize(),sunColor:16770748,fog:!0}),jn.material.uniforms.size.value=12,jn.material.fragmentShader=jn.material.fragmentShader.replace("vec3( 0.1 )","vec3( 0.006 )").replace("diffuseLight * 0.3","diffuseLight * 0.044").replace("float rf0 = 0.3","float rf0 = 0.39"),jn.name="S\xE1zava",jn.rotation.x=-Math.PI/2,jn.position.y=Ps,jn.receiveShadow=!0,nn.add(jn)}var kr=[-1,1],Vi=15722969,yo=10180916,zr=3749421;function Ov(n,t,e,i,r,s=.19){for(let o=-t/2;o<=t/2;o+=s)n.box(o,e+r/2,i,.012,r,.012,zr);for(let o=0;o<r;o+=s)n.box(0,e+o,i,t,.012,.012,zr)}function Bv(){let n=fo(1183,827,-33,23,12),t=new Le("Volejbal",1183,827,-33,n.h);t.deck(0,.13,0,23,12),t.box(0,-.21,0,23,.68,12,9674411,"gravel");for(let i of kr)t.box(9*i,.14,0,.065,.016,9,Vi),t.box(0,.14,i*4.5,18,.016,.06,Vi),t.rod([0,.06,5.25*i],[0,2.88,5.25*i],.058,Vi),t.block(0,5.25*i,.15,.15);t.box(0,2.46,0,.036,.088,10.5,Vi);for(let i=-5.15;i<5.2;i+=.12)t.box(0,1.98,i,.009,.95,.009,zr);for(let i=1.5;i<2.45;i+=.12)t.box(0,i,0,.009,.009,10.48,zr);t.finish();let e=fo(1076,752,-34,6.6,6.42);t=new Le("Stoln\xED tenis",1076,752,-34,e.h),t.deck(0,.14,0,6.6,6.42),t.box(0,-.1,0,6.6,.48,6.42,13290699,"stone");for(let i of kr){t.block(1.6*i,0,1.52,2.73),t.box(1.6*i,.9,0,1.52,.11,2.73,12960429),t.box(1.6*i,1.04,0,1.52,.16,.03,5527380);for(let r of kr)t.box(1.6*i,.48,.92*r,1,.75,.22,7960689)}t.finish();for(let i of kr){let r=1394-128*i,s=1099-198*i;t=new Le("Fotbalov\xE1 branka",r,s,-33);for(let o of kr)t.rod([o*3,-.24,0],[o*3,2.36,0],.06,Vi),t.rod([o*3,2.36,0],[o*3,0,-1.23*i],.035,Vi),t.block(o*3,0,.1,.1);t.rod([-3,2.36,0],[3,2.36,0],.065,Vi),Ov(t,6,0,-1.2*i,2.32),t.finish()}}function kv(){let n=new Le("Vysok\xE9 lanov\xE9 centrum",856,618,-34);for(let t=0;t<6;t++){let e=t*Math.PI/3,i=5.1*Math.cos(e),r=7.1*Math.sin(e),s=e+Math.PI/3,o=5.1*Math.cos(s),a=7.1*Math.sin(s);n.rod([i,-.74,r],[i,10.1,r],.2,yo),n.block(i,r,.5,.5);for(let l of[4.1,8.1]){n.rod([i,l-.16,r],[i,l,r],1,5650218),n.rod([i,l+1.81,r],[o,l+1.81,a],.022,zr),n.rod([i,l,r],[o,l,a],.027,zr);for(let c=.18;c<.86;c+=.105){let h=i+(o-i)*c,u=r+(a-r)*c;n.rod([h,l,u],[h,l+1.81,u],.015,zr),t%2?n.box(h,l,u,.33,.13,.86,11828296,"paint",0,-Math.atan2(a-r,o-i)):n.rod([h,l-.1,u],[h,l+.01,u],.235,yo)}}}n.box(0,5,0,2.75,11,.48,11570002),n.block(0,0,2.75,.48);for(let t=0;t<116;t++)n.rock(ot(-1.22,1.22),ot(.32,10.3),.26,.105,.087,.09,[14052663,5395544,10040093,7962432][t%4]);n.finish(),n=new Le("Alt\xE1n",845,519);for(let t=0;t<8;t++){let e=t*Math.PI/4,i=3.12*Math.cos(e),r=3.12*Math.sin(e),s=e+Math.PI/4,o=3.12*Math.cos(s),a=3.12*Math.sin(s);n.rod([i,-.44,r],[i,2.7,r],.115,yo),n.block(i,r,.24,.24),n.tri([i,2.7,r],[0,4.26,0],[o,2.7,a],11231558,"tiles"),n.rod([i,2.7,r],[o,2.7,a],.096,yo),t!==1&&t!==5&&n.rod([i,.88,r],[o,.88,a],.066,yo)}n.finish()}function hu(n,t){let e=new Le("Ohni\u0161t\u011B",n,t);for(let i=0;i<16;i++){let r=Math.PI*i/8;if(e.rock(1.02*Math.sin(r),.11,1.02*Math.cos(r),.25,ot(.14,.28),.24,9012606),i%3===0){e.box(3*Math.sin(r),.41,3*Math.cos(r),2.18,.16,.4,10840383,"paint",0,r);for(let s of kr)e.rod([3*Math.sin(r)+s*.63*Math.cos(r),-.2,3*Math.cos(r)-s*.63*Math.sin(r)],[3*Math.sin(r)+s*.63*Math.cos(r),.41,3*Math.cos(r)-s*.63*Math.sin(r)],.14,6832420)}}e.rod([0,-.12,0],[0,.1,0],.95,3879980),e.finish()}function Od(){Bv(),kv(),hu(923,804),hu(1890,1207),hu(619,1145);let n=new Le("H\u0159i\u0161t\u011B u lesa",370,204,26);n.box(0,-.15,0,25,.66,13,16767892,"gravel");for(let t of kr){n.box(t*12.47,.21,0,.16,.25,13,Vi),n.box(0,.21,t*6.44,25,.25,.16,Vi);for(let e=0;e<4;e++)n.box(0,.35+e*.36,-9-e*.86,23,.29,.88,11843768)}n.finish(),n=new Le("Rozcestn\xEDk",682,979,-127),n.rod([0,-.3,0],[0,3.8,0],.12,9922626);for(let[t,e]of["S\xE1zava  \u2192","\u2190  Sruby C","Sruby A  \u2192","\u2190  J\xEDdelna"].entries()){let i=t%2?-.4:.4,r=3.45-t*.364;n.box(i,r,.147,1.54,.32,.08,6832679),n.sign(e,i,r,.192,1.48,.295),n.sign(e.replace("\u2192","\u21E6").replace("\u2190","\u2192").replace("\u21E6","\u2190"),i,r,.102,1.48,.295,Math.PI)}n.finish(),n=new Le("Kameny a r\xE1kos\xED",846,1030,0,0);for(let t=0;t<1600;t++){let e=ot(-108,213),i=ot(-200,19),r=En(e,i)-qn(e,i);if(Math.abs(r)>2.7)continue;let s=Yn(e,i),o=ot(.12,.58);n.rock(e,s,i,o,o*.75,o*.77,8551786);for(let a=0;a<14;a++){let l=e+ot(-.68,.68),c=i+ot(-.58,.58);n.tri([l-.05,s-.13,c],[l+.05,s-.12,c+.045],[l+ot(-.38,.38),s+ot(.43,1.54),c+.12],a%2?8619063:10394695)}}n.finish()}function Bd(n){let t=Ce(512),e=Math.PI;t.translate(256,502),t.scale(.65,.86),t.translate(-256,-502);function i(s,o,a,l,c){let h=s+Math.sin(a)*l,u=o-Math.cos(a)*l;if(t.strokeStyle=n?"#524933":"#66523b",t.lineWidth=.85+c*c*.46,t.beginPath(),t.moveTo(s,o),t.lineTo(h,u),t.stroke(),c>0){for(let d of[-1,0,1])i(h,u,a+d*ot(.31,.98)+ot(-.26,.26),l*ot(.54,.81),c-1);if(c>1)return}for(let d=0;d<13;d++){let f=ot(),g=s+(h-s)*f+ot(-22,22),x=o+(u-o)*f+ot(-19,19),p=n?ot(4,13):ot(2.6,7.8),m=te(ot(36,80)-x*.051+c*2,15,79);t.fillStyle="hsl("+ot(54,n?94:83)+" 25% "+m+"%)",t.beginPath(),t.ellipse(g,x,p,n?1.95:p*ot(.42,.89),a+ot(-2.34,-.81),0,e*2),t.fill()}}for(let s=-2;s<=2;s++)i(255,501,s*.48,ot(98,135),5);let r=we(t.canvas);return r.wrapS=r.wrapT=ri,r}function kd(n,t){let e=Ce(512,768);e.fillStyle="#50402b",e.fillRect(252,132,11,636);for(let r=0;r<69;r++){let s=r/69,o=626-s*477,a=(r%2?1:-1)*ot(.18,.93),l=n?(1-s)*.87+.19:Math.sin(s*3.1)*.52+.45;e.save(),e.translate(256+a*l*125,o),e.rotate(a*(n?1.75:1.09)),e.drawImage(t.image,-123*l,-172*l,246*l,177*l),e.restore()}let i=we(e.canvas);return i.wrapS=i.wrapT=ri,i}var Mo=[];function zv(n,t){let e=n===1,i=new Le("Strom",846,1030,0,0),r=[],s=[],o=[],a=[],l=[];function c(f,g,x,p,m,y){let _=x.clone().normalize().multiplyScalar(p*.5),M=g.clone().normalize().multiplyScalar(m),P=r.length/3;for(let[A,T]of[[-1,0],[1,0],[1,1],[-1,1]]){let I=f.clone().addScaledVector(_,A).addScaledVector(M,T),D=y*(.66+.39*T);r.push(...I.toArray()),s.push((A+1)/2,T),o.push(D,D,D);let v=new Ot(I.x,e?3:2+(I.y-7)*.4,I.z).normalize();a.push(...v.toArray())}l.push(P,P+1,P+2,P,P+2,P+3)}if(t)for(let f=0;f<3;f++){let g=Math.PI*f/3;c(new Ot(0,-.55,0),new Ot(0,1,0),new Ot(Math.cos(g),0,Math.sin(g)),e?7.4:10.8,12.3,1)}else{i.rod([0,-.6,0],[.11,9.96,.14],e?.216:.288,n===2?16379605:9529162,"timber",.18);let f=e?63:36;for(let g=0;g<f;g++){let x=g/f,p=g*2.39+ot(-.29,.29),m=Math.sin(p),y=Math.cos(p),_=e?1.95+x*8.46:4.15+6*x,M=e?(.42+2.52*(1-x))*ot(.81,1.08):(.92+2.83*Math.sin(x*2.96+.48))*ot(.68,1.08),P=new Ot(.08,_-(e?.06:2.33),.09),A=new Ot(m*M,_,y*M);(e?g%3===0:g%2===0)&&i.rod(P.toArray(),A.toArray(),e?.054:.117,n===2?13943972:5521710,"paint",.22);let T=new Ot(y,0,-m);if(e){let I=M*1.35+.32;c(P,new Ot(m,ot(-.58,.22),y),T,I*.94,I,.52+x*.42),c(P,new Ot(m,.09,y),new Ot(y,.72,-m),I*.81,I,.62+x*.37)}else for(let I=0;I<3;I++){let D=new Ot(m*ot(.21,.85),ot(.28,1.4),y*ot(.21,.85));c(A.clone().lerp(P,.37),D,new Ot(Math.cos(p+I*1.13),ot(-.67,.67),-Math.sin(p+I*1.13)),ot(3.12,4.52),ot(2.17,3.83),.56+x*.61)}}}let h=new de;h.setIndex(l);for(let[f,g,x]of[["position",r,3],["normal",a,3],["color",o,3],["uv",s,2]])h.setAttribute(f,new $t(g,x));let u=new He({name:"Listov\xED",vertexColors:!0,side:Te,map:Mo[(e?1:0)+(t?2:0)],alphaTest:.34});u.onBeforeCompile=f=>{f.fragmentShader=f.fragmentShader.replace("#include <normal_fragment_begin>",`#include <normal_fragment_begin>
normal *= faceDirection;`)};let d=i.finish(new Je);return d.add(new re(h,u)),d.children}function Vv(n,t){return n<840+Math.min(0,(t-1650)*.32)+Math.sin(t*.016)*38&&t>Math.min(1030+Math.sin(n*.016)*10,1035+(n-493)*.33)||n<-12||t<110&&n>475||t<42||t>2170||n<273&&t<342||n>462&&n<725&&t<364||n>1100&&t>1510+Math.sin(n*.005)*140||n>2080&&t>950}var Hv=[[18,706,67],[120,573,72],[302,496,55],[415,464,67],[482,532,83],[471,668,94],[595,602,48],[736,706,44],[830,753,72],[717,844,77],[835,960,79],[880,1001,72],[901,1357,48],[1174,1377,66],[1093,1501,44],[1003,1568,44],[863,395,76],[946,352,60],[703,320,58],[992,213,50],[1640,1051,42],[1654,1167,55],[1844,1103,45],[1998,1354,68],[1126,1858,83],[825,1886,52],[705,1546,108],[848,250,59],[404,326,71]];function zd(){Mo=[Bd(!1),Bd(!0)],Mo.push(kd(!1,Mo[0]),kd(!0,Mo[1]));let n=Array.from({length:5},()=>[]),t=new Set,e=Re.slice(),i=new Fe,r=[[639,721,43,15.9,5.95],[222,978,12,11.15,4.925]].map(([o,a,l,c,h])=>({x:Ge(o),z:We(a),c:Math.cos(l*Math.PI/180),s:Math.sin(l*Math.PI/180),w:c,d:h}));function s(o,a,l,c,h=!1){let u=Ge(o),d=We(a),f=Math.round(u/4)+","+Math.round(d/4);if(t.has(f)||al(u,d)>13||Math.abs(En(u,d))<qn(u,d)+1.4||e.some(y=>bi(y,u,d)<2.62))return;let g=Yn(u,d);t.add(f),i.position.set(u,g-.05,d),i.rotation.y=ot(0,6.28);for(let y of r)c=Math.min(c,Math.max(1,bi(y,u,d)*1.41));let x=c/12,p=x*ot(.79,1.29);i.scale.set(p,x,p),i.updateMatrix();let m=new Rt().setHSL(l===1?ot(.225,.32):ot(.177,.272),l===1?.26:ot(.33,.51),l===1?ot(.41,.6):ot(.48,.69));n[h?3+l%2:l].push([i.matrix.clone(),m]),cu(u,d,c*.476,h?.66:.84),h||Re.push({x:u,z:d,w:.235*p,d:.235*p,c:1,s:0,name:"Kmen"})}for(let[o,a,l]of Hv){s(o,a,ot()<.37?1:0,ot(12,21));for(let c=0;c<l*l/460;c++)s(o+ot(-l*.69,l*.69),a+ot(-l*.63,l*.63),ot()<.21?1:ot()<.7?0:2,ot(7,17))}for(let o=0;o<19500;o++){let a=ot(-325,331),l=ot(-341,336),c=Qa(a),h=pd(l),u=En(a,l),d=Math.abs(u)-qn(a,l),f=d<ot(8,29)&&d>1.3,g=c<-95||h<-128||c>2140||h>2185||u<-42||a<-54&&l>37||l>119&&Math.abs(a)>39;if(!f&&!Vv(c,h)&&!(u<0&&ot()<.4)||f&&c>1196&&c<1345&&u>0||h>80&&h<292&&c>264&&c<477)continue;let x=f?.055:c<827&&h>1010?.83:.44,p=ot()<x?1:ot()<.11?2:0;s(c,h,p,ot(9,19)*(p===1?1.25:1),g)}for(let o=0;o<3700;o++){let a=ot(-139,204),l=ot(-187,15),c=Math.abs(En(a,l))-qn(a,l);if(c<.4||c>12||al(a,l)>25||Qa(a)>1195&&Qa(a)<1390&&En(a,l)>0)continue;let h=ot(.13,.41);i.position.set(a,Yn(a,l)-h*3,l),i.scale.set(h*1.38,h,h*1.38),i.rotation.y=ot(0,6.28),i.updateMatrix(),n[0].push([i.matrix.clone(),new Rt().setHSL(ot(.18,.28),.49,ot(.39,.68))]),cu(a,l,h*7,.67)}n.forEach((o,a)=>{for(let l of zv(a%3,a>=3)){let c=new Cr(l.geometry,l.material,o.length);c.name=a===1||a===4?"Smrky":"Listn\xE1\u010De",o.forEach(([h,u],d)=>{c.setMatrixAt(d,h),l.material.alphaTest&&c.setColorAt(d,u)}),c.receiveShadow=!0,c.castShadow=a<3,nn.add(c)}})}function Vd(){let n=Ce(256);for(let l=0;l<94;l++){let c=ot(30,226),h=c+ot(-38,38),u=ot(35,226);n.beginPath(),n.moveTo(c,256),n.quadraticCurveTo(c,u+21,h,u),n.quadraticCurveTo(c+7,u+20,c+ot(3,8),256);let d=n.createLinearGradient(0,u,0,256);d.addColorStop(0,"hsl("+ot(52,85)+" 46% "+ot(44,68)+"%)"),d.addColorStop(.82,"#757e32"),d.addColorStop(1,"#69703800"),n.fillStyle=d,n.fill()}let t=we(n.canvas);t.wrapS=t.wrapT=ri;let e=new He({map:t,alphaTest:.33,side:Te,name:"Tr\xE1va"});e.onBeforeCompile=l=>{l.fragmentShader=l.fragmentShader.replace("#include <normal_fragment_begin>",`#include <normal_fragment_begin>
normal *= faceDirection;`)};let i=new en(1,1);i.translate(0,.5,0);for(let l=0;l<4;l++)i.attributes.normal.setXYZ(l,0,1,0);let r=new Cr(i,e,31e4),s=0,o=new Fe,a=new Le("Kopretiny",846,1030,0,0);for(let l=0;l<136e3;l++){let c=ot(-134,187),h=ot(-113,161),u=En(c,h)-qn(c,h);if(u<.1||al(c,h)>15)continue;let d=Yn(c,h),f=u<7||c>110||h>92,g=ot(.113,f?.42:.243);for(let x=0;x<2;x++)o.position.set(c,d-.071,h),o.rotation.y=ot(0,6.28),o.scale.set(g*ot(1.38,2.27),g,1),o.updateMatrix(),r.setMatrixAt(s++,o.matrix);if(ot()<.033)for(let x=0;x<4;x++){let p=c+ot(-.27,.27),m=h+ot(-.27,.27),y=d+ot(.12,.28),_=ot(.013,.034);a.tri([p-.005,d,m],[p+.006,d,m],[p,y,m+.01],7770934),a.tri([p-_,y,m-_],[p+_,y+.012,m-_],[p,y+.023,m+_],x===0?16760356:16775910)}}r.count=s,r.name="Louka",r.receiveShadow=!0,nn.add(r),a.finish()}var Vr=document.getElementById("view"),Mn=new Ze(71,1,.05,1100),Tt=Mn.position,cr,Kn,uu,cl=!1,dn=0,hl=(n,t)=>Si(n,t,dn),Gd=n=>n.level==null||n.level===dn;function Gv(n,t){let e=kn[0].group;return new Ot(n,0,t).sub(e.position).applyAxisAngle(new Ot(0,1,0),-e.rotation.y)}function Wv(n,t){return n>Ge(-70)&&n<Ge(2080)&&t>We(-70)&&t<We(2160)&&En(n,t)>qn(n,t)+.72}function fu(n,t){return Wv(n,t)&&!Re.some(e=>Gd(e)&&bi(e,n,t)<.237)}function Wd(n,t){let e=Tt.x+n,i=Tt.z+t;for(let r=0;r<3;r++){let s=Re.find(d=>Gd(d)&&bi(d,e,i)<.237);if(!s)break;let o=(e-s.x)*s.c+(i-s.z)*s.s,a=(i-s.z)*s.c-(e-s.x)*s.s,l=s.w+.2371-Math.abs(o),c=s.d+.2371-Math.abs(a),h=l<c?Math.sign(o)*l:0,u=l<c?0:Math.sign(a)*c;e+=h*s.c-u*s.s,i+=h*s.s+u*s.c}if(fu(e,i)){Tt.x=e,Tt.z=i;let r=Gv(e,i);Math.abs(r.x)<1.9&&Math.abs(r.z+3.43)<.99&&(dn=+(r.x>0))}}function Xv(){if(!fu(Tt.x,Tt.z)){for(let n=.65;n<74;n+=.62)for(let t=0;t<6.28;t+=.61/n){let e=Tt.x+Math.cos(t)*n,i=Tt.z+Math.sin(t)*n;if(fu(e,i)){Tt.x=e,Tt.z=i;return}}Tt.set(Ge(1184),0,We(1201))}}var ll=[new co(16768942,0,8,1.6),new co(16773326,0,8,1.6)];function qv(){let n=new Ot(0,1,0);for(let t of[kn[dn],kn[2]]){let e=t.group,i=Tt.clone().sub(e.position).applyAxisAngle(n,-e.rotation.y);if(t.hall?Math.abs(i.x)>11.56||Math.abs(i.z)>4.95||i.y>6.8:Math.abs(i.x)>15.92||Math.abs(i.z)>5.92||i.y>3.74)continue;let r;if(t.hall)r=[[-5,4.52,0,29],[5,4.52,0,29]];else if(Math.abs(i.x)<3.3||Math.abs(i.z)<1.08)r=[[te(i.x-2.8,-14,12),2.05,0,2.1],[te(i.x+2.8,-12,14),2.05,te(i.z*1.14,-3.51,4.8),2.3]],i.z<-1.05&&(r=[[1.49,4.987-dn*fn,-3.43,2.1],[-2.63,2.23-dn*fn,-3.43,1.29]]);else{let s=su.find(l=>l.level===dn&&l.s*i.z>0&&Math.abs(l.x-i.x)<3.13);if(!s)continue;let{x:o,s:a}=s;r=[[o-a*.42,2.252,3.102*a,3.2],[o+1.93*a,2.24,2.15*a,1.8]]}return r.forEach(([s,o,a,l],c)=>{let h=ll[c];h.position.set(s,o,a).applyQuaternion(e.quaternion).add(e.position),h.intensity=l}),!0}return!1}function Yv(){if(qv())return!0;let n=!1;for(let t of un){let e=Tt.clone().sub(t.group.position);if(Math.hypot(e.x,e.z)>18||e.y>7||e.y<0)continue;let r=e.applyAxisAngle(new Ot(0,1,0),-t.group.rotation.y),s=Math.sign(r.x),o=Math.abs(r.x)>3.28;if(t.dining?Math.abs(r.x)>8.1||r.z<-1.6||r.z>10.9:Math.abs(r.x)>8.25||Math.abs(r.z)>3.08)continue;(t.dining?[[3,3,3.75,13],[-4.3,3.2,3.35,13]]:o?[[s*5.7,2.82,-.26,4.5],[s*5.76,1.97,2.51,2.4]]:[[0,2.57,-1.42,3.85],[s*5.76,2.89,0,5]]).forEach(([l,c,h,u],d)=>{let f=ll[d];f.position.set(l,c,h).applyQuaternion(t.group.quaternion).add(t.group.position),f.intensity=u}),n=!0;break}if(!n)for(let t of ll)t.intensity=0;return n}function Xd(n,t=0){dn=t,Tt.copy(n),Xv(),Tt.y=hl(Tt.x,Tt.z)+1.62}function Hd(){Mn.aspect=innerWidth/innerHeight,Mn.updateProjectionMatrix(),cr.setPixelRatio(Math.min(1.6,devicePixelRatio,Math.sqrt(176e4/(innerWidth*innerHeight)))),cr.setSize(innerWidth,innerHeight)}async function qd(){cr=new Ca({canvas:Vr,antialias:!0,powerPreference:"high-performance",preserveDrawingBuffer:!0}),cr.shadowMap.enabled=!0,cr.shadowMap.type=Uh,cr.shadowMap.autoUpdate=!1,cr.shadowMap.needsUpdate=!0,Hd(),await md(),xd(),yd(),ye.add(...ll),ye.fog=new Ra(12834783,.00284),Kn=new Es(16773335,2.86),Kn.position.set(103,173,167),Kn.castShadow=!0,Kn.shadow.mapSize.set(4096,4096),Object.assign(Kn.shadow.camera,{left:-196,right:196,bottom:-199,top:199,near:1,far:545}),Kn.shadow.camera.updateProjectionMatrix(),Kn.shadow.normalBias=.048,Kn.shadow.bias=-77e-6,ye.add(Kn,uu=new Ga(13886719,14337710,1.45)),Ld(),Od(),Ud(),zd(),Nd(),Vd(),Fd(Kn);let n=new en(2900,2900,290,290);n.rotateX(-Math.PI/2);let t=n.attributes.position;for(let r=0;r<t.count;r++){let s=t.getX(r),o=t.getZ(r),a=Math.max(Math.abs(s),Math.abs(o)),l=Math.min(1,357/Math.max(1,a)),c=te((a-358)/207,0,1);t.setY(r,a<348?-30:(1-c)*(Yn(s*l,o*l)-3)+c*(95+31*Math.cos(.008*s-.013*o)+17*Math.sin(o*.023+s*.02)+6*Math.cos(s*.113-o*.137)))}n.computeVertexNormals();let e=Ee.brown_mud_leaves_01.clone();e.repeat.set(28,28);let i=new re(n,new He({map:e,color:7508851}));ye.add(i),ye.fog.density=.0043,onresize=Hd,Zv()}function Zv(){let n=new ne,t=new Rt;for(let e of[...nn.children]){if(!e.isInstancedMesh||e.count>4800&&e.name!=="Louka")continue;let i=new Map,r=e.name==="Louka"?34:72;for(let s=0;s<e.count;s++){e.getMatrixAt(s,n);let o=Math.floor(n.elements[12]/r)*100+Math.floor(n.elements[14]/r);i.has(o)||i.set(o,[]),i.get(o).push(s)}for(let s of i.values()){let o=new Cr(e.geometry,e.material,s.length);o.name=e.name,o.castShadow=e.castShadow,o.receiveShadow=e.receiveShadow,s.forEach((a,l)=>{e.getMatrixAt(a,n),o.setMatrixAt(l,n),e.instanceColor&&(e.getColorAt(a,t),o.setColorAt(l,t))}),o.computeBoundingSphere(),nn.add(o)}nn.remove(e)}}function du(n,t,e,i=!1){cl=Yv(),uu.intensity=1.6-.81*t,uu.color.set(13886719).lerp(new Rt(7838207),t),Kn.intensity=2.86-2.44*t,Kn.color.set(16773079).lerp(new Rt(16756076),Math.sin(t*3)).lerp(new Rt(11393023),t**3),ye.backgroundIntensity=1.33-1.25*t,ye.fog.color.set(15003874).lerp(new Rt(1518418),t),ye.fog.density=.0038+t*.004,jn.material.uniforms.time.value=n,jn.visible=En(Tt.x,Tt.z)<115||i;for(let r of nn.children)r.name==="Louka"&&(r.visible=r.boundingSphere.center.distanceToSquared(Tt)<4700);cr.render(ye,Mn)}var oe=(n,t)=>Math.hypot(n.x-t.x,n.z-t.z);function pu(n){let t=n?.65:.27,e=Math.ceil(366/t),i=e*e,r=new Uint8Array(i),s=new Float32Array(i),o=new Int32Array(i),a=new Int32Array(i),l=y=>y*t-167,c=y=>new Ot(l(y%e),0,l(y/e|0)),h=y=>te(Math.round((y+167)/t),1,e-2),u=y=>h(y.x)+h(y.z)*e,d=0;for(let y=0;y<e;y++){let _=l(y),M=-167,P=0;for(let A=0;A<12;A++){let T=(M+P)/2;En(_,T)<qn(_,T)+1.62?M=T:P=T}for(let A=0;A<e;A++)(_<-145||_>192||l(A)>176||l(A)<P||l(A)<-161)&&(r[A*e+y]=1)}let f=n?[...ki.filter(y=>y.w!==11.5&&y.w!==3.3),...Re.filter(y=>y.level==null)]:Re.filter(y=>!y.level);for(let y of f){let _=y.w+y.d+2,M=n?.78:.237,P=h(y.x-_),A=h(y.x+_);for(let T=h(y.z-_);T<=h(y.z+_);T++)for(let I=P;I<=A;I++)bi(y,l(I),l(T))<M&&(r[T*e+I]=1)}function g(y){return!r[u(y)]}function x(y){let _=u(y);if(!r[_])return _;for(let M=1;M<75;M++)for(let P=-M;P<=M;P++)for(let A of[_-M*e+P,_+M*e+P,_+P*e+M,_+P*e-M])if(r[A]===0)return A;return _}function p(y,_){let M=Math.ceil(oe(y,_)*2.25/t);for(let P=0;P<=M;P++)if(r[h(y.x+(_.x-y.x)*P/M)+h(y.z+(_.z-y.z)*P/M)*e])return!1;return!0}function m(y,_){if(p(y,_))return[_.clone()];let M=x(y),P=x(_),A=P%e,T=P/e|0,I=[],D=[];d+=2;function v(F,z,V){let H=I.length,U=Math.abs(F%e-A),Q=Math.abs((F/e|0)-T),G=z+1.12*(Math.max(U,Q)+.414*Math.min(U,Q));for(a[F]=d,s[F]=z,o[F]=V;H>0;){let it=H-1>>1;if(D[it]<=G)break;I[H]=I[it],D[H]=D[it],H=it}I[H]=F,D[H]=G}v(M,0,-1);let S=n?11e3:26e4;for(;I.length&&S--;){let F=I[0],z=I.pop(),V=D.pop();if(I.length){let H=0;for(;2*H+1<I.length;){let U=2*H+1;if(U+1<I.length&&D[U+1]<D[U]&&U++,D[U]>=V)break;I[H]=I[U],D[H]=D[U],H=U}I[H]=z,D[H]=V}if(F===P){let H=[];for(;F!==M;)H.push(c(F)),F=o[F];H.reverse(),g(_)&&H.push(_.clone());let U=[],Q=c(M);g(y)||U.push(Q);for(let G=0;G<H.length;){let it=G;for(;it+1<H.length&&it-G<56&&p(Q,H[it+1]);)it++;U.push(Q=H[it]),G=it+1}return U}if(a[F]!==d+1){a[F]=d+1;for(let H=-1;H<=1;H++)for(let U=-1;U<=1;U++){let Q=F+H*e+U;if(r[Q]||a[Q]===d+1||U*H&&(r[F+U]||r[F+H*e]))continue;let G=s[F]+(U*H?1.414:1);(a[Q]!==d||G<s[Q]-.001)&&v(Q,G,F)}}}return[]}return{open:g,free:y=>g(y)?y.clone():c(x(y)),route:m,straight:p}}function Zd(n,t=!1){let e=n[0].index!==null,i=new Set(Object.keys(n[0].attributes)),r=new Set(Object.keys(n[0].morphAttributes)),s={},o={},a=n[0].morphTargetsRelative,l=new de,c=0;for(let h=0;h<n.length;++h){let u=n[h],d=0;if(e!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let f in u.attributes){if(!i.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+f+'" attribute exists among all geometries, or in none of them.'),null;s[f]===void 0&&(s[f]=[]),s[f].push(u.attributes[f]),d++}if(d!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let f in u.morphAttributes){if(!r.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;o[f]===void 0&&(o[f]=[]),o[f].push(u.morphAttributes[f])}if(t){let f;if(e)f=u.index.count;else if(u.attributes.position!==void 0)f=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,f,h),c+=f}}if(e){let h=0,u=[];for(let d=0;d<n.length;++d){let f=n[d].index;for(let g=0;g<f.count;++g)u.push(f.getX(g)+h);h+=n[d].attributes.position.count}l.setIndex(u)}for(let h in s){let u=Yd(s[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(let h in o){let u=o[h][0].length;if(u===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let d=0;d<u;++d){let f=[];for(let x=0;x<o[h].length;++x)f.push(o[h][x][d]);let g=Yd(f);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(g)}}return l}function Yd(n){let t,e,i,r=-1,s=0;for(let c=0;c<n.length;++c){let h=n[c];if(t===void 0&&(t=h.array.constructor),t!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=h.itemSize),e!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=h.normalized),i!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(r===-1&&(r=h.gpuType),r!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;s+=h.count*e}let o=new t(s),a=new an(o,e,i),l=0;for(let c=0;c<n.length;++c){let h=n[c];if(h.isInterleavedBufferAttribute){let u=l/e;for(let d=0,f=h.count;d<f;d++)for(let g=0;g<e;g++){let x=h.getComponent(d,g);a.setComponent(d+u,g,x)}}else o.set(h.array,l);l+=h.count*e}return r!==void 0&&(a.gpuType=r),a}var{sin:$n,cos:ul,PI:Jd}=Math,gu=[-1,1],jd=new Xn({vertexColors:!0,shininess:16,specular:2238506,side:Te});function Be(n,t=0,e=0,i=0){let r=new Je;return r.position.set(t,e,i),n.add(r),r}function Kd(n,t){let e=n.attributes.position,i=[];for(let r=0;r<e.count;r++){let s=new Rt(typeof t=="function"?t(e.getX(r),e.getY(r),e.getZ(r)):t);i.push(s.r,s.g,s.b)}return n.setAttribute("color",new $t(i,3)),n.deleteAttribute("uv"),n}var $d=jd.clone();$d.onBeforeCompile=n=>{n.vertexShader=`varying vec3 localPos;
`+n.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
localPos=position;`),n.fragmentShader=`varying vec3 localPos;
`+n.fragmentShader.replace("#include <color_fragment>",`
 #include <color_fragment>
 vec3 uvw=localPos*132.;
 float pattern=cos(uvw.x+sin(uvw.y*.7))*cos(uvw.y+sin(uvw.z))*.5+cos(uvw.z)*.5;
 float scales=smoothstep(.45,.87,pattern);
 float mask=smoothstep(.08,.31,diffuseColor.g+diffuseColor.b)*(1.-smoothstep(.23,.74,diffuseColor.r));
 diffuseColor.rgb*=1.+mask*(.084*scales-.024*pattern-.045);
 `)};var Jv=new vn(1,24,16),jv=new vn(1,12,9);function be(n,t,e,i,r,s,o,a,l=0,c=0,h=0){let u=(Math.max(r,s,o)>.125?Jv:jv).clone().scale(r,s,o);u.applyMatrix4(new ne().makeRotationFromEuler(new _n(l,c,h))),(n.parts??(n.parts=[])).push(Kd(u,a).translate(t,e,i))}function ge(n,t,e,i,r,s=i){let o=new Ot(...t),a=new Ot(...e),l=a.clone().sub(o),c=o.lerp(a,.5),h=new Bi(s,i,l.length(),12);h.applyQuaternion(new tn().setFromUnitVectors(new Ot(0,1,0),l.normalize())),(n.parts??(n.parts=[])).push(Kd(h,r).translate(c.x,c.y,c.z))}function Hi(n){if(n.parts?.length){let t=new re(Zd(n.parts),jd);n.add(t),delete n.parts}for(let t of n.children)t.isGroup&&Hi(t);return n}function fl(n,t,e,i,r){let s=new de,o=[],a=[],l=[],c=40,h=(t.length-1)*5,u=new ci(t.map(([f,g,x])=>new Ot(f,g,x))),d=new ci(t.map(([f,g,x,p])=>new Ot(f,g,p)));for(let f=0;f<=h;f++){let g=f/h,{x,y:p,z:m}=u.getPoint(g),y=d.getPoint(g).z;for(let _=0;_<c;_++){let M=2*Jd*_/c,P=ul(M),A=m*$n(M),T=p+y*P;o.push(A,T,x);let I=new Rt(e).lerp(new Rt(i),te((-P-.16)*2.65,0,1)),D=.71+.19*$n(x*18+1.6*P)+.064*$n(x*36-P);r&&I.lerp(new Rt(r),te((P-D)*8,0,1)*.86),I.multiplyScalar(.94+.05*$n(91*A)*$n(77*T+x*46)),l.push(I.r,I.g,I.b);let v=f*c+_,S=f*c+(_+1)%c;f&&a.push(v-c,v,S,S,S-c,v-c)}}s.setIndex(a),s.setAttribute("position",new $t(o,3)),s.setAttribute("color",new $t(l,3)),s.computeVertexNormals(),(n.parts??(n.parts=[])).push(s)}var mu;function dl(n,t,e){if(!mu){let r=Ce(128),s=r.createRadialGradient(64,64,0,64,64,64);s.addColorStop(0,"#100d0ae0"),s.addColorStop(.42,"#110e0c83"),s.addColorStop(1,"#0c100400"),r.fillStyle=s,r.fillRect(0,0,128,128),mu=new ai({map:we(r.canvas),transparent:!0,opacity:.8,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2})}let i=new re(new en(t,e),mu);return i.rotation.x=-Jd/2,i.position.y=.045,n.add(i),i}var Kv=16772542,pl=1319474;function $v(n,t,e){let i=Be(n,0,-.116,.061),r=Be(n);{fl(n,[[-.293,.022,.01,.01],[-.172,.028,.203,.21],[.058,.017,.225,.21],[.234,.002,.176,.136],[.499,-.015,.145,.12],[.582,-.016,.005,.006]],t,3757929,1321033),fl(i,[[-.181,.037,.01,.01],[.028,-.013,.177,.105],[.32,-.033,.142,.066],[.492,-.012,.013,.008]],3623785,12048079),be(n,0,-.108,.245,.164,.037,.296,3741228);for(let s of gu){be(r,s*.202,.054,.084,.055,.079,.089,pl),be(r,s*.228,.057,.108,.038,.057,.057,16747021),be(r,s*.257,.054,.117,.012,.044,.016,2297624),be(r,s*.259,.077,.131,.011,.012,.009,16773079),be(n,s*.201,.136,.042,.076,.054,.213,1127514,.34),be(n,s*.195,-.04,-.024,.042,.039,.193,e,-.075),be(n,s*.124,.01,.483,.025,.02,.055,pl,.19,s*-.42);for(let o=0;o<7;o++){let a=.144+o*.054,l=s*(.171-o*.006);ge(n,[l,-.077,a],[l*.97,-.163-o%2*.042,a-.011],.025,Kv,.001)}for(let o=0;o<4;o++)ge(n,[s*.102,.148,-.16+o*.05],[s*.128,.275+o*.022,-.438+o*.067],.066,e,.002)}}return{eyes:r,jaw:i}}function ml(n,t=-1){if(t===-1)return fd(n,dl);let e=Be(n),i=Be(e),r=Be(i,0,1.415,.95),s=[2453200,3180222,2713006,3625623,1460922][t],o=1124678,a=[16767812,4849626,16745801,12751866,16732736][t],l=9492202,{eyes:c,jaw:h}=$v(r,s,a);{fl(i,[[-.772,1.001,.008,.01],[-.492,.978,.224,.239],[-.18,.953,.327,.35],[.27,.954,.302,.327],[.516,1.068,.208,.281],[.709,1.338,.175,.202],[.928,1.394,.138,.143]],s,l,o);for(let p of gu){be(i,p*.28,1.01,.039,.052,.044,.366,a,-.075);for(let y=0;y<3;y++)be(i,p*.306,.978,-.223+y*.137,.042,.155,.037,o,-.34);let m=Be(i,p*.234,.972,.292);ge(m,[0,0,0],[.11*p,-.321,-.074],.097,s,.063),ge(m,[.11*p,-.321,-.074],[.084*p,-.218,.268],.071,s,.044);for(let y=-1;y<2;y++)ge(m,[p*.084,-.217,.26],[p*.089+.049*y,-.344,.369],.024,pl,.002)}}let u=Be(i,0,.994,-.53);fl(u,[[-1.832,.213,.005,.008],[-1.42,.098,.064,.06],[-.837,.052,.117,.104],[-.29,.047,.201,.166],[0,0,.232,.194]],s,l,o);for(let p=0;p<5;p++)be(u,0,.221+p*.012,-.24-p*.178,.043,.086,.081,a,-.4);let d=[];for(let p of gu){let m=Be(e,p*.265,.981,-.135),y=Be(m,0,-.436,.265),_=Be(y,0,-.448,-.265);be(m,0,-.088,.106,.177,.36,.196,s,-.51),ge(m,[0,-.066,0],[0,y.position.y,y.position.z],.177,s,.112),ge(y,[0,0,0],[0,_.position.y,_.position.z],.12,s,.067),be(y,0,0,0,.115,.115,.115,s),be(_,0,.044,.06,.096,.101,.197,o);for(let M=-1;M<=1;M++)ge(_,[0,.008,.044],[M*.094,-.033,.279],.047,s,.028),ge(_,[M*.094,-.033,.279],[M*.112,M===-p?.114:-.08,.354],.039,pl,.002);d.push({hip:m,knee:y,foot:_,k:-p})}Hi(e),e.traverse(p=>{p.isMesh&&(p.material=$d)});let f=dl(e,1.72,3.88),g=0,x=0;return e.scale.setScalar(t===4?1.13:.94),{root:e,head:r,shadow:f,update(p,m,y,_=0,M=0){x=ui.damp(x,Math.min(1,y*.46),13,m),g+=m*(2.5+y*1.89);let P=$n(p*2.69+t);i.position.y=P*.017+x*Math.abs($n(g))*.061,i.rotation.z=.016*P+x*$n(g)*.045,r.rotation.y=te(_,-.78,.78)+.068*$n(p*1.35),r.rotation.x=.115+.047*P+x*.094*ul(g*2)-M*.35,r.rotation.z=0,c.scale.y=1-.89*Math.pow(Math.max(0,ul(p*1.26+t+4)),360),h.rotation.x=.208+Math.max(0,M)*.52+.049*P,u.rotation.y=$n(p*2.5+t)*.165+x*.245*$n(g);for(let{hip:A,knee:T,foot:I,k:D}of d){let v=D*$n(g)*x,S=Math.max(0,D*ul(g))*x;A.rotation.x=.64*v-.21*S,T.rotation.x=S*.58,I.rotation.x=-T.rotation.x-A.rotation.x,A.position.y=.981-v*v*.115+.094*S}}}}var ur=1517877,hr=16755221,bo=16773583,Qv=14958886,tp=4713167,Qd=6784138;function ke(n,t,e,i,r,s,o,a,l=0){let c=new re(new li(r,s,o),new He({color:a}));return c.position.set(t,e,i),c.rotation.y=l,n.add(c),c}function gl(n,t,e,i,r,s){let o=new re(new vn(r,12,8),new ai({color:s}));return o.position.set(t,e,i),n.add(o),o}function So(n,t,e,i=0){let r=Be(n,e.x,e.y,e.z);if(r.rotation.y=i,t==="radio"||t==="sound"){ke(r,0,.24,0,.314,.46,.172,ur);for(let s of[-1,1])ke(r,s*.154,.245,0,.041,.421,.179,hr);ke(r,0,.334,.088,.235,.12,.02,7141575);for(let s=0;s<5;s++)ke(r,0,.06+.037*s,.092,.218,.019,.012,Qd);if(ge(r,[-.09,.45,0],[-.09,.911,0],.024,ur,.016),ge(r,[.086,.452,0],[.086,.529,0],.041,hr),gl(r,0,.453,.062,.025,tp),t==="sound")for(let s of[-1,1]){let o=.39*s;ke(r,o,.24,0,.37,.449,.25,3564147);for(let[a,l,c]of[[.155,hr,.14],[.136,ur,.15],[.066,Qd,.17]])be(r,o,.24,c,a,a,.03,l)}}else if(t==="fruit"){for(let s=0;s<8;s++){let o=Math.sin(4*s)*.239,a=Math.cos(4*s)*.166,l=s===7?.301:.146;s===7&&(o=a=0),be(r,o,l,a,.111,.123,.114,s%2?15941653:13703449),ge(r,[o,l,a],[o+.033,l+.165,a],.01,6567693),be(r,o+.054,l+.143,a,.071,.013,.028,6723360,0,0,.51)}for(let s of[-1,1])for(let o of[.05,.14])ke(r,0,o,s*.28,.764,.074,.027,13203757),ke(r,s*.365,o,0,.027,.077,.55,13862709)}else if(t==="kit"){ke(r,0,.249,0,.659,.471,.263,Qv);for(let s of[-1,1])ke(r,.141*s,.516,0,.032,.106,.08,ur),ke(r,0,.257,s*.136,.279,.076,.012,bo),ke(r,0,.257,s*.136,.076,.279,.012,bo);ke(r,0,.566,0,.313,.034,.08,ur)}else if(t==="blanket")for(let s=0;s<2;s++){let o=.122+s*.188;ge(r,[-.417,o,0],[.417,o,0],.138,s?16750130:12075299);for(let a of[-1,1])ge(r,[a*.243,o,0],[a*.293,o,0],.144,2185316)}else if(t==="clue")for(let s=0;s<5;s++){let o=Be(r,s%2?.21:-.21,0,s*.643),a=o.position.clone().applyQuaternion(r.quaternion).add(e);o.position.y=Si(a.x,a.z)-e.y+.048,be(o,0,0,0,.191,.025,.173,5583893);for(let l of[-1,0,1])be(o,l*.173,0,.21-Math.abs(l)*.071,.078,.026,.188,5649174,0,l*.667)}else if(t==="trap"){for(let o of[-1,1])ke(r,o*2,.81,0,.104,1.82,.104,8210723),ke(r,o*2,1.676,0,.165,.265,.165,hr);for(let o=-2;o<=2;o+=.25)ge(r,[o,.079,-2],[o,.079,2],.013,bo),ge(r,[-2,.079,o],[2,.079,o],.013,bo);let s=Be(r);for(let o=0;o<20;o++){let a=Math.sin(o*Math.PI/10),l=Math.cos(o*Math.PI/10);ge(s,[a*1.78,0,l*1.78],[a*1.34,2.1,l*1.34],.016,15120226)}for(let o=0;o<7;o++){let a=1.78-.44*o/6,l=new re(new za(a,.012,4,36),new He({color:15120226}));l.rotation.x=Math.PI/2,l.position.y=.35*o,s.add(l)}s.visible=!1,r.net=s,ke(r,0,.259,0,.524,.456,.324,ur),r.bulb=gl(r,0,.503,0,.112,hr)}else if(t==="beacon"){ge(r,[0,-.17,0],[0,1.19,0],.166,9985589);for(let s of[.12,.87,1.16])ge(r,[0,s,0],[0,s+.073,0],.182,hr);r.bulb=gl(r,0,1.42,0,.218,hr)}return["trap","clue"].includes(t)||dl(r,1.29,.841),Hi(r)}function ep(n,t){let e=Be(n,t.x,t.y,t.z);e.rotation.y=-.83;for(let o of[-1,1]){let a=2.86*o;for(let l=0;l<8;l++)ke(e,a,.33+l*.674,0,1.1-l*.041,.652,1.09,6512466+l*263429,l%2*.094);for(let l=0;l<3;l++)ke(e,a,1.685+l*.633,.572,.35,.35,.087,10865780).rotation.z=.785;for(let l=0;l<25;l++)be(e,a+o*(Math.random()*1.97+.54),Math.random()*2,Math.random()*2-1,.88,.68,.85,l%2?3758372:5272374)}ke(e,0,5.34,0,7,.634,1.14,7698794);let i=Be(e);for(let o=-6;o<=6;o++)ke(i,o*.379,2.51,0,.366,5.1,.337,6698780);for(let o of[.54,2.5,4.44])ke(i,0,o,.178,4.953,.197,.075,ur);let r=[];for(let o=-1;o<=1;o++)ke(e,o*.935,5.354,.61,.452,.45,.117,ur).rotation.z=.785,r.push(gl(e,o*.935,5.36,.708,.15,6709584));let s=new re(new en(5.25,5.31),new ai({color:16777139,transparent:!0,opacity:.75,side:Te}));return s.position.set(0,2.48,-.41),e.add(s),{g:Hi(e),door:i,gems:r,portal:s}}function np(n){let t=new Float32Array(1260);for(let o=0;o<t.length;o+=3)t[o]=Math.random()*68-34,t[o+1]=Math.random()*8-4,t[o+2]=Math.random()*68-34;let e=new de;e.setAttribute("position",new an(t,3));let i=Ce(64),r=i.createRadialGradient(32,32,1,32,32,32);r.addColorStop(0,"#ffffcd"),r.addColorStop(.15,"#ffec87"),r.addColorStop(.49,"#ffb41355"),r.addColorStop(1,"#ff952000"),i.fillStyle=r,i.fillRect(0,0,64,64);let s=new Ia(e,new no({map:we(i.canvas),transparent:!0,depthWrite:!1,blending:ha,size:.26}));return n.add(s),s}function ip(n){let t=Be(n),e=16149286;ge(t,[0,0,.083],[0,0,-.21],.046,1147820),ge(t,[0,0,-.185],[0,0,-.238],.056,e),ge(t,[0,0,.077],[0,0,.099],.052,e),ge(t,[0,0,.04],[0,-.168,.082],.028,e),be(t,0,.048,.03,.046,.048,.112,tp),ge(t,[0,.068,.024],[0,.105,.024],.021,hr);for(let r=0;r<4;r++)ge(t,[0,0,-.101+r*.021],[0,0,-.092+r*.021],.048,bo);return Hi(t)}var ty={footprint:"M11 22C7 20 9 16 6 14L1 8Q0 5 4 7L9 11L10 3Q12 -2 14 3L15 11L21 6Q25 5 22 10L17 16Q17 23 11 22Z",play:"M6 3L21 12L6 21Z",pause:"M6 4H9V20H6ZM15 4H18V20H15Z",heart:"M12 21L3 12C-2 4 8 0 12 7C16 0 26 4 21 12Z",logo:"M2 19L10 6L14 12L17 9L23 19H2ZM7 11L10 13L12 11M15 5A3 3 0 0 1 21 5M3 22H19",full:"M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15",sound:"M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19",mute:"M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15",map:"M2 5L9 2L15 5L22 2V19L15 22L9 19L2 22ZM9 2V19M15 5V22",star:"M12 1L15 8L23 9L17 15L19 23L12 19L5 23L7 15L1 9L9 8Z",energy:"M14 1L3 14H11L10 23L21 9H13Z",eye:"M1 12Q12 -3 23 12Q12 27 1 12ZM9 12A3 3 0 1 0 15 12A3 3 0 1 0 9 12",key:"M3 5H21V19H3ZM6 9H7M11 9H12M16 9H17M7 15H17",rock:"M2 14L6 6L15 4L22 11L20 18L9 20ZM6 6L11 12L22 11M11 12L9 20",water:"M12 2C10 6 4 11 5 15A7 7 0 0 0 19 15C20 11 14 6 12 2ZM9 14Q8 17 12 18",whistle:"M3 14A6 6 0 0 1 9 8H21V12L15 15A6 6 0 0 1 3 14ZM8 14H10M14 4L16 1M9 4L8 1",light:"M2 15L11 6L17 12L8 21ZM11 6L12 2L22 12L17 12M18 5L21 2",hide:"M2 18L7 14L13 16L10 21M7 14L12 8L18 13L22 12M13 16L19 21M13 4A2 2 0 1 1 17 4A2 2 0 1 1 13 4",drone:"M7 11H17V16H7ZM7 12L4 6M17 12L20 6M1 5H8M16 5H23M12 17V20",bag:"M4 20V10Q4 6 8 6H16Q20 6 20 10V20Q20 22 18 22H6Q4 22 4 20M9 6V3H15V6M7 21V14H17V21M8 10H16",hand:"M9 12V4A1.5 1.5 0 0 1 12 4V10M12 6Q15 3 15 7V11M15 8Q18 6 18 9V12M18 10Q21 8 21 12V16Q20 22 14 22H11Q7 22 3 13Q3 10 6 12L9 15V11",run:"M3 20L8 18L10 13L16 16L18 22M10 13L13 7L17 11H22M13 7L8 6L5 10M13 3A2 2 0 1 0 17 3A2 2 0 1 0 13 3",sun:"M7 12A5 5 0 1 0 17 12A5 5 0 1 0 7 12M12 1V4M12 20V23M1 12H4M20 12H23M4 4L6 6M18 18L20 20M18 6L20 4M4 20L6 18",leaf:"M4 20L16 8M6 18C-3 5 15 6 21 2Q23 23 6 18Z",radio:"M6 9H18V22H6ZM8 9V2M11 12H15M10 18H14M13 3Q16 4 16 6M16 1Q20 2 20 6",flag:"M5 22V3H20L16 8L20 13H5"},Ht=n=>document.getElementById(n);function qe(n){return'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+ty[n]+'" '+(["footprint","play","pause","heart","energy","star"].includes(n)?'fill="currentColor" stroke-width=".7"':"")+"/></svg>"}function rp(){let n=document.createElement("canvas"),t=n.width=n.height=1200,e=n.getContext("2d");e.scale(3,3),e.translate(180,181),e.fillStyle="#426755",e.fillRect(-180,-181,400,400),e.fillStyle="#78945d",e.beginPath();for(let[r,s]of[[-60,450],[470,350],[960,290],[1450,720],[2030,1040],[2010,1410],[1160,1480],[990,1860],[760,1250],[513,1030],[20,946]])e.lineTo(Ge(r),We(s));e.fill(),e.lineCap=e.lineJoin="round";function i(r,s,o){e.beginPath();for(let[a,l]of r)e.lineTo(a,l);e.strokeStyle=o,e.lineWidth=s,e.stroke()}i(Fn.map(r=>[r.x,r.z]),22,"#60c3ce");for(let r of[[[820,1990],[870,1580],[742,1270],[590,1064],[780,935],[969,861],[1112,562],[1140,518]],[[210,976],[355,967],[529,999],[591,1062],[790,854],[875,883],[1210,1110]],[[287,989],[534,810],[633,748]],[[860,950],[533,652],[230,702],[119,901]],[[889,970],[1012,1150],[936,1350],[1004,1520]],[[709,825],[835,651],[864,503],[1145,384]]])i(r.map(([s,o])=>[Ge(s),We(o)]),3,"#c7b588");e.fillStyle="#2d5647";for(let r of Re)r.name==="Kmen"&&(e.beginPath(),e.arc(r.x,r.z,2.4,0,6.29),e.fill());for(let r of ki)e.save(),e.translate(r.x,r.z),e.rotate(Math.atan2(r.s,r.c)),e.fillStyle="#293f3c",e.fillRect(-r.w-1,-r.d-1,2*r.w+2,2*r.d+2),e.fillStyle=r.w===11.5?"#b8c2bf":"#f6d79e",e.fillRect(-r.w,-r.d,r.w*2,r.d*2),e.restore();return(r,s,o,a,l,c,h,u,d)=>{let f=r.getContext("2d"),g=r.width,x=s?g/354:g/119;f.save(),f.fillStyle="#234d42",f.fillRect(0,0,g,g),f.translate(g/2,g/2),f.scale(x,x),s?f.translate(-25,13):(f.rotate(a),f.translate(-o.x,-o.z)),f.drawImage(n,-180,-181,400,400);function p(m,y,_,M="#122324"){f.beginPath(),f.arc(m.x,m.z,y/x,0,6.29),f.fillStyle=_,f.fill(),f.strokeStyle=M,f.lineWidth=3/x,f.stroke()}if(s)for(let[m,y,_]of[["S\xC1ZAVA",1150,144],["Sruby A",226,572],["Sruby C",1171,1366],["J\xEDdelna",707,1165],["Budova B",626,601],["Hala",198,1043],["H\u0159i\u0161t\u011B",1230,908],["Lanov\xE9 centrum",822,531],["S",1940,110]])f.fillStyle="#fff9dc",f.font="bold 8px Arial",f.textAlign="center",f.lineWidth=2,f.strokeStyle="#183f36",f.strokeText(m,Ge(y),We(_)),f.fillText(m,Ge(y),We(_));f.strokeStyle="#ffe486",f.lineWidth=4/x,f.setLineDash([6/x,9/x]),f.beginPath(),f.moveTo(o.x,o.z);for(let m of u)f.lineTo(m.x,m.z);f.stroke(),f.setLineDash([]);for(let m of d)p(m,7,"#ffb365");for(let m of l)m.visible&&p(m.p,s?9:10,m.trapped?"#7b8490":m.chase?"#ff3e37":"#ff7964");for(let m of h)p(m,s?13:14,"#ffc635","#fff2bc");c&&p(c,12,"#44feb6"),f.translate(o.x,o.z),f.rotate(-a),f.scale(1/x,1/x),f.beginPath(),f.moveTo(0,-22),f.lineTo(-15,16),f.lineTo(0,10),f.lineTo(15,16),f.closePath(),f.fillStyle="white",f.fill(),f.strokeStyle="#0c2431",f.lineWidth=4,f.stroke(),f.restore()}}var Rn,xl,xu,wo=!0;function _u(n=!1){if(n&&(wo=!wo),Ht("sound").innerHTML=qe(wo?"sound":"mute"),!!window.AudioContext){if(!Rn){Rn=new AudioContext,xl=Rn.createGain(),xl.connect(Rn.destination),xu=Rn.createBuffer(1,Rn.sampleRate*2,Rn.sampleRate);let t=xu.getChannelData(0);for(let e=0;e<t.length;e++)t[e]=Math.random()*2-1}xl.gain.value=wo?.55:0,Rn.resume().catch(()=>{})}}function rn(n,t,e=.18,i=.13,r=0,s="sine"){if(!Rn||!wo)return;let o=Rn.currentTime+r,a=Rn.createGain(),l=s==="noise"?Rn.createBufferSource():Rn.createOscillator();if(s==="noise"){l.buffer=xu;let c=Rn.createBiquadFilter();c.type="bandpass",c.frequency.value=n,c.frequency.exponentialRampToValueAtTime(t,o+e),l.connect(c),c.connect(a)}else l.type=s,l.frequency.value=n,l.frequency.exponentialRampToValueAtTime(t,o+e),l.connect(a);a.gain.setValueAtTime(1e-4,o),a.gain.exponentialRampToValueAtTime(i,o+.018),a.gain.exponentialRampToValueAtTime(1e-4,o+e),a.connect(xl),l.start(o),l.stop(o+e+.01)}function pn(n){let t={win:[392,494,587,784,880,988,1175,1568],ok:[523,659,784],friend:[392,587,659,784],radio:[932,1175],step:[132,112],bad:[220,185,146,110],call:[901,1244,1108]};t[n]&&t[n].forEach((e,i)=>rn(e,n==="call"?e*1.17:e,n==="win"?.96:.44,.16,i*.136,n==="bad"?"triangle":"sine")),n==="roar"&&(rn(330,65,.93,.35,0,"noise"),rn(160,47,.87,.15,0,"sawtooth")),n==="water"&&rn(1850,740,.54,.27,0,"noise"),n==="throw"&&rn(544,87,.23,.34,.23,"noise")}var Ml=["Z\xE1hadn\xE9 stopy","Tajemstv\xED louky","Prvn\xED p\u0159\xE1telstv\xED","L\xE9\u010Dka na sme\u010Dku","\xDAt\u011Bk k \u0159ece","Str\xE1\u017Eci \xFAdol\xED"],fr=[0,0,1,1,2,2,2,3,3,3,4,4,5,5,5],_l=["Blesk","Echo","Stopa\u0159","St\xEDn","Kobalt"],vu=(n,t)=>new Ot(Ge(n),0,We(t)),mi=(n,t,e,i=0)=>new Ot(t,i,e).applyQuaternion(n.group.quaternion).add(n.group.position);function Gi(n){return n.y=Si(n.x,n.z),n}var To=(n,t)=>Math.atan2(t.x-n.x,t.z-n.z),vl=n=>Math.atan2(Math.sin(n),Math.cos(n)),yl=n=>[n.x,n.z],yu=([n,t])=>new Ot(n,0,t),Mu="Garnataurus.udoli.v1";function sp(){try{let n=JSON.parse(localStorage.getItem(Mu));if(n?.v===1&&n.step>=0&&n.step<14)return n}catch{}}function bu(){try{localStorage.removeItem(Mu)}catch{}}function op(n){let t=Gi(vu(1219,383));Re.push({name:"Br\xE1na",x:t.x,z:t.z,w:3.48,d:.58,c:Math.cos(.83),s:Math.sin(.83)});let e=pu(!0),i=pu(!1),r=Be(ye),s=(E,Y)=>Gi(e.free(vu(E,Y))),o=mi(un[7],1.27,-.575),a=[["radio","Vys\xEDla\u010Dka","Vezmi vys\xEDla\u010Dku ze stolu","Srub 54  \xB7  spole\u010Dn\xE1 m\xEDstnost",mi(un[7],1.34,-2.015,.807),mi(un[7],1.34,-.864),un[7]],["fruit","Jablka","Najdi ko\u0161\xEDk jablek","J\xEDdelna  \xB7  prvn\xED \u0159ada stol\u016F",mi(un[9],-1.48,7.334,.8),mi(un[9],-.17,7.34),un[9]],["kit","L\xE9k\xE1rni\u010Dka","Vyzvedni l\xE9k\xE1rni\u010Dku","Budova B  \xB7  lavi\u010Dka ve vstupn\xED hale",mi(kn[0],2.826,3.54,.519),mi(kn[0],2,3.54),kn[0]],["blanket","Deka","Vezmi slo\u017Eenou deku","Srub 44  \xB7  spole\u010Dn\xE1 m\xEDstnost",mi(un[2],1.5,-2.015,.81),mi(un[2],1.16,-.774),un[2]],["sound","Reproduktory","Vyzvedni reproduktory","Sportovn\xED hala  \xB7  zadn\xED \u010D\xE1st",mi(kn[2],-6,-1,.014),mi(kn[2],-5,-1),kn[2]]].map(([E,Y,X,_t,Pt,Dt,et])=>({kind:E,label:Y,title:X,hint:_t,p:Pt,q:Dt,model:So(r,E,Pt,et.group.rotation.y)})),l=[s(1146,1083),s(1321,1140)],c=l.map((E,Y)=>So(r,"clue",E,Y?.04:1.55)),h=[s(1573,1111),s(1456,1252),s(1544,932)],u=[s(892,862),s(1153,846)],d=u.map(E=>So(r,"trap",E)),f=[s(1124,726),s(1113,517)],g=ep(r,t),x=[s(1023,466),s(1078,329),s(1255,483)],p=x.map(E=>So(r,"beacon",E)),m=Gi(e.free(t.clone().add(new Ot(-3,0,3)))),y=[[[1009,970],[682,924],[859,817]],[[505,867],[385,790],[322,929]],[[1293,1024],[1272,1210],[1383,1124]],[[1007,760],[947,613],[1174,703]],[[1186,531],[1001,399],[1118,323]]];function _(E){let Y=ml(ye,E),X=Y.root.position;return{id:E,rig:Y,p:X,rot:0,velocity:0,route:[],next:0,stun:0,bait:0,alert:0,wait:0,cycle:0,patrol:E<0?[]:y[E].map(_t=>s(..._t))}}let M=_(-1),P=_l.map((E,Y)=>_(Y)),A=[ml(ye),ml(ye)];A.forEach(E=>E.root.visible=!1);let T=Be(ye);for(let E=0;E<28;E++)be(T,(Math.random()-.5)*.49,(Math.random()-.5)*.5,Math.random()*1.8-1,.024,.027,.093,6875903);Hi(T),T.visible=!1;let I=Be(ye);be(I,0,0,0,.068,.084,.093,7828328),Hi(I),I.visible=!1;let D,v,S,F,z,V,H,U,Q,G,it,gt,xt,Lt,Zt,J,rt,wt,ut,Bt,kt=!0,zt,qt,$,R,at,ct,nt,lt,Et,ft,C=0,b=(E,Y,X=0)=>{E.p.copy(Y),E.rot=X,E.rig.root.rotation.y=X,E.route=[],E.next=0,E.velocity=0,E.rig.root.visible=!0};function k(E){D=structuredClone(E),Et=D.elapsed||0,C=0,Q=0,xt=!1,it=!1,S=8,H=G=J=ut=Bt=0,wt=null,ct=U=at=nt=!1,lt=26,zt=qt=$=0,F=Math.max(65,D.hp||0),z=D.step<4?0:D.step<6?18:D.step<7?65:100,V=100,gt=pt(),R=D.step>=10,Xd(yu(D.player),D.level),n.face(D.yaw,D.pitch),b(M,Gi(yu(D.garn)),To(yu(D.garn),Tt)-1.382),P.forEach((Y,X)=>{let _t=Y.patrol.find(Pt=>oe(Pt,Tt)>22&&oe(Pt,M.p)>13)||Y.patrol[1];b(Y,_t,X),Object.assign(Y,{stun:0,alert:0,bait:0,wait:0,chase:!1,cycle:0,pace:0,rest:0,trapped:!1})}),A.forEach(Y=>Y.root.visible=!1),g.door.position.y=0,r.visible=!0,j(),Jt(),n.clear()}function K(E){if(E)k(E);else{let Y=Math.floor(Math.random()*h.length);k({v:1,step:0,player:yl(o),yaw:un[7].group.rotation.y,pitch:-.349,level:0,garn:yl(h[Y]),den:Y,bag:[],nets:[],runes:[],elapsed:0})}tt(),n.say(E?"Jsme zp\xE1tky. \u017Dlut\xE1 zna\u010Dka ukazuje cestu k dal\u0161\xEDmu \xFAkolu.":"Vzbu\u010F se! V\u0161ichni z t\xE1bora jsou v bezpe\u010D\xED, ale na louce n\u011Bkdo pot\u0159ebuje pomoc. Sly\u0161\xED\u0161 tu vys\xEDla\u010Dku?",7)}function tt(){Object.assign(D,{hp:F,elapsed:Et,player:yl(Tt),garn:yl(M.p),yaw:n.yaw(),pitch:n.pitch(),level:dn}),v=structuredClone(D);try{localStorage.setItem(Mu,JSON.stringify(D)),kt=!0}catch{kt=!1}}function j(){for(let E of a)E.model.visible=!D.bag.includes(E.kind);c.forEach((E,Y)=>E.visible=D.step>=Y+1&&D.step<4),d.forEach((E,Y)=>{E.visible=D.step>=8,E.net.visible=D.nets.includes(Y),E.bulb.material.color.setHex(E.net.visible?5372855:16756260)});for(let E=0;E<3;E++){let Y=D.runes.includes(E)?6553570:16756260;p[E].bulb.material.color.setHex(Y),g.gems[E].material.color.setHex(Y)}for(let E of P)E.visible=D.step>=2&&(E.id!==4||D.step>=9),E.rig.root.visible=E.visible,E.trapped=D.nets.includes(E.id),E.trapped&&b(E,u[E.id],E.id*1.65)}function vt(E,Y){let X=fr[D.step]!==fr[E];D.step=E,j(),Jt(),tt(),S=Math.max(S,3.7),X&&n.note("Kapitola "+(fr[E]+1)+"  \xB7  "+Ml[fr[E]],3.1),pn(X?"friend":"ok"),n.say(Y,7)}function pt(){return[0,.03,.04,.055,.085,.16,.22,.31,.52,.62,.75,.86,.96,1,1][D.step]}function yt(){let E=(X,_t,Pt,Dt,et="",Ut=0)=>({p:X,q:X,title:_t,hint:Pt,act:Dt,key:et,idx:Ut}),Y=X=>({...a[X],act:"Vz\xEDt p\u0159edm\u011Bt",key:"item"});switch(D.step){case 0:return[Y(0)];case 1:return[E(l[0],"Prozkoumej stopu","P\u0159ed sruby C  \xB7  sleduj \u017Elutou zna\u010Dku","Prohl\xE9dnout otisk")];case 2:return[E(l[1],"Po stop\xE1ch na louce","Dal\u0161\xED otisky vedou za fotbalovou branku.","Prozkoumat stopy")];case 3:return[E(M.p,"Najdi Garnataura","P\u0159ibli\u017E se pomalu a prohl\xE9dni mu oc\xE1sek.","Prohl\xE9dnout oc\xE1sek","pal")];case 4:return[1,2,3].filter(X=>!D.bag.includes(a[X].kind)).map(Y);case 5:return[E(M.p,"O\u0161et\u0159i Garnataura","Vra\u0165 se k n\u011Bmu s j\xEDdlem, dekou a l\xE9k\xE1rni\u010Dkou.","O\u0161et\u0159it oc\xE1sek a d\xE1t mu jablka","pal")];case 6:return[E(M.p,"Z\xEDskej si jeho d\u016Fv\u011Bru","P\u0159ikr\u010D se kl\xE1vesou C a jemn\u011B ho pohla\u010F.","Pohladit Garnataura","pal")];case 7:return[Y(4)];case 8:return u.map((X,_t)=>E(X,"Nastra\u017E zvukov\xE9 pasti",_t?"Volejbalov\xE9 h\u0159i\u0161t\u011B":"U ohni\u0161t\u011B pod lanov\xFDm centrem","Zapnout zvukovou n\xE1vnadu","net",_t)).filter(X=>!D.nets.includes(X.idx));case 9:return[E(M.p,"P\u0159ivolej Garnataura","Vra\u0165 se k n\u011Bmu a zap\xEDskej kl\xE1vesou X.","Zap\xEDskat a vyrazit","pal")];case 10:case 11:{let X=D.step-10;return U||oe(M.p,Tt)>17?[E(M.p,"Po\u010Dkej na Garnataura","P\xEDsknut\xEDm X ho p\u0159ivol\xE1\u0161. Raptory za\u017Ee\u0148 vodou.","P\u0159ivolat","wait")]:[E(f[X],X?"Dove\u010F ho na b\u0159eh":"Doprovod k lanov\xE9mu centru","Dr\u017Ete se spolu. Raptory za\u017Ee\u0148 vodou (R).","Potvrdit bezpe\u010Dn\xFD pr\u016Fchod","escort")]}case 12:return x.map((X,_t)=>E(X,"Rozsvi\u0165 t\u0159i str\xE1\u017Ece","U ka\u017Ed\xE9ho sloupu zopakuj sv\u011Bteln\xFD k\xF3d.","Probudit str\xE1\u017Ece","rune",_t)).filter(X=>!D.runes.includes(X.idx));default:return[E(m,"Otev\u0159i br\xE1nu \xFAdol\xED","P\u0159ive\u010F Garnataura a\u017E k br\xE1n\u011B u S\xE1zavy.","Odemknout br\xE1nu","gate")]}}function Jt(){Lt=yt().sort((Dt,et)=>oe(Dt.q,Tt)-oe(et.q,Tt))[0],Zt=i.route(Tt,Lt.q),Zt.length||(Zt=[Lt.q]);let Y=oe(Tt,Lt.p),X=0,_t=Tt;for(let Dt of Zt)X+=oe(_t,Dt),_t=Dt;let Pt=Lt.key==="pal"||Lt.key==="wait";xt=dn===0&&Y<(Pt?3.9:Lt.key==="item"?2.36:3.1)&&X<(Pt?5.4:3.75),rt=Zt.find(Dt=>oe(Dt,Tt)>1.65)||Lt.q,(xt||oe(Tt,Lt.q)<1.9)&&(rt=Lt.p),J=.31}function st(E){D.step!==12||D.runes.includes(E)||(D.runes.push(E),vt(D.runes.length===3?13:12,["Zelen\xFD paprsek! Je\u0161t\u011B zb\xFDvaj\xED dva str\xE1\u017Eci.","Sly\u0161\xEDm od \u0159eky dun\u011Bn\xED. Zb\xFDv\xE1 jedin\xFD str\xE1\u017Ece.","Z\xE1mek povolil! Za branou u\u017E \u010Dek\xE1 jeho st\xE1do."][D.runes.length-1]))}function St(){if(nt){nt=!1;return}if(Jt(),!xt){n.note(dn?"Sejdi do p\u0159\xEDzem\xED.":"P\u0159ibli\u017E se ke \u017Elut\xE9 zna\u010Dce.");return}let E=D.step;switch(Lt.key==="item"&&D.bag.push(Lt.kind),E){case 0:vt(1,"Tady Kl\xE1ra ze z\xE1chrann\xE9 stanice. Oto\u010D se ke dve\u0159\xEDm a vyjdi ven. P\u0159ed srubem 54 jsou ob\u0159\xED otisky!");break;case 1:vt(2,"T\u0159i prsty a ostr\xE9 dr\xE1py. Mod\u0159\xED rapto\u0159i! Kdy\u017E se p\u0159ibl\xED\u017E\xED, odl\xE1k\xE1\u0161 je kam\xEDnkem (Q) nebo za\u017Eene\u0161 vodou (R).");break;case 2:vt(3,"Vedle otisk\u016F je vid\u011Bt r\xFDha po oc\xE1sku. Je to Garnataurus! Sleduj zna\u010Dku a p\u0159ibli\u017E se bez b\u011Bhu.");break;case 3:z=18,vt(4,"M\xE1 poran\u011Bn\xFD oc\xE1sek. Obstarej jablka v j\xEDdeln\u011B, deku ve srubu 44 a l\xE9k\xE1rni\u010Dku v budov\u011B B. Mapa je pod M.");break;case 4:{let Y=D.bag.length===4;vt(Y?5:4,Y?"M\xE1\u0161 v\u0161echno. Vra\u0165 se na louku a o\u0161et\u0159i kamar\xE1da.":"V batohu u\u017E m\xE1\u0161 "+(D.bag.length-1)+" ze 3 z\xE1sob. Sleduj zna\u010Dku k dal\u0161\xEDmu p\u0159edm\u011Btu.");break}case 5:F=100,z=65,vt(6,"U\u017E zase stoj\xED! St\xE1le se trochu boj\xED. P\u0159ikr\u010D se a pohla\u010F ho po \u010Dum\xE1ku.");break;case 6:if(!at){n.note("Nejd\u0159\xEDv se p\u0159ikr\u010D pomoc\xED C.");return}z=100,at=!1,D.bag=["radio","whistle"],vt(7,"V\u011B\u0159\xED ti! Nech ho ukryt\xE9ho na louce. V hale najde\u0161 reproduktory se zvukem dinosau\u0159\xEDho vol\xE1n\xED.");break;case 7:vt(8,"Polo\u017E reproduktory do p\u0159ipraven\xFDch s\xEDt\xED u ohni\u0161t\u011B a na h\u0159i\u0161ti. Ne\u017E zvuk p\u0159il\xE1k\xE1 raptory, odstup.");break;case 8:{if(ft&&ft.idx===Lt.idx){n.note("Odstup od s\xEDt\u011B a po\u010Dkej.");return}if(ft){n.note("Nejprve po\u010Dkej na prvn\xED past.");return}ft={idx:Lt.idx,t:0},pn("call"),n.say("Raptor b\u011B\u017E\xED za zvukem. Ustup alespo\u0148 \u010Dty\u0159i metry od s\xEDt\u011B!",5);break}case 9:Vt();break;case 10:case 11:if(Lt.key==="wait"){U=!0,Vt();return}if(oe(M.p,Lt.p)>7){n.note("Chv\xEDli po\u010Dkej na Garnataura.");return}vt(E+1,E===10?"D\xE1l k \u0159ece! Stopa\u0159 vyc\xEDt\xED Garnataura i ve tm\u011B. Zapni sv\xEDtilnu kl\xE1vesou F.":"Tady je vchod do \xFAdol\xED. Rozsvi\u0165 t\u0159i str\xE1\u017Ece. Zapamatuj si, v jak\xE9m po\u0159ad\xED blikaj\xED.");break;case 12:n.puzzle(Lt.idx,st);break;case 13:if(oe(M.p,m)>8){U=!1,n.note("Garnataurus mus\xED b\xFDt u br\xE1ny s tebou.");return}C=.001,D.step=14,n.scene("Kobalt zatarasil cestu!"),pn("roar");break}}function Vt(){if(D.step===9){if(oe(Tt,M.p)>5){n.note("P\u0159ij\u010F ke Garnataurovi bl\xED\u017E.");return}pn("call"),U=!1,vt(10,"Jde za tebou! Vyra\u017Ete kolem h\u0159i\u0161t\u011B. P\xEDsknut\xEDm ho m\u016F\u017Ee\u0161 zastavit a znovu p\u0159ivolat.");return}if(D.step<10){n.note("P\xED\u0161\u0165alku pou\u017Eije\u0161 po nastra\u017Een\xED obou past\xED.");return}$>0||(U=oe(Tt,M.p)>7?!1:!U,$=1,pn("call"),n.note(U?"Garnataurus \u010Dek\xE1.":"Garnataurus t\u011B n\xE1sleduje."),Jt())}function Gt(E){if(E==="G"){if(!nt&&lt<4){n.note("Dron se nab\xEDj\xED.");return}nt=!nt;return}if(!nt){if(E==="X")return Vt();if(E==="C"){at=!at,n.note(at?"Tich\xE1 ch\u016Fze":"Norm\xE1ln\xED ch\u016Fze");return}if(E==="F"){R=!R;return}if(E==="Q"&&qt<=0){qt=5,Bt=.64,pn("throw");let Y=n.yaw();wt=Tt.clone();let X=Tt.clone();for(let _t=1;_t<=16;_t++){let Pt=Tt.clone().add(new Ot(-Math.sin(Y)*_t,0,-Math.cos(Y)*_t));if(!i.straight(Tt,Pt))break;X=Pt}I.to=Gi(X),I.visible=!0}if(E==="R"&&zt<=0){zt=3.35,ut=.45,pn("water"),T.visible=!0;let Y=!1;for(let X of P)X.visible&&!X.trapped&&oe(Tt,X.p)<12&&Math.abs(vl(To(Tt,X.p)-n.yaw()-Math.PI))<.78&&i.straight(Tt,X.p)&&(X.stun=6.7,X.alert=0,X.chase=!1,X.next=0,X.bait=0,Y=!0);n.note(Y?"Z\xE1sah! Raptor ustupuje.":"Mi\u0159 na raptora ze vzd\xE1lenosti do 12 m.",1.4)}}}function At(E,Y,X,_t,Pt,Dt=Y,et=0){E.next-=Pt,Y?(E.next<=0||!E.route.length&&oe(E.p,Y)>1.3&&E.next<.21)&&(E.route=e.route(E.p,Y),E.next=.52+Math.random()*.17):(E.route=[],E.next=0);let Ut=E.route[0];for(;Ut&&oe(E.p,Ut)<.15;)E.route.shift(),Ut=E.route[0];if(Ut){let ie=Math.min(1,X*Pt/Math.max(.001,oe(E.p,Ut)));E.p.x+=(Ut.x-E.p.x)*ie,E.p.z+=(Ut.z-E.p.z)*ie,Gi(E.p)}(Ut||Dt)&&(E.rot+=vl(To(E.p,Ut||Dt)-E.rot)*Math.min(1,Pt*7));let ee=E.rig.root;if(E===M){let ie=Ut?E.rot:E.rot-1.382;ee.rotation.y+=vl(ie-ee.rotation.y)*Math.min(1,Pt*7)}else ee.rotation.y=E.rot;E.velocity=Ut?X:0,E.rig.update(_t,Pt,E.velocity,Dt?vl(To(E.p,Dt)-E.rot):0,et);let Pn=E.rig.shadow;Pn.rotation.x=-Math.PI*.5-(Si(E.p.x,E.p.z+.35)-Si(E.p.x,E.p.z-.35))/.7,Pn.rotation.y=(Si(E.p.x+.35,E.p.z)-Si(E.p.x-.35,E.p.z))/.7}function Qt(E){it||(it=!0,pn("bad"),n.loss(E))}function Yt(E,Y,X,_t){let Pt=D.step>=10,Dt=oe(Tt,M.p);At(M,Pt&&!U&&Dt>2.65?Tt:null,Dt>9?7.34:4.7,Y,E,Dt<12?Tt:null,D.step<6?-.52:Dt<4?.53:0),H=0,G-=E,S-=E,Q-=E,ft&&(d[ft.idx].bulb.material.color.setHex(Math.sin(Y*9)>0?16774024:16737312),ft.t+=E,Math.floor(ft.t*1.35)!==Math.floor((ft.t-E)*1.35)&&rn(359,898,.3,.085));for(let et of P){if(!et.visible)continue;let Ut=et.id,ee=oe(et.p,Tt),Pn=oe(et.p,M.p);if(et.stun-=E,et.bait-=E,et.alert-=E,et.rest-=E,et.trapped){et.rig.update(Y,E,0,.4,-.17);continue}let ie=null,Ue=1.72,qr=ft?.idx===Ut,gr=dn===0&&ee<33&&i.straight(et.p,Tt),Co=gr&&(ee<6||Math.cos(To(et.p,Tt)-et.rot)>.22),Yr=(at?6.6:_t?27:16.5)+(Ut===4?4:0),Ro=Co&&ee<Yr||gr&&X&&ee<(at?3:_t?18:8)*(Ut===1?1.8:1);if(et.stun>0)ie=et.patrol.reduce((Sn,xi)=>oe(Tt,Sn)>oe(Tt,xi)?Sn:xi),Ue=3.63;else if(qr){if(ie=u[Ut],Ue=8.12,oe(et.p,ie)<1.32||ft.t>18)if(oe(Tt,ie)<3.7)ie=null,n.note("Ustup od s\xEDt\u011B alespo\u0148 \u010Dty\u0159i metry.",1);else{D.nets.push(Ut),ft=null;let Sn=D.nets.length===2;Sn&&(D.bag=D.bag.filter(xi=>xi!=="sound")),vt(Sn?9:8,_l[Ut]+" je bezpe\u010Dn\u011B uvnit\u0159 s\xEDt\u011B! "+(Sn?"P\u0159ivolej Garnataura.":"Te\u010F zapni druhou n\xE1vnadu."));continue}}else if(et.bait>0)ie=et.lure,Ue=4.2;else{S<=0&&Ro&&(et.alert=3.35,et.last=Tt.clone());let Sn=Pt&&Pn<(Ut===2?29:13)&&S<=0&&e.straight(et.p,M.p);if(Ut===4&&et.alert>0)for(let Xi of P)Xi!==et&&Xi.stun<0&&oe(et.p,Xi.p)<27&&(Xi.alert=2,Xi.last=et.last);Sn&&(Pn<ee+1||et.alert<=0||Ut===2)?ie=M.p:et.alert>0&&(ie=et.last);let xi=!!ie;if(xi){if(et.chase||(et.next=0,G<=0&&(pn("roar"),n.note(_l[Ut]+(ie===M.p?" jde po Garnataurovi!":" t\u011B vid\xED!")+"  \xB7  R pro vodu"),G=4.4)),et.pace+=E,Ut===0&&et.pace>3.6&&(et.rest=3.6,et.pace=0),Ue=et.rest>0?1.41:[6.5,4.52,4.41,5.1,5.24][Ut],gr&&ee<1.62&&S<=0&&e.open(Tt)){Qt(_l[Ut]+" t\u011B dostihl. P\u0159\xED\u0161t\u011B ho zkus odl\xE1kat kam\xEDnkem nebo vb\u011Bhni do budovy.");return}if(Sn&&Pn<2.1&&Q<=0&&(F-=19,Q=3.32,n.note("Chra\u0148 kamar\xE1da! Pou\u017Eij vodn\xED pistoli.",2.5),pn("bad"),F<=0)){Qt("Garnataurus pot\u0159ebuje odpo\u010Dinek. Zkus se dr\u017Eet bl\xED\u017E a odehnat raptory vodou.");return}}else oe(et.p,et.patrol[et.cycle])<1.5&&(et.cycle=(et.cycle+1)%et.patrol.length,et.wait=Ut===3?5:1.55),et.wait-=E,et.wait<=0&&(ie=et.patrol[et.cycle]),et.pace=0;et.chase=xi}(et.stun>0||qr||et.bait>0)&&(et.chase=!1),et.stun<=0&&(H=Math.max(H,et.chase?te(1.16-Math.min(ee,Pt?Pn:99)/32,.54,1):gr?Math.max(0,.55-ee/42):0)),At(et,ie,Ue,Y,E,ie,et.chase?.83:et.stun>0?-.44:.09),ee<11&&Ue>3&&Math.floor(Y*4)!==Math.floor((Y-E)*4)&&rn(100,50,.12,.19)}}function fe(E,Y,X,_t){if(Et+=E,zt-=E,qt-=E,$-=E,ut-=E,Bt-=E,J-=E,gt=ui.damp(gt,pt(),.48,E),nt?(lt=Math.max(0,lt-E),lt<=0&&(nt=!1)):lt=Math.min(26,lt+E*.42),V=te(V+E*(_t&&X?-14:10),0,100),V===0&&(ct=!0),V>27&&(ct=!1),I.visible){let Pt=1-Math.max(0,Bt/.64);if(I.position.copy(wt).lerp(I.to,Pt),I.position.y+=Math.sin(Math.PI*Pt)*2.34,Bt<=0){I.visible=!1,rn(400,120,.2,.3,0,"noise");for(let Dt of P)oe(Dt.p,I.to)<(Dt.id===1?44:27)&&(Dt.bait=7,Dt.lure=I.to.clone(),Dt.next=0,Dt.alert=0)}}if(T.visible=ut>0,ut>0){let Pt=n.yaw(),Dt=.61+(.45-ut)*24;T.position.copy(Tt).add(new Ot(-Math.sin(Pt)*Dt+.19*Math.cos(Pt),-.155-Dt*.022,-Math.cos(Pt)*Dt-.19*Math.sin(Pt))),T.rotation.y=Pt,T.scale.set(1+Dt*.22,1+Dt*.083,1)}J<=0&&Jt(),Yt(E,Y,X,_t),!it&&H>.74&&Math.floor(Y*1.88)!==Math.floor((Y-E)*1.88)&&rn(114,41,.25,.25),Math.random()<E*.19&&gt<.66&&!H&&(rn(1980,3220,.23,.031),rn(2570,2100,.19,.03,.19)),Math.random()<E*.78&&gt>.55&&rn(3530,3680,.129,.012)}function N(E,Y,X){r.visible=!1;let _t=Gi(vu(1194,1162)),Pt=Math.PI*.5,Dt=(Ut,ee)=>Gi(_t.clone().add(new Ot(ee,0,-Ut)));b(M,Dt(0,0),Pt-1.467),M.rig.update(E,Y,0,.27+Math.sin(E*.8)*.16,.19),P.forEach((Ut,ee)=>{Ut.rig.root.visible=ee===0||ee===4,Ut.rig.root.visible&&(b(Ut,ee===0?Dt(-2.575,-5.24):Dt(3.43,-6.29),Pt+(ee===0?.81:-.86)),Ut.rig.update(E+ee,Y,0,0,.43))}),A.forEach(Ut=>Ut.root.visible=!1);let et=Dt(X?-.3:-.53,X?4.28:3.74);return et.y=_t.y+1.18+Math.sin(E*.55)*.039,[et,new Ot(_t.x,_t.y+(X?.05:.855),_t.z+(X?.139:1.061))]}function Mt(E,Y){C+=Y;let X=C;function _t(ie,Ue){return Gi(new Ot(ie,0,Ue).applyQuaternion(g.g.quaternion).add(t))}let Pt=g.g.rotation.y,Dt=P[4],et=te((X-3.1)/2.45,0,1);for(let ie of P)ie.rig.root.visible=ie===Dt&&X<6.2;b(Dt,_t(1.54+5*et,3.8+6*et),Pt-1.42+2.18*et),Dt.rig.update(E,Y,et>0?6:0,0,.92);let Ut=te((X-1.22)/1.62,0,1),ee=te((X-6)/3.12,0,1);b(M,_t(-2+1.29*Ut,2.4+1.44*Ut-4.9*ee),Pt+1.32+ee*1.81),M.rig.update(E,Y,Ut>0&&Ut<1||ee>0?3.5:0,.14,X>2?.999:0),g.door.position.y=te((X-3.84)*2.34,0,5.8),g.portal.material.opacity=te((X-4)*.36,0,.94);for(let ie=0;ie<2;ie++){let Ue=A[ie];Ue.root.visible=X>5.09,Ue.root.position.copy(_t(ie?1.28:-1.28,.21)),Ue.root.rotation.y=Pt+(ie?-1.35:1.35),Ue.update(E+ie,Y,0,.15,.4)}X>2.4&&X-Y<=2.4&&(n.scene("Garnataurus t\u011B kryje! Kobalt couv\xE1."),pn("friend")),X>5.25&&X-Y<=5.25&&(n.scene("Br\xE1na se otev\u0159ela. Jeho rodina je tady!"),pn("win")),X>9.75&&(bu(),n.win(Et));let Pn=_t(-.32,8.48+X*.26);return Pn.y=t.y+1.61+X*.14,[Pn,new Ot(t.x,t.y+1.89,t.z)]}function Z(){ft=null,I.visible=T.visible=!1}return{get s(){return D},get data(){return{night:gt,goal:Lt,near:xt,route:Zt,aim:rt,health:F,trust:z,stamina:V,danger:H,stay:U,crouch:at,exhaust:ct,waterCD:zt,rockCD:qt,whistleCD:$,flash:R,drone:nt,flight:lt,splash:ut,saved:kt,action:ft,elapsed:Et}},get goals(){return yt()},begin(E){Z(),K(E)},retry(){Z(),k(v),n.say("Zp\xE1tky v bezpe\u010D\xED. M\xE1\u0161 osm vte\u0159in n\xE1skok."),pn("ok")},use:St,gear:Gt,update:fe,cover:N,finale:Mt,pack:P,friend:M,site:r,gate:t,path:i,park:e,refresh:Jt,stock:a,stops:f,nets:u,stones:x,approach:m}}var dr,ue,cp,Ye="loading",Ns=0,Ao=0,Eo={},Gr=[0,0],gi,wl=!1,bn=0,ap=0,Tl=0,Iu=0,hp,pr,Al=!1,lp=!1,Hr=!1,Su=0,xe,Au,El,Eu=!1,Ds=Ht("screen"),ey=Ht("hud"),Cu=matchMedia("(pointer:coarse)").matches,ny=[["heart","Zdrav\xED","#ff8271"],["star","D\u016Fv\u011Bra","#ffcf4f"],["energy","V\xFDdr\u017E","#87ebba"],["eye","Ohro\u017Een\xED","#ffa36f"]],Cl=[["Q","rock","Hodit kam\xEDnek","rockCD"],["R","water","Vodn\xED pistole","waterCD"],["X","whistle","Zap\xEDskat","whistleCD"],["F","light","Sv\xEDtilna","flash"],["C","hide","Tich\xE1 ch\u016Fze","crouch"],["G","drone","Dron","drone"]],iy={radio:"Vys\xEDla\u010Dka",fruit:"Ko\u0161\xEDk jablek",kit:"L\xE9k\xE1rni\u010Dka",blanket:"Deka",whistle:"P\xED\u0161\u0165alka",sound:"Reproduktory"},Us=new Wa(16773326,0,45,.48,.61,1.27),bl=new Es(16773553,0);ye.add(Us,Us.target,bl);function pe(n,t){Ht(n).onclick=e=>{e.preventDefault(),_u(),t(),e.currentTarget.blur()}}function up(){Eo={},gi=null,Gr=[0,0],wl=Al=!1,Ht("pad").firstChild.style.transform=""}function Rl(n){Ye=n,up(),Ds.className="",Ds.hidden=n==="game"||n==="movie",Ht("utils").hidden=Ds.hidden,ey.hidden=n!=="game",dr&&(dr.visible=!1),Ht("sceneText").hidden=n!=="movie",n!=="game"&&(document.exitPointerLock?.(),Ht("veil").style.opacity=0)}function ze(n,t,e="minor"){return'<button class="'+e+'" id="'+n+'">'+t+"</button>"}function mr(n,t,e){Rl(n),Ds.innerHTML='<section class="panel '+(n==="map"?"mapPane":"")+'">'+t+"</section>",hp=e}function Xr(){let n=sp();Rl("title"),Hr=!0,Ds.className="cover",Ds.innerHTML='<div id="brand">'+dd()+' GARNATAURUS</div><div class="title"><div class="kicker">P\u0159\xEDb\u011Bhov\xE1 hra</div><h1>Z\xE1chrana <strong>v \xFAdol\xED'+qe("footprint")+'</strong></h1><p>Mod\u0159\xED rapto\u0159i jsou na stop\u011B mal\xE9mu Garnataurovi.<br>Najdi ho a dove\u010F ho zp\xE1tky ke st\xE1du.</p><div class="actions">'+ze("start",qe("play")+(n?"Pokra\u010Dovat":"Za\u010D\xEDt p\u0159\xEDb\u011Bh"),"cta")+ze("help",qe("key")+"Ovl\xE1d\xE1n\xED")+(n?ze("new","Nov\xE1 hra"):"")+'</div></div><div class="foot">'+qe("map")+" Slune\u010Dn\xE9 \xFAdol\xED <i></i> 6 kapitol <i></i> 1 hr\xE1\u010D</div>",pe("start",()=>Lu(n)),pe("help",()=>fp(Xr)),n&&pe("new",()=>ry(Xr))}function Lu(n){Hr=!1,ue.begin(n),Wi()}function ry(n){mr("confirm",'<h2>Nov\xFD p\u0159\xEDb\u011Bh?</h2><p>Nov\xE1 hra p\u0159ep\xED\u0161e posledn\xED ulo\u017Een\xFD postup.</p><div class="actions">'+ze("yes","Za\u010D\xEDt znovu","cta")+ze("back","Zp\u011Bt")+"</div>",n),pe("yes",()=>{bu(),Lu()}),pe("back",n)}function Wi(){Rl("game"),Eu=!0}function Wr(){!ue?.s||Ye==="movie"||(mr("pause",'<div class="kicker">Kapitola '+(fr[ue.s.step]+1)+" / 6</div><h2>"+Ml[fr[ue.s.step]]+"</h2><p>"+ue.data.goal.title+". "+ue.data.goal.hint+'</p><div class="actions">'+ze("resume",qe("play")+"Pokra\u010Dovat","cta")+ze("help","Ovl\xE1d\xE1n\xED")+ze("chart","Mapa")+ze("items","Batoh")+ze("retry","Posledn\xED ulo\u017Een\xED")+ze("menu","Hlavn\xED nab\xEDdka")+"</div><small>"+(ue.data.saved?"Postup se ukl\xE1d\xE1 po ka\u017Ed\xE9m \xFAkolu v tomto prohl\xED\u017Ee\u010Di.":"V tomto prohl\xED\u017Ee\u010Di se postup udr\u017E\xED jen do zav\u0159en\xED hry.")+"</small>",Wi),pe("resume",Wi),pe("help",()=>fp(Wr)),pe("chart",()=>Sl(Wr)),pe("items",()=>Ru(Wr)),pe("menu",Xr),pe("retry",Pu))}function fp(n){mr("help",'<div class="kicker">Ter\xE9nn\xED p\u0159\xEDru\u010Dka</div><h2>Ovl\xE1d\xE1n\xED</h2>'+(Cu?[["Ch\u016Fze a pohled","P\xE1\u010Dka a tah prstem"],["Interakce","Tla\u010D\xEDtko ruky"],["B\u011Bh","Dr\u017E postavi\u010Dku"],["Pou\u017Eit\xED n\xE1stroje","Klepni na ikonu"]]:[["Pohyb a b\u011Bh","W A S D  +  Shift"],["Rozhl\xED\u017Een\xED","Ta\u017Een\xED nebo klik do hry"],["Prozkoumat nebo vz\xEDt","E"],["Kam\xEDnek a vodn\xED pistole","Q  /  R"],["P\u0159ivolat nebo zastavit","X"],["Pl\xED\u017Een\xED a sv\xEDtilna","C  /  F"],["Dron a dalekohled","G  /  dr\u017E Z"],["Mapa, batoh, pauza","M  /  B  /  Esc"]]).map(([e,i])=>'<div class="row">'+e+"<kbd>"+i+"</kbd></div>").join("")+'<p>\u017Dlut\xE1 zna\u010Dka ukazuje cestu. \u010Cerven\xE9 te\u010Dky jsou rapto\u0159i. Kam\xEDnkem je odl\xE1k\xE1\u0161, proudem vody do\u010Dasn\u011B za\u017Eene\u0161. V budov\xE1ch jsi v bezpe\u010D\xED. Dron ovl\xE1d\xE1\u0161 jako ch\u016Fzi, m\xE1 26 sekund na pr\u016Fzkum.</p><p style="font-size:12px">Upraven\xFD ter\xE9n \xA9 <a style="color:var(--mint)" href="https://ags.cuzk.gov.cz/arcgis2/rest/services/dmr5g/ImageServer" target="_blank" rel="noopener">\u010C\xDAZK, DMR 5G</a> \xB7 <a style="color:var(--mint)" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></p>'+ze("back","Zp\u011Bt","cta"),n),pe("back",n)}function Ru(n=Wi){mr("pack",'<div class="kicker">Vybaven\xED na cestu</div><h2>Batoh \xB7 '+ue.s.bag.length+"/6</h2><p>"+(ue.s.bag.map(t=>iy[t]).join(" \xB7 ")||"Najdi vys\xEDla\u010Dku a za\u010Dni p\xE1tr\xE1n\xED.")+"</p>"+Cl.map(([t,e,i])=>'<div class="row">'+qe(e)+" "+i+" <kbd>"+t+"</kbd></div>").join("")+"<p>Vybaven\xED na opasku m\xE1\u0161 v\u017Edy po ruce. Vodn\xED pistole m\xE1 dosah 12 m a po v\xFDst\u0159elu se automaticky dopln\xED.</p>"+ze("back","Zp\u011Bt","cta"),n),pe("back",n)}function dp(n){let t=ue.data;cp(Ht(n?"map":"rad"),n,Tt,Ns,ue.pack,ue.s.step>=3?ue.friend.p:null,ue.goals.map(e=>e.p),t.route,ue.s.step>=8?ue.nets:[])}function Sl(n=Wi){mr("map",'<div class="kicker">'+qe("map")+' Mapa \xFAdol\xED</div><canvas id="map" width="1024" height="1024"></canvas><div class="actions">'+ze("back","Zp\u011Bt","cta")+'<span style="color:#ffcb50">\u25CF C\xEDl</span><span style="color:#ff8974">\u25CF Raptor</span><span style="color:#79edc0">\u25CF Garnataurus</span></div>',n),dp(!0),pe("back",n)}var wu;function sy(n,t){let e=[[0,1,2],[2,0,2,1],[1,0,2,1,0]][n],i=[["sun","Slunce"],["leaf","List"],["water","\u0158eka"]],r=wu={i:n,pattern:e,j:0,finish:t,ready:!1,round:0};mr("puzzle",'<div class="kicker">Str\xE1\u017Ece '+(n+1)+' / 3</div><h2>Sv\u011Bteln\xFD k\xF3d</h2><p id="query">Zapamatuj si po\u0159ad\xED symbol\u016F.</p><div class="puzzle">'+i.map(([o,a],l)=>ze("r"+l,qe(o)+a,"")).join("")+'</div><div class="actions">'+ze("again","P\u0159ehr\xE1t znovu","cta")+ze("back","Zp\u011Bt")+"</div>",Wi);function s(){r.ready=!1,r.j=0,r.round++;let o=r.round;function a(l,c){setTimeout(()=>{Ye==="puzzle"&&wu===r&&r.round===o&&l()},c)}Ht("query").textContent="Zapamatuj si po\u0159ad\xED symbol\u016F.";for(let l=0;l<3;l++)Ht("r"+l).classList.remove("lit");e.forEach((l,c)=>{a(()=>{Ht("r"+l).classList.add("lit"),rn(350+l*130,350+l*130,.56)},450+c*713),a(()=>Ht("r"+l).classList.remove("lit"),962+c*713)}),a(()=>{r.ready=!0,Ht("query").textContent="Te\u010F ty! Zopakuj po\u0159ad\xED. 0 / "+e.length},430+e.length*713)}for(let o=0;o<3;o++)pe("r"+o,()=>{if(r.ready){if(o!==e[r.j]){r.ready=!1,pn("bad"),Ht("query").textContent="Zkus to znovu. Sleduj sv\u011Btla.";let a=r.round;setTimeout(()=>{wu===r&&Ye==="puzzle"&&a===r.round&&s()},1030);return}r.j++,rn(350+o*130,350+o*130,.42),Ht("query").textContent="Spr\xE1vn\u011B! "+r.j+" / "+e.length,r.j===e.length&&(Wi(),t(n))}});pe("again",s),pe("back",Wi),s()}function Pu(){ue.retry(),Wi()}function oy(n){mr("loss",'<div class="kicker">Zp\xE1tky do bezpe\u010D\xED</div><h2>Dal\u0161\xED pokus</h2><p>'+n+'</p><div class="actions">'+ze("retry","Od posledn\xEDho \xFAkolu","cta")+ze("menu","Hlavn\xED nab\xEDdka")+"</div>",Pu),pe("retry",Pu),pe("menu",Xr)}function ay(n){mr("win",'<div class="kicker">'+qe("star")+" 6 / 6 kapitol</div><h2>\xDAdol\xED je v bezpe\u010D\xED!</h2><p>Garnataurus na\u0161el sv\xE9 st\xE1do. Kdy\u017E se Kobalt p\u0159ibl\xED\u017Eil, mali\u010Dk\xFD se postavil mezi v\xE1s. Zachr\xE1nili jste jeden druh\xE9ho.</p><p>\u010Cas v\xFDpravy  \xB7  "+Math.floor(n/60)+" min "+Math.floor(n%60)+' s</p><div class="actions">'+ze("retry","Hr\xE1t znovu","cta")+ze("menu","Hlavn\xED nab\xEDdka")+"</div>",Xr),pe("menu",Xr),pe("retry",()=>Lu())}function pp(n,t=2.3){Ht("notice").hidden=!1,Ht("notice").textContent=n,Iu=bn+t}function ly(n,t=6){Ht("talk").hidden=!1,Ht("talk").innerHTML="<b>"+qe("radio")+" Kl\xE1ra  \xB7  vys\xEDla\u010Dka</b>"+n,Tl=bn+t,rn(923,1186,.129,.072,.15)}var cy={note:pp,say:ly,puzzle:sy,win:ay,loss:oy,clear(){Tl=Iu=0,xe=null},scene(n){Rl("movie"),Ht("sceneText").textContent=n},face(n,t){Ns=n,Ao=t},yaw:()=>Ns,pitch:()=>Ao};function hy(){for(let e of document.querySelectorAll("[data-icon]"))e.innerHTML=qe(e.dataset.icon);Ht("sound").onclick=()=>_u(!0),Ht("full").onclick=async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{}},Ht("btm").innerHTML=ny.map(([e,i,r],s)=>'<div class="stat" style="color:'+r+'">'+qe(e)+"<label>"+i+'</label><i><em id="bar'+s+'"></em></i></div>').join(""),Ht("tools").innerHTML=Cl.map(([e,i,r])=>'<button class="tool" aria-label="'+r+'" title="'+r+'" id="tool'+e+'"><kbd>'+e+"</kbd>"+qe(i)+"<small></small></button>").join("");for(let[e]of Cl)pe("tool"+e,()=>ue.gear(e));pe("pause",Wr),pe("mapKey",()=>Sl()),pe("radar",()=>Sl()),pe("pack",()=>Ru()),pe("use",()=>ue.use()),pe("prompt",()=>ue.use()),onkeydown=e=>{if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;let i=e.code;if(["Space","ArrowUp","ArrowDown","ArrowRight","ArrowLeft"].includes(i)&&e.preventDefault(),Ye==="title"){i==="Enter"&&Ht("start").click();return}if(Ye!=="game"){if(Ye==="movie"||Ye==="loading")return;(i==="Escape"||Ye==="map"&&i==="KeyM"||Ye==="pack"&&i==="KeyB"||i==="KeyP"&&Ye==="pause")&&hp?.(),Ye==="puzzle"&&/^Digit[123]$/.test(i)&&Ht("r"+(+i.at(-1)-1)).click();return}Eo[i]=!0,(i==="KeyE"||i==="Space")&&ue.use(),i==="KeyM"&&Sl(),i==="KeyB"&&Ru(),(i==="Escape"||i==="KeyP")&&Wr(),/^Key[QRXFCG]$/.test(i)&&ue.gear(i.slice(-1))},onkeyup=e=>Eo[e.code]=!1,onblur=()=>{up(),Ye==="game"&&Wr()};function n(e,i){let r=Al?98e-5:.0032;xe?(Au-=e*r,El=te(El-i*r,-1.56,.32)):(Ns-=e*r,Ao=te(Ao-i*r,-1.48,1.48))}Vr.onpointerdown=e=>{Ye!=="game"||document.pointerLockElement||e.button!==0||(gi={id:e.pointerId,x:e.clientX,y:e.clientY,len:0},Vr.setPointerCapture(e.pointerId))},Vr.onpointermove=e=>{if(gi?.id!==e.pointerId||Ye!=="game")return;let i=e.clientX-gi.x,r=e.clientY-gi.y;gi.len+=Math.hypot(i,r),gi.x=e.clientX,gi.y=e.clientY,n(i,r)},Vr.onpointerup=e=>{e.pointerType==="mouse"&&gi?.len<4&&Vr.requestPointerLock?.()?.catch(()=>pp("Rozhl\xED\u017Eej se ta\u017Een\xEDm my\u0161i.")),gi=null},document.onpointerlockchange=()=>{gi=null,!document.pointerLockElement&&Ye==="game"&&lp&&Wr(),lp=!!document.pointerLockElement},document.onmousemove=e=>{document.pointerLockElement&&Ye==="game"&&n(e.movementX*.72,e.movementY*.72)};let t=Ht("pad");t.onpointerdown=e=>{t.setPointerCapture(e.pointerId),t.onpointermove(e)},t.onpointermove=e=>{if(!t.hasPointerCapture(e.pointerId))return;let i=t.getBoundingClientRect(),r=e.clientX-i.left-52,s=e.clientY-i.top-52,o=Math.max(34,Math.hypot(r,s));Gr=[r/o,-s/o],t.firstChild.style.transform="translate("+Gr[0]*32+"px,"+-Gr[1]*32+"px)"},t.onlostpointercapture=()=>{Gr=[0,0],t.firstChild.style.transform=""},Ht("run").onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId),wl=!0},Ht("run").onlostpointercapture=()=>wl=!1}var Tu=0;function uy(n){let t=ue.data,e=ue.s,i=t.goal,r=fr[e.step],s=Ht("guide");Ht("talk").hidden=bn>Tl,Ht("notice").hidden=bn>Iu,Ht("veil").style.opacity=t.danger*.79;let o=t.aim.clone();o.y=t.near?i.p.y+.59:hl(o.x,o.z)+1.2;let a=o.clone().project(Mn),l=a.z>1||Math.abs(a.x)>.88,c=a.z>1?Math.sign(a.x)*-1:a.x;if(s.style.left=50+te(c,-.89,.89)*50+"%",s.style.top=50-te(a.z>1?0:a.y,innerWidth<630&&bn<Tl?-.04:-.35,.37)*50+"%",s.hidden=t.near&&!xe||dn!==0,Tu-=n,Tu>0&&!Eu)return;Tu=.089,Eu=!1;let h={4:e.bag.length-1+"/3",8:e.nets.length+"/2",12:e.runes.length+"/3"}[e.step]||"";Ht("chapter").textContent="0"+(r+1)+" / 06   \xB7   "+Ml[r],Ht("task").textContent=i.title+(h?"   "+h:""),Ht("hint").textContent=dn?"Vra\u0165 se po schodech do p\u0159\xEDzem\xED.":t.action?"Ustup od s\xEDt\u011B a po\u010Dkej na raptora.":i.hint,Ht("pack").innerHTML=qe("bag")+e.bag.length+" / 6",[t.health,t.trust,t.stamina,t.danger*100].forEach((f,g)=>Ht("bar"+g).style.width=Math.max(0,f)+"%"),s.innerHTML="<span>"+qe(e.step<3?"footprint":"flag")+"</span><b>"+Math.ceil(oe(Tt,i.p))+" m</b>"+(l?'<i style="'+(c<0?"right":"left")+':100%">'+(c<0?"\u25C0":"\u25B6")+"</i>":"");let d=Ht("prompt");d.hidden=xe||!t.near||!!t.action&&t.action.idx===i.idx,d.hidden||(d.innerHTML=(Cu?qe("hand"):"<kbd>E</kbd>")+i.act);for(let[f,g,x,p]of Cl){let m=Ht("tool"+f),y=typeof t[p]=="number"&&t[p]>0;m.classList.toggle("on",t[p]===!0),m.classList.toggle("wait",y),m.lastChild.textContent=y?Math.ceil(t[p]):""}Ht("drone").hidden=!xe,xe&&(Ht("drone").textContent="Dron  \xB7  "+Math.ceil(t.flight)+" s"+(Cu?"":"  \xB7  G pro n\xE1vrat")),dp(!1)}function fy(n){let t=(...d)=>+d.some(f=>Eo[f]),e=t("KeyD","ArrowRight")-t("KeyA","ArrowLeft")+Gr[0],i=t("KeyW","ArrowUp")-t("KeyS","ArrowDown")+Gr[1],r=ue.data;r.drone&&!xe&&(Au=Ns,El=-.89,xe=Tt.clone(),xe.y+=27),r.drone||(xe=null),Al=!!Eo.KeyZ;let s=xe?13.5:r.crouch?1.88:cl?2.54:4.29,o=!xe&&!r.crouch&&!r.exhaust&&(wl||t("ShiftLeft","ShiftRight")),a=s*(o?1.95:1)*n/Math.max(1,Math.hypot(e,i)),l=xe?Au:Ns,c=(Math.cos(l)*e-Math.sin(l)*i)*a,h=(-Math.sin(l)*e-Math.cos(l)*i)*a;if(xe)xe.x=te(xe.x+c,-143,182),xe.z=te(xe.z+h,-142,160);else if(e||i){let d=Math.max(1,Math.ceil(a/.071));for(let f=0;f<d;f++)Wd(c/d,h/d);Su-=Math.hypot(c,h),Su<=0&&(rn(264,91,.144,r.crouch?.013:.049,0,"noise"),Su=o?1.751:1.55)}if(Tt.y=hl(Tt.x,Tt.z)+(r.crouch?1.066:1.62),ue.update(n,bn,!!(e||i)&&!xe,o),Ye!=="game")return;let u=Tt.clone();if(xe&&Tt.copy(xe),Mn.rotation.set(xe?El:Ao,l,0,"YXZ"),mp(Al?25:innerWidth<630?83:72),dr.visible=!xe&&r.waterCD>1.3,dr.visible){let d=te((r.waterCD-1.3)*3,0,1);dr.position.set(.19,-.18-(1-d)*.47,-.418+Math.max(0,r.splash)*.12),dr.rotation.set(.15+Math.max(0,r.splash)*.3,.24,-.11)}Us.intensity=r.flash&&!xe?31:0,Us.position.copy(Tt),Us.target.position.copy(Mn.getWorldDirection(new Ot).add(Tt)),pr.visible=!cl&&!xe&&r.night>.51,pr.position.copy(Tt),pr.position.y+=Math.sin(bn)*.41,pr.rotation.y=bn*.029,du(bn,r.night,r.flash,!!xe),Tt.copy(u),uy(n)}function mp(n){Mn.fov!==n&&(Mn.fov=n,Mn.updateProjectionMatrix())}function gp(n){requestAnimationFrame(gp);let t=Math.min(.09,(n-ap)/1e3||.016);if(ap=n,Ye==="game")bn+=t,bl.intensity=0,fy(t);else if(Hr||Ye==="movie"){bn+=t,Us.intensity=0;let e=innerWidth/innerHeight<.91,[i,r]=Hr?ue.cover(bn,t,e):ue.finale(bn,t);mp(Hr?e?66:Math.max(44,69/Mn.aspect):49),Tt.copy(i),Mn.lookAt(r),bl.position.set(6,5,-4),bl.intensity=Hr?1.13:1.41,pr.position.copy(i),pr.visible=!0,pr.rotation.y=bn*.03,du(bn,Hr?.085:.7)}}async function dy(){Ht("load").innerHTML=qe("footprint")+"P\u0159ipravuji Slune\u010Dn\xE9 \xFAdol\xED\u2026",await qd(),Ht("load").innerHTML=qe("footprint")+"Hled\xE1m dinosau\u0159\xED stopy\u2026",await new Promise(n=>setTimeout(n,1)),ye.add(Mn),dr=ip(Mn),dr.visible=!1,ue=op(cy),cp=rp(),pr=np(ye),hy(),Xr(),gp(performance.now()),Ht("load").hidden=!0}dy().catch(n=>{console.error(n),Ht("load").textContent="Hra se nena\u010Detla. "+n.message});})();
