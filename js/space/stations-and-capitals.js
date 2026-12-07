/* ==========================================================================
 * space/stations-and-capitals.js
 * makeCapital() capital ships and spawnStation() enemy stations for Deep Space.
 * Moved as-is from the original index.html (lines 1607-1615, 1627-1631). No code was changed.
 * ========================================================================== */

function makeCapital(team,fac){
  const g=new THREE.Group(),emp=fac==='empire',M=(c,r=.5,m=.5)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
  const hull=M(emp?0x7b8087:0xcfc7b8,.5,.5),dark=M(0x30353a),glow=new THREE.MeshBasicMaterial({color:emp?0x9fd0ff:0xffb060});
  const B=(w,h,d,x,y,z,mt)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mt);o.position.set(x,y,z);g.add(o);return o};
  if(emp){const sh=new THREE.Shape();sh.moveTo(0,-330);sh.lineTo(120,170);sh.lineTo(-120,170);sh.closePath();const geo=new THREE.ExtrudeGeometry(sh,{depth:26,bevelEnabled:false});geo.rotateX(-Math.PI/2);geo.translate(0,-13,0);const w=new THREE.Mesh(geo,hull);w.rotation.y=Math.PI;g.add(w);
    B(60,26,70,0,34,110,hull);B(90,10,34,0,52,118,dark);for(const x of[-60,0,60]){const e=new THREE.Mesh(new THREE.CylinderGeometry(16,16,6,16).rotateX(Math.PI/2),glow);e.position.set(x,0,172);g.add(e)}}
  else{const e=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),hull);e.scale.set(70,42,330);g.add(e);B(30,34,60,0,44,100,hull);for(const x of[-40,40]){const t=new THREE.Mesh(new THREE.CylinderGeometry(14,14,6,16).rotateX(Math.PI/2),glow);t.position.set(x,0,325);g.add(t)}B(8,70,90,0,40,-40,dark)}
  return g;
}
function spawnStation(x,y,z){
  const g=new THREE.Group(),mt=new THREE.MeshStandardMaterial({color:0x9aa1a8,roughness:.5,metalness:.6});
  g.add(new THREE.Mesh(new THREE.SphereGeometry(40,20,14),mt));const r=new THREE.Mesh(new THREE.TorusGeometry(70,6,8,32),mt);r.rotation.x=Math.PI/2;g.add(r);
  g.position.set(x,y,z);S.add(g);objs.push(g);G.tg.push({m:g,hp:260,max:260,alive:true,rad:80,ship:true});
}
