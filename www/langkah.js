(()=>{
const suara=[0,1,2,3,4].map(i=>new Audio('sounds/langkah'+i+'.ogg'));
let tunggu=0,urut=0,lalu=performance.now();
setInterval(()=>{
 const kini=performance.now(),dt=(kini-lalu)/1000;lalu=kini;
 const nyetir=window.infoMobil&&infoMobil().mode=='setir';
 if(speed<.4||nyetir||window.diMenu||document.hidden){tunggu=.1;return}
 tunggu-=dt;if(tunggu>0)return;
 tunggu=speed>3?.32:.55;
 if(window.utama&&utama.gain.value==0)return;
 urut=(urut+1+(Math.random()*3|0))%5;
 const a=suara[urut];a.currentTime=0;a.volume=speed>3?1:.75;a.play().catch(()=>{});
},30);
})();
