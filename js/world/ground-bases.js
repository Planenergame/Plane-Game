/* ==========================================================================
 * world/ground-bases.js
 * spawnGroundBase(): destroyable ground bases for Strike / Free Roam / Tutorial.
 * Moved as-is from the original index.html (lines 3715-3732). No code was changed.
 * ========================================================================== */

function spawnGroundBase(x, zz, respawnFlag){
  const t=new THREE.Group();
  const baseMat=new THREE.MeshStandardMaterial({color:0xd97706,roughness:0.45,metalness:0.35});
  const bunker=new THREE.Mesh(new THREE.BoxGeometry(26,12,26),baseMat);
  bunker.position.y=6;
  const tower=new THREE.Mesh(new THREE.CylinderGeometry(3,4,32,10),baseMat);
  tower.position.set(10,16,0);
  const dish=new THREE.Mesh(new THREE.SphereGeometry(8,12,8,0,Math.PI),new THREE.MeshBasicMaterial({color:0xfef08a,side:THREE.DoubleSide}));
  dish.position.set(10,33,0);
  dish.rotation.x=-0.5;
  const beacon=new THREE.Mesh(new THREE.SphereGeometry(3.5,8,8),new THREE.MeshBasicMaterial({color:0xff3b3b}));
  beacon.position.y=24;
  t.add(bunker,tower,dish,beacon);
  const gy=H(x,zz);
  t.position.set(x,gy,zz);
  S.add(t);objs.push(t);
  G.tg.push({m:t,hp:35,alive:true,respawn:respawnFlag});
}
