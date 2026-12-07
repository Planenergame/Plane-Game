/* ==========================================================================
 * game/simulation-update.js
 * update(): one simulation tick - planes, collisions, bullets, missiles, bombs, zone.
 * Moved as-is from the original index.html (lines 4461-4573). No code was changed.
 * ========================================================================== */

function update(dt){
  G.time+=dt;
  if(G.lockedTgt&&!G.lockedTgt.alive)G.lockedTgt=null;
  astUpd(dt);raceUpd(dt);
  for(const p of G.pl){
    if(!p.alive){
      if(!G.over){p.rt-=dt;if(p.rt<=0&&(G.mode!='mission'||(p.pl&&G.lives>0))){if(G.space)reskin(p);reset(p)}}
      continue;
    }
    if(G.over||(G.race&&G.race.cd>0))continue;
    if(p.pl){
      G.lk=lockOn(p);
      G.li=assistInput(pInput(p,dt),p);
      G.ccip = (bombSightOn && p.bombs>0) ? predictBombImpact(p) : null;
    }
    step(p,p.pl?G.li:G.mode=='tutorial'?{p:0,r:0,y:.25,t:.6-p.thr,fire:false,msl:false}:(G.mode==='race'&&G.race?raceBrain(p,dt):brain(p,dt)),dt);
  }

  for(let a=0;a<G.pl.length;a++){
    const p1=G.pl[a];
    if(!p1.alive || p1.landed || G.mode==='race')continue;
    for(let b=a+1;b<G.pl.length;b++){
      const p2=G.pl[b];
      if(!p2.alive || p2.landed)continue;
      const hitRad = (p1.def.span + p2.def.span)*0.65;
      if(p1.mesh.position.distanceToSquared(p2.mesh.position) < hitRad*hitRad){
        kill(p1, p2, 'collision');
        kill(p2, p1, 'collision');
      }
    }
  }

  tutUpd(dt);

  for(const b of bl)if(b.on){
    b.m.position.addScaledVector(b.v,dt);
    b.life-=dt;
    const q=b.m.position,mid=q.clone().addScaledVector(b.v,-dt*.5);
    if(b.own&&b.own.pl&&G.lockedTgt&&G.lockedTgt.alive&&G.lockQuality>.2){
      const r=G.lockedTgt.mesh.position.clone().sub(q),dd=r.length();
      if(dd<1300){const sp=b.v.length();b.v.lerp(r.normalize().multiplyScalar(sp),Math.min(1,dt*(G.diff.bulletAssist||.5)*5+.02));b.v.setLength(sp)}
    }
    let dead=b.life<=0||q.y<H(q.x,q.z);
    if(!dead&&(G.mode=='mission'||G.mode=='freeroam'||G.mode=='basewar'||G.mode=='tutorial')){
      const n=G.tg.filter(t=>t.alive).length;
      hitTarget(q,b.dmg,b.own?b.own.team:-1);
      if(G.tg.filter(t=>t.alive).length<n)dead=true;
    }
    if(!dead)for(const p of G.pl){
      if(p.alive&&p!==b.own&&p.team!==b.own.team&&(q.distanceToSquared(p.mesh.position)<(7*p.def.sc)**2||mid.distanceToSquared(p.mesh.position)<(7*p.def.sc)**2)){
        hit(p,q,b.dmg,b.own);dead=true;break;
      }
    }
    if(dead){b.on=false;b.m.visible=false}
  }

  for(let i=G.missiles.length-1;i>=0;i--){
    const ms=G.missiles[i];
    ms.life-=dt;
    const pos=ms.m.position;
    puff(pos, 0.9, 0xe2e8f0, 0.45, new V(0,0,0));

    if(ms.tgt && ms.tgt.alive){
      const toTgt=ms.tgt.mesh.position.clone().sub(pos);
      const curDir=ms.vel.clone().normalize();
      const desDir=toTgt.normalize();
      const angle=Math.acos(clamp(curDir.dot(desDir),-1,1));
      if(angle < ms.cone){
        curDir.lerp(desDir, clamp(ms.turnRate*dt, 0, 1)).normalize();
        ms.vel.copy(curDir).multiplyScalar(ms.speed);
      } else {
        ms.tgt=null;
      }
    }

    pos.addScaledVector(ms.vel, dt);
    ms.m.lookAt(pos.clone().add(ms.vel));

    let detonated=ms.life<=0 || pos.y<H(pos.x,pos.z);
    if(!detonated){
      for(const p of G.pl){
        if(p.alive && p!==ms.own && p.team!==ms.own.team && pos.distanceToSquared(p.mesh.position)<225){
          boom(pos, 22);
          kill(p, ms.own, 'missile');
          detonated=true;
          break;
        }
      }
    }
    if(detonated){
      if(pos.y<=H(pos.x,pos.z)+2)boom(pos, 18);
      S.remove(ms.m);
      G.missiles.splice(i,1);
    }
  }

  for(let i=G.bombs.length-1;i>=0;i--){
    const b=G.bombs[i];
    b.v.y-=42*dt;b.m.position.addScaledVector(b.v,dt);
    const q=b.m.position;
    if(q.y<H(q.x,q.z)){boom(q,36);hitTarget(q,120,b.own?b.own.team:-1);S.remove(b.m);G.bombs.splice(i,1)}
  }

  if(G.mode=='zone'&&!G.over&&G.zm){
    const c={};
    for(const p of G.pl)if(p.alive&&p.mesh.position.distanceTo(G.zm.position)<520)c[p.team]=(c[p.team]||0)+1;
    const k=Object.keys(c);
    if(k.length==1){G.zt=+k[0];G.sc[k[0]]+=dt*2.5}else if(k.length==0)G.zt=-1;
    G.zm.material.color.setHex(G.zt<0?0xffffff:PAL[G.zt]);
    check();
  }
  for(const f of G.feed)f.l-=dt;
}
