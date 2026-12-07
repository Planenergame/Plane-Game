/* ==========================================================================
 * game/main-loop.js
 * loop(): the per-frame loop (update, camera, render, HUD).
 * Moved as-is from the original index.html (lines 4929-4929, 4930-4972). No code was changed.
 * ========================================================================== */

let last=performance.now();
function loop(t){
  requestAnimationFrame(loop);
  const dt=Math.min(.05,(t-last)/1000);
  last=t;
  if(G.run && !exitPaused){
    update(dt);
    toastT-=dt;
  }
  updFx(dt);
  if(G.run && G.P){
    camUpd(dt);
  } else {
    if(!isDraggingHangar)hangarYaw += dt*0.42;
    if(previewMesh){
      previewMesh.rotation.y=hangarYaw;
      previewMesh.rotation.x=hangarPitch*0.35;
      previewMesh.position.y=480 + Math.sin(t*0.002)*0.22;
      previewMesh.traverse(o=>{
        if(o.name.startsWith('prop'))o.rotation.z+=dt*14;
      });
    }
    padRing.rotation.z=t*0.0005;
    cam.fov=45;
    cam.up.set(0,1,0);
    cam.position.set(0, 483.4 + hangarPitch*3.0, hangarZoom);
    cam.lookAt(0, 479.8, 0);
    cam.updateProjectionMatrix();
  }
  const hv=!(G.run&&G.P);
  skyDome.visible=!hv;[terrainMesh,waterMesh,farMesh,farWater,sceneryGroup,airportGroup,landmarkGroup,cloudGroup,seaGroup].forEach(o=>{if(o)o.visible=!hv});
  if(hv){S.background=HANGAR_BG;S.fog=null;if(previewMesh)previewMesh.visible=(uiScreen==='hangar');hemi.intensity=1.15;sun.intensity=2.6;sun.color.setHex(0xfff2e0);sun.position.set(28,505,44);sun.target.position.set(0,480,0);sun.target.updateMatrixWorld();rimLight.intensity=1.4}
  WATERU.time.value+=dt;WATERU.camPos.value.copy(cam.position);WATERU.flash.value=skyMat.uniforms.flash.value;
  if(waterMesh&&!hv){waterMesh.position.x=Math.round(cam.position.x/80)*80;waterMesh.position.z=Math.round(cam.position.z/80)*80}
  fpsN++;fpsT+=dt;if(fpsT>.5){if(SETTINGS.showFps){$('fps').style.display='block';$('fps').textContent=Math.round(fpsN/fpsT)+' FPS'}else $('fps').style.display='none';fpsN=0;fpsT=0}
  if(spaceGroup)spaceGroup.visible=(!hv&&curMap==='space');
  skyDome.position.copy(cam.position);TERRAIN_U.uCamPos.value.copy(cam.position);
  if(horizonMesh){horizonMesh.visible=!hv&&curMap!=='space';horizonMesh.position.set(cam.position.x,MAPS[curMap].waterY-150,cam.position.z)}
  if(G.run&&G.P&&G.P.alive){const sdv=G.space?new V(3000,1400,-2200).normalize():skyMat.uniforms.sun.value;sun.target.position.copy(G.P.mesh.position);sun.position.copy(G.P.mesh.position).addScaledVector(sdv,2600);sun.target.updateMatrixWorld();
    if(!sun.userData.sh){sun.userData.sh=1;const sc=sun.shadow.camera;sc.left=-900;sc.right=900;sc.top=900;sc.bottom=-900;sc.far=6000;sc.updateProjectionMatrix()}}
  updateWeather(dt);
  R.render(S,cam);
  hud();
}
