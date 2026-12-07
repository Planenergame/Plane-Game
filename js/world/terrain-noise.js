/* ==========================================================================
 * world/terrain-noise.js
 * Noise helpers used by terrain: fbm, hash2, islandField, smoothstep (_ss), ridged, value-noise vn / fbmv.
 * Moved as-is from the original index.html (lines 678-682, 1356-1356, 1357-1366, 1367-1367, 1368-1368, 1397-1397, ...). No code was changed.
 * ========================================================================== */

function fbm(x,z){
  return Math.sin(x*.00042 + 0.4)*Math.cos(z*.00042 - 0.3)*160
       + Math.sin(x*.0011 - z*.0009)*65
       + Math.cos(x*.0028 + z*.0024)*22;
}
// island / rock fields (hash based)
const hash2=(i,j,k)=>{const n=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return n-Math.floor(n)};
function islandField(x,z,cell,prob,rmin,rmax,hmin,hmax,sd){
  const ci=Math.floor(x/cell),cj=Math.floor(z/cell);let h=0;
  for(let i=ci-1;i<=ci+1;i++)for(let j=cj-1;j<=cj+1;j++){
    if(hash2(i,j,sd)>prob)continue;
    const cx=(i+.15+.7*hash2(i,j,sd+1))*cell,cz=(j+.15+.7*hash2(i,j,sd+2))*cell,r=rmin+(rmax-rmin)*hash2(i,j,sd+3),H0=hmin+(hmax-hmin)*hash2(i,j,sd+4);
    const dx=x-cx,dz=z-cz,an=Math.atan2(dz,dx),wob=1+.3*Math.sin(an*3+hash2(i,j,9)*6)+.14*Math.sin(an*7+hash2(i,j,8)*6),d=Math.hypot(dx,dz)/(r*wob);
    if(d<1.7)h=Math.max(h,H0*Math.exp(-d*d*1.8)*(.8+.2*Math.sin(x*.011+z*.013)));
  }
  return h;
}
const _ss=(a,b,t)=>{t=Math.min(1,Math.max(0,(t-a)/(b-a)));return t*t*(3-2*t)};
const ridged=(x,z)=>{let s=0,a=1,f=.00045,sum=0;for(let o=0;o<5;o++){const r=o*1.7,v=Math.sin((x*Math.cos(r)+z*Math.sin(r))*f+Math.sin(z*f*.7+o)*1.6)*Math.cos((z*Math.cos(r)-x*Math.sin(r))*f*1.2+o*2.1);s+=a*Math.pow(1-Math.abs(v),2.2+o*.25);sum+=a;a*=.5;f*=2.1}return s/sum};
const vn=(x,z)=>{const xi=Math.floor(x),zi=Math.floor(z),xf=x-xi,zf=z-zi,u=xf*xf*(3-2*xf),v=zf*zf*(3-2*zf),a=hash2(xi,zi,1),b=hash2(xi+1,zi,1),c=hash2(xi,zi+1,1),d=hash2(xi+1,zi+1,1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
const fbmv=(x,z,o=5)=>{let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*vn(x*f,z*f);f*=2.03;a*=.5}return s};
