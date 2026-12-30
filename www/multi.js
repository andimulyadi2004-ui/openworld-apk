(()=>{
const css=document.createElement('style');
css.textContent='button{touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none}';
document.head.appendChild(css);
const awal=new Map();
document.addEventListener('touchstart',e=>{
 for(const t of e.changedTouches)awal.set(t.identifier,[t.clientX,t.clientY,t.target.closest&&t.target.closest('button')]);
},{capture:true,passive:true});
document.addEventListener('touchend',e=>{
 for(const t of e.changedTouches){
  const a=awal.get(t.identifier);awal.delete(t.identifier);
  if(!a||!a[2])continue;
  if(e.cancelable)e.preventDefault(); /* cegah klik dobel */
  if(Math.hypot(t.clientX-a[0],t.clientY-a[1])<30&&!a[2].disabled)a[2].click();
 }
},{capture:true,passive:false});
document.addEventListener('touchcancel',e=>{for(const t of e.changedTouches)awal.delete(t.identifier)},true);
document.addEventListener('contextmenu',e=>e.preventDefault());
})();
