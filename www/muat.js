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
