window.dekatKamera=(p,yaw)=>{
 player.visible=true;
 if(window.infoMobil&&infoMobil().mode!='jalan')return;
 const jarak=Math.hypot(cam.position.x-p.x,cam.position.z-p.z);
 if(jarak>=1.4)return;
 const atap=p.z>340?2.8:999;
 if(jarak<.6){
  /* mepet banget: pandangan orang pertama */
  player.visible=false;
  cam.position.set(p.x,1.65,p.z);
  cam.lookAt(p.x-Math.sin(yaw)*3,1.5,p.z-Math.cos(yaw)*3);
 }else{
  cam.position.y=Math.min(atap,Math.max(cam.position.y,1.8+(1.4-jarak)*1.3));
  cam.lookAt(p.x-Math.sin(yaw)*.6,1.3,p.z-Math.cos(yaw)*.6);
 }
};
