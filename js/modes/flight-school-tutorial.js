/* ==========================================================================
 * modes/flight-school-tutorial.js
 * Flight School steps (TUT) and tutUpd().
 * Moved as-is from the original index.html (lines 4404-4425, 4427-4435). No code was changed.
 * ========================================================================== */

// Updated Flight School Tutorial (Speed Reduction + Zoom Button Included!)
const TUT=[
  ['THROTTLE: hold R for full power, then hold F to reduce speed (X is the airbrake)',(p,l)=>p.thr>.92 || G.tut.slowedDown],
  ['Hold F until the throttle is below 55%',(p,l)=>G.tut.slowedDown && p.thr<.55],
  ['PITCH: S raises the nose, W lowers it. Holding it too long at low speed causes a stall',(p,l)=>Math.abs(l.p)>.6,.5],
  ['ROLL: A / D. Rudder is blended in automatically while you roll',(p,l)=>Math.abs(l.r)>.6,.4],
  ['PRECISION: hold Left Shift to halve control sensitivity',()=>K.ShiftLeft],
  ['AUTO-LEVEL: hold L to return to level flight',()=>K[KB.level]],
  ['LOOK: hold an arrow key to look left, right or behind',()=>K[KB.lookLeft]||K[KB.lookRight]||K[KB.lookBack]],
  ['ZOOM: hold Z to zoom the view',()=>G.tut.zoomUsed],
  ['CAMERA: press C to cycle Chase, Far, Cockpit and Free Look',()=>G.camN>=1],
  ['RADAR (bottom-left): red is hostile, green is friendly. Press Y to change range',()=>G.tut.radarUsed],
  ['LANDING GEAR: press G to lower or raise it. Land gently on flat ground',()=>G.tut.gearUsed],
  ['GUNS: hold Space. Sustained fire overheats and jams the guns',(p,l)=>l.fire || p.k>0,.3],
  ['TARGET LOCK: T locks a target ahead, Tab cycles through all enemies',()=>G.tut.cycled||!!G.lockedTgt],
  ['MISSILES: press M with a lock to fire a guided missile (some aircraft only)',()=>G.tut.mslUsed],
  ['BOMBS: press V for the bomb sight, then B to bomb the orange base',(p)=>p.bombs<p.def.bombs],
  ['G-FORCE: sustained hard pulls gray out, then black out your vision',()=>true,3.5],
  ['WEATHER: time of day and weather are random; storms raise the sea',()=>true,3.5],
  ['MODES: Destroy the Base, Air Race (rings, 2:30) and the Deep Space map',()=>true,3.5],
  ['MENUS: arrows move, Enter selects, Esc goes back. Hangar: Left/Right rotate, + and - zoom',()=>true,4],
  ['Training complete. Press Esc to return to the hangar.',()=>true,3]
];
function tutUpd(dt){
  if(G.mode!='tutorial'||G.over)return;
  const T=G.tut,s=TUT[T.i];if(!s)return;
  const p=G.P;
  if(s[1](p,G.li||{})){
    T.h+=dt;
    if(T.h>=(s[2]||0)){T.i++;T.h=0;if(T.i>=TUT.length)end('TUTORIAL COMPLETE!')}
  } else T.h=0;
}
