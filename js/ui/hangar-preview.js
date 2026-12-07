/* ==========================================================================
 * ui/hangar-preview.js
 * The rotating hangar aircraft preview, its stat bars and the first preview build.
 * Moved as-is from the original index.html (lines 3422-3422, 3423-3423, 3425-3445, 3533-3533). No code was changed.
 * ========================================================================== */

// ============================================================================
// HANGAR PREVIEW & INTERACTIVE UI WIRING
// ============================================================================
let previewMesh=null;
let hangarYaw=0.55, hangarPitch=0.14, hangarZoom=14.4, isDraggingHangar=false, dragStartX=0, dragStartY=0;
function rebuildPreview(){
  if(previewMesh)S.remove(previewMesh);
  const d=DEF[selectedPlane] || DEF.tomcat;
  previewMesh=model(d, customMain, customTrim, customPattern, selectedDesign, selectedInsignia);
  hangarZoom=clamp(d.sc*8.4+5,13,38);{const ci=previewMesh.getObjectByName('cockpit_interior');if(ci)ci.visible=false}
  previewMesh.position.set(0, 480, 0);
  S.add(previewMesh);
  hangarPad.visible=true;

  $('plane-desc').textContent=d.d;
  $('st-spd').textContent=Math.round(d.spd*3.6)+' km/h';
  $('bar-spd').style.width=clamp((d.spd-70)/95*100,15,100)+'%';
  const aglScore=Math.round((d.pitch*25 + d.roll*10));
  $('st-agl').textContent=aglScore+'/100';
  $('bar-agl').style.width=clamp(aglScore,15,100)+'%';
  const dps=Math.round(d.dmg/d.rate);
  $('st-pwr').textContent=dps+' DPS' + (d.missiles>0 ? ' + '+d.missiles+' MSL' : '');
  $('bar-pwr').style.width=clamp((dps-40 + d.missiles*8)/150*100,15,100)+'%';
  $('st-arm').textContent=d.fh+' HP';
  $('bar-arm').style.width=clamp((d.fh-60)/145*100,15,100)+'%';
}
rebuildPreview();
