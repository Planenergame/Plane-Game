/* ==========================================================================
 * game/scoring-and-match-rules.js
 * kill(), check() (win conditions) and end().
 * Moved as-is from the original index.html (lines 3816-3831, 3833-3845, 3847-3853). No code was changed.
 * ========================================================================== */

function kill(p,by,why){
  if(!p.alive)return;
  if(G.mode==='race'){p.alive=false;p.mesh.visible=false;boom(p.mesh.position,14);p.rt=2.5;if(p.pl)msg('CRASHED: RESPAWNING AT LAST CHECKPOINT',2);return}
  p.alive=false;p.mesh.visible=false;boom(p.mesh.position,18);p.rt=3.5;
  if(G.lockedTgt===p)G.lockedTgt=null;
  if(by&&by!==p){
    by.k++;
    if(G.mode=='ffa')G.sc[by.idx]=(G.sc[by.idx]||0)+1;
    else if(G.mode=='tdm'||G.mode=='freeroam')G.sc[by.team]=(G.sc[by.team]||0)+1;
  }
  const reasonTxt = why=='collision'?' mid-air collision' : why=='asteroid'?' hit an asteroid' : why=='building'?' hit a building' : why=='water'?' crashed in water' : why=='ground'?' crashed' : ' shot down';
  feed((by&&by!==p?by.name+' ▶ ':'')+p.name+reasonTxt);
  if(G.mode=='mission'&&p.pl){G.lives--;if(G.lives<=0)end('MISSION FAILED')}
  if(p.pl)msg(why=='water'?'CRASHED IN WATER (ONLY PBY CATALINA CAN LAND ON WATER!)':'YOU CRASHED / SHOT DOWN',3.2);
  check();
}
function check(){
  if(G.over || G.mode=='freeroam' || G.mode=='race')return;
  const g=G.mode;
  if(g=='ffa'){
    for(const idx in G.sc){
      if(G.sc[idx]>=10)end(+idx===0?'VICTORY! 10 KILLS!':'DEFEAT: '+G.pl[idx].name+' wins');
    }
  }
  else if(g=='tdm'){if(G.sc[0]>=20)end('VICTORY! ALLIES WIN!');if(G.sc[1]>=20)end('DEFEAT! AXIS WINS!')}
  else if(g=='zone'){if(G.sc[0]>=100)end('VICTORY! AIRSPACE CAPTURED!');if(G.sc[1]>=100)end('DEFEAT! AIRSPACE LOST!')}
  else if(g=='mission'&&G.tg.every(t=>!t.alive))end('MISSION COMPLETE! ALL BASES DESTROYED!');
  else if(g=='basewar'){const my=G.tg.find(t=>t.base&&t.team===0),en=G.tg.find(t=>t.base&&t.team===1);if(en&&!en.alive)end('VICTORY! ENEMY BASE DESTROYED!');else if(my&&!my.alive)end('DEFEAT! YOUR BASE WAS DESTROYED!')}
}
function end(t){
  if(G.over)return;
  G.over=true;msg(t,99);
  setTimeout(()=>{
    cancelLoadingToHangar();
  },4200);
}
