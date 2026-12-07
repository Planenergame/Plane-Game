/* ==========================================================================
 * world/ships-and-carriers.js
 * makeCarrier / makeShip / makeBaseCompound models, findLand() and spawnShip().
 * Moved as-is from the original index.html (lines 1440-1457, 1458-1466, 1467-1479, 1480-1480, 1481-1481). No code was changed.
 * ========================================================================== */

function makeCarrier(team){
  const g=new THREE.Group(),m=(c,r=.7,mt=.25)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
  const dc=document.createElement('canvas');dc.width=1024;dc.height=256;const x=dc.getContext('2d');
  x.fillStyle='#454b53';x.fillRect(0,0,1024,256);x.fillStyle='#e5e7eb';x.fillRect(40,126,880,4);for(let i=0;i<7;i++)x.fillRect(80+i*120,30,60,3);
  x.fillStyle='#facc15';x.fillRect(30,6,960,3);x.fillRect(30,247,960,3);x.fillStyle='#e5e7eb';x.font='bold 54px sans-serif';x.fillText(team?'CV-62':'CV-61',70,205);
  const sh=new THREE.Shape();sh.moveTo(-165,-19);sh.lineTo(125,-19);sh.lineTo(170,0);sh.lineTo(125,19);sh.lineTo(-165,19);sh.closePath();
  const hg=new THREE.ExtrudeGeometry(sh,{depth:24,bevelEnabled:false});hg.rotateX(-Math.PI/2);
  const hull=new THREE.Mesh(hg,m(0x56606b,.6,.4));hull.position.y=-8;g.add(hull);
  const dk=m(0x3a4048),deck=new THREE.Mesh(new THREE.BoxGeometry(330,2.4,76),[dk,dk,new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(dc),roughness:.85}),dk,dk,dk]);deck.position.set(-5,17.5,0);g.add(deck);
  const B=(w,h,d,xx,y,z,mat)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);o.position.set(xx,y,z);g.add(o);return o};
  B(26,36,13,40,37,32,m(0x6b7580));B(8,10,8,40,60,32,m(0x4b5563));
  const mast=new THREE.Mesh(new THREE.CylinderGeometry(.8,1.2,26,6),m(0x374151));mast.position.set(40,70,32);g.add(mast);
  const dish=new THREE.Mesh(new THREE.SphereGeometry(7,12,6,0,Math.PI),new THREE.MeshBasicMaterial({color:0xe5e7eb,side:THREE.DoubleSide}));dish.position.set(40,84,32);dish.rotation.x=-.5;g.add(dish);
  for(let i=0;i<9;i++){const px=-130+i*26,pz=(i%3-1)*20;B(13,1.6,2.4,px,19.4,pz,m(0x6b7280));B(2.5,1.4,12,px+1,19.4,pz,m(0x6b7280));B(2.2,3,1,px+5,20.6,pz,m(PAL[team%8]))}
  const wc=document.createElement('canvas');wc.width=256;wc.height=64;const wx=wc.getContext('2d'),gr=wx.createLinearGradient(256,0,0,0);gr.addColorStop(0,'rgba(255,255,255,.85)');gr.addColorStop(1,'rgba(255,255,255,0)');wx.fillStyle=gr;wx.fillRect(0,10,256,44);
  const wake=new THREE.Mesh(new THREE.PlaneGeometry(260,46),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(wc),transparent:true,depthWrite:false,fog:true}));wake.rotation.x=-Math.PI/2;wake.position.set(-290,-2.4,0);g.add(wake);
  return g;
}
function makeShip(){
  const g=new THREE.Group(),m=c=>new THREE.MeshStandardMaterial({color:c,roughness:.65,metalness:.3});
  const sh=new THREE.Shape();sh.moveTo(-60,-7);sh.lineTo(40,-7);sh.lineTo(65,0);sh.lineTo(40,7);sh.lineTo(-60,7);sh.closePath();
  const hg=new THREE.ExtrudeGeometry(sh,{depth:10,bevelEnabled:false});hg.rotateX(-Math.PI/2);const hull=new THREE.Mesh(hg,m(0x6b7280));hull.position.y=-3;g.add(hull);
  const B=(w,h,d,x,y,z,c)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m(c));o.position.set(x,y,z);g.add(o)};
  B(30,9,10,-5,12,0,0x9ca3af);B(14,8,8,-5,20,0,0x6b7280);B(10,3,3,25,9,0,0x4b5563);B(10,3,3,-38,9,0,0x4b5563);
  const mast=new THREE.Mesh(new THREE.CylinderGeometry(.5,.8,16,6),m(0x374151));mast.position.set(-5,32,0);g.add(mast);
  return g;
}
function makeBaseCompound(team){
  const g=new THREE.Group(),m=(c,r=.7,mt=.2)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
  const conc=m(0x8b8f94),tan=m(0xb59b6a),dark=m(0x3a3f45),tc=PAL[team%8];
  const B=(w,h,d,x,y,z,mat)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);g.add(o);return o};
  B(230,30,230,0,-14.5,0,m(0x6e7378,.9,0));B(60,18,40,-40,9,-30,conc);B(40,14,60,50,7,-20,tan);B(90,12,30,-20,6,50,tan);B(24,6,24,70,3,60,dark);
  const tw=new THREE.Mesh(new THREE.CylinderGeometry(4,5.5,44,10),conc);tw.position.set(-70,22,40);g.add(tw);B(12,7,12,-70,46,40,dark);
  const dish=new THREE.Mesh(new THREE.SphereGeometry(11,14,8,0,Math.PI),new THREE.MeshBasicMaterial({color:0xe5e7eb,side:THREE.DoubleSide}));dish.position.set(60,28,50);dish.rotation.x=-.6;g.add(dish);
  for(let i=0;i<4;i++){const tk=new THREE.Mesh(new THREE.CylinderGeometry(9,9,14,14),m(0xd1d5db,.5,.3));tk.position.set(-95+i*22,7,-95);g.add(tk)}
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,40,6),dark);pole.position.set(0,20,-100);g.add(pole);
  const flag=new THREE.Mesh(new THREE.PlaneGeometry(18,10),new THREE.MeshBasicMaterial({color:tc,side:THREE.DoubleSide}));flag.position.set(9,35,-100);g.add(flag);
  for(const [x,z] of[[-100,0],[100,10],[0,100],[0,-110]]){B(8,5,8,x,2.5,z,dark);B(1.5,1.5,10,x,7,z-4,dark)}
  return g;
}
function findLand(x0,z0){const wy=MAPS[curMap].waterY;for(let r=0;r<4200;r+=150)for(let a=0;a<16;a++){const x=x0+Math.cos(a*.3927)*r,z=z0+Math.sin(a*.3927)*r;if(H(x,z)>wy+8&&Math.abs(H(x+100,z)-H(x,z))<10&&Math.abs(H(x,z+100)-H(x,z))<10&&airportHeight(x,z)===null)return{x,z}}return{x:x0,z:z0}}
function spawnShip(x,z){const g=makeShip();g.position.set(x,MAPS[curMap].waterY+1,z);g.rotation.y=rnd(0,6.28);S.add(g);objs.push(g);G.tg.push({m:g,hp:120,max:120,alive:true,rad:36,ship:true})}
