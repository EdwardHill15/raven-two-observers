import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), {min,max,sin,cos,exp,PI,floor}=Math;
const clamp=(x,a=0,b=1)=>min(b,max(a,x)), ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}, mix=(a,b,k)=>a+(b-a)*k;
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
// ---------------------------------------------------------------- data written by R
const D=window.RTC, un=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0));
const OB=['A','B'].map(k=>{const o=D.obs[k];return{k,off:o.off,on:o.on,n:o.off.length,d:o.thickness,q:un(o.q),X:new Int16Array(un(o.pose).buffer)}});
const T=D.T,NF=OB[0].X.length/33;
const poseAt=(b,t,o)=>{const f=clamp(t*D.pose_fps,0,NF-1.001),i=floor(f),k=f-i;for(let j=0;j<33;j++)o[j]=mix(b.X[i*33+j],b.X[(i+1)*33+j],k)/1000;return o};
const qAt=(b,t)=>{const f=clamp(t*D.q_fps,0,b.q.length-1.001),i=floor(f);return mix(b.q[i],b.q[i+1],f-i)/255};
// percepts let go up to t, with a fraction for the one in progress; and back
const uOf=(b,t)=>{let lo=0,hi=b.n;while(lo<hi){const m=(lo+hi)>>1;b.off[m]<=t?lo=m+1:hi=m}const p=lo?b.off[lo-1]:0,e=lo<b.n?b.off[lo]:T;return lo+(lo<b.n?clamp((t-p)/(e-p)):0)};
const tOf=(b,u)=>{if(u>=b.n)return b.off[b.n-1];const i=floor(u),p=i?b.off[i-1]:0;return mix(p,b.off[i],u-i)};
// ---------------------------------------------------------------- stage
const REC=location.hash.includes('rec');
const R=new THREE.WebGLRenderer({antialias:!REC,preserveDrawingBuffer:true,powerPreference:'high-performance'});

R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(38,1,.05,600);

const XF=-46,XC=0,XM=80,mind=new THREE.Group();mind.position.x=XM;S.add(mind);
const G=`float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return .5*n3(p)+.25*n3(p*2.1)+.125*n3(p*4.3)+.0625*n3(p*8.7);}`;
// sky: dark void around field and connectome, dawn inside the mindspace
const sky=new THREE.Mesh(new THREE.SphereGeometry(300,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{m:{value:0},t:{value:0}},
 vertexShader:`varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:G+`varying vec3 d;uniform float m,t;void main(){vec3 n=normalize(d);float y=n.y;
 vec3 v=mix(vec3(.006,.010,.022),vec3(.012,.022,.045),exp(-y*y*9.));
 vec3 w=mix(vec3(.80,.50,.30),vec3(.30,.36,.46),smoothstep(-.02,.30,y));w=mix(w,vec3(.045,.085,.17),smoothstep(.2,.9,y));w=mix(w,vec3(.10,.12,.17),smoothstep(0.,-.35,y));
 vec3 sd=normalize(vec3(.55,.10,-.83));float s=max(dot(n,sd),0.);w+=vec3(1.,.62,.32)*(pow(s,10.)*.38+pow(s,220.)*1.1);
 float c=fb(vec3(n.x*3.,n.y*9.,n.z*3.)+vec3(t*.02,0,0));c=smoothstep(.44,.72,c)*smoothstep(-.12,.12,y);w=mix(w,w*.62+vec3(.22,.17,.15),c*.55);
 gl_FragColor=vec4(mix(v,w*.72,m),1.);}`}));S.add(sky);
const sun=new THREE.DirectionalLight(0xffd2a0,3.4);sun.position.set(55,14,-83);S.add(sun);S.add(sun.target);
const fill=new THREE.DirectionalLight(0x86a8e0,1.5);fill.position.set(-40,60,50);S.add(fill);
S.add(new THREE.HemisphereLight(0x9db6e6,0x55433a,1.0));
{const e=new THREE.Scene();const m=sky.material.clone();m.uniforms.m.value=1;e.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,24),m));const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(e,.02).texture;S.environmentIntensity=.8}
const dot=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.35,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
// ---------------------------------------------------------------- 3. mindspace: a constructed three-dimensional continuum
{const L=[],s=4,n=7;for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){for(let k=-n;k<n;k++){L.push(i*s,j*s,k*s,i*s,j*s,(k+1)*s,k*s,j*s,i*s,(k+1)*s,j*s,i*s,i*s,k*s,j*s,i*s,(k+1)*s,j*s)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(L,3));const m=new THREE.LineSegments(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`varying float d;varying vec3 w;void main(){vec4 q=modelViewMatrix*vec4(position,1.);d=-q.z;w=position;gl_Position=projectionMatrix*q;}`,fragmentShader:`varying float d;varying vec3 w;void main(){float e=smoothstep(28.,12.,length(w));gl_FragColor=vec4(.95,.86,.74,.13*e*smoothstep(2.5,8.,d)*smoothstep(42.,12.,d));}`}));m.position.set(2,2,2);mind.add(m)}
const motes=(()=>{const n=1500,p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=(rnd()-.5)*(i%3==1?18:34);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.Points(g,new THREE.PointsMaterial({color:0xffe6c4,size:.045,map:dot,transparent:true,opacity:.5,depthWrite:false}));mind.add(m);return m})();
// ---- the raven: every feather is hung on the skeleton that the phase relations specify
const barb=(()=>{const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,256,64);for(let i=-20;i<140;i++){x.strokeStyle=i%2?'#9a9a9a':'#666';x.lineWidth=1.3;x.beginPath();x.moveTo(i*2.4,32);x.lineTo(i*2.4+26,0);x.moveTo(i*2.4,32);x.lineTo(i*2.4+26,64);x.stroke()}x.fillStyle='#fff';x.fillRect(0,30,256,4);const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t})();
const du={d:{value:0},t:{value:0}};
const mat=(o,bump)=>{const m=new THREE.MeshPhysicalMaterial({color:0x0c0e15,roughness:.42,metalness:.12,sheen:1,sheenColor:new THREE.Color(0x2c3f86),sheenRoughness:.35,clearcoat:.35,clearcoatRoughness:.38,side:THREE.DoubleSide,...(bump?{bumpMap:barb,bumpScale:1.6}:{}),...o});
 m.onBeforeCompile=s=>{s.uniforms.uD=du.d;s.uniforms.uT=du.t;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>',`#include <project_vertex>
 vec4 wq=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 wq=instanceMatrix*wq;
 #endif
 vW=wq.xyz;`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform float uD,uT;'+G).replace('#include <clipping_planes_fragment>','float nz=fb(vW*15.)/.94;if(nz<uD)discard;').replace('#include <opaque_fragment>','float ed=smoothstep(.10,.0,nz-uD)*step(.001,uD);outgoingLight+=vec3(1.7,.85,.3)*ed;\n#include <opaque_fragment>')};return m};
function featherGeo(){const n=12,p=[],u=[],ix=[];for(let i=0;i<=n;i++){const s=i/n,w=.5*Math.pow(clamp(s/.10+.18),.6)*Math.sqrt(clamp(1-Math.pow(s,5)));for(const k of[-1,-.5,0,.5,1]){p.push(s,.035*sin(PI*s)-.05*s*s-.018*k*k,k*w);u.push(s,(k*w+.5))}}
 for(let i=0;i<n;i++)for(let k=0;k<4;k++){const a=i*5+k;ix.push(a,a+1,a+5,a+1,a+6,a+5)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g}
const raven=new THREE.Group();mind.add(raven);
const prof=[[.672,-.038,.003,.003],[.655,-.018,.013,.010],[.615,.004,.026,.017],[.565,.016,.035,.024],[.515,.024,.043,.032],[.49,.030,.057,.050],[.45,.042,.074,.064],[.40,.047,.082,.070],[.34,.040,.083,.072],[.27,.022,.086,.077],[.19,.004,.100,.092],[.09,-.012,.119,.110],[-.02,-.018,.124,.116],[-.13,-.012,.111,.103],[-.24,.0,.085,.080],[-.34,.008,.056,.058],[-.44,.010,.030,.045],[-.50,.010,.004,.02]];
const RS=22,bodyG=new THREE.BufferGeometry();{const p=[],c=[],ix=[];prof.forEach(([x,y,h,w],i)=>{for(let j=0;j<=RS;j++){const a=j/RS*2*PI;p.push(x,y+h*sin(a)*(sin(a)<0&&x>.2&&x<.36?1.13:1),w*cos(a));const k=x>.50?[.020,.022,.027]:[.0045,.005,.008];c.push(...k)}});for(let i=0;i<prof.length-1;i++)for(let j=0;j<RS;j++){const a=i*(RS+1)+j,b=a+RS+1;ix.push(a,a+1,b,a+1,b+1,b)}
 bodyG.setAttribute('position',new THREE.Float32BufferAttribute(p,3));bodyG.setAttribute('color',new THREE.Float32BufferAttribute(c,3));bodyG.setIndex(ix);bodyG.computeVertexNormals()}
const body=new THREE.Mesh(bodyG,mat({color:0xffffff,vertexColors:true}));raven.add(body);
const eyes=[1,-1].map(s=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.0125,14,10),new THREE.MeshPhysicalMaterial({color:0x050302,roughness:.04,clearcoat:1}));e.position.set(.462,.060,s*.0585);body.add(e);return e});
// feather table: [kind, side, index fraction ...]
const F=[];const add=(k,s,i,n,o)=>F.push({k,s,i,u:n>1?i/(n-1):0,...o});
const Lp=[.50,.585,.62,.615,.57,.51,.46,.42,.385,.36];
for(const s of[-1,1]){for(let i=0;i<10;i++)add('prim',s,i,10,{L:Lp[i],w:.074+.002*i,y:-.004*i});for(let i=0;i<12;i++)add('sec',s,i,12,{L:.34-.02*Math.abs(i/11-.4),w:.085,y:-.045-.002*i});for(let i=0;i<8;i++)add('ter',s,i,8,{L:.33-.05*(i/7),w:.10,y:-.004-.002*i});
 for(const[y,L,w,n]of[[.010,.20,.075,13],[.018,.135,.062,15],[.025,.085,.052,17]]){for(let i=0;i<n;i++)add('cov',s,i,n,{L,w,y:y-.0006*i,top:1})}
 for(let i=0;i<13;i++)add('cov',s,i,13,{L:.17,w:.08,y:-.052-.0006*i,top:0});for(let i=0;i<9;i++)add('pcov',s,i,9,{L:.21-.008*i,w:.05,y:.010-.001*i});for(let i=0;i<9;i++)add('scap',s,i,9,{L:.20,w:.075,y:.03})}
for(let i=0;i<12;i++)add('tail',0,i,12,{w:.075});
for(let i=0;i<560;i++){const x=.42-.86*Math.pow(rnd(),.9),a=rnd()*2*PI;add('bod',0,i,560,{x,a,L:.075+.05*rnd(),w:.045})}
const feath=new THREE.InstancedMesh(featherGeo(),mat({},true),F.length);feath.frustumCulled=false;raven.add(feath);
const armG=new THREE.CylinderGeometry(1,1,1,12,1),arms=new THREE.InstancedMesh(armG,mat({}),8);arms.frustumCulled=false;raven.add(arms);
const Mx=F.map(()=>new THREE.Matrix4()),fr={f:V(),u:V(),r:V(),p:V()};
const profAt=x=>{for(let i=1;i<prof.length;i++)if(x>=prof[i][0]){const a=prof[i-1],b=prof[i],k=(a[0]-x)/(a[0]-b[0]);return[mix(a[1],b[1],k),mix(a[2],b[2],k),mix(a[3],b[3],k)]}return[0,.03,.03]};
// interpolation shortens bones; restore their lengths
const fix=o=>{const c=Array.from(o),d=V();for(const[a,b,L]of[[3,4,.34],[4,5,.40],[5,6,.62],[7,8,.34],[8,9,.40],[9,10,.62]]){d.set(c[3*b]-c[3*a],c[3*b+1]-c[3*a+1],c[3*b+2]-c[3*a+2]).setLength(L);o[3*b]=o[3*a]+d.x;o[3*b+1]=o[3*a+1]+d.y;o[3*b+2]=o[3*a+2]+d.z}};
const M=new THREE.Matrix4(),q3=new THREE.Quaternion();
function setRaven(o){fix(o);const p=i=>V(o[3*i],o[3*i+1],o[3*i+2]);const beak=p(1),tail=p(2);
 fr.p.copy(p(0));fr.f.copy(beak).sub(tail).normalize();fr.r.copy(p(7)).sub(p(3));fr.r.addScaledVector(fr.f,-fr.r.dot(fr.f)).normalize();fr.u.crossVectors(fr.r,fr.f);
 body.matrixAutoUpdate=false;body.matrix.makeBasis(fr.f,fr.u,fr.r).setPosition(fr.p);body.matrixWorldNeedsUpdate=true;
 const loc=(x,y,z)=>V().copy(fr.p).addScaledVector(fr.f,x).addScaledVector(fr.u,y).addScaledVector(fr.r,z),dirL=(x,y,z)=>V().addScaledVector(fr.f,x).addScaledVector(fr.u,y).addScaledVector(fr.r,z).normalize();
 const J={};for(const[s,b]of[[-1,3],[1,7]]){const k=[0,1,2,3].map(i=>p(b+i).add(fr.p));const h=k[3].clone().sub(k[2]).normalize(),nrm=(d,l)=>{const a=fr.f.clone().negate();a.addScaledVector(d,-a.dot(d)).normalize();const n=V().crossVectors(d,a).multiplyScalar(-s);if(n.dot(fr.u)<0&&l)n.negate();return[a,n]};
  const d1=k[1].clone().sub(k[0]).normalize(),d2=k[2].clone().sub(k[1]).normalize();J[s]={k,h,d1,d2,B1:nrm(d1),B2:nrm(d2),B3:nrm(h)};}
 const put=(m,b,d,n,L,w)=>{const z=V().crossVectors(d,n).normalize();const y=V().crossVectors(z,d);m.makeBasis(d.clone().multiplyScalar(L),y.multiplyScalar(L),z.multiplyScalar(w)).setPosition(b)};
 F.forEach((e,i)=>{const m=Mx[i];if(e.s&&e.k!='scap'){const j=J[e.s];let b,d,n,L=e.L;
   if(e.k=='prim'||e.k=='pcov'){const[a,nn]=j.B3;n=nn;b=j.k[2].clone().addScaledVector(j.h,.155*(1-e.u)-.005);const t=(e.k=='prim'?.03:.12)+1.42*Math.pow(e.u,1.15);d=j.h.clone().multiplyScalar(cos(t)).addScaledVector(a,sin(t));if(e.k=='prim')d.addScaledVector(n,.10*(1-e.u))}
   else if(e.k=='sec'){const u=e.u;b=j.k[2].clone().lerp(j.k[1],u);const[a2,n2]=j.B2,[a3,n3]=j.B3;n=n2.clone().lerp(n3,.35*(1-u)).normalize();d=a2.clone().addScaledVector(j.d2,.16*(1-u))}
   else if(e.k=='ter'){b=j.k[1].clone().lerp(j.k[0],e.u);n=j.B1[1].clone().lerp(j.B2[1],.5*(1-e.u)).normalize();d=j.B1[0].clone().addScaledVector(j.d1,-.05)}
   else{const u=e.u*2.15;let s0,s1,B;if(u<1){s0=j.k[0];s1=j.k[1];B=j.B1}else if(u<2){s0=j.k[1];s1=j.k[2];B=j.B2}else{s0=j.k[2];s1=j.k[2].clone().addScaledVector(j.h,1);B=j.B3}const v=u<1?u:u<2?u-1:u-2;b=s0.clone().lerp(s1,v);n=B[1].clone();d=B[0].clone().addScaledVector(u<1?j.d1:j.d2,.12)}
   d.normalize();b=b.clone().addScaledVector(n,e.y+(e.top?.012:0)).addScaledVector(d,-.02);put(m,b,d,n,L,e.w)}
  else if(e.k=='scap'){put(m,loc(.12-.028*e.i,.095-.004*e.i+.002*(e.i%3),e.s*(.045+.012*(e.i%4))),dirL(-1,-.08,e.s*.22),dirL(.05,1,e.s*.35),e.L,e.w)}
  else if(e.k=='tail'){const v=e.u*2-1;put(m,loc(-.33,.006-.010*Math.abs(v)*1+.0015*e.i,.035*v),dirL(-1,-.02,.40*v),dirL(0,1,.10*v),.45-.13*Math.abs(v)**1.3,e.w)}
  else{const[y,h,w]=profAt(e.x),c=cos(e.a),s=sin(e.a);put(m,loc(e.x,y+h*s*1.0,w*c),dirL(-1,.10*s,.10*c),dirL(.0,s/h,c/w),e.L,e.w)}
  feath.setMatrixAt(i,m)});feath.instanceMatrix.needsUpdate=true;
 let ai=0;for(const s of[-1,1]){const j=J[s],t=j.k[2].clone().addScaledVector(j.h,.17);for(const[a,b,r]of[[j.k[0],j.k[1],.034],[j.k[1],j.k[2],.025],[j.k[2],t,.016],[loc(.1,.03,s*.03),j.k[0],.05]]){const d=b.clone().sub(a),l=d.length();q3.setFromUnitVectors(V(0,1,0),d.normalize());M.compose(a.clone().lerp(b,.5),q3,V(r,l*1.06,r));arms.setMatrixAt(ai++,M)}}arms.instanceMatrix.needsUpdate=true}
// condensation: resonance that gathers into the form and scatters at release
const NC=11000,cs=[],cP=new Float32Array(NC*3),cA=new Float32Array(NC*4);{const big=F.map((e,i)=>i).filter(i=>F[i].k!='bod'&&F[i].k!='cov');for(let i=0;i<NC;i++){const b=rnd()<.24;cs.push(b?{b:1,x:.66-1.1*rnd(),a:rnd()*2*PI}:{i:big[floor(rnd()*big.length)],x:.08+.88*rnd(),z:(rnd()-.5)*.8});const y=2*rnd()-1,a=rnd()*2*PI,r=Math.sqrt(1-y*y);cA.set([cos(a)*r,y,sin(a)*r,rnd()],4*i)}}
const cG=new THREE.BufferGeometry();cG.setAttribute('position',new THREE.BufferAttribute(cP,3));cG.setAttribute('r',new THREE.BufferAttribute(cA,4));
const cu={s:{value:0},o:{value:0},t:{value:0},px:{value:1}};
const cloud=new THREE.Points(cG,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:cu,vertexShader:G+`attribute vec4 r;uniform float s,t,px;varying float a,w;void main(){w=r.w;vec3 p=position;float k=s*(.25+r.w*r.w*1.5);p+=r.xyz*k*1.15;p+=s*.55*vec3(sin(p.y*2.4+t*.9+r.w*6.),cos(p.z*2.1+t*.8),sin(p.x*2.3-t*.7));a=.55+.45*r.w;vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=px*(.7+r.w)*7./max(.8,-q.z);}`,
 fragmentShader:`varying float a,w;uniform float o;void main(){float k=smoothstep(.5,.15,length(gl_PointCoord-.5));vec3 c=w>.72?vec3(1.5,.80,.34):vec3(.012,.014,.028);gl_FragColor=vec4(c,k*a*o);}`}));cloud.frustumCulled=false;raven.add(cloud);
function setCloud(){const v=V();for(let i=0;i<NC;i++){const c=cs[i];if(c.b){const[y,h,w]=profAt(c.x);v.set(c.x,y+h*sin(c.a),w*cos(c.a)).applyMatrix4(body.matrix)}else v.set(c.x,0,c.z).applyMatrix4(Mx[c.i]);cP[3*i]=v.x;cP[3*i+1]=v.y;cP[3*i+2]=v.z}cG.attributes.position.needsUpdate=true}
// ---------------------------------------------------------------- post: one renderer, two panels
const comp=new EffectComposer(R,new THREE.WebGLRenderTarget(8,8,{type:THREE.HalfFloatType,samples:4}));comp.addPass(new RenderPass(S,cam));const bloom=new UnrealBloomPass(new THREE.Vector2(640,360),.16,.55,.92);comp.addPass(bloom);comp.addPass(new OutputPass());
sky.material.uniforms.m.value=1;
const $=i=>document.getElementById(i),PN=['pa','pb'].map(i=>{const e=$(i);return{e,c:e.querySelector('.v'),h:e.querySelector('.h'),n:e.querySelector('.n'),s:e.querySelector('.s'),x:e.querySelector('.x')}});
let W=0,H=0,pr=1,vis=true;addEventListener('message',e=>{if(e.data&&typeof e.data.visible=='boolean')vis=e.data.visible});if(parent!==window)parent.postMessage({film:1},'*');
function size(){pr=REC?1:min(devicePixelRatio,1.75);W=PN[0].e.clientWidth;H=PN[0].e.clientHeight;R.setPixelRatio(pr);comp.setPixelRatio(pr);R.setSize(W,H,false);comp.setSize(W,H);cam.aspect=W/H;cam.fov=22;cam.updateProjectionMatrix();cu.px.value=H*pr/720*2.6;
 for(const p of PN)for(const c of[p.c,p.h]){c.width=W*pr;c.height=H*pr}const g=$('graph');g.width=g.clientWidth*pr;g.height=g.clientHeight*pr}
// ---------------------------------------------------------------- the film: what each observer's panel shows at film second f
const NA=OB[0].n,NB=OB[1].n,lam=NB/NA,SL=8,SR=1/15; // slow stretch starts at SL
const SEG=[['clock',0,23],['slow',23,41],['count',41,73],['byA',73,84],['byB',84,95],['alone',95,107]],FILM=107;
const RATE=NA/30;
function state(f){let s=SEG.find(s=>f<s[2])||SEG[SEG.length-1];const m=s[0],g=f-s[1];let t=[0,0];
 if(m=='clock'||m=='alone')t=[0,0].fill(clamp(g-(m=='alone'?-6:1.5),0,T));
 else if(m=='slow')t=[0,0].fill(SL+g*SR);
 else{const u=m=='count'?max(0,g-1)*RATE:m=='byA'?uOf(OB[0],max(0,g-.7)):uOf(OB[1],max(0,g-.7));t=OB.map(b=>tOf(b,u))}
 return{m,g,t,done:OB.map((b,i)=>m!='slow'&&t[i]>=b.off[b.n-1]-1e-6)}}
const fmt=(x,d=2)=>x.toFixed(d);
const TX={en:{title:'One raven, two observers: from the thickness of percepts to the relativity of duration',obs:['Observer A','Observer B'],thin:['thin percepts','thick percepts'],pc:'percepts',over:'the flight is over',
 play:'Play',pause:'Pause',seek:'Position in the film',b:{film:'Film',clock:'Clock',slow:'Slow',count:'Percept by percept',byA:'Measured by A',byB:'Measured by B'},ax:['clock time (s)','percepts'],
 cap:{clock0:['One raven, two observers','They stand side by side and look at the same bird. The panels show what each of them sees.'],
 clock:['On the clock',`The flight takes 20 seconds. For A it becomes ${NA} percepts, for B ${NB}. The strip below each bird shows them: every stroke is one percept.`],
 slow:['Fifteen times slower','A percept forms, is held and is let go. Each is itself a stretch of flight and not a still. In B’s percepts the wings move about twice as far.'],
 count:['Percept by percept','Now each percept takes equally long in the film. For B the raven crosses fast. For A the same flight is finer and slower. The film lends them a common measure that neither of them has.'],
 byA:['Measured by A',`A’s percepts are the unit. For A, the raven of B goes ${fmt(1/lam)} times as fast.`,`T<sub>A</sub> = (1/λ) T<sub>B</sub>,&ensp;1/λ = ${fmt(1/lam)}`],
 byB:['Measured by B',`B’s percepts are the unit. For B, the raven of A goes ${fmt(lam)} times as fast. Same rule, roles exchanged. Neither unit is the true one.`,`T<sub>B</sub> = λ T<sub>A</sub>,&ensp;λ = ${fmt(lam)}`],
 alone:['What each of them lives','One raven, at one pace. For A it is not slow and for B it is not fast. It is simply how the raven flies. Nobody sees both panels, except you.']}},
 nl:{title:'Eén raaf, twee observatoren: van de dikte van percepts naar de relativiteit van duur',obs:['Observator A','Observator B'],thin:['dunne percepts','dikke percepts'],pc:'percepts',over:'de vlucht is voorbij',
 play:'Afspelen',pause:'Pauze',seek:'Plaats in de film',b:{film:'Film',clock:'Klok',slow:'Vertraagd',count:'Percept voor percept',byA:'Gemeten met A',byB:'Gemeten met B'},ax:['kloktijd (s)','percepts'],
 cap:{clock0:['Eén raaf, twee observatoren','Ze staan stil naast elkaar en kijken naar dezelfde vogel. De panelen tonen wat ieder van hen ziet.'],
 clock:['Op de klok',`De vlucht duurt 20 seconden. Voor A worden dat ${NA} percepts, voor B ${NB}. De strook onder elke vogel toont ze: elk streepje is één percept.`],
 slow:['Vijftien keer vertraagd','Een percept vormt zich, houdt aan en laat los. Elk percept is zelf een stuk vlucht en geen stilstaand beeld. In B’s percepts bewegen de vleugels ongeveer twee keer zo ver.'],
 count:['Percept voor percept','Nu duurt elk percept in de film even lang. Voor B steekt de raaf snel over. Voor A is dezelfde vlucht fijner en langzamer. De film leent hun een gemeenschappelijke maat die geen van beiden heeft.'],
 byA:['Gemeten met A',`A’s percepts zijn de eenheid. Voor A gaat de raaf van B ${fmt(1/lam).replace('.',',')} keer zo snel.`,`T<sub>A</sub> = (1/λ) T<sub>B</sub>,&ensp;1/λ = ${fmt(1/lam).replace('.',',')}`],
 byB:['Gemeten met B',`B’s percepts zijn de eenheid. Voor B gaat de raaf van A ${fmt(lam).replace('.',',')} keer zo snel. Dezelfde regel, met de rollen omgedraaid. Geen van beide eenheden is de ware.`,`T<sub>B</sub> = λ T<sub>A</sub>,&ensp;λ = ${fmt(lam).replace('.',',')}`],
 alone:['Wat ieder van hen beleeft','Eén raaf, in één tempo. Voor A is dat niet langzaam en voor B niet snel. Zo vliegt de raaf gewoon. Niemand ziet beide panelen, behalve jij.']}}};
let lang=D.lang||'en',mode='film',playing=true,ft=0,speed=1,last='',yaw=0,pit=0,zoom=1;
const COL=['#ffc27a','#8fc1ff'];
const FL=.362; // half width of the flight in a panel
function txt(){const L=TX[lang];document.documentElement.lang=lang;$('title').textContent=L.title;for(const k in L.b)$('b-'+k).textContent=L.b[k];$('play').textContent=playing?L.pause:L.play;$('lang').textContent=lang=='en'?'NL':'EN';$('seek').setAttribute('aria-label',L.seek);last='';
 PN.forEach((p,i)=>{p.s.innerHTML=`<b>${L.obs[i]}</b> ${L.thin[i]}, ${Math.round(OB[i].d)} ms`});document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m==mode))}
const o=new Float32Array(33);
function strip(p,b,i,st){const x=p.h.getContext('2d'),w=W*pr,h=H*pr;x.clearRect(0,0,w,h);const x0=w*(.5-FL),x1=w*(.5+FL),t=st.t[i];x.fillStyle=COL[i];
 if(st.m=='slow'){const a=SL,e=SL+18*SR,X=v=>x0+(v-a)/(e-a)*(x1-x0),hh=44*pr,y0=h-10*pr;x.fillStyle='rgba(4,7,15,.55)';x.fillRect(x0-8*pr,y0-hh-8*pr,x1-x0+16*pr,hh+14*pr);
  for(let n=0;n<b.n;n++){const s=n?b.off[n-1]:0,f=b.off[n];if(f<a||s>e)continue;const A0=max(a,s),A1=min(e,f,max(t,A0));if(A1<=A0)continue;x.globalAlpha=n%2?.34:.17;x.fillStyle=COL[i];x.fillRect(X(A0),y0-hh,X(A1)-X(A0),hh)}
  x.globalAlpha=1;x.strokeStyle=COL[i];x.lineWidth=1.8*pr;x.beginPath();for(let v=a;v<=t;v+=1/240)x.lineTo(X(v),y0-qAt(b,v)*hh*.96);x.stroke();return}
 const X=v=>x0+v/T*(x1-x0),y=h-20*pr,hh=11*pr;x.globalAlpha=.16;x.fillRect(x0,y+hh*.45,x1-x0,1.2*pr);
 for(let n=0;n<b.n&&b.off[n]<=t+1e-9;n++){const s=n?b.off[n-1]:0;x.globalAlpha=n%2?.95:.38;x.fillRect(X(s),y,max(1,X(b.off[n])-X(s)),hh)}x.globalAlpha=1}
function graph(st){const c=$('graph'),x=c.getContext('2d'),w=c.width,h=c.height,l=44*pr,b=30*pr,tp=12*pr,rt=16*pr,X=t=>l+t/T*(w-l-rt),Y=n=>h-b-n/360*(h-b-tp);x.clearRect(0,0,w,h);x.font=`${13*pr}px Georgia,serif`;x.fillStyle='#f3ede2';x.strokeStyle='#ffffff40';x.lineWidth=pr;
 x.beginPath();x.moveTo(X(0),Y(360));x.lineTo(X(0),Y(0));x.lineTo(X(T),Y(0));x.stroke();x.globalAlpha=.8;x.textAlign='center';for(const t of[5,10,15,20])x.fillText(t,X(t),h-b+15*pr);x.fillText(TX[lang].ax[0],X(1.6),h-b+15*pr);x.textAlign='right';for(const n of[100,200,300])x.fillText(n,l-6*pr,Y(n)+4*pr);x.textAlign='left';x.fillText(TX[lang].ax[1],l+6*pr,tp+6*pr);x.globalAlpha=1;
 const u=OB.map((b,i)=>uOf(b,st.t[i]));OB.forEach((b,i)=>{x.strokeStyle=COL[i];x.globalAlpha=.25;x.lineWidth=1.4*pr;x.beginPath();x.moveTo(X(0),Y(0));x.lineTo(X(T),Y(b.n));x.stroke();x.globalAlpha=1;x.lineWidth=2.6*pr;x.beginPath();x.moveTo(X(0),Y(0));for(let n=0;n<u[i]-1;n+=4)x.lineTo(X(b.off[n]),Y(n+1));x.lineTo(X(st.t[i]),Y(u[i]));x.stroke()});
 x.strokeStyle='#ffffffb0';x.lineWidth=1.2*pr;x.setLineDash([5*pr,4*pr]);x.beginPath();if(!st.done[1]||st.m=='clock'||st.m=='alone'){x.moveTo(X(st.t[0]),Y(u[0]));x.lineTo(X(st.t[1]),Y(u[1]))}x.stroke();x.setLineDash([]);
 OB.forEach((b,i)=>{x.fillStyle=COL[i];x.beginPath();x.arc(X(st.t[i]),Y(u[i]),4.6*pr,0,7);x.fill()})}
function draw(f){const st=state(f);du.t.value=f;sky.material.uniforms.t.value=f*.6;motes.rotation.y=f*.004;
 OB.forEach((b,i)=>{const p=PN[i],t=st.t[i];poseAt(b,t,o);o[0]*=5/7;const bx=o[0];let sol=1;
  if(st.m=='slow'){sol=ss(.22,.60,qAt(b,t))}else if(st.done[i]&&st.m=='count')sol=0;
  const vw=cam.aspect*2*7*Math.tan(11*PI/180)/zoom,fol=clamp(1-(vw-2.6)/11.2)*bx,cx=zoom>1.05?bx:fol,d=7/zoom,cy=cos(pit-.2);
  cam.position.set(XM+cx+d*sin(yaw)*cy,d*sin(pit-.2),d*cos(yaw)*cy);cam.lookAt(XM+cx,-.06,0);sky.position.copy(cam.position);sun.position.set(cam.position.x+55,14,cam.position.z-83);sun.target.position.copy(cam.position);
  setRaven(o);du.d.value=sol>.985?0:.80*(1-sol);body.visible=feath.visible=arms.visible=sol>.03;eyes.forEach(e=>e.visible=sol>.7);cloud.visible=sol<.985&&st.m=='slow';if(cloud.visible){setCloud();cu.s.value=.5*Math.pow(1-sol,1.3);cu.o.value=.9*ss(0,.25,1-sol)*(1-.45*(1-sol));cu.t.value=f}
  comp.render();const x=p.c.getContext('2d');x.drawImage(R.domElement,0,0);strip(p,b,i,st);
  const dim=st.m=='alone'?(i==1?1-ss(5.6,6.6,st.g)*1:ss(5.2,6.2,st.g))*ss(0,1,st.g):0;p.e.style.setProperty('--dim',dim);
  p.n.innerHTML=`<b>${floor(uOf(b,t)+1e-6)}</b> ${TX[lang].pc}<i>${fmt(t,st.m=='slow'?2:1)} s</i>`;p.x.textContent=st.done[i]&&st.m=='count'?TX[lang].over:''});
 graph(st);const k=st.m=='clock'&&st.g<6?'clock0':st.m;if(k!=last){last=k;const c=TX[lang].cap[k];$('h').textContent=c[0];$('p').textContent=c[1];$('e').innerHTML=c[2]||''}$('seek').value=f/FILM*1000}
function setMode(m){mode=m;if(m!='film')ft=SEG.find(s=>s[0]==m)[1];playing=true;txt()}
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
$('lang').onclick=()=>{lang=lang=='en'?'nl':'en';txt()};$('play').onclick=()=>{playing=!playing;if(playing&&ft>=FILM-.05)ft=0;txt()};$('seek').oninput=e=>{mode='film';ft=e.target.value/1000*(FILM-.01);txt()};$('fs').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();$('sp').onchange=e=>speed=+e.target.value;
for(const p of PN){p.e.addEventListener('pointerdown',e=>{p.e.setPointerCapture(e.pointerId);let a=e.clientX,b=e.clientY;p.e.onpointermove=v=>{yaw=clamp(yaw-(v.clientX-a)*.006,-1.3,1.3);pit=clamp(pit+(v.clientY-b)*.004,-.5,.7);a=v.clientX;b=v.clientY};p.e.onpointerup=p.e.onpointercancel=()=>p.e.onpointermove=null});p.e.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom*exp(-e.deltaY*.001),1,2.6)},{passive:false});p.e.ondblclick=()=>{yaw=pit=0;zoom=1}}
addEventListener('resize',size);addEventListener('keydown',e=>{if(e.code=='Space'&&!/BUTTON|SELECT/.test(e.target.tagName)){e.preventDefault();$('play').click()}});
txt();size();
if(REC){document.body.classList.add('rec');size();window.shot=(f,m)=>{ft=f;draw(f)};window.setLang=l=>{lang=l;txt()};window.setView=(y,p,z)=>{yaw=y;pit=p;zoom=z};window.ready=true}
else{if(matchMedia('(prefers-reduced-motion:reduce)').matches){playing=false;txt()}let p=performance.now();const loop=n=>{const dt=min(.08,(n-p)/1000);p=n;requestAnimationFrame(loop);if(!vis)return;if(playing){ft+=dt*speed;if(mode=='film'){if(ft>=FILM)ft=0}else{const s=SEG.find(s=>s[0]==mode);if(ft>=s[2]-.02||ft<s[1])ft=s[1]}}draw(ft)};requestAnimationFrame(loop)}
