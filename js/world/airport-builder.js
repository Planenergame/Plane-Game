/* ==========================================================================
 * world/airport-builder.js
 * buildAirports(): runways, lights, hangars and towers.
 * Moved as-is from the original index.html (lines 980-1042). No code was changed.
 * ========================================================================== */

function buildAirports(enabled){
  while(airportGroup.children.length)airportGroup.remove(airportGroup.children[0]);
  if(!enabled)return;

  const asphalt=new THREE.MeshStandardMaterial({color:0x1e293b, roughness:0.85, metalness:0.1});
  const stripeMat=new THREE.MeshBasicMaterial({color:0xf8fafc});
  const apronMat=new THREE.MeshStandardMaterial({color:0x334155, roughness:0.8});
  const hangarMat=new THREE.MeshStandardMaterial({color:0x94a3b8, roughness:0.4, metalness:0.6});
  const towerGlass=new THREE.MeshStandardMaterial({color:0x38bdf8, roughness:0.1, metalness:0.9});

  AIRPORTS.forEach(ap=>{
    const grp=new THREE.Group();
    const y=24.15;

    const rwy=new THREE.Mesh(new THREE.BoxGeometry(ap.wid, 0.4, ap.len), asphalt);
    rwy.receiveShadow=true;
    grp.add(rwy);

    for(let z=-ap.len*0.42; z<=ap.len*0.42; z+=36){
      const dash=new THREE.Mesh(new THREE.PlaneGeometry(2.6, 18), stripeMat);
      dash.rotation.x=-Math.PI/2;
      dash.position.set(0, 0.25, z);
      grp.add(dash);
    }
    for(const endZ of [-ap.len*0.46, ap.len*0.46]){
      for(let tx=-22; tx<=22; tx+=8){
        const bar=new THREE.Mesh(new THREE.PlaneGeometry(4, 24), stripeMat);
        bar.rotation.x=-Math.PI/2;
        bar.position.set(tx, 0.25, endZ);
        grp.add(bar);
      }
      const lightRow=new THREE.Mesh(
        new THREE.BoxGeometry(ap.wid, 1.5, 2),
        new THREE.MeshBasicMaterial({color: endZ<0 ? 0x22c55e : 0xef4444})
      );
      lightRow.position.set(0, 0.9, endZ + (endZ<0?-16:16));
      grp.add(lightRow);
    }

    const apron=new THREE.Mesh(new THREE.BoxGeometry(95, 0.35, 280), apronMat);
    apron.position.set(ap.wid*0.5 + 58, 0, 0);
    grp.add(apron);

    const towerBase=new THREE.Mesh(new THREE.CylinderGeometry(7, 10, 48, 12), hangarMat);
    towerBase.position.set(ap.wid*0.5 + 88, 24, -60);
    const towerCab=new THREE.Mesh(new THREE.CylinderGeometry(12, 9, 11, 12), towerGlass);
    towerCab.position.set(ap.wid*0.5 + 88, 52, -60);
    const beacon=new THREE.Mesh(new THREE.SphereGeometry(2.2,8,8), new THREE.MeshBasicMaterial({color:0xff3b3b}));
    beacon.position.set(ap.wid*0.5 + 88, 60, -60);
    grp.add(towerBase, towerCab, beacon);

    for(const hz of [30, 115]){
      const hBody=new THREE.Mesh(new THREE.CylinderGeometry(24, 24, 52, 16, 1, false, 0, Math.PI), hangarMat);
      hBody.rotation.z=Math.PI/2;
      hBody.rotation.y=Math.PI/2;
      hBody.position.set(ap.wid*0.5 + 82, 0, hz);
      grp.add(hBody);
    }

    grp.position.set(ap.x, y, ap.z);
    airportGroup.add(grp);
  });
}
