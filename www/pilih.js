(()=>{
const DAFTAR=[
 ['Tentara','karakter.glb',1,0],
 ['X-Bot','models/karakter/xbot.glb',.97,Math.PI],
 ['Robot','models/karakter/robot.glb',.39,Math.PI],
 ['Ksatria','models/karakter/Knight.glb',.72,Math.PI],
 ['Penyihir','models/karakter/Mage.glb',.65,Math.PI],
 ['Barbar','models/karakter/Barbarian.glb',.73,Math.PI]
];
const TULANG={upperleg:'UpLeg',lowerleg:'Leg',foot:'Foot',upperarm:'Arm',lowerarm:'ForeArm',hand:'Hand'};
const KLIP={Idle:['Idle','idle'],Walk:['Walk','walk','Walking','Walking_A'],Run:['Run','run','Running','Running_A']};
function rapikan(g,skala,putar){
 const ganti={};
 g.scene.traverse(o=>{
  if(o.isMesh&&o.parent&&/^handslot/i.test(o.parent.name))o.visible=false;
  const m=o.name.match(/^(upperleg|lowerleg|foot|upperarm|lowerarm|hand)\.?(l|r)$/i);
  if(m){const baru='mixamorig'+(m[2].toLowerCase()=='l'?'Left':'Right')+TULANG[m[1].toLowerCase()];ganti[o.name]=baru;o.name=baru}
 });
 for(const n in KLIP){
  const c=KLIP[n].map(x=>THREE.AnimationClip.findByName(g.animations,x)).find(Boolean);
  if(c)c.name=n;
 }
 g.animations.forEach(c=>c.tracks.forEach(t=>{
  const i=t.name.lastIndexOf('.'),n=t.name.slice(0,i);
  if(ganti[n])t.name=ganti[n]+t.name.slice(i);
 }));
 g.scene.scale.multiplyScalar(skala);g.scene.rotation.y=putar;
}
const lapis=document.createElement('div');
lapis.style.cssText='position:fixed;inset:0;z-index:20;background:linear-gradient(#10233f,#5a3b52);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px';
lapis.innerHTML='<b style="font-size:20px">Pilih Karakter</b>';
document.body.appendChild(lapis);
const r=new THREE.WebGLRenderer({alpha:true,antialias:true});
r.setPixelRatio(Math.min(devicePixelRatio,2));r.outputEncoding=THREE.sRGBEncoding;
const tinggi=Math.min(innerHeight*.42,380);
r.setSize(260,tinggi);lapis.appendChild(r.domElement);
const sc=new THREE.Scene(),kam=new THREE.PerspectiveCamera(35,260/tinggi,.1,50),putaran=new THREE.Group();
kam.position.set(0,1.2,3.6);kam.lookAt(0,.95,0);
const cahaya=new THREE.DirectionalLight(0xffffff,1.6);cahaya.position.set(1,3,4);
sc.add(cahaya,new THREE.HemisphereLight(0xffffff,0x444466,1),putaran);
const baris=document.createElement('div');
baris.style.cssText='display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:600px';
lapis.appendChild(baris);
const mulai=document.createElement('button');mulai.textContent='▶ MAIN';
mulai.style.cssText='padding:12px 44px;border-radius:24px;border:0;background:#f2b33d;color:#111;font-size:18px';
lapis.appendChild(mulai);
let pilihan=0,mix=null,jalan=true;window.diMenu=true;
const L=new THREE.GLTFLoader();
function tampil(i){
 pilihan=i;mulai.disabled=true;
 [...baris.children].forEach((b,j)=>b.style.background=i==j?'#f2b33d':'#0008');
 const[,url,s,p]=DAFTAR[i];
 L.load(url,g=>{
  if(pilihan!=i||!jalan)return;
  rapikan(g,s,p);putaran.clear();putaran.add(g.scene);
  mix=new THREE.AnimationMixer(g.scene);
  const idle=THREE.AnimationClip.findByName(g.animations,'Idle');
  if(idle)mix.clipAction(idle).play();
  mulai.disabled=false;
 },undefined,()=>mulai.textContent='File karakter gagal dimuat');
}
DAFTAR.forEach(([n],i)=>{
 const b=document.createElement('button');b.textContent=n;
 b.style.cssText='padding:9px 14px;border-radius:10px;border:1px solid #fff8;color:#fff';
 b.onclick=()=>tampil(i);baris.appendChild(b);
});
const jam=new THREE.Clock();
r.setAnimationLoop(()=>{const dt=jam.getDelta();putaran.rotation.y+=dt*.6;if(mix)mix.update(dt);r.render(sc,kam)});
const lagu=new Audio('sounds/menu.ogg');lagu.loop=true;lagu.volume=.6;
const nyala=()=>{if(jalan)lagu.play().catch(()=>{})};
nyala();lapis.addEventListener('pointerup',nyala);
mulai.onclick=()=>{
 jalan=false;lagu.pause();window.diMenu=false;r.setAnimationLoop(null);r.dispose();r.forceContextLoss();lapis.remove();
 if(window.utama)utama.gain.value=1;
 const[,url,s,p]=DAFTAR[pilihan];
 muatKarakter(url,g=>rapikan(g,s,p));
};
tampil(0);
})();
