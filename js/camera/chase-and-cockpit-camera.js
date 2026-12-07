/* ==========================================================================
 * camera/chase-and-cockpit-camera.js
 * Zoom toggle and camUpd(): chase / far / cockpit / free-look cameras.
 * Moved as-is from the original index.html (lines 3585-3593, 3594-3594, 4583-4616). No code was changed.
 * ========================================================================== */

function toggleZoom(){
  zoomLevel = (zoomLevel + 1) % 3; // 0 = 1.0x, 1 = 2.0x, 2 = 3.5x
  const labels = ['🔍 ZOOM 1.0x [Z]', '🔍 ZOOM 2.0x [Z]', '🔍 ZOOM 3.5x [Z]'];
  const btn = $('hud-zoom-btn');
  btn.textContent = labels[zoomLevel];
  btn.classList.toggle('active', zoomLevel > 0);
  if(G.tut)G.tut.zoomUsed = true;
  SFX.uiClick();
}
$('hud-zoom-btn').onclick = toggleZoom;
function camUpd(dt){
  const p=G.P;if(!p)return;
  const m=p.mesh,dk=1-Math.exp(-dt*10);
  const lkR=K[KB.lookRight],lkL=K[KB.lookLeft],lkB=K[KB.lookBack],lkU=K[KB.lookUp];
  if(!(camMode===3&&!(lkR||lkL||lkB||lkU))){const taz=lkB?Math.PI:lkR?1.5708:lkL?-1.5708:0,tel=lkU?.9:0;az+=(taz-az)*Math.min(1,dt*9);el+=(tel-el)*Math.min(1,dt*9)}

  const zoomMult = zoomLevel===2 ? 0.30 : zoomLevel===1 ? 0.54 : 1.0;

  // Hide pilot body & outer glass shell in 1st-person Cockpit so the 3D cockpit instruments & nose are crystal clear!
  if(p.pilotObj)p.pilotObj.visible = (camMode !== 2);
  if(p.canopyObj)p.canopyObj.visible = (camMode !== 2);

  if(camMode==2){
    cam.fov = (74+SETTINGS.fovAdd) * zoomMult;
    const cockZ = p.def.style==='twin_prop'||p.def.style==='seaplane' ? -1.85 : p.def.style==='stealth'||p.def.style==='sr71' ? -1.65 : p.def.style==='b2' ? -1.45 : -0.95;
    const cockY = p.def.style==='twin_prop'||p.def.style==='seaplane' ? 0.62 : p.def.style==='stealth'||p.def.style==='b2' ? 0.32 : 0.44;
    // Eye position right above pilot seat looking over the glowing 3D dashboard, HUD combiner, stick & aircraft nose!
    cam.position.copy(new V(0, cockY + 0.46, cockZ + 0.1).multiplyScalar(p.def.sc).applyQuaternion(m.quaternion).add(m.position));
    cam.quaternion.copy(m.quaternion);
    const lq=new Q().setFromEuler(new THREE.Euler(el,-az,0));
    cam.quaternion.multiply(lq);
  } else {
    cam.fov = ((camMode==1?60:64)+SETTINGS.fovAdd) * zoomMult;
    const base=camMode==0?new V(0,4.2,14.5):camMode==1?new V(0,10,36):new V(0,6,22);
    base.multiplyScalar(Math.max(1,p.def.sc*.8));
    base.applyEuler(new THREE.Euler(-el,az,0));
    const des=base.applyQuaternion(m.quaternion).add(m.position);
    cam.position.lerp(des,dk);
    camUp.lerp(new V(0,1,0).applyQuaternion(m.quaternion),1-Math.exp(-dt*3)).normalize();
    cam.up.copy(camUp);
    cam.lookAt(m.position.clone().addScaledVector(new V(0,0,-1).applyQuaternion(m.quaternion),camMode==3?0:32));
  }
  cam.updateProjectionMatrix();
}
