/* ==========================================================================
 * hud/cockpit-hud.js
 * drawCockpitHUD(): the cockpit gauges overlay.
 * Moved as-is from the original index.html (lines 4653-4703). No code was changed.
 * ========================================================================== */

function drawCockpitHUD(p, w, h){
  // Realistic Fighter Jet Pitch Ladder & Heading Tape in 1st-Person Cockpit View
  const cx=w/2, cy=h/2;
  const eul=new THREE.Euler().setFromQuaternion(p.mesh.quaternion, 'YXZ');
  const pitchDeg=THREE.MathUtils.radToDeg(eul.x);
  const rollRad=eul.z;
  const hdg=(Math.round(360 - THREE.MathUtils.radToDeg(eul.y))%360 + 360)%360;

  c.save();
  c.strokeStyle='rgba(16, 255, 160, 0.65)';
  c.fillStyle='rgba(16, 255, 160, 0.85)';
  c.lineWidth=1.5;
  c.font='bold 11px monospace';

  // Top Compass Heading Tape
  c.textAlign='center';
  c.strokeRect(cx-95, 58, 190, 22);
  c.fillText('HDG '+String(hdg).padStart(3,'0')+'°', cx, 73);

  // Speed & Altitude Tape Boxes
  c.textAlign='right';
  c.strokeRect(cx-240, cy-16, 74, 32);
  c.fillText(Math.round(p.speed*3.6)+' KMH', cx-172, cy+4);

  c.textAlign='left';
  c.strokeRect(cx+166, cy-16, 74, 32);
  c.fillText(Math.round(p.mesh.position.y)+' M', cx+172, cy+4);

  // Rotating Artificial Horizon Pitch Ladder
  c.translate(cx, cy);
  c.rotate(-rollRad);
  const pxPerDeg = 5.5;
  for(let deg=-60; deg<=60; deg+=10){
    if(deg===0)continue;
    const py = -(deg - pitchDeg)*pxPerDeg;
    if(Math.abs(py) > 130)continue;
    c.beginPath();
    if(deg<0)c.setLineDash([4,4]);else c.setLineDash([]);
    c.moveTo(-75, py);c.lineTo(-32, py);
    c.moveTo(32, py);c.lineTo(75, py);
    c.stroke();
    c.setLineDash([]);
    c.fillText(Math.abs(deg), 82, py+4);
  }
  // Horizon line
  const hy = pitchDeg*pxPerDeg;
  if(Math.abs(hy)<=140){
    c.beginPath();c.moveTo(-110, hy);c.lineTo(-35, hy);c.moveTo(35, hy);c.lineTo(110, hy);c.stroke();
  }
  c.restore();
}
