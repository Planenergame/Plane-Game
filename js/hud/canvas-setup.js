/* ==========================================================================
 * hud/canvas-setup.js
 * HUD canvas, window resize handling.
 * Moved as-is from the original index.html (lines 4618-4618, 4619-4619, 4620-4620, 4620-4620, 4621-4621). No code was changed.
 * ========================================================================== */

const hc=$('h'),c=hc.getContext('2d');
function resize(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);hc.width=w;hc.height=h;cam.aspect=w/h;cam.updateProjectionMatrix()}
addEventListener('resize',resize);
resize();
const cx0=()=>hc.width/2;
