/* ==========================================================================
 * data/aircraft-definitions.js
 * DEF: stats, weapons and descriptions of every flyable aircraft (Catalina, Wildcat, Tomcat, Hornet, A-10, B-2, ...).
 * Moved as-is from the original index.html (lines 562-629). No code was changed.
 * ========================================================================== */

// ============================================================================
// 11 REALISTIC AIRCRAFT ROSTER (INCLUDING THE AMPHIBIOUS PBY CATALINA SEAPLANE!)
// ============================================================================
const DEF={
  seaplane:{
    n:'PBY-5A Catalina', tag:'WATER LAND', role:'Amphibious Flying Boat',
    spd:88, min:26, pitch:1.35, roll:2.1, yaw:.55, rate:.085, dmg:6.4,
    wh:115, th:85, eh:98, fh:158, span:7.4, sc:1.22, bombs:6, missiles:0, style:'seaplane', canWaterLand:true,
    d:'SPECIAL AMPHIBIOUS FLYING BOAT: The ONLY aircraft engineered to land & take off safely on water!'
  },
  fighter:{
    n:'F-4 Wildcat', tag:'PROP', role:'All-Round Naval Fighter',
    spd:98, min:34, pitch:1.55, roll:2.9, yaw:.55, rate:.085, dmg:6.2,
    wh:75, th:55, eh:65, fh:105, span:4.8, sc:1.0, bombs:2, missiles:0, style:'prop',
    d:'Balanced naval dogfighter with radial engine, retractable landing gear, guns, and 2 bombs.'
  },
  interceptor:{
    n:'MiG-21 Dart', tag:'JET', role:'Supersonic Interceptor',
    spd:132, min:50, pitch:1.25, roll:2.6, yaw:.42, rate:.055, dmg:4.8,
    wh:55, th:42, eh:52, fh:82, span:3.9, sc:1.0, bombs:2, missiles:2, style:'jet_delta',
    d:'Supersonic area-ruled delta jet with 2 heat-seeking R-60 guided missiles and rapid rotary cannon.'
  },
  tomcat:{
    n:'F-14 Tomcat', tag:'GEN-4', role:'Fleet Air Superiority',
    spd:138, min:44, pitch:1.62, roll:2.85, yaw:.58, rate:.065, dmg:7.0,
    wh:92, th:72, eh:85, fh:135, span:5.8, sc:1.08, bombs:4, missiles:6, style:'tomcat',
    d:'Twin-engine fleet interceptor carrying 6 AIM-54 Phoenix/Sidewinder guided missiles and 4 bombs.'
  },
  hornet:{
    n:'F/A-18 Hornet', tag:'MULTI', role:'Carrier Multirole Strike',
    spd:122, min:38, pitch:1.78, roll:3.15, yaw:.65, rate:.068, dmg:6.6,
    wh:84, th:66, eh:78, fh:122, span:5.1, sc:1.02, bombs:6, missiles:4, style:'hornet',
    d:'High-alpha carrier fighter with LERX strakes, 4 AIM-9X guided missiles, and 6 strike bombs.'
  },
  attacker:{
    n:'A-10 Warthog', tag:'CAS', role:'Armored Ground Attacker',
    spd:96, min:28, accel:0.95, pitch:1.30, roll:2.2, yaw:.58, rate:.05, dmg:8.4,
    wh:115, th:85, eh:105, fh:165, span:6.4, sc:1.15, bombs:8, missiles:2, style:'twin_jet',
    d:'Armored tank-buster with 30mm GAU-8 rotary cannon, 2 AGM-65 missiles, and 8 heavy bombs.'
  },
  stealth:{
    n:'YF-23 Phantom', tag:'GEN-5', role:'Advanced Stealth Fighter',
    spd:136, min:42, pitch:1.75, roll:3.1, yaw:.62, rate:.065, dmg:7.1,
    wh:82, th:65, eh:76, fh:118, span:5.5, sc:1.05, bombs:4, missiles:6, style:'stealth',
    d:'5th-gen stealth fighter with internal weapons bay holding 6 advanced guided missiles and 4 bombs.'
  },
  b2spirit:{
    n:'B-2 Spirit', tag:'STEALTH', role:'Heavy Flying-Wing Bomber',
    spd:106, min:32, pitch:1.10, roll:1.65, yaw:.45, rate:.095, dmg:7.8,
    wh:140, th:90, eh:120, fh:195, span:8.6, sc:1.25, bombs:16, missiles:0, style:'b2',
    d:'Continuous-curvature stealth flying wing with 16 heavy precision bombs (no guided missiles).'
  },
  blackbird:{
    n:'SR-71 Blackbird', tag:'MACH 3', role:'Stratospheric Interceptor',
    spd:162, min:58, pitch:1.18, roll:2.45, yaw:.42, rate:.06, dmg:6.4,
    wh:78, th:60, eh:90, fh:112, span:4.6, sc:1.16, bombs:2, missiles:2, style:'sr71',
    d:'Mach 3+ stratospheric interceptor armed with 2 long-range AIM-47 guided missiles.'
  },
  bomber:{
    n:'B-25 Mitchell', tag:'HEAVY', role:'Tactical Medium Bomber',
    spd:82, min:30, pitch:.90, roll:1.4, yaw:.40, rate:.105, dmg:7.6,
    wh:130, th:95, eh:115, fh:190, span:7.8, sc:1.36, bombs:12, missiles:0, style:'twin_prop',
    d:'WWII twin-engine medium bomber with 12 heavy bombs and defensive guns (no guided missiles).'
  },
  turnfighter:{
    n:'A6M Zero', tag:'AGILE', role:'Lightweight Turn-Fighter',
    spd:92, min:26, pitch:1.98, roll:3.35, yaw:.72, rate:.092, dmg:5.8,
    wh:52, th:40, eh:48, fh:78, span:5.2, sc:0.98, bombs:2, missiles:0, style:'zero',
    d:'Ultra-agile lightweight fighter with unmatched turn radius (guns & bombs only).'
  }
};
