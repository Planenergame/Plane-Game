/* ==========================================================================
 * render/environment-lighting.js
 * Hangar background colour, environment-map intensity and the environment map itself.
 * Moved as-is from the original index.html (lines 1324-1324, 1325-1325, 1326-1326, 1327-1327, 1328-1328, 1328-1328, ...). No code was changed.
 * ========================================================================== */

// ===== v13: WATER (waves, weather, ice), SEA, CARRIERS, BASES =====
const HANGAR_BG=new THREE.Color(0x232b36);
let ENVINT=.9;
const ENVMAP=(()=>{const es=new THREE.Scene(),m=skyMat.clone();m.uniforms={top:{value:new THREE.Color(0x4a86d8)},hor:{value:new THREE.Color(0xcfe3f5)},sun:{value:new THREE.Vector3(.4,.8,.45).normalize()},stars:{value:0},sunK:{value:1},flash:{value:0}};es.add(new THREE.Mesh(new THREE.SphereGeometry(100,24,14),m));const pm=new THREE.PMREMGenerator(R);const t=pm.fromScene(es,.04).texture;pm.dispose();return t})();
S.add(sun.target);
Object.assign(WXS.clear,{wave:.25});
Object.assign(WXS.cloudy,{wave:.8});
Object.assign(WXS.overcast,{wave:1.4});
Object.assign(WXS.rain,{wave:2.2});
Object.assign(WXS.storm,{wave:8.5});
Object.assign(WXS.fog,{wave:.5});
Object.assign(WXS.snow,{wave:0,ice:1});
WXS.gale={n:'STORM',cl:3.8,co:1,grey:.75,fog:.4,pr:'rain',sunK:.35,wave:4.5};
