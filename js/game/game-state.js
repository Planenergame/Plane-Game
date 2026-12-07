/* ==========================================================================
 * game/game-state.js
 * The G state object, camera-mode / zoom variables and the objs list.
 * Moved as-is from the original index.html (lines 3582-3582, 3583-3583). No code was changed.
 * ========================================================================== */

let G={run:false},camMode=0,zoomLevel=0,az=0,el=0,camUp=new V(0,1,0),bombReq=0,mslReq=0,toastT=0,toast='';
const objs=[];
