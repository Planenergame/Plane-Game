/* ==========================================================================
 * audio/sound-engine.js
 * Procedural Web Audio engine (SFX): engine/wind loops, guns, missiles, bombs, explosions, UI clicks, lock tone.
 * Moved as-is from the original index.html (lines 372-557). No code was changed.
 * ========================================================================== */

// ============================================================================
// PROCEDURAL WEB AUDIO ENGINE
// ============================================================================
const SFX=(()=>{
  let ctx=null, engOsc=null, subOsc=null, engGain=null, windGain=null;
  function init(){
    if(ctx)return;
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    ctx=new AC();

    engOsc=ctx.createOscillator();
    engOsc.type='sawtooth';
    engOsc.frequency.value=55;

    subOsc=ctx.createOscillator();
    subOsc.type='triangle';
    subOsc.frequency.value=27.5;

    const filter=ctx.createBiquadFilter();
    filter.type='lowpass';
    filter.frequency.value=210;

    engGain=ctx.createGain();
    engGain.gain.value=0;

    engOsc.connect(filter);
    subOsc.connect(filter);
    filter.connect(engGain);
    engGain.connect(ctx.destination);
    engOsc.start();
    subOsc.start();

    const bufSize=ctx.sampleRate*2;
    const buf=ctx.createBuffer(1,bufSize,ctx.sampleRate);
    const data=buf.getChannelData(0);
    for(let i=0;i<bufSize;i++)data[i]=Math.random()*2-1;
    const noise=ctx.createBufferSource();
    noise.buffer=buf;
    noise.loop=true;
    const wFilt=ctx.createBiquadFilter();
    wFilt.type='bandpass';
    wFilt.frequency.value=420;
    wFilt.Q.value=0.9;
    windGain=ctx.createGain();
    windGain.gain.value=0;
    noise.connect(wFilt);wFilt.connect(windGain);windGain.connect(ctx.destination);
    noise.start();
  }
  function updateEngine(active, thr, speedRatio){
    if(!ctx)return;
    if(ctx.state==='suspended')ctx.resume();
    if(!active || !SETTINGS.sfx || SETTINGS.volume<=0){
      engGain.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
      windGain.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
      return;
    }
    const freq=40 + thr*62 + speedRatio*30;
    engOsc.frequency.setTargetAtTime(freq, ctx.currentTime, 0.08);
    subOsc.frequency.setTargetAtTime(freq*0.5, ctx.currentTime, 0.08);
    engGain.gain.setTargetAtTime(SETTINGS.volume*(0.065 + thr*0.045), ctx.currentTime, 0.08);
    windGain.gain.setTargetAtTime(SETTINGS.volume*(0.015 + speedRatio*0.055), ctx.currentTime, 0.1);
  }
  function shoot(isRotary){
    if(!SETTINGS.sfx || SETTINGS.volume<=0)return;
    init();
    if(!ctx)return;
    if(ctx.state==='suspended')ctx.resume();
    const now=ctx.currentTime;
    const osc=ctx.createOscillator();
    const g=ctx.createGain();
    osc.type=isRotary?'sawtooth':'triangle';
    osc.frequency.setValueAtTime(isRotary?185:255, now);
    osc.frequency.exponentialRampToValueAtTime(34, now+0.068);
    g.gain.setValueAtTime(SETTINGS.volume*0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now+0.072);
    osc.connect(g);g.connect(ctx.destination);
    osc.start(now);osc.stop(now+0.075);
  }
  function missileLaunch(){
    if(!SETTINGS.sfx || SETTINGS.volume<=0)return;
    init();
    if(!ctx)return;
    if(ctx.state==='suspended')ctx.resume();
    const now=ctx.currentTime;
    const dur=0.55;
    const buf=ctx.createBuffer(1, ctx.sampleRate*dur, ctx.sampleRate);
    const data=buf.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1 - i/data.length);
    const src=ctx.createBufferSource();
    src.buffer=buf;
    const filt=ctx.createBiquadFilter();
    filt.type='bandpass';
    filt.frequency.setValueAtTime(950, now);
    filt.frequency.exponentialRampToValueAtTime(280, now+dur);
    const g=ctx.createGain();
    g.gain.setValueAtTime(SETTINGS.volume*0.28, now);
    g.gain.exponentialRampToValueAtTime(0.001, now+dur);
    src.connect(filt);filt.connect(g);g.connect(ctx.destination);
    src.start(now);
  }
  function gearWhir(){
    if(!SETTINGS.sfx || SETTINGS.volume<=0)return;
    init();
    if(!ctx)return;
    if(ctx.state==='suspended')ctx.resume();
    const now=ctx.currentTime;
    const osc=ctx.createOscillator();
    const g=ctx.createGain();
    osc.type='sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.linearRampToValueAtTime(210, now+0.35);
    g.gain.setValueAtTime(SETTINGS.volume*0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now+0.4);
    osc.connect(g);g.connect(ctx.destination);
    osc.start(now);osc.stop(now+0.42);
  }
  function bombDrop(){
    if(!SETTINGS.sfx || SETTINGS.volume<=0)return;
    init();
    if(!ctx)return;
    if(ctx.state==='suspended')ctx.resume();
    const now=ctx.currentTime;
    const osc=ctx.createOscillator();
    const g=ctx.createGain();
    osc.type='sine';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(210, now+1.15);
    g.gain.setValueAtTime(SETTINGS.volume*0.10, now);
    g.gain.exponentialRampToValueAtTime(0.001, now+1.2);
    osc.connect(g);g.connect(ctx.destination);
    osc.start(now);osc.stop(now+1.22);
  }
  function explode(scale=1){
    if(!SETTINGS.sfx || SETTINGS.volume<=0)return;
    init();
    if(!ctx)return;
    if(ctx.state==='suspended')ctx.resume();
    const now=ctx.currentTime;
    const dur=Math.min(1.3, 0.45 + scale*0.022);
    const buf=ctx.createBuffer(1, ctx.sampleRate*dur, ctx.sampleRate);
    const data=buf.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.exp(-i/(ctx.sampleRate*dur*0.34));
    const src=ctx.createBufferSource();
    src.buffer=buf;
    const filt=ctx.createBiquadFilter();
    filt.type='lowpass';
    filt.frequency.setValueAtTime(390, now);
    filt.frequency.exponentialRampToValueAtTime(48, now+dur);
    const g=ctx.createGain();
    g.gain.setValueAtTime(SETTINGS.volume*0.42, now);
    g.gain.exponentialRampToValueAtTime(0.001, now+dur);
    src.connect(filt);filt.connect(g);g.connect(ctx.destination);
    src.start(now);
  }
  function lockTone(){
    if(!SETTINGS.sfx || SETTINGS.volume<=0)return;
    init();
    if(!ctx)return;
    if(ctx.state==='suspended')ctx.resume();
    const now=ctx.currentTime;
    const osc=ctx.createOscillator();
    const g=ctx.createGain();
    osc.type='sine';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.setValueAtTime(1240, now+0.07);
    g.gain.setValueAtTime(SETTINGS.volume*0.13, now);
    g.gain.exponentialRampToValueAtTime(0.001, now+0.17);
    osc.connect(g);g.connect(ctx.destination);
    osc.start(now);osc.stop(now+0.18);
  }
  function uiClick(){
    if(!SETTINGS.sfx || SETTINGS.volume<=0)return;
    init();
    if(!ctx)return;
    if(ctx.state==='suspended')ctx.resume();
    const now=ctx.currentTime;
    const osc=ctx.createOscillator();
    const g=ctx.createGain();
    osc.type='triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(980, now+0.04);
    g.gain.setValueAtTime(SETTINGS.volume*0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now+0.045);
    osc.connect(g);g.connect(ctx.destination);
    osc.start(now);osc.stop(now+0.05);
  }
  return {init, updateEngine, shoot, missileLaunch, gearWhir, bombDrop, explode, lockTone, uiClick};
})();
