/* ==========================================================================
 * hud/crosshair.js
 * drawCrosshair(): the crosshair styles.
 * Moved as-is from the original index.html (lines 4623-4651). No code was changed.
 * ========================================================================== */

function drawCrosshair(x, y, isCenter=false){
  c.strokeStyle=crosshair.color;
  c.fillStyle=crosshair.color;
  c.lineWidth=2;
  if(crosshair.style==='classic'){
    if(isCenter){c.beginPath();c.arc(x,y,3,0,7);c.stroke()}
    else{c.beginPath();c.arc(x,y,10,0,7);c.stroke()}
  } else if(crosshair.style==='standard'){
    c.beginPath();
    c.arc(x,y,14,0,7);
    c.moveTo(x-22,y);c.lineTo(x-8,y);c.moveTo(x+8,y);c.moveTo(x+22,y);
    c.moveTo(x,y-22);c.lineTo(x,y-8);c.moveTo(x,y+8);c.lineTo(x,y+22);
    c.stroke();
    c.beginPath();c.arc(x,y,2,0,7);c.fill();
  } else if(crosshair.style==='chevron'){
    c.beginPath();
    c.moveTo(x-16,y+12);c.lineTo(x,y);c.lineTo(x+16,y+12);
    c.moveTo(x-24,y);c.lineTo(x-12,y);c.moveTo(x+12,y);c.lineTo(x+24,y);
    c.stroke();
  } else if(crosshair.style==='circle'){
    c.beginPath();
    c.arc(x,y,20,0,7);
    c.moveTo(x-26,y);c.lineTo(x-16,y);c.moveTo(x+16,y);c.lineTo(x+26,y);
    c.stroke();
    c.beginPath();c.arc(x,y,2.5,0,7);c.fill();
  } else {
    c.beginPath();c.arc(x,y,3.5,0,7);c.fill();
  }
}
