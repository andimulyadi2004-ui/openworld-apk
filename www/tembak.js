(()=>{
const A=new (window.AudioContext||window.webkitAudioContext)();
const tekan=A.createDynamicsCompressor();tekan.connect(A.destination);
let suara=null,mulaiDi=0,sentak=0;
fetch('sounds/tembak.ogg').then(r=>r.arrayBuffer()).then(b=>A.decodeAudioData(b)).then(s=>{
 /* file berisi beberapa tembakan: ambil yang pertama saja */
 const d=s.getChannelData(0);let puncak=0;
 for(let i=0;i<d.length;i++)puncak=Math.max(puncak,Math.abs(d[i]));
 let i=0;while(i<d.length&&Math.abs(d[i])<puncak*.35)i++;
 mulaiDi=Math.max(0,i/s.sampleRate-.01);suara=s;
}).catch(e=>console.log('suara tembak gagal',e));

window.dor=()=>{
 sentak=.11;A.resume();
 if(!suara||(window.utama&&utama.gain.value==0))return;
 const s=A.createBufferSource(),g=A.createGain();s.buffer=suara;
 g.gain.setValueAtTime(3.5,A.currentTime);g.gain.exponentialRampToValueAtTime(.01,A.currentTime+.8);
 s.connect(g).connect(tekan);s.start(0,mulaiDi,.8);
};
/* posisi pistol di layar saat first person */
window.aturSenjata=o=>{
 if(!window.lagiBidik||!lagiBidik())return;
 o.position.set(.14,-.2+sentak*.3,-.55+sentak).applyMatrix4(cam.matrixWorld);
 o.quaternion.copy(cam.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(sentak*2,Math.PI,0)));
};
const asli=window.efek;
window.efek=dt=>{
 sentak*=Math.pow(.002,dt);
 if(window.lagiBidik&&lagiBidik()){
  const p=player.position,datar=Math.cos(pitch-.15);
  player.visible=false;
  cam.position.set(p.x,1.62,p.z);
  cam.lookAt(p.x-Math.sin(yaw)*datar,1.62-Math.sin(pitch-.15)+sentak,p.z-Math.cos(yaw)*datar);
  cam.updateMatrixWorld();
 }else if(sentak>.002)cam.rotateX(sentak*.6);
 asli(dt);
};
})();
