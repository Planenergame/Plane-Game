/* ==========================================================================
 * aircraft/model-parts.js
 * Reusable 3D parts: fuselage, wings, canopy, missile, propeller, jet nozzle, landing gear.
 * Moved as-is from the original index.html (lines 2739-2746, 2748-2794, 2796-2809, 2811-2825, 2827-2845, 2847-2868, ...). No code was changed.
 * ========================================================================== */

function makeSmoothFuselage(profilePoints, radialSegs=40){
  const raw = profilePoints.map(([z, r]) => new THREE.Vector2(Math.max(0.001, r), z));
  const pts = raw.length>3 ? new THREE.SplineCurve(raw).getPoints(raw.length*10).map(v=>new THREE.Vector2(Math.max(0.001,v.x),v.y)) : raw;
  const geo = new THREE.LatheGeometry(pts, Math.max(radialSegs,72));
  geo.rotateX(Math.PI/2);
  geo.computeVertexNormals();
  return geo;
}
function makeAirfoilWing(span, rootChord, tipChord, sweepBack, dihedral, thicknessRatio=0.13, rightSide=true){
  const dir = rightSide ? 1 : -1;
  const spanSegs = 24, chordSegs = 40;
  const positions = [], uvs = [], indices = [];

  for(let i=0; i<=spanSegs; i++){
    const t = i / spanSegs;
    const x = dir * t * span;
    const chord = rootChord * (1 - t) + tipChord * t;
    const zOffset = t * sweepBack;
    const yOffset = t * dihedral;
    const thick = chord * thicknessRatio * (1 - t * 0.35);

    for(let j=0; j<=chordSegs; j++){
      const u = j / chordSegs;
      const theta = u * Math.PI * 2;
      const xc = 0.5 * (1 + Math.cos(theta));
      const zLocal = (xc - 0.32) * chord + zOffset;
      const halfThick = 5 * thick * (
        0.2969 * Math.sqrt(Math.max(0, xc)) -
        0.1260 * xc - 0.3516 * xc * xc + 0.2843 * xc * xc * xc - 0.1015 * xc * xc * xc * xc
      );
      const camber = 0.035 * chord * Math.sin(xc * Math.PI);
      const isUpper = Math.sin(theta) >= 0;
      const yLocal = yOffset + camber + (isUpper ? halfThick : -halfThick * 0.72);
      positions.push(x, yLocal, zLocal);
      uvs.push(t * 1.5, xc * 1.5);
    }
  }

  const ringVerts = chordSegs + 1;
  for(let i=0; i<spanSegs; i++){
    for(let j=0; j<chordSegs; j++){
      const a = i * ringVerts + j, b = (i + 1) * ringVerts + j;
      const c = (i + 1) * ringVerts + (j + 1), d = i * ringVerts + (j + 1);
      if(rightSide) indices.push(a, b, d, b, c, d);
      else indices.push(a, d, b, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
function makeBubbleCanopy(length=2.2, width=0.82, height=0.58){
  const geo = new THREE.SphereGeometry(1, 32, 24);
  const pos = geo.attributes.position;
  for(let i=0; i<pos.count; i++){
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    if(y < 0) y *= 0.25;
    const zNorm = (z + 1) * 0.5;
    const taper = 1 - Math.pow(zNorm, 1.8) * 0.42;
    const heightProfile = Math.sin(Math.pow(zNorm, 0.75) * Math.PI);
    pos.setXYZ(i, x*(width*0.5)*taper, y*height*(0.45+0.65*heightProfile), z*(length*0.5));
  }
  geo.computeVertexNormals();
  return geo;
}
function makeMissile(trimMat, darkMat, metalMat){
  const grp = new THREE.Group();
  const body = new THREE.Mesh(makeSmoothFuselage([[-1.45,0.001],[-1.25,0.068],[1.25,0.068],[1.32,0.055]], 16), metalMat);
  const seeker = new THREE.Mesh(makeSmoothFuselage([[-1.48,0.001],[-1.32,0.065]], 16), darkMat);
  grp.add(body, seeker);
  for(let a=0; a<4; a++){
    const ang = a * Math.PI * 0.5 + Math.PI * 0.25;
    const f1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.22), trimMat);
    f1.position.set(Math.cos(ang)*0.11, Math.sin(ang)*0.11, -0.82); f1.rotation.z = ang;
    const f2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.014, 0.30), darkMat);
    f2.position.set(Math.cos(ang)*0.14, Math.sin(ang)*0.14, 1.05); f2.rotation.z = ang;
    grp.add(f1, f2);
  }
  return grp;
}
function makePropAssembly(bladeCount, radius, darkMat, metalMat, trimMat){
  const grp = new THREE.Group();
  const spinner = new THREE.Mesh(makeSmoothFuselage([[-0.58,0.001],[-0.35,0.16],[-0.10,0.25],[0.08,0.27]], 24), trimMat);
  const backplate = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.06, 24), metalMat);
  backplate.rotation.x = Math.PI/2; backplate.position.z = 0.08;
  grp.add(spinner, backplate);

  for(let i=0; i<bladeCount; i++){
    const pivot = new THREE.Group();
    pivot.rotation.z = (i / bladeCount) * Math.PI * 2;
    const blade = new THREE.Mesh(makeAirfoilWing(radius, 0.24, 0.11, 0.03, 0, 0.11, true), darkMat);
    blade.rotation.x = 0.38; blade.position.set(0.18, 0, -0.06);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.12), trimMat);
    tip.rotation.x = 0.38; tip.position.set(0.18 + radius - 0.07, 0.01, -0.04);
    pivot.add(blade, tip);
    grp.add(pivot);
  }
  return grp;
}
function makeJetNozzle(radius, darkMat, metalMat){
  const grp = new THREE.Group();
  const shroud = new THREE.Mesh(makeSmoothFuselage([[-0.45, radius*1.08], [0.0, radius*1.02], [0.42, radius*0.86]], 28), metalMat);
  const inner = new THREE.Mesh(makeSmoothFuselage([[-0.42, radius*0.88], [0.38, radius*0.76]], 24), darkMat);
  const core = new THREE.Mesh(new THREE.CircleGeometry(radius*0.74, 24), new THREE.MeshBasicMaterial({color:0xff7b00}));
  core.position.z = 0.15;

  const flameGrp = new THREE.Group();
  flameGrp.name = 'jet';
  flameGrp.position.z = 0.38;
  const outerFlame = new THREE.Mesh(
    makeSmoothFuselage([[0, radius*0.72], [0.4, radius*0.64], [1.45, radius*0.25], [2.1, 0.001]], 20),
    new THREE.MeshBasicMaterial({color:0x00e5ff, transparent:true, opacity:0.65})
  );
  const innerFlame = new THREE.Mesh(
    makeSmoothFuselage([[0, radius*0.44], [0.35, radius*0.38], [1.25, 0.001]], 16),
    new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:0.9})
  );
  flameGrp.add(outerFlame, innerFlame);
  grp.add(shroud, inner, core, flameGrp);
  return grp;
}
function makeLandingGear(metalMat, darkMat){
  const grp = new THREE.Group();
  grp.name = 'gear';
  const tireMat = new THREE.MeshStandardMaterial({color:0x111827, roughness:0.85});
  const makeLeg = (x, y, z, wheelR=0.28) => {
    const leg = new THREE.Group();
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.95, 10), metalMat);
    strut.position.y = -0.45;
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(wheelR, wheelR, 0.16, 18), tireMat);
    tire.rotation.z = Math.PI/2;
    tire.position.y = -0.92;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(wheelR*0.52, wheelR*0.52, 0.17, 14), metalMat);
    hub.rotation.z = Math.PI/2;
    hub.position.y = -0.92;
    leg.add(strut, tire, hub);
    leg.position.set(x, y, z);
    grp.add(leg);
  };
  makeLeg(0, -0.35, -2.55, 0.22);
  makeLeg(-1.35, -0.25, 0.45, 0.30);
  makeLeg(1.35, -0.25, 0.45, 0.30);
  return grp;
}
