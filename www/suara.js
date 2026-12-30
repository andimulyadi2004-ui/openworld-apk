(()=>{
const A=new (window.AudioContext||window.webkitAudioContext)();
const utama=A.createGain();utama.connect(A.destination);window.utama=utama;utama.gain.value=0;
const buf={},loop={};let mati=false,vLama=0;
function putar(nama,vol,ulang){
 const s=A.createBufferSource(),g=A.createGain();
 s.buffer=buf[nama];s.loop=ulang;g.gain.value=vol;
 s.connect(g).connect(utama);s.start();return{s,g};
}
/* suara hujan dari noise */
const hujan=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=hujan.getChannelData(0);
for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*.5;
buf.hujan=hujan;
const ket=document.createElement('div');
ket.style.cssText='position:fixed;left:8px;bottom:182px;font-size:11px;text-shadow:0 0 3px #000';
document.body.appendChild(ket);
const status={};
const lapor=()=>ket.textContent=Object.entries(status).map(([n,s])=>n+' '+s).join(', ');
loop.hujan=putar('hujan',0,true);
['engine','engine-motorcycle','skid','impact','walking','ambience','toggle'].forEach(async n=>{
 status[n]='…';lapor();
 try{
  const r=await fetch('sounds/'+n+'.ogg');
  if(!r.ok)throw new Error(r.status);
  buf[n]=await A.decodeAudioData(await r.arrayBuffer());
  if(n!='impact'&&n!='toggle')loop[n]=putar(n,0,true);
  status[n]='✓';
 }catch(e){status[n]='✗'}
 lapor();
});

addEventListener('pointerdown',e=>{
 if(A.state!='running')A.resume();
 if(e.target.tagName=='BUTTON'&&buf.toggle)putar('toggle',.5,false);
},true);
document.addEventListener('visibilitychange',()=>document.hidden?A.suspend():A.resume());

const b=document.createElement('button');b.textContent='🔊';
b.style.cssText='position:fixed;right:34px;bottom:255px;width:60px;height:60px;border-radius:50%;border:2px solid #fff8;background:#0007;font-size:24px';
b.onclick=()=>{mati=!mati;utama.gain.value=mati?0:1;b.textContent=mati?'🔇':'🔊'};
document.body.appendChild(b);

const atur=(n,vol,laju=1)=>{if(!loop[n])return;
 loop[n].g.gain.setTargetAtTime(vol,A.currentTime,.08);
 loop[n].s.playbackRate.setTargetAtTime(laju,A.currentTime,.1);
};
setInterval(()=>{
 if(!loop.hujan)return;
 const s=window.infoMobil?infoMobil():{mode:'jalan',v:0},v=Math.abs(s.v),setir=s.mode=='setir';
 const mesin=s.motor?'engine-motorcycle':'engine';
 for(const n of['engine','engine-motorcycle'])
  atur(n,setir&&n==mesin?.25+Math.min(v,24)/60:0,.6+v/16);
 atur('skid',setir&&v>11&&Math.abs(jx)>.7?.35:0);
 atur('walking',!setir&&speed>.4?0:0,speed>3?1.6:1);
 atur('ambience',player.position.z>340?0:setir?.4:.9);
 const basah=[...document.querySelectorAll('button')].some(x=>x.textContent=='Cerah');
 atur('hujan',basah?.18:0);
 if(setir&&Math.abs(vLama)>5&&s.v*vLama<0)putar('impact',Math.min(1,Math.abs(vLama)/15),false);
 vLama=s.v;
},60);
for(const e of['pointerup','touchend','click'])addEventListener(e,()=>{if(A.state!='running')A.resume()},true);
setInterval(function cekSuara(){b.textContent=mati?'🔇':A.state!='running'?'👆':loop.hujan?'🔊':'⏳'},300);
setInterval(()=>{utama.gain.value=(mati||window.diMenu)?0:1},100);
})();
