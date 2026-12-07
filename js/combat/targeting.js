/* ==========================================================================
 * combat/targeting.js
 * Radar targeting: pick(), chooseTarget() for AI, cycleTarget() (Tab) and lockOn() lead-aim solution.
 * Moved as-is from the original index.html (lines 1888-1893, 1894-1894, 3934-3951, 3953-3959, 4437-4459). No code was changed.
 * ========================================================================== */

function cycleTarget(){
  const p=G.P;if(!p||!p.alive)return;
  const en=G.pl.filter(q=>q.alive&&q.team!==p.team).sort((a,b)=>a.mesh.position.distanceTo(p.mesh.position)-b.mesh.position.distanceTo(p.mesh.position));
  if(!en.length){msg('NO TARGETS',1);return}
  const ix=en.indexOf(G.lockedTgt);G.lockedTgt=en[(ix+1)%en.length];G.lockQuality=.65;G.lockForced=true;if(G.tut)G.tut.cycled=true;SFX.lockTone();msg('LOCKED: '+G.lockedTgt.name,1);
}
addEventListener('keydown',e=>{if(G.run&&!exitPaused&&!e.repeat&&e.code===KB.cycle){e.preventDefault();cycleTarget()}});
function pick(p, coneOnly=false){
  const df=G.diff;
  const fw=new V(0,0,-1).applyQuaternion(p.mesh.quaternion);
  let b=null, bd=1e9;
  for(const q of G.pl){
    if(q.alive && q.team!==p.team){
      const r=q.mesh.position.clone().sub(p.mesh.position);
      const d=r.length();
      if(coneOnly){
        if(d>df.lockRange)continue;
        const angle=Math.acos(clamp(fw.dot(r)/d,-1,1));
        if(angle>df.lockCone)continue;
      }
      if(d<bd){bd=d;b=q}
    }
  }
  return b;
}
function chooseTarget(p){
  const df=G.diff,pos=p.mesh.position;let b=null,bs=1e9;
  for(const q of G.pl){if(!q.alive||q.team===p.team)continue;let sc=q.mesh.position.distanceTo(pos);
    if(df.coord)for(const a of G.pl)if(a!==p&&a.alive&&a.team===p.team&&a.tgt===q)sc+=550;
    if(sc<bs){bs=sc;b=q}}
  return b;
}
function lockOn(p){
  const df=G.diff;
  const m=p.mesh,fw=new V(0,0,-1).applyQuaternion(m.quaternion);
  let b=null,ba=df.lockCone;
  if(G.lockedTgt && G.lockedTgt.alive){
    b=G.lockedTgt;
  } else {
    for(const q of G.pl)if(q.alive&&q.team!==p.team){
      const r=q.mesh.position.clone().sub(m.position),d=r.length();
      if(d>df.lockRange)continue;
      const a=Math.acos(clamp(fw.dot(r)/d,-1,1));
      if(a<ba){ba=a;b=q}
    }
  }
  if(!b)return null;
  const r=b.mesh.position.clone().sub(m.position),w=b.v.clone().sub(p.v),s=760;
  const A=w.dot(w)-s*s,B=2*r.dot(w),C=r.dot(r);
  let t=0;const D=B*B-4*A*C;
  if(D>=0)t=Math.min(...[(-B-Math.sqrt(D))/(2*A),(-B+Math.sqrt(D))/(2*A)].filter(x=>x>0));
  if(!isFinite(t)||t<=0||t>2.2)t=r.length()/s;
  const dir=r.clone().add(w.clone().multiplyScalar(t)).normalize(),dist=r.length();
  return{q:b,dir,pt:m.position.clone().addScaledVector(dir,dist),ok:fw.dot(dir)>.9975&&dist<df.lockRange*0.85};
}
