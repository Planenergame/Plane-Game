/* ==========================================================================
 * controls/flight-assist.js
 * assistInput(): precision (Shift) mode, auto-coordinated rudder and auto-level.
 * Moved as-is from the original index.html (lines 1880-1887). No code was changed.
 * ========================================================================== */

// ----- input assists, target cycling -----
function assistInput(i,p){
  if(!i||p.unconscious>0)return i;
  if(K.ShiftLeft||K.ShiftRight){i.p*=.45;i.r*=.45;i.y*=.45}
  i.y=(i.y||0)-(i.r||0)*.22;
  if(K[KB.level]&&!p.landed){const q=p.mesh.quaternion,fwv=new V(0,0,-1).applyQuaternion(q),luv=new V(0,1,0).applyQuaternion(new Q().copy(q).invert());
    i.r=(luv.y<0&&Math.abs(luv.x)<.3)?1:clamp(-luv.x*3,-1,1);i.p=Math.abs(luv.x)<.5&&luv.y>0?-clamp(fwv.y*3,-1,1):0;i.y=0}
  return i;
}
