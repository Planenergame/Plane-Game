/* ==========================================================================
 * aircraft/aircraft-model-builder.js
 * model(): assembles every aircraft type from the parts.
 * Moved as-is from the original index.html (lines 2984-3417). No code was changed.
 * ========================================================================== */

function model(d, mainCol, trimCol, patternCol='#38bdf8', designType='stripes', insignia=null){
  if(d.space)return buildShipModel(d);
  const g = new THREE.Group();
  const hexStr = typeof mainCol==='number' ? '#'+mainCol.toString(16).padStart(6,'0') : mainCol;
  const trimStr = typeof trimCol==='number' ? '#'+trimCol.toString(16).padStart(6,'0') : trimCol;
  const patStr = typeof patternCol==='number' ? '#'+patternCol.toString(16).padStart(6,'0') : patternCol;
  const {map: skinTex, bumpMap} = makeAircraftMaps(hexStr, trimStr, patStr, designType);

  const hullMat = new THREE.MeshPhysicalMaterial({map: skinTex, bumpMap, bumpScale: 0.025, roughness: 0.5, metalness: 0.3, clearcoat: 0.45, clearcoatRoughness: 0.32});
  const trimMat = new THREE.MeshStandardMaterial({color: trimCol, bumpMap, bumpScale: 0.015, roughness: 0.28, metalness: 0.50});
  const darkMat = new THREE.MeshStandardMaterial({color:0x181e26, roughness:0.45, metalness:0.62});
  const metalMat = new THREE.MeshStandardMaterial({color:0xcad6e2, roughness:0.20, metalness:0.88});
  const canopyMat = new THREE.MeshPhysicalMaterial({
    color: 0x72d6ff, roughness: 0.06, metalness: 0.15, transmission: 0.45,
    transparent: true, opacity: 0.82, reflectivity: 0.95, clearcoat: 1.0, clearcoatRoughness: 0.05
  });

  for(const mm of[hullMat,trimMat,darkMat,metalMat,canopyMat]){mm.envMap=ENVMAP;mm.envMapIntensity=ENVINT}
  for(const mm of[hullMat,trimMat]){mm.normalMap=PANEL_N;mm.normalScale.set(.75,.75)}
  const add = (mesh, x=0, y=0, z=0, name=null) => {
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if(name) mesh.name = name;
    g.add(mesh);
    return mesh;
  };

  if(d.style === 'seaplane'){
    // Boat-shaped V-hull fuselage + wingtip stabilizing pontoons + twin overhead engines!
    const boatHull = new THREE.Mesh(makeSmoothFuselage([
      [-4.40, 0.001], [-3.85, 0.45], [-2.50, 0.72], [-0.40, 0.78],
      [1.80, 0.62], [3.60, 0.36], [4.30, 0.14]
    ], 36), hullMat);
    boatHull.scale.set(0.95, 1.18, 1.0);
    add(boatHull);

    // Hydrodynamic keel chine under the belly
    const keel = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.35, 5.8), trimMat);
    add(keel, 0, -0.74, -0.5);

    // High parasol-mounted flying-boat wing
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.68, 1.8), darkMat);
    add(pylon, 0, 0.85, -0.45);

    const wl = new THREE.Mesh(makeAirfoilWing(d.span, 2.35, 1.35, 0.18, 0.08, 0.15, false), hullMat);
    const wr = new THREE.Mesh(makeAirfoilWing(d.span, 2.35, 1.35, 0.18, 0.08, 0.15, true), hullMat);
    add(wl, -0.45, 1.15, -0.65, 'wl');
    add(wr, 0.45, 1.15, -0.65, 'wr');

    // Wingtip stabilizing floats (Pontoons!) + Twin Radial Propellers
    for(const [wSide, s, idx] of [[wl,-1,2],[wr,1,3]]){
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.25, 8), metalMat);
      strut.position.set(s*(d.span*0.85), -0.62, 0.25);
      const floatHull = new THREE.Mesh(makeSmoothFuselage([[-1.35,0.001],[-0.95,0.24],[0.95,0.24],[1.45,0.001]], 20), trimMat);
      floatHull.position.set(s*(d.span*0.85), -1.25, 0.25);
      wSide.add(strut, floatHull);

      const nac = new THREE.Mesh(makeSmoothFuselage([[-1.45, 0.34], [-1.25, 0.44], [0.65, 0.40], [1.45, 0.06]], 24), hullMat);
      nac.position.set(s*1.85, 0.05, -0.15);
      const prop = makePropAssembly(3, 1.35, darkMat, metalMat, trimMat);
      prop.position.set(s*1.85, 0.05, -1.65); prop.name = 'prop' + idx;
      wSide.add(nac, prop);
    }

    const vTail = new THREE.Mesh(makeAirfoilWing(1.85, 1.65, 0.78, 0.32, 0, 0.11, true), trimMat);
    vTail.rotation.z = Math.PI/2;
    add(vTail, 0, 0.35, 3.25, 't');

    const hStab = new THREE.Group(); hStab.name = 't2';
    hStab.add(
      new THREE.Mesh(makeAirfoilWing(2.45, 1.12, 0.62, 0.14, 0, 0.10, false), hullMat),
      new THREE.Mesh(makeAirfoilWing(2.45, 1.12, 0.62, 0.14, 0, 0.10, true), hullMat)
    );
    add(hStab, 0, 0.85, 3.35);
  }
  else if(d.style === 'prop'){
    const fuse = new THREE.Mesh(makeSmoothFuselage([
      [-3.85, 0.46], [-3.75, 0.64], [-2.70, 0.68], [-1.60, 0.65],
      [0.20, 0.58], [1.80, 0.42], [3.40, 0.22], [3.95, 0.04]
    ], 36), hullMat);
    add(fuse);
    add(new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.10, 16, 36), trimMat), 0, 0, -3.80);
    const engineBlock = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.4, 24), darkMat);
    engineBlock.rotation.x = Math.PI/2;
    add(engineBlock, 0, 0, -3.65);

    const wl = new THREE.Mesh(makeAirfoilWing(d.span, 2.25, 1.15, 0.38, 0.24, 0.14, false), hullMat);
    const wr = new THREE.Mesh(makeAirfoilWing(d.span, 2.25, 1.15, 0.38, 0.24, 0.14, true), hullMat);
    add(wl, -0.45, -0.08, -0.85, 'wl');
    add(wr, 0.45, -0.08, -0.85, 'wr');

    for(const [wSide, s] of [[wl,-1],[wr,1]]){
      const stripe = new THREE.Mesh(makeAirfoilWing(0.65, 1.85, 1.72, 0.06, 0.03, 0.146, s>0), trimMat);
      stripe.position.set(s*2.4, 0.12, 0.18); wSide.add(stripe);
    }

    const vTail = new THREE.Mesh(makeAirfoilWing(1.55, 1.45, 0.72, 0.45, 0, 0.11, true), trimMat);
    vTail.rotation.z = Math.PI/2;
    add(vTail, 0, 0.28, 2.55, 't');

    const hStab = new THREE.Group(); hStab.name = 't2';
    hStab.add(
      new THREE.Mesh(makeAirfoilWing(1.85, 1.05, 0.55, 0.22, 0, 0.10, false), hullMat),
      new THREE.Mesh(makeAirfoilWing(1.85, 1.05, 0.55, 0.22, 0, 0.10, true), hullMat)
    );
    add(hStab, 0, 0.12, 2.85);
    add(makePropAssembly(3, 1.55, darkMat, metalMat, trimMat), 0, 0, -4.02, 'prop');
  }
  else if(d.style === 'jet_delta'){
    const fuse = new THREE.Mesh(makeSmoothFuselage([
      [-4.65, 0.34], [-4.55, 0.46], [-3.20, 0.56], [-1.10, 0.62],
      [0.40, 0.58], [1.90, 0.64], [3.50, 0.52], [4.10, 0.42]
    ], 36), hullMat);
    add(fuse);
    add(new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.065, 16, 36), metalMat), 0, 0, -4.62);
    const shockCone = new THREE.Mesh(makeSmoothFuselage([[-5.15, 0.001], [-4.50, 0.24], [-4.15, 0.22]], 28), trimMat);
    add(shockCone);

    const wl = new THREE.Mesh(makeAirfoilWing(d.span, 3.45, 0.72, 2.35, -0.08, 0.08, false), hullMat);
    const wr = new THREE.Mesh(makeAirfoilWing(d.span, 3.45, 0.72, 2.35, -0.08, 0.08, true), hullMat);
    add(wl, -0.45, -0.04, -1.25, 'wl');
    add(wr, 0.45, -0.04, -1.25, 'wr');

    for(const [wSide, s] of [[wl,-1],[wr,1]]){
      const msl = makeMissile(trimMat, darkMat, metalMat);
      msl.scale.setScalar(0.82); msl.position.set(s*2.15, -0.24, 1.25);
      wSide.add(msl);
    }

    const vTail = new THREE.Mesh(makeAirfoilWing(1.85, 1.95, 0.68, 1.25, 0, 0.08, true), trimMat);
    vTail.rotation.z = Math.PI/2;
    add(vTail, 0, 0.42, 2.15, 't');

    const hStab = new THREE.Group(); hStab.name = 't2';
    hStab.add(
      new THREE.Mesh(makeAirfoilWing(1.65, 1.25, 0.38, 0.78, -0.05, 0.07, false), hullMat),
      new THREE.Mesh(makeAirfoilWing(1.65, 1.25, 0.38, 0.78, -0.05, 0.07, true), hullMat)
    );
    add(hStab, 0, -0.05, 2.85);
    add(makeJetNozzle(0.44, darkMat, metalMat), 0, 0, 4.12);
  }
  else if(d.style === 'tomcat'){
    const fuse = new THREE.Mesh(makeSmoothFuselage([
      [-4.85, 0.001], [-4.15, 0.32], [-2.50, 0.58], [-0.40, 0.68],
      [1.80, 0.64], [3.55, 0.48], [4.10, 0.32]
    ], 36), hullMat);
    fuse.scale.set(1.65, 0.65, 1.0);
    add(fuse);

    const wl = new THREE.Mesh(makeAirfoilWing(d.span, 2.65, 0.85, 1.65, -0.06, 0.08, false), hullMat);
    const wr = new THREE.Mesh(makeAirfoilWing(d.span, 2.65, 0.85, 1.65, -0.06, 0.08, true), hullMat);
    add(wl, -0.95, 0.06, -0.85, 'wl');
    add(wr, 0.95, 0.06, -0.85, 'wr');

    for(const sx of [-0.88, 0.88]){
      const intake = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 3.6), hullMat);
      add(intake, sx, -0.14, 0.25);
      const lip = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.60, 0.14), darkMat);
      add(lip, sx, -0.14, -1.55);
      const msl = makeMissile(trimMat, darkMat, metalMat);
      msl.position.set(sx*1.35, -0.32, 0.1);
      g.add(msl);
      const fin = new THREE.Mesh(makeAirfoilWing(1.75, 1.65, 0.62, 0.88, 0, 0.07, true), trimMat);
      fin.rotation.set(0, 0, Math.PI/2 + (sx>0?-0.08:0.08));
      add(fin, sx*1.12, 0.28, 2.35, sx<0?'t':'t2');
      add(makeJetNozzle(0.40, darkMat, metalMat), sx*0.85, -0.08, 3.95);
    }
    const hStab = new THREE.Group();
    hStab.add(
      new THREE.Mesh(makeAirfoilWing(1.85, 1.35, 0.42, 0.85, -0.05, 0.07, false), hullMat),
      new THREE.Mesh(makeAirfoilWing(1.85, 1.35, 0.42, 0.85, -0.05, 0.07, true), hullMat)
    );
    add(hStab, 0, -0.08, 2.95);
  }
  else if(d.style === 'hornet'){
    const fuse = new THREE.Mesh(makeSmoothFuselage([
      [-4.75, 0.001], [-3.95, 0.34], [-2.20, 0.58], [0.20, 0.64],
      [2.20, 0.56], [3.85, 0.42]
    ], 36), hullMat);
    fuse.scale.set(1.22, 0.82, 1.0);
    add(fuse);

    for(const s of [-1,1]){
      const lerx = new THREE.Mesh(makeAirfoilWing(0.75, 2.8, 0.2, 1.8, 0, 0.05, s>0), trimMat);
      add(lerx, s*0.48, 0.08, -2.15);
    }

    const wl = new THREE.Mesh(makeAirfoilWing(d.span, 2.35, 0.82, 0.95, -0.05, 0.08, false), hullMat);
    const wr = new THREE.Mesh(makeAirfoilWing(d.span, 2.35, 0.82, 0.95, -0.05, 0.08, true), hullMat);
    add(wl, -0.65, 0.04, -0.55, 'wl');
    add(wr, 0.65, 0.04, -0.55, 'wr');

    for(const [wSide, s] of [[wl,-1],[wr,1]]){
      const tipMsl = makeMissile(trimMat, darkMat, metalMat);
      tipMsl.scale.setScalar(0.85);
      tipMsl.position.set(s*d.span, 0, 0.95);
      wSide.add(tipMsl);
    }

    for(const sx of [-0.55, 0.55]){
      const fin = new THREE.Mesh(makeAirfoilWing(1.65, 1.55, 0.58, 0.82, 0, 0.07, true), trimMat);
      fin.rotation.set(0, 0, Math.PI/2 + (sx>0?-0.34:0.34));
      add(fin, sx, 0.28, 2.25, sx<0?'t':'t2');
      add(makeJetNozzle(0.34, darkMat, metalMat), sx*0.65, -0.04, 3.85);
    }
    const hStab = new THREE.Group();
    hStab.add(
      new THREE.Mesh(makeAirfoilWing(1.75, 1.25, 0.42, 0.72, -0.06, 0.07, false), hullMat),
      new THREE.Mesh(makeAirfoilWing(1.75, 1.25, 0.42, 0.72, -0.06, 0.07, true), hullMat)
    );
    add(hStab, 0, -0.06, 2.95);
  }
  else if(d.style === 'b2'){
    const centerBody = new THREE.Mesh(makeSmoothFuselage([
      [-3.45, 0.001], [-2.40, 0.42], [-0.40, 0.68], [1.80, 0.52], [3.10, 0.04]
    ], 36), hullMat);
    centerBody.scale.set(2.4, 0.58, 1.0);
    add(centerBody);

    const wl = new THREE.Mesh(makeAirfoilWing(d.span, 4.2, 1.35, 3.25, 0, 0.08, false), hullMat);
    const wr = new THREE.Mesh(makeAirfoilWing(d.span, 4.2, 1.35, 3.25, 0, 0.08, true), hullMat);
    add(wl, -0.8, 0.0, -1.65, 'wl');
    add(wr, 0.8, 0.0, -1.65, 'wr');

    for(const [wSide, s] of [[wl,-1],[wr,1]]){
      const trimEdge = new THREE.Mesh(makeAirfoilWing(d.span*0.95, 0.42, 0.24, 3.15, 0, 0.085, s>0), trimMat);
      wSide.add(trimEdge);
      const nacelle = new THREE.Mesh(makeSmoothFuselage([[-1.2,0.02],[-0.4,0.28],[1.4,0.26],[2.2,0.02]], 20), darkMat);
      nacelle.scale.set(1.8, 0.65, 1.0);
      nacelle.position.set(s*2.2, 0.24, 1.15);
      wSide.add(nacelle);
    }
    add(new THREE.Object3D(), 0, 0, 2.5, 't');
    add(new THREE.Object3D(), 0, 0, 2.5, 't2');
  }
  else if(d.style === 'sr71'){
    const fuse = new THREE.Mesh(makeSmoothFuselage([
      [-5.65, 0.001], [-4.50, 0.26], [-2.20, 0.48], [0.80, 0.54],
      [3.40, 0.44], [4.45, 0.24]
    ], 36), hullMat);
    fuse.scale.set(1.45, 0.72, 1.0);
    add(fuse);

    for(const s of [-1,1]){
      const chine = new THREE.Mesh(makeAirfoilWing(0.72, 6.8, 0.15, 3.4, 0, 0.04, s>0), trimMat);
      add(chine, s*0.52, -0.02, -3.45);
    }

    const wl = new THREE.Mesh(makeAirfoilWing(d.span, 3.85, 0.45, 2.85, -0.04, 0.06, false), hullMat);
    const wr = new THREE.Mesh(makeAirfoilWing(d.span, 3.85, 0.45, 2.85, -0.04, 0.06, true), hullMat);
    add(wl, -0.65, -0.02, -0.35, 'wl');
    add(wr, 0.65, -0.02, -0.35, 'wr');

    for(const sx of [-2.15, 2.15]){
      const nac = new THREE.Mesh(makeSmoothFuselage([
        [-1.85, 0.38], [-1.65, 0.48], [1.45, 0.48], [2.85, 0.38]
      ], 32), hullMat);
      add(nac, sx, 0.02, 0.85);
      const spike = new THREE.Mesh(makeSmoothFuselage([[-2.55, 0.001], [-1.75, 0.26]], 24), metalMat);
      add(spike, sx, 0.02, 0.85);
      const fin = new THREE.Mesh(makeAirfoilWing(1.55, 1.65, 0.52, 0.85, 0, 0.06, true), trimMat);
      fin.rotation.set(0, 0, Math.PI/2 + (sx>0?0.26:-0.26));
      add(fin, sx, 0.38, 2.15, sx<0?'t':'t2');
      add(makeJetNozzle(0.38, darkMat, metalMat), sx, 0.02, 3.72);
    }
  }
  else if(d.style === 'twin_prop'){
    const fuse = new THREE.Mesh(makeSmoothFuselage([
      [-4.10, 0.42], [-3.30, 0.68], [-1.80, 0.76], [0.50, 0.72],
      [2.20, 0.54], [3.65, 0.32], [4.15, 0.14]
    ], 36), hullMat);
    fuse.scale.set(0.88, 1.15, 1.0);
    add(fuse);

    const glassNose = new THREE.Mesh(makeSmoothFuselage([[-4.65, 0.001], [-4.35, 0.28], [-4.05, 0.42]], 28), canopyMat);
    glassNose.scale.set(0.88, 1.12, 1.0);
    add(glassNose);

    const turret = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 14), canopyMat);
    add(turret, 0, 0.84, 0.45);

    const wl = new THREE.Mesh(makeAirfoilWing(d.span, 2.55, 1.15, 0.35, 0.18, 0.15, false), hullMat);
    const wr = new THREE.Mesh(makeAirfoilWing(d.span, 2.55, 1.15, 0.35, 0.18, 0.15, true), hullMat);
    add(wl, -0.52, 0.14, -1.15, 'wl');
    add(wr, 0.52, 0.14, -1.15, 'wr');

    for(const [wSide, s, idx] of [[wl,-1,2],[wr,1,3]]){
      const nac = new THREE.Mesh(makeSmoothFuselage([[-1.85, 0.36], [-1.72, 0.48], [-0.40, 0.50], [0.85, 0.38], [1.65, 0.08]], 28), hullMat);
      nac.position.set(s*2.35, -0.08, 0.65); wSide.add(nac);
      const prop = makePropAssembly(3, 1.42, darkMat, metalMat, trimMat);
      prop.position.set(s*2.35, -0.08, -1.35); prop.name = 'prop' + idx; wSide.add(prop);
    }

    const hStab = new THREE.Group(); hStab.name = 't2';
    hStab.add(
      new THREE.Mesh(makeAirfoilWing(2.35, 1.15, 0.72, 0.15, 0.06, 0.10, false), hullMat),
      new THREE.Mesh(makeAirfoilWing(2.35, 1.15, 0.72, 0.15, 0.06, 0.10, true), hullMat)
    );
    for(const sx of [-2.28, 2.28]){
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.55, 1.12), trimMat);
      fin.position.set(sx, 0.22, 0.32); hStab.add(fin);
    }
    add(hStab, 0, 0.28, 3.35);
    add(new THREE.Object3D(), 0, 0.28, 3.35, 't');
  }
  else if(d.style === 'zero'){
    const fuse = new THREE.Mesh(makeSmoothFuselage([
      [-3.95, 0.38], [-3.80, 0.56], [-2.50, 0.60], [-1.10, 0.58],
      [0.40, 0.50], [2.10, 0.34], [3.65, 0.16], [4.05, 0.03]
    ], 36), hullMat);
    add(fuse);
    add(new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.09, 16, 36), darkMat), 0, 0, -3.90);

    const wl = new THREE.Mesh(makeAirfoilWing(d.span, 2.15, 0.85, 0.28, 0.34, 0.12, false), hullMat);
    const wr = new THREE.Mesh(makeAirfoilWing(d.span, 2.15, 0.85, 0.28, 0.34, 0.12, true), hullMat);
    add(wl, -0.42, -0.14, -0.95, 'wl');
    add(wr, 0.42, -0.14, -0.95, 'wr');

    const vTail = new THREE.Mesh(makeAirfoilWing(1.52, 1.38, 0.62, 0.38, 0, 0.10, true), trimMat);
    vTail.rotation.z = Math.PI/2;
    add(vTail, 0, 0.22, 2.65, 't');

    const hStab = new THREE.Group(); hStab.name = 't2';
    hStab.add(
      new THREE.Mesh(makeAirfoilWing(1.75, 0.95, 0.46, 0.18, 0, 0.09, false), hullMat),
      new THREE.Mesh(makeAirfoilWing(1.75, 0.95, 0.46, 0.18, 0, 0.09, true), hullMat)
    );
    add(hStab, 0, 0.08, 2.95);
    add(makePropAssembly(3, 1.50, darkMat, metalMat, trimMat), 0, 0, -4.08, 'prop');
  }
  else if(d.style === 'twin_jet'){
    const fuse = new THREE.Mesh(makeSmoothFuselage([
      [-4.25, 0.001], [-3.95, 0.38], [-2.80, 0.56], [-0.50, 0.62],
      [1.80, 0.52], [3.50, 0.34], [4.15, 0.14]
    ], 36), hullMat);
    fuse.scale.set(1.06, 0.95, 1.0);
    add(fuse);

    const gunHousing = new THREE.Mesh(makeSmoothFuselage([[-4.85, 0.18], [-4.20, 0.24], [-3.20, 0.24]], 20), darkMat);
    add(gunHousing, -0.08, -0.26, 0);
    for(let b=0; b<7; b++){
      const ang = (b/6)*Math.PI*2, r = b===0 ? 0 : 0.085;
      const brl = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.55, 8), metalMat);
      brl.rotation.x = Math.PI/2;
      add(brl, -0.08 + Math.cos(ang)*r, -0.26 + Math.sin(ang)*r, -4.95);
    }

    const wl = new THREE.Mesh(makeAirfoilWing(d.span, 2.35, 1.45, 0.12, 0.16, 0.15, false), hullMat);
    const wr = new THREE.Mesh(makeAirfoilWing(d.span, 2.35, 1.45, 0.12, 0.16, 0.15, true), hullMat);
    add(wl, -0.52, -0.12, -0.95, 'wl');
    add(wr, 0.52, -0.12, -0.95, 'wr');

    for(const sx of [-1.18, 1.18]){
      const pod = new THREE.Mesh(makeSmoothFuselage([[0.45, 0.44], [0.65, 0.52], [1.80, 0.52], [2.95, 0.42]], 32), hullMat);
      add(pod, sx, 0.66, 0);
      add(new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.065, 16, 32), metalMat), sx, 0.66, 0.48);
      add(makeJetNozzle(0.40, darkMat, metalMat), sx, 0.66, 2.98);
    }

    const hStab = new THREE.Group(); hStab.name = 't2';
    hStab.add(
      new THREE.Mesh(makeAirfoilWing(2.35, 1.18, 0.85, 0.08, 0, 0.10, false), hullMat),
      new THREE.Mesh(makeAirfoilWing(2.35, 1.18, 0.85, 0.08, 0, 0.10, true), hullMat)
    );
    for(const sx of [-2.32, 2.32]){
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.68, 1.25), trimMat);
      fin.position.set(sx, 0.28, 0.42); hStab.add(fin);
    }
    add(hStab, 0, 0.22, 3.45);
    add(new THREE.Object3D(), 0, 0.22, 3.45, 't');
  }
  else if(d.style === 'stealth'){
    const fuse = new THREE.Mesh(makeSmoothFuselage([
      [-4.95, 0.001], [-4.30, 0.24], [-2.60, 0.56], [-0.40, 0.66],
      [1.80, 0.60], [3.55, 0.42], [4.15, 0.22]
    ], 36), hullMat);
    fuse.scale.set(1.55, 0.56, 1.0);
    add(fuse);

    const wl = new THREE.Mesh(makeAirfoilWing(d.span, 3.65, 0.65, 1.95, -0.05, 0.07, false), hullMat);
    const wr = new THREE.Mesh(makeAirfoilWing(d.span, 3.65, 0.65, 1.95, -0.05, 0.07, true), hullMat);
    add(wl, -0.75, 0.02, -1.35, 'wl');
    add(wr, 0.75, 0.02, -1.35, 'wr');

    const vTailL = new THREE.Mesh(makeAirfoilWing(2.15, 1.85, 0.62, 1.15, 0, 0.07, false), trimMat);
    vTailL.rotation.set(0.12, 0, -Math.PI*0.26);
    add(vTailL, -0.75, 0.24, 2.25, 't');

    const vTailR = new THREE.Mesh(makeAirfoilWing(2.15, 1.85, 0.62, 1.15, 0, 0.07, true), trimMat);
    vTailR.rotation.set(0.12, 0, Math.PI*0.26);
    add(vTailR, 0.75, 0.24, 2.25, 't2');

    add(makeJetNozzle(0.36, darkMat, metalMat), -0.62, 0.14, 3.85);
    add(makeJetNozzle(0.36, darkMat, metalMat), 0.62, 0.14, 3.85);
  }

  // Cockpit, Pilot (hidden in 1st-person so view is unobstructed), 3D Cockpit Interior & Canopy
  const cockZ = d.style==='twin_prop'||d.style==='seaplane' ? -1.85 : d.style==='stealth'||d.style==='sr71' ? -1.65 : d.style==='b2' ? -1.45 : -0.95;
  const cockY = d.style==='twin_prop'||d.style==='seaplane' ? 0.62 : d.style==='stealth'||d.style==='b2' ? 0.32 : 0.44;

  // Add detailed 3D interior cockpit (dashboards, screens, animated stick & throttle, canopy bow)
  g.add(buildRealisticCockpit(cockY, cockZ, darkMat, metalMat, trimMat));

  const pilotGrp = new THREE.Group();
  pilotGrp.name = 'pilot_body';
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.56, 0.14), darkMat);
  seat.rotation.x = -0.18;
  seat.position.set(0, cockY + 0.22, cockZ + 0.44);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 14), new THREE.MeshStandardMaterial({color:0xf8fafc, roughness:0.2, metalness:0.35}));
  helmet.position.set(0, cockY + 0.38, cockZ + 0.10);
  const visor = new THREE.Mesh(new THREE.SphereGeometry(0.165, 16, 12, 0, Math.PI, 0, Math.PI*0.6), new THREE.MeshStandardMaterial({color:0x0f172a, roughness:0.05, metalness:0.95}));
  visor.rotation.y = Math.PI;
  visor.position.set(0, cockY + 0.39, cockZ + 0.08);
  pilotGrp.add(seat, helmet, visor);
  g.add(pilotGrp);

  const canopy = new THREE.Mesh(makeBubbleCanopy(2.15, 0.78, 0.52), canopyMat);
  canopy.name = 'outer_canopy';
  add(canopy, 0, cockY + 0.14, cockZ + 0.05);

  const navL = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), new THREE.MeshBasicMaterial({color:0xff2a2a}));
  navL.position.set(-d.span - 0.35, 0.05, 0.15);
  const navR = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), new THREE.MeshBasicMaterial({color:0x2aff6a}));
  navR.position.set(d.span + 0.35, 0.05, 0.15);
  g.add(navL, navR);

  g.add(makeLandingGear(metalMat, darkMat));

  detailPass(g,d,hullMat,darkMat,metalMat,trimMat);
  if(insignia&&insignia!=='none')addDecals(g,d,insignia);
  g.scale.setScalar(d.sc);
  return g;
}
