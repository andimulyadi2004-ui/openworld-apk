(()=>{
const b=document.createElement('button');
b.style.cssText='position:fixed;left:10px;top:10px;z-index:10;padding:10px 14px;border-radius:10px;border:1px solid #fff8;background:#000a;color:#fff;font-size:14px';
document.body.appendChild(b);
function cek(){
 const penuh=!!document.fullscreenElement,miring=innerWidth>innerHeight;
 b.style.display=miring||penuh?'block':'none';
 b.textContent=penuh?'✕ Keluar':'⛶ Fullscreen';
 if(typeof ket!='undefined')ket.style.display=miring?'none':'block';
}
b.onclick=async()=>{
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else{
   await document.documentElement.requestFullscreen({navigationUI:'hide'});
   await screen.orientation.lock('landscape');
  }
 }catch(e){console.log(e)}
 cek();
};
addEventListener('resize',cek);
document.addEventListener('fullscreenchange',cek);
cek();
})();
