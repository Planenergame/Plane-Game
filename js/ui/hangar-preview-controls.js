/* ==========================================================================
 * ui/hangar-preview-controls.js
 * Mouse drag / wheel to rotate and zoom the hangar preview.
 * Moved as-is from the original index.html (lines 3447-3452, 3453-3459, 3460-3460, 3461-3464). No code was changed.
 * ========================================================================== */

$('menu').addEventListener('pointerdown',e=>{
  if(e.target.closest('.panel') || e.target.closest('.overlay-screen'))return;
  isDraggingHangar=true;
  dragStartX=e.clientX;
  dragStartY=e.clientY;
});
addEventListener('pointermove',e=>{
  if(!isDraggingHangar)return;
  hangarYaw += (e.clientX - dragStartX)*0.008;
  hangarPitch = clamp(hangarPitch + (e.clientY - dragStartY)*0.005, -0.25, 0.75);
  dragStartX=e.clientX;
  dragStartY=e.clientY;
});
addEventListener('pointerup',()=>isDraggingHangar=false);
$('menu').addEventListener('wheel',e=>{
  if(e.target.closest('.panel'))return;
  hangarZoom = clamp(hangarZoom + e.deltaY*0.02, 8, 60);
},{passive:true});
