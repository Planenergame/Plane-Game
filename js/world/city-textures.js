/* ==========================================================================
 * world/city-textures.js
 * Procedural window texture used by city buildings (makeCityBuildingTexture / cityTex).
 * Moved as-is from the original index.html (lines 848-864, 865-865). No code was changed.
 * ========================================================================== */

function makeCityBuildingTexture(){
  const cv=document.createElement('canvas');
  cv.width=128;cv.height=256;
  const ctx=cv.getContext('2d');
  ctx.fillStyle='#334155';
  ctx.fillRect(0,0,128,256);
  for(let y=8;y<248;y+=14){
    for(let x=8;x<120;x+=14){
      const lit=Math.random()>0.38;
      ctx.fillStyle=lit ? (Math.random()>0.2?'#bae6fd':'#fef08a') : '#1e293b';
      ctx.fillRect(x,y,8,9);
    }
  }
  const tex=new THREE.CanvasTexture(cv);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  return tex;
}
const cityTex=makeCityBuildingTexture();
