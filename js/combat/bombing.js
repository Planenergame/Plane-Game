/* ==========================================================================
 * combat/bombing.js
 * predictBombImpact(): the CCIP bomb-sight prediction.
 * Moved as-is from the original index.html (lines 4163-4183). No code was changed.
 * ========================================================================== */

function predictBombImpact(p){
  const pos=p.mesh.position.clone();
  pos.y-=2.2;
  const vel=p.v.clone();
  const simDt=0.05;
  for(let step=0;step<180;step++){
    vel.y-=42*simDt;
    pos.addScaledVector(vel,simDt);
    const ground=H(pos.x,pos.z);
    if(pos.y<=ground){
      pos.y=ground;
      let onTarget=false;
      for(const t of G.tg)if(t.alive){
        const dx=t.m.position.x-pos.x, dz=t.m.position.z-pos.z;
        if(dx*dx+dz*dz<3400)onTarget=true;
      }
      return {pos, onTarget};
    }
  }
  return null;
}
