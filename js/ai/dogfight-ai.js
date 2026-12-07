/* ==========================================================================
 * ai/dogfight-ai.js
 * brain(): AI dogfighting, evasion, bombing runs, terrain avoidance.
 * Moved as-is from the original index.html (lines 3960-4030). No code was changed.
 * ========================================================================== */

function brain(p,dt){
  if(G.mode==='race'&&G.race)return raceBrain(p,dt);
  if(G.mode==='basewar'&&((p.def.bombs>=8&&p.bombs>0)||(G.space&&p.def.strike))){
    const eb=G.tg.find(t=>t.base&&t.team!==p.team&&t.alive);
    if(eb){const bi={p:0,r:0,y:0,t:1,fire:false},pos=p.mesh.position,bp=eb.m.position,hd=Math.hypot(pos.x-bp.x,pos.z-bp.z);
      inv.copy(p.mesh.quaternion).invert();
      const tp=bp.clone();tp.y+=G.space?0:(hd>1200?450:60);
      const dn=tp.sub(pos).applyQuaternion(inv).normalize();
      bi.r=clamp(dn.x*4,-1,1);bi.p=dn.z>0?1:clamp(dn.y*5,-1,1);
      if(pos.y<H(pos.x,pos.z)+300){bi.p=1;bi.r=0}
      p.bombT=(p.bombT||0)-dt;if(hd<300&&pos.y>bp.y+40&&p.bombT<=0){bi.bomb=1;p.bombT=.7}
      if(G.space)bi.fire=hd<1000&&dn.z<0&&Math.abs(dn.x)<.12&&Math.abs(dn.y)<.12;
      return bi}
  }
  const df=G.diff,m=p.mesh,pos=m.position,i={p:0,r:0,y:0,t:0,fire:false,msl:false};
  if(G.mode=='freeroam'){
    p.tt-=dt;
    if(p.tt<=0){p.tt=4;p.evadeDir=Math.random()<.5?1:-1}
    
    if(pos.y < H(pos.x,pos.z)+320){i.p=0.6;i.t=1}
    else{i.r=0.18*p.evadeDir;i.p=0.12;i.t=0.65}
    return i;
  }
  inv.copy(m.quaternion).invert();
  const lu=new V(0,1,0).applyQuaternion(inv),fw=new V(0,0,-1).applyQuaternion(m.quaternion);
  p.tt-=dt;if(p.tt<=0||!p.tgt||!p.tgt.alive){p.tgt=chooseTarget(p);p.tt=df.react*rnd(1.3,2.6)}
  p.jt=(p.jt||0)-dt;if(p.jt<=0||!p.jit){p.jt=.35;p.jit=new V(rnd(-1,1),rnd(-1,1),rnd(-1,1))}
  if(p.evadeT>0)p.evadeT-=dt;
  else{
    let threat=false;
    for(const q of G.pl)if(q.alive&&q.team!==p.team){const to=pos.clone().sub(q.mesh.position),d=to.length();if(d<1000){const qf=new V(0,0,-1).applyQuaternion(q.mesh.quaternion);if(qf.dot(to.normalize())>.9)threat=true}}
    if(G.missiles&&G.missiles.some(ms=>ms.tgt===p&&ms.m.position.distanceTo(pos)<1500))threat=true;
    p.threatT=threat?(p.threatT||0)+dt:0;
    if(threat&&p.threatT>df.react*.5&&Math.random()<df.evadeP*dt*3){
      p.evadeT=rnd(1.2,2.4)*df.evadeSkill;p.evadeDir=Math.random()<.5?1:-1;
      const pool=df.evadeSkill>=1?['break_turn','barrel_roll','split_s','jink']:df.evadeSkill>=.8?['break_turn','jink','barrel_roll']:['break_turn'];
      p.maneuver=pool[Math.floor(Math.random()*pool.length)];p.threatT=0}
  }
  if(p.evadeT>0){
    const dr=p.evadeDir,sk=df.turn;
    if(p.maneuver==='barrel_roll'){i.r=dr*sk;i.p=.7*sk;i.y=-dr*.3;i.t=.85}
    else if(p.maneuver==='split_s'){i.r=dr*sk;i.p=lu.y>-.1?.15:sk;i.t=.7}
    else if(p.maneuver==='jink'){i.r=Math.sin(G.time*7+p.idx)*sk;i.p=.55*sk;i.t=1}
    else{i.r=dr*sk;i.p=.95*sk;i.t=df.zoom?.4:1}
  }else{
    const tgt=p.tgt;let tp=tgt?tgt.mesh.position.clone():new V(0,700,0);
    if(G.mode=='zone'&&G.zm&&(!tgt||tgt.mesh.position.distanceTo(G.zm.position)>1600))tp.copy(G.zm.position);
    let dist=tp.distanceTo(pos);
    if(tgt){
      tp.addScaledVector(tgt.v.clone().sub(p.v),dist/760*df.leadK);tp.addScaledVector(p.jit,df.aim*dist*.6);
      if(df.zoom&&dist>900&&pos.y<tp.y+120)tp.y+=140;
      if(df.zoom&&dist<230)tp.y+=90;
    }
    if(Math.abs(pos.x)>worldLim()-1700||Math.abs(pos.z)>worldLim()-1700)tp.set(0,750,0);
    const dn=tp.clone().sub(pos).applyQuaternion(inv).normalize();
    i.r=clamp(dn.x*4.4,-1,1)*df.turn;i.p=(dn.z>0?1:clamp(dn.y*5.4,-1,1))*df.turn;i.y=clamp(-dn.x*1.2,-.4,.4)*df.turn;
    if(dn.z>0&&Math.abs(dn.x)<.28)i.r=.8*df.turn;
    if(p.gm>.5)i.p=Math.min(i.p,.3);
    p.burstT=(p.burstT||0)-dt;
    if(p.burstT<=0){p.bursting=!p.bursting;p.burstT=p.bursting?rnd(.6,1.5):rnd(.2,1.0)*(df.turn<.7?2:1)}
    if(tgt&&p.bursting&&dn.z<0&&dn.x*dn.x+dn.y*dn.y<df.cone*df.cone&&dist<df.range)i.fire=true;
    if(tgt&&p.missiles>0&&p.mslCool<=0&&dn.z<-.9&&dist>500&&dist<1900&&Math.random()<dt*df.mslP*1.5)i.msl=true;
    const want=dist>900?1:dist<260?.45:.85;i.t=(Math.min(want,df.thrK)-p.thr)*2;
    if(p.speed<p.def.min*1.5){i.p*=.5;i.t=1}
  }
  const look=pos.clone().addScaledVector(fw,Math.max(450,p.speed*2.2)),gr=Math.max(H(look.x,look.z),H(pos.x,pos.z),H(pos.x+p.v.x*1.2,pos.z+p.v.z*1.2)),mar=260+Math.max(0,-p.v.y)*2.2;
  if(!G.space&&(pos.y<gr+mar||look.y<gr+mar*.7)){i.r=(lu.y<0&&Math.abs(lu.x)<.25)?1:-clamp(lu.x*3.8,-1,1);i.p=lu.y>.15?(p.gm>.45?.55:1):0;i.t=1;i.fire=false;i.msl=false}
  avoidAst(p,i,pos);
  if(pos.y>2700)i.p=Math.min(i.p,-.4);
  return i;
}
