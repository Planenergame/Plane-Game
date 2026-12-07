/* ==========================================================================
 * render/far-terrain-and-ambient.js
 * Far-terrain meshes, worldLim() (map edge) and the ambient light used in space.
 * Moved as-is from the original index.html (lines 1703-1703, 1704-1704, 1705-1705, 1705-1705). No code was changed.
 * ========================================================================== */

// ===== v16 MODULE =====
let farMesh=null,farWater=null;
const worldLim=()=>G.mode==='freeroam'?60000:11200;
const amb=new THREE.AmbientLight(0x404a60,0);
S.add(amb);
