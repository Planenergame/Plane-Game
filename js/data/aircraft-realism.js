/* ==========================================================================
 * data/aircraft-realism.js
 * Maps each aircraft style to realistic speed / stall / scale numbers and rescales turn rates (also sets spd0).
 * Moved as-is from the original index.html (lines 684-684, 685-685, 686-686). No code was changed.
 * ========================================================================== */

const REAL_BY_STYLE={prop:[150,55,1.05],jet_delta:[300,95,1.7],tomcat:[340,85,2.1],hornet:[310,80,1.8],twin_jet:[190,62,1.9],stealth:[340,85,2.3],b2:[250,70,3.0],sr71:[420,130,3.0],twin_prop:[125,52,1.3],zero:[160,48,1.35],seaplane:[125,48,2.2]};
for(const k in DEF){const d=DEF[k],r=REAL_BY_STYLE[d.style];d.spd0=d.spd;if(r){d.spd=r[0];d.min=r[1];d.sc=r[2];const ag=Math.max(.6,Math.min(1.3,1.3-.3*(d.sc-1)));d.pitch*=ag;d.roll*=ag;d.yaw*=ag}}
for(const k in DIFFS){DIFFS[k].mslSpeed*=1.9;DIFFS[k].mslTurn*=1.15}
