/* ==========================================================================
 * render/water.js
 * Wave shader, water uniforms, water material and the shore depth texture.
 * Moved as-is from the original index.html (lines 1330-1334, 1335-1336, 1337-1349, 1350-1354). No code was changed.
 * ========================================================================== */

const WAVE_GLSL=`uniform float time,amp;
float waveH(vec2 q){return amp*(sin(dot(q,vec2(.0031,.0013))+time*.9)*.55+sin(dot(q,vec2(-.0017,.0029))+time*1.15)*.35+sin(dot(q,vec2(.0062,.0041))+time*1.7)*.18);}
vec2 waveG(vec2 q){float a=cos(dot(q,vec2(.0031,.0013))+time*.9)*.55*amp,b=cos(dot(q,vec2(-.0017,.0029))+time*1.15)*.35*amp,c=cos(dot(q,vec2(.0062,.0041))+time*1.7)*.18*amp,d=cos(dot(q,vec2(.031,-.022))+time*2.6)*.05*amp,e=cos(dot(q,vec2(-.027,.035))+time*3.1)*.04*amp;
return vec2(a*.0031-b*.0017+c*.0062+d*.031-e*.027,a*.0013+b*.0029+c*.0041-d*.022+e*.035);}
`;
const WATERU={time:{value:0},amp:{value:.3},ice:{value:0},light:{value:1},sunK:{value:1},flash:{value:0},fogNear:{value:2000},fogDen:{value:.0001},fogFar:{value:12000},
 deep:{value:new THREE.Color(0x0a3a66)},shallow:{value:new THREE.Color(0x2a8fa0)},sunDir:{value:new THREE.Vector3(.4,.8,.45)},skyTop:{value:new THREE.Color(0x2a68c0)},skyHor:{value:new THREE.Color(0xb4d8f5)},camPos:{value:new THREE.Vector3()},fogCol:{value:new THREE.Color(0xb4d8f5)},depthTex:{value:null}};
const WATERMAT=new THREE.ShaderMaterial({transparent:true,fog:false,uniforms:WATERU,
 vertexShader:WAVE_GLSL+`varying vec3 wP;varying float wh;void main(){vec4 w=modelMatrix*vec4(position,1.);wh=waveH(w.xz);w.y+=wh;wP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:WAVE_GLSL+`uniform vec3 deep,shallow,sunDir,skyTop,skyHor,camPos,fogCol;uniform float ice,light,fogNear,fogFar,fogDen,sunK,flash;uniform sampler2D depthTex;varying vec3 wP;varying float wh;
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 q=wP.xz;vec2 g=waveG(q);vec3 n=normalize(vec3(-g.x*6.,1.,-g.y*6.));vec3 v=normalize(camPos-wP);float fr=pow(1.-max(dot(n,v),0.),3.);
float dep=texture2D(depthTex,(q+12000.)/24000.).r;vec3 base=mix(shallow,deep,smoothstep(0.,.75,dep));
vec3 rf=reflect(-v,n);vec3 refl=mix(skyHor,skyTop,pow(max(rf.y,0.),.5));vec3 col=mix(base,refl,clamp(fr*.85+.1,0.,1.));
float sp=pow(max(dot(reflect(-sunDir,n),v),0.),110.)*sunK;col+=vec3(1.,.92,.75)*sp*1.4;col*=light;
float foam=smoothstep(.16,.0,dep)*(.55+.45*sin(time*2.2+q.x*.05+q.y*.04))+smoothstep(amp*.55,amp,wh)*clamp(amp*.22,0.,.9)*h21(floor(q*.4));
col=mix(col,vec3(.93,.96,.98)*light,clamp(foam,0.,.85)*(1.-ice));
vec3 icol=vec3(.78,.9,.97)*(.55+.45*max(sunDir.y,0.))*light+vec3(1.,.95,.85)*pow(max(dot(reflect(-sunDir,vec3(0.,1.,0.)),v),0.),60.)*.3*sunK;
icol*=1.-step(.93,h21(floor(q*.012)))*.18-h21(floor(q*.15))*.06;col=mix(col,icol,ice);col+=vec3(.7,.75,.9)*flash*.25;
float al=mix(mix(.5,.97,smoothstep(0.,.12,dep)),1.,ice);col=mix(col,fogCol,1.-exp(-pow(length(camPos-wP)*fogDen,2.)));gl_FragColor=vec4(col,al);}`});
function makeDepthTex(M){
  const N=384,d=new Uint8Array(N*N*4);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)/N*24000-12000,z=(j+.5)/N*24000-12000,v=Math.max(0,Math.min(1,(M.waterY-M.h(x,z))/50)),o=(j*N+i)*4;d[o]=d[o+1]=d[o+2]=Math.round(v*255);d[o+3]=255}
  const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t;
}
