/* ==========================================================================
 * controls/keyboard-and-gamepad.js
 * Key state K, keydown / keyup handlers (lock, gear, missile, bomb, zoom, camera, Esc pause).
 * Moved as-is from the original index.html (lines 4032-4032, 4033-4087, 4088-4088). No code was changed.
 * ========================================================================== */

const K={},gpE={};
addEventListener('keydown',e=>{
  K[e.code]=1;
  if(e.repeat)return;
  if(e.code==KB.lock&&G.run&&!exitPaused&&G.P&&G.P.alive&&G.P.unconscious<=0){
    if(G.lockedTgt){
      G.lockedTgt=null;
      G.lockQuality=0;
      msg('RADAR UNLOCKED',1);
    } else {
      const t=pick(G.P,true);
      if(t){
        G.lockedTgt=t;
        G.lockQuality=0.65;
        SFX.lockTone();
        msg('TARGET LOCKED: '+t.name,1.2);
      } else {
        msg('NO TARGET IN RADAR CONE',1.2);
      }
    }
  }
  if(e.code==KB.gear&&G.run&&!exitPaused&&G.P&&G.P.alive){
    G.P.gearDown=!G.P.gearDown;
    if(G.tut)G.tut.gearUsed=true;
    SFX.gearWhir();
    msg(G.P.gearDown?'LANDING GEAR: DEPLOYED (READY TO LAND)':'LANDING GEAR: RETRACTED',1.4);
  }
  if(e.code==KB.missile&&G.run&&!exitPaused&&G.P&&G.P.alive){
    if(G.P.def.missiles<=0)msg('THIS AIRCRAFT HAS NO GUIDED MISSILES',1.4);
    else if(G.P.missiles<=0)msg('OUT OF GUIDED MISSILES',1.2);
    else mslReq=1;
  }
  if(e.code==KB.bombsight&&G.run&&!exitPaused){
    bombSightOn=!bombSightOn;
    SFX.uiClick();
    msg(bombSightOn?'CCIP BOMB SIGHT: ON':'CCIP BOMB SIGHT: OFF',1.2);
  }
  if(e.code==KB.zoom&&G.run&&!exitPaused){
    toggleZoom();
  }
  if(e.code==KB.camera&&!exitPaused){camMode=(camMode+1)%4;G.camN=(G.camN||0)+1;SFX.uiClick()}
  if(e.code=='KeyN'&&G.tut&&!exitPaused)G.tut.i++;
  if(e.code==KB.bomb&&!exitPaused)bombReq=1;
  if(e.code=='Escape'){
    if($('settings-modal').style.display==='flex'){
      $('settings-modal').style.display='none';
      return;
    }
    if(G.run){
      exitPaused=!exitPaused;
      $('exit-modal').style.display=exitPaused?'flex':'none';
      if(exitPaused)SFX.updateEngine(false,0,0);
    }
  }
  if(e.code.startsWith('Arrow')||e.code==KB.fire)e.preventDefault();
});
addEventListener('keyup',e=>K[e.code]=0);
