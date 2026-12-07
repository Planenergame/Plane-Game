/* ==========================================================================
 * ui/setup-screen-wiring.js
 * Map / mode / time / weather selectors that rebuild the environment.
 * Moved as-is from the original index.html (lines 3528-3528, 3529-3532, 4973-4973). No code was changed.
 * ========================================================================== */

$('map').onchange=e=>{SFX.uiClick();buildEnvironment(e.target.value, $('mode').value)};
$('mode').onchange=e=>{
  SFX.uiClick();
  buildEnvironment($('map').value, e.target.value);
};
$('tod').onchange=$('wx').onchange=()=>{SFX.uiClick();buildEnvironment(curMap,$('mode').value)};
