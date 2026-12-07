/* ==========================================================================
 * hud/flight-hud.js
 * hud(): speed, altitude, radar, lock boxes, warnings, scoreboard, kill feed.
 * Moved as-is from the original index.html (lines 4705-4927). No code was changed.
 * ========================================================================== */

function hud(){
  const w=hc.width,h=hc.height;
  c.clearRect(0,0,w,h);
  if(!G.P||(!G.run&&!G.over))return;
  const p=G.P, df=G.diff;

  if(camMode===2 && p.alive)drawCockpitHUD(p, w, h);

  c.font='bold 13px Barlow Condensed,system-ui';c.textAlign='left';c.fillStyle='#fff';
  const proj=(v)=>v.clone().project(cam);
  const mark=(pos,col,lbl,locked)=>{
    const q=proj(pos);
    let x=(q.x*.5+.5)*w,y=(-q.y*.5+.5)*h,fr=q.z<1;
    if(!fr){x=w-x;y=h-y}
    x=clamp(x,24,w-24);y=clamp(y,24,h-24);
    c.strokeStyle=locked?'#00f0ff':col;
    c.fillStyle=locked?'#00f0ff':col;
    c.lineWidth=locked?2.5:1.8;
    c.beginPath();
    if(fr&&x>24&&x<w-24&&y>24&&y<h-24){
      if(locked){c.moveTo(x,y-15);c.lineTo(x+15,y);c.lineTo(x,y+15);c.lineTo(x-15,y);c.closePath()}
      else{c.rect(x-8,y-8,16,16)}
      c.stroke();
      c.font=locked?'bold 12px Barlow Condensed,system-ui':'11px Barlow Condensed,system-ui';
      c.fillText((locked?'[LOCK '+Math.round(G.lockQuality*100)+'%] ':'')+lbl,x+(locked?17:11),y+4);
    } else {
      if(locked){const ang=Math.atan2(y-h/2,x-w/2);c.save();c.translate(x,y);c.rotate(ang);c.beginPath();c.moveTo(14,0);c.lineTo(-8,-9);c.lineTo(-3,0);c.lineTo(-8,9);c.closePath();c.fill();c.restore()}else{c.arc(x,y,4.5,0,7);c.fill()}
      if(locked){c.font='bold 11px Barlow Condensed,system-ui';c.fillText('LOCK',x+9,y+4)}
    }
  };

  for(const lm of activeLandmarks){
    const d=Math.round(lm.pos.distanceTo(p.mesh.position));
    const q=proj(lm.pos);
    if(q.z<1){
      const lx=(q.x*.5+.5)*w, ly=(-q.y*.5+.5)*h;
      if(lx>20&&lx<w-20&&ly>20&&ly<h-20){
        c.strokeStyle=lm.col;c.lineWidth=1.5;
        c.beginPath();c.moveTo(lx,ly-8);c.lineTo(lx+8,ly);c.lineTo(lx,ly+8);c.lineTo(lx-8,ly);c.closePath();c.stroke();
        c.fillStyle=lm.col;c.font='bold 11px Barlow Condensed,system-ui';c.textAlign='center';
        c.fillText('★ '+lm.name+' ('+(d>999?(d/1000).toFixed(1)+'km':d+'m')+')',lx,ly-13);
        c.textAlign='left';
      }
    }
  }

  if(G.mode=='freeroam'){
    for(const ap of AIRPORTS){
      const apPos=new V(ap.x, 38, ap.z);
      const d=Math.round(apPos.distanceTo(p.mesh.position));
      const q=proj(apPos);
      if(q.z<1){
        const ax=(q.x*.5+.5)*w, ay=(-q.y*.5+.5)*h;
        if(ax>20&&ax<w-20&&ay>20&&ay<h-20){
          c.strokeStyle='#34d399';c.lineWidth=1.5;
          c.strokeRect(ax-12,ay-6,24,12);
          c.fillStyle='#34d399';c.font='bold 11px Barlow Condensed,system-ui';c.textAlign='center';
          c.fillText('✈ '+ap.name+' ('+(d>999?(d/1000).toFixed(1)+'km':d+'m')+')',ax,ay-11);
          c.textAlign='left';
        }
      }
    }
  }

  for(const q of G.pl)if(q.alive&&q!==p)mark(q.mesh.position,q.team===p.team?'#4ade80':'#f87171',q.name+' · '+Math.round(q.mesh.position.distanceTo(p.mesh.position))+'m',G.lockedTgt===q);
  for(const t of G.tg)if(t.alive)mark(t.m.position,t.base?(t.team===p.team?'#4ade80':'#f87171'):'#fb923c',(t.base?(t.team===p.team?'YOUR BASE ':'ENEMY BASE '):t.ship?'SHIP ':'BASE ')+Math.round(t.m.position.distanceTo(p.mesh.position))+'m');
  if(G.zm)mark(G.zm.position,'#00f0ff','AIRSPACE ZONE');

  const cx=w/2,cy=h/2;
  if(!G.lockedTgt && camMode!=2 && df.lockCone < 1.5){
    const coneRadius = Math.min(w,h) * (df.lockCone * 0.36);
    c.strokeStyle='rgba(0,240,255,0.22)';c.lineWidth=1.5;
    c.beginPath();c.arc(cx,cy,coneRadius,0,7);c.stroke();
  }

  if(crosshair.style==='classic'){
    drawCrosshair(cx,cy,true);
    if(camMode!=2){
      const f=proj(p.mesh.position.clone().addScaledVector(new V(0,0,-1).applyQuaternion(p.mesh.quaternion),500));
      if(f.z<1)drawCrosshair((f.x*.5+.5)*w,(-f.y*.5+.5)*h,false);
    }
  } else {
    if(camMode==2)drawCrosshair(cx,cy,false);
    else{
      const f=proj(p.mesh.position.clone().addScaledVector(new V(0,0,-1).applyQuaternion(p.mesh.quaternion),500));
      if(f.z<1)drawCrosshair((f.x*.5+.5)*w,(-f.y*.5+.5)*h,false);
    }
  }

  if(p.alive && G.ccip){
    const bq=proj(G.ccip.pos);
    if(bq.z<1){
      const bx=(bq.x*.5+.5)*w, by=(-bq.y*.5+.5)*h;
      const bCol = G.ccip.onTarget ? '#4ade80' : '#fb923c';
      c.strokeStyle=bCol;c.fillStyle=bCol;c.lineWidth=2.2;
      c.setLineDash([5,5]);
      c.beginPath();c.moveTo(cx,cy);c.lineTo(bx,by);c.stroke();
      c.setLineDash([]);
      c.beginPath();c.arc(bx,by,18,0,Math.PI*2);
      c.moveTo(bx-26,by);c.lineTo(bx-10,by);c.moveTo(bx+10,by);c.lineTo(bx+26,by);
      c.moveTo(bx,by-26);c.lineTo(bx,by-10);c.moveTo(bx,by+10);c.lineTo(bx,by+26);
      c.stroke();
      c.textAlign='center';c.font='bold 11px Barlow Condensed,system-ui';
      c.fillText(G.ccip.onTarget?'BOMB ON TARGET [B]':'BOMB IMPACT',bx,by+34);
      c.textAlign='left';
    }
  }

  if(p.alive&&G.lk){
    const lk=G.lk,q1=proj(lk.pt),q2=proj(lk.q.mesh.position);
    if(q1.z<1&&q2.z<1){
      const x=(q1.x*.5+.5)*w,y=(-q1.y*.5+.5)*h,x2=(q2.x*.5+.5)*w,y2=(-q2.y*.5+.5)*h;
      c.strokeStyle=lk.ok?'#4ade80':G.lockedTgt?'#00f0ff':'#facc15';
      c.lineWidth=2;c.setLineDash([4,4]);c.beginPath();c.moveTo(x2,y2);c.lineTo(x,y);c.stroke();c.setLineDash([]);
      c.beginPath();c.arc(x,y,12,0,7);
      c.moveTo(x-20,y);c.lineTo(x-8,y);c.moveTo(x+8,y);c.lineTo(x+20,y);
      c.moveTo(x,y-20);c.lineTo(x,y-8);c.moveTo(x,y+8);c.lineTo(x,y+20);
      c.stroke();
      c.fillStyle=c.strokeStyle;c.textAlign='center';c.font='bold 11px Barlow Condensed,system-ui';
      c.fillText(lk.ok?'IN SIGHTS - FIRE!':G.lockedTgt?'AUTO-TRACKING':'LEAD',x,y+34);
    }
  }

  if(G.mode=='tutorial'&&!G.over){
    const s=TUT[G.tut.i];
    if(s){
      c.textAlign='center';c.fillStyle='rgba(9,17,30,.84)';c.fillRect(cx0()-330,48,660,60);
      c.strokeStyle='#ffb020';c.lineWidth=1.5;c.strokeRect(cx0()-330,48,660,60);
      c.fillStyle='#ffb020';c.font='bold 14px Barlow Condensed,system-ui';c.fillText('FLIGHT SCHOOL '+(G.tut.i+1)+'/'+TUT.length+'   (Press N to skip)',cx0(),70);
      c.fillStyle='#fff';c.font='14px Barlow Condensed,system-ui';c.fillText(s[0],cx0(),95);
    }
  }

  drawRadar(p,w,h);
  const fw=new V(0,0,-1).applyQuaternion(p.mesh.quaternion),fl=Math.hypot(fw.x,fw.z)||1,fx=fw.x/fl,fz=fw.z/fl;

  c.textAlign='center';c.fillStyle='#fff';c.font='bold 17px Barlow Condensed,system-ui';
  c.fillText(Math.round(p.speed*3.6)+' km/h   ·   ALT '+Math.round(p.mesh.position.y)+' m   ·   THR '+Math.round(p.thr*100)+'%',cx,h-22);

  const gx=cx-95,gy=h-60;
  c.fillStyle='rgba(9,17,30,.68)';c.fillRect(gx,gy,190,12);
  const gv=clamp((p.G+3)/13,0,1);
  c.fillStyle=p.unconscious>0?'#ef4444':p.G>9.4?'#fb923c':p.G<-4.4?'#f87171':'#4ade80';
  c.fillRect(gx,gy,190*gv,12);
  c.fillStyle='#e2e8f0';c.font='11px Barlow Condensed,system-ui';
  const strainPct = Math.round(p.gStrain*100);
  c.fillText('G-LOAD: '+p.G.toFixed(1)+'G'+(p.unconscious>0?' (FAINTED!)':strainPct>15?' (G-STRAIN '+strainPct+'%)':''),cx,gy-5);

  const mslStatus = p.def.missiles>0 ? 'MSL: '+p.missiles+' [M]  ·  ' : '';
  const gearStatus = p.def.space ? '' : p.def.canWaterLand ? 'AMPHIBIOUS HULL (WATER READY)' : ('GEAR: '+(p.gearDown?'DOWN [G]':'UP [G]'));
  c.fillText(mslStatus+(G.space?'':'BOMBS: '+p.bombs+' [B]  ·  ')+gearStatus,cx,gy-21);
  {const hv2=p.heat||0,jm=p.jam>0;c.fillStyle='rgba(16,19,22,.8)';c.fillRect(cx+110,gy,70,10);c.fillStyle=jm?'#ef4444':hv2>.7?'#f59e0b':'#9ca3af';c.fillRect(cx+112,gy+2,66*(jm?1:hv2),6);c.fillStyle='#9ca3af';c.font='10px Barlow Condensed,system-ui';c.textAlign='left';c.fillText(jm?'JAMMED':'GUN',cx+110,gy-3);c.textAlign='center'}

  const dx0=w-150,dy0=h-126,pt=p.parts,d=p.def,fr=[pt.wl/d.wh,pt.e/d.eh,pt.wr/d.wh,pt.t/d.th,pt.f/d.fh];
  const col=f=>f<=0?'#1e293b':f<.35?'#ef4444':f<.7?'#f59e0b':'#22c55e',box=(x,y,ww,hh,f)=>{c.fillStyle=col(f);c.fillRect(dx0+x,dy0+y,ww,hh)};
  box(0,36,50,15,fr[0]);box(100,36,50,15,fr[2]);box(60,0,30,34,fr[1]);box(60,36,30,40,fr[4]);box(55,80,40,12,fr[3]);
  c.fillStyle='#cbd5e1';c.font='bold 10px Barlow Condensed,system-ui';c.fillText('AIRFRAME',dx0+75,dy0-6);
  c.textAlign='left';c.fillText('FUEL '+(G.mode=='freeroam'?'∞':Math.max(0,Math.round(p.fuel))+'%'),dx0+98,dy0+20);

  c.textAlign='center';c.font='bold 19px Barlow Condensed,system-ui';let wy=G.mode=='tutorial'?128:88;
  const wn=(t)=>{c.fillStyle='#f87171';c.fillText('⚠ '+t,cx,wy);wy+=25};
  if(p.alive){
    if(p.fire)wn('ENGINE FIRE');
    if(p.leak>0)wn('FUEL LEAK');
    if(p.stalled)wn('AERODYNAMIC STALL! EASE STICK / ADD THROTTLE [R]');
    if(!p.landed && p.mesh.position.y<H(p.mesh.position.x,p.mesh.position.z)+110 && p.v.y<-15 && !p.gearDown && !p.def.canWaterLand)wn('PULL UP / DEPLOY GEAR [G]');
    if(p.fuel<=0)wn('FUEL DEPLETED');
    if(Math.abs(p.mesh.position.x)>worldLim()-700||Math.abs(p.mesh.position.z)>worldLim()-700)wn('RETURN TO AIRSPACE');
  }

  c.textAlign='right';c.fillStyle='#fff';c.font='bold 16px Barlow Condensed,system-ui';let st='';const S0=G.sc;
  if(G.mode=='ffa'){const top=Math.max(...Object.values(S0));st='KILLS: '+S0[0]+' / 10   (Leader: '+top+')'}
  else if(G.mode=='tdm')st='ALLIES '+S0[0]+'  —  AXIS '+S0[1]+'   (Target: 20)';
  else if(G.mode=='zone')st='ALLIES '+Math.floor(S0[0])+'  —  AXIS '+Math.floor(S0[1])+'   (100%)';
  else if(G.mode=='tutorial')st='FLIGHT SCHOOL';
  else if(G.mode=='basewar')st='DESTROY THE BASE  ·  7 vs 7';
  else if(G.mode=='race')st='AIR RACE';
  else if(G.mode=='freeroam')st='FREE WORLD ROAM · KILLS: '+S0[0];
  else st='ENEMY BASES: '+G.tg.filter(t=>t.alive).length+'   ·   LIVES: '+Math.max(0,G.lives);
  c.fillText(st,w-20,30);
  if(G.mode==='race'&&G.race){const R=G.race,sorted=G.pl.slice().sort((a,b)=>(b.rings||0)-(a.rings||0)||(a.lastRingT||999)-(b.lastRingT||999)),pos=sorted.indexOf(p)+1,left=Math.max(0,R.dur-R.t);
    c.textAlign='center';c.fillStyle='#fff';c.font='bold 34px Barlow Condensed,system-ui';c.fillText(Math.floor(left/60)+':'+String(Math.floor(left%60)).padStart(2,'0'),w/2,46);
    c.font='bold 15px Barlow Condensed,system-ui';c.fillStyle='#e8892b';c.fillText('POSITION '+pos+'/'+G.pl.length+'   RINGS '+(p.rings||0),w/2,68);
    if(R.cd>0){c.font='bold 120px Barlow Condensed,system-ui';c.fillStyle='rgba(255,255,255,.9)';c.fillText(Math.ceil(R.cd),w/2,h/2)}
    c.textAlign='right';c.font='bold 13px Barlow Condensed,system-ui';sorted.slice(0,5).forEach((q,k)=>{c.fillStyle=q.pl?'#e8892b':'#cbd5e1';c.fillText((k+1)+'. '+q.name+'   '+(q.rings||0),w-20,52+k*17)});
    const nr=R.rings[p.nextRing];mark(nr.pos,'#7cff4f','RING '+Math.round(nr.pos.distanceTo(p.mesh.position))+'m')}
  if(G.mode==='basewar'){const bars=[[0,'YOUR BASE','#4ade80'],[1,'ENEMY BASE','#f87171']];bars.forEach(([tm,lb,col],k)=>{const t=G.tg.find(q=>q.base&&q.team===tm);if(!t)return;const bx=w/2-210+k*220,by=52,f=Math.max(0,t.hp)/t.max;
    c.fillStyle='rgba(16,19,22,.85)';c.fillRect(bx,by,200,16);c.fillStyle=col;c.fillRect(bx+2,by+2,196*f,12);c.strokeStyle='#e8892b';c.lineWidth=1;c.strokeRect(bx,by,200,16);c.fillStyle='#fff';c.textAlign='center';c.font='bold 11px Barlow Condensed,system-ui';c.fillText(lb+' '+Math.round(f*100)+'%',bx+100,by+12);c.textAlign='right'})}
  c.font='12px Barlow Condensed,system-ui';c.fillStyle='#cbd5e1';
  G.feed.forEach((f,i)=>c.fillText(f.t,w-20,52+i*18));

  c.textAlign='left';c.fillStyle='#e2e8f0';c.font='bold 12px Barlow Condensed,system-ui';
  c.fillText('['+['Chase','Far','Cockpit','Free'][camMode]+']',20,26);
  c.fillStyle=G.lockedTgt?'#00f0ff':'#94a3b8';
  c.fillText(G.lockedTgt?'LOCK  '+G.lockedTgt.name:'',20,45);

  if(!p.alive){
    c.textAlign='center';c.font='bold 22px Barlow Condensed,system-ui';c.fillStyle='#fff';
    c.fillText(G.mode=='mission'&&G.lives<=0?'':'Respawning in '+Math.max(0,Math.ceil(p.rt))+'s...',cx,cy-60);
  }
  if(toastT>0){
    c.textAlign='center';c.font='bold 24px Barlow Condensed,system-ui';c.fillStyle='#fbbf24';
    c.fillText(toast,cx,cy-125);
  }

  const m=Math.min(w,h);
  if(p.unconscious>0){
    c.fillStyle='rgba(0,0,0,0.94)';
    c.fillRect(0,0,w,h);
    c.textAlign='center';c.fillStyle='#ff4d4d';c.font='bold 32px Barlow Condensed,system-ui';
    c.fillText('G-LOC — PILOT UNCONSCIOUS',cx,cy-15);
    c.fillStyle='#cbd5e1';c.font='16px Barlow Condensed,system-ui';
    c.fillText('Recovering controls in '+p.unconscious.toFixed(1)+'s...',cx,cy+20);
  } else {
    if(p.gm>.02){
      const g=c.createRadialGradient(cx,cy,m*(.65-.55*p.gm),cx,cy,m*.85);
      g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,'+Math.min(1,p.gm*1.3)+')');
      c.fillStyle=g;c.fillRect(0,0,w,h);
      if(p.gm>.75){c.fillStyle='rgba(0,0,0,'+(p.gm-.75)*3.5+')';c.fillRect(0,0,w,h)}
    }
    if(p.gr>.02){c.fillStyle='rgba(200,0,0,'+p.gr*.65+')';c.fillRect(0,0,w,h)}
  }
}
