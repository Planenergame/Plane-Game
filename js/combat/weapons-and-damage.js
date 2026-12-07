/* ==========================================================================
 * combat/weapons-and-damage.js
 * Guns, guided missiles and hit(): damage sections, leaks, fires, wing loss.
 * Moved as-is from the original index.html (lines 3855-3855, 3856-3870, 3872-3904, 3906-3932). No code was changed.
 * ========================================================================== */

const inv=new Q(),tmpQ=new Q();
function fire(p,spread,aim,assistAmt=0){
  const d=p.def,fw=new V(0,0,-1).applyQuaternion(p.mesh.quaternion);
  if(aim && assistAmt>0)fw.multiplyScalar(1-assistAmt).addScaledVector(aim,assistAmt).normalize();
  if(p.pl)SFX.shoot(d.rate<=0.06);
  for(const sx of[-1.25,1.25]){
    const b=bl.find(x=>!x.on);if(!b)return;
    b.on=true;b.m.material=p.def.space?(p.def.fac==='empire'?LASER_G:LASER_R):bm;b.m.scale.set(1,1,p.def.space?2.2:1);b.life=2.1;b.own=p;b.dmg=d.dmg*(p.pl?(G.diff.pdmg||1):1);
    const muzzlePos = new V(sx*d.sc,0,-3.4).applyQuaternion(p.mesh.quaternion).add(p.mesh.position);
    b.m.position.copy(muzzlePos);
    b.v.copy(fw).add(new V(rnd(-1,1),rnd(-1,1),rnd(-1,1)).multiplyScalar(spread)).normalize().multiplyScalar(760).add(p.v);
    b.m.visible=true;
    b.m.lookAt(b.m.position.clone().add(b.v));
    puff(muzzlePos, 1.35*d.sc, 0xfff3a1, 0.09, p.v);
  }
}
function fireGuidedMissile(p){
  if(p.missiles<=0 || p.mslCool>0)return;
  p.missiles--;
  p.mslCool=1.1;
  if(p.pl){
    SFX.missileLaunch();
    if(G.tut)G.tut.mslUsed=true;
  }
  const fw=new V(0,0,-1).applyQuaternion(p.mesh.quaternion);
  const mMesh=new THREE.Group();
  const body=new THREE.Mesh(new THREE.CylinderGeometry(0.14,0.14,3.2,8),new THREE.MeshBasicMaterial({color:0xf8fafc}));
  body.rotation.x=Math.PI/2;
  const fin=new THREE.Mesh(new THREE.BoxGeometry(0.75,0.05,0.55),new THREE.MeshBasicMaterial({color:0xef4444}));
  fin.position.z=1.1;
  mMesh.add(body,fin);
  mMesh.position.copy(new V(0,-0.6,-3.5).applyQuaternion(p.mesh.quaternion).add(p.mesh.position));
  mMesh.quaternion.copy(p.mesh.quaternion);
  S.add(mMesh);

  const tgt = p.pl ? (G.lockedTgt || (G.lk?G.lk.q:null)) : p.tgt;
  const df = G.diff;
  G.missiles.push({
    m:mMesh,
    own:p,
    tgt:tgt,
    vel:fw.clone().multiplyScalar(Math.max(p.speed+65, df.mslSpeed)),
    life:df.mslLife,
    turnRate:df.mslTurn,
    cone:df.mslCone,
    speed:Math.max(p.speed+65, df.mslSpeed)
  });
  if(p.pl)msg(tgt ? 'FOX-2! GUIDED MISSILE AWAY ('+p.missiles+' LEFT)' : 'MISSILE LAUNCHED UNGUIDED (NO LOCK)', 1.4);
}
function hit(p,pos,dmg,by){
  if(p.invuln>0)return;
  if(G.space&&p.pl)dmg*=.45;
  if(!p.pl&&G.diff.hpK)dmg/=G.diff.hpK;
  const d=p.def,m=p.mesh;inv.copy(m.quaternion).invert();
  const l=pos.clone().sub(m.position).applyQuaternion(inv).divideScalar(d.sc);
  let k=Math.abs(l.x)>1.1?(l.x<0?'wl':'wr'):l.z>2.2?'t':l.z<-2?'e':'f';
  p.parts[k]-=dmg;
  if(k=='f')p.leak=Math.min(4,p.leak+.7); else p.parts.f-=dmg*.25;
  if(p.parts.wl<=0){const o=m.getObjectByName('wl');if(o)o.visible=false}
  if(p.parts.wr<=0){const o=m.getObjectByName('wr');if(o)o.visible=false}
  if(p.parts.t<=0){
    const o1=m.getObjectByName('t'),o2=m.getObjectByName('t2');
    if(o1)o1.visible=false;if(o2)o2.visible=false;
  }
  if(k=='e'&&p.parts.e<d.eh*.35)p.fire=true;

  if(!p.pl && p.evadeT<=0){
    p.evadeT=rnd(1.3,2.5);
    p.evadeDir=Math.random()<.5?1:-1;
    p.maneuver=Math.random()<.5?'break_turn':'barrel_roll';
  }

  puff(pos,1.2,0xffcc44,.25);
  if(p.pl)msg('DAMAGE: '+{wl:'Left Wing',wr:'Right Wing',t:'Tail Control',e:'Engine',f:'Fuselage'}[k],1);
  if(p.parts.f<=0)kill(p,by,k);
}
