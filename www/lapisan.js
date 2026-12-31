(()=>{
/* urutan sisi BoxGeometry: +x, -x, +y, -y, +z, -z */
const ARAH=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const dasar=new THREE.BoxGeometry(1,1,1),cache={},disembunyikan=[];
function geo(sisa){
 if(cache[sisa])return cache[sisa];
 const g=new THREE.BufferGeometry(),idx=dasar.index.array,pakai=[];
 Object.assign(g.attributes,dasar.attributes);
 for(let s=0;s<6;s++)if(sisa>>s&1)for(let i=0;i<6;i++)pakai.push(idx[s*6+i]);
 g.setIndex(pakai);g.computeBoundingSphere();return cache[sisa]=g;
}
const kunci=(x,y,z)=>Math.round(x)+','+Math.round(y)+','+Math.round(z);

/* 1. buang sisi balok yang tidak mungkin terlihat */
function sisiBalok(){
 const balok=(window.benda||[]).filter(o=>o.tembok),peta=new Map();
 const diam=o=>!o.vx&&!o.vz&&!o.vy;
 balok.forEach(o=>{const q=o.m.position;if(diam(o))peta.set(kunci(q.x,q.y,q.z),o.n)});
 for(const o of balok){
  const q=o.m.position;let sisa=63;
  if(diam(o))ARAH.forEach(([x,y,z],s)=>{
   const t=peta.get(kunci(q.x+x,q.y+y,q.z+z));
   if((t&&(t!='kaca'||o.n=='kaca'))||(s==3&&q.y<.01))sisa&=~(1<<s);
  });
  o.m.traverse(m=>{if(m.isMesh){m.geometry=geo(sisa);m.visible=sisa>0}});
 }
}

/* 2. jangan gambar yang ketutup gedung */
function potong(ax,az,bx,bz,w){
 let a=0,b=1;
 for(const[p,d,min,max]of[[ax,bx-ax,w[0],w[1]],[az,bz-az,w[2],w[3]]]){
  if(Math.abs(d)<1e-6){if(p<min||p>max)return false;continue}
  let t0=(min-p)/d,t1=(max-p)/d;if(t0>t1)[t0,t1]=[t1,t0];
  a=Math.max(a,t0);b=Math.min(b,t1);if(a>b)return false;
 }
 return true;
}
let gedung=[],waktu=0;
function ketutup(q,lebar){
 const c=cam.position,dx=q.x-c.x,dz=q.z-c.z,j=Math.hypot(dx,dz);
 if(j<12||c.y>5)return false;
 const sx=-dz/j*lebar,sz=dx/j*lebar;
 /* kedua tepi benda harus tertutup */
 return[1,-1].every(k=>gedung.some(w=>potong(c.x,c.z,q.x+sx*k,q.z+sz*k,w)));
}
function sembunyi(o,q,lebar){if(o.visible&&ketutup(q,lebar)){o.visible=false;disembunyikan.push(o)}}

scene.onBeforeRender=()=>{
 const n=performance.now();
 if(n>waktu){waktu=n+1000;gedung=walls.filter(w=>!w.c&&w[1]-w[0]>6&&w[3]-w[2]>6&&w[2]<300)}
 sisiBalok();
 (window.orang||[]).forEach(o=>sembunyi(o.m,o.m.position,.6));
 (window.cars||[]).forEach(k=>sembunyi(k.g,k.g.position,2.6));
 (window.benda||[]).forEach(o=>sembunyi(o.m,o.m.position,.7));
};
scene.onAfterRender=()=>{disembunyikan.forEach(o=>o.visible=true);disembunyikan.length=0};
})();
