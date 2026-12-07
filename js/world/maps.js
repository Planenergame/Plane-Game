/* ==========================================================================
 * world/maps.js
 * MAPS (the 7 base maps: sky, fog, water, height function, colours), the current map and the ground-height function H().
 * Moved as-is from the original index.html (lines 709-800, 801-801, 802-802). No code was changed.
 * ========================================================================== */

// ============================================================================
// REALISTIC WORLD MAPS (EVERY MAP AVAILABLE FOR EVERY GAMEMODE!)
// ============================================================================
const MAPS={
  // ── WORLD TOUR: global continents, landmarks, varied biomes ──
  worldtour:{
    sky:0x5bb0ff, fog:0xb8daf8, waterY:0, waterCol:0x0e5a9a,
    h:(x,z)=>{
      const apH=airportHeight(x,z); if(apH!==null)return apH;
      if(Math.hypot(x-1800,z+1600)<520)return 24;
      if(Math.hypot(x+2400,z-1800)<750)return 32;
      if(Math.hypot(x+1400,z+2200)<480)return 28;
      const dRio=Math.hypot(x-2800,z-2200);
      if(dRio<550)return 140*Math.max(0.15,1-dRio/580);
      const dFuji=Math.hypot(x+4400,z+4200);
      if(dFuji<1600)return 38+Math.pow(1-dFuji/1600,1.45)*620;
      if(Math.hypot(x-4200,z-3800)<650)return 18;
      const dLiberty=Math.hypot(x+3200,z-4400);
      if(dLiberty<260)return 12; if(dLiberty<550)return -8;
      if(Math.hypot(x-4800,z+4600)<1100)return -10;
      const dist=Math.hypot(x,z);
      const continent=clamp(1.35-dist/9600,-0.35,1.15);
      return Math.max(-12,fbm(x,z)*continent+34);
    },
    color:(y)=>y<0.5?0x0a4a80:y<5?0x1a6a98:y<12?0xecd8a8:y<28?0xc8b070:y<60?0x3c8240:y<110?0x4a7044:y<200?0x5c6c54:y<300?0x7a8278:0xeef4f8,
    clouds:58, cloudCol:0xffffff,
    landmarks:['eiffel','giza','goldengate','liberty','rio','burj','colosseum','fuji'],
    cities:[{x:1400,z:-1200,r:520},{x:-1100,z:1100,r:480},{x:3800,z:3400,r:560}],
    treeTint:0x1e5c2a, treeType:'deciduous'
  },
  // ── ARCHIPELAGO: turquoise water, lush tropical islands ──
  archipelago:{
    sky:0x62c4f0, fog:0xb0e0f5, waterY:0, waterCol:0x0d7a9e,
    h:(x,z)=>{
      const apH=airportHeight(x,z); if(apH!==null)return apH;
      const dist=Math.hypot(x,z);
      const falloff=clamp(1.3-dist/8200,-0.4,1.1);
      return Math.max(-10,fbm(x,z)*falloff+30);
    },
    color:(y)=>y<0.5?0x1288b0:y<4?0x20a0c0:y<10?0xf2e4b0:y<22?0xd8c080:y<55?0x38a048:y<100?0x4a8850:0x889890,
    clouds:42, cloudCol:0xffffff,
    landmarks:[],
    cities:[{x:950,z:-850,r:450},{x:-1250,z:950,r:420}],
    treeTint:0x1c7834, treeType:'deciduous'
  },
  // ── HIGHLANDS: rolling green hills, farmland, soft ridges ──
  highlands:{
    sky:0x7ec8f0, fog:0xc0e0f5, waterY:18, waterCol:0x1a7090,
    h:(x,z)=>{
      const apH=airportHeight(x,z); if(apH!==null)return apH;
      return Math.max(10,fbm(x*0.9+500,z*0.9-400)+105);
    },
    color:(y)=>y<19?0x1e7090:y<26?0xb8a888:y<40?0x90a060:y<80?0x3c8844:y<130?0x4c7850:y<190?0x687868:0x909890,
    clouds:45, cloudCol:0xffffff,
    landmarks:[],
    cities:[{x:1150,z:1100,r:460},{x:-1400,z:-900,r:440}],
    treeTint:0x286832, treeType:'deciduous'
  },
  // ── CANYON: layered red rock, deep gorge, turquoise river ──
  canyon:{
    sky:0xe0a870, fog:0xf0c8a0, waterY:14, waterCol:0x2a8a90,
    h:(x,z)=>{
      const apH=airportHeight(x,z); if(apH!==null)return apH;
      const raw=fbm(x*0.85,z*0.85)+105;
      const step=Math.floor(raw/54)*54+clamp((raw%54)*1.6,0,54);
      const river=Math.abs(x+Math.sin(z*0.0007)*1200);
      if(river<320)return Math.max(8,step*(river/320));
      return Math.max(10,step);
    },
    color:(y)=>y<16?0x2a8a90:y<40?0xa85a28:y<75?0xc07038:y<120?0xd08848:y<170?0xe0a060:y<230?0xe8b878:0xf0d0a0,
    clouds:28, cloudCol:0xfff0e0,
    landmarks:[],
    cities:[{x:1350,z:950,r:430},{x:-1550,z:1200,r:400}],
    treeTint:0x4a6e3c, treeType:'pine'
  },
  // ── ALPINE: dramatic peaks, glaciers, deep valleys ──
  alpine:{
    sky:0x88b8e0, fog:0xc0d8f0, waterY:22, waterCol:0x1a6088,
    h:(x,z)=>{
      const apH=airportHeight(x,z); if(apH!==null)return apH;
      const d=Math.hypot(x,z),ss=(a,b,t)=>{t=Math.min(1,Math.max(0,(t-a)/(b-a)));return t*t*(3-2*t)};
      const ring=ss(3600,6600,d);
      const ridge=Math.pow(Math.max(0,1-Math.abs(Math.sin(x*.00052+Math.cos(z*.00031)*1.7)*Math.cos(z*.00041-1))),2.4);
      const ridge2=Math.pow(Math.max(0,1-Math.abs(Math.sin(z*.00067+Math.sin(x*.0005)*1.4))),3)*.55;
      const pass=Math.pow(Math.abs(Math.cos(Math.atan2(z,x)*2.5)),.7);
      const rough=Math.abs(fbm(x*1.3,z*1.3))*.35;
      return Math.max(18,34+Math.abs(fbm(x*1.1,z*1.1))*.9+ring*(0.4+0.6*pass)*(ridge*880+ridge2*520+rough*140));
    },
    color:(y)=>y<24?0x1a6088:y<55?0x2a6040:y<110?0x3c6c48:y<200?0x5a6e5c:y<320?0x808888:y<450?0xb0b8c0:y<560?0xd8e0e8:0xf4f8fc,
    clouds:52, cloudCol:0xf8fbff,
    landmarks:[],
    cities:[{x:1050,z:-1150,r:420},{x:-1200,z:1300,r:420}],
    treeTint:0x1a4a30, treeType:'pine'
  }
};
let curMap='worldtour';
const H=(x,z)=>Math.max(MAPS[curMap].waterY, MAPS[curMap].h(x,z));
