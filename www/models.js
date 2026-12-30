(()=>{
const info=$('#info'),J='https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/';
const s=document.createElement('script');s.src=J+'loaders/DRACOLoader.js';s.onload=mulai;document.head.appendChild(s);
async function mulai(){
 info.textContent='Memuat model kota...';
 const L=new THREE.GLTFLoader(),dr=new THREE.DRACOLoader();
 dr.setDecoderPath(J+'libs/draco/gltf/');L.setDRACOLoader(dr);
 const muat=u=>new Promise((ok,no)=>L.load(u,g=>{g.scene.updateMatrixWorld(true);ok(g.scene)},undefined,()=>no(u)));
 const nama=['building-small-a','building-small-b','building-small-c','building-small-d','building-garage',
  'grass-trees','grass-trees-tall','pavement','pavement-fountain','road-straight','road-straight-lightposts','road-intersection'];
 const M={},K={};let fer;
 try{
  await Promise.all(nama.map(async n=>M[n]=await muat('models/city/'+n+'.glb')));
  await Promise.all(['truck-red','truck-yellow','truck-green','motorcycle'].map(async n=>K[n]=await muat('models/race/vehicle-'+n+'.glb')));
  fer=await muat('models/ferrari.glb');
 }catch(e){info.textContent='Gagal memuat '+e;return}

 /* sembunyikan kotak lama */
 scene.children.forEach(o=>{if(o.geometry&&/^(Box|Icosahedron)Geometry$/.test(o.geometry.type))o.visible=false});
 walls.length=0;

 /* susun ubin kota (instancing biar ringan) */
 const antre={},d=new THREE.Object3D();
 function taruh(n,x,y,z,sx,sy,sz,rot=0){
  d.position.set(x,y,z);d.scale.set(sx,sy,sz);d.rotation.y=rot;d.updateMatrix();
  (antre[n]=antre[n]||[]).push(d.matrix.clone());
 }
 for(let i=-7;i<=7;i++)for(let j=-4-3;j<=7;j++){
  const x=i*40,z=j*40,taman=(i*7+j*3)%5===0;
  if(taman){
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    const q=28/3,air=!a&&!b,t=air?'pavement-fountain':(a+b)%2?'grass-trees':'grass-trees-tall';
    taruh(t,x+a*q,-.06*q+.05,z+b*q,q,q,q);
    if(air)walls.push([x-3.5,x+3.5,z-3.5,z+3.5]);
   }
  }else{
   taruh('pavement',x,-.02,z,28,1,28);
   for(const a of[-6,6])for(const b of[-6,6]){
    const n=nama[Math.random()*5|0],t=n=='building-garage'?11:9;
    {const s=Math.sign(a),gr=n=="building-garage";taruh(n,x+a,0,z+b,9,t,9,s*Math.PI/2);(window.pintuKota=window.pintuKota||[]).push({x:x+a+s*3.65,z:z+b+(gr?0:s*1.78),s,gr,lantai:{a:2,b:3,c:3,d:2}[n.slice(-1)]||1});}
    walls.push([x+a-3.7,x+a+3.7,z+b-3.7,z+b+3.7]);
   }
  }
  taruh('road-intersection',x+20,.02,z+20,12,1,12);
  taruh('road-straight',x+20,.02,z,12,1,28);
  taruh('road-straight',x,.02,z+20,12,1,28,Math.PI/2);
  taruh('road-straight-lightposts',x+20,-.37,z,12,8,3);
  taruh('road-straight-lightposts',x,-.37,z+20,12,8,3,Math.PI/2);
 }
 for(const n in antre){
  const list=antre[n],m4=new THREE.Matrix4();
  M[n].traverse(o=>{if(!o.isMesh)return;
   const im=new THREE.InstancedMesh(o.geometry,o.material,list.length);
   list.forEach((m,i)=>im.setMatrixAt(i,m4.multiplyMatrices(m,o.matrixWorld)));
   im.castShadow=!/road|pavement$/.test(n);im.receiveShadow=true;im.frustumCulled=false;scene.add(im);
  });
 }

 /* kendaraan */
 function parkir(model,panjang,x,z){
  const o=model.clone(true),g=new THREE.Group();g.add(o);
  let b=new THREE.Box3().setFromObject(g);
  o.scale.multiplyScalar(panjang/(b.max.z-b.min.z));
  b=new THREE.Box3().setFromObject(g);o.position.y-=b.min.y;
  g.position.set(x,.02,z);
  g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});
  scene.add(g);g.updateMatrixWorld(true);
  b=new THREE.Box3().setFromObject(g);walls.push([b.min.x,b.max.x,b.min.z,b.max.z]);
  (window.cars=window.cars||[]).push({g,fer:model===fer,motor:panjang<3,w:walls[walls.length-1]});return g;
 }
 const std=(c,m,r)=>new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r});
 const kaca=std(0x111a22,.9,.05);kaca.transparent=true;kaca.opacity=.3,velg=std(0xdddddd,1,.3);
 const warna=[0xc4101c,0xf2b705,0x1451b8,0xeeeeee,0x111111];
 for(let i=0;i<10;i++){
  const car=parkir(fer,4.5,i<2?16.5:((i%5)-2)*40+20+(i%2?3.5:-3.5),i<2?(i?28:-6):((i*3)%7-3)*40+7);
  const cat=new THREE.MeshPhysicalMaterial({color:warna[i%5],metalness:.6,roughness:.3,clearcoat:1});
  car.traverse(m=>{if(!m.isMesh)return;
   if(m.name=='body')m.material=cat;
   else if(m.name=='glass')m.material=kaca;
   else if(/^rim|^trim/.test(m.name))m.material=velg;
  });
 }
 const jenis=Object.keys(K);
 for(let i=0;i<20;i++){
  const n=jenis[i%4],x=((i%7)-3)*40+20+(i%2?3.5:-3.5),z=((i*5)%9-4)*40-8;
  parkir(K[n],n=='motorcycle'?2.2:5.2,x,z);
 }
 info.textContent='Joystick: jalan. Geser layar: kamera';
}
})();
