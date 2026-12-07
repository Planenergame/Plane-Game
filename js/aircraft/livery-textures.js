/* ==========================================================================
 * aircraft/livery-textures.js
 * makeAircraftMaps(): generates each aircraft's skin textures from the 3 chosen colours and pattern.
 * Moved as-is from the original index.html (lines 2579-2579, 2580-2662). No code was changed.
 * ========================================================================== */

// ============================================================================
// CUSTOM DESIGN TEXTURE ENGINE (9 PATTERNS + PLAYER-CHOSEN COLORS)
// ============================================================================
const _skinCache={};
function makeAircraftMaps(baseHex, trimHex, patHex, type){
  const key=[baseHex,trimHex,patHex,type].join('|');
  if(_skinCache[key])return _skinCache[key];
  const SZ=type==='solid'?256:1024,k=SZ/512;
  const cv=document.createElement('canvas');cv.width=cv.height=SZ;
  const ctx=cv.getContext('2d');ctx.scale(k,k);
  ctx.fillStyle=baseHex;ctx.fillRect(0,0,512,512);
  let seed=1337;const pr=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const W=fn=>{for(const ox of[-512,0,512])for(const oy of[-512,0,512]){ctx.save();ctx.translate(ox,oy);fn();ctx.restore()}};
  const blob=(x,y,rx,ry,rot,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,rx,ry,rot,0,7);ctx.fill()};
  if(type==='stripes'){
    ctx.fillStyle=patHex;ctx.fillRect(0,96,512,52);ctx.fillRect(0,364,512,52);
    ctx.fillStyle=trimHex;ctx.fillRect(0,150,512,9);ctx.fillRect(0,353,512,9);
  }else if(type==='woodland'){
    const cols=[patHex,trimHex,patHex,baseHex];
    for(let i=0;i<30;i++){const x=pr()*512,y=pr()*512,r=40+pr()*50,col=cols[i%4],rot=pr()*3;
      W(()=>{blob(x,y,r,r*.55,rot,col);blob(x+r*.4,y+r*.2,r*.55,r*.35,rot+.8,col)})}
  }else if(type==='splinter'){
    const cols=[patHex,trimHex];
    for(let i=0;i<26;i++){const x=pr()*512,y=pr()*512,col=cols[i%2],a=pr()*6,L=90+pr()*90;
      W(()=>{ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*L,y+Math.sin(a)*L*.5);ctx.lineTo(x+Math.cos(a+1.7)*L*.7,y+Math.sin(a+1.7)*L*.6);ctx.lineTo(x+Math.cos(a+3.1)*L*.3,y+Math.sin(a+3.1)*L*.3);ctx.closePath();ctx.fill()})}
  }else if(type==='digital'){
    for(const [sz,th] of [[32,.3],[16,.22],[8,.12]])
      for(let y=0;y<512;y+=sz)for(let x=0;x<512;x+=sz){const r=pr();
        if(r<th){ctx.fillStyle=patHex;ctx.fillRect(x,y,sz,sz)}else if(r<th*1.55){ctx.fillStyle=trimHex;ctx.fillRect(x,y,sz,sz)}}
  }else if(type==='tiger'){
    ctx.fillStyle=patHex;
    for(let y=-20;y<540;y+=52){ctx.beginPath();ctx.moveTo(0,y);
      for(let x=0;x<=512;x+=16)ctx.lineTo(x,y+Math.sin(x*.035+y*.1)*16-Math.abs(Math.sin(x*.02))*6);
      for(let x=512;x>=0;x-=16)ctx.lineTo(x,y+10+Math.sin(x*.035+y*.1)*16+14*Math.abs(Math.sin(x*.045+y)));
      ctx.closePath();ctx.fill()}
  }else if(type==='chevron'){
    ctx.lineJoin='miter';
    for(let x=-120;x<640;x+=96){
      ctx.strokeStyle=patHex;ctx.lineWidth=26;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+110,256);ctx.lineTo(x,512);ctx.stroke();
      ctx.strokeStyle=trimHex;ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(x+26,0);ctx.lineTo(x+136,256);ctx.lineTo(x+26,512);ctx.stroke()}
  }else if(type==='invasion'){
    [trimHex,patHex,trimHex].forEach((col,i)=>{ctx.fillStyle=col;ctx.fillRect(176+i*54,0,36,512)});
  }else if(type==='shark'){
    const sq=32;ctx.fillStyle=patHex;
    for(let r=0;r<3;r++)for(let c=0;c<16;c++)if((r+c)%2===0)ctx.fillRect(c*sq,208+r*sq,sq,sq);
    ctx.fillStyle=trimHex;ctx.fillRect(0,200,512,8);ctx.fillRect(0,304,512,8);
  }else if(type==='fade'){
    const g=ctx.createLinearGradient(0,0,0,512);g.addColorStop(0,baseHex);g.addColorStop(.5,patHex);g.addColorStop(1,trimHex);
    ctx.fillStyle=g;ctx.fillRect(0,0,512,512);
  }else if(type==='ghost'){
    for(let gy=0;gy<512;gy+=64)for(let gx=0;gx<512;gx+=64){const a=pr()*.1;ctx.fillStyle=pr()<.5?'rgba(255,255,255,'+a+')':'rgba(0,0,0,'+a+')';ctx.fillRect(gx,gy,64,64)}
    ctx.fillStyle=patHex;ctx.globalAlpha=.5;for(let k=0;k<7;k++)ctx.fillRect(0,pr()*512,512,40+pr()*40);ctx.globalAlpha=1;
  }else if(type==='naval'){
    for(let b2=0;b2<9;b2++){ctx.fillStyle=b2%2?patHex:trimHex;ctx.globalAlpha=.7;ctx.beginPath();ctx.moveTo(0,b2*58);for(let x=0;x<=512;x+=16)ctx.lineTo(x,b2*58+Math.sin(x*.025+b2*1.7)*18+20);ctx.lineTo(512,b2*58+70);ctx.lineTo(0,b2*58+70);ctx.fill()}ctx.globalAlpha=1;
  }else if(type==='hex'){
    ctx.strokeStyle=patHex;ctx.lineWidth=3;const R=26,h=R*Math.sqrt(3);
    for(let row=-1;row<14;row++)for(let col=-1;col<12;col++){
      const cx=col*R*1.5,cy=row*h+(col%2?h/2:0);
      ctx.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3;ctx.lineTo(cx+R*Math.cos(a),cy+R*Math.sin(a))}ctx.closePath();
      if((row*7+col*3)%5===0){ctx.fillStyle=trimHex;ctx.globalAlpha=.55;ctx.fill();ctx.globalAlpha=1}ctx.stroke()}
  }else if(type==='flames'){
    for(const [col,sc] of [[patHex,1],[trimHex,.62]]){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,512);
      for(let x=0;x<=512;x+=32){const hgt=(120+80*Math.abs(Math.sin(x*.05+1.3)))*sc;ctx.quadraticCurveTo(x+8,512-hgt*.5,x+16,512-hgt);ctx.quadraticCurveTo(x+22,512-hgt*.45,x+32,512)}
      ctx.lineTo(512,512);ctx.closePath();ctx.fill()}
  }else if(type==='waves'){
    for(let i=0;i<9;i++){ctx.strokeStyle=i%2?patHex:trimHex;ctx.lineWidth=14;ctx.beginPath();
      for(let x=0;x<=512;x+=8)ctx.lineTo(x,40+i*52+Math.sin(x*.03+i)*14);ctx.stroke()}
  }else if(type==='lightning'){
    for(let i=0;i<4;i++){const x0=60+i*128;
      for(const [col,w] of [[trimHex,16],[patHex,7]]){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineJoin='miter';ctx.beginPath();ctx.moveTo(x0,0);
        for(let y=0,d=1;y<512;y+=64,d=-d)ctx.lineTo(x0+d*28+(y%128?18:-18),y+64);ctx.stroke()}}
  }
  for(let k=0;k<70;k++){const x=pr()*512,y=pr()*512,l=30+pr()*130,gg=ctx.createLinearGradient(0,y,0,y+l);gg.addColorStop(0,'rgba(20,18,16,0)');gg.addColorStop(.3,'rgba(20,18,16,'+(.05+pr()*.06)+')');gg.addColorStop(1,'rgba(20,18,16,0)');ctx.fillStyle=gg;ctx.fillRect(x,y,1+pr()*3,l)}
  for(let k=0;k<90;k++){ctx.fillStyle='rgba(235,235,230,'+(.03+pr()*.05)+')';ctx.fillRect(pr()*512,pr()*512,2+pr()*14,1+pr()*3)}
  const grad=ctx.createLinearGradient(0,0,0,512);
  grad.addColorStop(0,'rgba(255,255,255,.10)');grad.addColorStop(.5,'rgba(0,0,0,0)');grad.addColorStop(1,'rgba(0,0,0,.18)');
  ctx.fillStyle=grad;ctx.fillRect(0,0,512,512);
  ctx.strokeStyle='rgba(8,12,20,.10)';ctx.lineWidth=1.2;
  for(let y=0;y<512;y+=128){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(512,y);ctx.stroke()}
  for(let x=0;x<512;x+=128){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,512);ctx.stroke()}
  const bcv=document.createElement('canvas');bcv.width=bcv.height=256;const bx=bcv.getContext('2d');
  bx.fillStyle='#8a8a8a';bx.fillRect(0,0,256,256);bx.strokeStyle='#4a4a4a';bx.lineWidth=2;
  for(let y=0;y<256;y+=64){bx.beginPath();bx.moveTo(0,y);bx.lineTo(256,y);bx.stroke();bx.beginPath();bx.moveTo(y,0);bx.lineTo(y,256);bx.stroke()}
  const map=new THREE.CanvasTexture(cv);map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=4;
  const bumpMap=new THREE.CanvasTexture(bcv);bumpMap.wrapS=bumpMap.wrapT=THREE.RepeatWrapping;
  return _skinCache[key]={map,bumpMap};
}
