/* ==========================================================================
 * render/sky-and-atmosphere.js
 * Sky dome shader, time-of-day (TODS) and weather (WXS) presets, applyAtmosphere().
 * Moved as-is from the original index.html (lines 1227-1230, 1231-1231, 1231-1231, 1231-1231, 1231-1231, 1232-1238, ...). No code was changed.
 * ========================================================================== */

// ===== SKY DOME, TIME OF DAY & WEATHER =====
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false,
  uniforms:{top:{value:new THREE.Color(0x2a68c0)},hor:{value:new THREE.Color(0xb4d8f5)},sun:{value:new THREE.Vector3(.4,.8,.45).normalize()},stars:{value:0},sunK:{value:1},flash:{value:0}},
  vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 top,hor,sun;uniform float stars,sunK,flash;varying vec3 vP;float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}void main(){vec3 d=normalize(vP);float h=clamp(d.y,0.,1.);vec3 c=mix(hor,top,pow(h,.5));float s=max(dot(d,sun),0.);c+=vec3(1.,.82,.55)*(pow(s,900.)*4.+pow(s,10.)*.22)*sunK;vec3 q=floor(d*260.);c+=vec3(step(.9965,h21(q.xy+q.z*1.7))*stars*smoothstep(.02,.25,d.y));c+=vec3(.7,.75,.9)*flash*.8;if(d.y<0.)c=mix(hor,hor*.7,clamp(-d.y*3.,0.,1.));gl_FragColor=vec4(c,1.);}'});
const skyDome=new THREE.Mesh(new THREE.SphereGeometry(3000,24,14),skyMat);
skyDome.renderOrder=-10;
skyDome.frustumCulled=false;
S.add(skyDome);
const TODS={
 dawn:{n:'DAWN',top:0x3d5f9a,hor:0xf2b27a,sc:0xffb870,si:.95,hi:.62,dir:[1,.16,.5],ex:1.05,st:.35},
 day:{n:'DAY',top:0x2a68c0,hor:0xb4d8f5,sc:0xfff4d6,si:1.45,hi:.98,dir:[.4,.8,.45],ex:1.14,st:0},
 sunset:{n:'SUNSET',top:0x2c3f78,hor:0xff7a48,sc:0xff8d50,si:1.0,hi:.55,dir:[-1,.14,.35],ex:1.05,st:.15},
 dusk:{n:'DUSK',top:0x121f46,hor:0x7a5090,sc:0x9a80d8,si:.4,hi:.42,dir:[-1,.05,.3],ex:1.0,st:.7},
 night:{n:'NIGHT',top:0x040817,hor:0x15203a,sc:0x9bb8ff,si:.3,hi:.3,dir:[.3,.65,-.5],ex:.95,st:1}
};
const WXS={
 clear:{n:'CLEAR',cl:1,co:.9,grey:0,fog:1,pr:null},
 cloudy:{n:'CLOUDY',cl:2.2,co:.95,grey:.2,fog:.9,pr:null},
 overcast:{n:'OVERCAST',cl:3.4,co:.97,grey:.55,fog:.55,pr:null,sunK:.45},
 rain:{n:'RAIN',cl:3.4,co:.98,grey:.65,fog:.45,pr:'rain',sunK:.4},
 storm:{n:'THUNDERSTORM',cl:4,co:1,grey:.85,fog:.35,pr:'rain',sunK:.3,storm:true},
 fog:{n:'FOG',cl:1,co:.9,grey:.3,fog:.14,pr:null,sunK:.7},
 snow:{n:'SNOWFALL',cl:3,co:.97,grey:.5,fog:.4,pr:'snow',sunK:.5}
};
let ENVNOW={tod:'day',wx:'clear',W:WXS.clear,T:TODS.day,hbase:.98,flash:0,next:6};
function applyAtmosphere(M,rd){
  const rp=o=>{let r=Math.random(),a=0;for(const k in o){a+=o[k];if(r<a)return k}return Object.keys(o)[0]};
  const sel=$('tod').value,wsel=$('wx').value;
  const tk=sel==='random'?rp({day:.4,dawn:.15,sunset:.2,dusk:.1,night:.15}):sel;
  let wk=wsel==='random'?rp({clear:.3,cloudy:.22,overcast:.1,rain:.1,gale:.06,storm:.05,fog:.07,snow:.1}):wsel;
  if(M===MAPS.canyon&&wk==='snow')wk='cloudy';
  const T=TODS[tk],W=WXS[wk];
  const top=new THREE.Color(T.top).lerp(new THREE.Color(M.sky),.18),hor=new THREE.Color(T.hor).lerp(new THREE.Color(M.fog),.3);
  const grey=new THREE.Color(0x8a9099).multiplyScalar(T.si>.9?1:.45+T.si*.5);
  top.lerp(grey,W.grey);hor.lerp(grey,W.grey*.9);
  const dir=new THREE.Vector3(...T.dir).normalize();
  top.lerp(new THREE.Color(0x707880),.12);hor.lerp(new THREE.Color(0x8a9096),.1);
  skyMat.uniforms.top.value.copy(top);skyMat.uniforms.hor.value.copy(hor);skyMat.uniforms.sun.value.copy(dir);
  skyMat.uniforms.stars.value=T.st*(1-W.grey);skyMat.uniforms.sunK.value=W.sunK||1;
  S.background=hor.clone();S.fog=new THREE.FogExp2(hor.clone(),2.3/(rd*W.fog));
  sun.color.setHex(T.sc);sun.intensity=T.si*(W.sunK||1);sun.position.copy(dir).multiplyScalar(2600);
  hemi.intensity=T.hi*(1-W.grey*.15);hemi.color.copy(top).lerp(new THREE.Color(0xffffff),.55);
  rimLight.intensity=tk==='night'?.15:.5*(1-W.grey);R.toneMappingExposure=T.ex*.9;
  ENVNOW={tod:tk,wx:wk,W,T,hbase:hemi.intensity,flash:0,next:rnd(3,8),hor,cloudCol:null};
  sun.target.position.set(0,0,0);ENVINT=.25+.75*Math.min(1,T.si/1.45)*(1-W.grey*.4);
  WATERU.amp.value=(W.wave||0)*(M.seaK||1);WATERU.ice.value=W.ice||0;WATERU.light.value=Math.max(.28,Math.min(1.05,T.si/1.45*.85+.22))*(1-W.grey*.25);
  WATERU.deep.value.setHex(M.waterCol).multiplyScalar(.5);WATERU.shallow.value.setHex(M.waterCol).lerp(new THREE.Color(0x4d9a96),.35);
  WATERU.sunDir.value.copy(dir);WATERU.skyTop.value.copy(top);WATERU.skyHor.value.copy(hor);WATERU.fogCol.value.copy(hor);WATERU.fogNear.value=rd*.22*W.fog;WATERU.fogFar.value=rd*W.fog;WATERU.fogDen.value=2.3/(rd*W.fog);WATERU.sunK.value=W.sunK||1;
  return ENVNOW;
}
