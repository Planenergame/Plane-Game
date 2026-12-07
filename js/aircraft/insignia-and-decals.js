/* ==========================================================================
 * aircraft/insignia-and-decals.js
 * National insignia list / textures and addDecals() (markings on the aircraft).
 * Moved as-is from the original index.html (lines 2665-2674, 2675-2675, 2676-2710, 2711-2737). No code was changed.
 * ========================================================================== */

// ===== NATION INSIGNIA (flags/roundels from many countries & eras) =====
const INSIGNIA=[['none','None (no insignia)'],
 ['usa_ww2','USA · Star & Bars (WW2)'],['usa_modern','USA · Blue Star Roundel (Modern)'],
 ['uk_ww2','UK · RAF Type C Roundel (WW2)'],['uk_modern','UK · RAF Roundel (Modern)'],
 ['ger_ww2','Germany · Balkenkreuz (WW2)'],['ger_modern','Germany · Bundeswehr Cross'],
 ['ussr_ww2','USSR · Red Star (WW2)'],['ussr_cold','USSR · Red Star (Cold War)'],
 ['jpn_ww2','Japan · Hinomaru (WW2)'],['jpn_modern','Japan · JASDF Roundel'],
 ['fra','France · Tricolor Roundel'],['ita','Italy · Roundel'],['chn','China · PLAAF Star'],
 ['isr','Israel · Star of David'],['can','Canada · Maple Leaf'],['pol','Poland · Checkerboard'],
 ['swe','Sweden · Roundel'],['kor','South Korea · Taegeuk'],['ind','India · Tricolor Roundel'],
 ['fin','Finland · Roundel'],['tur','Turkey · Crescent & Star'],['esp','Spain · Roundel']];
const _insTex={};
function insigTex(id){
  if(_insTex[id])return _insTex[id];
  const cv=document.createElement('canvas');cv.width=cv.height=512;const x=cv.getContext('2d'),C=128,R=118;x.scale(2,2);
  const disc=(r,col)=>{x.fillStyle=col;x.beginPath();x.arc(C,C,r,0,7);x.fill()};
  const rr=a=>a.forEach(([f,col])=>disc(R*f,col));
  const star=(cx,cy,Ro,Ri,col,rot=-Math.PI/2,n=5)=>{x.fillStyle=col;x.beginPath();for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,r=i%2?Ri:Ro;x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}x.closePath();x.fill()};
  const cross=(a,b,L,col)=>{x.fillStyle=col;for(let i=0;i<4;i++){x.save();x.translate(C,C);x.rotate(i*Math.PI/2);x.beginPath();x.moveTo(-a,0);x.lineTo(a,0);x.lineTo(b,-L);x.lineTo(-b,-L);x.closePath();x.fill();x.restore()}};
  const BL='#1a3a8c',RD='#d0202a',WH='#ffffff';
  switch(id){
    case 'usa_ww2':disc(R*.62,WH);disc(R*.58,'#17398f');star(C,C,R*.5,R*.2,WH);x.fillStyle=WH;x.fillRect(6,C-22,44,44);x.fillRect(206,C-22,44,44);x.strokeStyle='#17398f';x.lineWidth=4;x.strokeRect(6,C-22,44,44);x.strokeRect(206,C-22,44,44);break;
    case 'usa_modern':disc(R*.95,WH);disc(R*.86,'#1b3a86');star(C,C,R*.66,R*.26,WH);break;
    case 'uk_ww2':rr([[1,'#f2c200'],[.82,BL],[.58,WH],[.3,RD]]);break;
    case 'uk_modern':rr([[1,BL],[.62,WH],[.3,RD]]);break;
    case 'fra':rr([[1,BL],[.67,WH],[.33,RD]]);break;
    case 'ita':rr([[1,'#0b8a3e'],[.67,WH],[.33,RD]]);break;
    case 'fin':rr([[1,'#0b4aa8'],[.66,WH],[.32,'#0b4aa8']]);break;
    case 'swe':rr([[1,'#0b4aa8'],[.72,'#f6c500'],[.46,'#0b4aa8']]);break;
    case 'esp':rr([[1,RD],[.66,'#f6c500'],[.33,RD]]);break;
    case 'ind':rr([[1,'#ff9933'],[.7,WH],[.42,'#138808']]);disc(R*.14,BL);break;
    case 'jpn_ww2':disc(R*.84,WH);disc(R*.72,'#c8102e');break;
    case 'jpn_modern':disc(R*.92,WH);disc(R*.76,'#c8102e');break;
    case 'ger_ww2':cross(R*.24,R*.34,R*.98,WH);cross(R*.17,R*.27,R*.9,'#111');break;
    case 'ger_modern':cross(R*.2,R*.36,R*.98,WH);cross(R*.13,R*.29,R*.9,'#111');break;
    case 'ussr_ww2':star(C,C,R*.98,R*.4,'#111');star(C,C,R*.9,R*.36,'#c1121f');break;
    case 'ussr_cold':star(C,C,R*.98,R*.4,WH);star(C,C,R*.88,R*.35,'#c1121f');break;
    case 'chn':star(C,C,R*.98,R*.4,WH);star(C,C,R*.88,R*.35,'#d2141b');x.fillStyle='#ffd200';x.font='bold 40px sans-serif';x.textAlign='center';x.fillText('8·1',C,C+14);break;
    case 'tur':disc(R*.95,'#e30a17');x.fillStyle=WH;x.beginPath();x.arc(C-8,C,R*.5,0,7);x.fill();x.fillStyle='#e30a17';x.beginPath();x.arc(C+8,C,R*.42,0,7);x.fill();star(C+38,C,R*.2,R*.08,WH);break;
    case 'isr':disc(R*.95,WH);x.strokeStyle='#0038b8';x.lineWidth=14;x.beginPath();x.arc(C,C,R*.9,0,7);x.stroke();x.lineWidth=11;for(const d of[1,-1]){x.beginPath();for(let i=0;i<3;i++){const a=-Math.PI/2*d+i*2*Math.PI/3;x.lineTo(C+Math.cos(a)*R*.62,C+Math.sin(a)*R*.62)}x.closePath();x.stroke()}break;
    case 'can':disc(R*.95,RD);disc(R*.84,WH);x.fillStyle='#d52b1e';x.beginPath();[[0,-1],[.18,-.62],[.45,-.7],[.38,-.3],[.78,-.45],[.65,-.1],[.9,.05],[.5,.2],[.58,.5],[.15,.38],[.1,.8],[-.1,.8],[-.15,.38],[-.58,.5],[-.5,.2],[-.9,.05],[-.65,-.1],[-.78,-.45],[-.38,-.3],[-.45,-.7],[-.18,-.62]].forEach(([a,b])=>x.lineTo(C+a*R*.58,C+b*R*.58));x.closePath();x.fill();break;
    case 'pol':{const q=R*.8;x.fillStyle=WH;x.fillRect(C-q,C-q,q*2,q*2);x.fillStyle=RD;x.fillRect(C,C-q,q,q);x.fillRect(C-q,C,q,q);x.strokeStyle=RD;x.lineWidth=4;x.strokeRect(C-q,C-q,q*2,q*2);break}
    case 'kor':disc(R*.95,WH);x.fillStyle='#cd2e3a';x.beginPath();x.arc(C,C,R*.62,Math.PI,0);x.fill();x.fillStyle='#0047a0';x.beginPath();x.arc(C,C,R*.62,0,Math.PI);x.fill();x.fillStyle='#cd2e3a';x.beginPath();x.arc(C-R*.31,C,R*.31,0,7);x.fill();x.fillStyle='#0047a0';x.beginPath();x.arc(C+R*.31,C,R*.31,0,7);x.fill();break;
    default:rr([[1,BL],[.6,WH],[.3,RD]]);
  }
  const t=new THREE.CanvasTexture(cv);t.anisotropy=4;return _insTex[id]=t;
}
function addDecals(g,d,id){
  g.updateMatrixWorld(true);
  const tex=insigTex(id),rc=new THREE.Raycaster();
  const mat=new THREE.MeshStandardMaterial({map:tex,transparent:true,depthWrite:false,roughness:.6,metalness:0,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
  const place=(o,dir,targets,sz,up,parent)=>{
    rc.set(o,dir.clone().normalize());rc.far=1e3;const h=rc.intersectObjects(targets,false)[0];if(!h||!h.face)return;
    const n=h.face.normal.clone().transformDirection(h.object.matrixWorld).normalize();if(n.dot(dir)>0)n.negate();
    const r=new V().crossVectors(up,n).normalize(),b=new V().crossVectors(n,r).normalize();
    const geo=new THREE.PlaneGeometry(sz,sz,14,14),pa=geo.attributes.position;
    for(let k=0;k<pa.count;k++){
      const p0=h.point.clone().addScaledVector(r,pa.getX(k)).addScaledVector(b,pa.getY(k));
      rc.set(p0.clone().addScaledVector(n,.9),n.clone().negate());rc.far=2;
      const hh=rc.intersectObjects(targets,false)[0];let q=p0.clone().addScaledVector(n,.02);
      if(hh){const nn=hh.face.normal.clone().transformDirection(hh.object.matrixWorld).normalize();if(nn.dot(n)<0)nn.negate();q=hh.point.clone().addScaledVector(nn,.018)}
      pa.setXYZ(k,q.x,q.y,q.z)}
    geo.computeVertexNormals();
    if(parent)geo.applyMatrix4(new THREE.Matrix4().copy(parent.matrixWorld).invert());
    (parent||g).add(new THREE.Mesh(geo,mat));
  };
  const fuse=g.children.find(o=>o.isMesh&&o.geometry&&o.geometry.type==='LatheGeometry');
  if(fuse){const bb=new THREE.Box3().setFromObject(fuse),z3=bb.getSize(new V()),c=bb.getCenter(new V()),sz=Math.max(.8,Math.min(z3.y,z3.x,2.4));
    for(const sg of[-1,1])place(new V(sg*(z3.x+4),c.y+z3.y*.05,c.z+z3.z*.2),new V(-sg,0,0),[fuse],sz,new V(0,1,0))}
  for(const [nm,sg] of[['wl',-1],['wr',1]]){const w=g.getObjectByName(nm);if(!(w&&w.isMesh))continue;
    const bb=new THREE.Box3().setFromObject(w),z3=bb.getSize(new V()),root=sg>0?bb.min.x:bb.max.x,tip=sg>0?bb.max.x:bb.min.x,x=root+(tip-root)*.6,zc=(bb.min.z+bb.max.z)/2,sz=Math.max(.6,Math.min(z3.z*.85,z3.x*.42,2.4));
    place(new V(x,bb.max.y+5,zc),new V(0,-1,0),[w],sz,new V(0,0,-1),w);place(new V(x,bb.min.y-5,zc),new V(0,1,0),[w],sz,new V(0,0,-1),w)}
  const t=g.getObjectByName('t');if(t&&t.isMesh){const bb=new THREE.Box3().setFromObject(t),z3=bb.getSize(new V()),c=bb.getCenter(new V());place(new V(6,c.y,c.z),new V(-1,0,0),[t],Math.max(.35,Math.min(z3.y,z3.z)*.75),new V(0,1,0),t)}
}
