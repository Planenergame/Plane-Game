/* ==========================================================================
 * world/city-planning-and-forests.js
 * Town planning, city relocation, forest masks, road texture and buildCitiesAndForests().
 * Moved as-is from the original index.html (lines 2115-2122, 2123-2129, 2130-2130, 2132-2140, 2282-2288, 2303-2303, ...). No code was changed.
 * ========================================================================== */

// ---- city relocation + flatten ----
function relocateCities(M){
  const raw=M.h,ok=(x,z)=>{const y=raw(x,z);return y>M.waterY+14&&y<(FOREST[M.key]?FOREST[M.key].line:260)&&Math.abs(raw(x+130,z)-y)<10&&Math.abs(raw(x,z+130)-y)<10&&Math.abs(raw(x-130,z)-y)<10&&Math.abs(raw(x,z-130)-y)<10&&airportHeight(x,z)===null};
  const out=[];
  for(const ct of M.cities||[]){let f=null;
    for(let r=0;r<=3500&&!f;r+=250)for(let a=0;a<12&&!f;a++){const x=ct.x+Math.cos(a*.5236)*r,z=ct.z+Math.sin(a*.5236)*r;if(ok(x,z))f={x,z}}
    if(f){ct.x=f.x;ct.z=f.z;ct.gy=raw(f.x,f.z);out.push(ct)}}
  M.cities=out;
}
function wrapFlat(M){
  const raw=M.h;
  M.h=(x,z)=>{const v=raw(x,z);if(airportHeight(x,z)!==null)return v;let r=v;const apY=M.apY!==undefined?M.apY:24;
    for(const ap of AIRPORTS){const dx=Math.max(0,Math.abs(x-ap.x)-(ap.wid*.5+95)),dz=Math.max(0,Math.abs(z-ap.z)-(ap.len*.5+110)),d=Math.hypot(dx,dz);if(d<650)r+=(apY-r)*_ss(650,0,d)}
    for(const ct of M.cities||[]){const d=Math.hypot(x-ct.x,z-ct.z);if(d<ct.r*1.4)r+=(ct.gy-r)*_ss(ct.r*1.4,ct.r*.95,d)}
    return r};
}
for(const k of['worldtour','archipelago','highlands','canyon','alpine','sea']){relocateCities(MAPS[k]);wrapFlat(MAPS[k])}
// ---- forest / terrain painting ----
function forestMask(M,x,z,y,slope){
  const F=FOREST[M.key];if(!F)return 0;
  if(y<=M.waterY+5||y>F.line||slope>.26)return 0;
  if(M.treeOK&&!M.treeOK(x,z))return 0;
  if(airportHeight(x,z)!==null)return 0;
  for(const a of AIRPORTS)if(Math.hypot(x-a.x,z-a.z)<900)return 0;
  for(const ct of M.cities||[])if(Math.hypot(x-ct.x,z-ct.z)<ct.r*1.15)return 0;
  return _ss(F.lo,F.hi,fbmv(x/1500+F.seed*13,z/1500+F.seed*7,4))*(1-_ss(F.line*.75,F.line,y));
}
function makeTownPadTex(S,R){
  const N=512,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');x.fillStyle='#8a8474';x.fillRect(0,0,N,N);
  for(let i=0;i<500;i++){x.fillStyle='rgba(70,66,58,'+(Math.random()*.12)+')';x.fillRect(Math.random()*N,Math.random()*N,2+Math.random()*6,2+Math.random()*6)}
  const ppm=N/(2*R*1.04);x.fillStyle='#4b4c4e';const wd=12*ppm;
  for(let k=-12;k<=12;k++){const px=N/2+k*3*S*ppm;x.fillRect(px-wd/2,0,wd,N);x.fillRect(0,px-wd/2,N,wd)}
  const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;
}
// ===== v19: REALISTIC PROCEDURAL TERRAIN SHADING =====
let TOWNS=[];
const GTH=.35;
function planTowns(M,isFree){
  let sd=991;const rng=()=>(sd=(sd*16807)%2147483647)/2147483647;
  TOWNS=(M.cities||[]).map(ct=>({x:ct.x,z:ct.z,r:ct.r,gy:ct.gy,big:true}));
  const wy=M.waterY,F=FOREST[M.key]||{line:260},nV=isFree?14:8,tgt=TOWNS.length+nV;
  for(let a=0;a<500&&TOWNS.length<tgt;a++){
    const x=(rng()-.5)*19000,z=(rng()-.5)*19000,y=H(x,z);
    if(y<=wy+10||y>F.line*.7||airportHeight(x,z)!==null)continue;
    if(Math.abs(H(x+90,z)-y)>8||Math.abs(H(x,z+90)-y)>8)continue;
    if(TOWNS.some(t=>Math.hypot(x-t.x,z-t.z)<1300)||AIRPORTS.some(ap=>Math.hypot(x-ap.x,z-ap.z)<1400))continue;
    TOWNS.push({x,z,r:160+rng()*110,gy:y,big:false});
  }
}
function buildRoadTex(M,isFree){
  const N=2048,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,N,N);x.globalCompositeOperation='lighter';x.lineCap='round';x.lineJoin='round';
  let sd=4711;const rng=()=>(sd=(sd*16807)%2147483647)/2147483647,wy=M.waterY,P=v=>(v+12000)/24000*N;
  const stroke=(pts,css,w)=>{x.strokeStyle=css;x.lineWidth=w;let open=false;x.beginPath();for(const p of pts){if(H(p.x,p.z)<=wy+1.5){if(open)x.stroke();x.beginPath();open=false;continue}if(!open){x.moveTo(P(p.x),P(p.z));open=true}else x.lineTo(P(p.x),P(p.z))}if(open)x.stroke()};
  const nodes=TOWNS.map(t=>({x:t.x,z:t.z}));if(isFree)AIRPORTS.forEach(a=>nodes.push({x:a.x,z:a.z}));
  const used=new Set();
  nodes.forEach((a,i)=>{const near=nodes.map((b,j)=>[j,Math.hypot(a.x-b.x,a.z-b.z)]).filter(e=>e[0]!==i).sort((u,v)=>u[1]-v[1]).slice(0,2);
    for(const [j,d] of near){const key=Math.min(i,j)+'-'+Math.max(i,j);if(used.has(key)||d>9000)continue;used.add(key);const b=nodes[j],mx=(a.x+b.x)/2,mz=(a.z+b.z)/2,px=-(b.z-a.z)/d,pz=(b.x-a.x)/d,jt=(rng()-.5)*d*.25;
      const cv=new THREE.CatmullRomCurve3([new V(a.x,0,a.z),new V(mx+px*jt,0,mz+pz*jt),new V(b.x,0,b.z)]);stroke(cv.getPoints(Math.max(8,Math.floor(d/50))),'rgb(255,0,0)',1.6)}});
  const tracks=isFree?22:14;
  for(let t=0;t<tracks;t++){const src=t<TOWNS.length?TOWNS[t]:{x:(rng()-.5)*18000,z:(rng()-.5)*18000};let px=src.x,pz=src.z,th=rng()*6.28;const pts=[];
    for(let s=0;s<4200;s+=45){pts.push({x:px,z:pz});th+=(fbmv(px/500,pz/500,2)-.5)*.55+(rng()-.5)*.1;px+=Math.cos(th)*45;pz+=Math.sin(th)*45;if(Math.abs(px)>11800||Math.abs(pz)>11800)break}
    stroke(pts,'rgb(0,255,0)',1.1)}
  const t=new THREE.CanvasTexture(c);t.flipY=false;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=8;return t;
}
function buildCitiesAndForests(M,isFreeRoam){
  while(sceneryGroup.children.length)sceneryGroup.remove(sceneryGroup.children[0]);
  cityColliders=[];TERRAIN_U.uRoad.value=buildRoadTex(M,isFreeRoam);
  let sd=991;const rng=()=>(sd=(sd*16807)%2147483647)/2147483647,wy=M.waterY;
  const wpal=[0xd9cfb8,0xc8bda3,0xb7a98f,0xa9988a,0xcfc6b2,0x9b9c9a],rpal=[0x8b4a38,0x7a4030,0x4d5157,0x5e4638,0x6b5044],ca=Math.cos(GTH),sa=Math.sin(GTH),S0=36;
  const walls=[],roofs=[];
  for(const T of TOWNS){
    const K=Math.ceil(T.r*1.1/S0),gi0=Math.round((T.x*ca+T.z*sa)/S0),gj0=Math.round((-T.x*sa+T.z*ca)/S0);
    for(let gi=gi0-K;gi<=gi0+K;gi++)for(let gj=gj0-K;gj<=gj0+K;gj++){
      if(gi%3===0||gj%3===0)continue;
      const bx=gi*S0*ca-gj*S0*sa,bz=gi*S0*sa+gj*S0*ca,dd=Math.hypot(bx-T.x,bz-T.z)/T.r;if(dd>1)continue;
      if(rng()>(T.big?.88:.5))continue;
      const x=bx+(rng()-.5)*4,z=bz+(rng()-.5)*4,gy=T.big?T.gy:H(x,z);if(gy<=wy+3)continue;
      let w=15+rng()*9,d=13+rng()*9,h=(T.big?8+(1-dd)*11:6)+rng()*5,rot=-GTH+(rng()<.5?0:Math.PI/2);
      if(T.big&&dd<.25){h+=8+rng()*8;w+=5}
      if(d>w){const t=w;w=d;d=t;rot+=Math.PI/2}
      walls.push([x,gy-3,z,w,h+3,d,rot,wpal[Math.floor(rng()*wpal.length)]]);roofs.push([x,gy+h,z,w*1.06,h*.4+2,d*1.06,rot,rpal[Math.floor(rng()*rpal.length)]]);
      cityColliders.push({x,z,hw:Math.max(w,d)/2+1,hd:Math.max(w,d)/2+1,topY:gy+h+h*.4+2});
    }
  }
  const shadeGeo=(g,a,b)=>{const pa=g.attributes.position,cl=new Float32Array(pa.count*3);let mn=1e9,mx=-1e9;for(let i=0;i<pa.count;i++){mn=Math.min(mn,pa.getY(i));mx=Math.max(mx,pa.getY(i))}for(let i=0;i<pa.count;i++){const s=a+(b-a)*(pa.getY(i)-mn)/(mx-mn||1);cl[i*3]=cl[i*3+1]=cl[i*3+2]=s}g.setAttribute('color',new THREE.BufferAttribute(cl,3));return g};
  const wallGeo=shadeGeo(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),.7,1);
  const tri=new THREE.Shape();tri.moveTo(-.5,0);tri.lineTo(.5,0);tri.lineTo(0,1);tri.closePath();
  const roofGeo=shadeGeo(new THREE.ExtrudeGeometry(tri,{depth:1,bevelEnabled:false}).translate(0,0,-.5).rotateY(Math.PI/2),.65,1);
  const sh=(SETTINGS.gfx==='high'||SETTINGS.gfx==='ultra'),dm=new THREE.Object3D(),cc=new THREE.Color();
  const facade=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#f1ede2';x.fillRect(0,0,128,128);
    for(let r=0;r<2;r++)for(let k=0;k<3;k++){x.fillStyle='#4f5a64';x.fillRect(14+k*38,18+r*56,22,32);x.fillStyle='#e0d9c6';x.fillRect(12+k*38,16+r*56,26,3);x.fillRect(24+k*38,18+r*56,2,32)}
    const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t})();
  const mkIM=(geo,mat,arr)=>{if(!arr.length)return;const im=new THREE.InstancedMesh(geo,mat,arr.length);arr.forEach((a,i)=>{dm.position.set(a[0],a[1],a[2]);dm.rotation.set(0,a[6],0);dm.scale.set(a[3],a[4],a[5]);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);im.setColorAt(i,cc.setHex(a[7]))});im.frustumCulled=false;im.castShadow=sh;im.receiveShadow=true;sceneryGroup.add(im)};
  mkIM(wallGeo,new THREE.MeshStandardMaterial({map:facade,vertexColors:true,roughness:.9}),walls);
  mkIM(roofGeo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}),roofs);
}
