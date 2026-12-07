/* ==========================================================================
 * render/clouds-and-weather.js
 * Cloud puffs, rain/snow particles and updateWeather() (storms, lightning flashes).
 * Moved as-is from the original index.html (lines 1274-1274, 1275-1291, 1292-1292, 1293-1301, 1302-1322). No code was changed.
 * ========================================================================== */

const PUFF=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.45,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
function buildClouds(M,A){
  while(cloudGroup.children.length)cloudGroup.remove(cloudGroup.children[0]);
  const q=SETTINGS.gfx==='low'?.5:SETTINGS.gfx==='ultra'?1.25:1,n=Math.min(110,Math.floor(M.clouds*A.W.cl*q*.75));
  const lit=new THREE.Color(M.cloudCol).multiplyScalar(A.T.si>.9?1:.3+A.T.si*.6);
  if(A.tod==='sunset'||A.tod==='dawn')lit.lerp(A.hor,.45);else if(A.tod==='dusk')lit.lerp(A.hor,.3);
  lit.lerp(new THREE.Color(0x59606a),A.W.grey);
  const mats=[];for(let i=0;i<6;i++)mats.push(new THREE.SpriteMaterial({map:PUFF,color:lit.clone().multiplyScalar(.7+i*.06),transparent:true,opacity:A.W.co*.8,depthWrite:false}));
  const heavy=A.W.cl>3;
  for(let i=0;i<n;i++){
    const cl=new THREE.Group(),sz=rnd(320,620)*(heavy?1.4:1),np=9+Math.floor(Math.random()*7);
    for(let j=0;j<np;j++){
      const y=rnd(-.1,.3),sp=new THREE.Sprite(mats[Math.min(5,Math.max(0,Math.floor((y+.1)/.4*6)))]);
      sp.position.set(rnd(-1.3,1.3)*sz,y*sz,rnd(-1,1)*sz);
      const sc=rnd(.55,1.15)*sz;sp.scale.set(sc,sc*.7,1);cl.add(sp)}
    cl.position.set(rnd(-9500,9500),rnd(850,1700)*(heavy?.75:1),rnd(-9500,9500));cloudGroup.add(cl);
  }
}
let precip=null;
function buildPrecip(kind){
  if(precip){S.remove(precip);precip.geometry.dispose();precip=null}
  if(!kind)return;
  const N=kind==='rain'?(SETTINGS.gfx==='low'?900:2200):(SETTINGS.gfx==='low'?700:1600),seed=new Float32Array(N*3);
  for(let i=0;i<N;i++){seed[i*3]=rnd(-350,350);seed[i*3+1]=rnd(-250,250);seed[i*3+2]=rnd(-350,350)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*(kind==='rain'?6:3)),3));
  precip=kind==='rain'?new THREE.LineSegments(geo,new THREE.LineBasicMaterial({color:0xaec4dc,transparent:true,opacity:.45,fog:false})):new THREE.Points(geo,new THREE.PointsMaterial({color:0xffffff,size:2.6,transparent:true,opacity:.85,fog:false}));
  precip.userData={kind,seed,N};precip.frustumCulled=false;S.add(precip);
}
function updateWeather(dt){
  const A=ENVNOW;
  if(precip){
    precip.visible=!!G.run;
    if(G.run){
      const u=precip.userData,s=u.seed,pa=precip.geometry.attributes.position.array,pv=G.P?G.P.v:new V(),fall=u.kind==='rain'?55:7;
      const rx=-pv.x,ry=-pv.y-fall,rz=-pv.z,rl=Math.hypot(rx,ry,rz)||1,len=u.kind==='rain'?Math.min(26,rl*.07):0;
      for(let i=0;i<u.N;i++){
        let x=s[i*3]+rx*dt,y=s[i*3+1]+ry*dt,z=s[i*3+2]+rz*dt;
        if(x<-350)x+=700;else if(x>350)x-=700;if(y<-250)y+=500;else if(y>250)y-=500;if(z<-350)z+=700;else if(z>350)z-=700;
        s[i*3]=x;s[i*3+1]=y;s[i*3+2]=z;
        if(u.kind==='rain'){const o=i*6,k=len/rl;pa[o]=x;pa[o+1]=y;pa[o+2]=z;pa[o+3]=x-rx*k;pa[o+4]=y-ry*k;pa[o+5]=z-rz*k}
        else{pa[i*3]=x;pa[i*3+1]=y;pa[i*3+2]=z}
      }
      precip.geometry.attributes.position.needsUpdate=true;precip.position.copy(cam.position);
    }
  }
  if(A.W&&A.W.storm&&G.run){A.next-=dt;if(A.next<=0){A.flash=.35;A.next=rnd(4,10)}}
  if(A.flash>0){A.flash=Math.max(0,A.flash-dt);hemi.intensity=A.hbase+A.flash*4;skyMat.uniforms.flash.value=A.flash/.35}
  else if(skyMat.uniforms.flash.value){skyMat.uniforms.flash.value=0;hemi.intensity=A.hbase}
}
