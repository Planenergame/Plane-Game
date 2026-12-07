/* ==========================================================================
 * world/team-bases.js
 * spawnTeamBases(): puts the two team bases (or carriers / space capitals) into Base War.
 * Moved as-is from the original index.html (lines 1616-1626). No code was changed.
 * ========================================================================== */

function spawnTeamBases(){
  const sea=curMap==='sea',sp=!!G.space,wy=MAPS[curMap].waterY;
  [0,1].forEach(team=>{
    let bx=(team?1:-1)*3400,bz=sea?(team?-300:300):0,g;
    if(sp){g=makeCapital(team,G.fac[team]);g.position.set(bx,700,0);g.rotation.y=team?Math.PI/2:-Math.PI/2}
    else if(sea){g=makeCarrier(team);g.position.set(bx,wy+3,bz);g.rotation.y=team?Math.PI:0}
    else{const L=findLand(bx,bz);bx=L.x;bz=L.z;g=makeBaseCompound(team);g.position.set(bx,H(bx,bz),bz)}
    const hp=sp?9000:sea?7500:5000;
    S.add(g);objs.push(g);G.tg.push({m:g,hp,max:hp,alive:true,team,base:true,rad:sp?190:sea?135:95});
  });
}
