/* ==========================================================================
 * modes/air-race.js
 * Air Race mode: ring course, spawning at checkpoints, race update / ranking and the race AI.
 * Moved as-is from the original index.html (lines 1641-1648, 1944-1953, 1954-1971, 1972-1991). No code was changed.
 * ========================================================================== */

function raceSpawn(p){
  const R=G.race;if(!R)return;const N=R.rings.length;p.rings=p.rings||0;let base,dir;
  if(p.rings>0){const ix=(p.nextRing+N-1)%N;dir=R.rings[ix].n.clone();base=R.rings[ix].pos.clone().addScaledVector(dir,80)}
  else{p.nextRing=0;dir=R.rings[0].n.clone();base=R.rings[0].pos.clone().addScaledVector(dir,-750)}
  const side=new V().crossVectors(dir,new V(0,1,0)).normalize();
  if(p.rings===0){base.addScaledVector(side,((p.idx%4)-1.5)*120);base.y+=Math.floor(p.idx/4)*100}
  p.mesh.position.copy(base);p.mesh.lookAt(base.clone().addScaledVector(dir,-200));p.lastPos=null;p.speed=p.def.min*2.4;p.thr=1;
}
// ===== v17 MODULE: race AI robustness, ship remodel, aircraft detail =====
function buildRaceCourse(){
  const space=curMap==='space',N=12,R={rings:[],meshes:[],cd:4,t:0,dur:150};
  for(let i=0;i<N;i++){const th=i/N*Math.PI*2,rad=(space?3000:2700)+420*Math.sin(2*th+.7),x=Math.cos(th)*rad,z=Math.sin(th)*rad;
    let y;if(space)y=700+800*Math.sin(th*3+.4);
    else{const hm=Math.max(H(x,z),H(x+500,z),H(x-500,z),H(x,z+500),H(x,z-500),H(x+350,z+350),H(x-350,z-350));y=Math.max(hm+250,380+170*Math.sin(th*3+.4))}
    R.rings.push({pos:new V(x,y,z),r:space?190:170})}
  for(let i=0;i<N;i++)R.rings[i].n=R.rings[(i+1)%N].pos.clone().sub(R.rings[(i+N-1)%N].pos).normalize();
  R.rings.forEach(rg=>{const m=new THREE.Mesh(new THREE.TorusGeometry(rg.r,5,10,56),new THREE.MeshBasicMaterial({color:0x2a6f6a,transparent:true,opacity:.7,fog:false}));m.position.copy(rg.pos);m.quaternion.setFromUnitVectors(new V(0,0,1),rg.n);S.add(m);objs.push(m);R.meshes.push(m)});
  return R;
}
function raceUpd(dt){
  const R=G.race;if(!R||G.over||G.mode!=='race')return;
  if(R.cd>0){R.cd-=dt;if(R.cd<=0)msg('GO',1.2);return}
  R.t+=dt;const N=R.rings.length;
  for(const p of G.pl){if(!p.alive)continue;const ring=R.rings[p.nextRing],pos=p.mesh.position;let pass=false,missed=false;
    if(p.lastPos){const d0=p.lastPos.clone().sub(ring.pos).dot(ring.n),d1=pos.clone().sub(ring.pos).dot(ring.n);
      if(d0<0&&d1>=0){const t=d0/(d0-d1),hp=p.lastPos.clone().lerp(pos,t);if(hp.distanceTo(ring.pos)<ring.r)pass=true;else missed=true}}
    if(!p.pl&&pos.distanceTo(ring.pos)<ring.r*.7)pass=true;
    if(pass){p.rings++;p.nextRing=(p.nextRing+1)%N;p.lastRingT=R.t;p.stuckT=0;if(p.pl){msg('CHECKPOINT '+p.rings,.8);SFX.lockTone()}}
    else if(missed&&!p.pl){p.nextRing=(p.nextRing+1)%N;p.stuckT=0}
    if(!p.pl){p.stuckT=(p.stuckT||0)+dt;if(p.stuckT>10){raceSpawn(p);p.stuckT=0}
      if(p.speed<p.def.min*1.15)p.speed=p.def.min*2}
    p.lastPos=pos.clone()}
  const ix=G.P.nextRing;
  R.meshes.forEach((m,i)=>{m.material.color.setHex(i===ix?0x7cff4f:i===(ix+1)%N?0xe8892b:0x2a6f6a);m.material.opacity=i===ix?1:.6});
  if(R.t>=R.dur){const sorted=G.pl.slice().sort((a,b)=>(b.rings||0)-(a.rings||0)||(a.lastRingT||999)-(b.lastRingT||999)),rk=sorted.indexOf(G.P)+1;
    end(rk===1?'VICTORY: FIRST PLACE':'RACE FINISHED: POSITION '+rk+' OF '+G.pl.length)}
}
function raceBrain(p,dt){
  const df=G.diff,R=G.race,m=p.mesh,pos=m.position,i={p:0,r:0,y:0,t:1,fire:false,msl:false,bomb:0};
  inv.copy(m.quaternion).invert();
  const lu=new V(0,1,0).applyQuaternion(inv);
  p.jt=(p.jt||0)-dt;if(p.jt<=0||!p.jit){p.jt=.6;p.jit=new V(rnd(-1,1),rnd(-1,1),rnd(-1,1))}
  const N=R.rings.length,ring=R.rings[p.nextRing],ring2=R.rings[(p.nextRing+1)%N],tp=ring.pos.clone(),dist=tp.distanceTo(pos);
  if(df.apex&&dist<650)tp.lerp(ring2.pos,Math.min(.6,(650-dist)/650*.7));
  tp.addScaledVector(p.jit,(1-df.rpre)*ring.r*.8);
  if(dist<700)tp.addScaledVector(ring.n,Math.min(240,(700-dist)*.45));
  if(!G.space)tp.y=Math.max(tp.y,H(tp.x,tp.z)+130);
  const dn=tp.sub(pos).applyQuaternion(inv).normalize();
  i.r=clamp(dn.x*4.6,-1,1)*Math.max(.75,df.turn);i.p=(dn.z>0?1:clamp(dn.y*5.2,-1,1))*Math.max(.75,df.turn);i.y=clamp(-dn.x*1.2,-.4,.4);
  if(dn.z>0&&Math.abs(dn.x)<.28)i.r=.8;
  const sharp=Math.acos(clamp(-dn.z,-1,1)),want=(df.smart&&sharp>1.1&&dist<500)?.6:df.raceThr;i.t=(want-p.thr)*2;
  if(p.gm>.7)i.p=Math.min(i.p,.5);
  if(!G.space){const gh=H(pos.x,pos.z),pre=pos.y+p.v.y*1.4,gp=Math.max(gh,H(pos.x+p.v.x*1.4,pos.z+p.v.z*1.4));
    if(pos.y<gh+90||pre<gp+70){i.p=Math.max(i.p,.9);if(lu.y<0&&Math.abs(lu.x)<.25)i.r=1;i.t=1}}
  avoidAst(p,i,pos);
  return i;
}
