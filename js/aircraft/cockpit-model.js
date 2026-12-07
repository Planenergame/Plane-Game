/* ==========================================================================
 * aircraft/cockpit-model.js
 * buildRealisticCockpit(): the 3D first-person cockpit (dash, stick, throttle).
 * Moved as-is from the original index.html (lines 2897-2982). No code was changed.
 * ========================================================================== */

// ============================================================================
// REALISTIC 3D INTERACTIVE COCKPIT (DASHBOARD, MFD SCREENS, STICK, HUD & CANOPY FRAME)
// ============================================================================
function buildRealisticCockpit(cockY, cockZ, darkMat, metalMat, trimMat){
  const cp = new THREE.Group();
  cp.name = 'cockpit_interior';
  cp.position.set(0, cockY-0.12, cockZ);

  const dashMat = new THREE.MeshStandardMaterial({color:0x111827, roughness:0.75, metalness:0.35});
  const bezelMat = new THREE.MeshStandardMaterial({color:0x334155, roughness:0.4, metalness:0.7});

  // Curved Glare Shield & Instrument Panel
  const glare = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.22), dashMat);
  glare.position.set(0, 0.12, -0.62);
  glare.rotation.x = 0.1;
  cp.add(glare);

  // Side Consoles (Left Throttle Quadrant & Right Avionics Switchboard)
  for(const sx of [-0.34, 0.34]){
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.1, 1.0), dashMat);
    side.position.set(sx*1.05, -0.04, -0.05);
    cp.add(side);
  }

  // Animated Throttle Lever on Left Console
  const throttleLever = new THREE.Group();
  throttleLever.name = 'cp_throttle';
  throttleLever.position.set(-0.33, 0.04, -0.22);
  const tArm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.16, 8), metalMat);
  tArm.position.y = 0.07;
  const tGrip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.035, 0.045), trimMat);
  tGrip.position.y = 0.15;
  throttleLever.add(tArm, tGrip);
  cp.add(throttleLever);

  // Animated Flight Control Stick in Center
  const stickPivot = new THREE.Group();
  stickPivot.name = 'cp_stick';
  stickPivot.position.set(0, -0.04, -0.28);
  const sShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.26, 10), darkMat);
  sShaft.position.y = 0.12;
  const sGrip = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.085, 0.052), trimMat);
  sGrip.position.y = 0.25;
  stickPivot.add(sShaft, sGrip);
  cp.add(stickPivot);

  // Glowing Digital MFD Screens + Artificial Horizon + Analog Dials
  const mfdLeft = new THREE.Mesh(
    new THREE.PlaneGeometry(0.13, 0.1),
    new THREE.MeshBasicMaterial({color:0x064e3b})
  );
  mfdLeft.position.set(-0.17, -0.02, -0.36);
  mfdLeft.rotation.x = -0.18;

  const mfdRight = new THREE.Mesh(
    new THREE.PlaneGeometry(0.13, 0.1),
    new THREE.MeshBasicMaterial({color:0x0c4a6e})
  );
  mfdRight.position.set(0.17, -0.02, -0.36);
  mfdRight.rotation.x = -0.18;

  // Center Attitude Indicator (Artificial Horizon)
  const adiRing = new THREE.Mesh(new THREE.RingGeometry(0.055, 0.068, 24), bezelMat);
  adiRing.position.set(0, 0.0, -0.358);
  adiRing.rotation.x = -0.18;
  const adiBall = new THREE.Mesh(new THREE.CircleGeometry(0.055, 24), new THREE.MeshBasicMaterial({color:0x0284c7}));
  adiBall.name = 'cp_adi';
  adiBall.position.set(0, 0.0, -0.359);
  adiBall.rotation.x = -0.18;

  cp.add(mfdLeft, mfdRight, adiRing, adiBall);

  // Canopy Bow Arch Frame (realistic structural metal arch framing first-person view)
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.012, 8, 28, Math.PI), bezelMat);
  bow.position.set(0, 0.2, -0.45);
  bow.rotation.x = -0.22;
  cp.add(bow);

  // Holographic Combiner HUD Glass with Green Frame
  const hudFrame = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.068, 4), new THREE.MeshBasicMaterial({color:0x10b981, side:THREE.DoubleSide}));
  hudFrame.rotation.z = Math.PI/4;
  hudFrame.rotation.x = -0.32;
  hudFrame.position.set(0, 0.3, -0.6);
  cp.add(hudFrame);

  glare.visible=false; bow.visible=false; hudFrame.visible=false;
  cp.traverse(o=>{if(o.isMesh&&o.position.y>0.1&&o.geometry.type==='BoxGeometry')o.visible=false});
  return cp;
}
