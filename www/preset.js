(()=>{
const MODE={
 'Ultra Max':{px:Math.min(devicePixelRatio,2),awan:40,bayang:2048,partikel:6000,blur:1,sat:1.18,glow:.5,tint:[1.03,1,.98]},
 'Medium':{px:1,awan:20,bayang:1024,partikel:3000,blur:1,sat:1.05,glow:0,tint:[1,1,1]},
 'Chill':{px:.8,awan:14,bayang:1024,partikel:2000,blur:0,sat:.9,glow:.7,tint:[1.08,.98,.9]},
 "No Shader":{px:.8,awan:1,bayang:512,partikel:0,blur:.35,sat:1,glow:0,tint:[1,1,1]}
};
const bar=document.createElement('div');
bar.style.cssText='position:fixed;top:76px;left:0;right:0;display:flex;flex-wrap:wrap;gap:6px;justify-content:center';
document.body.appendChild(bar);
function pakai(nama){
 const m=MODE[nama];window.polos=nama=='No Shader';
 R.setPixelRatio(m.px);resize();
 G.langit.defines.STEPS=m.awan;G.langit.needsUpdate=true;
 sun.shadow.mapSize.set(m.bayang,m.bayang);
 if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
 G.pg.setDrawRange(0,m.partikel);
 G.blur(m.blur);
 G.M.sat.value=m.sat;G.M.glow.value=m.glow;G.M.tint.value.set(...m.tint);
 for(const b of document.querySelectorAll('button'))
  if(b.textContent.startsWith('Blur'))b.textContent=m.blur?'Blur on':'Blur off';
 for(const b of bar.children){const on=b.textContent==nama;b.style.background=on?'#f2b33d':'#0007';b.style.color=on?'#111':'#fff'}
}
for(const n in MODE){
 const b=document.createElement('button');b.textContent=n;
 b.style.cssText='border:1px solid #fff6;border-radius:8px;padding:8px 12px';
 b.onclick=()=>pakai(n);bar.appendChild(b);
}
pakai('Medium');
})();
