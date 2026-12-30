(()=>{
const V=THREE.Vector3,Q=THREE.Quaternion,RZ=360,SX=3.95;
const el=(tag,css,t='',induk=document.body)=>{const e=document.createElement(tag);e.style.cssText=css;e.textContent=t;induk.appendChild(e);return e};
const gelap=el('div','position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:9;transition:opacity .25s');
const label=el('div','position:fixed;right:10px;top:10px;text-shadow:0 0 4px #000;z-index:6;pointer-events:none');
let rumah=null,lantai=0,kunci='',naik=null;window.lantaiKe=0;

/* ===== tangga ===== */
const tangga=new THREE.Group();tangga.visible=false;ruang.add(tangga);
new THREE.GLTFLoader().load('models/perabot/stairs.glb',g=>{
 const o=g.scene,w=new THREE.Group();w.add(o);
 let b=new THREE.Box3().setFromObject(w);const u=b.getSize(new V());
 o.scale.set(3.6/u.x,3.2/u.y,1.4/u.z);
 b=new THREE.Box3().setFromObject(w);const c=b.getCenter(new V());
 o.position.x-=c.x;o.position.z-=c.z;o.position.y-=b.min.y;
 w.rotation.y=Math.PI/2;w.position.set(SX,.03,RZ-.9);tangga.add(w);
});
/* hitbox hanya badan tangga, ujung bawahnya terbuka */
const badan=[3.2,4.9,RZ-2.7,RZ+.8];
/* lubang tangga turun: di depan kaki tangga naik */
const lubang=new THREE.Group();lubang.visible=false;ruang.add(lubang);
(()=>{
 const balok=(w,h,d,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:c,roughness:.9}));m.position.set(x,y,z);lubang.add(m)};
 balok(1.5,.02,2.5,0x0d0a08,SX,.04,RZ+3.45);
 for(let i=0;i<5;i++)balok(1.4,.02,.3,[0x8a5a33,0x744a2a,0x5c3a20,0x452b18,0x2e1d10][i],SX,.06,RZ+2.4+i*.5);
 for(const x of[-.79,.79]){
  for(let z=2.25;z<=4.7;z+=.6)balok(.08,.95,.08,0x6b4a2e,SX+x,.48,RZ+z);
  balok(.12,.08,2.55,0x8a5a33,SX+x,.98,RZ+3.47);
 }
 balok(1.7,.08,.12,0x8a5a33,SX,.98,RZ+4.73);
})();

/* ===== isi tiap lantai ===== */
const asliIsi=window.isiRumah;
window.isiRumah=async d=>{
 if(rumah!==d){rumah=d;lantai=0}
 window.lantaiKe=lantai;kunci=d.x+','+d.z+':'+lantai;
 const banyak=d.lantai>1;
 await asliIsi({x:d.x,z:d.z+lantai});
 const puncak=banyak&&lantai==d.lantai-1;tangga.visible=banyak&&!puncak;lubang.visible=banyak&&lantai>0;
 const i=walls.indexOf(badan);
 if(banyak&&!puncak&&i<0)walls.push(badan);else if((!banyak||puncak)&&i>=0)walls.splice(i,1);
 ruang.children.forEach(m=>{
  if(m.isMesh&&Math.abs(m.position.y-1.15)<.01){m.material.color.set(0x6b4a2e);m.visible=lantai==0}
  if(m.isGroup&&m!==tangga&&m!==lubang)m.children.forEach(w=>w.visible=!(banyak&&w.position.x>2.2));
 });
 if(banyak)for(let j=walls.length-1;j>=0;j--){const k=walls[j];
  if(k!==badan&&k[0]>2&&k[1]<=5&&k[2]>RZ-5.1&&k[3]<RZ+5.1)walls.splice(j,1)}
};
const aksi=el('div','position:fixed;left:50%;bottom:300px;transform:translateX(-50%);display:flex;gap:6px;z-index:6;white-space:nowrap');
function tombolTangga(t,arah){
 const b=el('button','padding:11px 14px;border-radius:12px;border:2px solid #fff8;background:#000c;color:#fff',t,aksi);
 b.onclick=()=>{naik={t:0,arah,pindah:false};new Audio('sounds/toggle.ogg').play().catch(()=>{})};return b;
}
const btNaik=tombolTangga('⬆ Naik',1),btTurun=tombolTangga('⬇ Turun',-1);

/* ===== loncat ===== */
let vy=0,h=0,simpan=[];
const loncat=el('button','position:fixed;right:24px;bottom:325px;width:64px;height:64px;border-radius:50%;border:2px solid #fff8;background:#000a;font-size:26px;z-index:6','🦘');
loncat.onclick=()=>{if(h==0&&!naik){vy=5.2;h=.001;new Audio('sounds/jump.ogg').play().catch(()=>{})}};
function tekuk(n,anak,tuju,k){
 const b=player.getObjectByName('mixamorig'+n),c=player.getObjectByName('mixamorig'+anak);if(!b||!c)return;
 const p=b.getWorldPosition(new V()),s=c.getWorldPosition(new V()).sub(p).normalize();
 const w=new Q().setFromUnitVectors(s,tuju.normalize()).multiply(b.getWorldQuaternion(new Q()));
 simpan.push([b,b.quaternion.clone()]);
 b.quaternion.slerp(b.parent.getWorldQuaternion(new Q()).invert().multiply(w),k);
}

/* ===== benda cuma ada di tempat dia ditaruh ===== */
const gudang=[];
function pilahBenda(){
 const b=window.benda;if(!b)return;
 const sini=player.position.z>340?kunci:'luar';
 for(let i=b.length-1;i>=0;i--){
  const o=b[i];if(o.rumah===undefined)o.rumah=sini;
  if(o.rumah!==sini){
   b.splice(i,1);scene.remove(o.m);gudang.push(o);
   const j=walls.indexOf(o.tembok);if(j>=0)walls.splice(j,1);
  }
 }
 for(let i=gudang.length-1;i>=0;i--){
  const o=gudang[i];
  if(o.rumah===sini){gudang.splice(i,1);b.push(o);scene.add(o.m);if(o.tembok)walls.push(o.tembok)}
 }
}

function update(dt){
 const p=player.position,dalam=p.z>340,jalan=!window.infoMobil||infoMobil().mode=='jalan';
 pilahBenda();
 if(lubang.visible&&!naik&&p.x>SX-.9&&p.z>RZ+2.1){if(p.z-RZ-2.1<p.x-SX+.9)p.z=RZ+2.1;else p.x=SX-.9}
 loncat.style.display=jalan?'':'none';
 const banyak=dalam&&rumah&&rumah.lantai>1;
 const dekat=banyak&&!naik&&Math.hypot(p.x-SX,p.z-RZ-1.5)<1.4;
 btNaik.style.display=dekat&&lantai<rumah.lantai-1?'':'none';
 btTurun.style.display=banyak&&!naik&&lantai>0&&Math.hypot(p.x-SX,p.z-RZ-1.7)<1.1?'':'none';
 label.textContent=dalam&&rumah?'Lantai '+(lantai+1)+'/'+(rumah.lantai||1):'';
 if(!dalam&&!naik){lantai=0;window.lantaiKe=0;rumah=null}

 if(naik){
  naik.t+=dt;speed=0;
  const turun=naik.arah<0,masukLubang=turun;
  const k=Math.min(1,naik.t/1.6);
  if(!naik.pindah){
   if(!turun){p.set(SX,3.1*k,RZ+1.3-3.8*k);dir=Math.PI}
   else{
    /* jalan ke arah lubang, makin lama makin turun */
    p.set(SX,-1.9*Math.max(0,(k-.2)/.8),RZ+1.7+2.7*k);dir=0;
   }
   player.rotation.y=dir+Math.PI;
   for(const n in act)act[n].setEffectiveWeight(n==(k<1?'Walk':'Idle')?1:0);
   mixer.update(0);
   player.visible=true;cam.position.set(SX-1.2,Math.min(3,1.8+Math.max(0,p.y)*.35),turun?p.z-2.8:Math.min(RZ+4.6,p.z+2.8));cam.lookAt(p.x,Math.max(.6,p.y+1),p.z);
  }
  gelap.style.opacity=k>.75&&naik.t<1.9?1:0;
  if(k>=1&&!naik.pindah){
   naik.pindah=true;lantai+=naik.arah;
   p.set(SX,0,RZ+1.6);dir=Math.PI;player.rotation.y=0;yaw=0;pitch=.25;
   isiRumah(rumah);
  }
  if(naik.t>2.1){naik=null;gelap.style.opacity=0}
 }else if(h>0){
  vy-=15*dt;h+=vy*dt;
  if(h<=0){h=0;vy=0;p.y=0;new Audio('sounds/land.ogg').play().catch(()=>{})}
  else{
   p.y=h;cam.position.y+=h*.7;
   const a=player.rotation.y-Math.PI,d=new V(Math.sin(a),0,Math.cos(a)),k=Math.min(1,h*2.5);
   for(const s of['Left','Right']){
    tekuk(s+'UpLeg',s+'Leg',d.clone().setY(-.7),k);
    tekuk(s+'Leg',s+'Foot',d.clone().multiplyScalar(-.5).setY(-1),k);
   }
  }
 }
}
const asli=window.efek;
window.efek=dt=>{
 update(dt);asli(dt);
 for(let i=simpan.length-1;i>=0;i--)simpan[i][0].quaternion.copy(simpan[i][1]);
 simpan=[];
};
})();
