(()=>{
const L=new THREE.GLTFLoader(),Z=360;
/* nama, tinggi (meter), x, z, putaran */
[['GlamVelvetSofa',.95,-2.6,-3.9,0],
 ['SheenChair',1.05,2.4,-3.4,.6],
 ['ChairDamaskPurplegold',1.05,3.7,-2.4,-1],
 ['DiffuseTransmissionPlant',1.2,-4.1,4,0]
].forEach(([n,t,x,z,r])=>L.load('models/rumah/'+n+'.glb',g=>{
 const o=g.scene,w=new THREE.Group();w.add(o);
 let b=new THREE.Box3().setFromObject(w);
 o.scale.multiplyScalar(t/(b.max.y-b.min.y));
 b=new THREE.Box3().setFromObject(w);
 const c=b.getCenter(new THREE.Vector3());
 o.position.x-=c.x;o.position.z-=c.z;o.position.y-=b.min.y;
 w.position.set(x,.03,Z+z);w.rotation.y=r;ruang.add(w);
},undefined,()=>console.log('gagal',n)));
})();
