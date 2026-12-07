/* ==========================================================================
 * space/space-ship-models.js
 * Procedural textures and 3D models for space ships (hull panels, TIE panels, detail pass).
 * Moved as-is from the original index.html (lines 1706-1714, 1715-1720, 1721-1726, 1993-1997, 1998-1998, 1999-2059, ...). No code was changed.
 * ========================================================================== */

const PANEL_N=(()=>{
  const N=512,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,N,N);
  let sd=77;const pr=()=>(sd=(sd*16807)%2147483647)/2147483647;x.strokeStyle='#404040';x.lineWidth=2;
  for(let i=0;i<9;i++){const y=pr()*N;x.beginPath();x.moveTo(0,y);x.lineTo(N,y+(pr()-.5)*8);x.stroke()}
  for(let i=0;i<10;i++){const xx=pr()*N;x.beginPath();x.moveTo(xx,0);x.lineTo(xx+(pr()-.5)*8,N);x.stroke()}
  x.fillStyle='#b0b0b0';for(let i=0;i<500;i++){x.beginPath();x.arc(pr()*N,pr()*N,1.2,0,7);x.fill()}
  const d=x.getImageData(0,0,N,N).data,out=x.createImageData(N,N),o=out.data,g=(i,j)=>d[(((j+N)%N)*N+((i+N)%N))*4]/255;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const dx=(g(i+1,j)-g(i-1,j))*3,dy=(g(i,j+1)-g(i,j-1))*3,l=Math.hypot(dx,dy,1),k=(j*N+i)*4;o[k]=(-dx/l*.5+.5)*255;o[k+1]=(dy/l*.5+.5)*255;o[k+2]=(1/l*.5+.5)*255;o[k+3]=255}
  x.putImageData(out,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,2);t.anisotropy=4;return t})();
function makeShipTex(emp){
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=emp?'#6d737a':'#c9cdd0';x.fillRect(0,0,256,256);
  for(let i=0;i<40;i++){x.fillStyle='rgba('+(emp?'255,255,255':'60,50,40')+','+(.04+Math.random()*.07)+')';x.fillRect(Math.random()*256,Math.random()*256,10+Math.random()*50,8+Math.random()*30)}
  if(!emp){x.fillStyle='rgba(190,60,40,.8)';x.fillRect(20,110,90,14);x.fillStyle='rgba(60,70,85,.6)';x.fillRect(150,40,70,20)}
  for(let i=0;i<30;i++){const gx=Math.random()*256,gy=Math.random()*256,g=x.createLinearGradient(0,gy,0,gy+60);g.addColorStop(0,'rgba(20,18,16,0)');g.addColorStop(.4,'rgba(20,18,16,.09)');g.addColorStop(1,'rgba(20,18,16,0)');x.fillStyle=g;x.fillRect(gx,gy,2,60)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t}
function makeTiePanelTex(){
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#0a1020';x.fillRect(0,0,256,256);
  x.strokeStyle='#8a929c';x.lineWidth=3;for(let i=0;i<=256;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,256);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(256,i);x.stroke()}
  for(let i=0;i<32;i++){x.fillStyle='rgba(60,90,150,'+(.06+Math.random()*.1)+')';x.fillRect(Math.floor(Math.random()*8)*32+3,Math.floor(Math.random()*8)*32+3,26,26)}
  x.strokeStyle='#c2c8d0';x.lineWidth=10;x.beginPath();x.arc(128,128,122,0,7);x.stroke();
  const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}
// ----- remodelled ships -----
function rbox(w,h,d,r=.05){
  r=Math.min(r,Math.min(w,h)/2.4);const sh=new THREE.Shape(),x=w/2-r,y=h/2-r;
  sh.moveTo(-x,-h/2);sh.lineTo(x,-h/2);sh.quadraticCurveTo(w/2,-h/2,w/2,-y);sh.lineTo(w/2,y);sh.quadraticCurveTo(w/2,h/2,x,h/2);sh.lineTo(-x,h/2);sh.quadraticCurveTo(-w/2,h/2,-w/2,y);sh.lineTo(-w/2,-y);sh.quadraticCurveTo(-w/2,-h/2,-x,-h/2);
  const dd=Math.max(.01,d-r),g=new THREE.ExtrudeGeometry(sh,{depth:dd,bevelEnabled:true,bevelThickness:r*.5,bevelSize:r*.5,bevelSegments:3,curveSegments:6});g.translate(0,0,-dd/2);return g;
}
function hexPanel(R,t,bev=.05){const sh=new THREE.Shape();for(let k=0;k<6;k++){const a=k*Math.PI/3+Math.PI/6;sh[k?'lineTo':'moveTo'](Math.cos(a)*R,Math.sin(a)*R)}sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:t,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:2});g.translate(0,0,-t/2);return g}
function buildShipModel(d){
  const g=new THREE.Group(),emp=d.fac==='empire',tex=makeShipTex(emp),LS=64;
  const M=(c,r=.5,m=.5,map)=>{const mt=new THREE.MeshPhysicalMaterial({color:c,roughness:r,metalness:m,envMap:ENVMAP,envMapIntensity:1.15,normalMap:PANEL_N,clearcoat:.25,clearcoatRoughness:.4});mt.normalScale.set(.6,.6);if(map)mt.map=map;return mt};
  const hull=M(0xffffff,.48,.45,tex),dark=M(emp?0x2a2e34:0x3a3e44,.5,.55),red=M(0xb4352a,.45,.3),orange=M(0xc9772a,.5,.3),metal=M(0x9aa1a8,.3,.9);
  const glass=new THREE.MeshPhysicalMaterial({color:0x0b1c2e,roughness:.05,metalness:.2,envMap:ENVMAP,envMapIntensity:1.8,clearcoat:1,clearcoatRoughness:.03});
  const eng=new THREE.MeshBasicMaterial({color:emp?0x9fd0ff:0xffa050}),ptex=makeTiePanelTex();ptex.wrapS=ptex.wrapT=THREE.RepeatWrapping;ptex.repeat.set(.2,.2);ptex.offset.set(.5,.5);
  const panelM=new THREE.MeshPhysicalMaterial({map:ptex,roughness:.3,metalness:.55,envMap:ENVMAP,envMapIntensity:1.2,clearcoat:.5});
  const add=(geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);g.add(o);return o};
  const lathe=(pts,seg=LS)=>makeSmoothFuselage(pts,seg),sp=(r,s=36)=>new THREE.SphereGeometry(r,s,s*.75|0),cyl=(a,b,l,s=28)=>new THREE.CylinderGeometry(a,b,l,s).rotateX(Math.PI/2);
  const glow=(x,y,z,s)=>{const q=new THREE.Sprite(new THREE.SpriteMaterial({map:PUFF,color:emp?0x8fc4ff:0xff9040,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));q.position.set(x,y,z);q.scale.setScalar(s);g.add(q)};
  const barrel=(x,y,z,l)=>{add(cyl(.045,.05,l,12),dark,x,y,z);add(cyl(.07,.07,.2,12),metal,x,y,z-l/2)};
  switch(d.style){
   case 'xwing':{
     add(lathe([[-5.4,.01],[-4.9,.1],[-3.9,.28],[-2.4,.45],[0,.55],[2.3,.6],[3.3,.5],[3.6,.12]]),hull);
     add(sp(.42),glass,0,.42,-1.3).scale.set(.85,.65,2.1);add(rbox(.8,.5,1.4,.12),dark,0,.62,.9);add(sp(.2),hull,0,.9,.9);add(cyl(.04,.04,.3,8),metal,0,1.1,.9);
     for(const sx of[-1,1])for(const sy of[-1,1]){
       add(rbox(3.8,.07,1.8,.03),hull,sx*2.2,sy*.55,.6,0,0,sx*sy*.2);add(rbox(.9,.075,.6,.03),red,sx*3.4,sy*.82,.6,0,0,sx*sy*.2);add(rbox(1.2,.08,.2,.02),dark,sx*1.5,sy*.5,.2,0,0,sx*sy*.2);
       add(lathe([[-1.5,.22],[-1.3,.3],[0,.34],[1.2,.33],[1.55,.27]],40),hull,sx*3.95,sy*1.1,.6);add(new THREE.TorusGeometry(.3,.04,12,32),metal,sx*3.95,sy*1.1,-.88);
       add(cyl(.28,.22,.12,28),eng,sx*3.95,sy*1.1,2.15);glow(sx*3.95,sy*1.1,2.3,1.5);barrel(sx*4.05,sy*1.25,-1.4,3.4)}
     add(cyl(.38,.3,.1,28),eng,0,0,3.65);glow(0,0,3.8,1.8);break}
   case 'ywing':{
     add(lathe([[-5,.01],[-4.5,.15],[-3,.34],[0,.4],[3.2,.38],[3.8,.15]]),hull);add(sp(.5),glass,0,.35,-2.6).scale.set(.85,.65,1.7);
     add(rbox(.9,.5,1.5,.1),dark,0,.45,-.2);for(let k=0;k<5;k++)add(rbox(.5,.1,.45,.03),k%2?dark:hull,0,.42,1+k*.55);
     for(const sx of[-1,1]){add(lathe([[-1.8,.35],[-1.6,.56],[0,.62],[4.6,.58],[5.2,.4],[5.3,.2]],48),hull,sx*2,-.1,1);add(new THREE.TorusGeometry(.55,.05,12,36),metal,sx*2,-.1,-.8);
       add(cyl(.46,.4,.2,32),eng,sx*2,-.1,6.2);glow(sx*2,-.1,6.4,2);add(rbox(1.7,.22,.55,.05),dark,sx*1.1,-.05,.3);add(rbox(.3,.3,5.5,.06),red,sx*2,.55,1.4)}
     add(rbox(5,.3,.9,.08),dark,0,-.1,.2);add(lathe([[-1.3,.01],[-1,.28],[1,.3],[1.4,.05]],32),orange,0,-.6,-.5);barrel(0,.1,-3.7,2.6);break}
   case 'falcon':{
     const dp=[[.01,-.4],[3.3,-.38],[3.95,-.08],[4.05,0],[3.95,.08],[3.3,.4],[.01,.45]].map(([x,y])=>new THREE.Vector2(x,y));
     add(new THREE.LatheGeometry(dp,72),hull,0,0,.2);
     for(const sx of[-1,1]){add(rbox(1.5,.6,3.8,.12),hull,sx*1.25,0,-3.9,0,sx*.1,0);add(rbox(.25,.5,3,.05),dark,sx*.5,0,-3.9)}
     add(cyl(.42,.4,2.8,28),hull,2.6,.1,-2.6);add(sp(.42,28),glass,2.6,.12,-4.1).scale.set(1,.7,1);add(cyl(.9,.9,.12,28),dark,-1.2,.66,.2);add(new THREE.CylinderGeometry(.5,.55,.5,20),hull,-1.2,.5,.2);
     for(let k=0;k<22;k++){const a=k/22*Math.PI*2,r=1.6+Math.random()*1.6;add(rbox(.5+Math.random()*.5,.08,.4+Math.random()*.4,.02),k%3?dark:hull,Math.cos(a)*r,.5,.2+Math.sin(a)*r*.9,0,a,0)}
     add(rbox(5,.5,.3,.08),eng,0,0,4.25);glow(0,0,4.6,3.2);barrel(1.6,.5,-1.6,2);barrel(-1.6,-.5,-1.6,2);break}
   case 'awing':{
     const sh=new THREE.Shape();sh.moveTo(0,-5.4);sh.lineTo(1.5,1.4);sh.lineTo(1.1,1.6);sh.lineTo(-1.1,1.6);sh.lineTo(-1.5,1.4);sh.closePath();
     const wg=new THREE.ExtrudeGeometry(sh,{depth:.18,bevelEnabled:true,bevelThickness:.06,bevelSize:.06,bevelSegments:3});wg.rotateX(Math.PI/2);wg.translate(0,.09,0);add(wg,hull);
     add(sp(.6),glass,0,.35,-.4).scale.set(.85,.6,1.7);add(rbox(.5,.3,1.6,.08),dark,0,.3,1.3);
     for(const sx of[-1,1]){add(lathe([[-2.4,.01],[-2,.3],[0,.42],[2.2,.4],[2.5,.3]],40),red,sx*1.45,-.05,.6);add(cyl(.34,.3,.14,28),eng,sx*1.45,-.05,3.1);glow(sx*1.45,-.05,3.3,1.6);barrel(sx*1.6,.2,-1.4,2.8)}break}
   case 'tie':{
     add(sp(1.15),hull);add(cyl(.74,.74,.3,8),metal,0,0,-1.05);add(cyl(.62,.62,.34,32),glass,0,0,-1.1);
     for(let k=0;k<4;k++){const a=k*Math.PI/4;add(rbox(.06,.06,.7,.02),dark,Math.cos(a)*.3,Math.sin(a)*.3,-1.32,0,0,0)}
     add(cyl(.12,.12,5.4,16),dark).rotation.set(0,Math.PI/2,0);
     for(const sx of[-1,1]){add(hexPanel(2.55,.14),panelM,sx*2.75,0,0,0,Math.PI/2,0);add(new THREE.CylinderGeometry(.95,.95,.34,6),dark,sx*2.75,0,0,0,0,Math.PI/2);add(new THREE.CylinderGeometry(.55,.7,.5,24),hull,sx*1.6,0,0,0,0,Math.PI/2);barrel(sx*.38,-.55,-1.5,1.5)}glow(0,0,1.35,1.3);break}
   case 'tiei':{
     add(sp(1),hull);add(cyl(.68,.68,.3,8),metal,0,0,-.95);add(cyl(.55,.55,.32,32),glass,0,0,-1);add(cyl(.1,.1,4.8,16),dark).rotation.set(0,Math.PI/2,0);
     for(const sx of[-1,1]){const s2=new THREE.Shape();s2.moveTo(-1.3,-1.8);s2.lineTo(1.3,-1.1);s2.lineTo(1.3,1.1);s2.lineTo(-1.3,1.8);s2.closePath();
       const pg=new THREE.ExtrudeGeometry(s2,{depth:.14,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:2});pg.translate(0,0,-.07);
       add(pg,panelM,sx*2.25,0,.15).rotation.set(0,Math.PI/2,0);add(rbox(.3,.5,.7,.05),dark,sx*1.3,0,0);barrel(sx*.4,-.35,-1.6,2.2)}
     glow(0,0,1.25,1.1);break}
   case 'tied':{
     add(sp(1),hull);add(cyl(.68,.68,.3,8),metal,0,0,-.95);add(cyl(.55,.55,.32,32),glass,0,0,-1);
     for(let k=0;k<3;k++){const a=k*Math.PI*2/3+Math.PI/2;
       add(rbox(.3,1.9,.3,.05),dark,Math.cos(a)*1.3,Math.sin(a)*1.3,.25).rotation.z=a-Math.PI/2;
       add(rbox(.12,2.6,1.9,.04),panelM,Math.cos(a)*3.05,Math.sin(a)*3.05,.2).rotation.z=a-Math.PI/2}
     barrel(0,-.3,-1.6,2);add(cyl(.46,.4,.18,28),eng,0,0,1.2);glow(0,0,1.5,2);break}
   case 'tiea':{
     add(sp(1),hull);add(cyl(.68,.68,.3,8),metal,0,0,-.95);add(cyl(.55,.55,.32,32),glass,0,0,-1);add(cyl(.09,.09,4.8,16),dark).rotation.set(0,Math.PI/2,0);
     for(const sx of[-1,1]){const pn=add(rbox(.14,3.8,2.6,.04),panelM,sx*2.35,0,.3);pn.rotation.set(.38,0,0);add(rbox(.2,1.4,1.2,.05),dark,sx*2.35,0,.3).rotation.set(.38,0,0);barrel(sx*.5,-.6,-1.6,1.8)}glow(0,0,1.3,1.2);break}
  }
  g.scale.setScalar(d.sc);return g;
}
// ----- aircraft detail pass -----
function detailPass(g,d,hullMat,darkMat,metalMat,trimMat){
  g.updateMatrixWorld(true);
  const lath=g.children.filter(o=>o.isMesh&&o.geometry&&o.geometry.type==='LatheGeometry'),vol=o=>{const s=new THREE.Box3().setFromObject(o).getSize(new V());return s.x*s.y*s.z};
  lath.sort((a,b)=>vol(b)-vol(a));const fuse=lath[0];if(!fuse)return;
  const bb=new THREE.Box3().setFromObject(fuse),c=bb.getCenter(new V()),s=bb.getSize(new V());
  const prop=['prop','zero','twin_prop','seaplane'].includes(d.style);
  if(!prop){const pit=new THREE.Mesh(new THREE.CylinderGeometry(.014,.03,.95,10).rotateX(Math.PI/2),metalMat);pit.position.set(0,c.y+.02,bb.min.z-.3);g.add(pit)}
  const ant=new THREE.Mesh(new THREE.BoxGeometry(.025,.3,.2),darkMat);ant.position.set(0,bb.max.y+.07,c.z+s.z*.15);g.add(ant);
  const ant2=ant.clone();ant2.position.set(0,bb.min.y-.07,c.z-s.z*.05);g.add(ant2);
  for(const [nm,sg] of[['wl',-1],['wr',1]]){const w=g.getObjectByName(nm);if(!(w&&w.isMesh))continue;
    const wb=new THREE.Box3().setFromObject(w),ws=wb.getSize(new V()),root=sg>0?wb.min.x:wb.max.x,tip=sg>0?wb.max.x:wb.min.x,zc=(wb.min.z+wb.max.z)/2;
    const fn=new THREE.Mesh(new THREE.BoxGeometry(.02,.1,ws.z*.7),metalMat);fn.position.set(root+(tip-root)*.55,wb.max.y,zc);g.add(fn);
    if(d.missiles>0&&!d.space){const x=root+(tip-root)*.72,y=wb.min.y-.14,py=new THREE.Mesh(new THREE.BoxGeometry(.08,.24,Math.min(1,ws.z*.5)),darkMat);py.position.set(x,y+.02,zc);g.add(py);
      const m=makeMissile(trimMat,darkMat,metalMat);m.scale.setScalar(.55);m.position.set(x,y-.12,zc);g.add(m)}}
}
