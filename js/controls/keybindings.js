/* ==========================================================================
 * controls/keybindings.js
 * Key map (KB_DEF / KB_TWO / KB), saved bindings, the key-rebind list in settings and the keyboard-layout switch.
 * Moved as-is from the original index.html (lines 1502-1502, 1503-1503, 1504-1504, 1504-1504, 1505-1505, 1506-1506, ...). No code was changed.
 * ========================================================================== */

const KB_DEF={pitchUp:'KeyS',pitchDown:'KeyW',rollRight:'KeyD',rollLeft:'KeyA',yawLeft:'KeyQ',yawRight:'KeyE',throttleUp:'KeyR',throttleDown:'KeyF',airbrake:'KeyX',fire:'Space',missile:'KeyM',bomb:'KeyB',lock:'KeyT',gear:'KeyG',camera:'KeyC',zoom:'KeyZ',radar:'KeyY',bombsight:'KeyV',level:'KeyL',cycle:'Tab',lookLeft:'ArrowLeft',lookRight:'ArrowRight',lookBack:'ArrowDown',lookUp:'ArrowUp'};
const KB_LABELS={pitchUp:'Pitch up',pitchDown:'Pitch down',rollLeft:'Roll left',rollRight:'Roll right',yawLeft:'Yaw left',yawRight:'Yaw right',throttleUp:'Throttle up',throttleDown:'Throttle down',airbrake:'Airbrake',fire:'Fire guns',missile:'Fire missile',bomb:'Drop bomb',lock:'Target lock',gear:'Landing gear',camera:'Camera',zoom:'Zoom',radar:'Radar range',bombsight:'Bomb sight',level:'Auto-level',cycle:'Cycle target',lookLeft:'Look left',lookRight:'Look right',lookBack:'Look behind',lookUp:'Look up'};
const KB=Object.assign({},KB_DEF);
try{const sv=JSON.parse(localStorage.getItem('skyduel_kb')||'null');if(sv)Object.assign(KB,sv)}catch(_){}
let kbListen=null,fpsN=0,fpsT=0;
const kbName=c=>c.replace('Key','').replace('Digit','').replace('Arrow','Arrow ');
function renderKB(){const L=$('kb-list');L.innerHTML='';for(const a in KB_LABELS){const row=document.createElement('div');row.className='kbrow';row.innerHTML='<span>'+KB_LABELS[a]+'</span>';const b=document.createElement('button');b.className='kbbtn';b.textContent=kbListen===a?'PRESS KEY':kbName(KB[a]);b.onclick=()=>{kbListen=a;renderKB()};row.appendChild(b);L.appendChild(row)}}
addEventListener('keydown',e=>{if(!kbListen)return;e.preventDefault();e.stopImmediatePropagation();if(e.code!=='Escape'){KB[kbListen]=e.code;try{localStorage.setItem('skyduel_kb',JSON.stringify(KB))}catch(_){}}kbListen=null;renderKB()},true);
$('kb-reset').onclick=()=>{Object.assign(KB,KB_DEF);try{localStorage.setItem('skyduel_kb',JSON.stringify(KB))}catch(_){}renderKB()};
renderKB();
const KB_TWO={pitchUp:'ArrowDown',pitchDown:'ArrowUp',rollLeft:'ArrowLeft',rollRight:'ArrowRight',throttleUp:'KeyW',throttleDown:'KeyS',yawLeft:'KeyA',yawRight:'KeyD',fire:'Space',missile:'KeyF',bomb:'KeyB',airbrake:'KeyX',lock:'Tab',cycle:'KeyR',lookLeft:'KeyJ',lookRight:'KeyL',lookBack:'KeyK',lookUp:'KeyI',level:'KeyH',gear:'KeyG',camera:'KeyC',zoom:'KeyZ',radar:'KeyY',bombsight:'KeyV'};
$('set-layout').onchange=e=>{Object.assign(KB,e.target.value==='two'?KB_TWO:KB_DEF);try{localStorage.setItem('skyduel_kb',JSON.stringify(KB))}catch(_){}renderKB()};
