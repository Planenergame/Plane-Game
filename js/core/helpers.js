/* ==========================================================================
 * core/helpers.js
 * Tiny shared helpers: $ (getElementById), clamp, rnd, and the V / Q shortcuts for THREE.Vector3 / Quaternion.
 * Moved as-is from the original index.html (lines 358-358, 359-359). No code was changed.
 * ========================================================================== */

const $=id=>document.getElementById(id),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a);
const V=THREE.Vector3,Q=THREE.Quaternion;
