(()=>{
const lagu=new Audio('sounds/dalam.ogg');lagu.loop=true;lagu.volume=0;
setInterval(()=>{
 const dalam=player.position.z>340&&!window.diMenu&&!document.hidden;
 const senyap=window.utama&&utama.gain.value==0;
 const target=dalam&&!senyap?.45:0;
 if(target&&lagu.paused)lagu.play().catch(()=>{});
 lagu.volume=Math.max(0,Math.min(1,lagu.volume+Math.sign(target-lagu.volume)*Math.min(.04,Math.abs(target-lagu.volume))));
 if(!target&&lagu.volume<.01&&!lagu.paused)lagu.pause();
},80);
})();
