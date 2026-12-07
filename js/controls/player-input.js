/* ==========================================================================
 * controls/player-input.js
 * pInput(): turns keys / gamepad into pitch-roll-yaw-throttle, plus lock auto-aim.
 * Moved as-is from the original index.html (lines 4090-4161). No code was changed.
 * ========================================================================== */

function pInput(p,dt){
  if(p.unconscious>0){
    bombReq=0;mslReq=0;
    return {p:0, r:0, y:0, t:0, fire:false, bomb:0, msl:0};
  }

  const df=G.diff, sens=SETTINGS.sensitivity;
  const t=p.ps,dz=v=>Math.abs(v)<.12?0:v;
  const tgt={
    p:clamp(((K[KB.pitchUp]?1:0)-(K[KB.pitchDown]?1:0))*sens*(SETTINGS.invertY?-1:1), -1.35, 1.35),
    r:clamp(((K[KB.rollRight]?1:0)-(K[KB.rollLeft]?1:0))*sens, -1.35, 1.35),
    y:clamp(((K[KB.yawLeft]?1:0)-(K[KB.yawRight]?1:0))*sens, -1.35, 1.35)
  };
  for(const k in tgt)t[k]+=(tgt[k]-t[k])*Math.min(1,dt*10);
  const i={p:t.p,r:t.r,y:t.y,t:(K[KB.throttleUp]?1:0)-(K[KB.throttleDown]?1:0),fire:!!K[KB.fire],bomb:bombReq,msl:mslReq};
  bombReq=0;mslReq=0;

  if(p.pl && i.t < 0 && G.tut)G.tut.slowedDown = true;

  const gp=[...(navigator.getGamepads?navigator.getGamepads():[])].find(x=>x);
  if(gp){
    const a=gp.axes,b=gp.buttons;
    if(dz(a[0])||dz(a[1])||dz(a[2])){
      i.r=clamp(dz(a[0])*sens,-1.35,1.35);
      i.p=clamp(dz(a[1])*sens,-1.35,1.35);
      i.y=clamp(-dz(a[2])*sens,-1.35,1.35);
    }
    if(dz(a[3]))i.t=-dz(a[3]);
    if(b[7]&&b[7].value>.3)i.fire=true;
    const bb=!!(b[0]&&b[0].pressed),cc=!!(b[3]&&b[3].pressed);
    if(bb&&!gpE.b)i.bomb=1;
    if(cc&&!gpE.c)camMode=(camMode+1)%4;
    gpE.b=bb;gpE.c=cc;
  }

  if(G.lockedTgt && G.lockedTgt.alive){
    const m=p.mesh, pos=m.position, targetObj=G.lockedTgt;
    const fw=new V(0,0,-1).applyQuaternion(m.quaternion);
    const toTgt=targetObj.mesh.position.clone().sub(pos);
    const dist=toTgt.length();
    const offBoresight=Math.acos(clamp(fw.dot(toTgt)/dist,-1,1));

    if(!G.lockForced&&(dist>df.lockRange*1.15 || offBoresight>df.lockCone*1.3)){
      G.lockedTgt=null;
      G.lockQuality=0;
      msg('RADAR LOCK LOST',1.1);
    } else {
      G.lockQuality=clamp(G.lockQuality + dt*df.lockGain, 0, 1);
      inv.copy(m.quaternion).invert();
      let tp=targetObj.mesh.position.clone();
      tp.addScaledVector(targetObj.v, dist/580);
      const dn=tp.clone().sub(pos).applyQuaternion(inv).normalize();

      const pull=df.lockPull * G.lockQuality;
      const snap=df.lockSnap;
      const manualPitch=Math.abs(i.p)>0.06;
      const manualRoll=Math.abs(i.r)>0.06;
      const manualYaw=Math.abs(i.y)>0.06;

      if(!manualRoll)i.r=clamp(dn.x*snap, -pull, pull);
      if(!manualPitch){
        let desiredPitch = dn.z>0 ? pull : clamp(dn.y*snap, -pull, pull);
        if(p.gm>0.82 && desiredPitch>0.35)desiredPitch=0.35;
        i.p=desiredPitch;
      }
      if(!manualYaw && dn.z<0)i.y=clamp(-dn.x*(snap*0.45), -pull*0.8, pull*0.8);
    }
  } else {
    G.lockQuality=0;
  }
  return i;
}
