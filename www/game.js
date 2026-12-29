(()=>{
const V=THREE.Vector3,Q=THREE.Quaternion,UP=new V(0,1,0);
const tombol=document.createElement('button');
tombol.style.cssText='position:fixed;right:24px;bottom:160px;width:80px;height:80px;border-radius:50%;border:2px solid #fff8;background:#f2b33d;color:#111;font-size:16px;display:none';
document.body.appendChild(tombol);

/* ===== pejalan kaki ===== */
const orang=window.orang=[];
const s=document.createElement('script');
s.src='https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/utils/SkeletonUtils.js';
s.onload=()=>new THREE.GLTFLoader().load('karakter.glb',g=>{
 const warna=[0x6f8fd0,0xd06f6f,0x6fb07a,0x999999,0xc9a0dc];
 for(let i=0;i<10;i++){
  const m=THREE.SkeletonUtils.clone(g.scene);
  m.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color.set(warna[i%5]);o.castShadow=true;o.frustumCulled=false}});
  const mix=new THREE.AnimationMixer(m),a=mix.clipAction(THREE.AnimationClip.findByName(g.animations,'Walk'));
  const laju=1.1+Math.random()*.6;a.timeScale=laju/1.5;a.time=Math.random();a.play();
  scene.add(m);
  orang.push({m,mix,laju,jalan:a,diam:mix.clipAction(THREE.AnimationClip.findByName(g.animations,"Idle")),u:Math.random()*102.4,bx:[0,1,-1,1,0][i%5]*40,bz:[0,0,0,-1,1][i%5]*40});
 }
});
document.head.appendChild(s);
function jalanin(o,dt){ if(o.sibuk)return;
 o.u=(o.u+o.laju*dt)%102.4;
 const k=o.u/25.6|0,t=o.u%25.6-12.8,e=12.8;
 const[x,z,h]=[[t,-e,Math.PI/2],[e,t,0],[-t,e,-Math.PI/2],[-e,-t,Math.PI]][k];
 o.m.position.set(o.bx+x,.05,o.bz+z);o.m.rotation.y=h+Math.PI;
 o.m.visible=o.m.position.distanceTo(player.position)<70;
 if(o.m.visible)o.mix.update(dt);
}

/* ===== pose tulang ===== */
let simpan=[];
function arahkan(nama,anak,tuju,k){
 const b=player.getObjectByName('mixamorig'+nama),c=player.getObjectByName('mixamorig'+anak);
 if(!b||!c)return;
 const a=b.getWorldPosition(new V()),sekarang=c.getWorldPosition(new V()).sub(a).normalize();
 const d=new Q().setFromUnitVectors(sekarang,tuju.normalize());
 const dunia=d.multiply(b.getWorldQuaternion(new Q()));
 const lokal=b.parent.getWorldQuaternion(new Q()).invert().multiply(dunia);
 simpan.push([b,b.quaternion.clone()]);
 b.quaternion.slerp(lokal,k);
}
function duduk(k,h,setir,motor){
 const f=new V(Math.sin(h),0,Math.cos(h)),kiri=new V(Math.cos(h),0,-Math.sin(h));
 const arah=(a,b,c)=>f.clone().multiplyScalar(a).addScaledVector(UP,b).addScaledVector(kiri,c);
 for(const[n,x]of[['Left',1],['Right',-1]]){
  arahkan(n+'UpLeg',n+'Leg',arah(1,motor?-.3:.1,x*(motor?.35:.12)),k);
  arahkan(n+'Leg',n+'Foot',arah(motor?.1:.55,-1,0),k);
  arahkan(n+'Arm',n+'ForeArm',arah(.6,-.65,x*.2),k);
  arahkan(n+'ForeArm',n+'Hand',arah(1,.2-x*setir*.45,-x*.15),k);
 }
}

/* ===== naik, nyetir, turun ===== */
let mode='jalan',mobil=null,t=0,v=0,h=0,dekat=null;
const awal=new V(),pintu=new V(),kursi=new V();
const posisi=(c,kiri,maju,y)=>new V(
 c.g.position.x+Math.cos(h)*kiri+Math.sin(h)*maju,y,
 c.g.position.z-Math.sin(h)*kiri+Math.cos(h)*maju);
function titik(){
 const m=mobil;
 pintu.copy(posisi(m,m.motor?.8:1.5,0,0));
 kursi.copy(posisi(m,m.motor?0:m.fer?.36:.4,m.motor?-.15:-.15,m.motor?-.12:m.fer?-.52:-.15));
}
tombol.onclick=()=>{
 if(mode=='jalan'&&dekat){
  mobil=dekat;h=mobil.g.rotation.y-(mobil.fer?Math.PI:0);titik();
  awal.copy(player.position);delete mobil.w.c;mobil.w.splice(0,4,1e9,1e9,1e9,1e9);mode='naik';t=0;v=0;
 }else if(mode=='setir'&&Math.abs(v)<3){titik();const opsi=[[mobil.motor?.8:1.5,0],[-1.5,0],[0,-3.6],[0,3.6]].map(([a,b])=>posisi(mobil,a,b,0));pintu.copy(opsi.find(q=>!hit(q.x,q.z))||opsi[0]);mode='turun';t=0;v=0}
};
function bobot(n){for(const k in act)act[k].setEffectiveWeight(k==n?1:0);mixer.update(0)}
function nyetir(dt){
 const gas=-jy,belok=jx;
 v+=gas*(gas*v<0?22:9)*dt;v-=v*.5*dt;v=Math.max(-7,Math.min(24,v));
 h-=belok*1.8*dt*Math.max(-1,Math.min(1,v/7));
 const p=mobil.g.position,x=p.x+Math.sin(h)*v*dt,z=p.z+Math.cos(h)*v*dt;
 const tabrak=[-1.7,0,1.7].some(d=>hit(x+Math.sin(h)*d,z+Math.cos(h)*d,.9));
 if(tabrak||Math.abs(x)>300||Math.abs(z)>300)v*=-.25;else p.set(x,p.y,z);
 mobil.g.rotation.y=h+(mobil.fer?Math.PI:0);
}
function update(dt){
 orang.forEach(o=>jalanin(o,dt));
 const p=player.position;
 if(mode=='jalan'){
  dekat=(window.cars||[]).find(c=>Math.hypot(c.g.position.x-p.x,c.g.position.z-p.z)<3.6);
  tombol.style.display=dekat&&mixer?'block':'none';tombol.textContent='Naik';
  return;
 }
 tombol.style.display=mode=='setir'?'block':'none';tombol.textContent='Turun';
 t+=dt;speed=0;dir=h;
 let k=1;
 if(mode=='naik'){
  if(t<.8){
   p.lerpVectors(awal,pintu,t/.8);
   player.rotation.y=Math.atan2(pintu.x-awal.x,pintu.z-awal.z)+Math.PI;
   bobot('Walk');k=0;
  }else{
   k=THREE.MathUtils.smoothstep(t,.8,1.9);
   p.lerpVectors(pintu,kursi,k);player.rotation.y=h+Math.PI;bobot('Idle');
   if(t>=1.9)mode='setir';
  }
 }else if(mode=='setir'){
  nyetir(dt);titik();p.copy(kursi);player.rotation.y=h+Math.PI;bobot('Idle');
 }else{
  k=1-THREE.MathUtils.smoothstep(t,0,1.1);
  p.lerpVectors(pintu,kursi,k);player.rotation.y=h+Math.PI;bobot('Idle');
  if(t>=1.1){
   mode='jalan';p.y=0;
   mobil.w.c=(mobil.motor?[-.6,0,.6]:[-1.4,0,1.4]).map(d=>[mobil.g.position.x+Math.sin(h)*d,mobil.g.position.z+Math.cos(h)*d,mobil.motor?.4:1]);
  }
 }
 if(k>0)duduk(k,h,mode=='setir'?jx:0,mobil.motor);

 /* kamera kejar mobil */
 if(!pt.size){const s=h+Math.PI-yaw;yaw+=Math.atan2(Math.sin(s),Math.cos(s))*Math.min(1,dt*3)}
 const c=mobil.g.position;
 cam.position.set(c.x+Math.sin(yaw)*7.5,2.2+pitch*4,c.z+Math.cos(yaw)*7.5);
 cam.lookAt(c.x,1,c.z);
 sun.position.copy(c).add(sunOff);sun.target.position.copy(c);
}
window.infoMobil=()=>({mode,v,motor:mobil&&mobil.motor});
const asli=window.efek;
window.efek=dt=>{
 update(dt);asli(dt);
 for(let i=simpan.length-1;i>=0;i--)simpan[i][0].quaternion.copy(simpan[i][1]);
 simpan=[];
};
})();
