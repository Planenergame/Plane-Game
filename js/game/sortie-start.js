/* ==========================================================================
 * game/sortie-start.js
 * start(): creates the match - planes, mode objects, zone, targets, messages.
 * Moved as-is from the original index.html (lines 3734-3811). No code was changed.
 * ========================================================================== */

function start(){
  if(previewMesh){S.remove(previewMesh);previewMesh=null}
  hangarPad.visible=false;
  cleanup();
  exitPaused=false;
  zoomLevel=0;
  $('hud-zoom-btn').textContent='🔍 ZOOM 1.0x [Z]';
  $('hud-zoom-btn').classList.remove('active');

  const mode=$('mode').value, pt=selectedPlane;
  // Every map is now available for EVERY gamemode!
  buildEnvironment($('map').value, mode);

  G={run:true,over:false,mode,diff:DIFFS[$('diff').value],pl:[],sc:{},tg:[],bombs:[],missiles:[],feed:[],lives:3,zt:-1,time:0,lockedTgt:null,lockQuality:0,ccip:null};
  G.dname=$('diff').value;G.space=($('map').value==='space');if(G.space)G.fac=Math.random()<.5?['rebel','empire']:['empire','rebel'];
  const list=[];
  if(mode=='ffa')for(let i=0;i<8;i++)list.push(i);
  else if(mode=='mission')list.push(0,0,0,1,1,1,1);
  else if(mode=='basewar')for(let i=0;i<14;i++)list.push(i<7?0:1);
  else if(mode=='tutorial')list.push(0,1);
  else if(mode=='race')for(let i=0;i<8;i++)list.push(i);
  else if(mode=='freeroam')list.push(0,1,1);
  else for(let i=0;i<8;i++)list.push(i%2);

  const keys=Object.keys(DEF).filter(k=>!DEF[k].space);
  const sl={};
  list.forEach((t,i)=>{
    sl[t]=(sl[t]??-1)+1;
    G.sc[t]=0;
    let planeKey = i===0 ? pt : keys[Math.floor(Math.random()*keys.length)];
    if(G.space)planeKey=shipFor(t,mode);
    mk(planeKey,t,i,sl[t],!i);
  });
  G.P=G.pl[0];
  if(mode==='race'){G.race=buildRaceCourse();G.pl.forEach(p=>{p.rings=0;p.nextRing=0;raceSpawn(p)});if(G.space)SPACE_AST.forEach(a=>{for(let t=0;t<12;t++){if(!G.race.rings.some(rg=>rg.pos.distanceTo(a.m.position)<a.r+420))break;a.m.position.set(rnd(-8500,8500),rnd(-2200,3600),rnd(-8500,8500))}})}

  G.tut={i:0,h:0,gearUsed:false,mslUsed:false,zoomUsed:false,slowedDown:false};
  G.camN=0;

  if(mode=='tutorial'){
    const dr=G.pl[1];
    dr.mesh.position.set(-900,600,-420);
    dr.mesh.lookAt(-5000,600,-420);
  }
  if(mode=='freeroam'&&!G.space){
    G.P.mesh.position.set(0, 180, -650);
    G.P.mesh.lookAt(0, 334, -2050);
    G.P.gearDown=true;
    G.P.gearAnim=1;
    for(let i=0;i<8;i++){
      let x,zz;
      do{x=rnd(-5500,5500);zz=rnd(-5500,5500)}while(H(x,zz)<=MAPS[curMap].waterY+4 || airportHeight(x,zz)!==null);
      spawnGroundBase(x,zz,true);
    }
  }
  if(mode=='zone'){
    const z=new THREE.Mesh(new THREE.SphereGeometry(520,28,20),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.20}));
    z.position.set(0,560,0);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(520,8,12,64),new THREE.MeshBasicMaterial({color:0x00f0ff}));
    ring.rotation.x=Math.PI/2;
    z.add(ring);
    S.add(z);objs.push(z);G.zm=z;
  }
  if(mode=='mission'){
    for(let i=0;i<6;i++){
      let x,zz;
      if(G.space){spawnStation(rnd(-2800,2800),rnd(300,1100),rnd(-2800,2800))}
      else if(curMap==='sea'){x=rnd(-2800,2800);zz=rnd(-2800,2800);spawnShip(x,zz)}
      else{do{x=rnd(-2400,2400);zz=rnd(-2400,2400)}while(H(x,zz)<=MAPS[curMap].waterY+4);
      spawnGroundBase(x,zz,false)}
    }
  }
  if(mode==='basewar')spawnTeamBases();
  if(mode==='tutorial'&&!G.space){const L=findLand(1500,2600);spawnGroundBase(L.x,L.z,true)}
  $('menu').style.display='none';
  $('hud-zoom-btn').style.display='block';
  msg(mode=='freeroam'?'FREE WORLD ROAM · PRESS [G] FOR GEAR · [Z] TO ZOOM':(mode=='basewar'?'DESTROY THE ENEMY BASE · PROTECT YOURS!':'MISSION START'),2.5);
}
