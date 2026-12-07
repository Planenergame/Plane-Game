/* ==========================================================================
 * world/airports.js
 * AIRPORTS list and airportHeight(): where the runways are and how high they sit.
 * Moved as-is from the original index.html (lines 691-695, 697-704). No code was changed.
 * ========================================================================== */

const AIRPORTS=[
  {name:'International Hub', x:0, z:750, len:2200, wid:80, rot:0},
  {name:'North Airbase', x:-2600, z:-2600, len:2000, wid:70, rot:0},
  {name:'East Coast Strip', x:3400, z:1200, len:2000, wid:70, rot:0}
];
function airportHeight(x,z){
  for(const ap of AIRPORTS){
    if(Math.abs(x - ap.x) < ap.wid*0.5 + 95 && Math.abs(z - ap.z) < ap.len*0.5 + 110){
      return MAPS[curMap].apY!==undefined?MAPS[curMap].apY:24;
    }
  }
  return null;
}
