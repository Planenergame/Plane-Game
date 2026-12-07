/* ==========================================================================
 * game/aircraft-spawning.js
 * reset() (spawn / respawn), mk() (create an aircraft) and cleanup().
 * Moved as-is from the original index.html (lines 3596-3616, 3618-3640, 3642-3647). No code was changed.
 * ========================================================================== */

function reset(p){
  const d=p.def;
  p.parts={e:d.eh,wl:d.wh,wr:d.wh,t:d.th,f:d.fh};
  p.fuel=100;p.leak=0;p.fire=false;p.speed=Math.max(d.min*1.85, d.spd*0.68);p.thr=.75;
  p.bombs=d.bombs;p.missiles=d.missiles;
  p.gearDown=false;p.gearAnim=0;p.landed=false;p.waterLanded=false;
  p.G=1;p.gm=0;p.gr=0;p.gStrain=0;p.unconscious=0;
  p.stallTimer=0;p.stalled=false;
  p.alive=true;p.cool=0;p.mslCool=0;
  p.tgt=null;p.tt=0;p.evadeT=0;p.evadeDir=1;p.maneuver='pursue';
  ['wl','wr','t','t2'].forEach(n=>{const o=p.mesh.getObjectByName(n);if(o)o.visible=true});
  p.mesh.visible=true;
  const a=G.mode=='ffa'?Math.PI*2*p.idx/8:(p.team?Math.PI:0),alt=rnd(620,820);
  let x,z;
  if(G.mode=='ffa' || G.mode=='freeroam'){x=Math.cos(a)*2600;z=Math.sin(a)*2600}
  else{x=(p.team?1:-1)*2400;z=(p.slot-1.5)*360}
  p.mesh.position.set(x,alt,z);
  p.mesh.lookAt(x*2,alt,z*2);
  if(G.mode==='race'&&G.race)raceSpawn(p);
  p.invuln=2.5;
}
function mk(t,team,idx,slot,pl){
  const d0=DEF[t] || DEF.tomcat,d=G.mode==='race'&&!d0.space?Object.assign({},d0,{spd:d0.spd*2.4*(pl?1:({Easy:.92,Medium:1,Hard:1.06,Ace:1.1}[G.dname]||1)),min:d0.min*1.8}):d0;
  const m=pl ? model(d,customMain,customTrim,customPattern,selectedDesign,selectedInsignia) : model(d,PAL[team%8],0xffffff,'#94a3b8','stripes');
  S.add(m);
  const p={
    def:d,team,idx,slot,pl,mesh:m,v:new V,k:0,rt:0,
    name:pl?'You':d.n.split(' ')[0]+' #'+(idx+1),
    ps:{p:0,r:0,y:0},props:[],jets:[],gearObj:null,
    pilotObj:null,canopyObj:null,cpStick:null,cpThrottle:null
  };
  m.traverse(o=>{
    if(o.name.startsWith('prop'))p.props.push(o);
    if(o.name==='jet')p.jets.push(o);
    if(o.name==='gear')p.gearObj=o;
    if(o.name==='pilot_body')p.pilotObj=o;
    if(o.name==='outer_canopy')p.canopyObj=o;
    if(o.name==='cp_stick')p.cpStick=o;
    if(o.name==='cp_throttle')p.cpThrottle=o;
  });
  reset(p);
  G.pl.push(p);
  return p;
}
function cleanup(){
  G.pl&&G.pl.forEach(p=>S.remove(p.mesh));
  G.missiles&&G.missiles.forEach(ms=>S.remove(ms.m));
  objs.splice(0).forEach(o=>S.remove(o));
  bl.forEach(b=>{b.on=false;b.m.visible=false});
}
