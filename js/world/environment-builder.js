/* ==========================================================================
 * world/environment-builder.js
 * buildEnvironment(): builds terrain, water, sky, scenery and landmarks for the chosen map / mode.
 * Moved as-is from the original index.html (lines 2512-2566). No code was changed.
 * ========================================================================== */

function buildEnvironment(mapKey, activeMode='freeroam'){
  curMap=mapKey;
  const M=MAPS[mapKey];
  if(mapKey==='space'){buildSpaceEnv();return}
  if(spaceGroup)spaceGroup.visible=false;
  const isFreeRoam = (activeMode==='freeroam');
  const rd=activeMode==='freeroam'?Math.max(SETTINGS.renderDist,32000):Math.min(SETTINGS.renderDist,14000);
  const ATM=applyAtmosphere(M,rd);
  cam.far=rd+2500;
  cam.updateProjectionMatrix();

  if(terrainMesh){S.remove(terrainMesh);terrainMesh.geometry.dispose()}
  if(waterMesh){S.remove(waterMesh);waterMesh.geometry.dispose()}

  const segs = SETTINGS.gfx==='low'?170 : SETTINGS.gfx==='medium'?240 : SETTINGS.gfx==='high'?320 : 400;
  const g=new THREE.PlaneGeometry(24000,24000,segs,segs);
  g.rotateX(-Math.PI/2);
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,M.h(p.getX(i),p.getZ(i)));
  g.computeVertexNormals();
  const snowC=new THREE.Color(0xe9eef2);
  planTowns(M,activeMode==='freeroam');
  paintTerrain(M,mapKey,g,snowC);
  const dtex=makeDetailTex2();dtex.repeat.set(520,520);
  terrainMesh=new THREE.Mesh(g,makeTerrainMat());terrainStyle(M);
  terrainMesh.receiveShadow=true;
  S.add(terrainMesh);
  if(farMesh){S.remove(farMesh);farMesh.geometry.dispose();farMesh=null}
  if(farWater){S.remove(farWater);farWater=null}
  if(activeMode==='freeroam'){
    const FS=140000,fs=220,fg=new THREE.PlaneGeometry(FS,FS,fs,fs);fg.rotateX(-Math.PI/2);
    const fp=fg.attributes.position,fcol=new Float32Array(fp.count*3),cc=new THREE.Color();
    for(let i=0;i<fp.count;i++){const x=fp.getX(i),z=fp.getZ(i),y=M.h(x,z);fp.setY(i,Math.max(y,M.waterY-25)-30);
      cc.setHex(M.biome?M.biome(x,z,Math.max(y,M.waterY+10)):M.color(Math.max(y,M.waterY+1)));cc.offsetHSL(0,-.1,-.04);
      if(ENVNOW.wx==='snow')cc.lerp(snowC,.6*(M.snow===undefined?.3:M.snow));
      fcol[i*3]=cc.r;fcol[i*3+1]=cc.g;fcol[i*3+2]=cc.b}
    fg.setAttribute('color',new THREE.BufferAttribute(fcol,3));fg.computeVertexNormals();
    farMesh=new THREE.Mesh(fg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0}));S.add(farMesh);
    const wg2=new THREE.PlaneGeometry(FS,FS,2,2);wg2.rotateX(-Math.PI/2);farWater=new THREE.Mesh(wg2,WATERMAT);farWater.position.y=M.waterY-.6;farWater.frustumCulled=false;S.add(farWater);
  }

  const wg=new THREE.PlaneGeometry(24000,24000,300,300);
  wg.rotateX(-Math.PI/2);
  WATERU.depthTex.value=makeDepthTex(M);
  waterMesh=new THREE.Mesh(wg,WATERMAT);waterMesh.frustumCulled=false;
  waterMesh.position.y=M.waterY;
  S.add(waterMesh);
  buildSeaDecor();

  buildClouds(M,ATM);buildPrecip(ATM.W.pr);buildHorizon(M,ATM);

  buildCitiesAndForests(M, isFreeRoam);
  buildAirports(isFreeRoam);
  buildLandmarks(isFreeRoam ? M.landmarks : []);
}
