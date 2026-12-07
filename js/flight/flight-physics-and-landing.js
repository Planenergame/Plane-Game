/* ==========================================================================
 * flight/flight-physics-and-landing.js
 * step(): the flight model - control, speed, stall, G-forces, landing, crashes, fuel, guns, bombs.
 * Moved as-is from the original index.html (lines 4185-4386). No code was changed.
 * ========================================================================== */

function step(p,i,dt){
  const d=p.def,P=p.parts,m=p.mesh;
  p.props.forEach(o=>o.rotation.z+=dt*48*(P.e>0&&p.fuel>0?1:.1));
  p.jets.forEach(o=>{
    const active=(P.e>0&&p.fuel>0);
    o.visible=active;
    if(active)o.scale.set(1,1,0.7+p.thr*0.95+rnd(-.08,.08));
  });

  // Animate 3D Cockpit Stick & Throttle Lever
  if(p.cpStick){
    p.cpStick.rotation.x = i.p * 0.35;
    p.cpStick.rotation.z = -i.r * 0.35;
  }
  if(p.cpThrottle){
    p.cpThrottle.rotation.x = -0.35 + p.thr * 0.7;
  }

  // Smooth Retractable Landing Gear Animation
  const targetGear = p.gearDown ? 1 : 0;
  p.gearAnim += (targetGear - p.gearAnim)*Math.min(1, dt*4.5);
  if(p.gearObj){
    p.gearObj.visible = p.gearAnim > 0.04;
    p.gearObj.scale.y = Math.max(0.01, p.gearAnim);
  }

  // Pilot Fainting / G-LOC Recovery
  if(p.unconscious>0){
    p.unconscious=Math.max(0, p.unconscious-dt);
    i={p:0,r:0,y:0,t:0,fire:false,bomb:0,msl:0};
    if(p.unconscious===0 && p.pl)msg('REGAINED CONSCIOUSNESS!',1.5);
  }

  const wl=clamp(P.wl/d.wh,0,1),wr=clamp(P.wr/d.wh,0,1),tl=clamp(P.t/d.th,0,1),lift=(wl+wr)/2;
  p.thr=clamp(p.thr+(i.t||0)*dt*.55,0,1);
  const eng=(P.e>0&&p.fuel>0)?.35+.65*clamp(P.e/d.eh,0,1):0;

  // Aerodynamic Stall when making TOO MUCH effort (extreme sustained pitch / high AoA at low speed)
  const highEffort = !p.landed && Math.abs(i.p) > 0.94 && (p.speed < d.spd * 0.56 || p.G > 8.6);
  if(highEffort){
    p.stallTimer = Math.min(3.5, p.stallTimer + dt);
  } else {
    p.stallTimer = Math.max(0, p.stallTimer - dt*1.4);
  }
  const speedStall = !p.landed && p.speed < d.min * 0.85;
  p.stalled = speedStall || p.stallTimer > 1.65;

  const ctl=(p.unconscious>0) ? 0 : (p.stalled ? 0.32 : (p.gm>.88 ? .45 : 1));
  const pa=d.pitch*(.4+.6*tl)*ctl*(.4+.6*lift);
  const ra=d.roll*ctl*(.3+.7*lift);
  const ya=d.yaw*(.4+.6*tl)*ctl;
  const bias=(wl-wr)*1.3;

  const driftP = p.unconscious>0 ? -0.18*dt : (p.stalled ? -0.42*dt : i.p*pa*dt);
  const driftR = p.unconscious>0 ? 0.25*dt : (i.r*ra+bias + (p.stalled ? Math.sin(G.time*9)*0.35 : 0))*dt;
  tmpQ.setFromEuler(new THREE.Euler(driftP, i.y*ya*dt, -driftR));
  m.quaternion.multiply(tmpQ).normalize();

  const fw=new V(0,0,-1).applyQuaternion(m.quaternion);
  const gearDrag = p.gearDown ? 0.84 : 1.0;
  const effortDrag = Math.abs(i.p) > 0.85 ? 0.90 : 1.0;
  const tg=eng?(d.min*.55+(d.spd*gearDrag*effortDrag-d.min*.55)*p.thr)*(.6+.4*eng):0;
  p.speed=clamp(p.speed+(tg-p.speed)*dt*(p.landed?0.06:(d.accel||0.42))-fw.y*dt*(G.space?0:32), p.landed?0:12, d.spd*1.55);

  if(p.pl)SFX.updateEngine(true, p.thr, p.speed/d.spd);

  if((SETTINGS.gfx==='high' || SETTINGS.gfx==='ultra') && Math.abs(p.G)>2.8 && Math.random()<0.65){
    for(const sx of[-d.span*d.sc, d.span*d.sc]){
      const tipPos=new V(sx,0,1.2).applyQuaternion(m.quaternion).add(m.position);
      puff(tipPos, 0.35, 0xffffff, 0.32, new V(0,0,0));
    }
  }

  const sink=p.landed ? 0 : Math.max(0,(d.min*0.85-p.speed)/(d.min*0.85)) + (p.stallTimer>1.65 ? 0.45 : 0);
  if(sink>0)m.rotateX(-sink*.7*dt);

  // Extreme G-Force Fainting (Requires sustained extreme G-force for a long time — never triggers easily!)
  const Gr=p.landed ? 1 : 1+i.p*pa*p.speed/9.8*.16*(p.def.spd0/p.def.spd);
  p.G+=(Gr-p.G)*Math.min(1,dt*4.5);

  if(p.G > 9.4){
    p.gStrain = Math.min(1.0, p.gStrain + (p.G - 9.4) * 0.048 * dt);
  } else if(p.G < -4.4){
    p.gStrain = Math.min(1.0, p.gStrain + (-4.4 - p.G) * 0.065 * dt);
  } else {
    p.gStrain = Math.max(0, p.gStrain - 0.18 * dt);
  }
  p.gm = p.G > 0 ? p.gStrain : 0;
  p.gr = p.G < 0 ? p.gStrain : 0;

  if(p.gStrain >= 1.0 && p.unconscious <= 0 && p.pl && !G.space){
    p.unconscious = 3.8;
    p.gStrain = 0.72;
    if(p.pl)msg('G-LOC! PILOT FAINTED FROM SUSTAINED EXTREME G-FORCE!',3.2);
  }

  m.position.addScaledVector(fw,p.speed*dt);
  if(!p.landed)m.position.y-=((1-lift)*28+sink*18)*dt;
  p.v.copy(fw).multiplyScalar(p.speed);

  m.position.x=clamp(m.position.x,-worldLim(),worldLim());
  m.position.z=clamp(m.position.z,-worldLim(),worldLim());
  m.position.y=G.space?clamp(m.position.y,-6000,6000):Math.min(m.position.y,3200);

  // Landing Physics: Ground with Gear Down OR Water ONLY for the Special PBY-5A Catalina Seaplane!
  const rawH = MAPS[curMap].h(m.position.x, m.position.z);
  const waterY = MAPS[curMap].waterY;
  const gH = Math.max(waterY, rawH);
  const wheelClearance = d.canWaterLand ? 1.45*d.sc : (p.gearDown ? 1.85*d.sc : 1.2*d.sc);

  if(m.position.y <= gH + wheelClearance){
    const upVec = new V(0,1,0).applyQuaternion(m.quaternion);
    const onWater = rawH <= waterY + 0.3 && !(ENVNOW.W&&ENVNOW.W.ice);

    if(onWater){
      // ONLY the special amphibious seaplane can land on water!
      const safeWaterTouchdown = !!d.canWaterLand && upVec.y > 0.82 && p.speed < d.min*2.1 && p.v.y > -24;
      if(safeWaterTouchdown){
        m.position.y = waterY + wheelClearance;
        p.landed = true;
        p.waterLanded = true;
        const eul = new THREE.Euler().setFromQuaternion(m.quaternion, 'YXZ');
        eul.x = Math.max(0, eul.x * 0.85);
        eul.z *= 0.85;
        m.quaternion.setFromEuler(eul);
        if(p.thr < 0.25)p.speed = Math.max(0, p.speed - 18*dt);
        if(p.speed > 10 && Math.random()<0.6){
          puff(new V(m.position.x, waterY+0.5, m.position.z), 1.6, 0xe0f2fe, 0.45, new V(0,2,0));
        }
        if(p.speed > d.min*1.12 && i.p > 0.2){p.landed=false;p.waterLanded=false;}
      } else {
        kill(p,null,'water');
        return;
      }
    } else {
      const safeLandTouchdown = (p.gearDown||(d.canWaterLand&&ENVNOW.W&&ENVNOW.W.ice)) && upVec.y > 0.85 && p.speed < d.min*1.95 && p.v.y > -22;
      if(safeLandTouchdown){
        m.position.y = gH + wheelClearance;
        p.landed = true;
        p.waterLanded = false;
        const eul = new THREE.Euler().setFromQuaternion(m.quaternion, 'YXZ');
        eul.x = Math.max(0, eul.x * 0.85);
        eul.z *= 0.85;
        m.quaternion.setFromEuler(eul);
        if(p.thr < 0.25)p.speed = Math.max(0, p.speed - 24*dt);
        if(airportHeight(m.position.x, m.position.z)!==null && p.speed < 8){
          p.fuel=100;p.bombs=d.bombs;p.missiles=d.missiles;
          p.parts={e:d.eh,wl:d.wh,wr:d.wh,t:d.th,f:d.fh};
        }
        if(p.speed > d.min*1.15 && i.p > 0.2)p.landed=false;
      } else {
        kill(p,null,'ground');
        return;
      }
    }
  } else {
    p.landed = false;
    p.waterLanded = false;
  }

  for(const b of cityColliders){
    if(m.position.y < b.topY + 2.0 && Math.abs(m.position.x - b.x) < b.hw + 2.2 && Math.abs(m.position.z - b.z) < b.hd + 2.2){
      kill(p,null,'building');
      return;
    }
  }

  if(G.mode!='freeroam')p.fuel-=(.16+p.leak)*dt;
  if(p.fire){
    P.f-=5*dt;
    puff(m.position,2.2,0x222222,1.2,new V(0,3,0));
    if(P.f<=0)kill(p,null,'fire');
  } else if(p.leak>0&&Math.random()<dt*8){
    puff(m.position,.8,0xcccc88,.8);
  }

  p.invuln=Math.max(0,(p.invuln||0)-dt);
  if(G.mode==='race'){i.fire=false;i.msl=false;i.bomb=0}
  if(G.space)i.bomb=0;
  if(p.pl){
    if(p.jam>0){p.jam-=dt;i.fire=false;if(p.jam<=0)msg('GUN READY',1)}
    else if(i.fire){p.heat=(p.heat||0)+dt/9;if(p.heat>=1){p.jam=3.5;p.heat=.45;i.fire=false;msg('GUN JAMMED',2.2)}}
    else p.heat=Math.max(0,(p.heat||0)-dt*.4);
  }
  p.cool-=dt;
  p.mslCool-=dt;
  if(i.fire&&p.cool<=0&&p.unconscious<=0){
    p.cool=d.rate;
    const assist = (p.pl && G.lockedTgt && G.lk) ? G.diff.bulletAssist * G.lockQuality : 0;
    fire(p, p.pl?.006:G.diff.spread, p.pl&&G.lk?G.lk.dir:null, assist);
  }
  if(i.msl && p.missiles>0 && p.mslCool<=0 && p.unconscious<=0){
    fireGuidedMissile(p);
  }
  if(i.bomb&&p.bombs>0&&p.unconscious<=0){
    p.bombs--;
    if(p.pl)SFX.bombDrop();
    const b=new THREE.Mesh(pg,new THREE.MeshStandardMaterial({color:0x1e293b}));
    b.scale.set(1.1,1.1,2.2);b.position.copy(m.position);b.position.y-=2.2;
    S.add(b);G.bombs.push({m:b,v:p.v.clone(),own:p});
  }
}
