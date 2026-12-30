(()=>{
const asli=HTMLMediaElement.prototype.play,aktif={};
HTMLMediaElement.prototype.play=function(){
 /* musik (loop) dan langkah kaki tidak diutak-atik */
 if(!this.loop&&!/langkah\d/.test(this.src)){
  const jalur=/\/v\d_/.test(this.src)?'omongan':'efek';
  const lama=aktif[jalur];
  if(lama&&lama!==this){lama.pause();lama.currentTime=0}
  aktif[jalur]=this;
 }
 return asli.call(this);
};
})();
