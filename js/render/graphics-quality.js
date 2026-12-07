/* ==========================================================================
 * render/graphics-quality.js
 * applyGraphicsSettings(): shadows, pixel ratio and fog for Low / Medium / High / Ultra.
 * Moved as-is from the original index.html (lines 2568-2573, 2574-2574). No code was changed.
 * ========================================================================== */

function applyGraphicsSettings(){
  const pr = SETTINGS.gfx==='low'?1.0 : SETTINGS.gfx==='medium'?1.25 : SETTINGS.gfx==='high'?Math.min(devicePixelRatio,1.75) : Math.min(devicePixelRatio,2.0);
  R.setPixelRatio(pr);
  R.shadowMap.enabled = (SETTINGS.gfx==='high' || SETTINGS.gfx==='ultra');
  buildEnvironment(curMap, G.run ? G.mode : $('mode').value);
}
buildEnvironment('worldtour', 'tutorial');
