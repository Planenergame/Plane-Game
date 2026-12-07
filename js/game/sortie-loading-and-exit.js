/* ==========================================================================
 * game/sortie-loading-and-exit.js
 * Loading screen, watchdog, return-to-hangar and launchWithLoading().
 * Moved as-is from the original index.html (lines 3649-3649, 3651-3663, 3665-3665, 3666-3669, 3670-3670, 3672-3713). No code was changed.
 * ========================================================================== */

let loadWatchdog=null, loadInterval=null, exitPaused=false;
function cancelLoadingToHangar(){
  if(loadWatchdog){clearTimeout(loadWatchdog);loadWatchdog=null}
  if(loadInterval){clearInterval(loadInterval);loadInterval=null}
  G.run=false;
  SFX.updateEngine(false,0,0);
  $('loading-screen').style.display='none';
  $('exit-modal').style.display='none';
  $('settings-modal').style.display='none';
  $('hud-zoom-btn').style.display='none';
  exitPaused=false;
  showScreen('hangar');
  rebuildPreview();
}
$('load-quit').onclick=cancelLoadingToHangar;
$('exit-cancel').onclick=()=>{
  exitPaused=false;
  $('exit-modal').style.display='none';
};
$('exit-confirm').onclick=cancelLoadingToHangar;
function launchWithLoading(){
  showScreen('none');
  SFX.init();
  SFX.uiClick();
  const ls=$('loading-screen'), bar=$('load-bar'), st=$('load-status'), warn=$('load-warn'), qbtn=$('load-quit');
  ls.style.display='flex';
  bar.style.width='15%';
  st.textContent='Loading '+(DEF[selectedPlane]?.n || 'Aircraft')+' & Realistic World...';
  warn.style.display='none';
  qbtn.style.display='none';

  let prog=15;
  if(loadInterval)clearInterval(loadInterval);
  if(loadWatchdog)clearTimeout(loadWatchdog);

  loadInterval=setInterval(()=>{
    prog=Math.min(90, prog+rnd(16,28));
    bar.style.width=prog+'%';
  },100);

  loadWatchdog=setTimeout(()=>{
    warn.style.display='block';
    qbtn.style.display='inline-block';
    st.textContent='Loading stalled or taking too long...';
  },4500);

  setTimeout(()=>{
    try{
      start();
      bar.style.width='100%';
      st.textContent='Cleared for takeoff!';
      clearInterval(loadInterval);
      clearTimeout(loadWatchdog);
      setTimeout(()=>{ls.style.display='none'},180);
    }catch(err){
      clearInterval(loadInterval);
      st.textContent='Error loading mission: '+(err&&err.message?err.message:'Unknown error');
      warn.style.display='block';
      qbtn.style.display='inline-block';
    }
  },320);
}
