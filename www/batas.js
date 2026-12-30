(()=>{
const RZ=360,DUNIA=400;
const jepit=(v,a,b)=>Math.max(a,Math.min(b,v));
function cek(o){
 const q=o.m.position,balok=!!o.tembok,p=player.position;
 const sx=balok?.5:(o.u?o.u.x/2:.2),sz=balok?.5:(o.u?o.u.z/2:.2);
 let x=q.x,z=q.z;
 /* baru ditaruh: kalau nabrak tembok atau gedung, mundur ke arah pemain */
 if(!o.dicek){
  o.dicek=true;
  const punyaBenda=new Set((window.benda||[]).map(b=>b.tembok));
  const tetap=walls.filter(w=>!w.c&&!punyaBenda.has(w));
  const nabrak=()=>tetap.some(w=>x+sx>w[0]+.01&&x-sx<w[1]-.01&&z+sz>w[2]+.01&&z-sz<w[3]-.01);
  for(let i=0;i<30&&nabrak();i++){
   const dx=p.x-x,dz=p.z-z,j=Math.hypot(dx,dz)||1;x+=dx/j*.15;z+=dz/j*.15;
  }
 }
 /* batas ruangan atau batas dunia */
 if(z>340){x=jepit(x,-4.85+sx,4.85-sx);z=jepit(z,RZ-4.85+sz,RZ+4.85-sz)}
 else{x=jepit(x,-DUNIA+sx,DUNIA-sx);z=jepit(z,-DUNIA+sz,DUNIA-sz)}
 if(x!==q.x||z!==q.z){
  q.x=x;q.z=z;o.vx=o.vz=0;
  if(balok)o.tembok.splice(0,4,x-.5,x+.5,z-.5,z+.5);
 }
 /* jangan sampai pemain kejebak di dalam balok */
 if(balok&&!o.vx&&!o.vz&&q.y<1.5&&Math.abs(p.x-x)<.84&&Math.abs(p.z-z)<.84){
  const h=player.rotation.y-Math.PI;
  if(Math.abs(Math.sin(h))>Math.abs(Math.cos(h)))p.x=x-Math.sign(Math.sin(h))*.87;
  else p.z=z-Math.sign(Math.cos(h))*.87;
 }
}
const asli=window.efek;
window.efek=dt=>{(window.benda||[]).forEach(cek);asli(dt)};
})();
