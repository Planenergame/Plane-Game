/* ==========================================================================
 * world/terrain-material-and-painting.js
 * Terrain colouring (paintTerrain), terrain shader material, detail textures and horizon mesh.
 * Moved as-is from the original index.html (lines 2172-2178, 2180-2180, 2304-2304, 2317-2338, 2339-2344, 2345-2380, ...). No code was changed.
 * ========================================================================== */

function makeDetailTex2(){
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#f0f0ec';x.fillRect(0,0,256,256);
  for(let i=0;i<900;i++){const px=Math.random()*256,py=Math.random()*256,r=3+Math.random()*9,v=Math.random()<.55?'rgba(40,46,30,'+(.10+Math.random()*.18)+')':'rgba(255,255,235,'+(.12+Math.random()*.2)+')';
    for(const ox of[-256,0,256])for(const oy of[-256,0,256]){x.fillStyle=v;x.beginPath();x.ellipse(px+ox,py+oy,r,r*.8,0,0,7);x.fill()}}
  for(let i=0;i<1400;i++){x.fillStyle='rgba(60,60,40,'+(Math.random()*.08)+')';x.fillRect(Math.random()*256,Math.random()*256,1,2+Math.random()*3)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;
}
// ---- towns, forests, roads ----
let horizonMesh=null;
const TERRAIN_U={uRoad:{value:null},uAutumn:{value:0},uRockMix:{value:1},uCamPos:{value:new V()},uGth:{value:GTH}};
function paintTerrain(M,mapKey,g,snowC){
  const p=g.attributes.position,nrm=g.attributes.normal,n=p.count,side=Math.round(Math.sqrt(n)),col=new Float32Array(n*3),fo=new Float32Array(n),tw=new Float32Array(n),cvA=new Float32Array(n),hs=new Float32Array(n),c=new THREE.Color(),t2=new THREE.Color();
  for(let i=0;i<n;i++)hs[i]=p.getY(i);
  const rock=new THREE.Color(0x77705f),sand=new THREE.Color(0xd2c592),karst=mapKey==='archipelago',lime=new THREE.Color(0xb7ae94),lime2=new THREE.Color(0x8c836f);
  for(let i=0;i<n;i++){
    const x=p.getX(i),z=p.getZ(i),y=hs[i],slope=1-nrm.getY(i);
    c.setHex(M.biome?M.biome(x,z,y):M.color(y));c.offsetHSL(0,-.14,-.05);
    const gx=i%side,gz=(i/side)|0;let cv=0;if(gx>0&&gx<side-1&&gz>0&&gz<side-1)cv=hs[i]-(hs[i-1]+hs[i+1]+hs[i-side]+hs[i+side])*.25;cvA[i]=cv;
    const m1=fbmv(x/900,z/900,3)-.5;c.offsetHSL(m1*.03,m1*.08,m1*.12);
    if(y>M.waterY+4){
      if(M.fields&&slope<.16){const f=fbmv(x/380+4,z/380+9,3);if(f>.52)t2.setHex(0xb2a066),c.lerp(t2,clamp((f-.52)*2.6,0,.5));const q=hash2(Math.floor(x/210),Math.floor(z/260),5);c.offsetHSL((q-.5)*.03,(q-.5)*.08,(q-.5)*.08)}
      const fm=forestMask(M,x,z,y,slope);if(fm>0)fo[i]=fm;
      if(karst){if(slope>.12){t2.copy(lime).lerp(lime2,.5+.5*Math.sin(y*.45+x*.01));c.lerp(t2,clamp((slope-.1)*5,0,.95))}}
      else if(slope>.16)c.lerp(rock,clamp((slope-.16)*3,0,.8));
    }
    if(y<=M.waterY+3.2&&y>M.waterY-4&&mapKey!=='canyon')c.lerp(sand,.5);
    if(ENVNOW.wx==='snow'&&y>M.waterY+1){const flat=clamp(1-slope*3,0,1);c.lerp(snowC,clamp((M.snow===undefined?.3:M.snow)*(.55+.45*flat),0,.95))}
    let tm=0;for(const T of TOWNS){const d=Math.hypot(x-T.x,z-T.z);tm=Math.max(tm,1-_ss(T.r*.95,T.r*1.2,d))}
    tw[i]=tm;col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;
  }
  g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('aForest',new THREE.BufferAttribute(fo,1));g.setAttribute('aTown',new THREE.BufferAttribute(tw,1));g.setAttribute('aCurv',new THREE.BufferAttribute(cvA,1));
}
const NOISE_GLSL=`
float hsh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vno(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hsh(i),hsh(i+vec2(1.,0.)),f.x),mix(hsh(i+vec2(0.,1.)),hsh(i+vec2(1.,1.)),f.x),f.y);}
float fbm4(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vno(p);p*=2.03;a*=.5;}return s;}
vec3 crown(vec2 p){vec2 ip=floor(p),fp=fract(p);float md=8.;vec2 mid=vec2(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec2 o=vec2(hsh(ip+g),hsh(ip+g+7.3));vec2 r=g+o-fp;float d=dot(r,r);if(d<md){md=d;mid=ip+g;}}return vec3(sqrt(md),hsh(mid+3.1),hsh(mid+11.7));}
`;
function makeTerrainMat(){
  const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.93,metalness:0});
  m.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,TERRAIN_U);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aForest;attribute float aTown;attribute float aCurv;varying float vForest;varying float vTown;varying float vCurv;varying vec3 vWP;varying vec3 vWN;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;vWN=normalize((modelMatrix*vec4(normal,0.)).xyz);vForest=aForest;vTown=aTown;vCurv=aCurv;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vForest;varying float vTown;varying float vCurv;varying vec3 vWP;varying vec3 vWN;uniform sampler2D uRoad;uniform float uAutumn;uniform float uRockMix;uniform vec3 uCamPos;uniform float uGth;\n'+NOISE_GLSL)
      .replace('#include <color_fragment>',`
float bh=0.;
vec2 p=vWP.xz;float dist=length(vWP-uCamPos);float far=smoothstep(2200.,6500.,dist);
float g1=fbm4(p/28.),g2=fbm4(p/5.5),g3=vno(p*1.2);
vec3 col=vColor*(0.80+0.40*mix(g1*.55+g2*.45,.5,far));
float fmask=smoothstep(.40,.60,vForest+(fbm4(p/75.)-.5)*.32);
vec3 c1=crown(p/13.),c2=crown(p/6.2+3.7);
float d1=clamp(1.-c1.x*c1.x*1.7,0.,1.),d2=clamp(1.-c2.x*c2.x*1.7,0.,1.);
float shade=mix(.30,1.15,d1*.62+d2*.38);
vec3 leaf=mix(vec3(.09,.20,.07),vec3(.24,.38,.13),c1.y);
leaf=mix(leaf,vec3(.50,.38,.10),step(.9,c1.z)*uAutumn);
vec3 canopy=mix(vColor*.75,leaf*shade,1.-far*.65);
col=mix(col,canopy,fmask);
bh+=fmask*(d1*3.+d2*1.1)*(1.-far)+(g2-.5)*.5*(1.-fmask)*(1.-far);
float sl=1.-vWN.y;float rk=smoothstep(.52,.80,sl+(fbm4(p/9.)-.5)*.14);
float strata=.5+.5*sin(vWP.y*.55+fbm4(p/42.)*3.);
vec3 rockC=mix(vec3(.40,.37,.32),vec3(.66,.62,.54),strata*(.55+.45*fbm4(vec2(p.x+p.y,vWP.y*.5)/7.)));
col=mix(col,rockC,rk*uRockMix);bh+=rk*vno(p*.9+vWP.y*.35)*2.2;
vec4 rdv=texture2D(uRoad,(vWP.xz+12000.)/24000.);
col=mix(col,vec3(.56,.47,.31)*(.85+.3*g3),clamp(rdv.g*1.7,0.,.8));col=mix(col,vec3(.20,.20,.21),clamp(rdv.r*1.9,0.,.9));
if(vTown>.02){vec2 q=vec2(dot(p,vec2(cos(uGth),sin(uGth))),dot(p,vec2(-sin(uGth),cos(uGth))));vec2 mm=abs(q-108.*floor(q/108.+.5));float st=1.-smoothstep(4.,6.5,min(mm.x,mm.y));vec3 town=mix(vec3(.47,.44,.39)*(.8+.4*g2),vec3(.19,.19,.2),st);col=mix(col,town,smoothstep(.15,.7,vTown));}
col*=clamp(1.+vCurv*.012,.7,1.18);
diffuseColor.rgb=col;`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 sx=dFdx(-vViewPosition.xyz),sy=dFdy(-vViewPosition.xyz),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);vec2 dh=vec2(dFdx(bh),dFdy(bh));vec3 gr=sign(det)*(dh.x*r1+dh.y*r2);normal=normalize(abs(det)*normal-gr*.9);}`);
    m.userData.u=sh.uniforms;
  };
  return m;
}
function terrainStyle(M){TERRAIN_U.uAutumn.value=M.key==='highlands'?1:M.key==='worldtour'?.6:0;TERRAIN_U.uRockMix.value=M.key==='canyon'?.2:1}
function buildHorizon(){if(horizonMesh){S.remove(horizonMesh);horizonMesh.geometry.dispose();horizonMesh=null}}
// ===== TERRAIN DETAIL =====
function makeDetailTex(){
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  x.fillStyle='#ededed';x.fillRect(0,0,256,256);
  for(let i=0;i<2600;i++){const v=200+Math.floor(Math.random()*55),r=Math.random()*3+.6;x.fillStyle='rgba('+v+','+v+','+v+',.5)';
    for(const ox of[-256,0,256])for(const oy of[-256,0,256]){const px=Math.random()*256;}
    const px=Math.random()*256,py=Math.random()*256;x.beginPath();x.arc(px,py,r,0,7);x.fill();
    if(px<8||px>248||py<8||py>248){x.beginPath();x.arc((px+128)%256,(py+128)%256,0,0,7);}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}
