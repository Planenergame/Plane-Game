/* ==========================================================================
 * render/world-groups.js
 * Scene groups for terrain, water, clouds, landmarks, scenery, airports + the city-collider list.
 * Moved as-is from the original index.html (lines 842-842, 843-843, 844-844, 845-845, 846-846). No code was changed.
 * ========================================================================== */

let terrainMesh=null, waterMesh=null;
const cloudGroup=new THREE.Group(), landmarkGroup=new THREE.Group(), sceneryGroup=new THREE.Group(), airportGroup=new THREE.Group();
S.add(cloudGroup, landmarkGroup, sceneryGroup, airportGroup);
let activeLandmarks=[];
let cityColliders=[];
