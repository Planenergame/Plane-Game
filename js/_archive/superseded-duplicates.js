/* ==========================================================================
 * _archive/superseded-duplicates.js   --  NOT LOADED BY index.html
 * Your original script declared some functions more than once. JavaScript always
 * keeps only the LAST declaration, so these earlier copies were never used.
 * They are preserved here untouched for reference (original index.html lines are
 * noted above each one). Safe to delete.
 * ========================================================================== */

// ---- buildCitiesAndForests  (original index.html lines 870-978; replaced by a later definition)
// ============================================================================
// UPGRADED REALISTIC CITIES, FORESTS & WORLD LANDMARKS
// ============================================================================
function buildCitiesAndForests(M, isFreeRoam){
  while(sceneryGroup.children.length)sceneryGroup.remove(sceneryGroup.children[0]);
  cityColliders=[];

  const bldgMat=new THREE.MeshStandardMaterial({map:cityTex, roughness:0.32, metalness:0.58});
  const roofMat=new THREE.MeshStandardMaterial({color:0x1e293b, roughness:0.8, metalness:0.2});
  const beaconMat=new THREE.MeshBasicMaterial({color:0xff3b3b});

  const cities = M.cities || [];
  cities.forEach((ct, cIdx)=>{
    let seed = (cIdx+1)*9871;
    const prng=()=>(seed=(seed*16807)%2147483647)/2147483647;
    const count = SETTINGS.gfx==='low' ? 32 : isFreeRoam ? 78 : 54;

    const gyCenter=H(ct.x, ct.z);
    if(gyCenter > M.waterY + 1){
      const pad=new THREE.Mesh(
        new THREE.CircleGeometry(ct.r*1.06, 40),
        new THREE.MeshStandardMaterial({color:0x242c38, roughness:0.9, metalness:0.05})
      );
      pad.rotation.x=-Math.PI/2;
      pad.position.set(ct.x, gyCenter+0.4, ct.z);
      sceneryGroup.add(pad);
    }

    for(let i=0;i<count;i++){
      const ang=prng()*Math.PI*2;
      const rad=Math.pow(prng(),0.7)*ct.r;
      const bx=ct.x + Math.cos(ang)*rad;
      const bz=ct.z + Math.sin(ang)*rad;
      const by=H(bx,bz);
      if(by <= M.waterY + 1)continue;

      const distFactor = 1 - rad/ct.r;
      const bw = 24 + prng()*26;
      const bd = 24 + prng()*26;
      const bh = 38 + Math.pow(distFactor,1.2)*205 + prng()*70;

      const mesh=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,bd), bldgMat);
      mesh.position.set(bx, by + bh*0.5, bz);
      mesh.castShadow = (SETTINGS.gfx==='high'||SETTINGS.gfx==='ultra');
      mesh.receiveShadow = true;
      sceneryGroup.add(mesh);

      // Architectural setback tier + rooftop beacon on skyscrapers
      if(bh > 135){
        const tier=new THREE.Mesh(new THREE.BoxGeometry(bw*0.64, bh*0.22, bd*0.64), bldgMat);
        tier.position.set(bx, by + bh + bh*0.11, bz);
        sceneryGroup.add(tier);
        const spire=new THREE.Mesh(new THREE.CylinderGeometry(0.7,1.8,28,6), roofMat);
        spire.position.set(bx, by + bh*1.22 + 14, bz);
        const bcn=new THREE.Mesh(new THREE.SphereGeometry(1.8,8,8), beaconMat);
        bcn.position.set(bx, by + bh*1.22 + 28, bz);
        sceneryGroup.add(spire, bcn);
        cityColliders.push({x:bx, z:bz, hw:bw*0.52, hd:bd*0.52, topY:by+bh*1.22});
      } else {
        cityColliders.push({x:bx, z:bz, hw:bw*0.52, hd:bd*0.52, topY:by+bh});
      }
    }
  });

  const treeCount = SETTINGS.gfx==='low' ? 1000 : SETTINGS.gfx==='medium' ? 2000 : isFreeRoam ? 4000 : 2800;
  const trunkGeo = new THREE.CylinderGeometry(1.1, 1.8, 10, 6);
  const crownGeo = M.treeType==='pine' ? new THREE.ConeGeometry(8.5, 26, 7) : new THREE.DodecahedronGeometry(9.5, 1);
  const trunkMat = new THREE.MeshLambertMaterial({color:0x4a3525});
  const crownMat = new THREE.MeshLambertMaterial({color:M.treeTint});

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const crowns = new THREE.InstancedMesh(crownGeo, crownMat, treeCount);
  const dummy = new THREE.Object3D();
  const cVar = new THREE.Color();

  let placed=0, tSeed=4242;
  const trnd=()=>(tSeed=(tSeed*16807)%2147483647)/2147483647;

  for(let attempt=0; attempt<treeCount*3 && placed<treeCount; attempt++){
    const tx=trnd()*17000 - 8500;
    const tz=trnd()*17000 - 8500;
    const ty=MAPS[curMap].h(tx,tz);
    if(ty < M.waterY + 7 || ty > 145)continue;
    if(airportHeight(tx,tz)!==null)continue;
    if(M.treeOK&&!M.treeOK(tx,tz))continue;
    let inCity=false;
    for(const ct of cities)if(Math.hypot(tx-ct.x,tz-ct.z)<ct.r*0.95){inCity=true;break}
    if(inCity)continue;

    const sc = 0.75 + trnd()*0.95;
    dummy.position.set(tx, ty + 4.5*sc, tz);
    dummy.scale.set(sc, sc, sc);
    dummy.rotation.y = trnd()*Math.PI*2;
    dummy.updateMatrix();
    trunks.setMatrixAt(placed, dummy.matrix);

    dummy.position.set(tx, ty + (M.treeType==='pine'?18:15)*sc, tz);
    dummy.scale.set(sc*(0.9+trnd()*0.25), sc*(0.9+trnd()*0.3), sc*(0.9+trnd()*0.25));
    dummy.updateMatrix();
    crowns.setMatrixAt(placed, dummy.matrix);

    cVar.setHex(M.treeTint).offsetHSL((trnd()-0.5)*0.04, 0, (trnd()-0.5)*0.06);
    crowns.setColorAt(placed, cVar);
    placed++;
  }
  trunks.count=placed;
  crowns.count=placed;
  trunks.instanceMatrix.needsUpdate=true;
  crowns.instanceMatrix.needsUpdate=true;
  if(crowns.instanceColor)crowns.instanceColor.needsUpdate=true;
  sceneryGroup.add(trunks, crowns);
}

// ---- spawnTeamBases  (original index.html lines 1482-1490; replaced by a later definition)
function spawnTeamBases(){
  const sea=curMap==='sea',wy=MAPS[curMap].waterY;
  [0,1].forEach(team=>{
    let bx=(team?1:-1)*3400,bz=sea?(team?-300:300):0,g;
    if(sea){g=makeCarrier(team);g.position.set(bx,wy+3,bz);g.rotation.y=team?Math.PI:0}
    else{const L=findLand(bx,bz);bx=L.x;bz=L.z;g=makeBaseCompound(team);g.position.set(bx,H(bx,bz),bz)}
    S.add(g);objs.push(g);G.tg.push({m:g,hp:sea?7500:5000,max:sea?7500:5000,alive:true,team,base:true,rad:sea?135:95});
  });
}

// ---- buildShipModel  (original index.html lines 1532-1569; replaced by a later definition)
function buildShipModel(d){
  const g=new THREE.Group(),emp=d.fac==='empire';
  const M=(c,r=.5,m=.5)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
  const hull=M(emp?0x70767d:0xd5d9dc,.45,.6),dark=M(0x23272c,.6,.5),red=M(0xa8372b,.5,.3),glass=M(0x1d3a52,.15,.9),eng=new THREE.MeshBasicMaterial({color:emp?0x9fd0ff:0xffa050}),orange=M(0xc9772a,.5,.3);
  const add=(geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);g.add(o);return o};
  const cy=(a,b,l,s=14)=>new THREE.CylinderGeometry(a,b,l,s).rotateX(Math.PI/2),cone=(r,l,s=12)=>new THREE.ConeGeometry(r,l,s).rotateX(-Math.PI/2),bx=(w,h,l)=>new THREE.BoxGeometry(w,h,l),sp=r=>new THREE.SphereGeometry(r,16,12);
  switch(d.style){
   case 'xwing':
     add(cy(.5,.38,6),hull);add(cone(.38,2.4),hull,0,0,-4.2);add(sp(.45),glass,0,.35,-.9).scale.set(.9,.7,1.8);
     for(const sx of[-1,1])for(const sy of[-1,1]){add(bx(3.6,.08,1.5),hull,sx*2.1,sy*.55,.7,0,0,sx*sy*.22);add(cy(.3,.3,2.6),dark,sx*3.7,sy*1,.6);add(cy(.22,.22,.12),eng,sx*3.7,sy*1,1.95);add(cy(.05,.05,3),dark,sx*3.9,sy*1.15,-1.6);add(bx(.5,.1,.5),red,sx*2.4,sy*.58,.2,0,0,sx*sy*.22)}
     add(cy(.35,.35,.1),eng,0,0,3.05);break;
   case 'ywing':
     add(cy(.38,.38,7),hull);add(cone(.38,1.6),hull,0,0,-4.3);add(sp(.5),glass,0,.3,-2.4).scale.set(.9,.7,1.6);
     for(const sx of[-1,1]){add(cy(.6,.6,6.5),hull,sx*1.9,-.1,1.6);add(cy(.45,.45,.14),eng,sx*1.9,-.1,4.9);add(bx(1.5,.2,.5),dark,sx*1,-.05,.6);add(cy(.06,.06,2),dark,sx*1.9,.4,-2.2)}
     add(bx(4,.25,.8),dark,0,-.1,.4);add(cy(.3,.3,2.2),orange,0,-.55,-.5);break;
   case 'falcon':
     add(new THREE.CylinderGeometry(3.6,3.9,.8,40),hull,0,0,.2);add(new THREE.CylinderGeometry(2.6,3.4,.35,40),dark,0,.55,.2);
     for(const sx of[-1,1])add(bx(1.5,.7,3.6),hull,sx*1.1,0,-3.7,0,sx*.12,0);
     add(bx(1,.3,2),dark,0,.1,-3.6);add(cy(.38,.38,2.6),hull,2.5,.1,-2.5);add(sp(.4),glass,2.5,.1,-3.9).scale.set(1,.7,1);add(new THREE.CylinderGeometry(.8,.8,.12,16),dark,-1,.62,.2);add(bx(4.6,.4,.3),eng,0,0,4.1);break;
   case 'awing':
     add(cone(.85,5.6,4),hull,0,0,-1.6);add(sp(.55),glass,0,.4,-.3).scale.set(.9,.6,1.6);
     for(const sx of[-1,1]){add(cy(.4,.35,3.4),red,sx*1.2,-.05,1.1);add(cy(.3,.3,.12),eng,sx*1.2,-.05,2.85);add(bx(1.8,.08,3),hull,sx*.9,0,.9,0,sx*.5,0);add(cy(.05,.05,2.4),dark,sx*1.2,.3,-1.4)}break;
   case 'tie':
     add(sp(1.15),dark);add(sp(.7),glass,0,0,-.9).scale.set(1,1,.5);add(cy(.12,.12,5),dark).rotation.set(0,Math.PI/2,0);
     for(const sx of[-1,1]){add(new THREE.CylinderGeometry(2.5,2.5,.15,6),dark,sx*2.6,0,0,0,0,Math.PI/2);add(new THREE.CylinderGeometry(.9,.9,.2,6),hull,sx*2.6,0,0,0,0,Math.PI/2);add(cy(.06,.06,1.4),dark,sx*.35,-.5,-1.4)}break;
   case 'tiei':
     add(sp(1),dark);add(sp(.65),glass,0,0,-.85).scale.set(1,1,.5);add(cy(.1,.1,4.4),dark).rotation.set(0,Math.PI/2,0);
     for(const sx of[-1,1]){add(bx(.14,3.4,2.4),dark,sx*2.2,0,.2,0,sx*.45,0);add(bx(.16,1.2,.8),hull,sx*2.25,0,.2,0,sx*.45,0);add(cy(.05,.05,2.2),dark,sx*.4,-.3,-1.6)}break;
   case 'tied':
     add(sp(1),dark);add(sp(.65),glass,0,0,-.8).scale.set(1,1,.5);
     for(let k=0;k<3;k++){const a=k*Math.PI*2/3+Math.PI/2;add(bx(.14,3.2,2.2),dark,Math.cos(a)*2.3,Math.sin(a)*2.3,.3,0,0,a-Math.PI/2)}
     add(cy(.05,.05,2),dark,0,-.2,-1.6);add(cy(.4,.4,.15),eng,0,0,1.1);break;
   case 'tiea':
     add(sp(1),dark);add(sp(.65),glass,0,0,-.8).scale.set(1,1,.5);add(cy(.09,.09,4.6),dark).rotation.set(0,Math.PI/2,0);
     for(const sx of[-1,1]){add(bx(.14,3.6,2.4),dark,sx*2.3,0,.3,.35,0,0);add(bx(.14,1.4,1.2),hull,sx*2.3,0,.3,.35,0,0);add(cy(.06,.06,1.6),dark,sx*.5,-.6,-1.5)}break;
  }
  g.scale.setScalar(d.sc);return g;
}

// ---- buildSpaceEnv  (original index.html lines 1575-1596; replaced by a later definition)
function buildSpaceEnv(){
  for(const o of[terrainMesh,waterMesh])if(o)S.remove(o);terrainMesh=null;waterMesh=null;
  while(cloudGroup.children.length)cloudGroup.remove(cloudGroup.children[0]);buildPrecip(null);
  [sceneryGroup,airportGroup,landmarkGroup,seaGroup].forEach(gg=>{if(gg)while(gg.children.length)gg.remove(gg.children[0])});
  if(typeof cityColliders!=='undefined')cityColliders.length=0;
  S.background=new THREE.Color(0x000003);S.fog=null;cam.far=40000;cam.updateProjectionMatrix();
  skyMat.uniforms.top.value.setHex(0x000006);skyMat.uniforms.hor.value.setHex(0x03040c);skyMat.uniforms.stars.value=1;skyMat.uniforms.sunK.value=1;skyMat.uniforms.sun.value.set(.7,.3,-.5).normalize();
  sun.color.setHex(0xfff1dd);sun.intensity=2.4;sun.position.set(3000,1400,-2200);sun.target.position.set(0,700,0);hemi.intensity=.35;hemi.color.setHex(0x334466);rimLight.intensity=.5;R.toneMappingExposure=1;
  ENVNOW={tod:'night',wx:'clear',W:WXS.clear,T:{n:'SPACE',ex:1,si:.3},hbase:.35,flash:0,next:99,hor:new THREE.Color(0)};
  if(!spaceGroup){spaceGroup=new THREE.Group();S.add(spaceGroup)}
  while(spaceGroup.children.length)spaceGroup.remove(spaceGroup.children[0]);SPACE_AST.length=0;spaceGroup.visible=true;
  const pc=document.createElement('canvas');pc.width=512;pc.height=256;const px=pc.getContext('2d'),gr=px.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#6b4a2f');gr.addColorStop(.5,'#b58a58');gr.addColorStop(1,'#4d3322');px.fillStyle=gr;px.fillRect(0,0,512,256);
  for(let i=0;i<40;i++){px.fillStyle='rgba('+(120+Math.random()*80|0)+',90,60,.18)';px.fillRect(0,Math.random()*256,512,4+Math.random()*10)}
  const planet=new THREE.Mesh(new THREE.SphereGeometry(4200,48,32),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(pc),roughness:1,metalness:0}));planet.position.set(-9500,-3200,-15000);spaceGroup.add(planet);
  const moon=new THREE.Mesh(new THREE.SphereGeometry(900,24,16),new THREE.MeshStandardMaterial({color:0x8a8d92,roughness:1}));moon.position.set(9000,2600,-12000);spaceGroup.add(moon);
  for(let i=0;i<9;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:PUFF,color:[0x4a2a6a,0x1f3f6a,0x6a2a3a][i%3],transparent:true,opacity:.35,depthWrite:false,fog:false}));sp.position.set(rnd(-14000,14000),rnd(-3000,5000),rnd(-16000,-9000));sp.scale.setScalar(rnd(5000,9000));spaceGroup.add(sp)}
  const bases=[];for(let v=0;v<3;v++){const gg=new THREE.IcosahedronGeometry(1,2),pp=gg.attributes.position;for(let k=0;k<pp.count;k++){const f=.72+Math.random()*.5;pp.setXYZ(k,pp.getX(k)*f,pp.getY(k)*f,pp.getZ(k)*f)}gg.computeVertexNormals();bases.push(gg)}
  const am=new THREE.MeshStandardMaterial({color:0x6e655c,roughness:1,metalness:0});
  for(let i=0;i<70;i++){const r=rnd(40,260),m=new THREE.Mesh(bases[i%3],am);m.scale.set(r,r*rnd(.7,1),r*rnd(.8,1.1));m.position.set(rnd(-8500,8500),rnd(-2200,3600),rnd(-8500,8500));
    if(Math.abs(m.position.y-720)<500&&Math.hypot(m.position.x,m.position.z)<3400)m.position.y+=m.position.y>720?900:-900;
    spaceGroup.add(m);SPACE_AST.push({m,r:r*.95,v:new V(rnd(-30,30),rnd(-10,10),rnd(-30,30)),spin:new V(rnd(-.2,.2),rnd(-.2,.2),rnd(-.2,.2))})}
}

// ---- astUpd  (original index.html lines 1597-1601; replaced by a later definition)
function astUpd(dt){
  if(!G.space)return;
  for(const a of SPACE_AST){a.m.position.addScaledVector(a.v,dt);a.m.rotation.x+=a.spin.x*dt;a.m.rotation.y+=a.spin.y*dt;a.m.rotation.z+=a.spin.z*dt;const q=a.m.position;if(Math.abs(q.x)>9500)a.v.x*=-1;if(Math.abs(q.z)>9500)a.v.z*=-1;if(q.y<-2600||q.y>4200)a.v.y*=-1}
  for(const p of G.pl)if(p.alive)for(const a of SPACE_AST)if(p.mesh.position.distanceTo(a.m.position)<a.r+5*p.def.sc){kill(p,null,'asteroid');boom(p.mesh.position,26);break}
}

// ---- buildRaceCourse  (original index.html lines 1633-1640; replaced by a later definition)
// ----- RACE -----
function buildRaceCourse(){
  const space=curMap==='space',N=12,R={rings:[],meshes:[],cd:4,t:0,dur:150};
  for(let i=0;i<N;i++){const th=i/N*Math.PI*2,rad=(space?3000:2700)+420*Math.sin(2*th+.7),x=Math.cos(th)*rad,z=Math.sin(th)*rad;
    const y=space?700+800*Math.sin(th*3+.4):Math.max(H(x,z)+200,380+170*Math.sin(th*3+.4));R.rings.push({pos:new V(x,y,z),r:space?190:160})}
  for(let i=0;i<N;i++)R.rings[i].n=R.rings[(i+1)%N].pos.clone().sub(R.rings[(i+N-1)%N].pos).normalize();
  R.rings.forEach(rg=>{const m=new THREE.Mesh(new THREE.TorusGeometry(rg.r,5,10,56),new THREE.MeshBasicMaterial({color:0x2a6f6a,transparent:true,opacity:.7,fog:false}));m.position.copy(rg.pos);m.quaternion.setFromUnitVectors(new V(0,0,1),rg.n);S.add(m);objs.push(m);R.meshes.push(m)});
  return R;
}

// ---- raceUpd  (original index.html lines 1649-1662; replaced by a later definition)
function raceUpd(dt){
  const R=G.race;if(!R||G.over||G.mode!=='race')return;
  if(R.cd>0){R.cd-=dt;if(R.cd<=0)msg('GO',1.2);return}
  R.t+=dt;
  for(const p of G.pl){if(!p.alive)continue;const ring=R.rings[p.nextRing],pos=p.mesh.position;
    if(p.lastPos){const d0=p.lastPos.clone().sub(ring.pos).dot(ring.n),d1=pos.clone().sub(ring.pos).dot(ring.n);
      if(d0<0&&d1>=0){const t=d0/(d0-d1),hp=p.lastPos.clone().lerp(pos,t);
        if(hp.distanceTo(ring.pos)<ring.r){p.rings++;p.nextRing=(p.nextRing+1)%R.rings.length;p.lastRingT=R.t;if(p.pl){msg('CHECKPOINT '+p.rings,.8);SFX.lockTone()}}}}
    p.lastPos=pos.clone()}
  const ix=G.P.nextRing,n=R.rings.length;
  R.meshes.forEach((m,i)=>{m.material.color.setHex(i===ix?0x7cff4f:i===(ix+1)%n?0xe8892b:0x2a6f6a);m.material.opacity=i===ix?1:.6});
  if(R.t>=R.dur){const sorted=G.pl.slice().sort((a,b)=>(b.rings||0)-(a.rings||0)||(a.lastRingT||999)-(b.lastRingT||999)),rk=sorted.indexOf(G.P)+1;
    end(rk===1?'VICTORY: FIRST PLACE':'RACE FINISHED: POSITION '+rk+' OF '+G.pl.length)}
}

// ---- raceBrain  (original index.html lines 1663-1680; replaced by a later definition)
function raceBrain(p,dt){
  const df=G.diff,R=G.race,m=p.mesh,pos=m.position,i={p:0,r:0,y:0,t:1,fire:false,msl:false};
  inv.copy(m.quaternion).invert();
  const lu=new V(0,1,0).applyQuaternion(inv),fw=new V(0,0,-1).applyQuaternion(m.quaternion);
  p.jt=(p.jt||0)-dt;if(p.jt<=0||!p.jit){p.jt=.5;p.jit=new V(rnd(-1,1),rnd(-1,1),rnd(-1,1))}
  const N=R.rings.length,ring=R.rings[p.nextRing],ring2=R.rings[(p.nextRing+1)%N],tp=ring.pos.clone(),dist=tp.distanceTo(pos);
  if(df.apex&&dist<600)tp.lerp(ring2.pos,Math.min(.65,(600-dist)/600*.75));
  tp.addScaledVector(p.jit,(1-df.rpre)*ring.r*1.1);tp.addScaledVector(ring.n,Math.min(40,dist*.05));
  const dn=tp.sub(pos).applyQuaternion(inv).normalize();
  i.r=clamp(dn.x*4.2,-1,1)*df.turn;i.p=(dn.z>0?1:clamp(dn.y*5,-1,1))*df.turn;i.y=clamp(-dn.x*1.2,-.4,.4)*df.turn;
  if(dn.z>0&&Math.abs(dn.x)<.28)i.r=.8*df.turn;
  const sharp=Math.acos(clamp(-dn.z,-1,1)),want=(df.smart&&sharp>1.1&&dist<500)?.55:df.raceThr;i.t=(want-p.thr)*2;
  if(p.gm>.5)i.p=Math.min(i.p,.35);
  const look=pos.clone().addScaledVector(fw,Math.max(450,p.speed*2.2)),gr=Math.max(H(look.x,look.z),H(pos.x,pos.z)),mar=240+Math.max(0,-p.v.y)*2.2;
  if(!G.space&&(pos.y<gr+mar||look.y<gr+mar*.7)){i.r=(lu.y<0&&Math.abs(lu.x)<.25)?1:-clamp(lu.x*3.8,-1,1);i.p=lu.y>.15?(p.gm>.45?.55:1):0;i.t=1}
  avoidAst(p,i,pos);
  return i;
}

// ---- buildShipModel  (original index.html lines 1727-1767; replaced by a later definition)
function buildShipModel(d){
  const g=new THREE.Group(),emp=d.fac==='empire',tex=makeShipTex(emp);
  const M=(c,r=.5,m=.5,map)=>{const mt=new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,envMap:ENVMAP,envMapIntensity:1.1,normalMap:PANEL_N});mt.normalScale.set(.7,.7);if(map)mt.map=map;return mt};
  const hull=M(0xffffff,.5,.45,tex),dark=M(emp?0x2c3036:0x3a3e44,.55,.5),red=M(0xb4352a,.5,.3),glass=new THREE.MeshStandardMaterial({color:0x0f2438,roughness:.08,metalness:.95,envMap:ENVMAP,envMapIntensity:1.6}),orange=M(0xc9772a,.5,.3);
  const eng=new THREE.MeshBasicMaterial({color:emp?0x9fd0ff:0xffa050}),panelM=new THREE.MeshStandardMaterial({map:makeTiePanelTex(),roughness:.35,metalness:.6,envMap:ENVMAP,envMapIntensity:1.2});
  const add=(geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);g.add(o);return o};
  const cy=(a,b,l,s=20)=>new THREE.CylinderGeometry(a,b,l,s).rotateX(Math.PI/2),cone=(r,l,s=18)=>new THREE.ConeGeometry(r,l,s).rotateX(-Math.PI/2),bx=(w,h,l)=>new THREE.BoxGeometry(w,h,l),sp=r=>new THREE.SphereGeometry(r,24,18);
  const glow=(x,y,z,s)=>{const sp2=new THREE.Sprite(new THREE.SpriteMaterial({map:PUFF,color:emp?0x8fc4ff:0xff9040,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));sp2.position.set(x,y,z);sp2.scale.setScalar(s);g.add(sp2)};
  const greeble=(n,xr,yr,zr,y0)=>{for(let k=0;k<n;k++)add(bx(.12+Math.random()*.3,.06+Math.random()*.1,.2+Math.random()*.5),Math.random()<.5?dark:hull,(Math.random()-.5)*xr,y0+Math.random()*yr,(Math.random()-.5)*zr)};
  switch(d.style){
   case 'xwing':
     add(cy(.5,.38,6),hull);add(cone(.38,2.4),hull,0,0,-4.2);add(sp(.45),glass,0,.38,-.9).scale.set(.9,.7,1.8);add(bx(.9,.5,1.4),dark,0,.55,.7);greeble(16,.8,.3,5.5,.4);
     for(const sx of[-1,1])for(const sy of[-1,1]){add(bx(3.6,.08,1.5),hull,sx*2.1,sy*.55,.7,0,0,sx*sy*.22);add(cy(.3,.3,2.6),dark,sx*3.7,sy,.6);add(cy(.24,.2,.2),eng,sx*3.7,sy,1.95);glow(sx*3.7,sy,2.1,1.3);add(cy(.05,.05,3),dark,sx*3.9,sy*1.15,-1.6);add(cy(.08,.08,.5),glass,sx*3.9,sy*1.15,-3.2);add(bx(.5,.1,.5),red,sx*2.4,sy*.58,.2,0,0,sx*sy*.22);add(bx(1.4,.04,.2),dark,sx*1.9,sy*.57,.5,0,0,sx*sy*.22)}
     add(cy(.35,.35,.1),eng,0,0,3.05);glow(0,0,3.2,1.6);break;
   case 'ywing':
     add(cy(.38,.38,7),hull);add(cone(.38,1.6),hull,0,0,-4.3);add(sp(.5),glass,0,.3,-2.4).scale.set(.9,.7,1.6);greeble(14,.7,.3,6,.3);
     for(const sx of[-1,1]){add(cy(.6,.6,6.5),hull,sx*1.9,-.1,1.6);add(cy(.5,.45,.18),eng,sx*1.9,-.1,4.9);glow(sx*1.9,-.1,5.1,1.8);add(bx(1.5,.2,.5),dark,sx*1,-.05,.6);add(cy(.06,.06,2),dark,sx*1.9,.4,-2.2);add(cy(.62,.62,.2),dark,sx*1.9,-.1,-1.6);add(bx(.3,.3,5),red,sx*1.9,.45,1.6)}
     add(bx(4,.25,.8),dark,0,-.1,.4);add(cy(.3,.3,2.2),orange,0,-.55,-.5);break;
   case 'falcon':
     add(new THREE.CylinderGeometry(3.6,3.9,.8,48),hull,0,0,.2);add(new THREE.CylinderGeometry(2.6,3.4,.35,48),dark,0,.55,.2);greeble(26,5.5,.2,5.5,.7);
     for(const sx of[-1,1])add(bx(1.5,.7,3.6),hull,sx*1.1,0,-3.7,0,sx*.12,0);
     add(bx(1,.3,2),dark,0,.1,-3.6);add(cy(.38,.38,2.6),hull,2.5,.1,-2.5);add(sp(.4),glass,2.5,.1,-3.9).scale.set(1,.7,1);add(new THREE.CylinderGeometry(.9,.9,.14,20),dark,-1,.64,.2);add(new THREE.CylinderGeometry(.5,.5,.5,16),hull,-1,.5,.2);add(bx(4.6,.4,.3),eng,0,0,4.1);glow(0,0,4.4,3);break;
   case 'awing':
     add(cone(.85,5.6,4),hull,0,0,-1.6);add(sp(.55),glass,0,.4,-.3).scale.set(.9,.6,1.6);greeble(8,.9,.2,3,.4);
     for(const sx of[-1,1]){add(cy(.4,.35,3.4),red,sx*1.2,-.05,1.1);add(cy(.32,.3,.14),eng,sx*1.2,-.05,2.85);glow(sx*1.2,-.05,3,1.4);add(bx(1.8,.08,3),hull,sx*.9,0,.9,0,sx*.5,0);add(cy(.05,.05,2.4),dark,sx*1.2,.3,-1.4)}break;
   case 'tie':
     add(sp(1.15),hull);add(new THREE.CylinderGeometry(.75,.75,.25,24).rotateX(Math.PI/2),glass,0,0,-1.1);add(cy(.12,.12,5.2),dark).rotation.set(0,Math.PI/2,0);
     for(const sx of[-1,1]){add(new THREE.CylinderGeometry(2.5,2.5,.18,6),panelM,sx*2.6,0,0,0,0,Math.PI/2);add(new THREE.CylinderGeometry(.9,.9,.3,6),dark,sx*2.6,0,0,0,0,Math.PI/2);add(cy(.06,.06,1.4),dark,sx*.35,-.5,-1.4)}glow(0,0,1.3,1.1);break;
   case 'tiei':
     add(sp(1),hull);add(new THREE.CylinderGeometry(.65,.65,.25,24).rotateX(Math.PI/2),glass,0,0,-.95);add(cy(.1,.1,4.4),dark).rotation.set(0,Math.PI/2,0);
     for(const sx of[-1,1]){add(bx(.16,3.4,2.4),panelM,sx*2.2,0,.2,0,sx*.45,0);add(bx(.2,1.2,.8),dark,sx*2.25,0,.2,0,sx*.45,0);add(cy(.05,.05,2.2),dark,sx*.4,-.3,-1.6)}glow(0,0,1.2,1);break;
   case 'tied':
     add(sp(1),hull);add(new THREE.CylinderGeometry(.65,.65,.25,24).rotateX(Math.PI/2),glass,0,0,-.9);
     for(let k=0;k<3;k++){const a=k*Math.PI*2/3+Math.PI/2;add(bx(.16,3.2,2.2),panelM,Math.cos(a)*2.3,Math.sin(a)*2.3,.3,0,0,a-Math.PI/2);add(bx(.3,.4,.3),dark,Math.cos(a)*1.1,Math.sin(a)*1.1,.3)}
     add(cy(.05,.05,2),dark,0,-.2,-1.6);add(cy(.42,.42,.18),eng,0,0,1.15);glow(0,0,1.4,1.8);break;
   case 'tiea':
     add(sp(1),hull);add(new THREE.CylinderGeometry(.65,.65,.25,24).rotateX(Math.PI/2),glass,0,0,-.9);add(cy(.09,.09,4.6),dark).rotation.set(0,Math.PI/2,0);
     for(const sx of[-1,1]){add(bx(.16,3.6,2.4),panelM,sx*2.3,0,.3,.35,0,0);add(bx(.2,1.4,1.2),dark,sx*2.3,0,.3,.35,0,0);add(cy(.06,.06,1.6),dark,sx*.5,-.6,-1.5)}glow(0,0,1.2,1.2);break;
  }
  g.scale.setScalar(d.sc);return g;
}

// ---- raceUpd  (original index.html lines 1813-1827; replaced by a later definition)
// ----- race (improved) -----
function raceUpd(dt){
  const R=G.race;if(!R||G.over||G.mode!=='race')return;
  if(R.cd>0){R.cd-=dt;if(R.cd<=0)msg('GO',1.2);return}
  R.t+=dt;
  for(const p of G.pl){if(!p.alive)continue;const ring=R.rings[p.nextRing],pos=p.mesh.position;let pass=false;
    if(p.lastPos){const d0=p.lastPos.clone().sub(ring.pos).dot(ring.n),d1=pos.clone().sub(ring.pos).dot(ring.n);
      if(d0<0&&d1>=0){const t=d0/(d0-d1),hp=p.lastPos.clone().lerp(pos,t);if(hp.distanceTo(ring.pos)<ring.r)pass=true}}
    if(!p.pl&&pos.distanceTo(ring.pos)<ring.r*.7)pass=true;
    if(pass){p.rings++;p.nextRing=(p.nextRing+1)%R.rings.length;p.lastRingT=R.t;if(p.pl){msg('CHECKPOINT '+p.rings,.8);SFX.lockTone()}}
    p.lastPos=pos.clone()}
  const ix=G.P.nextRing,n=R.rings.length;
  R.meshes.forEach((m,i)=>{m.material.color.setHex(i===ix?0x7cff4f:i===(ix+1)%n?0xe8892b:0x2a6f6a);m.material.opacity=i===ix?1:.6});
  if(R.t>=R.dur){const sorted=G.pl.slice().sort((a,b)=>(b.rings||0)-(a.rings||0)||(a.lastRingT||999)-(b.lastRingT||999)),rk=sorted.indexOf(G.P)+1;
    end(rk===1?'VICTORY: FIRST PLACE':'RACE FINISHED: POSITION '+rk+' OF '+G.pl.length)}
}

// ---- raceBrain  (original index.html lines 1828-1846; replaced by a later definition)
function raceBrain(p,dt){
  const df=G.diff,R=G.race,m=p.mesh,pos=m.position,i={p:0,r:0,y:0,t:1,fire:false,msl:false,bomb:0};
  inv.copy(m.quaternion).invert();
  const lu=new V(0,1,0).applyQuaternion(inv),fw=new V(0,0,-1).applyQuaternion(m.quaternion);
  p.jt=(p.jt||0)-dt;if(p.jt<=0||!p.jit){p.jt=.6;p.jit=new V(rnd(-1,1),rnd(-1,1),rnd(-1,1))}
  const N=R.rings.length,ring=R.rings[p.nextRing],ring2=R.rings[(p.nextRing+1)%N],tp=ring.pos.clone(),dist=tp.distanceTo(pos);
  if(df.apex&&dist<650)tp.lerp(ring2.pos,Math.min(.6,(650-dist)/650*.7));
  tp.addScaledVector(p.jit,(1-df.rpre)*ring.r*.9);
  if(dist<700)tp.addScaledVector(ring.n,Math.min(240,(700-dist)*.45));
  const dn=tp.sub(pos).applyQuaternion(inv).normalize();
  i.r=clamp(dn.x*4.6,-1,1)*Math.max(.7,df.turn);i.p=(dn.z>0?1:clamp(dn.y*5.2,-1,1))*Math.max(.7,df.turn);i.y=clamp(-dn.x*1.2,-.4,.4);
  if(dn.z>0&&Math.abs(dn.x)<.28)i.r=.8;
  const sharp=Math.acos(clamp(-dn.z,-1,1)),want=(df.smart&&sharp>1.1&&dist<500)?.6:df.raceThr;i.t=(want-p.thr)*2;
  if(p.gm>.5)i.p=Math.min(i.p,.35);
  const look=pos.clone().addScaledVector(fw,Math.max(450,p.speed*2.2)),gr=Math.max(H(look.x,look.z),H(pos.x,pos.z)),mar=240+Math.max(0,-p.v.y)*2.2;
  if(!G.space&&(pos.y<gr+mar||look.y<gr+mar*.7)){i.r=(lu.y<0&&Math.abs(lu.x)<.25)?1:-clamp(lu.x*3.8,-1,1);i.p=lu.y>.15?(p.gm>.45?.55:1):0;i.t=1}
  avoidAst(p,i,pos);
  return i;
}

// ---- addDecals  (original index.html lines 1848-1878; replaced by a later definition)
// ----- insignia (robust) -----
function addDecals(g,d,id){
  g.updateMatrixWorld(true);
  const tex=insigTex(id),rc=new THREE.Raycaster();
  const mat=new THREE.MeshStandardMaterial({map:tex,transparent:true,depthWrite:false,roughness:.6,metalness:0,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
  const place=(o,dir,targets,sz,up,parent,wantN)=>{
    rc.set(o,dir.clone().normalize());rc.far=1e3;const h=rc.intersectObjects(targets,false)[0];if(!h||!h.face)return;
    const n=h.face.normal.clone().transformDirection(h.object.matrixWorld).normalize();if(n.dot(dir)>0)n.negate();
    if(wantN&&n.dot(wantN)<.72)return;
    const r=new V().crossVectors(up,n).normalize(),b=new V().crossVectors(n,r).normalize();
    const geo=new THREE.PlaneGeometry(sz,sz,14,14),pa=geo.attributes.position;let bad=0;
    for(let k=0;k<pa.count;k++){
      const p0=h.point.clone().addScaledVector(r,pa.getX(k)).addScaledVector(b,pa.getY(k));
      rc.set(p0.clone().addScaledVector(n,.9),n.clone().negate());rc.far=2;
      const hh=rc.intersectObjects(targets,false)[0];let q;
      if(hh&&Math.abs(hh.distance-.9)<sz*.4){const nn=hh.face.normal.clone().transformDirection(hh.object.matrixWorld).normalize();if(nn.dot(n)<0)nn.negate();q=hh.point.clone().addScaledVector(nn,.018)}
      else{bad++;q=p0.clone().addScaledVector(n,.02)}
      pa.setXYZ(k,q.x,q.y,q.z)}
    if(bad>pa.count*.1)return;
    geo.computeVertexNormals();
    if(parent)geo.applyMatrix4(new THREE.Matrix4().copy(parent.matrixWorld).invert());
    (parent||g).add(new THREE.Mesh(geo,mat));
  };
  const lathes=g.children.filter(o=>o.isMesh&&o.geometry&&o.geometry.type==='LatheGeometry'),vol=o=>{const s=new THREE.Box3().setFromObject(o).getSize(new V());return s.x*s.y*s.z};
  const fuse=lathes.sort((a,b)=>vol(b)-vol(a))[0];
  if(fuse){const bb=new THREE.Box3().setFromObject(fuse),z3=bb.getSize(new V()),c=bb.getCenter(new V()),sz=Math.max(.7,Math.min(z3.y*.9,z3.x*.9,1.9));
    for(const sg of[-1,1])place(new V(sg*(z3.x+4),c.y+z3.y*.04,c.z+z3.z*.2),new V(-sg,0,0),[fuse],sz,new V(0,1,0),null,new V(sg,0,0))}
  for(const [nm,sg] of[['wl',-1],['wr',1]]){const w=g.getObjectByName(nm);if(!(w&&w.isMesh))continue;
    const bb=new THREE.Box3().setFromObject(w),z3=bb.getSize(new V()),root=sg>0?bb.min.x:bb.max.x,tip=sg>0?bb.max.x:bb.min.x,x=root+(tip-root)*.62,zc=(bb.min.z+bb.max.z)/2,sz=Math.max(.6,Math.min(z3.z*.8,z3.x*.4,2.2));
    place(new V(x,bb.max.y+5,zc),new V(0,-1,0),[w],sz,new V(0,0,-1),w,new V(0,1,0));place(new V(x,bb.min.y-5,zc),new V(0,1,0),[w],sz,new V(0,0,-1),w,new V(0,-1,0))}
  const t=g.getObjectByName('t');if(t&&t.isMesh){const bb=new THREE.Box3().setFromObject(t),z3=bb.getSize(new V()),c=bb.getCenter(new V());place(new V(6,c.y,c.z),new V(-1,0,0),[t],Math.max(.35,Math.min(z3.y,z3.z)*.7),new V(0,1,0),t,new V(1,0,0))}
}

// ---- paintTerrain  (original index.html lines 2141-2163; replaced by a later definition)
function paintTerrain(M,mapKey,g,snowC){
  const p=g.attributes.position,nrm=g.attributes.normal,n=p.count,side=Math.round(Math.sqrt(n)),col=new Float32Array(n*3),fo=new Float32Array(n),hs=new Float32Array(n),c=new THREE.Color(),t2=new THREE.Color();
  for(let i=0;i<n;i++)hs[i]=p.getY(i);
  const rock=new THREE.Color(0x77705f),dirt=new THREE.Color(0x8b7a55),gold=new THREE.Color(0xc2ad63),sand=new THREE.Color(0xd8c996),forestC=new THREE.Color(mapKey==='alpine'?0x1d3524:0x27441f),lime=new THREE.Color(0xb7ae94),lime2=new THREE.Color(0x8c836f),karst=mapKey==='archipelago';
  for(let i=0;i<n;i++){
    const x=p.getX(i),z=p.getZ(i),y=hs[i],slope=1-nrm.getY(i);
    c.setHex(M.biome?M.biome(x,z,y):M.color(y));c.offsetHSL(0,-.06,-.02);
    const gx=i%side,gz=(i/side)|0;let cv=0;if(gx>0&&gx<side-1&&gz>0&&gz<side-1)cv=hs[i]-(hs[i-1]+hs[i+1]+hs[i-side]+hs[i+side])*.25;
    const m1=fbmv(x/900,z/900,3)-.5;c.offsetHSL(m1*.03,m1*.1,m1*.12);
    if(y>M.waterY+4){
      if(M.fields&&slope<.16){const f=fbmv(x/380+4,z/380+9,3);if(f>.52)c.lerp(gold,clamp((f-.52)*3,0,.55));const q=hash2(Math.floor(x/210),Math.floor(z/260),5);c.offsetHSL((q-.5)*.04,(q-.5)*.1,(q-.5)*.1)}
      const dd=fbmv(x/140+2,z/140,3);if(dd>.62&&slope<.2)c.lerp(dirt,clamp((dd-.62)*2.5,0,.5));
      const fm=forestMask(M,x,z,y,slope);if(fm>0){c.lerp(forestC,fm*.8);fo[i]=fm}
      if(karst){if(slope>.12){t2.copy(lime).lerp(lime2,.5+.5*Math.sin(y*.45+x*.01));c.lerp(t2,clamp((slope-.1)*5,0,.95))}}
      else if(slope>.16)c.lerp(rock,clamp((slope-.16)*3.2,0,.85));
      c.multiplyScalar(clamp(1+cv*.012,.7,1.18));
    }
    if(y<=M.waterY+3.2&&y>M.waterY-4&&mapKey!=='canyon')c.lerp(sand,.55);
    if(ENVNOW.wx==='snow'&&y>M.waterY+1){const flat=clamp(1-slope*3,0,1);c.lerp(snowC,clamp((M.snow===undefined?.3:M.snow)*(.55+.45*flat),0,.95))}
    col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;
  }
  g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('aForest',new THREE.BufferAttribute(fo,1));
}

// ---- makeTerrainMat  (original index.html lines 2164-2171; replaced by a later definition)
function makeTerrainMat(dtex){
  const m=new THREE.MeshStandardMaterial({vertexColors:true,map:dtex,roughness:.92,metalness:0});
  m.onBeforeCompile=sh=>{
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aForest;varying float vForest;').replace('#include <uv_vertex>','#include <uv_vertex>\nvForest=aForest;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vForest;').replace('#include <map_fragment>','vec4 texelColor=texture2D(map,vUv);diffuseColor.rgb*=mix(vec3(1.0),texelColor.rgb,0.45+0.55*vForest);');
  };
  return m;
}

// ---- buildCitiesAndForests  (original index.html lines 2181-2281; replaced by a later definition)
function buildCitiesAndForests(M,isFreeRoam){
  while(sceneryGroup.children.length)sceneryGroup.remove(sceneryGroup.children[0]);
  cityColliders=[];
  let sd=991;const rng=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const q=SETTINGS.gfx==='low'?.35:SETTINGS.gfx==='medium'?.6:SETTINGS.gfx==='high'?1:1.4,wy=M.waterY,F=FOREST[M.key]||{line:260,kind:'mixed'};
  const wpal=[0xe8dcc0,0xd8c9a3,0xc9b08a,0xb86a4a,0xd9d4c6,0xcdbfa0,0x9fa3a8],rpal=[0xa8503a,0x9c4a35,0x555b63,0x6e4a3a,0x7a3f30,0x4a4f55];
  const towns=(M.cities||[]).map(ct=>({x:ct.x,z:ct.z,r:ct.r,S:36,gy:ct.gy,big:true}));
  const nV=isFreeRoam?14:8;
  for(let a=0;a<500&&towns.length<(M.cities||[]).length+nV;a++){
    const x=(rng()-.5)*19000,z=(rng()-.5)*19000,y=H(x,z);
    if(y<=wy+10||y>F.line*.7||airportHeight(x,z)!==null)continue;
    if(Math.abs(H(x+90,z)-y)>8||Math.abs(H(x,z+90)-y)>8)continue;
    if(towns.some(t=>Math.hypot(x-t.x,z-t.z)<1300))continue;
    if(AIRPORTS.some(ap=>Math.hypot(x-ap.x,z-ap.z)<1400))continue;
    towns.push({x,z,r:150+rng()*120,S:44,gy:y,big:false});
  }
  const walls=[],roofs=[],trees=[];
  for(const T of towns){
    const th=rng()*Math.PI,cs=Math.cos(th),sn=Math.sin(th),K=Math.max(2,Math.floor(T.r/T.S));
    if(T.big){const pad=new THREE.Mesh(new THREE.CircleGeometry(T.r*1.04,48),new THREE.MeshStandardMaterial({map:makeTownPadTex(T.S,T.r),roughness:.95,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
      pad.rotation.x=-Math.PI/2;pad.rotation.z=-th;pad.position.set(T.x,T.gy+.5,T.z);pad.receiveShadow=true;sceneryGroup.add(pad)}
    for(let gi=-K;gi<=K;gi++)for(let gj=-K;gj<=K;gj++){
      const dd=Math.hypot(gi,gj)/K;if(dd>1)continue;
      if(T.big&&(gi%3===0||gj%3===0)){if(rng()<.3)trees.push([T.x+(gi*T.S)*cs-(gj*T.S)*sn,0,T.z+(gi*T.S)*sn+(gj*T.S)*cs,.3+rng()*.2,rng()<.5?0xc9a227:0x4a7a2c,T.big?T.gy:null]);continue}
      if(rng()>(T.big?.9:.62))continue;
      const lx=gi*T.S+(rng()-.5)*6,lz=gj*T.S+(rng()-.5)*6,x=T.x+lx*cs-lz*sn,z=T.z+lx*sn+lz*cs,gy=T.big?T.gy:H(x,z);
      if(gy<=wy+3)continue;
      let w=16+rng()*12,d=14+rng()*12,h=(T.big?8+(1-dd)*12:6)+rng()*6,rot=-th+(rng()<.5?0:Math.PI/2);
      if(T.big&&dd<.25){h+=8+rng()*8;w+=6}
      if(d>w){const t=w;w=d;d=t;rot+=Math.PI/2}
      const wc=wpal[Math.floor(rng()*wpal.length)],rc=rpal[Math.floor(rng()*rpal.length)];
      walls.push([x,gy-3,z,w,h+3,d,rot,wc]);roofs.push([x,gy+h,z,w*1.07,h*.42+2,d*1.07,rot,rc]);
      cityColliders.push({x,z,hw:Math.max(w,d)/2+1,hd:Math.max(w,d)/2+1,topY:gy+h+h*.42+2});
      if(rng()<.3)trees.push([x+(rng()-.5)*30,0,z+(rng()-.5)*30,.32+rng()*.2,[0xc9a227,0xc2762b,0x4a7a2c,0x3a6a2a][Math.floor(rng()*4)],null]);
    }
    if(T.big){const cx=T.x,cz=T.z,gy=T.gy;walls.push([cx,gy-3,cz,12,40,12,-th,0xcfc6b0]);roofs.push([cx,gy+37,cz,13,22,13,-th,0x4a4f55]);cityColliders.push({x:cx,z:cz,hw:7,hd:7,topY:gy+60})}
  }
  const wallGeo=new THREE.BoxGeometry(1,1,1);wallGeo.translate(0,.5,0);
  const tri=new THREE.Shape();tri.moveTo(-.5,0);tri.lineTo(.5,0);tri.lineTo(0,1);tri.closePath();
  const roofGeo=new THREE.ExtrudeGeometry(tri,{depth:1,bevelEnabled:false});roofGeo.translate(0,0,-.5);roofGeo.rotateY(Math.PI/2);
  const sh=(SETTINGS.gfx==='high'||SETTINGS.gfx==='ultra'),dm=new THREE.Object3D(),cc=new THREE.Color();
  const facade=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#f3efe4';x.fillRect(0,0,128,128);
    for(let r=0;r<2;r++)for(let k=0;k<3;k++){x.fillStyle='#5b6670';x.fillRect(14+k*38,18+r*56,22,32);x.fillStyle='#e8e2d0';x.fillRect(12+k*38,16+r*56,26,3);x.fillRect(24+k*38,18+r*56,2,32)}
    const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t})();
  const mkIM=(geo,mat,arr)=>{if(!arr.length)return;const im=new THREE.InstancedMesh(geo,mat,arr.length);arr.forEach((a,i)=>{dm.position.set(a[0],a[1],a[2]);dm.rotation.set(0,a[6],0);dm.scale.set(a[3],a[4],a[5]);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);im.setColorAt(i,cc.setHex(a[7]))});im.frustumCulled=false;im.castShadow=sh;im.receiveShadow=true;sceneryGroup.add(im)};
  mkIM(wallGeo,new THREE.MeshStandardMaterial({map:facade,roughness:.88}),walls);
  mkIM(roofGeo,new THREE.MeshStandardMaterial({roughness:.8}),roofs);
  // forests
  const TB=Math.floor(24000*q),kind=F.kind||'mixed',list=[];
  for(let a=0;a<TB*5&&list.length<TB;a++){
    const x=(rng()-.5)*22000,z=(rng()-.5)*22000,y=H(x,z);if(y<=wy+5||y>F.line)continue;
    const slope=Math.abs(H(x+35,z)-y)/35*1.2,fm=forestMask(M,x,z,y,slope);
    if(fm>0?rng()<Math.pow(fm,.7)*.95:(rng()<.0035&&slope<.2&&y>wy+8&&airportHeight(x,z)===null))list.push([x,y,z,fm>0?1:.7,0,y]);
  }
  for(const t of trees)if(t[5]!==null)list.push([t[0],t[5],t[2],t[3],t[4],t[5]]);else{const y=H(t[0],t[2]);if(y>wy+3)list.push([t[0],y,t[2],t[3],t[4],y])}
  const tg=(type)=>{let g;if(type==='broad'){g=new THREE.IcosahedronGeometry(1,1)}else if(type==='conifer'){g=new THREE.ConeGeometry(1,2.8,8);g.translate(0,1.4,0)}else{g=new THREE.ConeGeometry(1,.7,8);g.translate(0,.35,0)}
    const pa=g.attributes.position,cl=new Float32Array(pa.count*3);let mn=1e9,mx=-1e9;for(let i=0;i<pa.count;i++){mn=Math.min(mn,pa.getY(i));mx=Math.max(mx,pa.getY(i))}
    for(let i=0;i<pa.count;i++){const s=.5+.5*(pa.getY(i)-mn)/(mx-mn||1);cl[i*3]=cl[i*3+1]=cl[i*3+2]=s}g.setAttribute('color',new THREE.BufferAttribute(cl,3));return g};
  const buckets={broad:[],conifer:[],palm:[]};
  for(const t of list){const hi=t[1]>130;let ty;
    if(kind==='conifer')ty=rng()<.92?'conifer':'broad';
    else if(kind==='jungle')ty=(t[1]<18&&rng()<.7)||rng()<.14?'palm':'broad';
    else if(kind==='scrub')ty=rng()<.8?'broad':'conifer';
    else ty=(hi?rng()<.7:rng()<.3)?'conifer':'broad';
    buckets[ty].push(t)}
  const base={mixed:[0x2e5a2a,0x3f6a2e,0x4a6a2e,0x27492a],jungle:[0x2a6a2e,0x3a7a34,0x1f5a2a],conifer:[0x1f3d2a,0x24472e,0x2b4d30],scrub:[0x6a6a3a,0x55603a,0x7a7040]}[kind];
  const autumn=[0xc9a227,0xc2762b,0xb8862b];
  const lam=new THREE.MeshLambertMaterial({vertexColors:true});
  for(const ty of['broad','conifer','palm']){const arr=buckets[ty];if(!arr.length)continue;
    const im=new THREE.InstancedMesh(tg(ty),lam,arr.length);
    arr.forEach((t,i)=>{const r=(ty==='broad'?7+rng()*8:ty==='conifer'?5+rng()*6:5+rng()*2)*(t[3]>0?t[3]:1)*(t[4]?1:1);
      if(ty==='broad'){dm.position.set(t[0],t[1]+r*.7,t[2]);dm.scale.set(r,r*.8,r)}
      else if(ty==='conifer'){dm.position.set(t[0],t[1]-1,t[2]);dm.scale.set(r*.55,r,r*.55)}
      else{dm.position.set(t[0],t[1]+14,t[2]);dm.scale.set(r,r,r)}
      dm.rotation.set(0,rng()*6.28,0);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);
      cc.setHex(t[4]?t[4]:(kind==='mixed'&&ty==='broad'&&rng()<.12)?autumn[Math.floor(rng()*3)]:base[Math.floor(rng()*base.length)]);cc.offsetHSL((rng()-.5)*.03,0,(rng()-.5)*.06);im.setColorAt(i,cc)});
    im.frustumCulled=false;sceneryGroup.add(im);
    if(ty==='palm'){const trunks=new THREE.InstancedMesh(new THREE.CylinderGeometry(.5,.8,14,6).translate(0,7,0),new THREE.MeshLambertMaterial({color:0x7a6040}),arr.length);
      arr.forEach((t,i)=>{dm.position.set(t[0],t[1],t[2]);dm.scale.set(1,1,1);dm.rotation.set(0,0,0);dm.updateMatrix();trunks.setMatrixAt(i,dm.matrix)});trunks.frustumCulled=false;sceneryGroup.add(trunks)}}
  // roads
  const nodes=towns.map(t=>({x:t.x,z:t.z}));if(isFreeRoam)AIRPORTS.forEach(a=>nodes.push({x:a.x,z:a.z}));
  const asph={pos:[],col:[],idx:[]},dirtA={pos:[],col:[],idx:[]},tc=new THREE.Color(),tc2=new THREE.Color();
  const addRoad=(acc,pts,w,c0,c1)=>{const n=pts.length;let prev=-1;
    for(let k=0;k<n;k++){const p=pts[k],qq=pts[Math.min(n-1,k+1)],o=pts[Math.max(0,k-1)];let dx=qq.x-o.x,dz=qq.z-o.z;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const nx=-dz*w/2,nz=dx*w/2;
      if(H(p.x,p.z)<=wy+1.5){prev=-1;continue}
      const a=acc.pos.length/3;acc.pos.push(p.x+nx,H(p.x+nx,p.z+nz)+.6,p.z+nz,p.x-nx,H(p.x-nx,p.z-nz)+.6,p.z-nz);
      const cl=tc.setHex(c0).lerp(tc2.setHex(c1),hash2(k,n,7)*.3);acc.col.push(cl.r,cl.g,cl.b,cl.r,cl.g,cl.b);
      if(prev>=0)acc.idx.push(prev,prev+1,a,prev+1,a+1,a);prev=a}};
  const used=new Set();
  nodes.forEach((a,i)=>{const near=nodes.map((b,j)=>[j,Math.hypot(a.x-b.x,a.z-b.z)]).filter(e=>e[0]!==i).sort((u,v)=>u[1]-v[1]).slice(0,2);
    for(const [j,d] of near){const key=Math.min(i,j)+'-'+Math.max(i,j);if(used.has(key)||d>9000)continue;used.add(key);const b=nodes[j];
      const mx=(a.x+b.x)/2,mz=(a.z+b.z)/2,px=-(b.z-a.z)/d,pz=(b.x-a.x)/d,jt=(rng()-.5)*d*.25;
      const cv=new THREE.CatmullRomCurve3([new V(a.x,0,a.z),new V(mx+px*jt,0,mz+pz*jt),new V(b.x,0,b.z)]);
      addRoad(asph,cv.getPoints(Math.max(6,Math.floor(d/40))),9,0x4b4b4a,0x6a6860)}});
  const tracks=isFreeRoam?16:10;
  for(let t=0;t<tracks;t++){const src=t<towns.length?towns[t]:{x:(rng()-.5)*16000,z:(rng()-.5)*16000};let x=src.x,z=src.z,th=rng()*6.28;const pts=[];
    for(let s=0;s<3800;s+=45){pts.push({x,z});th+=(fbmv(x/500,z/500,2)-.5)*.55+(rng()-.5)*.1;x+=Math.cos(th)*45;z+=Math.sin(th)*45;if(H(x,z)<=wy+3)break}
    addRoad(dirtA,pts,5,0xb59a68,0x8f7b50)}
  for(const [acc,off] of[[asph,-2],[dirtA,-3]]){if(!acc.idx.length)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(acc.pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(acc.col,3));g.setIndex(acc.idx);g.computeVertexNormals();
    const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:off,polygonOffsetUnits:off}));m.receiveShadow=true;sceneryGroup.add(m)}
}

// ---- buildHorizon  (original index.html lines 2289-2300; replaced by a later definition)
function buildHorizon(M,A){
  if(horizonMesh){S.remove(horizonMesh);horizonMesh.geometry.dispose();horizonMesh=null}
  if(!['highlands','archipelago','worldtour','canyon'].includes(M.key))return;
  const cv=document.createElement('canvas');cv.width=2048;cv.height=256;const x=cv.getContext('2d');
  for(const [al,base,amp,fr] of[[.5,170,60,1],[.4,200,44,2.3],[.3,225,28,4.1]]){x.fillStyle='rgba(255,255,255,'+al+')';x.beginPath();x.moveTo(0,256);
    for(let i=0;i<=2048;i+=8){const t=i/2048*Math.PI*2*fr;x.lineTo(i,base-(Math.sin(t*3+fr)*.5+Math.sin(t*7.3+fr*2)*.3+Math.sin(t*17)*.15+.6)*amp)}x.lineTo(2048,256);x.fill()}
  const tex=new THREE.CanvasTexture(cv);tex.wrapS=THREE.RepeatWrapping;
  const col=new THREE.Color(A.hor||0xb8c8d8).multiplyScalar(.78).lerp(new THREE.Color(0x6f86a0),.25);
  const R2=(cam.far)*.92;
  horizonMesh=new THREE.Mesh(new THREE.CylinderGeometry(R2,R2,2600,48,1,true),new THREE.MeshBasicMaterial({map:tex,color:col,transparent:true,side:THREE.BackSide,fog:false,depthWrite:false}));
  horizonMesh.renderOrder=-5;horizonMesh.frustumCulled=false;S.add(horizonMesh);
}
