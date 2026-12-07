/* ==========================================================================
 * render/hangar-stage.js
 * The glowing pad (rings) the aircraft preview sits on in the hangar.
 * Moved as-is from the original index.html (lines 826-826, 827-830, 831-831, 832-832, 833-836, 837-837, ...). No code was changed.
 * ========================================================================== */

const hangarPad=new THREE.Group();
const padRing=new THREE.Mesh(
  new THREE.RingGeometry(6.0,6.6,96),
  new THREE.MeshBasicMaterial({color:0x00f0ff,side:THREE.DoubleSide,transparent:true,opacity:0.52})
);
padRing.rotation.x=-Math.PI/2;
padRing.position.y=477.4;
const padInner=new THREE.Mesh(
  new THREE.CircleGeometry(6.0,96),
  new THREE.MeshStandardMaterial({color:0x0b1628,roughness:0.25,metalness:0.85,transparent:true,opacity:0.72})
);
padInner.rotation.x=-Math.PI/2;
padInner.position.y=477.38;
hangarPad.add(padRing,padInner);
S.add(hangarPad);
