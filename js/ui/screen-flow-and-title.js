/* ==========================================================================
 * ui/screen-flow-and-title.js
 * showScreen() and the animated title screen artwork.
 * Moved as-is from the original index.html (lines 4976-4976, 4977-4977, 4978-4994). No code was changed.
 * ========================================================================== */

let uiScreen='title';
function showScreen(n){uiScreen=n;if(n==='hangar')$('spacenote').style.display=$('map').value==='space'?'block':'none';document.querySelectorAll('.scr').forEach(e=>e.style.display=(e.id===n+'-screen')?'flex':'none');$('menu').style.display=n==='hangar'?'flex':'none';if(n==='title')drawTitleArt()}
function drawTitleArt(){
  const cv=$('title-art'),w=cv.width=innerWidth,h=cv.height=innerHeight,x=cv.getContext('2d');
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#162340');g.addColorStop(.45,'#b9573a');g.addColorStop(.72,'#f2b36a');g.addColorStop(1,'#2a2320');x.fillStyle=g;x.fillRect(0,0,w,h);
  const sg=x.createRadialGradient(w*.72,h*.58,6,w*.72,h*.58,h*.55);sg.addColorStop(0,'rgba(255,244,210,1)');sg.addColorStop(.12,'rgba(255,205,130,.85)');sg.addColorStop(1,'rgba(255,160,80,0)');x.fillStyle=sg;x.fillRect(0,0,w,h);
  let sd=5;const pr=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let i=0;i<16;i++){const cx=pr()*w,cy=h*(.2+pr()*.4),r=60+pr()*160;x.fillStyle='rgba(255,220,190,'+(.05+pr()*.1)+')';x.beginPath();x.ellipse(cx,cy,r,r*.18,0,0,7);x.fill()}
  [['#5a3a3c',.66,.12],['#3b2c33',.74,.1],['#1b181c',.84,.08]].forEach(([c,y0,a],k)=>{x.fillStyle=c;x.beginPath();x.moveTo(0,h);for(let i=0;i<=w;i+=10)x.lineTo(i,h*y0-(Math.abs(Math.sin(i*.004+k*2))+Math.abs(Math.sin(i*.011+k))*.6)*h*a);x.lineTo(w,h);x.fill()});
  const jet=(cx,cy,sc,rot)=>{
    const tg=x.createLinearGradient(cx-900*sc,cy,cx,cy);tg.addColorStop(0,'rgba(255,255,255,0)');tg.addColorStop(1,'rgba(255,255,255,.55)');
    x.save();x.translate(cx,cy);x.rotate(rot);x.fillStyle=tg;x.fillRect(-900*sc,-2*sc,900*sc,4*sc);x.scale(sc,sc);x.fillStyle='#0c0e11';
    x.beginPath();x.moveTo(-70,0);x.lineTo(-30,-5);x.lineTo(50,-4);x.lineTo(86,0);x.lineTo(50,4);x.lineTo(-30,5);x.closePath();x.fill();
    x.beginPath();x.moveTo(24,0);x.lineTo(-18,-52);x.lineTo(-34,-52);x.lineTo(-20,0);x.lineTo(-34,52);x.lineTo(-18,52);x.closePath();x.fill();
    x.beginPath();x.moveTo(-52,0);x.lineTo(-74,-20);x.lineTo(-82,-20);x.lineTo(-70,0);x.lineTo(-82,20);x.lineTo(-74,20);x.closePath();x.fill();
    x.beginPath();x.moveTo(-60,-2);x.lineTo(-86,-16);x.lineTo(-92,-14);x.lineTo(-72,0);x.closePath();x.fill();x.restore();};
  jet(w*.66,h*.33,1.5,-.1);jet(w*.84,h*.24,.95,-.09);jet(w*.56,h*.44,.7,-.07);
  const v=x.createLinearGradient(0,0,w*.6,0);v.addColorStop(0,'rgba(0,0,0,.75)');v.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=v;x.fillRect(0,0,w,h);
}
