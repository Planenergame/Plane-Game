/*!
 * =====================================================================================
 *  SKY DUEL — HANDLING & BALANCE REVAMP  (v1.0)
 * =====================================================================================
 *  Rebuilds how every aircraft / spaceship FLIES, how G-force works, how missiles guide,
 *  how bombs fall and how radar lock-on behaves. The game's own files are untouched:
 *  this file replaces step(), fireGuidedMissile(), predictBombImpact(), lockOn(), reset()
 *  and wraps pInput() at run time.   Load order: AFTER the game files, BEFORE
 *  mechanics-fixes.js (index.html already does this).
 *
 *  1. FLIGHT MODEL (per aircraft, see PROFILES below)
 *     - Turn rate now depends on SPEED. Below "corner speed" the wing can't make enough
 *       lift (turns get weaker, the plane gets mushy); above it the G-limit takes over
 *       (turn radius grows).  Fast jets must trade speed for agility, bombers can't
 *       out-turn anything, the Zero and Hornet stay nimble when slow.
 *     - Controls have inertia: the stick ramps (keyboard) and the aircraft's rotation
 *       rate lags the command, per type (heavy bombers lazy, MiG-21 / Zero snappy).
 *     - Hard turns bleed speed (induced drag); climbs cost energy, dives gain it;
 *       overspeed is limited by drag; props have torque at low speed / high power.
 *     - Pushing forward (negative G) is weaker than pulling back.
 *     - Each type has its own stall behaviour (SR-71 and MiG-21 bite hard, Hornet is
 *       forgiving, A-10 and Zero warn early).
 *  2. G-FORCE / G-LOC
 *     - Load factor is now REAL turn physics:  n = 1 + (pitch rate x speed) / g.
 *       Each type has a max G (B-2 4.5 ... Hornet / YF-23 9) and a pilot tolerance.
 *       Sustained G above tolerance -> grey-out -> black-out -> G-LOC (applies to AI too,
 *       gentler). Sustained negative G causes red-out.  No G effects in space.
 *  3. SPACESHIPS: no stall or gravity; each ship has its own rotation snap and DRIFT
 *     (how long its velocity takes to follow where the nose points): A-Wing / TIE
 *     Interceptor are twitchy, Falcon and Y-Wing are heavy and slidey.
 *  4. MISSILES: proportional navigation (leads the target instead of chasing the tail),
 *     rocket motor boost then coast with energy loss, limited G, seeker gimbal cone,
 *     IR seekers can lose cold / head-on targets, radar seekers need less aspect, short
 *     "memory" when the target leaves the cone, terrain masking, proximity fuse with
 *     blast damage (no more instant kills), per-type damage.  Needs a lock to guide.
 *  5. BOMBS: gravity + air drag (terminal velocity), inherit your velocity, per-type
 *     warhead size.  The CCIP sight uses the exact same physics so it is accurate.
 *  6. LOCK-ON: separated from difficulty tricks: range / cone / acquire time come from
 *     the weapon (IR vs radar vs guns-only) and the difficulty only scales assistance.
 *     Terrain blocks the lock, the best target is chosen by angle AND range, lock
 *     is held by Tab-cycling, and you must hold a lock to fire a guided missile.
 *
 *  Tune everything in PROFILES / WEAPONS / PHYS.cfg below, or at runtime:
 *       SKYDUEL_PHYS.cfg.gScale = 3;      SKYDUEL_PHYS.disable();
 * =====================================================================================
 */
(function () {
  'use strict';
  const TAG = '[SkyDuel-Handling]';
  if (window.SKYDUEL_PHYS && window.SKYDUEL_PHYS.installed) return;
  const need = { G: typeof G !== 'undefined', DEF: typeof DEF !== 'undefined', step: typeof step === 'function', V: typeof V !== 'undefined',
    fire: typeof fire === 'function', lockOn: typeof lockOn === 'function', pInput: typeof pInput === 'function', H: typeof H === 'function' };
  const miss = Object.keys(need).filter(k => !need[k]);
  if (miss.length) { console.warn(TAG, 'game structure not recognised (' + miss.join(', ') + '). Not installed.'); return; }

  // ===================================================================================
  //  CONFIG
  // ===================================================================================
  const cfg = Object.assign({
    flight: true, gForce: true, missiles: true, bombs: true, lock: true,
    gScale: 4.0,           // arcade g: 1 "G" = 9.81 * gScale m/s^2 of turning. 4 keeps turn rates near the old values at corner speed
    bombGravity: 34,       // m/s^2 (the old game used 42 with no drag)
    bombEject: 4,          // m/s downward kick at release
    aiGLoc: true,          // AI pilots can black out too (gentler than the player)
    aiTerrainAvoid: true,  // AI recovers from dives early enough (the old logic only rolled level while banked and flew into the ground)
    missileSelfSafeTime: .5
  }, window.SKYDUEL_PHYS_CONFIG || {});

  // ===================================================================================
  //  AIRCRAFT PROFILES  (keyed by DEF.style).  Everything is relative to the DEF numbers,
  //  so the existing stats (spd, pitch, roll, yaw, hp) still matter.
  //   vc     corner speed as a fraction of top speed (max turn rate happens here)
  //   maxG   structural / aerodynamic G limit      negG  max negative G
  //   low    low-speed authority floor (0..1)      capK  rate-cap multiplier on DEF.pitch
  //   rollK / yawK   multipliers on DEF.roll / DEF.yaw
  //   rp rr ry   response time (s) of pitch / roll / yaw rotation (bigger = lazier)
  //   ramp   seconds for the stick to travel full deflection with keyboard
  //   expo   stick curve (1 = linear, >1 = softer around centre)
  //   bleed  speed lost per second in a max-G turn (fraction of speed)
  //   gTol   G the pilot can hold indefinitely   gK  how quickly strain builds above it
  //   stall  seconds of abuse before departure   sev  how violently the nose drops
  //   prop   torque effect (0..1)     gravK  energy exchange in climbs / dives
  //   drift  (space only) seconds for velocity to follow the nose
  // ===================================================================================
  const PROFILES = {
    // ---- aircraft --------------------------------------------------------------
    seaplane:  { vc: .60, maxG: 4.0, negG: 1.0, low: .50, capK: .90, rollK: 1.2, yawK: .90, rp: .38, rr: .50, ry: .50, ramp: .35, expo: 1.35, bleed: .045, gTol: 4.0, gK: .10, stall: 2.4, sev: .8, prop: .35, gravK: 1.00, bombVt: 330, bombDmg: 120 },
    prop:      { vc: .70, maxG: 6.5, negG: 2.0, low: .55, capK: 1.05, rollK: 1.00, yawK: 1.00, rp: .20, rr: .22, ry: .25, ramp: .18, expo: 1.15, bleed: .060, gTol: 5.0, gK: .10, stall: 1.5, sev: 1.1, prop: .55, gravK: 1.00, bombVt: 340, bombDmg: 110 },
    jet_delta: { vc: .55, maxG: 8.0, negG: 2.5, low: .45, capK: 1.20, rollK: 1.15, yawK: .85,  rp: .17, rr: .15, ry: .25, ramp: .14, expo: 1.20, bleed: .110, gTol: 6.0, gK: .10, stall: 1.2, sev: 1.3, prop: 0,   gravK: .95,  bombVt: 380, bombDmg: 110 },
    tomcat:    { vc: .50, maxG: 7.5, negG: 2.5, low: .55, capK: 1.20, rollK: 1.00, yawK: 1.00, rp: .22, rr: .20, ry: .28, ramp: .18, expo: 1.20, bleed: .090, gTol: 6.0, gK: .10, stall: 2.0, sev: 1.0, prop: 0,   gravK: 1.05, bombVt: 400, bombDmg: 130 },
    hornet:    { vc: .48, maxG: 9.0, negG: 3.0, low: .75, capK: 1.25, rollK: 1.05, yawK: 1.10, rp: .15, rr: .13, ry: .20, ramp: .13, expo: 1.15, bleed: .070, gTol: 7.0, gK: .09, stall: 3.0, sev: .7, prop: 0,   gravK: 1.00, bombVt: 400, bombDmg: 130 },
    twin_jet:  { vc: .55, maxG: 7.0, negG: 2.0, low: .60, capK: 1.10, rollK: 1.05,  yawK: 1.00, rp: .30, rr: .28, ry: .32, ramp: .22, expo: 1.25, bleed: .050, gTol: 5.5, gK: .11, stall: 2.6, sev: .7, prop: 0,   gravK: 1.10, bombVt: 420, bombDmg: 160 },
    stealth:   { vc: .52, maxG: 9.0, negG: 3.0, low: .65, capK: 1.25, rollK: 1.05, yawK: 1.00, rp: .15, rr: .14, ry: .22, ramp: .14, expo: 1.15, bleed: .070, gTol: 7.0, gK: .09, stall: 2.6, sev: .8, prop: 0,   gravK: 1.00, bombVt: 400, bombDmg: 140 },
    b2:        { vc: .52, maxG: 4.5, negG: 1.0, low: .55, capK: .90, rollK: 1.6,  yawK: .80,  rp: .50, rr: .60, ry: .60, ramp: .40, expo: 1.40, bleed: .060, gTol: 4.5, gK: .09, stall: 2.2, sev: .8, prop: 0,   gravK: 1.05, bombVt: 450, bombDmg: 220 },
    sr71:      { vc: .62, maxG: 4.5, negG: 1.0, low: .30, capK: 1.00, rollK: 1.25,  yawK: .70,  rp: .45, rr: .42, ry: .50, ramp: .30, expo: 1.35, bleed: .130, gTol: 5.0, gK: .10, stall: .9,  sev: 1.5, prop: 0,   gravK: .90,  bombVt: 420, bombDmg: 120 },
    twin_prop: { vc: .64, maxG: 4.5, negG: 1.0, low: .50, capK: .85, rollK: 1.3,  yawK: .90,  rp: .45, rr: .55, ry: .50, ramp: .38, expo: 1.40, bleed: .040, gTol: 4.5, gK: .10, stall: 2.2, sev: .8, prop: .55, gravK: 1.00, bombVt: 350, bombDmg: 170 },
    zero:      { vc: .60, maxG: 7.5, negG: 2.0, low: .70, capK: 1.35, rollK: 1.10, yawK: 1.10, rp: .13, rr: .12, ry: .18, ramp: .12, expo: 1.00, bleed: .045, gTol: 5.0, gK: .10, stall: 1.4, sev: 1.1, prop: .35, gravK: .95,  bombVt: 330, bombDmg: 110 },
    // ---- spaceships (no stall / gravity / G) ----------------------------------------
    xwing: { space: 1, capK: 1.0, rollK: 1.0, yawK: 1.0, rp: .14, rr: .12, ry: .16, ramp: .12, expo: 1.1, drift: .35 },
    ywing: { space: 1, capK: .9,  rollK: .8,  yawK: .8,  rp: .30, rr: .32, ry: .34, ramp: .22, expo: 1.3, drift: .60 },
    falcon:{ space: 1, capK: .9,  rollK: .8,  yawK: .9,  rp: .34, rr: .36, ry: .30, ramp: .24, expo: 1.3, drift: .75 },
    awing: { space: 1, capK: 1.15, rollK: 1.2, yawK: 1.2, rp: .08, rr: .07, ry: .10, ramp: .08, expo: 1.0, drift: .22 },
    tie:   { space: 1, capK: 1.0, rollK: 1.0, yawK: 1.0, rp: .13, rr: .12, ry: .14, ramp: .12, expo: 1.1, drift: .30 },
    tiei:  { space: 1, capK: 1.15, rollK: 1.15, yawK: 1.15, rp: .08, rr: .07, ry: .09, ramp: .08, expo: 1.0, drift: .20 },
    tied:  { space: 1, capK: .95, rollK: .9,  yawK: .9,  rp: .24, rr: .26, ry: .24, ramp: .20, expo: 1.2, drift: .45 },
    tiea:  { space: 1, capK: 1.0, rollK: 1.0, yawK: 1.0, rp: .14, rr: .13, ry: .15, ramp: .13, expo: 1.1, drift: .35 }
  };
  const FALLBACK = PROFILES.tomcat;
  const profileOf = d => PROFILES[d.style] || (d.space ? PROFILES.xwing : FALLBACK);

  // ===================================================================================
  //  WEAPONS  (missiles).  Chosen by aircraft style.
  //   type: 'ir' (heat) / 'radar' / 'agm' (ground-attack, also hits aircraft)
  //   speed0 launch speed bonus, vmax top speed, thrust accel, burn seconds, drag per s
  //   mG max missile G, N proportional-nav gain, cone seeker half-angle (rad),
  //   memory seconds it keeps guiding after losing the seeker, life seconds, dmg, fuze m
  // ===================================================================================
  const MSL = {
    ir:    { type: 'ir',    aspect: .25, speed0: 60, vmax: 640, thrust: 330, burn: 2.6, drag: .10, mG: 20, N: 4.0, cone: .62, memory: .7, life: 7.0, dmg: 85, fuze: 11, lethal: 26 },
    irhot: { type: 'ir',    aspect: .65, speed0: 60, vmax: 700, thrust: 380, burn: 2.8, drag: .09, mG: 24, N: 4.2, cone: .80, memory: .9, life: 7.5, dmg: 90, fuze: 11, lethal: 26 },
    radar: { type: 'radar', speed0: 90, vmax: 880, thrust: 300, burn: 4.2, drag: .07, mG: 16, N: 3.6, cone: .70, memory: 1.4, life: 11,  dmg: 105, fuze: 13, lethal: 30 },
    agm:   { type: 'agm',   speed0: 40, vmax: 520, thrust: 220, burn: 3.0, drag: .09, mG: 12, N: 3.2, cone: .50, memory: .6, life: 7.0, dmg: 120, fuze: 12, lethal: 30 },
    torp:  { type: 'ir',    aspect: 1, speed0: 80, vmax: 760, thrust: 420, burn: 3.4, drag: .04, mG: 22, N: 4.0, cone: .90, memory: 1.0, life: 8.0, dmg: 92, fuze: 14, lethal: 30 }
  };
  const MSL_BY_STYLE = { jet_delta: 'ir', tomcat: 'radar', hornet: 'irhot', twin_jet: 'agm', stealth: 'radar', sr71: 'radar',
    xwing: 'torp', ywing: 'torp', falcon: 'torp', awing: 'torp', tied: 'torp', tiea: 'torp', tie: 'torp', tiei: 'torp' };
  const mslFor = d => MSL[MSL_BY_STYLE[d.style] || 'ir'];

  // lock-on kit: range(m) cone(rad) gain(per second to reach full lock) by seeker class
  const LOCK_KIT = {
    ir:    { range: 3200, cone: .55, gain: 1.15 },
    radar: { range: 7000, cone: .65, gain: 1.30 },
    agm:   { range: 3600, cone: .45, gain: 1.00 },
    guns:  { range: 1800, cone: .45, gain: 1.50 }     // aircraft with no missiles: lead / aim-assist lock only
  };
  const DIFF_LOCK = { Easy: { r: 1.35, c: 1.45, g: 1.8 }, Medium: { r: 1.0, c: 1.0, g: 1.0 }, Hard: { r: .8, c: .78, g: .75 }, Ace: { r: .7, c: .58, g: .55 } };
  function diffName() { for (const k in DIFFS) if (DIFFS[k] === G.diff || Object.getPrototypeOf(G.diff) === DIFFS[k]) return k; return 'Medium'; }
  function lockKitFor(p) {
    const d = p.def, kind = d.missiles > 0 ? (mslFor(d).type) : 'guns';
    const k = LOCK_KIT[kind] || LOCK_KIT.guns, dm = DIFF_LOCK[diffName()] || DIFF_LOCK.Medium;
    return { range: k.range * dm.r, cone: k.cone * dm.c, gain: k.gain * dm.g, kind };
  }

  // ===================================================================================
  //  FLIGHT MODEL: replacement for step()
  // ===================================================================================
  const ORIG = { step: window.step, fireGuidedMissile: window.fireGuidedMissile, predictBombImpact: window.predictBombImpact,
    lockOn: window.lockOn, pInput: window.pInput, reset: window.reset };
  const gE = () => 9.81 * cfg.gScale;
  const _fw = new V(), _tmp = new V(), _a = new V(), _b = new V(), _c = new V(), _qi = new Q();

  function availN(V0, vc, maxG, low) {                 // load factor the wing can deliver at this speed
    const r = V0 / vc, f = Math.max(Math.pow(r, 2), low * r);
    return 1 + (maxG - 1) * clamp(f, 0, 1);
  }
  const shape = (x, e) => { const a = Math.min(1.5, Math.abs(x)); return Math.sign(x) * Math.pow(a, e); };

  function newStep(p, i, dt) {
    if (!cfg.flight) return ORIG.step(p, i, dt);
    const d = p.def, P = p.parts, m = p.mesh, prof = profileOf(d), space = !!G.space;

    p.props.forEach(o => o.rotation.z += dt * 48 * (P.e > 0 && p.fuel > 0 ? 1 : .1));
    p.jets.forEach(o => {
      const active = (P.e > 0 && p.fuel > 0);
      o.visible = active;
      if (active) o.scale.set(1, 1, 0.7 + p.thr * 0.95 + rnd(-.08, .08));
    });
    if (p.cpStick) { p.cpStick.rotation.x = i.p * 0.35; p.cpStick.rotation.z = -i.r * 0.35; }
    if (p.cpThrottle) p.cpThrottle.rotation.x = -0.35 + p.thr * 0.7;

    const targetGear = p.gearDown ? 1 : 0;
    p.gearAnim += (targetGear - p.gearAnim) * Math.min(1, dt * 4.5);
    if (p.gearObj) { p.gearObj.visible = p.gearAnim > 0.04; p.gearObj.scale.y = Math.max(0.01, p.gearAnim); }

    if (p.unconscious > 0) {
      p.unconscious = Math.max(0, p.unconscious - dt);
      i = { p: 0, r: 0, y: 0, t: 0, fire: false, bomb: 0, msl: 0 };
      if (p.unconscious === 0 && p.pl) msg('REGAINED CONSCIOUSNESS!', 1.5);
    }

    const wl = clamp(P.wl / d.wh, 0, 1), wr = clamp(P.wr / d.wh, 0, 1), tl = clamp(P.t / d.th, 0, 1), lift = (wl + wr) / 2;
    p.thr = clamp(p.thr + (i.t || 0) * dt * .55, 0, 1);
    const eng = (P.e > 0 && p.fuel > 0) ? .35 + .65 * clamp(P.e / d.eh, 0, 1) : 0;

    const V0 = Math.max(p.speed, 1), vc = prof.vc ? prof.vc * d.spd : 100;
    const cp = p._cp || (p._cp = { p: 0, r: 0, y: 0 }), w = p._w || (p._w = { p: 0, r: 0, y: 0 });

    // ---- stall / departure ---------------------------------------------------------
    const stallTol = prof.stall || 3;
    const highEffort = !space && !p.landed && Math.abs(cp.p) > 0.9 && (V0 < vc * 0.55 || p.G > (prof.maxG || 8) * 0.95);
    p.stallTimer = highEffort ? Math.min(stallTol * 2.1, p.stallTimer + dt) : Math.max(0, p.stallTimer - dt * 1.4);
    const speedStall = !space && !p.landed && p.speed < d.min * 0.85;
    p.stalled = speedStall || p.stallTimer > stallTol;

    const ctl = (p.unconscious > 0) ? 0 : (p.stalled ? 0.32 : (p.gm > .88 ? .45 : 1));
    const dmgP = (.4 + .6 * tl) * (.4 + .6 * lift), dmgR = (.3 + .7 * lift), dmgY = (.4 + .6 * tl);
    const bias = (wl - wr) * 1.3;

    // ---- stick: curve + keyboard ramp ----------------------------------------------
    const k = 1 / Math.max(.04, prof.ramp || .15);
    const stick = (cur, cmd) => cur + clamp(cmd - cur, -k * dt, k * dt);
    cp.p = stick(cp.p, shape(i.p || 0, prof.expo || 1));
    cp.r = stick(cp.r, shape(i.r || 0, prof.expo || 1));
    cp.y = stick(cp.y, shape(i.y || 0, 1));

    // ---- rate limits (the heart of the model) --------------------------------------
    const gEff = gE();
    let wUp, wDown, rollRate, yawRate;
    if (space) {
      wUp = d.pitch * prof.capK; wDown = wUp; rollRate = d.roll * prof.rollK; yawRate = d.yaw * prof.yawK;
    } else {
      const f = availN(V0, vc, prof.maxG, prof.low), capP = d.pitch * prof.capK;
      wUp = Math.min(capP, (f - 1) * gEff / Math.max(V0, 25));
      const fr = clamp(Math.max(Math.pow(V0 / vc, 2), prof.low * V0 / vc), 0, 1);
      wDown = Math.min(capP * .85, (1 + prof.negG * fr) * gEff / Math.max(V0, 25));
      rollRate = d.roll * prof.rollK * clamp(.35 + .65 * V0 / (.9 * vc), .35, 1.05);
      yawRate = d.yaw * prof.yawK * clamp(V0 / vc, .4, 1.2);
    }
    let tP = (cp.p >= 0 ? cp.p * wUp : cp.p * wDown) * ctl * dmgP;
    let tR = cp.r * rollRate * ctl * dmgR + bias + (p.stalled && !space ? Math.sin(G.time * 9) * 0.35 : 0);
    let tY = cp.y * yawRate * ctl * dmgY;
    if (p.unconscious > 0) { tP = -0.18; tR = 0.25; tY = 0; }
    else if (p.stalled && !space) tP = -0.42 * (prof.sev || 1) + 0.2 * cp.p * wUp * ctl;
    if (prof.prop && !space && !p.landed) {                         // propeller torque: strongest slow & at power
      const tq = prof.prop * p.thr * clamp(1 - V0 / vc, 0, 1);
      tR += -tq * 0.45; tY += tq * 0.30;
    }
    const lag = (tau) => 1 - Math.exp(-dt / Math.max(.02, tau));
    w.p += (tP - w.p) * lag(prof.rp); w.r += (tR - w.r) * lag(prof.rr); w.y += (tY - w.y) * lag(prof.ry);

    tmpQ.setFromEuler(new THREE.Euler(w.p * dt, w.y * dt, -w.r * dt));
    m.quaternion.multiply(tmpQ).normalize();

    const fw = _fw.set(0, 0, -1).applyQuaternion(m.quaternion);
    const gearDrag = p.gearDown ? 0.84 : 1.0;
    const tg = eng ? (d.min * .55 + (d.spd * gearDrag - d.min * .55) * p.thr) * (.6 + .4 * eng) : 0;
    let sp = p.speed + (tg - p.speed) * dt * (p.landed ? 0.06 : (d.accel || 0.42)) - fw.y * dt * (space ? 0 : 32 * prof.gravK);
    if (!space && !p.landed) {
      const nOver = Math.max(0, p.G - 1) / Math.max(.5, prof.maxG - 1);
      sp -= prof.bleed * Math.pow(Math.min(1.3, nOver), 1.5) * p.speed * dt;      // induced drag
      const vOver = d.spd * 1.12; if (sp > vOver) sp -= (sp - vOver) * dt * 0.9;  // overspeed drag
    }
    p.speed = clamp(sp, p.landed ? 0 : 12, d.spd * 1.55);

    if (p.pl) SFX.updateEngine(true, p.thr, p.speed / d.spd);

    if ((SETTINGS.gfx === 'high' || SETTINGS.gfx === 'ultra') && Math.abs(p.G) > 2.8 && Math.random() < 0.65) {
      for (const sx of [-d.span * d.sc, d.span * d.sc]) {
        const tipPos = new V(sx, 0, 1.2).applyQuaternion(m.quaternion).add(m.position);
        puff(tipPos, 0.35, 0xffffff, 0.32, new V(0, 0, 0));
      }
    }

    const sink = p.landed ? 0 : Math.max(0, (d.min * 0.85 - p.speed) / (d.min * 0.85)) + (p.stallTimer > stallTol ? 0.45 : 0);
    if (!space && sink > 0) m.rotateX(-sink * .7 * dt);
    else if (space) { /* ships never sink */ }

    // ---- G-force / G-LOC ------------------------------------------------------------
    if (space) { p.G += ((1 + Math.abs(w.p) * .6) - p.G) * Math.min(1, dt * 3); p.gStrain = 0; p.gm = 0; p.gr = 0; }
    else {
      const nNow = p.landed ? 1 : clamp(1 + w.p * p.speed / gEff, -6, 20);
      p.G += (nNow - p.G) * Math.min(1, dt * 4.5);
      if (cfg.gForce) {
        const mult = p.pl ? 1 : .5;
        if (p.G > prof.gTol) p.gStrain = Math.min(1, p.gStrain + (p.G - prof.gTol) * prof.gK * dt * mult);
        else if (p.G < -1.8) p.gStrain = Math.min(1, p.gStrain + (-1.8 - p.G) * .20 * dt * mult);
        else p.gStrain = Math.max(0, p.gStrain - 0.22 * dt);
        p.gm = p.G > 0 ? p.gStrain : 0; p.gr = p.G < 0 ? p.gStrain : 0;
        if (p.gStrain >= 1 && p.unconscious <= 0 && (p.pl || cfg.aiGLoc)) {
          p.unconscious = p.pl ? 3.4 : 2.4; p.gStrain = 0.65;
          if (p.pl) msg(p.G < 0 ? 'RED-OUT! PILOT PASSED OUT FROM NEGATIVE G!' : 'G-LOC! PILOT BLACKED OUT!', 3.2);
        }
      } else { p.gStrain = 0; p.gm = 0; p.gr = 0; }
    }

    // ---- movement ---------------------------------------------------------------------
    if (space) {
      const tau = Math.max(.05, prof.drift || .35);
      if (!p.vel) p.vel = fw.clone().multiplyScalar(p.speed);
      _tmp.copy(fw).multiplyScalar(p.speed);
      p.vel.lerp(_tmp, 1 - Math.exp(-dt / tau));
      m.position.addScaledVector(p.vel, dt);
      p.v.copy(p.vel);
    } else {
      m.position.addScaledVector(fw, p.speed * dt);
      if (!p.landed) m.position.y -= ((1 - lift) * 28 + sink * 18) * dt;
      p.v.copy(fw).multiplyScalar(p.speed);
    }

    m.position.x = clamp(m.position.x, -worldLim(), worldLim());
    m.position.z = clamp(m.position.z, -worldLim(), worldLim());
    m.position.y = G.space ? clamp(m.position.y, -6000, 6000) : Math.min(m.position.y, 3200);

    // ---- landing / crash (unchanged from the original game) ------------------------------
    const rawH = MAPS[curMap].h(m.position.x, m.position.z);
    const waterY = MAPS[curMap].waterY;
    const gH = Math.max(waterY, rawH);
    const wheelClearance = d.canWaterLand ? 1.45 * d.sc : (p.gearDown ? 1.85 * d.sc : 1.2 * d.sc);

    if (m.position.y <= gH + wheelClearance) {
      const upVec = new V(0, 1, 0).applyQuaternion(m.quaternion);
      const onWater = rawH <= waterY + 0.3 && !(ENVNOW.W && ENVNOW.W.ice);
      if (onWater) {
        const safeWaterTouchdown = !!d.canWaterLand && upVec.y > 0.82 && p.speed < d.min * 2.1 && p.v.y > -24;
        if (safeWaterTouchdown) {
          m.position.y = waterY + wheelClearance;
          p.landed = true; p.waterLanded = true;
          const eul = new THREE.Euler().setFromQuaternion(m.quaternion, 'YXZ');
          eul.x = Math.max(0, eul.x * 0.85); eul.z *= 0.85;
          m.quaternion.setFromEuler(eul);
          if (p.thr < 0.25) p.speed = Math.max(0, p.speed - 18 * dt);
          if (p.speed > 10 && Math.random() < 0.6) puff(new V(m.position.x, waterY + 0.5, m.position.z), 1.6, 0xe0f2fe, 0.45, new V(0, 2, 0));
          if (p.speed > d.min * 1.12 && i.p > 0.2) { p.landed = false; p.waterLanded = false; }
        } else { kill(p, null, 'water'); return; }
      } else {
        const safeLandTouchdown = (p.gearDown || (d.canWaterLand && ENVNOW.W && ENVNOW.W.ice)) && upVec.y > 0.85 && p.speed < d.min * 1.95 && p.v.y > -22;
        if (safeLandTouchdown) {
          m.position.y = gH + wheelClearance;
          p.landed = true; p.waterLanded = false;
          const eul = new THREE.Euler().setFromQuaternion(m.quaternion, 'YXZ');
          eul.x = Math.max(0, eul.x * 0.85); eul.z *= 0.85;
          m.quaternion.setFromEuler(eul);
          if (p.thr < 0.25) p.speed = Math.max(0, p.speed - 24 * dt);
          if (airportHeight(m.position.x, m.position.z) !== null && p.speed < 8) {
            p.fuel = 100; p.bombs = d.bombs; p.missiles = d.missiles;
            p.parts = { e: d.eh, wl: d.wh, wr: d.wh, t: d.th, f: d.fh };
          }
          if (p.speed > d.min * 1.15 && i.p > 0.2) p.landed = false;
        } else { kill(p, null, 'ground'); return; }
      }
    } else { p.landed = false; p.waterLanded = false; }

    for (const b of cityColliders) {
      if (m.position.y < b.topY + 2.0 && Math.abs(m.position.x - b.x) < b.hw + 2.2 && Math.abs(m.position.z - b.z) < b.hd + 2.2) { kill(p, null, 'building'); return; }
    }

    if (G.mode != 'freeroam') p.fuel -= (.16 + p.leak) * dt;
    if (p.fire) {
      P.f -= 5 * dt;
      puff(m.position, 2.2, 0x222222, 1.2, new V(0, 3, 0));
      if (P.f <= 0) kill(p, null, 'fire');
    } else if (p.leak > 0 && Math.random() < dt * 8) puff(m.position, .8, 0xcccc88, .8);

    p.invuln = Math.max(0, (p.invuln || 0) - dt);
    if (G.mode === 'race') { i.fire = false; i.msl = false; i.bomb = 0; }
    if (G.space) i.bomb = 0;
    if (p.pl) {
      if (p.jam > 0) { p.jam -= dt; i.fire = false; if (p.jam <= 0) msg('GUN READY', 1); }
      else if (i.fire) { p.heat = (p.heat || 0) + dt / 9; if (p.heat >= 1) { p.jam = 3.5; p.heat = .45; i.fire = false; msg('GUN JAMMED', 2.2); } }
      else p.heat = Math.max(0, (p.heat || 0) - dt * .4);
    }
    p.cool -= dt; p.mslCool -= dt;
    if (i.fire && p.cool <= 0 && p.unconscious <= 0) {
      p.cool = d.rate;
      const assist = (p.pl && G.lockedTgt && G.lk) ? G.diff.bulletAssist * G.lockQuality : 0;
      fire(p, p.pl ? .006 : G.diff.spread, p.pl && G.lk ? G.lk.dir : null, assist);
    }
    if (i.msl && p.missiles > 0 && p.mslCool <= 0 && p.unconscious <= 0) fireGuidedMissile(p);
    if (i.bomb && p.bombs > 0 && p.unconscious <= 0) {
      p.bombs--;
      if (p.pl) SFX.bombDrop();
      const b = new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ color: 0x1e293b }));
      b.scale.set(1.1, 1.1, 2.2); b.position.copy(m.position); b.position.y -= 2.2;
      S.add(b);
      const bv = p.v.clone(); if (cfg.bombs) bv.y -= cfg.bombEject;
      G.bombs.push({ m: b, v: bv, own: p, vt: prof.bombVt || 380, dmg: prof.bombDmg || 120 });
    }
  }

  // ===================================================================================
  //  BOMBS
  // ===================================================================================
  function bombAccelStep(v, vt, dt) {                   // gravity + quadratic drag, terminal speed vt
    const g = cfg.bombGravity, k = g / (vt * vt), sp = v.length();
    v.y -= g * dt;
    if (sp > 0) v.multiplyScalar(Math.max(0, 1 - k * sp * dt));
  }
  function updateBombs(dt) {
    for (let i = G.bombs.length - 1; i >= 0; i--) {
      const b = G.bombs[i];
      if (cfg.bombs) bombAccelStep(b.v, b.vt || 380, dt); else b.v.y -= 42 * dt;
      b.m.position.addScaledVector(b.v, dt);
      const q = b.m.position;
      if (b.v.lengthSq() > 1) b.m.quaternion.setFromUnitVectors(new V(0, 0, -1), _tmp.copy(b.v).normalize());
      if (q.y < H(q.x, q.z)) {
        boom(q, 36); hitTarget(q, b.dmg || 120, b.own ? b.own.team : -1);
        S.remove(b.m);
        if (b.m.material && b.m.material.dispose) b.m.material.dispose();
        G.bombs.splice(i, 1);
      }
    }
  }
  function newPredictBombImpact(p) {
    if (!cfg.bombs) return ORIG.predictBombImpact(p);
    const prof = profileOf(p.def), pos = p.mesh.position.clone(); pos.y -= 2.2;
    const vel = p.v.clone(); vel.y -= cfg.bombEject; const dt = 0.05;
    for (let s = 0; s < 400; s++) {
      bombAccelStep(vel, prof.bombVt || 380, dt);
      pos.addScaledVector(vel, dt);
      const ground = H(pos.x, pos.z);
      if (pos.y <= ground) {
        pos.y = ground; let onTarget = false;
        for (const t of G.tg) if (t.alive) { const dx = t.m.position.x - pos.x, dz = t.m.position.z - pos.z; if (dx * dx + dz * dz < 3400) onTarget = true; }
        return { pos, onTarget };
      }
    }
    return null;
  }

  // ===================================================================================
  //  MISSILES
  // ===================================================================================
  function losBlocked(a, b) {
    const n = 10;
    for (let k = 1; k < n; k++) {
      const t = k / n, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t, z = a.z + (b.z - a.z) * t;
      if (y < H(x, z)) return true;
    }
    return false;
  }

  function newFireGuidedMissile(p) {
    if (!cfg.missiles) return ORIG.fireGuidedMissile(p);
    if (p.missiles <= 0 || p.mslCool > 0) return;
    const w = mslFor(p.def);
    let tgt = null;
    if (p.pl) {
      const kit = lockKitFor(p);
      if (G.lockedTgt && G.lockedTgt.alive && G.lockQuality >= .5) tgt = G.lockedTgt;
      else if (G.lk && G.lk.ok && G.lk.q && G.lk.q.alive) tgt = G.lk.q;
      if (!tgt) msg('NO LOCK — UNGUIDED SHOT', 1.1);
    } else tgt = p.tgt;
    p.missiles--; p.mslCool = 1.1;
    if (p.pl) { SFX.missileLaunch(); if (G.tut) G.tut.mslUsed = true; }

    const fw = new V(0, 0, -1).applyQuaternion(p.mesh.quaternion);
    const mMesh = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.2, 8), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
    body.rotation.x = Math.PI / 2;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.05, 0.55), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    fin.position.z = 1.1;
    mMesh.add(body, fin);
    mMesh.position.copy(new V(0, -0.6, -3.5).applyQuaternion(p.mesh.quaternion).add(p.mesh.position));
    mMesh.quaternion.copy(p.mesh.quaternion);
    S.add(mMesh);

    const sp0 = Math.max(p.speed + w.speed0, 120);
    G.missiles.push({
      m: mMesh, own: p, tgt, pn: true, type: w.type, aspect: w.aspect === undefined ? 1 : w.aspect,
      vel: fw.clone().multiplyScalar(sp0), speed: sp0, age: 0, life: w.life, cone: w.cone, turnRate: 3, lost: 0,
      vmax: w.vmax, thrust: w.thrust, burn: w.burn, drag: w.drag, mG: w.mG, N: w.N, memory: w.memory, dmg: w.dmg, fuze: w.fuze, lethal: w.lethal,
      lastTgtPos: tgt ? tgt.mesh.position.clone() : null, lastTgtVel: tgt ? tgt.v.clone() : null
    });
  }

  function irSensitivity(t, dirFromTarget, aspect) {    // how well a heat seeker sees this target (0..1)
    _a.set(0, 0, -1).applyQuaternion(t.mesh.quaternion);          // target nose direction
    const rear = clamp(-_a.dot(dirFromTarget), -1, 1);            // +1 = missile behind the target (looking at the hot nozzle), -1 = head-on
    const aspectGain = clamp((rear + .6) / 1.6, 0, 1);            // beam ~.4, head-on 0
    const hot = .35 + .65 * (t.thr || .5) * (t.parts.e > 0 && t.fuel > 0 ? 1 : .2);
    return hot * (aspect + (1 - aspect) * aspectGain);
  }

  function blast(p, pos, dmg, own, dist, lethal) {
    if (!p.alive || p.invuln > 0) return;
    const eff = dmg * clamp(1.15 - dist / lethal, .25, 1);
    const scale = (G.space && p.pl ? .45 : 1) / (!p.pl && G.diff.hpK ? G.diff.hpK : 1);
    hit(p, pos, eff * .5 * scale, own);                              // splinters: part damage / fire / leaks
    if (p.alive) {
      p.parts.f -= eff * .85 * scale;                                // blast on the airframe
      if (p.parts.f <= 0) kill(p, own, 'missile');
    }
  }

  function updateMissiles(dt) {
    const g = gE();
    for (let i = G.missiles.length - 1; i >= 0; i--) {
      const ms = G.missiles[i];
      if (!ms.pn) continue;
      ms.age += dt; ms.life -= dt;
      const pos = ms.m.position; _b.copy(pos);
      let vdir = _c.copy(ms.vel).normalize();

      // motor / coast
      if (ms.age < ms.burn) ms.speed = Math.min(ms.vmax, ms.speed + ms.thrust * dt);
      else ms.speed = Math.max(0, ms.speed - ms.speed * ms.drag * dt);
      if (ms.age < ms.burn) puff(pos, .55, 0xffb347, .18, new V(0, 0, 0)); puff(pos, 0.9, 0xe2e8f0, 0.45, new V(0, 0, 0));

      // seeker + proportional navigation
      let tgt = ms.tgt;
      if (tgt && !tgt.alive) { ms.tgt = tgt = null; }
      if (tgt) {
        const tp = tgt.mesh.position;
        _a.subVectors(tp, pos); const dist = _a.length(); const los = _a.clone().divideScalar(Math.max(dist, 1e-3));
        const off = Math.acos(clamp(vdir.dot(los), -1, 1));
        let sees = off < ms.cone && !losBlocked(pos, tp);
        if (sees && ms.type === 'ir') {
          const behind = _tmp.copy(los).negate();                    // direction target -> missile
          if (irSensitivity(tgt, behind, ms.aspect) < .30) sees = false;       // cold / head-on / flamed-out target
        }
        if (sees) { ms.lost = 0; ms.lastTgtPos.copy(tp); ms.lastTgtVel.copy(tgt.v); }
        else { ms.lost += dt; if (ms.lost > ms.memory) ms.tgt = null; }
        if (ms.tgt) {
          const aimPos = sees ? tp : ms.lastTgtPos, aimVel = sees ? tgt.v : ms.lastTgtVel;
          const r = new V().subVectors(aimPos, pos), rl = Math.max(r.length(), 1);
          const vrel = new V().subVectors(aimVel, ms.vel);
          const omega = new V().crossVectors(r, vrel).divideScalar(rl * rl);          // LOS angular velocity
          const closing = Math.max(40, -vrel.dot(r) / rl);
          const acc = new V().crossVectors(vdir, omega).multiplyScalar(-ms.N * closing);
          // PN: lateral acceleration perpendicular to flight path, limited by missile G
          acc.addScaledVector(vdir, -acc.dot(vdir));
          const amax = ms.mG * g * (ms.age < ms.burn ? 1 : clamp(ms.speed / (ms.vmax * .6), .35, 1));
          if (acc.length() > amax) acc.setLength(amax);
          // gravity-free arcade missile: add a small pure-pursuit blend so it never stalls out of the lead solution
          acc.addScaledVector(new V().copy(r).divideScalar(rl).addScaledVector(vdir, -r.dot(vdir) / rl), 0.35 * amax * clamp(off / ms.cone, 0, 1));
          if (acc.length() > amax) acc.setLength(amax);
          vdir.addScaledVector(acc, dt / Math.max(ms.speed, 40)).normalize();
          ms.speed = Math.max(0, ms.speed - (acc.length() / g) * 3.2 * dt);        // turning bleeds energy
        }
      }
      ms.vel.copy(vdir).multiplyScalar(ms.speed);
      pos.addScaledVector(ms.vel, dt);
      ms.m.quaternion.setFromUnitVectors(new V(0, 0, -1), vdir);

      // proximity fuze (swept) against every enemy aircraft
      let det = false, victim = null, vd = 1e9;
      if (ms.age > cfg.missileSelfSafeTime) {
        for (const p of G.pl) {
          if (!p.alive || p === ms.own || p.team === ms.own.team) continue;
          _a.subVectors(pos, _b); const l2 = _a.lengthSq(); let t = 0;
          if (l2 > 1e-9) { _tmp.subVectors(p.mesh.position, _b); t = clamp(_tmp.dot(_a) / l2, 0, 1); }
          _tmp.copy(_b).addScaledVector(_a, t);
          const dd = _tmp.distanceTo(p.mesh.position);
          if (dd < ms.fuze * (p.def.sc || 1) * .85 + 4 && dd < vd) { vd = dd; victim = p; }
        }
      }
      if (victim) {
        det = true; boom(pos, 22);
        if (victim.invuln > 0) boom(pos, 10); else blast(victim, pos, ms.dmg, ms.own, vd, ms.lethal);
        // splash on neighbours
        for (const p of G.pl) if (p !== victim && p.alive && p !== ms.own && p.team !== ms.own.team) {
          const dd = pos.distanceTo(p.mesh.position); if (dd < ms.lethal * .7) blast(p, pos, ms.dmg * .5, ms.own, dd, ms.lethal);
        }
      }
      const gh = H(pos.x, pos.z);
      if (!det && pos.y < gh) {
        det = true; boom(pos, 18);
        if (G.tg && G.tg.length) hitTarget(pos, ms.type === 'agm' ? 160 : 80, ms.own ? ms.own.team : -1);
      }
      if (!det && (ms.life <= 0 || (ms.age > ms.burn && ms.speed < 70))) det = true;       // spent / self-destruct
      if (det) {
        S.remove(ms.m);
        ms.m.traverse(n => { if (n.geometry && n.geometry.dispose) n.geometry.dispose(); const mt = n.material; if (mt && mt.dispose) mt.dispose(); });
        G.missiles.splice(i, 1);
      }
    }
  }

  // ===================================================================================
  //  LOCK-ON
  // ===================================================================================
  function newLockOn(p) {
    if (!cfg.lock) return ORIG.lockOn(p);
    const kit = lockKitFor(p), m = p.mesh, fw = _fw.set(0, 0, -1).applyQuaternion(m.quaternion).clone();
    let b = null, best = 1e9;
    if (G.lockedTgt && G.lockedTgt.alive) b = G.lockedTgt;
    else {
      for (const q of G.pl) if (q.alive && q.team !== p.team) {
        const r = q.mesh.position.clone().sub(m.position), d = r.length();
        if (d > kit.range || d < 1) continue;
        const a = Math.acos(clamp(fw.dot(r) / d, -1, 1));
        if (a > kit.cone) continue;
        if (losBlocked(m.position, q.mesh.position)) continue;
        const score = a / kit.cone + 0.35 * d / kit.range;                // prefer centred AND close
        if (score < best) { best = score; b = q; }
      }
    }
    if (!b) return null;
    const r = b.mesh.position.clone().sub(m.position), w = b.v.clone().sub(p.v), s = 760;
    const A = w.dot(w) - s * s, B = 2 * r.dot(w), C = r.dot(r);
    let t = 0; const Dd = B * B - 4 * A * C;
    if (Dd >= 0) t = Math.min(...[(-B - Math.sqrt(Dd)) / (2 * A), (-B + Math.sqrt(Dd)) / (2 * A)].filter(x => x > 0));
    if (!isFinite(t) || t <= 0 || t > 2.2) t = r.length() / s;
    const dir = r.clone().add(w.clone().multiplyScalar(t)).normalize(), dist = r.length();
    return { q: b, dir, pt: m.position.clone().addScaledVector(dir, dist), ok: fw.dot(dir) > .9975 && dist < kit.range * 0.85 };
  }

  // pInput keeps its own lock bookkeeping but reads range / cone / gain from G.diff: feed it the weapon's kit.
  let masked = 0;
  function newPInput(p, dt) {
    if (!cfg.lock) return ORIG.pInput(p, dt);
    const kit = lockKitFor(p), base = G.diff;
    const eff = Object.create(base);
    eff.lockRange = kit.range; eff.lockCone = kit.cone; eff.lockGain = kit.gain;
    G.diff = eff;
    let out;
    try { out = ORIG.pInput(p, dt); } finally { G.diff = base; }
    if (G.lockedTgt && G.lockedTgt.alive) {                 // terrain masking
      if (losBlocked(p.mesh.position, G.lockedTgt.mesh.position)) {
        masked += dt;
        if (masked > 1.2) { G.lockedTgt = null; G.lockQuality = 0; G.lockForced = false; msg('LOCK LOST — TERRAIN', 1.2); masked = 0; }
      } else masked = 0;
    } else masked = 0;
    return out;
  }

  // ===================================================================================
  //  reset(): clear the new per-aircraft state on (re)spawn
  // ===================================================================================
  function newReset(p) {
    ORIG.reset(p);
    p._cp = null; p._w = null; p.vel = null; p.gStrain = 0; p.gm = 0; p.gr = 0; p.G = 1; p.stallTimer = 0;
  }


  // ===================================================================================
  //  AI TERRAIN AVOIDANCE v2 (wraps brain)
  //  The original only pulled up once the wings were nearly level, so an AI banked in a
  //  diving turn kept diving.  This works from time-to-impact and how much height the
  //  plane needs to pull out at its CURRENT speed and turn capability.
  // ===================================================================================
  ORIG.brain = window.brain;
  function newBrain(p, dt) {
    const i = ORIG.brain(p, dt);
    if (!cfg.aiTerrainAvoid || !i || G.space || G.mode === 'race' || G.mode === 'freeroam' || p.landed) return i;
    const d = p.def, prof = profileOf(d), m = p.mesh, pos = m.position;
    const V0 = Math.max(p.speed, 30), fw = _fw.set(0, 0, -1).applyQuaternion(m.quaternion);
    const gamma = Math.asin(clamp(-fw.y, -1, 1));                       // >0 = nose below the horizon
    const f = availN(V0, prof.vc * d.spd, prof.maxG, prof.low);
    const wUp = Math.max(.25, Math.min(d.pitch * prof.capK, (f - 1) * gE() / V0));
    const R = V0 / wUp;                                                  // pull-out radius
    let gr = H(pos.x, pos.z);
    for (let k = 1; k <= 5; k++) { const t = k * .6; gr = Math.max(gr, H(pos.x + p.v.x * t, pos.z + p.v.z * t)); }
    // time to roll upright first (an inverted heavy bomber needs seconds) + pull-out height
    const luL = _tmp.set(0, 1, 0).applyQuaternion(_qi.copy(m.quaternion).invert());
    const roll = Math.abs(Math.atan2(-luL.x, luL.y));
    const rollEff = Math.max(.5, d.roll * prof.rollK * clamp(.35 + .65 * V0 / (.9 * prof.vc * d.spd), .35, 1.05) * .75);
    const tRoll = roll > .5 ? roll / rollEff + prof.rr : 0;
    const gm_ = Math.min(gamma, 1.45);
    const need = gamma > 0 ? R * (1 - Math.cos(gm_)) * 1.25 + V0 * Math.sin(gm_) * (.45 + prof.rp + tRoll) : 0;
    if (pos.y - gr < need + 140) p._rv = 1.0;                              // latch: finish the recovery, don't flip back to the dogfight every frame
    if (p._rv > 0 && gamma < -0.12 && pos.y - gr > 250) p._rv = 0;         // nose well above the horizon and clear of the ground
    if (p._rv > 0) {
      p._rv -= dt;
      const lu = _tmp.set(0, 1, 0).applyQuaternion(_qi.copy(m.quaternion).invert());   // world-up in the plane's own frame (same convention as the original brain)
      i.t = 1; i.fire = false; i.msl = false;
      i.r = (lu.y < 0 && Math.abs(lu.x) < .25) ? 1 : clamp(lu.x * 3.8, -1, 1);       // + input = roll right; lu.x < 0 means banked right -> roll left (the original brain had this sign inverted)
      i.p = lu.y > -.2 ? clamp(.45 + 1.4 * lu.y, 0, 1) : 0;
      if (p.gm > .45) i.p = Math.min(i.p, .6);
    }
    return i;
  }

  // ===================================================================================
  //  Install
  // ===================================================================================
  window.brain = newBrain;
  window.step = newStep;
  window.fireGuidedMissile = newFireGuidedMissile;
  window.predictBombImpact = newPredictBombImpact;
  window.lockOn = newLockOn;
  window.pInput = newPInput;
  window.reset = newReset;

  window.SKYDUEL_PHYS = {
    installed: true, version: '1.0', cfg, profiles: PROFILES, missiles: MSL, lockKits: LOCK_KIT,
    profileOf, availN, updateMissiles, updateBombs, gE,
    disable() {
      Object.keys(ORIG).forEach(k => { window[k] = ORIG[k]; });
      window.SKYDUEL_PHYS.installed = false;
      console.log(TAG, 'disabled — original flight model restored');
    }
  };
  console.log(TAG, 'installed (v1.0): per-type flight model, G-force, missiles, bombs, lock-on. SKYDUEL_PHYS.cfg to tune.');
})();
