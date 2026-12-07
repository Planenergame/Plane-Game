/* ==========================================================================
 * ui/settings-menu.js
 * Settings modal wiring: FOV, invert pitch, FPS counter, graphics quality, render distance, sensitivity, volume, sound toggle.
 * Moved as-is from the original index.html (lines 1510-1510, 1511-1511, 1512-1512, 3536-3536, 3537-3537, 3538-3542, ...). No code was changed.
 * ========================================================================== */

$('set-fov').oninput=e=>{SETTINGS.fovAdd=(+e.target.value)-64;$('lbl-fov').textContent=e.target.value+'°'};
$('set-inv').onchange=e=>{SETTINGS.invertY=e.target.checked};
$('set-fps').onchange=e=>{SETTINGS.showFps=e.target.checked};
// Settings Modal Wiring
$('open-settings-btn').onclick=()=>{SFX.uiClick();$('settings-modal').style.display='flex'};
$('pause-settings-btn').onclick=()=>{SFX.uiClick();$('settings-modal').style.display='flex'};
$('settings-close').onclick=()=>{
  SFX.uiClick();
  $('settings-modal').style.display='none';
  applyGraphicsSettings();
};
$('set-gfx').onchange=e=>{
  SETTINGS.gfx=e.target.value;
  $('lbl-gfx').textContent=e.target.options[e.target.selectedIndex].text.split(' ')[0];
  applyGraphicsSettings();
};
$('set-dist').oninput=e=>{
  SETTINGS.renderDist=+e.target.value;
  $('lbl-dist').textContent=SETTINGS.renderDist+' m';
  buildEnvironment(curMap, G.run ? G.mode : $('mode').value);
};
$('set-sens').oninput=e=>{
  SETTINGS.sensitivity=+e.target.value;
  $('lbl-sens').textContent=SETTINGS.sensitivity.toFixed(2)+'x';
};
$('set-vol').oninput=e=>{
  SETTINGS.volume=(+e.target.value)/100;
  $('lbl-vol').textContent=e.target.value+'%';
  SFX.init();
};
$('set-sfx').onchange=e=>{
  SETTINGS.sfx=e.target.checked;
  if(SETTINGS.sfx)SFX.init();
};
