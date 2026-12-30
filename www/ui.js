(()=>{
const $$=s=>[...document.querySelectorAll(s)];
const beri=(e,id)=>{if(e)e.id=id;return e};
const anak=$$('body > button'),kotak=$$('body > div');
const tombol=t=>$$('button').find(b=>b.textContent==t);
const cari=(daftar,f)=>daftar.find(e=>f(e.style,e));

beri(tombol('Hujan')?.parentNode,'barCuaca');
beri(tombol('Ultra Max')?.parentNode,'barMode');
beri(anak.find(b=>b.textContent=='🧤'),'bSarung');
beri(anak.find(b=>b.textContent=='🦵'),'bTendang');
beri(anak.find(b=>b.textContent=='🦘'),'bLoncat');
beri(cari(anak,s=>s.bottom=='255px'),'bSuara');
beri(cari(anak,s=>s.bottom=='160px'),'bMobil');
beri(cari(kotak,s=>s.bottom=='150px'),'bPistol');
beri(cari(kotak,s=>s.top=='10px'&&s.right=='10px'),'tLantai');

/* semua tombol aksi dikumpulin di satu tumpukan, jadi tidak bisa saling tindih */
const tumpuk=document.createElement('div');tumpuk.id='tumpuk';document.body.appendChild(tumpuk);
for(const b of['200px','252px','300px']){
 const e=cari(kotak,s=>s.bottom==b&&s.left=='50%');
 if(e){e.classList.add('aksi');tumpuk.appendChild(e)}
}
const gir=document.createElement('button');gir.id='bGir';gir.textContent='⚙️';
gir.onclick=()=>document.body.classList.toggle('setelan');
document.body.appendChild(gir);
setInterval(()=>{const i=document.getElementById('info');if(i&&/^Joystick/.test(i.textContent))i.textContent=''},2000);

const css=document.createElement('style');
css.textContent=`
#barCuaca,#barMode{display:none!important}
.setelan #barCuaca,.setelan #barMode{display:flex!important;z-index:12!important}
#barCuaca{top:56px!important}#barMode{top:100px!important}
#bGir{position:fixed;right:10px;top:8px;width:44px;height:44px;border-radius:50%;border:2px solid #fff8;background:#000a;font-size:20px;z-index:12}
#bSuara{right:62px!important;top:8px!important;bottom:auto!important;width:44px!important;height:44px!important;font-size:18px!important}
#tLantai{top:60px!important;right:14px!important}
#joy{left:16px!important;bottom:16px!important}
#bSarung{left:16px!important;top:auto!important;bottom:164px!important}
#run{right:16px!important;bottom:16px!important;width:76px!important;height:76px!important}
#bTendang{right:104px!important;bottom:16px!important;width:60px!important;height:60px!important}
#bLoncat{right:24px!important;bottom:104px!important;width:60px!important;height:60px!important}
#bMobil{right:16px!important;bottom:176px!important;width:64px!important;height:64px!important}
#bPistol{right:180px!important;bottom:16px!important}
#tumpuk{position:fixed;left:50%;bottom:58px;transform:translateX(-50%);display:flex;flex-direction:column-reverse;align-items:center;gap:6px;z-index:7;pointer-events:none}
#tumpuk .aksi{position:static!important;transform:none!important;display:flex;gap:6px;white-space:nowrap}
#tumpuk button{pointer-events:auto;padding:8px 11px!important;font-size:12px!important}
@media (orientation:portrait){
 #tumpuk{bottom:250px}
 #bPistol{right:16px!important;bottom:250px!important}
}`;
document.head.appendChild(css);
})();
