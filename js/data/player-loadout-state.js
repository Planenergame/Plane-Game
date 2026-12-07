/* ==========================================================================
 * data/player-loadout-state.js
 * Player choices kept in memory: crosshair, selected plane/design/insignia, custom colours, bomb-sight toggle.
 * Moved as-is from the original index.html (lines 643-643, 644-644, 645-645, 646-646, 647-647, 648-648, ...). No code was changed.
 * ========================================================================== */

const CH_COLORS=['#ffffff','#00f0ff','#4ade80','#ffb020','#ff4d4d','#f472b6'];
let crosshair={style:'classic', color:'#ffffff'};
let selectedPlane='tomcat';
let selectedDesign='stripes';
let selectedInsignia='none';
let customMain='#1e3a8a';
let customTrim='#facc15';
let customPattern='#38bdf8';
let bombSightOn=true;
