(()=>{
const V=THREE.Vector3,L=new THREE.GLTFLoader(),TL=new THREE.TextureLoader(),cache={};
const el=(tag,css,t='',induk=document.body)=>{const e=document.createElement(tag);e.style.cssText=css;e.textContent=t;induk.appendChild(e);return e};
const bunyi=n=>{new Audio('sounds/'+n+'.ogg').play().catch(()=>{})};
/* nama: [ikon, ukuran meter] */
const ITEM={soda:['🥤',.25],burger:['🍔',.3],chiki:['🍟',.35],donat:['🍩',.25],pizza:['🍕',.35],sarung:['🧤',.25],pistol:['🔫',.3],
 pedang:['🗡️',1],palu:['🔨',.9],tong:['🛢️',1],landasan:['⚒️',.8],bebek:['🦆',.5],gitar:['🎸',1],tv:['📺',1.2],
 ban:['⚫',.8],roket:['🚀',.8],bola:['🏐',.7],kerucut:['🚧',.7],jamur:['🍄',.6],kaktus:['🌵',1]};
const BLOK={bata:'🧱',kayu:'🪵',peti:'📦',ubin:'🏁',rumput:'🌿',lava:'🌋',karbon:'⬛',batu:'🪨',air:'💧',emas:'🟨',kaca:'🧊',neon:'💡'};
const ikon=n=>BLOK[n]||ITEM[n][0],makanan=['soda','burger','chiki','donat','pizza'];

function chiki(){
 const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
 g.fillStyle='#e8321e';g.fillRect(0,0,256,256);g.fillStyle='#ffd23c';g.fillRect(0,60,256,110);
 g.fillStyle='#a3160a';g.font='bold 72px sans-serif';g.textAlign='center';g.fillText('CHIKI',128,140);
 const b=new THREE.BoxGeometry(.7,1,.28,8,8,2),p=b.attributes.position;
 for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)*Math.max(.12,1-Math.pow(Math.abs(p.getY(i))*2,4)));
 b.computeVertexNormals();return new THREE.Mesh(b,new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),metalness:.5,roughness:.35}));
}
function mentah(n){
 if(cache[n])return cache[n];
 if(BLOK[n]){
  const m=new THREE.MeshStandardMaterial({roughness:.8});
  if(n=='kaca'){m.color.set(0x9fd8ff);m.transparent=true;m.opacity=.4;m.roughness=.05}
  else if(n=='neon'){m.color.set(0x222222);m.emissive.set(0x22ffcc)}
  else{m.map=TL.load('models/tex/'+n+'.png');
   if(n=='lava'){m.emissive.set(0x883300);m.emissiveMap=m.map}
   if(n=='emas'){m.color.set(0xffc83d);m.metalness=1;m.roughness=.3}}
  return cache[n]=Promise.resolve(new THREE.Mesh(new THREE.BoxGeometry(1,1,1),m));
 }
 if(n=='chiki')return cache[n]=Promise.resolve(chiki());
 if(n=='sarung')return cache[n]=Promise.resolve(new THREE.Mesh(new THREE.IcosahedronGeometry(.5,1),new THREE.MeshStandardMaterial({color:0x7a3cff,emissive:0x3a1a99,flatShading:true})));
 return cache[n]=new Promise((ok,no)=>L.load('models/item/'+n+'.glb',g=>ok(g.scene),undefined,no));
}
/* benda siap pakai: alas di y=0, pusat di tengah */
async function buat(n,ukuran){
 const o=(await mentah(n)).clone(true),w=new THREE.Group(),s=ukuran||(BLOK[n]?1:ITEM[n][1]);w.add(o);
 let b=new THREE.Box3().setFromObject(w);const u=b.getSize(new V());o.scale.multiplyScalar(s/Math.max(u.x,u.y,u.z));
 b=new THREE.Box3().setFromObject(w);const c=b.getCenter(new V());o.position.x-=c.x;o.position.z-=c.z;o.position.y-=b.min.y;
 o.traverse(m=>{if(m.isMesh)m.castShadow=true});w.userData.ukuran=b.getSize(new V());return w;
}

/* ===== inventory 3 slot ===== */
const slot=[null,null,null];let pegang=-1,diTangan=null,versi=0;
window.pegangan=()=>pegang>=0?slot[pegang]:null;
const bar=el('div','position:fixed;left:50%;bottom:8px;transform:translateX(-50%);display:flex;gap:4px;z-index:6');
const kotakSlot=[0,1,2].map(i=>{const b=el('button','width:44px;height:44px;border-radius:8px;background:#000a;font-size:22px;color:#fff;border:2px solid #fff6','',bar);b.onclick=()=>pakai(pegang==i?-1:i);return b});
function pakai(i){
 pegang=i>=0&&slot[i]?i:-1;const v=++versi;
 kotakSlot.forEach((b,j)=>{b.textContent=slot[j]?ikon(slot[j]):'';b.style.borderColor=j==pegang?'#f2b33d':'#fff6'});
 if(diTangan){scene.remove(diTangan);diTangan=null}
 if(pegang>=0)buat(slot[pegang],BLOK[slot[pegang]]?.3:0).then(o=>{if(v!=versi)return;diTangan=o;scene.add(o)}).catch(()=>pesan('Model gagal dimuat'));
}
function ambil(n){let i=slot.indexOf(null);if(i<0)i=pegang>=0?pegang:2;slot[i]=n;bunyi('coin');pakai(i)}
function buang(){slot[pegang]=null;pakai(-1)}
const info=el('div','position:fixed;left:50%;top:120px;transform:translateX(-50%);text-shadow:0 0 4px #000;z-index:6;pointer-events:none');
let waktuPesan=0;function pesan(t){info.textContent=t;waktuPesan=2}

/* ===== vending machine ===== */
const mesin=[[0,0],[40,0],[-40,0],[0,40],[0,-40],[40,40],[80,0],[0,80]].map(([x,z])=>({x:x+12.6,z:z+1}));
const tembokMesin=mesin.map(m=>[m.x-.6,m.x+.6,m.z-.6,m.z+.6]);
mesin.forEach(m=>buat('soda',.1).catch(()=>{}));
mesin.forEach(m=>L.load('models/item/vending.glb',g=>{
 const w=new THREE.Group();w.add(g.scene);let b=new THREE.Box3().setFromObject(w);
 g.scene.scale.multiplyScalar(2.1/(b.max.y-b.min.y));b=new THREE.Box3().setFromObject(w);
 g.scene.position.y-=b.min.y;w.position.set(m.x,0,m.z);w.rotation.y=Math.PI/2;scene.add(w);
}));

/* ===== dunia: taruh, ambil, gravitasi ===== */
const benda=window.benda=[];
const tabrakXZ=(a,b)=>Math.abs(a.m.position.x-b.m.position.x)<(a.u.x+b.u.x)*.45&&Math.abs(a.m.position.z-b.m.position.z)<(a.u.z+b.u.z)*.45;
const depan=j=>new V(player.position.x+Math.sin(dir())*j,0,player.position.z+Math.cos(dir())*j);
const dir=()=>player.rotation.y-Math.PI;
async function taruh(){
 const n=slot[pegang];if(!n)return;buang();
 const m=await buat(n),p=depan(1.6);if(BLOK[n]){p.x=Math.round(p.x);p.z=Math.round(p.z)}
 const o={n,m,u:m.userData.ukuran,vy:0};m.position.set(p.x,0,p.z);
 let atas=0;for(const b of benda)if(tabrakXZ(o,b))atas=Math.max(atas,b.m.position.y+b.u.y);
 m.position.y=atas+2;benda.push(o);scene.add(m);
 if(BLOK[n]){o.tembok=[p.x-.5,p.x+.5,p.z-.5,p.z+.5];walls.push(o.tembok)}
}
function pungut(o){
 benda.splice(benda.indexOf(o),1);scene.remove(o.m);
 const i=walls.indexOf(o.tembok);if(i>=0)walls.splice(i,1);ambil(o.n);
}

/* ===== sarung ajaib ===== */
let diangkat=null,lempar=null;
function angkatNPC(){
 const o=(window.orang||[]).find(o=>!o.sibuk&&o.m.position.distanceTo(player.position)<5);
 if(!o)return pesan('Deketin orangnya dulu');o.sibuk=true;diangkat=o;bunyi('jump');
}
function lemparNPC(){
 const h=dir();lempar={o:diangkat,v:new V(Math.sin(h)*11,7,Math.cos(h)*11),t:0};diangkat=null;bunyi('fall');
}
function summon(){
 const n=['orang','bebek','tong','bola','roket','tv'][Math.random()*6|0],p=depan(3);
 if(n=='orang'){
  const o=(window.orang||[]).find(o=>!o.sibuk&&o!==diangkat);if(!o)return;
  o.sibuk=true;o.m.position.set(p.x,8,p.z);lempar={o,v:new V(),t:0};
 }else buat(n).then(m=>{m.position.set(p.x,8,p.z);scene.add(m);benda.push({n,m,u:m.userData.ukuran,vy:0})});
 bunyi('break');
}

/* ===== tas ===== */
const tas=el('div','position:fixed;inset:8% 6%;background:#111e;border:2px solid #fff6;border-radius:14px;padding:10px;display:none;flex-wrap:wrap;gap:6px;align-content:flex-start;overflow:auto;z-index:15');
for(const n of[...Object.keys(BLOK),...Object.keys(ITEM)]){
 const b=el('button','width:64px;height:56px;border-radius:10px;border:1px solid #fff6;background:#333;color:#fff;font-size:10px','',tas);
 el('div','font-size:22px',ikon(n),b);b.append(n);b.onclick=()=>{tas.style.display='none';ambil(n)};
}
el('button','width:64px;height:56px;border-radius:10px;border:0;background:#b3202a;color:#fff','Tutup',tas).onclick=()=>tas.style.display='none';

/* ===== tombol ===== */
const sarungBtn=el('button','position:fixed;left:8px;top:45%;width:54px;height:54px;border-radius:50%;border:2px solid #fff8;background:#4a22a8cc;font-size:24px;z-index:6','🧤');
sarungBtn.onclick=()=>{const i=slot.indexOf('sarung');i>=0?pakai(pegang==i?-1:i):ambil('sarung')};
const aksi=el('div','position:fixed;left:50%;bottom:252px;transform:translateX(-50%);display:flex;gap:5px;white-space:nowrap;z-index:6');
let kunci='';
function tombol(d){
 const k=d.map(x=>x[0]).join();if(k==kunci)return;kunci=k;aksi.textContent='';
 for(const[t,f]of d)el('button','padding:9px 11px;border-radius:10px;border:2px solid #fff8;background:#000b;color:#fff;font-size:13px',t,aksi).onclick=()=>{f();kunci=null};
}
function update(dt){
 if(!walls.includes(tembokMesin[0]))walls.push(...tembokMesin);
 const p=player.position,jalan=!window.infoMobil||infoMobil().mode=='jalan';
 waktuPesan-=dt;if(waktuPesan<0)info.textContent='';
 bar.style.display=sarungBtn.style.display=jalan?'':'none';bar.style.display=jalan?'flex':'none';
 const n=pegang>=0?slot[pegang]:null,d=[];
 if(jalan){
  if(mesin.some(m=>Math.hypot(p.x-m.x,p.z-m.z)<2.3))for(const x of['soda','burger','chiki'])d.push([ikon(x)+' '+x,()=>ambil(x)]);
  if(n=='sarung'){
   d.push(diangkat?['Lempar',lemparNPC]:['Angkat',angkatNPC],['Summon',summon],['📦 Tas',()=>tas.style.display='flex']);
  }else if(n){
   if(makanan.includes(n))d.push([n=='soda'?'Minum':'Makan',()=>{const m=slot[pegang];buang();bunyi('coin');pesan({soda:'Segerr! 🥤',burger:'Kenyang! Burgernya enak 🍔',chiki:'Kriuk kriuk! 🍟',donat:'Manis banget 🍩',pizza:'Mantap pizzanya 🍕'}[m])}]);
   d.push(['Taruh',taruh]);
  }
  const dk=benda.find(o=>Math.hypot(p.x-o.m.position.x,p.z-o.m.position.z)<1.8);
  if(dk)d.push(['Ambil',()=>pungut(dk)]);
 }
 tombol(d);
 if(diTangan){
  const t=player.getObjectByName('mixamorigRightHand');
  if(t)t.getWorldPosition(diTangan.position);else diTangan.position.set(p.x-Math.cos(dir())*.4,1,p.z+Math.sin(dir())*.4);
  diTangan.position.y-=.08;diTangan.rotation.set(0,player.rotation.y+(n=='pistol'?Math.PI:0),0);window.aturSenjata&&n=='pistol'&&aturSenjata(diTangan);n!='pistol'&&window.aturBenda&&aturBenda(diTangan,n);diTangan.visible=jalan;
 }
 for(const o of benda){
  let lantai=0;for(const b of benda)if(b!==o&&tabrakXZ(o,b)&&b.m.position.y+b.u.y<=o.m.position.y+.05)lantai=Math.max(lantai,b.m.position.y+b.u.y);
  if(o.m.position.y>lantai||o.vy>0){o.vy-=18*dt;o.m.position.y+=o.vy*dt;
   if(o.m.position.y<=lantai){o.m.position.y=lantai;if(o.vy<-4)bunyi('land');o.vy=0}}
 }
 if(diangkat){diangkat.m.position.set(p.x,2.1,p.z);diangkat.m.rotation.x=Math.PI/2;diangkat.mix.update(dt*2)}
 if(lempar){
  const{o,v}=lempar,m=o.m.position;
  if(m.y>.2||v.y>0){v.y-=18*dt;m.addScaledVector(v,dt);o.m.rotation.x+=dt*6;if(hit(m.x,m.z)){v.x*=-.4;v.z*=-.4;m.addScaledVector(v,dt*2)}}
  else{if(!lempar.t)bunyi('land');m.y=.2;o.m.rotation.x=-Math.PI/2;lempar.t+=dt;
   if(lempar.t>2){o.m.rotation.x=0;o.bx=Math.round(m.x/40)*40;o.bz=Math.round(m.z/40)*40;o.sibuk=false;lempar=null}}
  if(lempar)o.m.visible=true;
 }
}
const asli=window.efek;
window.efek=dt=>{update(dt);asli(dt)};
})();
