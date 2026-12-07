/* ==========================================================================
 * hud/radar.js
 * Radar range setting and drawRadar() (+ the Y key to change range).
 * Moved as-is from the original index.html (lines 2442-2442, 2442-2442, 2443-2510, 4974-4974). No code was changed.
 * ========================================================================== */

// ===== FANCY TACTICAL RADAR =====
let radarRange=1;
const RADAR_R=[3000,6500,13000];
function drawRadar(p,w,h){
  const rx=122,ry=h-156,rr=106,RG=RADAR_R[radarRange],sc=rr/RG,now=performance.now()/1000;
  const fw=new V(0,0,-1).applyQuaternion(p.mesh.quaternion),fl=Math.hypot(fw.x,fw.z)||1,fx=fw.x/fl,fz=fw.z/fl;
  const px=p.mesh.position.x,pz=p.mesh.position.z;
  const pt=pos=>{const dx=pos.x-px,dz=pos.z-pz;return[dx*-fz+dz*fx,dx*fx+dz*fz]};
  const wx=ENVNOW.wk||ENVNOW.wx;
  c.save();
  const bg=c.createRadialGradient(rx,ry,8,rx,ry,rr+6);bg.addColorStop(0,'rgba(4,34,28,.9)');bg.addColorStop(1,'rgba(1,12,12,.94)');
  c.fillStyle=bg;c.beginPath();c.arc(rx,ry,rr+8,0,7);c.fill();
  let threat=false;for(const q of G.pl)if(q.alive&&q.team!==p.team){const [u,v]=pt(q.mesh.position);if(Math.hypot(u,v)<1400)threat=true}
  c.strokeStyle=threat&&Math.floor(now*4)%2?'#ef4444':'#2dd4bf';c.lineWidth=3;c.beginPath();c.arc(rx,ry,rr+8,0,7);c.stroke();
  c.beginPath();c.arc(rx,ry,rr,0,7);c.save();c.clip();
  // terrain features
  const M=MAPS[curMap];
  (M.cities||[]).forEach(ct=>{const [u,v]=pt({x:ct.x,z:ct.z});c.fillStyle='rgba(148,163,184,.30)';c.beginPath();c.arc(rx+u*sc,ry-v*sc,Math.max(3,ct.r*sc),0,7);c.fill()});
  if(G.mode=='freeroam')for(const ap of AIRPORTS){const [u,v]=pt({x:ap.x,z:ap.z});if(Math.hypot(u,v)<RG){c.strokeStyle='#7dd3fc';c.lineWidth=3;c.beginPath();c.moveTo(rx+(u-ap.len/2*sc/sc)*sc*1,ry-v*sc);c.lineTo(rx+(u+ap.len/2)*sc,ry-v*sc);c.stroke()}}
  // rings, spokes
  c.strokeStyle='rgba(45,212,191,.30)';c.lineWidth=1;
  for(let k=1;k<=3;k++){c.beginPath();c.arc(rx,ry,rr*k/3,0,7);c.stroke()}
  for(let a=0;a<8;a++){c.beginPath();c.moveTo(rx,ry);c.lineTo(rx+Math.cos(a*Math.PI/4)*rr,ry+Math.sin(a*Math.PI/4)*rr);c.stroke()}
  // sweep
  const sa=(now*1.7)%(Math.PI*2);
  for(let i=0;i<16;i++){c.fillStyle='rgba(45,212,191,'+(.2-.0125*i)+')';c.beginPath();c.moveTo(rx,ry);c.arc(rx,ry,rr,sa-.055*(i+1),sa-.055*i);c.closePath();c.fill()}
  c.strokeStyle='rgba(120,255,230,.9)';c.lineWidth=1.5;c.beginPath();c.moveTo(rx,ry);c.lineTo(rx+Math.cos(sa)*rr,ry+Math.sin(sa)*rr);c.stroke();
  if(wx==='rain'||wx==='storm'||wx==='snow'){c.fillStyle='rgba(120,255,230,.22)';for(let i=0;i<26;i++)c.fillRect(rx+(Math.sin(i*91.3+Math.floor(now*3))*rr),ry+(Math.cos(i*47.9+Math.floor(now*3)*1.3)*rr),2,2)}
  // zone
  if(G.zm){const [u,v]=pt(G.zm.position);c.setLineDash([4,4]);c.strokeStyle='#00f0ff';c.lineWidth=1.5;c.beginPath();c.arc(rx+u*sc,ry-v*sc,520*sc,0,7);c.stroke();c.setLineDash([])}
  for(const lm of activeLandmarks){const [u,v]=pt(lm.pos);c.fillStyle=lm.col;c.font='bold 11px Barlow Condensed,system-ui';c.textAlign='center';c.fillText('★',rx+u*sc,ry-v*sc+4)}
  for(const t of G.tg)if(t.alive){const [u,v]=pt(t.m.position);c.fillStyle=t.base?(t.team===p.team?'#4ade80':'#f87171'):'#fb923c';const bs=t.base?9:6;c.fillRect(rx+u*sc-bs/2,ry-v*sc-bs/2,bs,bs)}
  // aircraft
  const edge=(u,v)=>{const d=Math.hypot(u,v);if(d<=RG)return[rx+u*sc,ry-v*sc,false];const k=(rr-5)/d*(1);return[rx+u*k,ry-v*k,true]};
  for(const q of G.pl){if(!q.alive||q===p)continue;
    const [u,v]=pt(q.mesh.position),lk=G.lockedTgt===q;
    if(Math.hypot(u,v)>RG&&!lk)continue;
    const [sx,sy]=edge(u,v),qf=new V(0,0,-1).applyQuaternion(q.mesh.quaternion),qu=qf.x*-fz+qf.z*fx,qv=qf.x*fx+qf.z*fz,ang=Math.atan2(qu,qv),ally=q.team===p.team;
    c.save();c.translate(sx,sy);c.rotate(ang);c.fillStyle=lk?'#00f0ff':ally?'#4ade80':'#f87171';
    c.beginPath();c.moveTo(0,-7);c.lineTo(5,6);c.lineTo(0,3);c.lineTo(-5,6);c.closePath();c.fill();c.restore();
    const dy=q.mesh.position.y-p.mesh.position.y;
    c.fillStyle=ally?'#86efac':'#fca5a5';c.font='bold 10px Barlow Condensed,system-ui';c.textAlign='left';
    c.fillText((dy>150?'▲':dy<-150?'▼':'')+(lk?' '+Math.round(Math.hypot(u,v)/10)/100+'km':''),sx+7,sy-5);
    if(lk){c.strokeStyle='#00f0ff';c.lineWidth=1.5;c.beginPath();c.arc(sx,sy,10,0,7);c.stroke()}
  }
  // missiles
  for(const ms of G.missiles||[]){const [u,v]=pt(ms.m.position),inc=ms.tgt===p;
    if(!inc&&Math.hypot(u,v)>RG)continue;const [sx,sy]=edge(u,v);
    if(inc&&Math.floor(now*6)%2){c.strokeStyle='#ef4444';c.lineWidth=2;c.beginPath();c.arc(sx,sy,9,0,7);c.stroke()}
    c.fillStyle=inc?'#ef4444':(ms.own&&ms.own.pl?'#00f0ff':'#fbbf24');c.save();c.translate(sx,sy);c.rotate(Math.PI/4);c.fillRect(-2.5,-2.5,5,5);c.restore()}
  c.restore();
  // heading marks outside the scope
  c.font='bold 12px Barlow Condensed,system-ui';c.textAlign='center';c.textBaseline='middle';
  for(const [lbl,ax,az,col] of[['N',0,-1,'#fbbf24'],['E',1,0,'#94a3b8'],['S',0,1,'#94a3b8'],['W',-1,0,'#94a3b8']]){const [u,v]=[ax*-fz+az*fx,ax*fx+az*fz],a=Math.atan2(u,v);c.fillStyle=col;c.fillText(lbl,rx+Math.sin(a)*(rr-11),ry-Math.cos(a)*(rr-11))}
  c.textBaseline='alphabetic';
  c.fillStyle='#fff';c.beginPath();c.moveTo(rx,ry-6);c.lineTo(rx+4.5,ry+5);c.lineTo(rx-4.5,ry+5);c.closePath();c.fill();
  const hd=(Math.atan2(fw.x,-fw.z)*180/Math.PI+360)%360;
  c.textAlign='center';c.fillStyle='#5eead4';c.font='bold 11px Barlow Condensed,system-ui';
  c.fillText('RNG '+(RG/1000)+' KM [Y]   HDG '+String(Math.round(hd)).padStart(3,'0')+'°',rx,ry+rr+22);
  const hos=G.pl.filter(q=>q.alive&&q.team!==p.team).length,fr=G.pl.filter(q=>q.alive&&q!==p&&q.team===p.team).length;
  c.fillStyle='#f87171';c.fillText('HOSTILE '+hos,rx-42,ry+rr+37);c.fillStyle='#4ade80';c.fillText('FRIENDLY '+fr,rx+42,ry+rr+37);
  c.fillStyle='#5eead4';c.font='bold 10px Barlow Condensed,system-ui';c.textAlign='left';
  [1,2,3].forEach(k=>c.fillText((RG*k/3000).toFixed(1),rx+3+Math.cos(-.78)*rr*k/3,ry+Math.sin(-.78)*rr*k/3-2));
  let ne=null,nd=1e9;for(const q of G.pl)if(q.alive&&q.team!==p.team){const [u,v]=pt(q.mesh.position),dd=Math.hypot(u,v);if(dd<nd){nd=dd;ne=[q,u,v]}}
  c.textAlign='center';c.font='bold 12px Barlow Condensed,system-ui';
  if(ne){const clk=Math.round(((Math.atan2(ne[1],ne[2])*180/Math.PI+360)%360)/30)||12,dy=ne[0].mesh.position.y-p.mesh.position.y;
    c.fillStyle='#fca5a5';c.fillText('NEAREST ENEMY: '+(nd/1000).toFixed(1)+' km · '+clk+" o'clock · "+(dy>150?'HIGH':dy<-150?'LOW':'LEVEL'),rx,ry+rr+52)}
  else{c.fillStyle='#94a3b8';c.fillText('NO ENEMY CONTACTS',rx,ry+rr+52)}

  c.restore();
}
addEventListener('keydown',e=>{if(e.code==KB.radar&&G.run&&!e.repeat){radarRange=(radarRange+1)%3;if(G.tut)G.tut.radarUsed=true;SFX.uiClick()}});
