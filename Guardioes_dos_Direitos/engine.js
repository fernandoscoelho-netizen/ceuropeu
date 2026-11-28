// Guardiões dos Direitos: motor 3D (Three.js r128), cenários e personagens
'use strict';
const U=1/40,CX=1280,CY=960,FS=0.8,TAU=Math.PI*2,INK='#2a2140';
const wx=x=>(x-CX)*U, wz=y=>(y-CY)*U;
let _seed=20261210;const rnd=()=>(_seed=(_seed*16807)%2147483647)/2147483647;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const UPV=new THREE.Vector3(0,1,0),ONEV=new THREE.Vector3(1,1,1);
const C=h=>new THREE.Color(h).convertSRGBToLinear();
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
// Gráficos: 'real' (materiais físicos, reflexos, sem contornos) ou 'simples' (estilo de banda desenhada, mais leve)
const GFX=(()=>{const def=/Mobi|Android|iPad|iPhone/.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent))?'simples':'real';try{return localStorage.getItem('gdd3d-gfx')||def}catch(e){return def}})();const REAL=GFX!=='simples';
document.documentElement.classList.toggle('real',REAL);

const cvs=document.getElementById('gl');
const R=new THREE.WebGLRenderer({canvas:cvs,antialias:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));
R.outputEncoding=THREE.sRGBEncoding;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
if(REAL){R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.95}
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.1,700);
const ANISO=Math.min(8,R.capabilities.getMaxAnisotropy());

// ---------- materiais ----------
const GMAP=(()=>{const t=new THREE.DataTexture(new Uint8Array([118,118,118,190,190,190,255,255,255]),3,1,THREE.RGBFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return t})();
const MC={};
// ruído de detalhe (repetível) para dar grão a pedra, madeira, relva e paredes
const DETT=(()=>{let sd=7919;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;const N=256,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');const img=x.createImageData(N,N);
 const oct=[[4,.34],[8,.26],[16,.18],[32,.13],[64,.09]];const G=oct.map(([g])=>{const a=new Float32Array(g*g);for(let i=0;i<a.length;i++)a[i]=rn();return a});
 for(let y=0;y<N;y++)for(let X=0;X<N;X++){let v=0;oct.forEach(([g,w],k)=>{const fx=X/N*g,fy=y/N*g,i0=Math.floor(fx),j0=Math.floor(fy),tx=fx-i0,ty=fy-j0,A=G[k],sm=(i,j)=>A[(j%g)*g+(i%g)],sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty);
  v+=w*lerp(lerp(sm(i0,j0),sm(i0+1,j0),sx),lerp(sm(i0,j0+1),sm(i0+1,j0+1),sx),sy)});const o=(y*N+X)*4,b=Math.round(clamp(v,0,1)*255);img.data[o]=img.data[o+1]=img.data[o+2]=b;img.data[o+3]=255}
 x.putImageData(img,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t})();
function addDetail(m,amt=.34){m.onBeforeCompile=s=>{s.uniforms.detMap={value:DETT};
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;varying vec3 vWN;').replace('#include <project_vertex>','#include <project_vertex>\n vec4 wpD=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n wpD=instanceMatrix*wpD;\n#endif\n vWP=(modelMatrix*wpD).xyz;vWN=normalize(mat3(modelMatrix)*objectNormal);');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D detMap;varying vec3 vWP;varying vec3 vWN;float detV=.5;').replace('#include <map_fragment>','#include <map_fragment>\n{vec3 bw=abs(vWN);bw/=max(bw.x+bw.y+bw.z,.001);detV=texture2D(detMap,vWP.zy*.3).r*bw.x+texture2D(detMap,vWP.xz*.3).r*bw.y+texture2D(detMap,vWP.xy*.3).r*bw.z;float d2=texture2D(detMap,vWP.xz*1.9+vec2(vWP.y*.7)).r;detV=detV*.6+d2*.4;diffuseColor.rgb*=1.+(detV-.5)*'+amt.toFixed(2)+';}').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*(1.+(detV-.5)*.6),.04,1.);')};
 m.customProgramCacheKey=()=>'det'+amt;return m}
function pbrOf(hex){const c=new THREE.Color(hex),h={};c.getHSL(h);
 if(h.l<.3&&h.s<.3)return[.4,.55];
 if(h.h>.105&&h.h<.16&&h.s>.45&&h.l>.38&&h.l<.62)return[.32,.85];
 if(h.h>.02&&h.h<.12&&h.s>.25&&h.l<.6)return[.6,0];
 if(h.l>.8)return[.88,0];
 if(h.h>.18&&h.h<.45&&h.s>.25)return[.82,0];
 return[.6,0]}
function TM(p,o={}){if(!REAL)return new THREE.MeshToonMaterial(p);const q=Object.assign({},p);delete q.gradientMap;let r=.78,mt=0;
 if(q.color!==undefined){const cc=q.color.isColor?q.color.clone():new THREE.Color(q.color);[r,mt]=pbrOf('#'+cc.convertLinearToSRGB().getHexString())}if(o.cloth){r=.78;mt=0}
 if(q.roughness===undefined)q.roughness=r;if(q.metalness===undefined)q.metalness=mt;const m=new THREE.MeshStandardMaterial(q);m.envMapIntensity=o.env??.85;if(o.det!==false)addDetail(m,o.amt);return m}
function MCH(h){const k='ch'+h;return MC[k]||(MC[k]=TM({color:C(h)},{det:false,cloth:true}))}
function M(h){return MC[h]||(MC[h]=TM({color:C(h),gradientMap:GMAP}))}
function MD(h){const k='d'+h;return MC[k]||(MC[k]=TM({color:C(h),gradientMap:GMAP,side:THREE.DoubleSide}))}
function ME(h,e,i){return TM({color:C(h),gradientMap:GMAP,emissive:C(e),emissiveIntensity:i})}
const OLM=new THREE.MeshBasicMaterial({color:C(INK),side:THREE.BackSide});OLM.visible=!REAL;
const SMAT={};
const GC={};
const geo=(k,f)=>GC[k]||(GC[k]=f());
const gBox=(w,h,d)=>geo(`b${w}|${h}|${d}`,()=>new THREE.BoxGeometry(w,h,d));
const gCyl=(a,b,h,s=14)=>geo(`c${a}|${b}|${h}|${s}`,()=>new THREE.CylinderGeometry(a,b,h,s));
const gSph=(r,w=16,h=12)=>geo(`s${r}|${w}|${h}`,()=>new THREE.SphereGeometry(r,w,h));
const gPlane=(w,h)=>geo(`p${w}|${h}`,()=>new THREE.PlaneGeometry(w,h));

function ctex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=ANISO;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping}t.userData={canvas:c,ctx:x};return t}
function addOL(m,t=.022){if(REAL)return null;const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox,s=new THREE.Vector3(),c=new THREE.Vector3();b.getSize(s);b.getCenter(c);
 const o=new THREE.Mesh(g,OLM);o.scale.set(1+2*t/Math.max(s.x,.02),1+2*t/Math.max(s.y,.02),1+2*t/Math.max(s.z,.02));o.position.set(c.x*(1-o.scale.x),c.y*(1-o.scale.y),c.z*(1-o.scale.z));m.add(o);return o}

// ---------- texturas ----------
function drawEmblem(x,cx,cy,r,col='#ffffff',sun='#ffc845'){x.save();x.translate(cx,cy);x.strokeStyle=col;x.lineWidth=r*.07;
 x.beginPath();x.arc(0,0,r,0,TAU);x.stroke();x.beginPath();x.arc(0,0,r*.72,0,TAU);x.stroke();
 x.fillStyle=sun;x.beginPath();x.arc(0,0,r*.3,0,TAU);x.fill();x.strokeStyle=sun;x.lineWidth=r*.065;x.lineCap='round';
 for(let i=0;i<12;i++){const a=i/12*TAU;x.beginPath();x.moveTo(Math.cos(a)*r*.4,Math.sin(a)*r*.4);x.lineTo(Math.cos(a)*r*.6,Math.sin(a)*r*.6);x.stroke()}
 x.fillStyle=col;for(let i=0;i<10;i++){const a=i/10*TAU+.31;x.beginPath();x.arc(Math.cos(a)*r*.86,Math.sin(a)*r*.86,r*.065,0,TAU);x.fill()}x.restore()}
const TX={};
TX.glow=ctex(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
TX.blob=ctex(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(20,15,40,.5)');g.addColorStop(.6,'rgba(20,15,40,.22)');g.addColorStop(1,'rgba(20,15,40,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
const BLOBM=new THREE.MeshBasicMaterial({map:TX.blob,transparent:true,depthWrite:false});
function faceTex(open){return ctex(512,256,x=>{x.fillStyle='#fff';x.fillRect(0,0,512,256);
 for(const s of[-1,1]){x.fillStyle='#1d1626';x.beginPath();x.ellipse(128+s*19,117,5.5,8,0,0,TAU);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(128+s*19+1.6,113,2,0,TAU);x.fill()}
 x.strokeStyle='rgba(50,30,35,.8)';x.lineWidth=2.6;x.lineCap='round';for(const s of[-1,1]){x.beginPath();x.moveTo(128+s*12,102);x.quadraticCurveTo(128+s*19,98,128+s*26,102);x.stroke()}
 x.fillStyle='rgba(255,105,105,.38)';for(const s of[-1,1]){x.beginPath();x.ellipse(128+s*31,133,8,5,0,0,TAU);x.fill()}
 x.strokeStyle='#5a2030';x.lineWidth=3;if(open){x.fillStyle='#6a2232';x.beginPath();x.ellipse(128,141,7,6.5,0,0,TAU);x.fill()}else{x.beginPath();x.arc(128,132,9,.22*Math.PI,.78*Math.PI);x.stroke()}})}
const FT=[null,null];
function faceMat(skin,open){const k='f'+skin+(open?1:0);if(MC[k])return MC[k];const i=open?1:0;if(!FT[i])FT[i]=faceTex(open);return MC[k]=TM({color:C(skin),map:FT[i],gradientMap:GMAP},{det:false,cloth:true})}
function grassTex(){return ctex(256,256,x=>{x.fillStyle='#7cb85a';x.fillRect(0,0,256,256);for(let i=0;i<2600;i++){const c=rnd();x.fillStyle=c<.5?'rgba(60,120,50,.35)':'rgba(170,215,110,.35)';x.fillRect(rnd()*256,rnd()*256,2,3+rnd()*3)}},true)}
function pageTex(n){return ctex(256,320,x=>{x.fillStyle='#fff8e6';x.fillRect(0,0,256,320);x.strokeStyle='#c9a24a';x.lineWidth=8;x.strokeRect(8,8,240,304);x.fillStyle='#1f4f9a';x.font='800 40px Georgia';x.textAlign='center';x.fillText(n?'Artigo '+n:'Artigo',128,72);x.fillStyle='rgba(30,40,70,.5)';for(let i=0;i<8;i++)x.fillRect(36,104+i*24,184-(i%3)*30,8);drawEmblem(x,128,280,22,'#1f6fd1','#ffc845')})}
const SIGNS=[];
function drawSign(t){const s=t.userData.sign,c=t.userData.canvas,x=c.getContext('2d'),w=c.width,h=c.height;
 x.clearRect(0,0,w,h);x.fillStyle=s.bg;x.fillRect(0,0,w,h);const lw=Math.max(5,Math.round(h*.035));x.strokeStyle=INK;x.lineWidth=lw;x.strokeRect(lw/2+2,lw/2+2,w-lw-4,h-lw-4);
 x.fillStyle=s.fg;x.textAlign='center';x.textBaseline='middle';const pad=Math.max(h*.13,lw*2.5);let x0=pad,x1=w-pad;
 if(s.em){const r=Math.min(h*.3,w*.13);drawEmblem(x,pad+r,h/2,r,'#1f6fd1','#ffc845');x.fillStyle=s.fg;x.textAlign='center';x.textBaseline='middle';x0=pad+2*r+pad*.7}
 const n=s.lines.length,aw=x1-x0,ah=h-2*pad;const base=n===1?[.62]:n===2?[.36,.25]:[.3,.22,.22];
 let sz=s.lines.map((l,i)=>{let f=ah*base[Math.min(i,base.length-1)];x.font=(i?'700 ':'800 ')+Math.round(f)+'px Nunito, sans-serif';const m=x.measureText(l).width;if(m>aw)f*=aw/m;return f});
 const tot=sz.reduce((a,b)=>a+b*1.22,0);if(tot>ah)sz=sz.map(f=>f*ah/tot);let y=h/2-sz.reduce((a,b)=>a+b*1.22,0)/2;
 s.lines.forEach((l,i)=>{x.font=(i?'700 ':'800 ')+Math.floor(sz[i])+'px Nunito, sans-serif';y+=sz[i]*.61;x.fillText(l,(x0+x1)/2,y);y+=sz[i]*.61});t.needsUpdate=true}
function fitSign(t,w,h){const c=t.userData.canvas;if(!t.userData.sign||!c)return t;let H=Math.max(160,c.height),W=Math.round(H*w/h);if(W>2048){W=2048;H=Math.round(W*h/w)}if(W!==c.width||H!==c.height){c.width=W;c.height=H;drawSign(t)}return t}
function signTex(lines,w=512,h=256,bg='#fffaf0',fg='#13284d',em=true){const t=ctex(w,h,()=>{});t.userData.sign={lines,bg,fg,em};drawSign(t);SIGNS.push(t);return t}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{for(const t of SIGNS)drawSign(t)});
function labelSprite(text,col='#13284d',bg='#fffdf8',scale=1){const t=ctex(512,128,x=>{x.font='800 54px Nunito, sans-serif';const w=Math.min(500,x.measureText(text).width+48);x.fillStyle=bg;x.strokeStyle=INK;x.lineWidth=6;const X=256-w/2;x.beginPath();x.moveTo(X+24,10);x.arcTo(X+w,10,X+w,118,24);x.arcTo(X+w,118,X,118,24);x.arcTo(X,118,X,10,24);x.arcTo(X,10,X+w,10,24);x.fill();x.stroke();x.fillStyle=col;x.textAlign='center';x.textBaseline='middle';x.fillText(text,256,66)});
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false}));s.scale.set(2*scale,.5*scale,1);s.renderOrder=10;return s}
const FLAGPAT=[['#2f6fd1','#ffffff','#ffc845'],['#2f9a68','#f2b631','#e0533d'],['#8a4fc0','#ffffff','#1fa3b8'],['#e0533d','#2a2140','#ffffff'],['#1fa3b8','#f08a3a','#ffffff'],['#f2b631','#2f6fd1','#ffffff'],['#2a2140','#f07ab0','#ffc845'],['#2f9a68','#ffffff','#2f6fd1']];
function flagTex(i){return ctex(256,160,x=>{if(i<0){x.fillStyle='#1f6fd1';x.fillRect(0,0,256,160);drawEmblem(x,128,80,52);return}const p=FLAGPAT[i%8];const k=i%4;
 x.fillStyle=p[0];x.fillRect(0,0,256,160);x.fillStyle=p[1];
 if(k==0){x.fillRect(0,53,256,54);x.fillStyle=p[2];x.beginPath();x.arc(80,80,26,0,TAU);x.fill()}
 else if(k==1){x.beginPath();x.moveTo(0,0);x.lineTo(256,160);x.lineTo(256,100);x.lineTo(70,0);x.fill();x.fillStyle=p[2];x.beginPath();x.moveTo(0,160);x.lineTo(60,80);x.lineTo(0,0);x.fill()}
 else if(k==2){for(let j=0;j<5;j++)if(j%2)x.fillRect(0,j*32,256,32);x.fillStyle=p[2];x.fillRect(0,0,90,96)}
 else{x.fillRect(0,0,256,40);x.fillRect(0,120,256,40);x.fillStyle=p[2];for(let j=0;j<6;j++){const a=j/6*TAU;x.beginPath();x.arc(128+Math.cos(a)*30,80+Math.sin(a)*30,8,0,TAU);x.fill()}}})}

// ---------- fusão de geometria estática ----------
const SB={},OLG=[],EDG=[];
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_q2=new THREE.Quaternion();
function sAdd(g,mk,pos,ry=0,o={}){_q.setFromAxisAngle(UPV,ry);if(o.rx){_q2.setFromAxisAngle(V(1,0,0),o.rx);_q.multiply(_q2)}if(o.rz){_q2.setFromAxisAngle(V(0,0,1),o.rz);_q.multiply(_q2)}
 _m.compose(pos,_q,o.sc||ONEV);
 if(!REAL&&o.edges!==false){const e=new THREE.EdgesGeometry(g,o.ea||30);e.applyMatrix4(_m);EDG.push(e.attributes.position.array);e.dispose()}
 if(o.ol&&!REAL){const og=g.clone();og.computeBoundingBox();const bb=og.boundingBox,sz=new THREE.Vector3(),ce=new THREE.Vector3();bb.getSize(sz);bb.getCenter(ce);const t=o.ol;
  og.translate(-ce.x,-ce.y,-ce.z);og.scale(1+2*t/Math.max(sz.x,.02),1+2*t/Math.max(sz.y,.02),1+2*t/Math.max(sz.z,.02));og.translate(ce.x,ce.y,ce.z);og.applyMatrix4(_m);OLG.push(og.index?og.toNonIndexed():og)}
 g.applyMatrix4(_m);(SB[mk]=SB[mk]||[]).push(g.index?g.toNonIndexed():g)}
function mergeGeos(arr,posOnly){let n=0;for(const g of arr)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=posOnly?null:new Float32Array(n*3),UV=posOnly?null:new Float32Array(n*2);let o=0;
 for(const g of arr){const c=g.attributes.position.count;P.set(g.attributes.position.array,o*3);if(!posOnly){N.set(g.attributes.normal.array,o*3);if(g.attributes.uv)UV.set(g.attributes.uv.array,o*2)}o+=c;g.dispose()}
 const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(P,3));if(!posOnly){bg.setAttribute('normal',new THREE.BufferAttribute(N,3));bg.setAttribute('uv',new THREE.BufferAttribute(UV,2))}bg.computeBoundingSphere();return bg}
function sBuild(sc){for(const k in SB){const mesh=new THREE.Mesh(mergeGeos(SB[k]),SMAT[k]||M(k));mesh.castShadow=mesh.receiveShadow=true;sc.add(mesh);delete SB[k]}
 if(OLG.length){sc.add(new THREE.Mesh(mergeGeos(OLG.splice(0),true),OLM))}
 if(EDG.length){let n=0;for(const a of EDG)n+=a.length;const ep=new Float32Array(n);let o=0;for(const a of EDG){ep.set(a,o);o+=a.length}EDG.length=0;const eg=new THREE.BufferGeometry();eg.setAttribute('position',new THREE.BufferAttribute(ep,3));sc.add(new THREE.LineSegments(eg,new THREE.LineBasicMaterial({color:C(INK),transparent:true,opacity:.55})))}}
const ro=(dx,dz,ry)=>[dx*Math.cos(ry)+dz*Math.sin(ry),-dx*Math.sin(ry)+dz*Math.cos(ry)];
function grp(X,Z,ry=0){return{
 box(dx,y,dz,w,h,d,col,o={}){const[a,b]=ro(dx,dz,ry);sAdd(new THREE.BoxGeometry(w,h,d),col,V(X+a,y,Z+b),ry+(o.ry||0),o)},
 cyl(dx,y,dz,rt,rb,h,col,o={}){const[a,b]=ro(dx,dz,ry);sAdd(new THREE.CylinderGeometry(rt,rb,h,o.seg||14),col,V(X+a,y,Z+b),ry+(o.ry||0),o)},
 sph(dx,y,dz,r,col,o={}){const[a,b]=ro(dx,dz,ry);sAdd(new THREE.SphereGeometry(r,o.seg||12,o.seg2||9),col,V(X+a,y,Z+b),0,Object.assign({edges:false},o))},
 cone(dx,y,dz,r,h,col,o={}){const[a,b]=ro(dx,dz,ry);sAdd(new THREE.ConeGeometry(r,h,o.seg||10),col,V(X+a,y,Z+b),ry+(o.ry||0),Object.assign({edges:false},o))},
 plane(dx,y,dz,w,h,col,o={}){const[a,b]=ro(dx,dz,ry);const g=new THREE.PlaneGeometry(w,h);if(o.uvx){const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*o.uvx)}sAdd(g,col,V(X+a,y,Z+b),ry+(o.ry||0),Object.assign({edges:false},o))}}}
const P0=(x,y,ry)=>grp(wx(x),wz(y),ry||0);

// ---------- luz, céu e nevoeiro ----------
const hemi=new THREE.HemisphereLight(0xffffff,0x444444,.6);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,1.3);sun.castShadow=true;sun.shadow.mapSize.set(REAL&&!/Mobi|Android|iPad/.test(navigator.userAgent)?4096:2048,REAL&&!/Mobi|Android|iPad/.test(navigator.userAgent)?4096:2048);
{const s=sun.shadow.camera;s.left=-24;s.right=24;s.top=24;s.bottom=-24;s.near=1;s.far=140}
sun.shadow.bias=-.0008;sun.shadow.normalBias=.03;scene.add(sun,sun.target);
const skyU={top:{value:new THREE.Color()},mid:{value:new THREE.Color()},bot:{value:new THREE.Color()},sunDir:{value:new THREE.Vector3(0,.3,1)},sunCol:{value:new THREE.Color()}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(400,32,16),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 top,mid,bot,sunDir,sunCol;varying vec3 vP;void main(){float h=vP.y;vec3 c=h>0.?mix(mid,top,pow(clamp(h*1.6,0.,1.),.7)):mix(mid,bot,clamp(-h*5.,0.,1.));float s=max(dot(vP,normalize(sunDir)),0.);c+=sunCol*(pow(s,350.)*1.4+pow(s,10.)*.22);gl_FragColor=vec4(c,1.);}'}));
scene.add(sky);
scene.fog=new THREE.Fog(0xffffff,55,210);
const STARS=(()=>{const n=700,p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=rnd()*TAU,e=.12+rnd()*1.3;p[i*3]=Math.cos(a)*Math.cos(e)*380;p[i*3+1]=Math.sin(e)*380;p[i*3+2]=Math.sin(a)*Math.cos(e)*380}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false});const s=new THREE.Points(g,m);scene.add(s);return s})();
const PAL=[
 {top:'#4f86d4',mid:'#f6c992',bot:'#d9b48a',sun:'#ffd7a0',si:1.45,hs:'#cddcff',hg:'#9a7a58',hi:.7,fog:'#f1caa2',el:.42,lamp:0},
 {top:'#2e3f86',mid:'#ee7f66',bot:'#7a4a60',sun:'#ff9066',si:.8,hs:'#9098d8',hg:'#5a3a50',hi:.5,fog:'#b07a86',el:.14,lamp:.7},
 {top:'#070e26',mid:'#1e2c5c',bot:'#0e1228',sun:'#8aa4ff',si:.24,hs:'#4a5aa0',hg:'#141830',hi:.3,fog:'#162248',el:.7,lamp:1}];
const _c1=new THREE.Color(),_c2=new THREE.Color();
function lc(a,b,t){_c1.set(a);_c2.set(b);return _c1.lerp(_c2,t).clone()}
const LAMPM=ME('#fff3c8','#ffcf70',0);const WINS=[];const NIGHTL=[];const LAMPS=[];
let NIGHT=0;
function applyNight(n){NIGHT=n;const i=n<.5?0:1,t=n<.5?n*2:(n-.5)*2,a=PAL[i],b=PAL[i+1];
 skyU.top.value.copy(lc(a.top,b.top,t));skyU.mid.value.copy(lc(a.mid,b.mid,t));skyU.bot.value.copy(lc(a.bot,b.bot,t));skyU.sunCol.value.copy(lc(a.sun,b.sun,t)).multiplyScalar(n>.7?.25:1);
 const fc=lc(a.fog,b.fog,t);scene.fog.color.copy(fc).convertSRGBToLinear();
 sun.color.copy(lc(a.sun,b.sun,t)).convertSRGBToLinear();sun.intensity=lerp(a.si,b.si,t);
 hemi.color.copy(lc(a.hs,b.hs,t)).convertSRGBToLinear();hemi.groundColor.copy(lc(a.hg,b.hg,t)).convertSRGBToLinear();hemi.intensity=lerp(a.hi,b.hi,t);
 const el=lerp(a.el,b.el,t),az=lerp(-.9,-1.6,n);SUNDIR.set(Math.cos(az)*Math.cos(el),Math.sin(el),Math.sin(az)*Math.cos(el)).normalize();skyU.sunDir.value.copy(n>.75?SUNDIR.clone().set(SUNDIR.x*-1,SUNDIR.y,SUNDIR.z*-1):SUNDIR);
 if(REAL){sun.intensity*=.82;hemi.intensity*=.7}const L=lerp(a.lamp,b.lamp,t);LAMPM.emissiveIntensity=L*1.6;for(const g of LAMPS)g.material.opacity=L*.85;for(const w of WINS)w.emissiveIntensity=.15+L*1.2;for(const p of NIGHTL)p.intensity=L*p.userData.i*(REAL?1.6:1);STARS.material.opacity=clamp((n-.55)*2.4,0,1);if(typeof updateEnv==='function')updateEnv()}
const SUNDIR=new THREE.Vector3();
let ENVC=null,ENVN=-1;
function updateEnv(force){if(!REAL)return;if(!force&&Math.abs(NIGHT-ENVN)<.06)return;ENVN=NIGHT;const N=64;
 const hx=c=>'#'+c.clone().convertLinearToSRGB().getHexString(),T=hx(skyU.top.value.clone().convertSRGBToLinear()),Mi=hx(skyU.mid.value.clone().convertSRGBToLinear()),G=hx(hemi.groundColor);
 const face=k=>{const c=(ENVC&&ENVC.image[k])||document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');
  if(k===2){x.fillStyle=T;x.fillRect(0,0,N,N)}else if(k===3){x.fillStyle=G;x.fillRect(0,0,N,N)}else{const g=x.createLinearGradient(0,0,0,N);g.addColorStop(0,T);g.addColorStop(.48,Mi);g.addColorStop(.52,G);g.addColorStop(1,G);x.fillStyle=g;x.fillRect(0,0,N,N)}return c};
 const imgs=[0,1,2,3,4,5].map(face);if(!ENVC){ENVC=new THREE.CubeTexture(imgs);ENVC.encoding=THREE.sRGBEncoding;scene.environment=ENVC}else ENVC.image=imgs;ENVC.needsUpdate=true}

// ---------- chão ----------
function poly(x,pts,w,col){x.strokeStyle=col;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke()}
function floorTex(){return ctex(2048,1536,x=>{x.scale(FS,FS);const Z=ZONES,rr=(r,c)=>{x.fillStyle=c;x.fillRect(r[0],r[1],r[2]-r[0],r[3]-r[1])};
 for(const g of GATES)rr(g.r,'#dccaa6');
 // praça
 const p=Z.praca.r;rr(p,REAL?'#ddd0b4':'#e8dbc0');if(REAL){let ps=99;const pr=()=>(ps=(ps*16807)%2147483647)/2147483647;for(let i=p[0];i<p[2];i+=40)for(let k=p[1];k<p[3];k+=40){x.fillStyle=pr()<.5?`rgba(120,95,60,${.04+pr()*.08})`:`rgba(255,250,235,${.05+pr()*.1})`;x.fillRect(i+1,k+1,38,38)}x.strokeStyle='rgba(110,85,55,.32)';}else x.strokeStyle='rgba(140,110,70,.16)';x.lineWidth=2;for(let i=p[0];i<=p[2];i+=40){x.beginPath();x.moveTo(i,p[1]);x.lineTo(i,p[3]);x.stroke()}for(let j=p[1];j<=p[3];j+=40){x.beginPath();x.moveTo(p[0],j);x.lineTo(p[2],j);x.stroke()}
 x.fillStyle='#e2d0ac';x.beginPath();x.arc(1280,1360,300,0,TAU);x.fill();x.strokeStyle='#1f6fd1';x.lineWidth=12;x.beginPath();x.arc(1280,1360,292,0,TAU);x.stroke();x.strokeStyle='#ffc845';x.lineWidth=6;x.beginPath();x.arc(1280,1360,270,0,TAU);x.stroke();
 x.strokeStyle='rgba(120,90,60,.25)';x.lineWidth=3;for(let i=0;i<24;i++){const a=i/24*TAU;x.beginPath();x.moveTo(1280+Math.cos(a)*140,1360+Math.sin(a)*140);x.lineTo(1280+Math.cos(a)*262,1360+Math.sin(a)*262);x.stroke()}
 x.fillStyle='#1f6fd1';x.beginPath();x.arc(1280,1660,78,0,TAU);x.fill();drawEmblem(x,1280,1660,62);
 poly(x,[[1280,1820],[1280,1700]],120,'rgba(255,255,255,.25)');poly(x,[[1280,1060],[1280,700]],110,'rgba(255,255,255,.25)');poly(x,[[1580,1440],[1660,1440]],110,'rgba(255,255,255,.25)');poly(x,[[980,1300],[900,1300]],110,'rgba(255,255,255,.25)');
 // jardins
 const j=Z.jardins.r;rr(j,'#86c062');for(let i=0;i<5000;i++){x.fillStyle=rnd()<.5?'rgba(60,120,40,.25)':'rgba(190,230,120,.25)';x.fillRect(j[0]+rnd()*(j[2]-j[0]),j[1]+rnd()*(j[3]-j[1]),3,5)}
 for(let i=j[1];i<j[3];i+=80){x.fillStyle='rgba(255,255,255,.05)';x.fillRect(j[0],i,j[2]-j[0],40)}
 const path=[[[840,1300],[600,1300],[440,1285]],[[600,1300],[600,1080]],[[600,1300],[520,1560],[380,1600]],[[600,1300],[620,900],[360,840]]];
 for(const pp of path)poly(x,pp,70,'#e6d6ac');x.strokeStyle='#e6d6ac';x.lineWidth=60;x.beginPath();x.arc(330,1280,112,0,TAU);x.stroke();
 for(const pp of path)poly(x,pp,58,'#eee0bb');
 // biblioteca
 const b=Z.biblio.r;rr(b,'#c99a62');for(let yy=b[1];yy<b[3];yy+=24){let o=(yy/24%2)*60;for(let xx=b[0]-o;xx<b[2];xx+=120){x.fillStyle=`rgba(${rnd()<.5?'90,50,20':'255,230,190'},${.08+rnd()*.12})`;x.fillRect(xx,yy,118,22)}}
 x.fillStyle='#8f3346';x.fillRect(1900,1300,320,300);x.strokeStyle='#e6b85c';x.lineWidth=10;x.strokeRect(1915,1315,290,270);x.lineWidth=4;x.strokeRect(1940,1340,240,220);drawEmblem(x,2060,1450,60,'#e6b85c','#e6b85c');
 // pátio
 const t=Z.patio.r;rr(t,'#de946a');x.strokeStyle='#c27a52';x.lineWidth=3;for(let i=t[0];i<=t[2];i+=50){x.beginPath();x.moveTo(i,t[1]);x.lineTo(i,t[3]);x.stroke()}for(let k=t[1];k<=t[3];k+=50){x.beginPath();x.moveTo(t[0],k);x.lineTo(t[2],k);x.stroke()}
 x.strokeStyle='#fff';x.lineWidth=6;const hs=[[2280,880],[2280,820],[2250,760],[2310,760],[2280,700],[2250,640],[2310,640],[2280,580]];x.font='800 34px Nunito';x.fillStyle='#fff';x.textAlign='center';hs.forEach((h,i)=>{x.strokeRect(h[0]-28,h[1]-28,56,56);x.fillText(i+1,h[0],h[1]+12)});
 x.strokeStyle='#ffc845';x.lineWidth=10;x.beginPath();x.arc(2060,300,100,0,TAU);x.stroke();for(let i=0;i<40;i++){x.fillStyle=['#2f6fd1','#2f9a68','#f2b631','#e0533d'][i%4];x.beginPath();x.arc(1760+rnd()*680,160+rnd()*760,6,0,TAU);x.fill()}
 // assembleia
 const a=Z.assembleia.r;rr(a,'#2b4c8c');x.fillStyle='rgba(255,255,255,.05)';for(let i=a[0];i<a[2];i+=30)for(let k=a[1];k<a[3];k+=30)if((i+k)/30%2)x.fillRect(i,k,30,30);
 x.fillStyle='#8a2a3a';x.fillRect(1240,270,80,350);x.strokeStyle='#e6b85c';x.lineWidth=4;x.strokeRect(1244,270,72,350);
 for(const z in Z){const r=Z[z].r;if(REAL){const W=34;for(const[x0,y0,x1,y1,gx0,gy0,gx1,gy1]of[[r[0],r[1],r[2],r[1]+W,0,r[1],0,r[1]+W],[r[0],r[3]-W,r[2],r[3],0,r[3],0,r[3]-W],[r[0],r[1],r[0]+W,r[3],r[0],0,r[0]+W,0],[r[2]-W,r[1],r[2],r[3],r[2],0,r[2]-W,0]]){const g=x.createLinearGradient(gx0,gy0,gx1,gy1);g.addColorStop(0,'rgba(30,22,40,.38)');g.addColorStop(1,'rgba(30,22,40,0)');x.fillStyle=g;x.fillRect(x0,y0,x1-x0,y1-y0)}}else{x.strokeStyle='rgba(42,33,64,.35)';x.lineWidth=5;x.strokeRect(r[0]+2,r[1]+2,r[2]-r[0]-4,r[3]-r[1]-4)}}})}

// ---------- paredes que se desvanecem ----------
const FADES=[],FMESH=[];
function fadeUnit(){const u={meshes:[],mats:[],o:1};FADES.push(u);return u}
function uMesh(u,g,col,pos,ry=0,edges=true,parent){const base=typeof col==='string'?M(col):col;const mat=base.clone();u.mats.push(mat);const me=new THREE.Mesh(g,mat);me.position.copy(pos);me.rotation.y=ry;me.castShadow=me.receiveShadow=true;me.userData.fu=u;u.meshes.push(me);FMESH.push(me);(parent||scene).add(me);
 if(edges&&!REAL){const lm=new THREE.LineBasicMaterial({color:C(INK),transparent:true,opacity:.6});lm.userData.base=.6;u.mats.push(lm);me.add(new THREE.LineSegments(new THREE.EdgesGeometry(g,30),lm))}return me}
function zoneWalls(r,h,col,gaps,o={}){const U4={};const th=16;
 const sides={t:[r[0],r[1],r[2],r[1],0,-1],b:[r[0],r[3],r[2],r[3],0,1],l:[r[0],r[1],r[0],r[3],-1,0],r:[r[2],r[1],r[2],r[3],1,0]};
 for(const s in sides){const[x1,y1,x2,y2,nx,ny]=sides[s];const u=fadeUnit();U4[s]=u;const hor=y1===y2;let a0=hor?x1:y1;const a1=hor?x2:y2;
  const gs=gaps.filter(g=>g.s===s).sort((p,q)=>p.a-q.a);const segs=[];for(const g of gs){segs.push([a0,g.a]);a0=g.b}segs.push([a0,a1]);
  for(const[a,b]of segs){if(b-a<4)continue;const len=b-a,c=(a+b)/2;const px=hor?c:x1,py=hor?y1:c;const ry=hor?0:Math.PI/2;
   uMesh(u,new THREE.BoxGeometry(len*U+th*U,h,th*U),col,V(wx(px),h/2,wz(py)),ry);
   uMesh(u,new THREE.BoxGeometry(len*U+th*U+.14,.16,th*U+.16),o.trim||'#fff8ec',V(wx(px),h+.08,wz(py)),ry,false);
   uMesh(u,new THREE.BoxGeometry(len*U+th*U+.06,.3,th*U+.08),o.base||'#cbbba0',V(wx(px),.15,wz(py)),ry,false);
   if(o.win&&len>140){const wl=[];const n=Math.floor(len/150);for(let i=0;i<n;i++){const t=a+(i+.5)*len/n;const g=new THREE.BoxGeometry(hor?.8:.04,1.1,hor?.04:.8);g.translate(wx(hor?t:x1)+nx*(th*U/2+.02),1.55,wz(hor?y1:t)+ny*(th*U/2+.02));wl.push(g.toNonIndexed())}
    if(wl.length){const me=uMesh(u,mergeGeos(wl),ME('#3a4a72','#ffd890',.15),V(0,0,0),0,true);WINS.push(me.material);me.castShadow=false}}}}
 return U4}

// ---------- personagens ----------
function cc(v,a){return typeof v==='number'?a[v]:v}
function hairFor(st,hair,hd,add,L,m){
 const top=()=>add(geo('htop',()=>new THREE.SphereGeometry(.172,22,10,0,TAU,0,Math.PI*.42)),hair,hd,0,0,0,.014);
 const back=()=>add(geo('hback',()=>new THREE.SphereGeometry(.176,22,12,Math.PI,Math.PI,0,Math.PI*.78)),hair,hd,0,0,0);
 switch(st){
  case 'short':top();back();break;
  case 'long':top();back();add(gBox(.3,.36,.08),hair,hd,0,-.17,-.11,.014);break;
  case 'bun':top();back();add(gSph(.075,12,10),hair,hd,0,.12,-.13,.014);break;
  case 'pony':top();back();add(gCyl(.045,.02,.28,8),hair,hd,0,-.06,-.2,.012).rotation.x=.35;break;
  case 'curly':top();back();for(let i=0;i<8;i++){const a=i/8*TAU;add(gSph(.066,10,8),hair,hd,Math.cos(a)*.13,.09,Math.sin(a)*.13-.02)}break;
  case 'afro':add(gSph(.235,20,16),hair,hd,0,.09,-.08,.02);break;
  case 'hijab':{const hc=m(L.hj||hair);add(geo('hij',()=>new THREE.SphereGeometry(.19,22,14,Math.PI/2+.95,TAU-1.9,0,Math.PI*.82)),MD(hc),hd,0,0,-.005);add(gCyl(.13,.21,.22,14),hc,hd,0,-.21,-.01,.014)}break;
  case 'cap':{top();back();const c2=m(L.cap||'#c8402a');add(geo('capc',()=>new THREE.SphereGeometry(.182,22,8,0,TAU,0,Math.PI*.36)),c2,hd,0,.005,0,.014);add(gBox(.2,.02,.13),c2,hd,0,.065,.17)}break;
 }}
function accFor(L,c,add,m,hair){const a=L.a||[],b=c.b,hd=c.hd;
 if(a.includes('glasses')){for(const s of[-1,1])add(geo('gls',()=>new THREE.TorusGeometry(.036,.008,6,18)),m('#1d1626'),hd,.047*s,.02,.158);add(gBox(.03,.008,.008),m('#1d1626'),hd,0,.025,.162)}
 if(a.includes('beard'))add(geo('beard',()=>new THREE.SphereGeometry(.168,20,8,Math.PI/2-1.15,2.3,Math.PI*.6,Math.PI*.33)),hair,hd,0,0,.004);
 if(a.includes('moustache'))add(gBox(.075,.02,.025),hair,hd,0,-.03,.157);
 if(a.includes('tie'))add(gBox(.04,.24,.02),m(L.tc||'#b8463a'),b,0,.67,.168);
 if(a.includes('badge'))add(gBox(.06,.035,.012),m('#e8c050'),b,.075,.75,.158);
 if(a.includes('apron'))add(gBox(.27,.44,.02),m(L.ap||'#e8e0d0'),b,0,.55,.18);
 if(a.includes('camera')){add(gBox(.12,.08,.06),m('#2a2a30'),b,0,.62,.2);add(gCyl(.03,.03,.05,10),m('#555560'),b,0,.62,.245).rotation.x=Math.PI/2}
 if(a.includes('aid'))add(gSph(.032,10,8),m('#2f8ae0'),hd,-.158,-.005,-.03).scale.set(.8,1.6,1);
 if(a.includes('scarf'))add(geo('scarf',()=>new THREE.TorusGeometry(.12,.04,8,18)),m(L.sc||'#f2c531'),b,0,.86,0).rotation.x=Math.PI/2;
 if(a.includes('pearls'))add(geo('pearl',()=>new THREE.TorusGeometry(.115,.013,6,20)),m('#f4f0e6'),b,0,.84,.03).rotation.x=Math.PI/2-.3;
 if(a.includes('sari'))add(gBox(.09,.5,.03),m(L.sk||'#c25a2a'),b,.02,.66,.165).rotation.z=.55}
function makeChar(L,o={}){const mono=L.mono,m=h=>mono||h;
 const skin=m(cc(L.k??1,SKINS)),hair=m(cc(L.hc??0,HAIRC)),shirt=m(L.sh||'#2f6fd0'),pants=m(L.p||'#2b3550'),shoes=m(L.f||'#2a2a2a');
 const g=new THREE.Group(),b=new THREE.Group();g.add(b);const c={g,b,legs:[],arms:[],t:rnd()*10,ph:0,react:null,L,wh:[],skin,mono};
 const add=(gm,col,par,x,y,z,ol)=>{const me=new THREE.Mesh(gm,typeof col==='string'?(REAL?MCH(col):M(col)):col);me.position.set(x,y,z);if(ol)addOL(me,ol);par.add(me);return me};
 for(const s of[-1,1]){const lp=new THREE.Group();lp.position.set(.075*s,.44,0);add(gCyl(.06,.055,.4,10),pants,lp,0,-.2,0);add(gBox(.1,.07,.17),shoes,lp,0,-.405,.03);b.add(lp);c.legs.push(lp)}
 const sari=(L.a||[]).includes('sari');
 if(L.sk&&!sari)add(gCyl(.15,.25,.32,14),m(L.sk),b,0,.38,0,.018);
 if(sari)add(gCyl(.15,.27,.48,14),m(L.sk||'#c25a2a'),b,0,.28,0,.018);
 add(gCyl(.14,.18,.42,14),shirt,b,0,.64,0,.022);
 add(gCyl(.05,.05,.08,8),skin,b,0,.87,0);
 const hd=new THREE.Group();hd.position.y=1.0;b.add(hd);c.hd=hd;
 c.head=add(gSph(.16,24,16),mono?M(mono):faceMat(skin,false),hd,0,0,0,.02);
 hairFor(L.s||'short',hair,hd,add,L,m);
 for(const s of[-1,1]){const ap=new THREE.Group();ap.position.set(.2*s,.82,0);add(gCyl(.045,.04,.34,8),shirt,ap,0,-.17,0);add(gSph(.048,10,8),skin,ap,0,-.36,0);b.add(ap);c.arms.push(ap)}
 accFor(L,c,add,m,hair);
 if(L.wheel){c.wheel=true;const ch=new THREE.Group();g.add(ch);add(gBox(.42,.05,.4),'#2a2d3a',ch,0,.4,0);add(gBox(.42,.42,.04),'#2a2d3a',ch,0,.63,-.21);
  for(const s of[-1,1]){const w=add(geo('wheel',()=>new THREE.TorusGeometry(.24,.028,8,26)),'#3a3d4a',ch,.25*s,.26,-.02,.012);w.rotation.y=Math.PI/2;add(gBox(.012,.44,.02),'#9aa0b0',w,0,0,0);c.wh.push(w);add(gSph(.045,8,6),'#2a2d3a',ch,.17*s,.045,.24)}
  add(gBox(.3,.03,.12),'#2a2d3a',ch,0,.08,.36)}
 if(L.wheel||o.seated){c.seated=true;c.legs.forEach(l=>l.rotation.x=-1.35)}
 if(!o.noShadow){const sh=new THREE.Mesh(gPlane(.95,.95),BLOBM);sh.rotation.x=-Math.PI/2;sh.position.y=.025;sh.renderOrder=1;g.add(sh)}
 g.scale.setScalar(L.h||1);return c}
const BOOKM=M('#c0392b');
function animChar(c,dt,mv){c.t+=dt;const b=c.b;
 if(c.wheel){for(const w of c.wh)w.rotation.x+=mv*dt*5;c.arms.forEach(a=>{a.rotation.x=lerp(a.rotation.x,mv>.05?-.5+Math.sin(c.t*7)*.3:-.3,.2)})}
 else if(!c.seated){if(mv>.05){c.ph+=dt*(5+mv*3.5);const s=Math.sin(c.ph);c.legs[0].rotation.x=s*.65;c.legs[1].rotation.x=-s*.65;c.arms[0].rotation.x=-s*.55;c.arms[1].rotation.x=s*.55;b.position.y=Math.abs(Math.cos(c.ph))*.045}
  else{for(const l of c.legs)l.rotation.x*=.8;for(const a of c.arms)a.rotation.x*=.85;b.position.y*=.8}}
 c.arms[0].rotation.z=lerp(c.arms[0].rotation.z,-.07,.25);c.arms[1].rotation.z=lerp(c.arms[1].rotation.z,.07,.25);
 c.hd.rotation.set(Math.sin(c.t*.7)*.04,Math.sin(c.t*.45)*.2,0);b.rotation.set(0,0,0);b.scale.y=1+Math.sin(c.t*2.2)*.008;
 if(c.talk&&!c.mono){c.tk=(c.tk||0)+dt;const op=Math.floor(c.tk*8)%2===0;c.head.material=faceMat(c.skin,op)}else if(c.tk){c.tk=0;if(!c.mono)c.head.material=faceMat(c.skin,false)}
 const r=c.react;if(!r)return;r.t+=dt;const p=r.t/r.d;if(p>=1){c.react=null;if(c.book)c.book.visible=false;return}
 let k=r.k;if(c.seated&&(k==='jump'||k==='spin'||k==='book'))k='wave';
 switch(k){
  case 'wave':c.arms[0].rotation.z=-2.5+Math.sin(r.t*16)*.35;c.arms[0].rotation.x=0;break;
  case 'jump':b.position.y=Math.sin(p*Math.PI)*.5;c.arms[0].rotation.z=-2.3*Math.sin(p*Math.PI);c.arms[1].rotation.z=2.3*Math.sin(p*Math.PI);break;
  case 'spin':b.rotation.y=p*TAU;break;
  case 'sneeze':c.hd.rotation.x=p<.55?-p*.9:(1-p)*1.1;break;
  case 'laugh':b.position.y=Math.abs(Math.sin(r.t*18))*.06;c.hd.rotation.z=Math.sin(r.t*14)*.15;c.hd.rotation.x=-.2;break;
  case 'clap':c.arms.forEach((a,i)=>{a.rotation.x=-1.25;a.rotation.z=(i?-1:1)*(.12+Math.abs(Math.sin(r.t*14))*.35)});break;
  case 'nod':c.hd.rotation.x=Math.sin(r.t*10)*.22;break;
  case 'book':if(!c.book){c.book=new THREE.Mesh(gBox(.18,.04,.24),BOOKM);addOL(c.book,.012);c.g.add(c.book)}c.book.visible=true;{const f=Math.min(1,p*3);c.book.position.set(.15,lerp(.6,.04,f*f),.25);c.book.rotation.set(f*1.2,0,f*.6);b.rotation.x=p>.35&&p<.8?.45:0;if(p>.8)c.book.position.y=.04+(p-.8)*3}break;
 }}

// ---------- retratos (segundo renderizador) ----------
const PR=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});PR.setSize(256,256,false);PR.outputEncoding=THREE.sRGBEncoding;
const PSC=new THREE.Scene();PSC.add(new THREE.HemisphereLight(0xfff3e0,0x8090b0,.95));{const l=new THREE.DirectionalLight(0xfff0d8,.85);l.position.set(1.5,2.5,3);PSC.add(l)}
const PCAM=new THREE.PerspectiveCamera(24,1,.05,40);
function portrait(L,cv,o={}){const c=makeChar(L,{noShadow:1,seated:o.seated});if(o.open&&!c.mono)c.head.material=faceMat(c.skin,true);PSC.add(c.g);const s=L.h||1;
 if(o.full){PCAM.position.set(.9*s,1.0*s,3.3*s);PCAM.lookAt(0,.6*s,0)}else{PCAM.position.set(.32*s,1.1*s,1.15*s);PCAM.lookAt(0,1.0*s,0)}
 PR.render(PSC,PCAM);const x=cv.getContext('2d');const W=cv.width,H=cv.height;
 if(o.bg!==false){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,o.bg1||'#bfe0ff');g.addColorStop(1,o.bg2||'#fff1d6');x.fillStyle=g;x.fillRect(0,0,W,H)}else x.clearRect(0,0,W,H);
 if(o.sepia)x.filter='sepia(.75) contrast(1.05)';x.drawImage(PR.domElement,0,0,W,H);x.filter='none';PSC.remove(c.g);return cv}

// ---------- objetos dinâmicos ----------
const DYN={flags:[],ducks:[],globe:null,water:[],drops:null,doors:[],pages:{},seeds:[],beams:{},rings:[]};
const WATERT=ctex(256,256,x=>{x.fillStyle='#5fb0e0';x.fillRect(0,0,256,256);x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=3;for(let i=0;i<26;i++){const X=rnd()*256,Y=rnd()*256;x.beginPath();x.ellipse(X,Y,14+rnd()*20,4,0,0,TAU);x.stroke()}},true);
const WATERM=REAL?new THREE.MeshStandardMaterial({map:WATERT,color:C('#9fc6e0'),roughness:.07,metalness:.15,transparent:true,opacity:.86,envMapIntensity:1.4}):TM({map:WATERT,gradientMap:GMAP,transparent:true,opacity:.92});WATERT.repeat.set(3,3);
function lamp(x,y,h=3.1){const p=P0(x,y);p.cyl(0,h/2,0,.05,.08,h,'#2f3446',{seg:8});p.cyl(0,.14,0,.17,.22,.28,'#2f3446',{seg:10});p.box(0,h+.06,0,.36,.06,.36,'#2f3446');p.cone(0,h+.2,0,.26,.22,'#2f3446',{seg:4,ry:Math.PI/4});
 const bulb=new THREE.Mesh(gSph(.15,12,10),LAMPM);bulb.position.set(wx(x),h-.1,wz(y));scene.add(bulb);
 const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:0xffd590,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0}));gl.scale.set(2.6,2.6,1);gl.position.copy(bulb.position);scene.add(gl);LAMPS.push(gl)}
function bench(x,y,ry=0,col='#b0753e'){const p=P0(x,y,ry);p.box(0,.45,0,1.5,.08,.45,col);p.box(0,.7,-.2,1.5,.32,.06,col);for(const s of[-.62,.62]){p.box(s,.22,0,.08,.44,.4,'#3a3a48')}}
let _ts=4242;const trn=()=>(_ts=(_ts*16807)%2147483647)/2147483647;
function blobGeo(r,j=.22,det=1){const g=new THREE.IcosahedronGeometry(r,det);const a=g.attributes.position,m=new Map();for(let i=0;i<a.count;i++){const k=a.getX(i).toFixed(3)+a.getY(i).toFixed(3)+a.getZ(i).toFixed(3);if(!m.has(k))m.set(k,1+(trn()-.5)*2*j);const f=m.get(k);a.setXYZ(i,a.getX(i)*f,a.getY(i)*f*.92,a.getZ(i)*f)}g.computeVertexNormals();return g}
function treeReal(x,y,s,kind){const X=wx(x),Z=wz(y);sAdd(new THREE.CylinderGeometry(.09*s,.19*s,1.6*s,9),'#6b4a30',V(X,.8*s,Z));
 if(kind===1){const G=['#2f6a3c','#386f42','#3f7f4a','#2a5e36'];for(let i=0;i<4;i++){const g=new THREE.ConeGeometry((1.05-i*.2)*s,(1.5-i*.15)*s,11,3);const a=g.attributes.position;for(let k=0;k<a.count;k++){if(a.getY(k)<.6*s){const f=1+(trn()-.5)*.28;a.setX(k,a.getX(k)*f);a.setZ(k,a.getZ(k)*f)}}g.computeVertexNormals();sAdd(g,G[i],V(X,(1.55+i*.62)*s,Z),trn()*3,{edges:false})}return}
 const P=kind===2?['#e9a0b8','#f2b8cc','#e090ac','#d98aa6']:['#4f9040','#5fa046','#6db552','#467f38'];
 const n=6;for(let i=0;i<n;i++){const a=i/n*TAU+trn(),d=(i?.55:0)*s,r=(i?.55+trn()*.2:.85)*s;sAdd(blobGeo(r),P[i%4],V(X+Math.cos(a)*d,(1.95+(i?(trn()-.3)*.5:.15))*s,Z+Math.sin(a)*d),trn()*3,{edges:false})}}
function tree(x,y,s=1,kind=0){if(REAL)return treeReal(x,y,s,kind);const p=P0(x,y);p.cyl(0,.7*s,0,.12*s,.17*s,1.4*s,'#7a5232',{ol:.025,seg:8});
 if(kind===1){p.cone(0,2.1*s,0,.9*s,2.2*s,'#3f7f4a',{ol:.03,seg:9});p.cone(0,2.9*s,0,.65*s,1.5*s,'#4a9054',{ol:.03,seg:9})}
 else{const c=kind===2?'#e9a0b8':'#5fa046';p.sph(0,1.95*s,0,.95*s,c,{ol:.035,seg:11,seg2:8});p.sph(.45*s,1.6*s,.3*s,.6*s,kind===2?'#f2b8cc':'#6db552',{ol:.03,seg:9,seg2:7});p.sph(-.4*s,1.75*s,-.25*s,.55*s,kind===2?'#e090ac':'#589a40',{ol:.03,seg:9,seg2:7})}}
function planter(x,y,s=1){const u=fadeUnit();uMesh(u,gBox(1.1*s,.6,1.1*s),'#d8c8a8',V(wx(x),.3,wz(y)));uMesh(u,new THREE.SphereGeometry(.55*s,10,7),'#5fa046',V(wx(x),.8,wz(y)),0,false)}
function railLine(x1,y1,x2,y2,gaps=[],h=.75,col='#f2ead8'){const hor=y1===y2;let a0=hor?x1:y1;const a1=hor?x2:y2;const segs=[];for(const g of gaps.sort((p,q)=>p[0]-q[0])){segs.push([a0,g[0]]);a0=g[1]}segs.push([a0,a1]);
 for(const[a,b]of segs){if(b-a<10)continue;const c=(a+b)/2,len=(b-a)*U;const X=hor?wx(c):wx(x1),Z=hor?wz(y1):wz(c),ry=hor?0:Math.PI/2;
  sAdd(new THREE.BoxGeometry(len,.12,.24),col,V(X,h,Z),ry);sAdd(new THREE.BoxGeometry(len,.16,.28),col,V(X,.08,Z),ry);
  const n=Math.max(1,Math.floor((b-a)/34));for(let i=0;i<=n;i++){const t=lerp(a,b,i/n);sAdd(new THREE.CylinderGeometry(.055,.075,h-.14,6),col,V(hor?wx(t):X,h/2,hor?Z:wz(t)),0,{edges:false})}}}
function signMesh(tex,w,h,X,Y,Z,ry=0,sc=scene){fitSign(tex,w,h);const m=new THREE.Mesh(gPlane(w,h),new THREE.MeshBasicMaterial({map:tex}));m.position.set(X,Y,Z);m.rotation.y=ry;sc.add(m);return m}
function frame(X,Y,Z,w,h,ry,tex,sc=scene,col='#c8a040'){const g=new THREE.Group();g.position.set(X,Y,Z);g.rotation.y=ry;sc.add(g);
 const fr=new THREE.Mesh(gBox(w+.24,h+.24,.08),M(col));addOL(fr,.02);g.add(fr);const pic=new THREE.Mesh(gPlane(w,h),new THREE.MeshBasicMaterial({map:tex}));pic.position.z=.045;g.add(pic);g.userData.pic=pic;return g}

// ---------- construção da sede ----------
function buildPraca(){
 railLine(900,700,900,1820,[[1236,1364]]);railLine(1660,700,1660,1820,[[1376,1504]]);railLine(900,700,1660,700,[[1216,1344]]);railLine(900,1820,1660,1820,[[1190,1370]]);
 // fonte
 const X=wx(1280),Z=wz(1360);const f=grp(X,Z);f.cyl(0,.2,0,2.8,2.95,.4,'#d9ccb4',{ol:.04,seg:40});sAdd(new THREE.TorusGeometry(2.82,.14,8,48),'#f0e6d2',V(X,.5,Z),0,{rx:Math.PI/2,edges:false,ol:.02});
 const wm=new THREE.Mesh(new THREE.CircleGeometry(2.62,40),WATERM);wm.rotation.x=-Math.PI/2;wm.position.set(X,.46,Z);scene.add(wm);DYN.water.push(wm);
 f.cyl(0,.95,0,.35,.5,1.05,'#d9ccb4',{ol:.03});f.cyl(0,1.5,0,1.1,.5,.26,'#e5d9c2',{ol:.03,seg:28});
 const wm2=new THREE.Mesh(new THREE.CircleGeometry(1.0,28),WATERM);wm2.rotation.x=-Math.PI/2;wm2.position.set(X,1.61,Z);scene.add(wm2);
 f.cyl(0,1.95,0,.18,.25,.7,'#d9ccb4');f.sph(0,2.38,0,.24,'#ffc845',{ol:.02});
 {const n=320,p=new Float32Array(n*3),ph=new Float32Array(n);for(let i=0;i<n;i++)ph[i]=rnd();const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));
  const pts=new THREE.Points(g,new THREE.PointsMaterial({color:0xd8f2ff,size:.11,transparent:true,opacity:.9,depthWrite:false}));scene.add(pts);DYN.drops={pts,ph,X,Z,n}}
 // bandeiras
 for(let i=0;i<9;i++){const x=1000+i*62,y=858-Math.sin(i/8*Math.PI)*26;flag(x,y,4.6,flagTex(i))}flag(1606,812,6.2,flagTex(-1));
 P0(1606,812).cyl(0,.15,0,.45,.55,.3,'#d9ccb4');
 // bancos, candeeiros, canteiros
 for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]])bench(1280+a*175,1360+b*175,Math.atan2(a,b)+Math.PI);
 for(const[x,y]of[[960,980],[1600,980],[960,1560],[1600,1560],[1180,760],[1380,760],[1180,1780],[1380,1780]])lamp(x,y);
 for(const[x,y]of[[940,1780],[1620,1780],[940,1140],[1620,1140]])planter(x,y);
 // posto de acolhimento da Amara
 {const u=fadeUnit(),X=wx(1000),Z=wz(1665);uMesh(u,gBox(2.6,2.0,1.6),'#f4ecdc',V(X,1.0,Z));uMesh(u,gBox(2.9,.2,1.9),'#1f6fd1',V(X,2.1,Z));uMesh(u,gBox(1.8,.7,.04),'#9fd0f0',V(X,1.15,Z+.81));uMesh(u,gBox(2.4,.08,.5),'#b0753e',V(X,.85,Z+1.0),0,false);
  signMesh(signTex(['Acolhimento','Visitantes e cartões']),2.4,.6,wx(1000),2.5,wz(1665)+.96)}
 // fila
 for(let i=0;i<6;i++){const p=P0(1330+i*48,1590);p.cyl(0,.45,0,.04,.04,.9,'#c8a040',{seg:8});p.cyl(0,.03,0,.16,.16,.06,'#c8a040',{seg:12})}
 sAdd(new THREE.BoxGeometry(5*48*U,.06,.03),'#c0392b',V(wx(1330+2.5*48),.82,wz(1590)),0,{edges:false});
 // placa informativa
 {const p=P0(1150,1730);p.box(-.7,.7,0,.08,1.4,.08,'#3a3a48');p.box(.7,.7,0,.08,1.4,.08,'#3a3a48');signMesh(signTex(['Casa Comum das Nações','Sede fictícia · bem-vindos']),1.9,.95,wx(1150),1.35,wz(1730)+.05)}
 // quiosque do Carlos
 {const p=P0(1570,1250);p.box(0,.9,0,1.8,1.8,1.4,'#f6efe0');p.box(0,1.3,.71,1.4,.6,.04,'#2a2140',{edges:false});
  const aw=new THREE.Mesh(new THREE.BoxGeometry(2.2,.12,1.0),TM({map:ctex(128,32,x=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#fff':'#e0533d';x.fillRect(i*16,0,16,32)}}),gradientMap:GMAP}));aw.position.set(wx(1570),1.95,wz(1250)+.9);aw.rotation.x=.35;scene.add(aw);addOL(aw,.02);
  signMesh(signTex(['Chá & Café','do Carlos'],512,200,'#fff2d6','#7a2a1a',false),1.3,.5,wx(1570),2.25,wz(1250)+.72);
  for(const[x,y]of[[1480,1150],[1500,1470]]){const t=P0(x,y);t.cyl(0,.38,0,.04,.04,.76,'#3a3a48',{seg:8});t.cyl(0,.77,0,.42,.42,.05,'#f4ecdc',{seg:18});t.cyl(0,1.4,0,.03,.03,1.3,'#3a3a48',{seg:6});t.cone(0,2.1,0,1.0,.45,'#2f6fd1',{seg:8,ol:.02})}}
 // arco de entrada (desvanece quando tapa a vista)
 {const u=fadeUnit(),Z=wz(1850);uMesh(u,gBox(.6,3.4,.6),'#f2ead8',V(wx(1280)-2.6,1.7,Z));uMesh(u,gBox(.6,3.4,.6),'#f2ead8',V(wx(1280)+2.6,1.7,Z));uMesh(u,gBox(6.0,.5,.7),'#f2ead8',V(wx(1280),3.55,Z));
  uMesh(u,gPlane(4.4,.55),new THREE.MeshBasicMaterial({map:fitSign(signTex(['Bem-vindos','Casa Comum das Nações'],512,128),4.4,.55)}),V(wx(1280),3.55,Z-.37),Math.PI,false);uMesh(u,gPlane(4.4,.55),new THREE.MeshBasicMaterial({map:fitSign(signTex(['Bem-vindos','Casa Comum das Nações'],512,128),4.4,.55)}),V(wx(1280),3.55,Z+.37),0,false)}
}
function flag(x,y,h,tex){const p=P0(x,y);p.cyl(0,h/2,0,.05,.07,h,'#dcdce4',{seg:8});p.sph(0,h+.07,0,.09,'#ffc845');
 const g=new THREE.PlaneGeometry(1.5,.95,12,6);g.translate(.75,0,0);const m=new THREE.Mesh(g,TM({map:tex,gradientMap:GMAP,side:THREE.DoubleSide}));m.position.set(wx(x),h-.52,wz(y));m.rotation.y=-.7;m.castShadow=true;scene.add(m);
 DYN.flags.push({m,base:Float32Array.from(g.attributes.position.array),ph:rnd()*6})}
function buildJardins(){const r=ZONES.jardins.r;
 const hedge=(x1,y1,x2,y2)=>{const hor=y1===y2,len=(hor?x2-x1:y2-y1)*U;sAdd(new THREE.BoxGeometry(hor?len:.6,1.0,hor?.6:len),'#4f8f3f',V(wx((x1+x2)/2),.5,wz((y1+y2)/2)),0,{ol:.03})};
 hedge(100,720,840,720);hedge(100,1820,840,1820);hedge(100,720,100,1820);hedge(840,720,840,1236);hedge(840,1364,840,1820);
 // lago, pontão e patos
 const lg=new THREE.Mesh(new THREE.CircleGeometry(1,40),WATERM);lg.scale.set(170*U,105*U,1);lg.rotation.x=-Math.PI/2;lg.position.set(wx(560),.06,wz(960));scene.add(lg);
 for(let i=0;i<34;i++){const a=i/34*TAU;P0(560+Math.cos(a)*178,960+Math.sin(a)*112).sph(0,.06,0,.22+rnd()*.1,'#bfb7a6',{seg:6,seg2:4})}
 {const p=P0(600,1035);p.box(0,.22,0,1.3,.12,3.4,'#a8743e');for(const s of[-.55,.55])for(const z of[-1.5,0,1.5])p.cyl(s,.1,z,.07,.07,.3,'#6a4a2a',{seg:6})}
 for(let i=0;i<3;i++){const d=new THREE.Group();const bd=new THREE.Mesh(gSph(.22,12,9),M(i?'#f4f0e6':'#8a6a4a'));bd.scale.set(1,.75,1.35);addOL(bd,.015);d.add(bd);const hd=new THREE.Mesh(gSph(.12,10,8),M(i?'#f4f0e6':'#2f7a4a'));hd.position.set(0,.2,.25);addOL(hd,.012);d.add(hd);const bk=new THREE.Mesh(new THREE.ConeGeometry(.05,.14,6),M('#f2a531'));bk.rotation.x=Math.PI/2;bk.position.set(0,.2,.38);d.add(bk);scene.add(d);DYN.ducks.push({g:d,a:i*2.1,r:.55+i*.12})}
 // homenagem a Eleanor Roosevelt com 7 girassóis
 {const p=P0(330,1280);p.cyl(0,.25,0,1.0,1.1,.5,'#d9ccb4',{ol:.03,seg:24});p.cyl(0,.85,0,.55,.62,.7,'#e5dccb',{ol:.03,seg:18});
  const st=makeChar(Object.assign({},DRAFTERS.eleanor.L,{mono:'#a8743e',h:1.25}),{noShadow:1});st.g.position.set(wx(330),1.2,wz(1280));st.g.rotation.y=Math.PI/2;st.arms[0].rotation.z=-.5;scene.add(st.g);DYN.statue=st;
  signMesh(signTex(['Eleanor Roosevelt','1884–1962 · presidiu à comissão'],512,160,'#f6efe0','#3a2a1a',false),1.15,.36,wx(330)+.66,.85,wz(1280),Math.PI/2);
  for(let i=0;i<7;i++){const a=i/7*TAU+.2,sx=330+Math.cos(a)*92,sy=1280+Math.sin(a)*92;const q=P0(sx,sy,Math.atan2(Math.cos(a),Math.sin(a)));q.cyl(0,.7,0,.03,.035,1.4,'#4f8f3f',{seg:6,edges:false});q.box(.12,.6,0,.22,.02,.1,'#5fa046',{edges:false,rz:.4});
   q.cyl(0,1.45,.06,.2,.2,.05,'#f2c531',{seg:12,rx:Math.PI/2-.3,ol:.015});q.cyl(0,1.45,.1,.1,.1,.05,'#6a4020',{seg:10,rx:Math.PI/2-.3,edges:false})}}
 // laranjeira e horta
 {const p=P0(300,1525);p.cyl(0,.75,0,.14,.2,1.5,'#7a5232',{ol:.025,seg:8});p.sph(0,2.1,0,1.05,'#4f9a40',{ol:.035,seg:12,seg2:9});for(let i=0;i<14;i++){const a=rnd()*TAU,e=rnd()*1.2-.3;p.sph(Math.cos(a)*Math.cos(e)*1.02,2.1+Math.sin(e)*1.0,Math.sin(a)*Math.cos(e)*1.02,.1,'#f28a1a')}}
 for(let i=0;i<4;i++){const p=P0(200+i*70,1720);p.box(0,.12,0,1.2,.24,2.8,'#7a4a2a');for(let k=0;k<5;k++)p.sph(0,.32,-1.1+k*.55,.18,k%2?'#7ac050':'#5fa046',{seg:7,seg2:5})}
 // canteiros
 {const sh=new THREE.Shape();sh.moveTo(0,-1.1);sh.bezierCurveTo(-1.6,-.1,-1.2,1.1,0,.5);sh.bezierCurveTo(1.2,1.1,1.6,-.1,0,-1.1);const g=new THREE.ExtrudeGeometry(sh,{depth:.25,bevelEnabled:false});sAdd(g,'#7a4a2a',V(wx(660),0,wz(1650)),0,{rx:-Math.PI/2});
  for(let i=0;i<26;i++){const t=rnd(),u=rnd()*.8;const px=Math.sin(t*TAU)*u*1.1,pz=-(Math.cos(t*TAU)*u*.7+.05);P0(660,1650).sph(px,.34,pz,.11,i%2?'#e0533d':'#f07ab0',{seg:6,seg2:5})}}
 for(const[x,y,c]of[[180,1100,'#8a4fc0'],[760,820,'#f2b631'],[760,1120,'#e0533d']]){const p=P0(x,y);p.cyl(0,.12,0,.9,.95,.24,'#7a4a2a',{seg:16});for(let i=0;i<12;i++){const a=i/12*TAU;p.sph(Math.cos(a)*.6,.32,Math.sin(a)*.6,.12,c,{seg:6,seg2:5})}p.sph(0,.4,0,.18,'#fff',{seg:6,seg2:5})}
 // carrinho de mão, casinha de pássaros, bancos, árvores
 {const p=P0(740,1450,.5);p.box(0,.45,0,.9,.35,.6,'#2f9a68');p.cyl(0,.18,.55,.18,.18,.08,'#2a2a30',{rz:Math.PI/2});p.box(-.25,.35,-.6,.05,.05,.9,'#7a5232');p.box(.25,.35,-.6,.05,.05,.9,'#7a5232')}
 {const p=P0(180,860);p.cyl(0,.9,0,.05,.05,1.8,'#7a5232',{seg:6});p.box(0,1.95,0,.4,.4,.4,'#f2b631');p.cone(0,2.3,0,.36,.3,'#c0392b',{seg:4,ry:Math.PI/4})}
 bench(440,1180,Math.PI/2*0);bench(700,1300,-Math.PI/2);bench(250,1050,Math.PI/2);
 for(const[x,y,s,k]of[[160,780,1.1,1],[780,780,1.0,0],[160,1400,1.2,1],[780,1760,1.1,2],[480,1780,.9,0],[420,760,.9,2],[780,1560,1,1]])tree(x,y,s,k);
 for(const[x,y]of[[500,1180],[300,1720],[760,1000]])lamp(x,y,2.8);
}
function shelf(x,y,lenPx,ry,two,col='#7a4a2a'){const p=P0(x,y,ry),L=lenPx*U;p.box(0,1.1,0,L,2.2,.12,col);for(const s of[-1,1])p.box(s*L/2,1.1,0,.08,2.2,.5,col);for(const h of[.04,.56,1.08,1.6,2.14])p.box(0,h,0,L,.06,.5,col,{edges:h<.1||h>2});
 for(const side of two?[1,-1]:[1])for(const h of[.3,.82,1.34,1.86])p.plane(0,h,.18*side,L-.1,.44,'books',{ry:side<0?Math.PI:0,uvx:L/1.6})}
function table(x,y,ry=0){const p=P0(x,y,ry);p.box(0,.74,0,2.2,.08,1.0,'#9a6a40');for(const a of[-1,1])for(const b of[-1,1])p.box(a*.95,.36,b*.38,.08,.72,.08,'#6a4a2a');
 p.cyl(-.7,.8,0,.12,.14,.06,'#2a2140',{seg:10});p.cyl(-.7,1.05,0,.02,.02,.5,'#c8a040',{seg:6});p.box(.3,.8,.1,.5,.03,.36,'#fff8e6',{rz:.08});p.box(.3,.8,-.25,.5,.03,.3,'#f4ecdc',{edges:false});
 const sh=new THREE.Mesh(gCyl(.08,.22,.2,12),ME('#2f9a68','#ffe0a0',.0));const[a,b]=ro(-.7,0,ry);sh.position.set(wx(x)+a,1.32,wz(y)+b);scene.add(sh);addOL(sh,.012);WINS.push(sh.material);
 for(const s of[-1,1]){const q=P0(x,y,ry);q.box(.4,.42,s*.85,.45,.06,.45,'#b0753e');q.box(.4,.7,s*1.07,.45,.5,.05,'#b0753e')}}
function buildBiblio(){const r=ZONES.biblio.r;const u=zoneWalls(r,2.8,'#f1e4cf',[{s:'l',a:1376,b:1504},{s:'t',a:2036,b:2164}],{win:true});
 SMAT.books=TM({gradientMap:GMAP,map:ctex(512,128,x=>{let X=0;while(X<512){const w=10+rnd()*16;x.fillStyle=['#c0392b','#2f6fd1','#2f9a68','#f2b631','#8a4fc0','#e07a3a','#1fa3b8','#f4ecdc','#5a3a2a'][Math.floor(rnd()*9)];const h=80+rnd()*44;x.fillRect(X,128-h,w-1,h);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(X+2,128-h+12,w-5,3);X+=w}},true)});
 shelf(1890,1080,250,0);shelf(2300,1080,260,0);shelf(2090,1800,640,Math.PI);shelf(2440-12,1440,640,-Math.PI/2);shelf(2280,1260,240,0,true);shelf(2280,1420,240,0,true);
 shelf(2280,1600,240,0,true,'#b0303a');
 table(1980,1240);table(1980,1450);table(1980,1660);
 {const p=P0(2330,1150);p.box(0,.55,0,2.0,1.1,.7,'#8a5a32');p.box(0,1.12,0,2.1,.06,.8,'#b0753e');p.box(.6,1.3,0,.4,.3,.3,'#2a2140');}
 {const p=P0(2340,1300);p.box(0,.45,0,.9,.6,.5,'#5a6a8a');for(let i=0;i<3;i++)p.box(-.3+i*.3,.85,0,.1,.3,.35,['#c0392b','#2f9a68','#f2b631'][i])}
 // globo
 {const p=P0(1830,1430);p.cyl(0,.4,0,.08,.25,.8,'#7a4a2a',{seg:10});const ring=new THREE.Mesh(new THREE.TorusGeometry(.62,.03,6,30),M('#c8a040'));ring.position.set(wx(1830),1.35,wz(1430));ring.rotation.y=.4;scene.add(ring);
  const gt=ctex(512,256,x=>{x.fillStyle='#3a8ad8';x.fillRect(0,0,512,256);x.fillStyle='#7ac050';for(let i=0;i<9;i++){x.beginPath();const cx=rnd()*512,cy=50+rnd()*156;for(let k=0;k<9;k++){const a=k/9*TAU;const rr=20+rnd()*34;x.lineTo(cx+Math.cos(a)*rr*1.4,cy+Math.sin(a)*rr)}x.fill()}x.fillStyle='#f4f0e6';x.fillRect(0,0,512,14);x.fillRect(0,242,512,14)});
  const gl=new THREE.Mesh(gSph(.55,28,18),TM({map:gt,gradientMap:GMAP}));gl.position.set(wx(1830),1.35,wz(1430));gl.rotation.z=.4;addOL(gl,.02);scene.add(gl);DYN.globe=gl}
 {const p=P0(2350,1720);p.box(0,.3,0,2.2,.5,.9,'#2f6fd1');p.box(0,.75,-.35,2.2,.6,.2,'#2f6fd1');for(const s of[-1,1])p.box(s*1.05,.5,0,.2,.5,.9,'#2a5ab8')}
 {const p=P0(1800,1750);for(let i=0;i<6;i++)p.box((rnd()-.5)*.2,.06+i*.1,(rnd()-.5)*.2,.5,.09,.36,['#c0392b','#2f6fd1','#2f9a68','#f2b631'][i%4],{ry:rnd()})}
 for(const[x,y]of[[2100,1120],[1780,1120],[2420,1760]])planter(x,y,.8);
 return u}
function buildPatio(){const r=ZONES.patio.r;const u=zoneWalls(r,2.8,'#f4dcc0',[{s:'b',a:2036,b:2164}],{win:true});
 // mural das mãos
 const mt=ctex(1024,192,x=>{x.fillStyle='#fff6e6';x.fillRect(0,0,1024,192);const sk=['#f6d3b5','#eab68f','#c98e62','#a86b45','#7a4a2c','#5a3520'];for(let i=0;i<22;i++){const X=30+i*45+rnd()*10,Y=60+rnd()*70;x.save();x.translate(X,Y);x.rotate((rnd()-.5)*.8);x.fillStyle=sk[i%6];x.beginPath();x.ellipse(0,10,16,20,0,0,TAU);x.fill();for(let f=0;f<4;f++){x.beginPath();x.ellipse(-12+f*8,-16,4,12,0,0,TAU);x.fill()}x.beginPath();x.ellipse(18,4,4,11,-.8,0,TAU);x.fill();x.strokeStyle=INK;x.lineWidth=2;x.stroke();x.restore()}
  x.fillStyle='#1f6fd1';x.font='800 34px Nunito';x.textAlign='center';x.fillText('Mãos dadas, portas abertas',512,180)});
 signMesh(mt,11,2.06,wx(2040),1.5,wz(120)+.22);
 // tenda de refugiado
 {const sh=new THREE.Shape();sh.moveTo(-1.8,0);sh.lineTo(1.8,0);sh.lineTo(0,2.3);sh.lineTo(-1.8,0);const g=new THREE.ExtrudeGeometry(sh,{depth:3,bevelEnabled:false});g.translate(0,0,-1.5);sAdd(g,'#e8dcb8',V(wx(1850),0,wz(730)),0,{ol:.03});
  const fl=new THREE.Shape();fl.moveTo(-.7,0);fl.lineTo(.7,0);fl.lineTo(0,1.6);fl.lineTo(-.7,0);sAdd(new THREE.ShapeGeometry(fl),'#3a3040',V(wx(1850),.01,wz(730)+1.52),0,{edges:false});
  P0(1850,730).box(0,.02,0,3.0,.04,2.4,'#b0453a',{edges:false});
  {const p=P0(1990,820);p.box(-.4,.55,0,.05,1.1,.05,'#3a3a48');p.box(.4,.55,0,.05,1.1,.05,'#3a3a48');signMesh(signTex(['Exposição','um lar longe de casa'],512,256,'#fffaf0','#13284d',false),1.0,.5,wx(1990),1.15,wz(820)+.04)}
  const p=P0(1930,860);p.box(0,.25,0,.7,.5,.25,'#7a4a2a');p.box(0,.55,0,.25,.06,.06,'#3a2a1a')}
 // árvore dos desejos
 {const p=P0(2300,400);p.cyl(0,.9,0,.16,.24,1.8,'#7a5232',{ol:.025,seg:8});p.sph(0,2.5,0,1.25,'#6db552',{ol:.035,seg:12,seg2:9});
  for(let i=0;i<26;i++){const a=rnd()*TAU,d=.6+rnd()*.6;p.box(Math.cos(a)*d,1.55+rnd()*.25,Math.sin(a)*d,.06,.6,.015,['#e0533d','#2f6fd1','#f2b631','#2f9a68','#8a4fc0','#f07ab0','#fff'][i%7],{edges:false,ry:rnd()*3})}}
 // baloiço, cubos, bancos
 {const p=P0(1860,300,0);p.box(0,.25,0,.2,.5,.3,'#2f6fd1');p.box(0,.55,0,3.2,.08,.32,'#f2b631',{rz:.12});for(const s of[-1,1])p.box(s*1.4,.75+s*.17,0,.08,.3,.4,'#e0533d')}
 for(let i=0;i<4;i++){const p=P0(2100+i*60,260+(i%2)*40);p.box(0,.3,0,.6,.6,.6,['#e0533d','#2f9a68','#f2b631','#2f6fd1'][i],{ry:i*.4})}
 bench(1780,560,Math.PI/2);bench(2400,640,-Math.PI/2);
 for(const[x,y]of[[1780,160],[2420,160],[2420,900]])planter(x,y,.8);lamp(2080,700,2.8);
 return u}
function buildAssembleia(){const r=ZONES.assembleia.r,h=3.6;const u=zoneWalls(r,h,'#efe4d0',[{s:'b',a:1216,b:1344}],{win:true});const F=u.b;
 for(const x of[960,1040,1120,1188,1372,1440,1520,1600]){uMesh(F,gCyl(.26,.3,3.6,14),'#f7f1e4',V(wx(x),1.95,wz(662)),0,false);uMesh(F,gBox(.75,.26,.75),'#e8dcc4',V(wx(x),.13,wz(662)));uMesh(F,gBox(.72,.18,.72),'#e8dcc4',V(wx(x),3.83,wz(662)))}
 uMesh(F,new THREE.BoxGeometry(20,.5,1.1),'#f2e9d8',V(wx(1280),4.17,wz(662)));
 const ft=ctex(1024,64,x=>{x.fillStyle='#f2e9d8';x.fillRect(0,0,1024,64);x.fillStyle='#1f4f9a';x.font='800 40px Georgia';x.textAlign='center';x.fillText('CASA  COMUM  DAS  NAÇÕES',512,48)});
 uMesh(F,gPlane(12,.42),new THREE.MeshBasicMaterial({map:ft}),V(wx(1280),4.17,wz(662)+.56),0,false);
 {const sh=new THREE.Shape();sh.moveTo(-5,0);sh.lineTo(5,0);sh.lineTo(0,1.9);sh.lineTo(-5,0);const g=new THREE.ExtrudeGeometry(sh,{depth:.7,bevelEnabled:false});g.translate(0,0,-.35);uMesh(F,g,'#f2e9d8',V(wx(1280),4.42,wz(662)))}
 uMesh(F,new THREE.CircleGeometry(.7,32),new THREE.MeshBasicMaterial({map:ctex(256,256,x=>{x.fillStyle='#1f6fd1';x.beginPath();x.arc(128,128,128,0,TAU);x.fill();drawEmblem(x,128,128,100)})}),V(wx(1280),5.08,wz(662)+.37),0,false);
 sAdd(new THREE.BoxGeometry(9,.18,1.4),'#e0d4bc',V(wx(1280),.09,wz(690)),0);
 for(const s of[-1,1]){const piv=new THREE.Group();piv.position.set(wx(s<0?1216:1344),0,wz(620));scene.add(piv);const lf=uMesh(F,gBox(1.55,3.0,.12),'#7a4a2a',V(-s*.78,1.5,0),0,true,piv);uMesh(F,gBox(.1,.1,.2),'#c8a040',V(-s*1.35,1.4,.1),0,false,piv);DYN.doors.push({piv,s,o:0})}
 // palco, tribuna e cortinas
 sAdd(new THREE.BoxGeometry(560*U,.55,110*U),'#9a6a40',V(wx(1280),.275,wz(205)),0);sAdd(new THREE.BoxGeometry(300*U,.28,30*U),'#8a5a32',V(wx(1280),.14,wz(272)),0);
 {const p=P0(1190,282);p.box(0,.55,0,.9,1.1,.6,'#6a3a22');p.box(0,1.15,-.05,1.0,.1,.7,'#8a5a32',{rx:.2});}
 {const p=P0(1280,205);p.box(0,1.1,-.4,4.2,.08,.9,'#7a4a2a');for(let i=0;i<5;i++)p.box(-1.6+i*.8,.85,-.85,.5,.6,.45,'#2a3a6a')}
 signMesh(ctex(256,256,x=>{x.fillStyle='#1f6fd1';x.beginPath();x.arc(128,128,124,0,TAU);x.fill();drawEmblem(x,128,128,98)}),2.4,2.4,wx(1280),2.4,wz(120)+.24);
 for(const x of[1000,1160,1400,1560]){sAdd(new THREE.BoxGeometry(1.1,3.3,.2),'#28407a',V(wx(x),1.75,wz(128)),0)}
 // vitral
 {const vt=ctex(256,320,x=>{const cs=['#e0533d','#2f6fd1','#f2b631','#2f9a68','#8a4fc0','#1fa3b8','#f07ab0'];for(let i=0;i<8;i++)for(let k=0;k<10;k++){x.fillStyle=cs[(i*3+k*5)%7];x.fillRect(i*32,k*32,32,32)}x.globalAlpha=.9;drawEmblem(x,128,140,80,'#fff8e0','#ffc845');x.globalAlpha=1;x.strokeStyle=INK;x.lineWidth=5;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32,320);x.stroke()}for(let k=0;k<=10;k++){x.beginPath();x.moveTo(0,k*32);x.lineTo(256,k*32);x.stroke()}});
  const vm=new THREE.Mesh(gPlane(2.0,2.5),new THREE.MeshBasicMaterial({map:vt}));vm.position.set(wx(1600),1.95,wz(120)+.22);scene.add(vm);
  const fr=new THREE.Mesh(gBox(2.3,2.8,.1),M('#3a2a1a'));fr.position.set(wx(1600),1.95,wz(120)+.15);scene.add(fr);
  const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:0xffd8a0,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false}));gl.scale.set(4,4,1);gl.position.set(wx(1600),1.95,wz(120)+.6);scene.add(gl)}
 // cadeiras
 for(const[x0,x1]of[[990,1230],[1340,1580]])for(let y=360;y<=540;y+=45)for(let x=x0;x<=x1;x+=40){const p=P0(x,y);p.box(0,.42,0,.7,.08,.62,'#b0303a',{edges:false});p.box(0,.7,.3,.7,.5,.08,'#b0303a',{edges:false});p.box(0,.2,0,.08,.4,.08,'#3a3a48',{edges:false})}
 for(const[x0,x1]of[[990,1230],[1340,1580]])for(let y=338;y<=520;y+=45)sAdd(new THREE.BoxGeometry((x1-x0+36)*U,.06,.35),'#8a5a32',V(wx((x0+x1)/2),.78,wz(y)),0);
 // porta da sala da Declaração
 {const p=P0(908,300,Math.PI/2);p.box(0,1.4,0,1.8,2.8,.2,'#5a3a22');p.box(0,2.95,0,2.2,.3,.3,'#c8a040');p.box(.6,1.4,.12,.3,.45,.06,'#2a2140');
  signMesh(signTex(['Sala da Declaração','código de 3 algarismos'],512,160,'#fff6e0','#3a2a1a',false),1.6,.5,wx(908)+.16,3.35,wz(300),Math.PI/2);
  const dg=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:0xffe08a,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));dg.scale.set(3,4,1);dg.position.set(wx(908)+.4,1.5,wz(300));scene.add(dg);DYN.doorGlow=dg}
 lamp(1000,600,2.6);lamp(1560,600,2.6);
 return u}
function buildOuter(){
 const lawnT=grassTex();lawnT.repeat.set(60,60);const lawn=new THREE.Mesh(new THREE.PlaneGeometry(420,420),TM({map:lawnT,gradientMap:GMAP}));lawn.rotation.x=-Math.PI/2;lawn.receiveShadow=true;scene.add(lawn);
 const ft=floorTex();const fl=new THREE.Mesh(new THREE.PlaneGeometry(64,48),TM({map:ft,gradientMap:GMAP,transparent:true,alphaTest:.5},{amt:.55}));fl.rotation.x=-Math.PI/2;fl.position.y=.012;fl.receiveShadow=true;scene.add(fl);
 const riv=new THREE.Mesh(new THREE.PlaneGeometry(420,14),WATERM);riv.rotation.x=-Math.PI/2;riv.position.set(0,.03,wz(1920)+14);scene.add(riv);DYN.water.push(riv);
 sAdd(new THREE.BoxGeometry(420,.4,1.2),'#d8ccb0',V(0,.2,wz(1920)+6.4),0);
 for(let i=0;i<90;i++){const a=rnd()*TAU,d=40+rnd()*40;const x=Math.cos(a)*d,z=Math.sin(a)*d*.85;if(z>18&&z<30)continue;const p=grp(x,z);const s=.9+rnd()*.8,k=rnd()<.4?1:0;
  p.cyl(0,.7*s,0,.12*s,.17*s,1.4*s,'#7a5232',{seg:7,edges:false});if(k)p.cone(0,2.2*s,0,.95*s,2.4*s,'#3f7f4a',{ol:.04,seg:8});else p.sph(0,2*s,0,1.0*s,rnd()<.5?'#5fa046':'#6aae4c',{ol:.04,seg:9,seg2:7})}
 const city=[];for(let i=0;i<70;i++){const a=rnd()*TAU,d=110+rnd()*70,w=4+rnd()*8,h=5+rnd()*22;const X=Math.cos(a)*d,Z=Math.sin(a)*d;sAdd(new THREE.BoxGeometry(w,h,w),rnd()<.5?'#b8b4c8':'#c8bca8',V(X,h/2,Z),a,{edges:false});
  const g=new THREE.BoxGeometry(w*.8,h*.7,w+.1);g.translate(0,h*.5,0);g.rotateY(a);g.translate(X,0,Z);city.push(g.toNonIndexed())}
 {const wm=ME('#5a6080','#ffd890',.15);WINS.push(wm);const m=new THREE.Mesh(mergeGeos(city),wm);scene.add(m);m.material.transparent=false}
 for(let i=0;i<10;i++){const a=i/10*TAU+.3,d=230;sAdd(new THREE.SphereGeometry(45+rnd()*25,12,8),'#6f9a5a',V(Math.cos(a)*d,-18,Math.sin(a)*d),0,{edges:false})}
 for(const[x,y]of[[870,1000],[870,1650],[1690,1700],[1690,1000],[1690,640],[870,640],[1500,1960],[1060,1960]])tree(x,y,1.1,rnd()<.5?1:0);
 const pl=[[1280,1360,3.5,1.1],[470,1300,3,1.0],[2080,1450,3,1.0],[2080,520,3,1.0],[1280,420,3.2,.9]];for(const[x,y,hh,i]of pl){const l=new THREE.PointLight(0xffc880,0,16,1.6);l.position.set(wx(x),hh,wz(y));l.userData.i=i;scene.add(l);NIGHTL.push(l)}}

// ---------- páginas, sementes e feixes ----------
const SPARK=TX.glow;
function makePage(n,x,y,yy=1.2){const g=new THREE.Group();g.position.set(wx(x),yy,wz(y));const pm=new THREE.Mesh(gPlane(.55,.7),new THREE.MeshBasicMaterial({map:pageTex(n),side:THREE.DoubleSide}));g.add(pm);
 const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:SPARK,color:0xffe08a,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));gl.scale.set(1.8,1.8,1);g.add(gl);g.visible=false;scene.add(g);
 const bm=new THREE.Mesh(new THREE.CylinderGeometry(.35,.6,14,16,1,true),new THREE.MeshBasicMaterial({color:0xffe08a,transparent:true,opacity:.28,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));bm.position.set(wx(x),7,wz(y));bm.visible=false;scene.add(bm);
 DYN.pages[n]={g,bm,yy};return g}
function makeSeed(i,x,y){const g=new THREE.Group();g.position.set(wx(x),.45,wz(y));const s=new THREE.Mesh(gSph(.13,12,10),ME('#7ac050','#4a9a2a',.5));s.scale.set(.8,1.15,.8);addOL(s,.015);g.add(s);
 const lf=new THREE.Mesh(gBox(.16,.02,.08),M('#4f9a40'));lf.position.set(.08,.17,0);lf.rotation.z=.5;g.add(lf);
 const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:SPARK,color:0xb8ff90,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false}));gl.scale.set(1.1,1.1,1);g.add(gl);scene.add(g);DYN.seeds[i]=g;return g}
function makeRing(){const m=new THREE.Mesh(new THREE.RingGeometry(.42,.56,32),new THREE.MeshBasicMaterial({color:0xffd060,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.y=.04;m.visible=false;
 if(!TX.mark)TX.mark=ctex(128,128,x=>{x.fillStyle='#ff8a3d';x.strokeStyle=INK;x.lineWidth=8;x.beginPath();x.arc(64,64,56,0,TAU);x.fill();x.stroke();x.fillStyle='#fff';x.font='900 84px Nunito, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('!',64,70)});const mk=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.mark,depthTest:false,transparent:true}));mk.renderOrder=10;mk.scale.set(.42,.42,1);mk.position.y=1.85;mk.visible=false;return{m,mk}}
const MOTES=(()=>{const n=160,p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=wx(100+rnd()*2360);p[i*3+1]=.3+rnd()*3;p[i*3+2]=wz(120+rnd()*1700)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));
 const m=new THREE.PointsMaterial({map:SPARK,color:0xfff0a0,size:.28,transparent:true,opacity:.0,blending:THREE.AdditiveBlending,depthWrite:false});const s=new THREE.Points(g,m);scene.add(s);return s})();
const BURST=(()=>{const n=60,p=new Float32Array(n*3),v=new Float32Array(n*3);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));
 const m=new THREE.PointsMaterial({map:SPARK,color:0xffe080,size:.35,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});const s=new THREE.Points(g,m);s.frustumCulled=false;scene.add(s);return{s,p,v,t:9,n}})();
function burst(pos,col=0xffe080,sc){const B=BURST;if(sc&&B.s.parent!==sc)sc.add(B.s);B.s.material.color.set(col);B.t=0;for(let i=0;i<B.n;i++){B.p[i*3]=pos.x;B.p[i*3+1]=pos.y;B.p[i*3+2]=pos.z;const a=rnd()*TAU,e=rnd()*1.2;B.v[i*3]=Math.cos(a)*Math.cos(e)*3;B.v[i*3+1]=Math.sin(e)*3+1;B.v[i*3+2]=Math.sin(a)*Math.cos(e)*3}}
function worldTick(t,dt){
 for(const f of DYN.flags){const a=f.m.geometry.attributes.position,b=f.base;for(let i=0;i<a.count;i++){const x=b[i*3],y=b[i*3+1];a.array[i*3+2]=Math.sin(x*3.4-t*4.2+f.ph+y*.6)*.13*(x/1.5);a.array[i*3+1]=y+Math.sin(x*2-t*3+f.ph)*.03*(x/1.5)}a.needsUpdate=true;f.m.geometry.computeVertexNormals()}
 WATERT.offset.set(t*.02,t*.013);
 const D=DYN.drops;if(D){const a=D.pts.geometry.attributes.position.array;for(let i=0;i<D.n;i++){const p=(D.ph[i]+t*.55)%1;const ang=i*2.399;const r=p*2.1;a[i*3]=D.X+Math.cos(ang)*r;a[i*3+1]=2.45+p*2.2-p*p*4.2;a[i*3+2]=D.Z+Math.sin(ang)*r}D.pts.geometry.attributes.position.needsUpdate=true}
 for(const d of DYN.ducks){d.a+=dt*.25*(d.r>.6?-1:1);const x=wx(560)+Math.cos(d.a)*170*U*d.r,z=wz(960)+Math.sin(d.a)*105*U*d.r;d.g.position.set(x,.1+Math.sin(t*3+d.r*9)*.02,z);d.g.rotation.y=-d.a+(d.r>.6?Math.PI:0)}
 if(DYN.globe)DYN.globe.rotation.y=t*.4;
 for(const k in DYN.pages){const p=DYN.pages[k];if(p.g.visible){p.g.position.y=p.yy+Math.sin(t*2)*.12;p.g.rotation.y=t*1.2}if(p.bm.visible)p.bm.material.opacity=.18+Math.sin(t*3)*.08}
 DYN.seeds.forEach((s,i)=>{if(s&&s.visible){s.position.y=.45+Math.sin(t*2.5+i)*.08;s.rotation.y=t*1.5}});
 MOTES.material.opacity=.15+NIGHT*.6;
 const B=BURST;if(B.t<1.5){B.t+=dt;for(let i=0;i<B.n;i++){B.v[i*3+1]-=dt*3.5;B.p[i*3]+=B.v[i*3]*dt;B.p[i*3+1]+=B.v[i*3+1]*dt;B.p[i*3+2]+=B.v[i*3+2]*dt}B.s.geometry.attributes.position.needsUpdate=true;B.s.material.opacity=Math.max(0,1-B.t/1.5)}
 for(const d of DYN.doors){d.piv.rotation.y=lerp(d.piv.rotation.y,d.o*d.s*-1.7,.05)}}
function buildWorld(){buildOuter();buildPraca();buildJardins();const ub=buildBiblio();const up=buildPatio();const ua=buildAssembleia();sBuild(scene);
 const gate=[];for(const g of GATES){const r=g.r;const side=g.z==='biblio'||g.z==='jardins';const w=side?(r[3]-r[1])*U:(r[2]-r[0])*U;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,2.4),new THREE.MeshBasicMaterial({color:0x9fd4ff,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));
  const gx=side?(g.z==='biblio'?1690:870):(r[0]+r[2])/2,gy=side?(r[1]+r[3])/2:(g.z==='patio'?1000:660);m.position.set(wx(gx),1.2,wz(gy));m.rotation.y=side?Math.PI/2:0;scene.add(m);
  const lk=labelSprite('Fechado','#13284d','#fffdf8',.6);lk.position.set(m.position.x,2.8,m.position.z);scene.add(lk);gate.push({z:g.z,m,lk})}
 return{gate,ub,up,ua}}

// ---------- Paris, 10 de dezembro de 1948 ----------
function buildParis(){const PS=new THREE.Scene();if(REAL)PS.environment=scene.environment;PS.background=C('#1a1426');PS.fog=new THREE.Fog(C('#2a2036'),40,90);
 const hl=new THREE.HemisphereLight(0xfff0d8,0x40304a,.75);PS.add(hl);const dl=new THREE.DirectionalLight(0xffe2b0,.9);dl.position.set(-6,14,10);dl.castShadow=true;dl.shadow.mapSize.set(2048,2048);{const s=dl.shadow.camera;s.left=-22;s.right=22;s.top=22;s.bottom=-22}PS.add(dl);
 for(const x of[-7,0,7]){const l=new THREE.PointLight(0xffd8a0,.9,22,1.5);l.position.set(x,7,-3);PS.add(l)}
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(60,50),M('#7a4a30'));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;PS.add(fl);
 const g=grp(0,0);
 g.box(0,.01,4,3,.02,20,'#8a2a3a',{edges:false});
 g.box(0,6,-13,44,12,.6,'#e9dcc0');g.box(-22,6,0,.6,12,28,'#e3d4b6');g.box(22,6,0,.6,12,28,'#e3d4b6');g.box(0,12.2,0,44,.4,28,'#d8c8a8',{edges:false});
 for(const x of[-18,-12,-6,6,12,18]){g.box(x,6,-12.6,1.0,12,.5,'#f2e9d8')}
 for(const x of[-15,-9,9,15]){g.box(x,5,-12.4,2.8,9,.3,'#28407a')}
 const bk=ctex(1024,512,x=>{const gr=x.createLinearGradient(0,0,0,512);gr.addColorStop(0,'#0b1430');gr.addColorStop(.7,'#2a3a6e');gr.addColorStop(1,'#3a3050');x.fillStyle=gr;x.fillRect(0,0,1024,512);
  x.fillStyle='#fff';for(let i=0;i<120;i++){x.globalAlpha=rnd();x.fillRect(rnd()*1024,rnd()*300,2,2)}x.globalAlpha=1;
  x.fillStyle='#141020';for(let i=0;i<30;i++){const w=30+rnd()*60,h=30+rnd()*80;x.fillRect(rnd()*1024,512-h-40,w,h)}
  x.save();x.translate(560,470);x.fillStyle='#1a1424';x.beginPath();x.moveTo(-90,0);x.quadraticCurveTo(-40,-80,-16,-260);x.lineTo(-6,-400);x.lineTo(6,-400);x.lineTo(16,-260);x.quadraticCurveTo(40,-80,90,0);x.lineTo(55,0);x.quadraticCurveTo(0,-70,-55,0);x.closePath();x.fill();
  x.fillStyle='#ffcf70';for(let i=0;i<160;i++){const t=rnd();const yy=-t*400;const ww=(1-t)*(1-t)*80+6;x.globalAlpha=.6+rnd()*.4;x.fillRect((rnd()-.5)*ww*2,yy,2.5,2.5)}x.globalAlpha=1;x.fillRect(-30,-170,60,5);x.fillRect(-18,-270,36,4);x.restore();
  x.fillStyle='#2a3a6e';x.fillRect(0,470,1024,42);x.fillStyle='rgba(255,207,112,.35)';for(let i=0;i<40;i++)x.fillRect(500+rnd()*120,476+rnd()*30,20,2)});
 signMesh(bk,24,8,0,6.5,-12.65,0,PS);
 for(const x of[-8,0,8]){g.box(x,6.5,-12.5,.35,8.2,.3,'#2a2140',{edges:false})}g.box(0,10.7,-12.5,24.4,.4,.3,'#2a2140',{edges:false});g.box(0,2.35,-12.5,24.4,.4,.3,'#2a2140',{edges:false});
 // tribuna presidencial
 g.box(0,.4,-8.5,16,.8,4,'#8a5a32');g.box(0,1.1,-9.2,9,.6,1.1,'#6a3a22');g.box(0,.55,-6.3,2,1.1,1,'#6a3a22');
 signMesh(signTex(['III Sessão da Assembleia Geral','Paris · Palais de Chaillot · 1948'],1024,180,'#f6ecd4','#3a2a1a',false),9,1.6,0,9.6,-12.3,0,PS);
 // hemiciclo
 const seats=[],rows=[[9,12],[10.6,14],[12.2,16],[13.8,16]];rows.forEach(([r,n],ri)=>{for(let i=0;i<n;i++){const th=-1.0+i/(n-1)*2.0;const x=Math.sin(th)*r,z=-6+Math.cos(th)*r;const y=ri*.38;const ry=Math.atan2(-Math.sin(th),-Math.cos(th));
  const q=grp(x,z,ry);q.box(0,y/2,0,.95,Math.max(y,.02),1.3,'#6a4a32',{edges:ri>0});q.box(0,y+.4,.15,.7,.08,.6,'#7a3040',{edges:false});q.box(0,y+.75,-.35,.9,.06,.4,'#8a5a32');q.box(0,y+.38,-.35,.9,.7,.06,'#6a3a22',{edges:false});seats.push({x,z,y,ry})}});
 sBuild(PS);
 // delegados instanciados
 const N=seats.length;const absent=[5,33];const inst=(gm,col)=>{const mo={color:0xffffff,gradientMap:GMAP};if(col)mo.map=col;const m=new THREE.InstancedMesh(gm,TM(mo,{det:false,cloth:true}),N);m.castShadow=true;PS.add(m);return m};
 const torso=inst(gCyl(.16,.2,.5,10)),head=inst(gSph(.17,16,12),FT[0]||(FT[0]=faceTex(false))),hairI=inst(geo('htop',()=>new THREE.SphereGeometry(.172,22,10,0,TAU,0,Math.PI*.42))),plac=inst(gBox(.42,.3,.03));
 const olT=new THREE.InstancedMesh(gCyl(.16,.2,.5,10),OLM,N),olH=new THREE.InstancedMesh(gSph(.17,16,12),OLM,N);PS.add(olT,olH);
 const suits=['#2a2d3a','#3a3a48','#4a4038','#2d3b4a','#5a4a4a','#3a4a3a'],sk=SKINS,hc=HAIRC;const dele=[];
 const o3=new THREE.Object3D();
 seats.forEach((s,i)=>{const ab=absent.includes(i);dele.push({s,ab,vote:0,up:0,c:new THREE.Color()});
  torso.setColorAt(i,C(suits[i%6]));head.setColorAt(i,C(sk[(i*7)%6]));hairI.setColorAt(i,C(hc[(i*3)%6]));plac.setColorAt(i,C('#f4f0e6'))});
 const D={PS,seats,dele,torso,head,hairI,plac,olT,olH,o3,absent,chars:[],t:0};
 D.layout=()=>{dele.forEach((d,i)=>{const s=d.s;const sc=d.ab?0:1;const put=(m,dy,dz,scl=1)=>{const[a,b]=ro(0,dz,s.ry);o3.position.set(s.x+a,s.y+dy,s.z+b);o3.rotation.set(0,s.ry,0);o3.scale.setScalar(sc*scl);o3.updateMatrix();m.setMatrixAt(i,o3.matrix)};
  put(torso,.78,.05);put(head,1.2,.05);put(hairI,1.2,.05);put(olT,.78,.05,1.08);put(olH,1.2,.05,1.1);const up=d.up;const[a,b]=ro(.3,lerp(-.3,.25,up),s.ry);o3.position.set(s.x+a,s.y+lerp(.82,1.85,up),s.z+b);o3.rotation.set(lerp(-1.4,0,up),s.ry,0);o3.scale.setScalar(sc);o3.updateMatrix();plac.setMatrixAt(i,o3.matrix)});
  for(const m of[torso,head,hairI,plac,olT,olH])m.instanceMatrix.needsUpdate=true;if(plac.instanceColor)plac.instanceColor.needsUpdate=true};
 D.layout();
 // pergaminho da Declaração
 const dt=ctex(512,680,x=>{x.fillStyle='#f6ecd4';x.fillRect(0,0,512,680);x.strokeStyle='#c8a040';x.lineWidth=12;x.strokeRect(14,14,484,652);x.fillStyle='#3a2a1a';x.textAlign='center';x.font='800 34px Georgia';x.fillText('Declaração Universal',256,90);x.fillText('dos Direitos Humanos',256,132);x.fillStyle='rgba(58,42,26,.45)';for(let i=0;i<20;i++)x.fillRect(60,180+i*22,392-(i%4)*40,8)});
 const scroll=new THREE.Mesh(gPlane(1.9,2.5),new THREE.MeshBasicMaterial({map:dt}));scroll.position.set(-5.6,2.45,-7.6);scroll.rotation.y=.35;PS.add(scroll);const sf=new THREE.Mesh(gBox(2.1,2.7,.08),M('#6a3a22'));sf.position.set(-5.63,2.45,-7.68);sf.rotation.y=.35;PS.add(sf);const st=new THREE.Mesh(gCyl(.06,.12,1.1,8),M('#3a2a1a'));st.position.set(-5.6,1.3,-7.75);PS.add(st);
 const sg=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:0xffe08a,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));sg.scale.set(6,6,1);sg.position.set(-5.5,2.45,-7.3);PS.add(sg);D.scrollGlow=sg;
 // quadro de votação
 D.board=ctex(512,320,x=>{});D.drawBoard=(f,c,a)=>{const x=D.board.userData.ctx;x.fillStyle='#1a2a1a';x.fillRect(0,0,512,320);x.strokeStyle='#c8a040';x.lineWidth=10;x.strokeRect(5,5,502,310);x.fillStyle='#e8f0d8';x.textAlign='left';x.font='800 40px Georgia';
  x.fillText('A favor',40,90);x.fillText('Contra',40,170);x.fillText('Abstenções',40,250);x.textAlign='right';x.font='800 60px Georgia';x.fillText(f,470,95);x.fillText(c,470,175);x.fillText(a,470,255);D.board.needsUpdate=true};D.drawBoard(0,0,0);
 {const bm=new THREE.Mesh(gPlane(4,2.5),new THREE.MeshBasicMaterial({map:D.board}));bm.position.set(10.5,4.2,-10.2);bm.rotation.y=-.45;PS.add(bm);const bf=new THREE.Mesh(gBox(4.3,2.8,.1),M('#3a2a1a'));bf.position.set(10.55,4.2,-10.3);bf.rotation.y=-.45;PS.add(bf)}
 // cavaletes com retratos dos redatores
 D.easels=[];
 // confetti
 {const n=260;const cm=new THREE.InstancedMesh(gPlane(.12,.18),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,vertexColors:false,color:0xffffff}),n);const cs=['#e0533d','#2f6fd1','#f2b631','#2f9a68','#8a4fc0','#f07ab0','#ffffff'];const cf=[];for(let i=0;i<n;i++){cm.setColorAt(i,C(cs[i%7]));cf.push({x:(rnd()-.5)*24,y:12+rnd()*14,z:-8+rnd()*16,r:rnd()*6,v:.8+rnd()})}cm.visible=false;PS.add(cm);D.conf={cm,cf}}
 PS.add(BURST.s);
 return D}
