/* ==========================================================================
 * fx/particles-and-explosions.js
 * Bullet pool, particle pool, puff(), boom() and updFx().
 * Moved as-is from the original index.html (lines 3567-3567, 3568-3568, 3569-3569, 3570-3570, 3571-3571, 3572-3576, ...). No code was changed.
 * ========================================================================== */

const bl=[],bg=new THREE.BoxGeometry(.42,.42,10.5),bm=new THREE.MeshBasicMaterial({color:0xfff08a});
for(let i=0;i<320;i++){const m=new THREE.Mesh(bg,bm);m.visible=false;S.add(m);bl.push({m,on:false,v:new V,life:0})}
const pf=[],pg=new THREE.IcosahedronGeometry(1,1);
for(let i=0;i<240;i++){const m=new THREE.Mesh(pg,new THREE.MeshBasicMaterial({transparent:true}));m.visible=false;S.add(m);pf.push({m,life:0,max:1,v:new V,s:1})}
let pi=0;
function puff(p,s,c,life,v){
  if(SETTINGS.gfx==='low' && Math.random()<0.45)return;
  const q=pf[pi++%pf.length];
  q.m.position.copy(p);q.m.material.color.setHex(c);q.s=s;q.life=q.max=life;q.v.copy(v||new V);q.m.visible=true;
}
function boom(p,s){
  SFX.explode(s);
  for(let i=0;i<16;i++)puff(p,s*rnd(.5,1.2),i%2?0xff7a1a:0x2b2b2b,rnd(.6,1.4),new V(rnd(-1,1),rnd(-.3,1),rnd(-1,1)).multiplyScalar(s*2.3));
}
function updFx(dt){
  for(const q of pf)if(q.life>0){
    q.life-=dt;q.m.position.addScaledVector(q.v,dt);
    const k=q.life/q.max;q.m.scale.setScalar(q.s*(2-k));q.m.material.opacity=k;
    if(q.life<=0)q.m.visible=false;
  }
}
