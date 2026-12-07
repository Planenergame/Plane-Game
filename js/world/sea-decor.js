/* ==========================================================================
 * world/sea-decor.js
 * buildSeaDecor(): decorative carriers and ships on the Pacific Fleet map.
 * Moved as-is from the original index.html (lines 1491-1491, 1492-1498). No code was changed.
 * ========================================================================== */

let seaGroup=null;
function buildSeaDecor(){
  if(!seaGroup){seaGroup=new THREE.Group();S.add(seaGroup)}
  while(seaGroup.children.length)seaGroup.remove(seaGroup.children[0]);
  if(curMap!=='sea')return;
  [[-1500,-5200,.4,0],[2600,5200,2.7,1]].forEach(([x,z,r,t])=>{const c=makeCarrier(t);c.position.set(x,3,z);c.rotation.y=r;seaGroup.add(c)});
  for(let i=0;i<7;i++){const s=makeShip();s.position.set(rnd(-6000,6000),1,rnd(-6000,6000));s.rotation.y=rnd(0,6.28);seaGroup.add(s)}
}
