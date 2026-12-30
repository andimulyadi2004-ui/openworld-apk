(()=>{
const V=THREE.Vector3,Q=THREE.Quaternion,UP=new V(0,1,0),L=new THREE.GLTFLoader();
const el=(tag,css,t='',induk=document.body)=>{const e=document.createElement(tag);e.style.cssText=css;e.textContent=t;induk.appendChild(e);return e};
const bunyi=n=>{new Audio('sounds/'+n).play().catch(()=>{})};
const teks=el('div','position:fixed;left:50%;top:150px;transform:translateX(-50%);background:#0b2a6bdd;color:#fff;padding:7px 12px;border-radius:10px;font-weight:bold;display:none;z-index:9;white-space:nowrap;font-size:13px;pointer-events:none');
const gelap=el('div','position:fixed;inset:0;background:#000;color:#fff;display:grid;place-items:center;font-size:24px;opacity:0;pointer-events:none;z-index:19');
const siren=new Audio('sounds/siren.mp3');siren.loop=true;siren.volume=.35;

/* model polisi dan mobil */
const polisi=new THREE.Group(),mobil=new THREE.Group();polisi.visible=mobil.visible=false;scene.add(polisi,mobil);
let mix,aksiJalan,aksiDiam,bertulang=false;
function pas(o,ukur,sumbu){
 const w=new THREE.Group();w.add(o);let b=new THREE.Box3().setFromObject(w);
 o.scale.multiplyScalar(ukur/(b.max[sumbu]-b.min[sumbu]));b=new THREE.Box3().setFromObject(w);o.position.y-=b.min.y;return w;
}
function pasang(g){
 const cari=r=>g.animations.find(a=>r.test(a.name));
 mix=new THREE.AnimationMixer(g.scene);
 const j=cari(/walk|run/i),d=cari(/idle/i);
 if(j){aksiJalan=mix.clipAction(j);if(d)aksiDiam=mix.clipAction(d)}
}
function tentara(){
 L.load('karakter.glb',g=>{g.scene.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color.set(0x23345f);o.frustumCulled=false}});
  g.scene.rotation.y=Math.PI;pasang(g);bertulang=true;polisi.clear();polisi.add(g.scene)});
}
/* pakai model polisi kalau punya animasi jalan, kalau tidak pakai tentara biru */
L.load('models/polisi/officer.glb',g=>{
 if(!g.animations.some(a=>/walk|run/i.test(a.name)))return tentara();
 pasang(g);polisi.add(pas(g.scene,1.8,'y'));
},undefined,tentara);
L.load('models/polisi/mobil.glb',g=>{
 const w=pas(g.scene,1.6,'y');mobil.add(w);
});
const lampu=[0xff2020,0x2050ff].map((c,i)=>{const l=new THREE.PointLight(c,0,12);l.position.set(i?.5:-.5,2,0);mobil.add(l);return l});

/* suara perintah */
function ucap(t,vo){
 teks.textContent='👮 '+t;teks.style.display='block';waktuTeks=2.5;
 if(window.speechSynthesis){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='id-ID';u.rate=1.1;u.pitch=.8;speechSynthesis.speak(u)}
 else bunyi('v2_'+(vo||'war_go_go_go')+'.ogg');
}
const PERINTAH=['DIAM DI TEMPAT!','JANGAN BERGERAK!','BERHENTI SEKARANG!','ANGKAT TANGAN!','POLISI! DIAM!','JANGAN MELAWAN!','MENYERAH SAJA!','BERHENTI ATAU KAMI TINDAK!'];
let mode='aman',t=0,diam=0,cerewet=0,waktuTeks=0,tembakan=0,bidik=false,jarakLama=4.5,pingsan=0;

window.panggilPolisi=()=>mulai();
function mulai(){
 if(mode!='aman'||player.position.z>340)return;
 const p=player.position,h=player.rotation.y-Math.PI;
 mode='datang';t=0;diam=0;
 mobil.position.set(p.x-Math.sin(h)*40,0,p.z-Math.cos(h)*40);mobil.visible=true;polisi.visible=false;
 lampu.forEach(l=>l.intensity=2);siren.play().catch(()=>{});
 ucap('Perhatian! Polisi datang!','war_target_engaged');
}
function selesai(){
 mode='aman';polisi.visible=mobil.visible=false;lampu.forEach(l=>l.intensity=0);siren.pause();teks.style.display='none';
}
function hukum(judul,m){
 mode='tangkap';t=0;gelap.dataset.judul=judul;ucap(m,'war_cover_me');siren.pause();
}
document.addEventListener('click',e=>{const s=e.target.textContent;if(s=='Tendang'||s=='Lempar')setTimeout(mulai,900)},true);

/* pose tulang */
let simpan=[];
function arah(obj,n,a,tuju,k){
 const b=obj.getObjectByName('mixamorig'+n),c=obj.getObjectByName('mixamorig'+a);if(!b||!c)return;
 const p=b.getWorldPosition(new V()),s=c.getWorldPosition(new V()).sub(p).normalize();
 const w=new Q().setFromUnitVectors(s,tuju.normalize()).multiply(b.getWorldQuaternion(new Q()));
 simpan.push([b,b.quaternion.clone()]);
 b.quaternion.slerp(b.parent.getWorldQuaternion(new Q()).invert().multiply(w),k);
}
const v3=(h,maju,atas,kiri)=>new V(Math.sin(h)*maju+Math.cos(h)*kiri,atas,Math.cos(h)*maju-Math.sin(h)*kiri);

/* pistol */
const aksi=el('div','position:fixed;right:118px;bottom:150px;display:none;flex-direction:column;gap:6px;z-index:6');
const tombol=(t,f)=>{const b=el('button','padding:12px 14px;border-radius:12px;border:2px solid #fff8;background:#000b;color:#fff;font-size:14px',t,aksi);b.onclick=f;return b};
const silang=el('div','position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);font-size:30px;color:#f33;display:none;pointer-events:none','⊕');
function setBidik(v){
 if(v==bidik)return;bidik=v;
 if(v){jarakLama=dist;dist=2.2;pitch=.15}else dist=jarakLama;
}
const garis=new THREE.Line(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0xffe066}));garis.frustumCulled=false;scene.add(garis);
let waktuGaris=0;window.lagiBidik=()=>bidik;
tombol('🎯 Bidik',()=>setBidik(!bidik));
tombol('💥 Tembak',()=>{
 const p=player.position,h=bidik?yaw+Math.PI:player.rotation.y-Math.PI,f=v3(h,1,0,0);
 const awal=new V(p.x,1.35,p.z).addScaledVector(f,.6);
 let ujung=awal.clone().addScaledVector(f,30);
 if(polisi.visible){
  const d=polisi.position.clone().sub(p);d.y=0;const j=d.length();
  if(j<30&&d.normalize().dot(f)>(bidik?.97:.93)){ujung=polisi.position.clone().setY(1.2);pingsan=4;ucap('Aduh! Petugas tertembak!','war_medic')}
 }
 garis.geometry.setFromPoints([awal,ujung]);garis.visible=true;waktuGaris=.08;window.dor&&dor();
 mulai();
});

function update(dt){
 const p=player.position,bersenjata=!!window.pegangan&&pegangan()=='pistol';
 const kaki=!window.infoMobil||infoMobil().mode=='jalan';
 aksi.style.display=bersenjata&&kaki?'flex':'none';
 if(!bersenjata||!kaki)setBidik(false);
 silang.style.display=bidik?'block':'none';
 waktuTeks-=dt;if(waktuTeks<0)teks.style.display='none';
 waktuGaris-=dt;if(waktuGaris<0)garis.visible=false;

 if(bidik){
  if(!jx&&!jy){dir=yaw+Math.PI;player.rotation.y=dir+Math.PI}
 }
 if(bersenjata&&kaki){
  const h=player.rotation.y-Math.PI;
  arah(player,'RightArm','RightForeArm',v3(h,bidik?1:.4,bidik?0:-.8,-.12),1);
  arah(player,'RightForeArm','RightHand',v3(h,1,bidik?.02:-.2,0),1);
  if(bidik){arah(player,'LeftArm','LeftForeArm',v3(h,1,-.15,.1),1);arah(player,'LeftForeArm','LeftHand',v3(h,1,.05,-.45),1)}
 }
 if(mode=='aman'||p.z>340){if(mode!='aman')selesai();return}
 t+=dt;cerewet-=dt;tembakan-=dt;
 lampu.forEach((l,i)=>l.intensity=(Math.floor(t*6)%2==i)?3:0);
 const tenang=kaki?speed<.3&&!jx&&!jy:Math.abs(infoMobil().v)<1;
 const jarak=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const menuju=(o,laju,sisa)=>{
  const dx=p.x-o.position.x,dz=p.z-o.position.z,j=Math.hypot(dx,dz);
  o.rotation.y=Math.atan2(dx,dz);
  if(j>sisa){const s=Math.min(laju*dt,j-sisa);o.position.x+=dx/j*s;o.position.z+=dz/j*s;return true}
  return false;
 };
 if(mode=='tangkap'){
  const h=player.rotation.y-Math.PI;dir=h;speed=0;
  for(const[n,s]of[['Left',1],['Right',-1]]){arah(player,n+'Arm',n+'ForeArm',v3(h,-.35,-1,s*.15),1);arah(player,n+'ForeArm',n+'Hand',v3(h,-.6,-.4,-s*.7),1)}
  p.copy(awalTangkap);
  gelap.style.opacity=Math.max(0,Math.min(1,(t-2.2)*2));
  if(t>2.7)gelap.textContent=gelap.dataset.judul;
  if(t>4.5){selesai();setBidik(false);p.set(20,0,8);dir=Math.PI;yaw=0;gelap.style.opacity=0;gelap.textContent=''}
 }else{
  if(mode=='datang'){
   if(!menuju(mobil,18,9)){mode='kejar';polisi.position.copy(mobil.position).add(new V(1.8,0,0));polisi.visible=true;ucap(PERINTAH[0],'war_watch_my_back');cerewet=3}
  }else{
   if(pingsan>0){pingsan-=dt;polisi.rotation.x=-Math.PI/2;polisi.position.y=.25;if(pingsan<=0){polisi.rotation.x=0;polisi.position.y=0}}
   else{
    const j=jarak(polisi.position,p);
    if(bersenjata&&kaki){
     if(mode!='kabur'&&mode!='tembak'){mode=Math.random()<.3?'kabur':'tembak';tembakan=2.5;
      ucap(mode=='kabur'?'Dia bawa senjata! Mundur!':'JATUHKAN SENJATANYA!',mode=='kabur'?'war_go_go_go':'war_cover_me')}
    }else if(mode!='kejar'){mode='kejar';diam=0}
    let jalanP=false;
    if(mode=='kabur'){
     const a=Math.atan2(polisi.position.x-p.x,polisi.position.z-p.z);polisi.rotation.y=a;
     polisi.position.x+=Math.sin(a)*4*dt;polisi.position.z+=Math.cos(a)*4*dt;jalanP=true;
     if(j>35)selesai();
    }else if(mode=='tembak'){
     jalanP=menuju(polisi,3,8);
     if(tembakan<=0&&j<12){bunyi('break.ogg');garis.geometry.setFromPoints([polisi.position.clone().setY(1.3),new V(p.x,1.2,p.z)]);garis.visible=true;waktuGaris=.4;
      awalTangkap.copy(p);hukum('⚡ KAMU DISETRUM!','Setrum! Jangan melawan!')}
    }else{
     diam=tenang?diam+dt:0;
     if(diam>1.5){
      jalanP=menuju(polisi,1.8,1.1);
      if(!jalanP){
       if(kaki){awalTangkap.copy(p);player.rotation.y=Math.atan2(p.x-polisi.position.x,p.z-polisi.position.z)+Math.PI;hukum('🔒 KAMU DITANGKAP!','Tangan di belakang! Kamu ditangkap!')}
       else if(cerewet<=0){ucap('Turun dari mobil!','war_go_go_go');cerewet=3}
      }else if(cerewet<=0){ucap('Bagus. Tetap diam, jangan bergerak.','correct');cerewet=4}
     }else{
      if(j>18){menuju(mobil,kaki?9:22,7);if(jarak(mobil.position,polisi.position)>6)polisi.position.copy(mobil.position).add(new V(1.8,0,0))}
      jalanP=menuju(polisi,4.5,tenang?5:3);
      if(cerewet<=0){ucap(PERINTAH[Math.random()*PERINTAH.length|0],'war_watch_my_back');cerewet=3.2}
      if(j>70)selesai();
     }
    }
    if(mix){
     if(aksiJalan){if(jalanP){aksiJalan.play();aksiJalan.paused=false;if(aksiDiam)aksiDiam.stop()}else if(aksiDiam){aksiJalan.stop();aksiDiam.play()}else aksiJalan.paused=true}
     mix.update(dt);
    }
   }
  }
 }
}
const awalTangkap=new V();
const asli=window.efek;
window.efek=dt=>{
 update(dt);asli(dt);
 for(let i=simpan.length-1;i>=0;i--)simpan[i][0].quaternion.copy(simpan[i][1]);
 simpan=[];
};
})();
