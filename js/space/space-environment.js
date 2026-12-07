/* ==========================================================================
 * space/space-environment.js
 * Deep Space scenery, asteroid field movement / collision (astUpd) and asteroid avoidance for AI.
 * Moved as-is from the original index.html (lines 1574-1574, 1574-1574, 1602-1606, 1768-1803, 1804-1811). No code was changed.
 * ========================================================================== */

let spaceGroup=null;
const SPACE_AST=[];
function avoidAst(p,i,pos){
  if(!G.space)return;
  for(const a of SPACE_AST){const rl=a.m.position.clone().sub(pos).applyQuaternion(inv),dd=-rl.z;
    if(dd>0&&dd<Math.max(600,p.speed*2.4)&&Math.hypot(rl.x,rl.y)<a.r+110){i.p=rl.y>0?-1:1;i.r=0;i.t=Math.max(i.t||0,.8);i.fire=false;return}}
}
function buildSpaceEnv(){
  for(const o of[terrainMesh,waterMesh,farMesh,farWater])if(o)S.remove(o);terrainMesh=null;waterMesh=null;farMesh=null;farWater=null;
  while(cloudGroup.children.length)cloudGroup.remove(cloudGroup.children[0]);buildPrecip(null);
  [sceneryGroup,airportGroup,landmarkGroup,seaGroup].forEach(gg=>{if(gg)while(gg.children.length)gg.remove(gg.children[0])});
  if(typeof cityColliders!=='undefined')cityColliders.length=0;
  S.background=new THREE.Color(0x01020a);S.fog=null;cam.far=60000;cam.updateProjectionMatrix();
  skyMat.uniforms.top.value.setHex(0x02040e);skyMat.uniforms.hor.value.setHex(0x05081a);skyMat.uniforms.stars.value=1.6;skyMat.uniforms.sunK.value=1;skyMat.uniforms.sun.value.set(.7,.3,-.5).normalize();
  sun.color.setHex(0xfff1dd);sun.intensity=3.4;sun.position.set(3000,1400,-2200);sun.target.position.set(0,700,0);
  hemi.intensity=.95;hemi.color.setHex(0x7f93bf);hemi.groundColor&&hemi.groundColor.setHex(0x2a2f3a);rimLight.intensity=1.1;amb.intensity=.7;R.toneMappingExposure=1.3;
  ENVNOW={tod:'night',wx:'clear',W:WXS.clear,T:{n:'SPACE',ex:1,si:.3},hbase:.95,flash:0,next:99,hor:new THREE.Color(0)};
  if(!spaceGroup){spaceGroup=new THREE.Group();S.add(spaceGroup)}
  while(spaceGroup.children.length)spaceGroup.remove(spaceGroup.children[0]);SPACE_AST.length=0;spaceGroup.visible=true;
  // planet
  const pc=document.createElement('canvas');pc.width=1024;pc.height=512;const px=pc.getContext('2d');
  const og=px.createLinearGradient(0,0,0,512);og.addColorStop(0,'#1d3a63');og.addColorStop(.5,'#2a5f8c');og.addColorStop(1,'#1a3355');px.fillStyle=og;px.fillRect(0,0,1024,512);
  for(let i=0;i<70;i++){const cx=Math.random()*1024,cy=Math.random()*512,r=20+Math.random()*90;px.fillStyle='rgba('+(70+Math.random()*60|0)+','+(100+Math.random()*50|0)+',60,'+(.5+Math.random()*.3)+')';px.beginPath();px.ellipse(cx,cy,r,r*.6,Math.random()*3,0,7);px.fill()}
  for(let i=0;i<120;i++){px.fillStyle='rgba(255,255,255,'+(.05+Math.random()*.12)+')';px.beginPath();px.ellipse(Math.random()*1024,Math.random()*512,30+Math.random()*120,5+Math.random()*14,0,0,7);px.fill()}
  const planet=new THREE.Mesh(new THREE.SphereGeometry(4200,64,48),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(pc),roughness:.9,metalness:0}));planet.position.set(-9500,-3200,-15000);spaceGroup.add(planet);
  const atm=new THREE.Mesh(new THREE.SphereGeometry(4420,48,32),new THREE.MeshBasicMaterial({color:0x5aa0ff,transparent:true,opacity:.22,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));atm.position.copy(planet.position);spaceGroup.add(atm);
  const moon=new THREE.Mesh(new THREE.SphereGeometry(900,32,24),new THREE.MeshStandardMaterial({color:0x9a9da2,roughness:1}));moon.position.set(9000,2600,-12000);spaceGroup.add(moon);
  const sd=new V(.7,.3,-.5).normalize();
  for(const [s,o,c] of[[3200,.9,0xfff0d0],[900,1,0xffffff],[7000,.25,0xffd9a0]]){const sps=new THREE.Sprite(new THREE.SpriteMaterial({map:PUFF,color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));sps.position.copy(sd).multiplyScalar(26000);sps.scale.setScalar(s);spaceGroup.add(sps)}
  for(let i=0;i<9;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:PUFF,color:[0x4a2a6a,0x1f3f6a,0x6a2a3a][i%3],transparent:true,opacity:.4,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}));sp.position.set(rnd(-16000,16000),rnd(-3000,6000),rnd(-18000,-10000));sp.scale.setScalar(rnd(6000,11000));spaceGroup.add(sp)}
  const dg=new THREE.BufferGeometry(),dp=new Float32Array(2400*3);for(let i=0;i<2400;i++){dp[i*3]=rnd(-6000,6000);dp[i*3+1]=rnd(-2500,3800);dp[i*3+2]=rnd(-6000,6000)}dg.setAttribute('position',new THREE.BufferAttribute(dp,3));
  spaceGroup.add(new THREE.Points(dg,new THREE.PointsMaterial({color:0xb8c0d8,size:5,transparent:true,opacity:.7,fog:false,sizeAttenuation:true})));
  // asteroids with rock texture
  const rc=document.createElement('canvas');rc.width=rc.height=256;const rx=rc.getContext('2d');rx.fillStyle='#6c645b';rx.fillRect(0,0,256,256);
  for(let i=0;i<500;i++){const v=70+Math.random()*60|0;rx.fillStyle='rgba('+v+','+(v-6)+','+(v-14)+',.35)';rx.beginPath();rx.arc(Math.random()*256,Math.random()*256,2+Math.random()*14,0,7);rx.fill()}
  for(let i=0;i<40;i++){const cx=Math.random()*256,cy=Math.random()*256,r=6+Math.random()*20;const gg=rx.createRadialGradient(cx,cy,1,cx,cy,r);gg.addColorStop(0,'rgba(20,18,16,.5)');gg.addColorStop(.8,'rgba(20,18,16,.15)');gg.addColorStop(1,'rgba(255,255,255,.18)');rx.fillStyle=gg;rx.beginPath();rx.arc(cx,cy,r,0,7);rx.fill()}
  const rt=new THREE.CanvasTexture(rc);rt.wrapS=rt.wrapT=THREE.RepeatWrapping;
  const bases=[];for(let v=0;v<4;v++){const gg=new THREE.IcosahedronGeometry(1,4),pp=gg.attributes.position;for(let k=0;k<pp.count;k++){const x0=pp.getX(k),y0=pp.getY(k),z0=pp.getZ(k),f=.75+.3*Math.sin(x0*3.1+v)*Math.cos(y0*2.7-v)+.15*Math.sin(z0*7+x0*5)+Math.random()*.04;pp.setXYZ(k,x0*f,y0*f,z0*f)}gg.computeVertexNormals();bases.push(gg)}
  const am=new THREE.MeshStandardMaterial({map:rt,bumpMap:rt,bumpScale:4,roughness:1,metalness:0});
  for(let i=0;i<70;i++){const r=rnd(40,260),m=new THREE.Mesh(bases[i%4],am);m.scale.set(r,r*rnd(.7,1),r*rnd(.8,1.1));m.position.set(rnd(-8500,8500),rnd(-2200,3600),rnd(-8500,8500));
    if(Math.abs(m.position.y-720)<500&&Math.hypot(m.position.x,m.position.z)<3400)m.position.y+=m.position.y>720?900:-900;
    spaceGroup.add(m);SPACE_AST.push({m,r:r*.95,v:new V(rnd(-30,30),rnd(-10,10),rnd(-30,30)),spin:new V(rnd(-.2,.2),rnd(-.2,.2),rnd(-.2,.2))})}
}
function astUpd(dt){
  if(!G.space)return;
  for(const a of SPACE_AST){a.m.position.addScaledVector(a.v,dt);a.m.rotation.x+=a.spin.x*dt;a.m.rotation.y+=a.spin.y*dt;a.m.rotation.z+=a.spin.z*dt;const q=a.m.position;if(Math.abs(q.x)>9500)a.v.x*=-1;if(Math.abs(q.z)>9500)a.v.z*=-1;if(q.y<-2600||q.y>4200)a.v.y*=-1}
  for(const p of G.pl){if(!p.alive)continue;p.astT=Math.max(0,(p.astT||0)-dt);
    for(const a of SPACE_AST){const rel=p.mesh.position.clone().sub(a.m.position),d=rel.length();
      if(d<a.r+5*p.def.sc){p.mesh.position.copy(a.m.position).addScaledVector(rel.normalize(),a.r+5*p.def.sc+4);p.speed*=.55;
        if(p.astT<=0){p.astT=1.2;p.parts.f-=(p.pl?.35:.6)*Math.max(30,p.speed*.15);boom(p.mesh.position,14);if(p.pl)msg('ASTEROID IMPACT',1.2);if(p.parts.f<=0)kill(p,null,'asteroid')}break}}}
}
