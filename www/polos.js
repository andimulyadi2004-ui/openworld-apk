(()=>{
const cache=new Map(),langit=new THREE.Color(0x87ceeb);
let aktif=false,hemi;
scene.traverse(o=>{if(o.isHemisphereLight)hemi=o});
function lambert(m,skin){
 const k=m.uuid+skin;
 if(!cache.has(k))cache.set(k,new THREE.MeshLambertMaterial({
  color:m.color,map:m.map,vertexColors:m.vertexColors,transparent:m.transparent,
  opacity:m.opacity,side:m.side,skinning:skin}));
 return cache.get(k);
}
function terapkan(){
 scene.traverse(o=>{
  if(!o.isMesh)return;
  if(aktif&&o.material.isMeshStandardMaterial){
   o.userData.asli=o.material;o.material=lambert(o.material,!!o.isSkinnedMesh);
  }else if(!aktif&&o.userData.asli&&o.material.isMeshLambertMaterial){
   o.material=o.userData.asli;
  }
 });
}
setInterval(()=>{
 const mau=!!window.polos;
 if(mau!=aktif){
  aktif=mau;
  scene.background=aktif?langit:null;
  R.shadowMap.enabled=!aktif;sun.castShadow=!aktif;
  terapkan();
  scene.traverse(o=>{if(o.material)o.material.needsUpdate=true});
 }else if(aktif)terapkan();
},300);
window.gambarPolos=()=>{
 const a=sun.intensity,b=hemi.intensity;
 sun.intensity=.55;hemi.intensity=.6;
 R.setRenderTarget(null);R.render(scene,cam);
 sun.intensity=a;hemi.intensity=b;
};
})();
