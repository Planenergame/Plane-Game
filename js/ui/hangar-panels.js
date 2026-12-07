/* ==========================================================================
 * ui/hangar-panels.js
 * The HIDE PANELS button of the hangar.
 * Moved as-is from the original index.html (lines 1513-1513). No code was changed.
 * ========================================================================== */

$('btn-hideui').onclick=()=>{const m=$('menu');m.classList.toggle('hidepan');$('btn-hideui').textContent=m.classList.contains('hidepan')?'SHOW PANELS':'HIDE PANELS'};
