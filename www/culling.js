(()=>{
const UKURAN=120,potongan=[];
let jarakMax=230,waktu=0,bersih=false;
const m=new THREE.Matrix4(),p=new THREE.Vector3();

/* pecah kota jadi petak, biar yang di luar layar dilewati */
function pecah(asli){
 const petak={};
 for(let i=0;i<asli.count;i++){
  asli.getMatrixAt(i,m);p.setFromMatrixPosition(m);
  const k=Math.floor(p.x/UKURAN)+','+Math.floor(p.z/UKURAN);
  (petak[k]=petak[k]||[]).push(m.clone());
 }
 for(const k in petak){
  const[a,b]=k.split(',').map(Number),daftar=petak[k],g=new THREE.BufferGeometry();
  g.index=asli.geometry.index;Object.assign(g.attributes,asli.geometry.attributes);
  const x=(a+.5)*UKURAN,z=(b+.5)*UKURAN;
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(x,10,z),UKURAN*.75+40);
  const im=new THREE.InstancedMesh(g,asli.material,daftar.length);
  daftar.forEach((d,i)=>im.setMatrixAt(i,d));
  im.castShadow=asli.castShadow;im.receiveShadow=asli.receiveShadow;
  scene.add(im);potongan.push({im,x,z});
 }
 scene.remove(asli);
}

function atur(){
 const besar=scene.children.filter(o=>o.isInstancedMesh&&o.count>=30&&!o.frustumCulled);
 if(besar.length){
  besar.forEach(pecah);
  if(!bersih){bersih=true; /* buang kotak lama yang sudah disembunyikan */
   scene.children.filter(o=>o.isMesh&&!o.visible&&/^(Box|Icosahedron)Geometry$/.test(o.geometry.type)).forEach(o=>scene.remove(o));}
 }
 /* orang di belakang kamera tidak digambar */
 (window.orang||[]).forEach(o=>o.m.traverse(s=>{
  if(!s.isSkinnedMesh||s.frustumCulled)return;
  const g=s.geometry;
  if(!g.userData.lebar){g.computeBoundingSphere();g.boundingSphere.radius*=2;g.userData.lebar=1}
  s.frustumCulled=true;
 }));
}

const asliEfek=window.efek;
window.efek=dt=>{
 waktu-=dt;
 if(waktu<0){
  waktu=.4;atur();
  const mode=window.polos||R.getPixelRatio()<1;
  jarakMax=mode?180:R.getPixelRatio()>1?320:230;
  const c=cam.position,dalam=player.position.z>340;
  for(const q of potongan)q.im.visible=!dalam&&Math.hypot(q.x-c.x,q.z-c.z)<jarakMax+UKURAN*.7;
  (window.cars||[]).forEach(k=>k.g.visible=!dalam&&k.g.position.distanceTo(c)<jarakMax*.7);
 }
 asliEfek(dt);
};
})();
