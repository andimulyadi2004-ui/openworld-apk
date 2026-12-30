(()=>{
const L=new THREE.GLTFLoader(),V=THREE.Vector3,Z=360,SKALA=2.2,gudang={};
const muat=n=>gudang[n]||(gudang[n]=new Promise((ok,no)=>L.load('models/perabot/'+n+'.glb',g=>ok(g.scene),undefined,no)));

/* [nama,'b'=belakang/'l'=kiri/'r'=kanan,posisi] [nama,'f',x,z,putar] [nama,'on']=di atas benda sebelumnya */
const RUANG=[
 [['rugRectangle','f',-1,-2,0],['loungeSofa','l',-1.8],['tableCoffee','f',-1.6,-1.8,1],['cabinetTelevision','r',-1.8],['televisionModern','on'],['lampRoundFloor','b',-4],['pottedPlant','b',4],['bookcaseOpen','b',0]],
 [['bedDouble','b',-2],['cabinetBed','b',.6],['lampSquareTable','on'],['bookcaseClosed','r',-2],['coatRackStanding','b',4],['rugRound','f',.5,0,0],['bear','l',1]],
 [['kitchenFridge','b',-4],['kitchenStove','b',-2.6],['kitchenSink','b',-1.3],['kitchenCabinet','b',0],['kitchenCoffeeMachine','on'],['table','f',2,-.5,0],['chair','f',2,.6,2],['chair','f',2,-1.6,0]],
 [['bathtub','b',-2.8],['toilet','b',1],['bathroomSink','b',3],['bathroomMirror','f',3,-4.8,0,2],['washer','r',0],['trashcan','l',0]],
 [['desk','b',-2],['computerScreen','on'],['chairDesk','f',-2,-2.8,2],['bookcaseClosedWide','r',-1.5],['cardboardBoxClosed','l',-2],['plantSmall1','f',3.8,-4,0],['desk','l',1.2],['computerKeyboard','on']],
 [['kitchenBar','f',-2,-2.5,0],['stoolBar','f',-2.6,-1.4,0],['stoolBar','f',-1.4,-1.4,0],['kitchenFridgeLarge','b',-3.5],['radio','b',0],['tableRound','f',2.5,0,0],['chairCushion','f',2.5,1.2,2],['chairCushion','f',2.5,-1.2,0]],
 [['loungeDesignSofa','b',-1.5],['loungeChair','l',0],['televisionVintage','r',-1],['sideTable','b',1.5],['books','on'],['speaker','r',.8],['speaker','r',-3]],
 [['dryer','b',-4],['washer','b',-2.6],['cardboardBoxOpen','f',2,-3,1],['cardboardBoxClosed','f',3.3,-2.2,0],['stairs','r',0],['benchCushion','l',0]]
];
const WARNA=[0xe8dcc4,0xbfdccb,0xe6b8a0,0xc3cfe8];
const jadi={};let aktif=[],sekarang=null;

async function susun(daftar){
 const grup=new THREE.Group(),kotak=[];let dasar=null;
 for(const[n,di,a,b,c,tinggi]of daftar){
  const o=(await muat(n)).clone(true),w=new THREE.Group();w.add(o);o.scale.setScalar(SKALA);
  let bb=new THREE.Box3().setFromObject(w);const tengah=bb.getCenter(new V());
  o.position.set(-tengah.x,-bb.min.y,-tengah.z);
  if(di=='on'){
   w.rotation.y=dasar.putar;w.position.set(dasar.x,dasar.atas,dasar.z);
  }else{
   const putar=di=='l'?Math.PI/2:di=='r'?-Math.PI/2:di=='f'?c*Math.PI/2:0;
   w.rotation.y=putar;w.updateMatrixWorld(true);
   const u=new THREE.Box3().setFromObject(w).getSize(new V());
   const x=di=='l'?-4.88+u.x/2:di=='r'?4.88-u.x/2:a;
   const z=di=='b'?-4.88+u.z/2:di=='f'?b:a;
   w.position.set(x,tinggi||.03,z);
   dasar={x,z,putar,atas:.03+u.y};
   if(u.y>.25&&!tinggi)kotak.push([x-u.x/2,x+u.x/2,Z+z-u.z/2,Z+z+u.z/2]);
  }
  grup.add(w);
 }
 grup.position.z=Z;return{grup,kotak};
}

window.isiRumah=async d=>{
 const h=Math.abs(Math.round(d.x*7+d.z*3)),i=h%RUANG.length;
 sekarang=i;
 for(const j in jadi)jadi[j].grup.visible=false;
 aktif.forEach(k=>{const p=walls.indexOf(k);if(p>=0)walls.splice(p,1)});aktif=[];
 ruang.children.forEach(m=>{if(m.material&&m.material.color&&m.position.y>1&&m.position.y<2)m.material.color.set(WARNA[h%4])});
 try{
  if(!jadi[i]){jadi[i]=await susun(RUANG[i]);ruang.add(jadi[i].grup)}
  if(sekarang!=i)return;
  jadi[i].grup.visible=true;aktif=jadi[i].kotak;walls.push(...aktif);
 }catch(e){console.log('perabot gagal',e)}
};

/* pintu yang berayun saat masuk */
const engsel=new THREE.Group();engsel.visible=false;scene.add(engsel);let daun;
muat('doorway').then(s=>{
 const o=s.clone(true);o.position.x=-.243;engsel.add(o);
 engsel.scale.set(2.78,2.34,2.5);daun=o.getObjectByName('door');
});
window.bukaPintu=(d,k)=>{
 engsel.visible=!!d;if(!d){if(daun)daun.rotation.y=0;return}
 engsel.position.set(d.x+.05*d.s,.2,d.z);engsel.rotation.y=d.s*Math.PI/2;
 if(daun)daun.rotation.y=1.7*k;
};
})();
