(()=>{
const V=THREE.Vector3,Q=THREE.Quaternion,UP=new V(0,1,0);
const bunyi=n=>{new Audio('sounds/'+n+'.ogg').play().catch(()=>{})};
const acak=a=>a[Math.random()*a.length|0];
const vo=(o,n)=>bunyi('v'+((window.orang||[]).indexOf(o)%2+1)+'_'+n);
const el=(tag,css,t='')=>{const e=document.createElement(tag);e.style.cssText=css;e.textContent=t;document.body.appendChild(e);return e};
const gelap=el('div','position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:8');
const bar=el('div','position:fixed;left:50%;bottom:200px;transform:translateX(-50%);display:flex;gap:6px;white-space:nowrap;z-index:5');
const gelembung=el('div','position:fixed;display:none;background:#fff;color:#111;padding:6px 10px;border-radius:12px;font-size:13px;transform:translate(-50%,-100%);pointer-events:none;max-width:200px');

/* ===== rumah bisa dimasuki ===== */
const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.8});
function kotak(g,w,h,d,c,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);m.receiveShadow=true;g.add(m);return m}
const RZ=360,ruang=new THREE.Group();scene.add(ruang);window.ruang=ruang;
const lantai=kotak(ruang,10,.1,10,0x8a6240,0,-.02,RZ);
const dinding=[[10,3.2,.2,0,-5],[10,3.2,.2,0,5],[.2,3.2,10,-5,0],[.2,3.2,10,5,0]].map(([w,h,d,x,z])=>kotak(ruang,w,h,d,0xe8dcc4,x,1.6,RZ+z));
const atap=new THREE.Mesh(new THREE.PlaneGeometry(10,10),mat(0xf4f0e8));atap.rotation.x=Math.PI/2;atap.position.set(0,3.2,RZ);ruang.add(atap);
kotak(ruang,1.3,2.3,.05,0x6b4a2e,0,1.15,RZ+4.87);
const lampu=new THREE.PointLight(0xffe0b0,0,14);lampu.position.set(0,2.8,RZ);scene.add(lampu);
const tembok=[[-5.3,5.3,RZ-5.3,RZ-4.85],[-5.3,5.3,RZ+4.85,RZ+5.3],[-5.3,-4.85,RZ-5,RZ+5],[4.85,5.3,RZ-5,RZ+5],
 [-3.9,-1.3,RZ-4.6,RZ-3.3],[1.9,4.2,RZ-4,RZ-1.9],[-4.6,-3.6,RZ+3.5,RZ+4.5]];

const pintu=[[40,0],[-40,0],[0,40],[0,-40],[40,40],[-40,-40]].filter(([x,z])=>(x/40*7+z/40*3)%5!==0).map(([bx,bz],i)=>{
 const x=bx-10.62,z=bz-6,g=new THREE.Group();g.position.set(x,0,z-.7);
 const daunPintu=kotak(g,.12,2.3,1.4,[0x7a3b1d,0x1d5c7a,0x2f6b2f][i%3],0,1.15,.7);
 kotak(g,.08,.15,.15,0xf2c14e,-.1,1.1,1.2);scene.add(g);
 const tanda=new THREE.Mesh(new THREE.ConeGeometry(.3,.6,8),new THREE.MeshBasicMaterial({color:0xf2b33d}));
 tanda.rotation.x=Math.PI;tanda.position.set(x-.2,3.1,z);scene.add(tanda);
 return{x,z,g,tanda,nama:['Rumah','Toko','Kafe'][i%3],warna:[0xe8dcc4,0xbfdccb,0xe6b8a0][i%3]};
});

/* ===== pose tulang ===== */
let simpan=[];
function arah(obj,n,a,t,k){
 const b=obj.getObjectByName('mixamorig'+n),c=obj.getObjectByName('mixamorig'+a);if(!b||!c)return;
 const p=b.getWorldPosition(new V()),s=c.getWorldPosition(new V()).sub(p).normalize();
 const w=new Q().setFromUnitVectors(s,t.normalize()).multiply(b.getWorldQuaternion(new Q()));
 simpan.push([b,b.quaternion.clone()]);
 b.quaternion.slerp(b.parent.getWorldQuaternion(new Q()).invert().multiply(w),k);
}
const v3=(h,maju,atas,kiri)=>new V(Math.sin(h)*maju+Math.cos(h)*kiri,atas,Math.cos(h)*maju-Math.sin(h)*kiri);
function tendang(o,h,t){const k=Math.sin(Math.PI*Math.min(1,t/.6));
 arah(o,'RightUpLeg','RightLeg',v3(h,1,0,0),k);arah(o,'RightLeg','RightFoot',v3(h,1,-.1,0),k)}
function angkat(o,h,k){for(const[n,s]of[['Left',1],['Right',-1]]){
 arah(o,n+'Arm',n+'ForeArm',v3(h,.1,.5,s),k);arah(o,n+'ForeArm',n+'Hand',v3(h,.1,1,s*.1),k)}}

/* ===== NPC dan aksi ===== */
let npc=null,aksi=null,ta=0,bicara=0,dekat=null,dalam=null,pindah=null,jarakLama=4.5;
function ucap(siapa,teks,d=2.5){gelembung.textContent=teks;gelembung.siapa=siapa;bicara=d}
function lepas(){if(npc){npc.mode='pulang';npc.t=0;npc.jalan.reset().play();npc.diam.stop()}}
function ambil(o){
 if(npc&&npc!==o)lepas();
 if(!o.sibuk){o.sibuk=true;o.asal=o.m.position.clone()}
 npc=o;o.t=0;o.jalan.stop();o.diam.reset().play();
}
function lakukan(n){
 if(n=='Masuk'||n=='Keluar'){pindah={t:0,p:dekat||dalam,masuk:n=='Masuk',awal:player.position.clone(),sudah:false};bunyi('toggle');return}
 if(!dekat||!dekat.m)return;
 ambil(dekat);aksi=n;ta=0;npc.pukul=false;
 if(n=='Ngobrol'){npc.mode='ngobrol';vo(npc,acak(['correct','congratulations']));ucap(npc,acak(['Halo bro, mau ke mana?','Ferrari merah itu keren banget!','Hati-hati nyetir, jangan ngebut 😅','Di rumah berpintu cokelat ada sofa empuk.','Cuacanya enak buat jalan-jalan.']),3.5)}
 if(n=='Tendang'){npc.mode='kena';npc.diam.stop();npc.jalan.reset().play()}
 if(n=='Angkat tangan'){npc.mode='angkat';vo(npc,'war_cover_me');ucap(npc,acak(['Ampun bro, gue nggak punya apa-apa!','Eh eh, santai dong!','Oke oke, gue angkat tangan!']))}
}
let kunci='';
function tombol(daftar){
 if(daftar.join()==kunci)return;kunci=daftar.join();bar.textContent='';
 for(const n of daftar){const b=document.createElement('button');b.textContent=n;
  b.style.cssText='padding:12px 14px;border-radius:12px;border:2px solid #fff8;background:#000b;color:#fff;font-size:14px';
  b.onclick=()=>lakukan(n);bar.appendChild(b)}
}
function bobot(n){for(const k in act)act[k].setEffectiveWeight(k==n?1:0);mixer.update(0)}

function update(dt){
 if(!walls.includes(tembok[0]))walls.push(...tembok);
 const p=player.position,bebas=!window.infoMobil||infoMobil().mode=='jalan',orang=window.orang||[];
 ta+=dt;bicara-=dt;
 /* warga selalu ada di sekitar pemain */
 if(!dalam)orang.forEach((o,i)=>{if(!o.sibuk&&o.m.position.distanceTo(p)>100){o.bx=Math.round(p.x/40)*40+[0,40,-40,0,40][i%5];o.bz=Math.round(p.z/40)*40+[0,0,0,-40,40][i%5]}});
 dekat=null;
 if(bebas&&!pindah){
  if(dalam){tombol(Math.hypot(p.x,p.z-RZ-4)<2?['Keluar']:[])}
  else{
   const d=pintu.find(q=>Math.hypot(p.x-q.x,p.z-q.z)<2.6);
   const o=orang.find(o=>Math.hypot(p.x-o.m.position.x,p.z-o.m.position.z)<2.8);
   dekat=d||o||null;
   tombol(d?['Masuk']:o?['Ngobrol','Tendang','Angkat tangan']:[]);
  }
 }else tombol([]);
 pintu.forEach(q=>q.tanda.position.y=3.1+Math.sin(performance.now()/300)*.15);

 /* animasi masuk / keluar */
 if(pindah){
  const s=pindah,d=s.p;s.t+=dt;speed=0;
  if(s.t<1&&bobot){
   const tuju=s.masuk?new V(d.x-.6,0,d.z):new V(0,0,RZ+4.3);
   p.lerpVectors(s.awal,tuju,Math.min(1,s.t/.7));
   dir=Math.atan2(tuju.x-s.awal.x,tuju.z-s.awal.z);player.rotation.y=dir+Math.PI;bobot('Walk');
   if(s.masuk)d.g.rotation.y=-1.6*Math.min(1,s.t/.8);
  }
  gelap.style.opacity=s.t<1?Math.max(0,(s.t-.6)/.4):Math.max(0,1-(s.t-1.1)/.5);
  if(s.t>=1&&!s.sudah){
   s.sudah=true;d.g.rotation.y=0;bunyi('land');
   if(s.masuk){dalam=d;p.set(0,0,RZ+3.3);dir=Math.PI;yaw=0;pitch=.25;jarakLama=dist;dist=2.6;lampu.intensity=1.3;dinding.forEach(w=>w.material.color.set(d.warna))}
   else{dalam=null;p.set(d.x-1.4,0,d.z);dir=-Math.PI/2;yaw=Math.PI/2;dist=jarakLama;lampu.intensity=0}
   player.rotation.y=dir+Math.PI;
  }
  if(s.t>1.6){pindah=null;gelap.style.opacity=0}
 }

 /* pose pemain */
 const hp=player.rotation.y-Math.PI;
 if(aksi&&ta<(aksi=='Ngobrol'?3:1.8)){
  if(npc){dir=Math.atan2(npc.m.position.x-p.x,npc.m.position.z-p.z);player.rotation.y=dir+Math.PI}
  if(aksi=='Tendang')tendang(player,hp,ta);
  if(aksi=='Angkat tangan')angkat(player,hp,Math.min(1,ta*4));
 }else aksi=null;

 /* otak NPC */
 if(npc&&npc.sibuk){
  const o=npc,m=o.m.position;o.t+=dt;
  const dx=p.x-m.x,dz=p.z-m.z,j=Math.hypot(dx,dz);let h=Math.atan2(dx,dz);
  const maju=(x,z,laju)=>{const a=Math.atan2(x-m.x,z-m.z),nx=m.x+Math.sin(a)*laju*dt,nz=m.z+Math.cos(a)*laju*dt;
   if(!hit(nx,m.z))m.x=nx;if(!hit(m.x,nz))m.z=nz;return a};
  if(o.mode=='kena'){
   if(o.t>.3){if(!o.pukul){o.pukul=true;bunyi('land');vo(o,'war_medic')}
    if(o.t<.7)maju(m.x-dx,m.z-dz,4);
    else{o.mode='marah';o.t=0;o.serang=0;vo(o,acak(['war_watch_my_back','war_go_go_go','war_target_engaged']));ucap(o,acak(['WOI! Ngapain lu nendang gue?! 😡','Sini lu! Gue bales!','Cari masalah ya lu?!']))}}
  }else if(o.mode=='marah'){
   o.serang-=dt;
   if(j>1.4){h=maju(p.x,p.z,3.2);o.diam.stop();o.jalan.play();o.jalan.timeScale=2}
   else{o.jalan.stop();o.diam.play();if(o.serang<=0){o.serang=1.8;o.pukul=false}}
   if(o.t>10||j>18||dalam||!bebas){vo(o,'wrong');ucap(o,'Awas lu ya, jangan diulangin!');lepas()}
  }else if(o.mode=='pulang'){
   if(m.distanceTo(o.asal)<.3||o.t>8){o.sibuk=false;o.jalan.timeScale=o.laju/1.5;npc=null}
   else{h=maju(o.asal.x,o.asal.z,1.6);o.jalan.timeScale=1}
  }else if(o.t>(o.mode=='angkat'?3:3.5)||j>6)lepas();
  if(npc){
   o.m.rotation.y=h+Math.PI;o.m.visible=true;o.mix.update(dt);
   if(o.mode=='angkat')angkat(o.m,h,Math.min(1,o.t*3));
   if(o.mode=='marah'&&o.serang>1.2){tendang(o.m,h,1.8-o.serang);
    if(!o.pukul&&o.serang<1.5){o.pukul=true;bunyi('land');p.x-=Math.sin(h+Math.PI)*.6;p.z-=Math.cos(h+Math.PI)*.6;ucap(o,'Rasain! 🦵',1.2)}}
  }
 }

 /* gelembung obrolan */
 if(bicara>0&&gelembung.siapa){
  const q=gelembung.siapa.m.position.clone().add(new V(0,2.1,0)).project(cam);
  gelembung.style.display=q.z<1?'block':'none';
  gelembung.style.left=(q.x+1)/2*innerWidth+'px';gelembung.style.top=(1-q.y)/2*innerHeight+'px';
 }else gelembung.style.display='none';
}
const asli=window.efek;
window.efek=dt=>{
 update(dt);asli(dt);
 for(let i=simpan.length-1;i>=0;i--)simpan[i][0].quaternion.copy(simpan[i][1]);
 simpan=[];
};
})();
