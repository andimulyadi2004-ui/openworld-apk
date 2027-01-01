(()=>{
/* hitbox perabot dihitung ulang: cuma yang benar-benar kelihatan */
const RZ=360,asli=window.isiRumah;let urutan=0,punyaku=[];
window.isiRumah=async d=>{
 const no=++urutan;
 await asli(d);
 if(no!=urutan)return;
 const balok=new Set((window.benda||[]).map(o=>o.tembok));
 const tanggaBox=w=>Math.abs(w[0]-3.2)<.01&&Math.abs(w[1]-4.9)<.01;
 /* buang semua hitbox di dalam ruangan, kecuali tangga dan balok */
 for(let i=walls.length-1;i>=0;i--){
  const w=walls[i];
  if(!balok.has(w)&&!tanggaBox(w)&&w[0]>=-4.95&&w[1]<=4.95&&w[2]>=RZ-4.95&&w[3]<=RZ+4.95)walls.splice(i,1);
 }
 ruang.updateMatrixWorld(true);
 punyaku=[];
 ruang.children.forEach(grup=>{
  if(!grup.isGroup||!grup.visible)return;
  grup.children.forEach(benda=>{
   if(!benda.isGroup||!benda.visible)return; /* tangga dan lubang bukan perabot */
   const b=new THREE.Box3().setFromObject(benda);
   if(b.max.y-b.min.y>.25&&b.min.y<.4)punyaku.push([b.min.x,b.max.x,b.min.z,b.max.z]);
  });
 });
 walls.push(...punyaku);
};
})();
