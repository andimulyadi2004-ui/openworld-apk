(()=>{
const el=(tag,css,teks='')=>{const e=document.createElement(tag);e.style.cssText=css;e.textContent=teks;document.body.appendChild(e);return e};
const roda=el('div','position:fixed;left:16px;bottom:30px;width:150px;height:150px;touch-action:none;display:none');
roda.innerHTML=`<svg viewBox="0 0 100 100" width="150" height="150" style="pointer-events:none">
<circle cx="50" cy="50" r="43" fill="none" stroke="#151515" stroke-width="12"/>
<circle cx="50" cy="50" r="49" fill="none" stroke="#fff8" stroke-width="1"/>
<path d="M10 50H90M50 50V90" stroke="#bbb" stroke-width="7"/>
<circle cx="50" cy="50" r="13" fill="#c4101c"/>
<rect x="46" y="2" width="8" height="10" fill="#f2b33d"/></svg>`;
const pedal=(teks,kanan,w,h,warna)=>el('button',`position:fixed;right:${kanan}px;bottom:40px;width:${w}px;height:${h}px;border-radius:16px;border:2px solid #fff8;background:${warna};color:#fff;font-size:18px;touch-action:none;user-select:none;-webkit-user-select:none;display:none`,teks);
const gas=pedal('Gas',24,80,100,'#1c7c3ccc'),rem=pedal('Rem',114,70,80,'#b3202acc');
let tekanGas=0,tekanRem=0,sudut=0,id=null,lalu=0,setir=false;
for(const[p,f]of[[gas,v=>tekanGas=v],[rem,v=>tekanRem=v]]){
 p.onpointerdown=e=>{p.setPointerCapture(e.pointerId);f(1);p.style.opacity=.6};
 p.onpointerup=p.onpointercancel=()=>{f(0);p.style.opacity=1};
}
const arah=e=>{const r=roda.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)};
roda.onpointerdown=e=>{id=e.pointerId;roda.setPointerCapture(id);lalu=arah(e)};
roda.onpointermove=e=>{
 if(e.pointerId!==id)return;
 const a=arah(e),d=Math.atan2(Math.sin(a-lalu),Math.cos(a-lalu));lalu=a;
 sudut=Math.max(-2.3,Math.min(2.3,sudut+d));
};
roda.onpointerup=roda.onpointercancel=()=>id=null;
function cek(){
 requestAnimationFrame(cek);
 const s=!!window.infoMobil&&infoMobil().mode=='setir';
 if(s!=setir){
  setir=s;jx=jy=0;sudut=tekanGas=tekanRem=0;id=null;
  for(const e of[roda,gas,rem])e.style.display=s?'block':'none';
  for(const e of[$('#joy'),$('#run')])e.style.display=s?'none':'';
  gas.style.opacity=rem.style.opacity=1;knob.style.transform='';
 }
 if(!setir)return;
 if(id===null)sudut*=.85;
 roda.style.transform=`rotate(${sudut}rad)`;
 jx=sudut/2.3;jy=tekanRem-tekanGas;
}
cek();
})();
