// Retarget por deltas em espaço-mundo entre esqueletos Mixamo com poses de referência em T
(function(){
const key=n=>n.replace(/^mixamorig[:]?/,'').replace(/^.*:/,'');
function bonesOf(root){const a=[];root.traverse(o=>{if(o.isBone||/^mixamorig/.test(o.name))a.push(o);});return a;}
function worldQ(b){const q=new THREE.Quaternion();b.updateWorldMatrix(true,false);b.getWorldQuaternion(q);return q;}
// src: {root, clip, refClip?}, tgt: {root, refClip?}
// leva os braços à horizontal (pose em T) para comparar poses iguais
function tPose(root,B){const by={};B.forEach(b=>by[key(b.name)]=b);root.updateMatrixWorld(true);
 const rq=new THREE.Quaternion();root.getWorldQuaternion(rq);const inv=rq.clone().invert();
 for(const [a,c,sx] of[['LeftArm','LeftForeArm',1],['LeftForeArm','LeftHand',1],['RightArm','RightForeArm',-1],['RightForeArm','RightHand',-1]]){const A=by[a],Cc=by[c];if(!A||!Cc)continue;
  root.updateMatrixWorld(true);const pa=new THREE.Vector3(),pc=new THREE.Vector3();A.getWorldPosition(pa);Cc.getWorldPosition(pc);
  const cur=pc.sub(pa).normalize().applyQuaternion(inv);const want=new THREE.Vector3(sx,0,0);
  const d=new THREE.Quaternion().setFromUnitVectors(cur,want);// em espaço do modelo
  const wq=new THREE.Quaternion();A.getWorldQuaternion(wq);const mq=inv.clone().multiply(wq);const nm=d.clone().multiply(mq);const nw=rq.clone().multiply(nm);
  const pq=new THREE.Quaternion();A.parent.getWorldQuaternion(pq);A.quaternion.copy(pq.invert().multiply(nw));}
 root.updateMatrixWorld(true);}
window.retargetWorld=function(srcRoot,clip,srcRef,tgtRoot,tgtRef,fps=30){
 const sB=bonesOf(srcRoot),tB=bonesOf(tgtRoot);const sMap={};sB.forEach(b=>sMap[key(b.name)]=b);
 const sm=new THREE.AnimationMixer(srcRoot),tm=new THREE.AnimationMixer(tgtRoot);
 // poses de referência
 const pose=(mx,root,ref)=>{mx.stopAllAction();if(ref){const a=mx.clipAction(ref);a.play();mx.setTime(0);}root.updateMatrixWorld(true);};
 const sRest={},tRest={};
 // guarda as rotações locais de repouso do alvo para restaurar
 const tLocal0=tB.map(b=>b.quaternion.clone()),sLocal0=sB.map(b=>b.quaternion.clone());
 pose(sm,srcRoot,srcRef);sB.forEach(b=>sRest[b.uuid]=worldQ(b));
 pose(tm,tgtRoot,tgtRef);tPose(tgtRoot,tB);tPose(srcRoot,sB);tB.forEach(b=>tRest[b.uuid]=worldQ(b));sB.forEach(b=>sRest[b.uuid]=worldQ(b));
 const tRestLocal=tB.map(b=>b.quaternion.clone());
 sm.stopAllAction();tm.stopAllAction();sB.forEach((b,i)=>b.quaternion.copy(sLocal0[i]));
 const act=sm.clipAction(clip);act.play();
 const n=Math.max(2,Math.round(clip.duration*fps)+1);const times=new Float32Array(n);
 const vals=tB.map(()=>new Float32Array(n*4));
 const W=new THREE.Quaternion(),D=new THREE.Quaternion(),P=new THREE.Quaternion(),tmp=new THREE.Quaternion();
 for(let f=0;f<n;f++){const t=Math.min(clip.duration,f/fps);times[f]=t;sm.setTime(t);srcRoot.updateMatrixWorld(true);
  // percorre o alvo de cima para baixo
  const tWorld={};
  for(let i=0;i<tB.length;i++){const b=tB[i];const s=sMap[key(b.name)];
   const parentW=b.parent&&tWorld[b.parent.uuid]?tWorld[b.parent.uuid]:(()=>{const q=new THREE.Quaternion();b.parent.getWorldQuaternion(q);return q;})();
   let wt;
   if(s){const ws=worldQ(s);D.copy(ws).multiply(tmp.copy(sRest[s.uuid]).invert());wt=D.clone().multiply(tRest[b.uuid]);}
   else{wt=parentW.clone().multiply(tRestLocal[i]);}
   tWorld[b.uuid]=wt;const local=parentW.clone().invert().multiply(wt);local.toArray(vals[i],f*4);}}
 sm.stopAllAction();sB.forEach((b,i)=>b.quaternion.copy(sLocal0[i]));tB.forEach((b,i)=>b.quaternion.copy(tLocal0[i]));
 const tracks=tB.map((b,i)=>new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',times,vals[i]));
 return new THREE.AnimationClip(clip.name,clip.duration,tracks);};
})();
