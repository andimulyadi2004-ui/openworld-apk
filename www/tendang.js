(()=>{
const V=THREE.Vector3,Q=THREE.Quaternion;
const panjang=['pedang','palu','gitar'];
const tulang=n=>player.getObjectByName('mixamorig'+n);

/* ===== benda ikut arah tangan ===== */
window.aturBenda=(o,n)=>{
 const siku=tulang('RightForeArm'),tangan=tulang('RightHand');
 if(!siku||!tangan)return;
 const a=tangan.getWorldPosition(new V()),lengan=a.clone().sub(siku.getWorldPosition(new V())).normalize();
 const jari=tulang('RightHandMiddle1');if(jari)a.lerp(jari.getWorldPosition(new V()),.75);
 const h=player.rotation.y-Math.PI,depan=new V(Math.sin(h),0,Math.cos(h));
 /* sumbu atas benda tegak lurus lengan, mengarah ke jempol */
 const atas=depan.addScaledVector(lengan,-depan.dot(lengan)).normalize();
 const belakang=lengan.clone().negate(),samping=new V().crossVectors(atas,belakang).normalize();
 o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(samping,atas,belakang));
 const tinggi=o.userData.ukuran?o.userData.ukuran.y:.2;
 o.position.copy(a).addScaledVector(atas,-tinggi*(panjang.includes(n)?.15:.5));
};

/* ===== tendang ===== */
let t=9,simpan=[];
function arah(n,anak,tuju,k){
 const b=tulang(n),c=tulang(anak);if(!b||!c)return;
 const p=b.getWorldPosition(new V()),s=c.getWorldPosition(new V()).sub(p).normalize();
 const w=new Q().setFromUnitVectors(s,tuju.normalize()).multiply(b.getWorldQuaternion(new Q()));
 simpan.push([b,b.quaternion.clone()]);
 b.quaternion.slerp(b.parent.getWorldQuaternion(new Q()).invert().multiply(w),k);
}
const tombol=document.createElement('button');tombol.textContent='🦵';
tombol.style.cssText='position:fixed;right:118px;bottom:66px;width:66px;height:66px;border-radius:50%;border:2px solid #fff8;background:#000a;font-size:28px;z-index:6';
document.body.appendChild(tombol);
tombol.onclick=()=>{
 if(t<.5)return;t=0;
 const p=player.position,h=player.rotation.y-Math.PI,sn=Math.sin(h),cs=Math.cos(h);
 const orang=(window.orang||[]).find(o=>!o.sibuk&&p.distanceTo(o.m.position)<2.8);
 if(orang&&window.tendangNPC){
  tendangNPC(orang);t=9;
  if(window.panggilPolisi)setTimeout(panggilPolisi,900);
  return;
 }
 let kena=false;
 for(const o of window.benda||[]){
  const q=o.m.position,dx=q.x-p.x,dz=q.z-p.z,j=Math.hypot(dx,dz);
  if(j>2.2||q.y>1.6||(dx*sn+dz*cs)/(j||1)<.3)continue;
  o.vx=sn*9;o.vz=cs*9;o.vy=4.5;q.y+=.05;kena=true;
  if(o.tembok)o.tembok.splice(0,4,1e9,1e9,1e9,1e9);
 }
 if(kena)new Audio('sounds/land.ogg').play().catch(()=>{});
};
function geser(dt){
 for(const o of window.benda||[]){
  if(!o.vx&&!o.vz)continue;
  const q=o.m.position,x=q.x+o.vx*dt,z=q.z+o.vz*dt;
  if(hit(x,q.z,.2))o.vx*=-.5;else q.x=x;
  if(hit(q.x,z,.2))o.vz*=-.5;else q.z=z;
  const rem=Math.exp(-(q.y<.1?4:.5)*dt);o.vx*=rem;o.vz*=rem;
  o.m.rotation.y+=Math.hypot(o.vx,o.vz)*dt*.6;
  if(Math.hypot(o.vx,o.vz)<.3&&q.y<3){
   o.vx=o.vz=0;
   if(o.tembok)o.tembok.splice(0,4,q.x-.5,q.x+.5,q.z-.5,q.z+.5);
  }
 }
}
const asli=window.efek;
window.efek=dt=>{
 t+=dt;geser(dt);
 tombol.style.display=!window.infoMobil||infoMobil().mode=='jalan'?'':'none';
 if(t<.5){
  const h=player.rotation.y-Math.PI,k=Math.sin(Math.PI*t/.5),d=new V(Math.sin(h),0,Math.cos(h));
  arah('RightUpLeg','RightLeg',d.clone(),k);arah('RightLeg','RightFoot',d.setY(-.1),k);
 }
 asli(dt);
 for(let i=simpan.length-1;i>=0;i--)simpan[i][0].quaternion.copy(simpan[i][1]);
 simpan=[];
};
})();
