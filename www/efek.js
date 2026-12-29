(()=>{
R.toneMapping=THREE.NoToneMapping;
scene.background=null;scene.fog=null;R.setClearColor(0x000000,0);
cam.near=.2;cam.far=1200;cam.updateProjectionMatrix();
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};

/* 1. PROCEDURAL GEOMETRY: pegunungan + daun pohon */
const g=new THREE.PlaneGeometry(1100,1100,150,150);g.rotateX(-Math.PI/2);
const p=g.attributes.position,col=[],c=new THREE.Color();
for(let i=0;i<p.count;i++){
 const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z),k=THREE.MathUtils.smoothstep(r,430,540);
 const n=Math.abs(Math.sin(x*.021+Math.sin(z*.013)*2))*.6+Math.abs(Math.sin(z*.047+x*.031))*.3+hash(x,z)*.1;
 const y=k*n*120-4;p.setY(i,y);
 c.set(y>75?0xeef3ff:y>35?0x5d554c:0x35512a);col.push(c.r,c.g,c.b);
}
g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
scene.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true})));
const daun=new Set();
scene.traverse(o=>{if(o.geometry&&o.geometry.type=='IcosahedronGeometry')daun.add(o.geometry)});
daun.forEach(d=>{const q=d.attributes.position,v=new THREE.Vector3();
 for(let i=0;i<q.count;i++){v.fromBufferAttribute(q,i);
  v.multiplyScalar(1+Math.sin(v.x*5+v.y*3)*Math.sin(v.z*4-v.y*2)*.3);q.setXYZ(i,v.x,v.y,v.z)}
 d.computeVertexNormals()});

/* 2. PBR: normal + roughness map dari tekstur, plus pantulan langit */
const cache=new Map();
function peta(img){
 if(cache.has(img))return cache.get(img);
 const w=img.width,h=img.height,d=img.getContext('2d').getImageData(0,0,w,h).data;
 const L=(x,y)=>d[(((y+h)%h)*w+(x+w)%w)*4+1]/255;
 const mk=f=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const x2=cv.getContext('2d'),im=x2.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)im.data.set(f(x,y),(y*w+x)*4);
  x2.putImageData(im,0,0);const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
 const o=[mk((x,y)=>{const a=(L(x-1,y)-L(x+1,y))*2,b=(L(x,y+1)-L(x,y-1))*2,l=Math.hypot(a,b,1);
  return[(a/l*.5+.5)*255,(b/l*.5+.5)*255,(1/l*.5+.5)*255,255]}),
  mk((x,y)=>{const v=80+L(x,y)*175;return[v,v,v,255]})];
 cache.set(img,o);return o;
}
const env=new THREE.Scene();
env.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,
 vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 d;void main(){float y=normalize(d).y;
 gl_FragColor=vec4(y>0.?mix(vec3(.7,.75,.8),vec3(.15,.35,.8),y):vec3(.12,.1,.08),128./255.);}`})));
scene.environment=new THREE.PMREMGenerator(R).fromScene(env).texture;
let hemi;
scene.traverse(o=>{
 if(o.isHemisphereLight)hemi=o;
 const m=o.material;if(!m)return;
 if(m.map&&m.map.image&&m.map.image.getContext){const[n,r]=peta(m.map.image);m.normalMap=n;m.roughnessMap=r;m.roughness=1}
 m.envMapIntensity=.6;m.needsUpdate=true;
});

/* 5. GPU PARTICLES: debu/daun atau hujan, dihitung di shader */
const N=6000,seed=new Float32Array(N*3).map(Math.random);
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(seed,3));
const pm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
uniforms:{t:{value:0},hujan:{value:0}},
vertexShader:`uniform float t,hujan;
void main(){
 vec3 v=mix(vec3(.6,-.15,.3),vec3(1.,-18.,.3),hujan);
 vec3 q=position*40.+v*t+vec3(sin(t+position.z*30.),sin(t*.7+position.x*30.),cos(t+position.y*30.))*(1.-hujan);
 q=mod(q-cameraPosition,40.)-20.+cameraPosition;
 vec4 m=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;
 gl_PointSize=clamp(mix(25.,90.,hujan)/-m.z,1.,mix(5.,14.,hujan));
}`,
fragmentShader:`uniform float hujan;
void main(){
 vec2 u=gl_PointCoord-.5;u.x*=mix(1.,7.,hujan);
 float a=smoothstep(.5,.1,length(u));
 gl_FragColor=vec4(mix(vec3(1.,.8,.45),vec3(.5,.65,.9),hujan),a*.45);
}`});
const pts=new THREE.Points(pg,pm);pts.frustumCulled=false;scene.add(pts);

/* 3 + 4. ATMOSPHERIC SCATTERING + VOLUMETRIC CLOUDS */
const nd=new Uint8Array(256*256*4);
for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=(y*256+x)*4;
 nd[i]=hash(x,y)*255;nd[i+1]=hash((x+219)%256,(y+239)%256)*255;nd[i+3]=255}
const nt=new THREE.DataTexture(nd,256,256,THREE.RGBAFormat);
nt.wrapS=nt.wrapT=THREE.RepeatWrapping;nt.magFilter=nt.minFilter=THREE.LinearFilter;nt.needsUpdate=true;
const rt=()=>new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType});
const A=rt(),B=rt();A.depthTexture=new THREE.DepthTexture(1,1,THREE.UnsignedIntType);
const sd=new THREE.Vector3(),inv=new THREE.Matrix4(),vs=`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const U={col:{value:A.texture},dep:{value:A.depthTexture},ns:{value:nt},inv:{value:inv},eye:{value:cam.position},sd:{value:sd},t:{value:0},awan:{value:.5}};
const langit=new THREE.ShaderMaterial({defines:{STEPS:20},uniforms:U,vertexShader:vs,depthTest:false,fragmentShader:`
uniform highp sampler2D col,dep,ns;uniform mat4 inv;uniform vec3 eye,sd;uniform float t,awan;varying vec2 v;
const vec3 bR=vec3(5.8e-6,13.5e-6,33.1e-6);const float bM=21e-6;
float noise(vec3 x){vec3 p=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 vec2 u=p.xy+vec2(37.,17.)*p.z+f.xy;vec2 g=texture2D(ns,(u+.5)/256.).yx;return mix(g.x,g.y,f.z);}
vec3 ext(float y){y=max(y,0.);float m=1./(y+.15*pow(93.885-degrees(acos(min(y,1.))),-1.253));
 return exp(-(bR*8400.+bM*1250.)*m);}
vec3 sky(vec3 d){float mu=dot(d,sd),g=.76;
 float pR=.0597*(1.+mu*mu),pM=.0796*(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5);
 return 11.*(bR*pR+bM*pM)/(bR+bM)*(1.-ext(d.y))*ext(sd.y)+vec3(.004,.007,.015);}
float dens(vec3 p){float h=(p.y-130.)/60.;vec3 q=p*.014+vec3(t*.05,0.,t*.02);
 float n=.5*noise(q)+.25*noise(q*2.03)+.125*noise(q*4.01)+.0625*noise(q*8.05);
 return clamp((n-awan)*4.,0.,1.)*smoothstep(0.,.2,h)*smoothstep(1.,.5,h);}
void main(){
 float z=texture2D(dep,v).x;vec4 w=inv*vec4(v*2.-1.,z*2.-1.,1.);
 vec3 P=w.xyz/w.w,d=normalize(P-eye),s=texture2D(col,v).rgb,c;
 bool bg=z>.99999;float dist=bg?1e5:length(P-eye);
 if(bg)c=sky(d)+ext(sd.y)*smoothstep(.99955,.9998,dot(d,sd))*25.;
 else{vec3 T=exp(-dist*vec3(.0006,.0009,.0015));c=s*T+sky(normalize(vec3(d.x,max(d.y,.03),d.z)))*(1.-T);}
 float dy=abs(d.y)<1e-3?1e-3:d.y;
 float a=(130.-eye.y)/dy,b=(190.-eye.y)/dy;
 float t0=max(min(a,b),0.),t1=min(max(a,b),min(dist,1800.));
 if(STEPS>1&&t1>t0&&t0<1800.){
  float st=(t1-t0)/float(STEPS),tr=1.;vec3 L=vec3(0.);
  float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5);
  vec3 sc=ext(sd.y)*3.,amb=sky(vec3(0.,1.,0.))*1.5+.05;
  for(int i=0;i<STEPS;i++){
   vec3 p=eye+d*(t0+st*(float(i)+j));float k=dens(p);
   if(k>.01){float sh=exp(-(dens(p+sd*8.)+dens(p+sd*20.))*1.6);
    float al=1.-exp(-k*st*.08);L+=tr*al*(sc*sh+amb);tr*=1.-al;if(tr<.03)break;}
  }
  float f=exp(-t0*.0012);c=c*mix(1.,tr,f)+L*f;
 }
 if(bg)c+=s;
 gl_FragColor=vec4(c,1.);
}`});

/* 6. MOTION BLUR (karakter tetap tajam) */
const M={col:{value:B.texture},dep:{value:A.depthTexture},inv:{value:inv},prev:{value:new THREE.Matrix4()},eye:{value:cam.position},jarak:{value:4},amt:{value:1},sat:{value:1},glow:{value:0},tint:{value:new THREE.Vector3(1,1,1)}};
const blurM=new THREE.ShaderMaterial({uniforms:M,vertexShader:vs,depthTest:false,fragmentShader:`
uniform highp sampler2D col,dep;uniform mat4 inv,prev;uniform vec3 eye;uniform float jarak,amt,sat,glow;uniform vec3 tint;varying vec2 v;
void main(){
 float z=texture2D(dep,v).x;vec4 w=inv*vec4(v*2.-1.,z*2.-1.,1.);w/=w.w;vec4 q=prev*w;
 vec2 vel=(v-(q.xy/q.w*.5+.5))*amt*smoothstep(jarak+.6,jarak+4.,length(w.xyz-eye));
 float l=length(vel);if(l>.04)vel*=.04/l;
 vec3 c=vec3(0.);
 for(int i=0;i<8;i++)c+=texture2D(col,clamp(v-vel*(float(i)/7.-.5),0.,1.)).rgb;
 c*=.11;if(glow>0.){vec3 h=vec3(0.);for(int i=0;i<12;i++){float n=float(i)*.5236;h+=max(texture2D(col,v+vec2(cos(n),sin(n)*.5)*.015).rgb-1.,0.);}c+=h*glow/12.;}c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
 c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,sat)*tint;gl_FragColor=vec4(pow(c,vec3(1./2.2))*(1.-.3*pow(length(v-.5),2.)),1.);
}`});
const qs=new THREE.Scene(),qc=new THREE.Camera(),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),langit);
quad.frustumCulled=false;qs.add(quad);

/* tombol */
const bar=document.createElement('div');
bar.style.cssText='position:fixed;top:36px;left:0;right:0;display:flex;gap:6px;justify-content:center';
document.body.appendChild(bar);
function tombol(n,f){const b=document.createElement('button');b.textContent=n;
 b.style.cssText='background:#0007;color:#fff;border:1px solid #fff6;border-radius:8px;padding:8px 12px';
 b.onclick=()=>f(b);bar.appendChild(b)}
let waktu=0,hujan=0,blur=1;
const jam=[['Siang',48],['Sore',9],['Pagi',20]];
function matahari(){
 const e=jam[waktu][1]*Math.PI/180;
 sd.set(.5*Math.cos(e),Math.sin(e),-.85*Math.cos(e)).normalize();sunOff.copy(sd).multiplyScalar(50);
 const k=Math.min(1,Math.sin(e)*2.5);
 sun.color.setRGB(1,.45+.48*k,.2+.65*k);sun.intensity=(hujan?.7:2.4);
 if(hemi)hemi.intensity=.2+.35*k;
 U.awan.value=hujan?.38:.5;pm.uniforms.hujan.value=hujan;
}
tombol('Siang',b=>{waktu=(waktu+1)%3;b.textContent=jam[waktu][0];matahari()});
tombol('Hujan',b=>{hujan^=1;b.textContent=hujan?'Cerah':'Hujan';matahari()});
tombol('Blur on',b=>{blur^=1;b.textContent=blur?'Blur on':'Blur off'});
matahari();

const vp=new THREE.Matrix4(),lama=new THREE.Matrix4(),uk=new THREE.Vector2();
let t=0,awal=true;
window.efek=dt=>{
 if(window.diMenu)return;
 if(window.polos&&window.gambarPolos){gambarPolos();awal=true;return}
 R.getDrawingBufferSize(uk);
 if(A.width!=uk.x||A.height!=uk.y){A.setSize(uk.x,uk.y);B.setSize(uk.x,uk.y);awal=true}
 t+=dt;cam.updateMatrixWorld();
 vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 inv.copy(vp).invert();M.prev.value.copy(awal?vp:lama);awal=false;
 M.amt.value=blur;M.jarak.value=cam.position.distanceTo(player.position);
 U.t.value=t;pm.uniforms.t.value=t;
 R.setRenderTarget(A);R.render(scene,cam);
 quad.material=langit;R.setRenderTarget(B);R.render(qs,qc);
 quad.material=blurM;R.setRenderTarget(null);R.render(qs,qc);
 lama.copy(vp);
};
window.G={langit,pg,M,blur:v=>{blur=v}};
})();
