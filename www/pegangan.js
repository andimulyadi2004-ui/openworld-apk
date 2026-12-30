(()=>{
/* angka buat ngepasin (meter) */
const MAJU=.09, TURUN=.07, SAMPING=0;
const asli=window.aturSenjata,a=new THREE.Vector3(),b=new THREE.Vector3();
window.aturSenjata=o=>{
 if(window.lagiBidik&&lagiBidik())return asli&&asli(o);
 const tangan=player.getObjectByName('mixamorigRightHand');
 if(!tangan)return;
 tangan.getWorldPosition(a);
 /* titik genggam: di antara pergelangan dan pangkal jari tengah */
 const jari=player.getObjectByName('mixamorigRightHandMiddle1');
 if(jari)a.lerp(jari.getWorldPosition(b),.75);
 const h=player.rotation.y-Math.PI;
 o.position.set(a.x+Math.sin(h)*MAJU+Math.cos(h)*SAMPING,a.y-TURUN,a.z+Math.cos(h)*MAJU-Math.sin(h)*SAMPING);
};
})();
