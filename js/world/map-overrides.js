/* ==========================================================================
 * world/map-overrides.js
 * Later map refinements layered over MAPS in their original order: biomes, canyon, highlands, archipelago, alpine, sea, space, snow, landscape redesign.
 * Moved as-is from the original index.html (lines 1369-1369, 1370-1379, 1380-1380, 1382-1382, 1382-1382, 1382-1382, ...). No code was changed.
 * ========================================================================== */

const wtClimate=(x,z)=>[Math.sin(z*.00042+.6)*.6+Math.sin(x*.00021)*.2,Math.sin(x*.00037+1.3)*Math.cos(z*.00029)+.3*Math.sin((x+z)*.0006)];
MAPS.worldtour.biome=(x,z,y)=>{
  if(y<9)return MAPS.worldtour.color(y);
  const [t,wv]=wtClimate(x,z);
  if(y>300)return 0xf8fafc; if(y>200)return 0x7b8380;
  if(t<-.38)return y>70?0xe9eef2:0xcfd8de;
  if(t>.32&&wv<.1)return y>110?0xb08a58:0xd8b878;
  if(t>.32)return 0x1f6b2b;
  if(wv<-.35)return 0xa8a050;
  return y<55?0x3a8540:0x587846;
};
MAPS.worldtour.treeOK=(x,z)=>{const [t,wv]=wtClimate(x,z);return !(t<-.38)&&!(t>.32&&wv<.1)};
// ── FINAL MAP OVERRIDES (pretty redesign) ──
MAPS.canyon.apY=430;
MAPS.canyon.landmarks=[];
MAPS.canyon.cities=[];
MAPS.canyon.sky=0xe0a870;
MAPS.canyon.fog=0xf0c8a0;
MAPS.canyon.waterCol=0x2a8a90;
MAPS.canyon.h=(x,z)=>{
  const apH=airportHeight(x,z);if(apH!==null)return apH;
  const plateau=430+fbm(x*.6,z*.6)*.1;
  const cx=1500+Math.sin(z*.00055-.4)*1000+Math.sin(z*.0016)*300;
  const wid=850+420*Math.sin(z*.0007+.5)+200*Math.sin(z*.002),d=Math.abs(x-cx);
  const cx2=Math.sin(x*.0006+2)*1500+Math.sin(x*.0017)*400-1600,d2=Math.abs(z-cx2),w2=420+160*Math.sin(x*.001);
  const t1=_ss(wid*.35,wid*1.5,d),side=1-(1-_ss(w2*.3,w2*1.4,d2))*_ss(-300,300,x-cx),t=Math.min(t1,side);
  const bed=6+Math.abs(fbm(x*3,z*3))*.03,steps=7,st=Math.floor(t*steps)/steps,tt=st+_ss(.55,1,t*steps-Math.floor(t*steps))/steps;
  return bed+(plateau-bed)*Math.pow(tt,1.12)+fbm(x*2.3,z*2.3)*.045*t*(1-t)*4;
};
// Layered canyon strata — turquoise river, red sandstone, pale rim
MAPS.canyon.color=y=>y<14?0x2a8a90:y<40?0xa85a28:y<80?0xc07038:y<130?0xd08848:y<190?0xe0a060:y<280?0xe8b878:y<370?0xf0d0a0:0xd8c890;
MAPS.highlands.fields=MAPS.archipelago.fields=MAPS.worldtour.fields=true;
MAPS.highlands.sky=0x7ec8f0;
MAPS.highlands.fog=0xc0e0f5;
MAPS.highlands.waterCol=0x1a7090;
MAPS.highlands.h=(x,z)=>{
  const ap=airportHeight(x,z);if(ap!==null)return ap;
  if(Math.hypot(x-1800,z+1600)<520||Math.hypot(x+1400,z+2200)<480)return 44;
  const n=fbmv(x/3200,z/3200,5),m=fbmv(x/950+7,z/950+3,4),r=fbmv(x/5200+21,z/5200,3),rv=Math.abs(Math.sin(x*.00036+Math.sin(z*.0007)*1.4+r*3));
  return Math.max(10,22+Math.pow(n,1.6)*380*(.55+r*.9)+m*40-Math.max(0,.16-rv)*420);
};
MAPS.highlands.color=y=>y<19?0x1a7090:y<26?0xb8a888:y<40?0x90a060:y<75?0x3c8844:y<120?0x4c7850:y<180?0x687868:0x909890;
MAPS.archipelago.sky=0x62c4f0;
MAPS.archipelago.fog=0xb0e0f5;
MAPS.archipelago.waterCol=0x0d7a9e;
MAPS.archipelago.h=(x,z)=>{
  const ap=airportHeight(x,z);if(ap!==null)return ap;
  if(Math.hypot(x-2400,z+2200)<950)return -10;
  const dL=Math.hypot(x+2100,z-1900);if(dL<240)return 12;if(dL<520)return -8;
  let isl=islandField(x,z,2200,.62,320,900,50,190,11)+islandField(x,z,800,.3,40,120,22,60,15);
  for(const a of AIRPORTS){const dd=Math.hypot(x-a.x,(z-a.z)*.45);if(dd<1500)isl=Math.max(isl,34*_ss(1500,350,dd))}
  return Math.max(-30,isl-14+(isl>0?(fbmv(x/400,z/400,3)-.5)*30:0));
};
MAPS.archipelago.color=y=>y<0.5?0x1288b0:y<4?0x20a0c0:y<10?0xf2e4b0:y<22?0xd8c080:y<55?0x38a048:y<100?0x4a8850:0x889890;
MAPS.alpine.apY=36;
MAPS.alpine.landmarks=[];
MAPS.alpine.sky=0x88b8e0;
MAPS.alpine.fog=0xc0d8f0;
MAPS.alpine.waterCol=0x1a6088;
MAPS.alpine.h=(x,z)=>{
  const apH=airportHeight(x,z);if(apH!==null)return apH;
  const d=Math.hypot(x,z),ring=_ss(3600,6600,d),pass=Math.pow(Math.abs(Math.cos(Math.atan2(z,x)*2.5)),.7),rid=ridged(x,z);
  let m=0;for(const [px,pz,pr,ph] of[[2300,-2200,820,560],[-3000,300,900,640],[600,3300,780,470],[-600,-3600,700,500]]){const dd=Math.hypot(x-px,z-pz)/pr;m=Math.max(m,Math.exp(-dd*dd*1.6)*ph*(.55+.9*rid))}
  return Math.max(18,34+Math.abs(fbm(x*1.1,z*1.1))*.8+ring*(.4+.6*pass)*rid*1050+m);
};
MAPS.alpine.color=y=>y<24?0x1a6088:y<55?0x2a6040:y<110?0x3c6c48:y<200?0x5a6e5c:y<320?0x808888:y<450?0xb0b8c0:y<560?0xd8e0e8:0xf4f8fc;
// Open ocean with sparse tropical isles
MAPS.sea={sky:0x58b8f0,fog:0xa8d8f5,waterY:0,waterCol:0x0c6a9a,seaK:1.4,apY:14,
  h:(x,z)=>{
    const apH=airportHeight(x,z);if(apH!==null)return apH;
    let isl=islandField(x,z,3400,.22,260,780,60,200,1)+islandField(x,z,900,.1,35,100,28,70,5);
    for(const ap of AIRPORTS){const dd=Math.hypot(x-ap.x,(z-ap.z)*.45);if(dd<1500)isl=Math.max(isl,34*_ss(1500,350,dd))}
    return Math.max(-32+Math.sin(x*.0007)*8,isl-16+(isl>0?fbm(x*2,z*2)*.03:0));
  },
  color:y=>y<2?0xf0e0b0:y<8?0xd8c888:y<35?0x3c9040:y<80?0x508848:0x787870,
  clouds:40,cloudCol:0xffffff,landmarks:[],cities:[],treeTint:0x2a7838,treeType:'deciduous'};
// ----- worldtour biomes -----
const WT_ANCH=[[-2400,1800,'desert'],[4200,3800,'desert'],[2800,2200,'jungle'],[1800,-1600,'temperate'],[-1400,-2200,'med'],[-4400,-4200,'mountain'],[-3200,4400,'temperate'],[4800,-4600,'temperate'],[0,6500,'desert'],[0,-6500,'tundra'],[-6500,0,'temperate'],[6500,0,'jungle']];
const wtBiome=(x,z)=>{const nz=(fbmv(x/1800,z/1800,3)-.5)*1500;let best='temperate',bd=1e9;for(const [ax,az,b] of WT_ANCH){const d=Math.hypot(x-ax,z-az)+nz;if(d<bd){bd=d;best=b}}return best};
MAPS.worldtour.biome=(x,z,y)=>{
  if(y<10)return MAPS.worldtour.color(y);
  if(y>320)return 0xf0f4f8; if(y>220)return 0x7a8280;
  switch(wtBiome(x,z)){
    case 'desert': return y>120?0xb09060:y>50?0xd0c080:0xe0d098;
    case 'jungle': return y<40?0x2c7838:0x1e6030;
    case 'med': return y<50?0x889858:0x788848;
    case 'mountain': return y>100?0x707870:y>50?0x506850:0x3c5c40;
    case 'tundra': return y>50?0xe8eef2:0xd0d8e0;
    default: return y<45?0x3c8844:y<100?0x4c784c:0x5c6c54;
  }
};
MAPS.worldtour.treeOK=(x,z)=>{const b=wtBiome(x,z);return b!=='desert'&&b!=='tundra'};
{const _h=MAPS.worldtour.h,LMK=[[-2400,1800],[1800,-1600],[-1400,-2200],[2800,2200],[4200,3800],[-4400,-4200]];
 MAPS.worldtour.h=(x,z)=>{let v=_h(x,z);for(const [lx,lz] of LMK){const k=_ss(2300,900,Math.hypot(x-lx,z-lz));if(k>0)v=Math.max(v,16*k)}return v}}
MAPS.alpine.snow=1;
MAPS.highlands.snow=.95;
MAPS.worldtour.snow=.8;
MAPS.archipelago.snow=.55;
MAPS.sea.snow=.5;
MAPS.canyon.snow=.4;
MAPS.space={sky:0x000003,fog:0x000003,waterY:-1e5,waterCol:0x000000,h:()=>-1e5,color:()=>0,clouds:0,cloudCol:0xffffff,landmarks:[],cities:[]};
// ===== v18: LANDSCAPE REDESIGN (War-Thunder-style) =====
for(const k in MAPS)MAPS[k].key=k;
const FOREST={highlands:{lo:.46,hi:.60,line:330,seed:3,kind:'mixed'},archipelago:{lo:.28,hi:.42,line:400,seed:5,kind:'jungle'},sea:{lo:.34,hi:.48,line:220,seed:6,kind:'jungle'},alpine:{lo:.33,hi:.48,line:520,seed:7,kind:'conifer'},worldtour:{lo:.50,hi:.64,line:300,seed:8,kind:'mixed'},canyon:{lo:.66,hi:.80,line:480,seed:9,kind:'scrub'}};
// ---- new height fields ----
MAPS.highlands.apY=80;
MAPS.highlands.fields=true;
MAPS.highlands.fog=0xd0d6c8;
MAPS.highlands.sky=0x7fa8d8;
MAPS.highlands.color=y=>y<20?0x6b6a4a:y<34?0x7e9050:y<120?0x8a9a4e:y<200?0x6e7a48:0x7a7468;
MAPS.highlands.h=(x,z)=>{
  const ap=airportHeight(x,z);if(ap!==null)return ap;
  if(Math.hypot(x-1800,z+1600)<520||Math.hypot(x+1400,z+2200)<480)return 60;
  const wx=x+(fbmv(x/2600+3,z/2600,3)-.5)*1500,wz=z+(fbmv(x/2600,z/2600+7,3)-.5)*1500;
  const n=fbmv(wx/2900,wz/2900,5),m=fbmv(x/760,z/760,4),r=fbmv(x/5200+21,z/5200,3),ridge=Math.abs(fbmv(x/1800+40,z/1800,3)-.5)*2;
  const rv=Math.abs(Math.sin(x*.00031+Math.sin(z*.0006)*1.5+r*3.2));
  let h=26+Math.pow(n,1.35)*300*(.5+r*.9)+m*44+Math.pow(1-ridge,3)*60;
  h-=Math.max(0,.13-rv)*7*150;
  return Math.max(8,h);
};
const karstField=(x,z,cell,prob,rmin,rmax,hmin,hmax,sd)=>{
  const ci=Math.floor(x/cell),cj=Math.floor(z/cell);let h=0;
  for(let i=ci-1;i<=ci+1;i++)for(let j=cj-1;j<=cj+1;j++){
    if(hash2(i,j,sd)>prob)continue;
    const cx=(i+.2+.6*hash2(i,j,sd+1))*cell,cz=(j+.2+.6*hash2(i,j,sd+2))*cell,r=rmin+(rmax-rmin)*hash2(i,j,sd+3),H0=hmin+(hmax-hmin)*hash2(i,j,sd+4);
    const dx=x-cx,dz=z-cz,an=Math.atan2(dz,dx),dn=Math.hypot(dx,dz)/(r*(1+.2*Math.sin(an*5+hash2(i,j,sd+5)*6)+.1*Math.sin(an*11)));
    if(dn<1.4)h=Math.max(h,H0*_ss(1,.74,dn)*(.93+.07*Math.sin(x*.05+z*.04))+(dn<.8?(fbmv(x/70,z/70,2)-.5)*16:0));
  }
  return h;
};
MAPS.archipelago.apY=34;
MAPS.archipelago.waterCol=0x1a7f94;
MAPS.archipelago.fog=0xc2d8de;
MAPS.archipelago.color=y=>y<2?0x2a8aa0:y<6?0xd6c79a:0x3a7a3a;
MAPS.archipelago.h=(x,z)=>{
  const ap=airportHeight(x,z);if(ap!==null)return ap;
  if(Math.hypot(x-2400,z+2200)<950)return -10;
  const dL=Math.hypot(x+2100,z-1900);if(dL<240)return 12;if(dL<520)return -8;
  let isl=Math.max(karstField(x,z,430,.5,70,210,60,240,31),karstField(x,z,3300,.42,420,1000,50,140,41));
  for(const a of AIRPORTS){const dd=Math.hypot(x-a.x,(z-a.z)*.45);if(dd<1500)isl=Math.max(isl,36*_ss(1500,350,dd))}
  return Math.max(-30,isl-12+(isl>0?(fbmv(x/300,z/300,3)-.5)*14:0));
};
MAPS.sea.color=y=>y<2?0xcdbf8f:y<7?0xd9c89a:y<60?0x3a7a3a:0x77736b;
