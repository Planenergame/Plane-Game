/* ==========================================================================
 * combat/ground-target-damage.js
 * hitTarget(): damage to bases and ships from bullets and bombs.
 * Moved as-is from the original index.html (lines 4388-4401). No code was changed.
 * ========================================================================== */

function hitTarget(b,dmg,team){
  for(const t of G.tg)if(t.alive){
    if(t.team!==undefined&&t.team===team)continue;
    const q=t.m.position,dx=q.x-b.x,dz=q.z-b.z,rr=t.rad?(dmg>50?t.rad*t.rad:(t.rad*.55)**2):(dmg>50?3400:260);
    if(dx*dx+dz*dz<rr&&b.y<q.y+(t.rad?45:28)){
      t.hp-=(t.base?(dmg>50?dmg*3:dmg*.12):dmg);
      if(t.hp<=0){
        t.alive=false;t.m.visible=false;boom(q,t.rad?40:22);feed(t.base?(t.team===0?'YOUR BASE DESTROYED!':'ENEMY BASE DESTROYED!'):t.ship?'Enemy ship sunk!':'Enemy ground base destroyed!');
        if(t.respawn)setTimeout(()=>{t.hp=35;t.alive=true;t.m.visible=true},6000);
        check();
      }
    }
  }
}
