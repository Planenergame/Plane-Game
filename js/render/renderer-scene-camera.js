/* ==========================================================================
 * render/renderer-scene-camera.js
 * WebGL renderer, the scene S, camera, sun / hemisphere / rim / hangar lights and shadow setup.
 * Moved as-is from the original index.html (lines 804-804, 805-805, 806-806, 807-807, 808-808, 810-810, ...). No code was changed.
 * ========================================================================== */

const R=new THREE.WebGLRenderer({canvas:$('g'),antialias:true,powerPreference:'high-performance'});
R.toneMapping=THREE.ACESFilmicToneMapping;
R.toneMappingExposure=1.14;
R.shadowMap.enabled=true;
R.shadowMap.type=THREE.PCFSoftShadowMap;
const S=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(62,1,0.18,25000);
const hemi=new THREE.HemisphereLight(0xdbeeff,0x3a4a36,0.98);
S.add(hemi);
const sun=new THREE.DirectionalLight(0xfff4d6,1.45);
sun.position.set(1200,2200,900);
sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.near=100;
sun.shadow.camera.far=6000;
const dShadow=2200;
sun.shadow.camera.left=-dShadow;
sun.shadow.camera.right=dShadow;
sun.shadow.camera.top=dShadow;
sun.shadow.camera.bottom=-dShadow;
S.add(sun);
const rimLight=new THREE.DirectionalLight(0x66b2ff,0.72);
rimLight.position.set(-900,450,-900);
S.add(rimLight);
const hangarFill=new THREE.PointLight(0x70c4ff,0.9,50);
hangarFill.position.set(8,484,10);
S.add(hangarFill);
