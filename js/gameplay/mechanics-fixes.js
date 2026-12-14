/*!
 * =====================================================================================
 *  SKY DUEL — MECHANICS FIXES  (patch layer, v1.0)
 * =====================================================================================
 *  This file does NOT modify index.html's game code. It loads AFTER the game's inline
 *  <script> and replaces / wraps a handful of the game's global functions at runtime
 *  (step, update, hit, kill, fire, reset, cleanup, end, start, pInput).
 *
 *  WHERE IT LIVES: in the split project this file is js/gameplay/mechanics-fixes.js and
 *  index.html already loads it LAST (after every game file), so nothing else is needed.
 *  (To use it with the old single-file index.html instead: put it next to that index.html and
 *  add  <script src="mechanics-fixes.js"></script>  right before </body>.)
 *
 *  EXTENSION HOOKS (used by handling-and-balance.js, ignored when absent):
 *    missile object: guide(ms,dt)  fuze (m)  armT (s)  onHit(ms,target,pos)  dmgGround
 *    bomb object:    stepFn(b,dt)  dmg  boom
 *
 *  EVERY fix can be switched off. Before this file loads (or from the console) set e.g.
 *       window.SKYDUEL_FIX_CONFIG = { airbrake:false, sweptBullets:false };
 *  or at runtime:  SKYDUEL_FIX.config.airbrake = false;   SKYDUEL_FIX.disable();
 *
 *  FIX LIST (numbers match the README):
 *   01 Gun fire-rate no longer depends on frame rate (cooldown remainder carried over)
 *   02 Bullets can no longer tunnel through planes / ground at low FPS (swept collision)
 *   03 Ground-target bullet damage no longer multiplies with FPS (1 hit per bullet)
 *   04 Missiles: swept proximity fuse, respect spawn-invulnerability, no re-homing onto
 *      respawned pilots, fins trail correctly, free GPU memory, can damage ground targets
 *   05 Friendly collisions / friendly kills no longer award score
 *   06 Deaths from fire / crash shortly after being shot credit the shooter
 *   07 Mid-air collision: no ghost kills by already-dead planes, respawn invulnerability honoured
 *   08 AIRBRAKE key (X) was bound + documented but never implemented -> implemented (+ wheel brakes)
 *   09 AI planes no longer all run out of fuel together after ~10 minutes
 *   10 Fuel can't go negative; LOW FUEL warnings for the player
 *   11 Airport resupply now really repairs: wings/tail meshes return, fire & leak are cleared
 *   12 Tab-cycled radar lock no longer disables range/cone checks forever
 *   13 Keys no longer get "stuck" after alt-tab / focus loss; queued bomb/missile presses dropped
 *   14 End-of-match timer can't dump you out of the NEXT sortie
 *   15 Bombs in flight are cleaned up between sorties (and bomb materials freed)
 *   16 Safe spawn altitude over high terrain (no spawning inside mountains)
 *   17 7v7 / 3v4 spawn lines are centred (formula assumed exactly 4 per team)
 *   18 Gun heat / jam / assist-memory reset on respawn
 *   19 update() is wrapped so one bad frame can't freeze rendering for good
 *   20 "Leaving combat area" warning near the map edge
 * =====================================================================================
 */
(function () {
  'use strict';

  const TAG = '[SkyDuel-Fixes]';
  if (window.SKYDUEL_FIX && window.SKYDUEL_FIX.installed) { console.warn(TAG, 'already installed'); return; }

  // ---------------------------------------------------------------------------------
  //  Configuration (override with window.SKYDUEL_FIX_CONFIG before this file loads)
  // ---------------------------------------------------------------------------------
  const CFG = Object.assign({
    safeUpdate: true,                  // 19
    fpsIndependentFireRate: true,      // 01
    sweptBullets: true,                // 02
    singleHitPerBulletOnGround: true,  // 03
    sweptMissiles: true,               // 04
    missileRespectsInvulnerability: true,
    clearStaleMissileTargets: true,
    fixMissileOrientation: true,
    disposeProjectileResources: true,
    missilesDamageGroundTargets: true,
    missileGroundDamage: 80,           // >50 => uses the big bomb-style splash radius of hitTarget()
    noFriendlyScoring: true,           // 05
    creditDelayedKills: true,          // 06
    assistWindow: 12,                  // seconds after the last enemy hit in which a crash still counts as a kill
    collisionFixes: true,              // 07
    airbrake: true,                    // 08
    airbrakeDrag: 0.55,                // fraction of speed shed per second while X is held (airborne)
    airbrakeMinSpeedMul: 0.95,         // airbrake never slows you below stall speed * this
    groundBrake: 40,                   // wheel brakes (m/s per second) while landed and X is held
    aiFuelFix: true,                   // 09
    fuelClamp: true,                   // 10
    lowFuelWarnings: true,             // 10
    resupplyRestoresAircraft: true,    // 11
    lockForcedFix: true,               // 12
    lockForcedMaxRangeMul: 2.5,
    inputFixes: true,                  // 13
    endTimerGuard: true,               // 14
    cleanupBombs: true,                // 15
    safeSpawnAltitude: true,           // 16
    spawnClearance: 400,
    teamSpawnSpacing: true,            // 17
    resetWeaponState: true,            // 18
    edgeWarning: true                  // 20
  }, window.SKYDUEL_FIX_CONFIG || {});

  // ---------------------------------------------------------------------------------
  //  Environment check: only install when the expected game globals exist
  // ---------------------------------------------------------------------------------
  const NEED = {
    G: typeof G !== 'undefined', V: typeof V !== 'undefined', Q: typeof Q !== 'undefined',
    step: typeof step === 'function', update: typeof update === 'function', hit: typeof hit === 'function',
    kill: typeof kill === 'function', fire: typeof fire === 'function', reset: typeof reset === 'function',
    cleanup: typeof cleanup === 'function', end: typeof end === 'function', start: typeof start === 'function',
    pInput: typeof pInput === 'function', hitTarget: typeof hitTarget === 'function',
    bl: typeof bl !== 'undefined', K: typeof K !== 'undefined', KB: typeof KB !== 'undefined', H: typeof H === 'function'
  };
  const missing = Object.keys(NEED).filter(k => !NEED[k]);
  if (missing.length) {
    console.warn(TAG, 'game structure not recognised (missing: ' + missing.join(', ') + '). Patch NOT installed.');
    return;
  }

  const ORIG = {
    step: window.step, update: window.update, hit: window.hit, kill: window.kill, fire: window.fire,
    reset: window.reset, cleanup: window.cleanup, end: window.end, start: window.start, pInput: window.pInput
  };

  // ---------------------------------------------------------------------------------
  //  Helpers
  // ---------------------------------------------------------------------------------
  const _ab = new V(), _ac = new V();
  const _bA = new V(), _bMid = new V(), _bHit = new V(), _bP = new V();
  const _mA = new V(), _mHit = new V(), _mDir = new V(), _zero = new V(), _fwdAxis = new V(0, 0, -1);
  const _t1 = new V(), _t2 = new V();

  /** squared distance from point c to segment a-b; closest point written to out */
  function segClosest(a, b, c, out) {
    _ab.subVectors(b, a);
    const l2 = _ab.lengthSq();
    let t = 0;
    if (l2 > 1e-9) { _ac.subVectors(c, a); t = clamp(_ac.dot(_ab) / l2, 0, 1); }
    out.copy(a).addScaledVector(_ab, t);
    return out.distanceToSquared(c);
  }

  /** free GPU buffers of an object that is no longer needed */
  function disposeObject(o, keepGeometry) {
    if (!o || !o.traverse) return;
    o.traverse(n => {
      if (n.geometry && !keepGeometry && n.geometry.dispose) n.geometry.dispose();
      const m = n.material;
      if (m) (Array.isArray(m) ? m : [m]).forEach(x => x && x.dispose && x.dispose());
    });
  }

  const reported = new Set();
  function reportOnce(where, e) {
    const key = where + ':' + (e && e.message);
    if (reported.size < 8 && !reported.has(key)) { reported.add(key); console.error(TAG, 'error in ' + where, e); }
  }

  // ---------------------------------------------------------------------------------
  //  FIX 03 helpers: ground-target hit test on a swept segment + damage once
  //  (same cylinder geometry the original hitTarget() uses)
  // ---------------------------------------------------------------------------------
  function targetSegmentHit(t, a, b, dmg) {
    const q = t.m.position;
    const rr = t.rad ? (dmg > 50 ? t.rad * t.rad : Math.pow(t.rad * .55, 2)) : (dmg > 50 ? 3400 : 260);
    const topY = q.y + (t.rad ? 45 : 28);
    const dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz;
    let u = l2 > 1e-9 ? ((q.x - a.x) * dx + (q.z - a.z) * dz) / l2 : 0;
    u = clamp(u, 0, 1);
    const ex = a.x + dx * u - q.x, ez = a.z + dz * u - q.z;
    return (ex * ex + ez * ez < rr) && (Math.min(a.y, b.y) < topY);
  }

  /** identical to the damage block inside the original hitTarget() */
  function damageTarget(t, dmg) {
    const q = t.m.position;
    t.hp -= (t.base ? (dmg > 50 ? dmg * 3 : dmg * .12) : dmg);
    if (t.hp <= 0) {
      t.alive = false; t.m.visible = false; boom(q, t.rad ? 40 : 22);
      feed(t.base ? (t.team === 0 ? 'YOUR BASE DESTROYED!' : 'ENEMY BASE DESTROYED!') : t.ship ? 'Enemy ship sunk!' : 'Enemy ground base destroyed!');
      if (t.respawn) {
        const owner = G;
        setTimeout(() => { if (G === owner) { t.hp = 35; t.alive = true; t.m.visible = true; } }, 6000);
      }
      check();
    }
  }

  // ---------------------------------------------------------------------------------
  //  FIX 01 — gun cooldown remainder (wraps fire(), fed by the step() wrapper below)
  // ---------------------------------------------------------------------------------
  function patchedFire(p, spread, aim, assistAmt) {
    if (CFG.fpsIndependentFireRate && p._fxDt !== undefined && p.def) {
      // step() has just done: p.cool -= dt;  p.cool = rate;  -> reconstruct what was left over
      const left = clamp(p._fxCool0 - p._fxDt, -p._fxDt, 0);
      p.cool = p.def.rate + left;
    }
    return ORIG.fire.apply(this, arguments);
  }

  // ---------------------------------------------------------------------------------
  //  step() wrapper:  fixes 08 (airbrake), 09 (AI fuel), 10 (fuel), 11 (resupply), 20 (edge)
  // ---------------------------------------------------------------------------------
  function patchedStep(p, i, dt) {
    p._fxCool0 = p.cool; p._fxDt = dt;
    if (CFG.aiFuelFix && !p.pl && !(p.leak > 0)) p.fuel = 100;   // AI never refuel, a leak still kills them
    ORIG.step(p, i, dt);
    if (!p.alive) return;
    try { postStep(p, dt); } catch (e) { reportOnce('postStep', e); }
  }

  function postStep(p, dt) {
    const d = p.def, m = p.mesh;

    if (CFG.fuelClamp && p.fuel < 0) p.fuel = 0;

    if (p.pl) {
      // FIX 10: warnings
      if (CFG.lowFuelWarnings && G.mode !== 'freeroam') {
        if (p.fuel >= 25) { p._w20 = 0; p._w8 = 0; }
        else if (p.fuel < 8 && !p._w8) { p._w8 = 1; msg('FUEL CRITICAL — LAND NOW', 2.4); }
        else if (p.fuel < 20 && !p._w20) { p._w20 = 1; msg('LOW FUEL', 1.8); }
      }
      // FIX 20: edge of the map
      if (CFG.edgeWarning && !G.over) {
        const lim = worldLim(), edge = lim - Math.max(Math.abs(m.position.x), Math.abs(m.position.z));
        if (edge < 700 && toastT <= 0) msg('LEAVING COMBAT AREA — TURN BACK', .8);
      }
    }

    // FIX 08: airbrake (X). The key existed in the keymap and tutorial text but did nothing.
    if (CFG.airbrake && p.pl && p.unconscious <= 0 && K[KB.airbrake]) {
      const before = p.speed;
      if (p.landed) p.speed = Math.max(0, p.speed - CFG.groundBrake * dt);
      else {
        const floor = Math.max(12, d.min * CFG.airbrakeMinSpeedMul);
        if (p.speed > floor) p.speed = Math.max(floor, p.speed * (1 - CFG.airbrakeDrag * dt));
      }
      if (before > 0 && p.speed !== before && p.v.lengthSq() > 1e-9) p.v.multiplyScalar(p.speed / before);
      p.airbrake = true;
    } else p.airbrake = false;

    // FIX 11: the original airport resupply refilled the numbers but left meshes hidden / fire burning
    if (CFG.resupplyRestoresAircraft) {
      const atAirport = p.landed && !p.waterLanded && p.speed < 8 && airportHeight(m.position.x, m.position.z) !== null;
      if (atAirport) {
        p._fxRepairT = (p._fxRepairT || 0) - dt;
        if (p._fxRepairT <= 0) {
          p._fxRepairT = .25;
          ['wl', 'wr', 't', 't2'].forEach(n => { const o = m.getObjectByName(n); if (o) o.visible = true; });
          p.fire = false; p.leak = 0; p.jam = 0; p.heat = 0;
          if (p.pl && !p._fxServiced) { p._fxServiced = true; msg('REFUELED · REARMED · REPAIRED', 2); }
        }
      } else if (!p.landed) p._fxServiced = false;
    }
  }

  // ---------------------------------------------------------------------------------
  //  FIX 05/06: hit() remembers who hurt you, kill() credits properly
  // ---------------------------------------------------------------------------------
  function patchedHit(p, pos, dmg, by) {
    if (by && by !== p && by.team !== p.team && !(p.invuln > 0)) { p.lastHitBy = by; p.lastHitT = G.time; }
    return ORIG.hit(p, pos, dmg, by);
  }

  const DELAYED_CAUSES = { fire: 1, ground: 1, water: 1, building: 1, asteroid: 1 };
  function patchedKill(p, by, why) {
    if (!p || !p.alive) return ORIG.kill(p, by, why);
    if (CFG.creditDelayedKills && !by && DELAYED_CAUSES[why] && p.lastHitBy && p.lastHitBy !== p &&
        typeof p.lastHitT === 'number' && (G.time - p.lastHitT) < CFG.assistWindow) by = p.lastHitBy;
    if (CFG.noFriendlyScoring && by && by !== p && by.team === p.team) by = null;
    if (CFG.clearStaleMissileTargets && G.missiles) for (const ms of G.missiles) if (ms.tgt === p) ms.tgt = null;
    p.lastHitBy = null;
    return ORIG.kill(p, by, why);
  }

  // ---------------------------------------------------------------------------------
  //  FIX 12: Tab-cycled lock (G.lockForced) was never cleared
  // ---------------------------------------------------------------------------------
  function patchedPInput(p, dt) {
    if (CFG.lockForcedFix && G.lockForced) {
      const t = G.lockedTgt;
      if (!t || !t.alive) G.lockForced = false;
      else {
        const df = G.diff, m = p.mesh;
        _t1.subVectors(t.mesh.position, m.position);
        const d = _t1.length();
        _t2.set(0, 0, -1).applyQuaternion(m.quaternion);
        const ang = Math.acos(clamp(_t2.dot(_t1) / Math.max(d, 1e-6), -1, 1));
        if (d <= df.lockRange && ang <= df.lockCone) G.lockForced = false;           // acquired -> normal rules
        else if (d > df.lockRange * CFG.lockForcedMaxRangeMul) {                    // way out of range -> drop
          G.lockForced = false; G.lockedTgt = null; G.lockQuality = 0; msg('RADAR LOCK LOST', 1.1);
        }
      }
    }
    return ORIG.pInput(p, dt);
  }

  // ---------------------------------------------------------------------------------
  //  FIX 16/17/18: reset() (spawn / respawn)
  // ---------------------------------------------------------------------------------
  function teamModeUsesLine() { return G.mode === 'basewar' || G.mode === 'mission'; }

  function respaceOnLine(p) {
    const n = G.pl.filter(q => q.team === p.team).length;
    if (n === 4 || n < 1) return;
    const x = (p.team ? 1 : -1) * 2400, z = (p.slot - (n - 1) / 2) * 360, pos = p.mesh.position;
    pos.x = x; pos.z = z; p.mesh.lookAt(x * 2, pos.y, z * 2);
  }

  function lift(p) {
    const pos = p.mesh.position;
    _t1.set(0, 0, -1).applyQuaternion(p.mesh.quaternion);
    let g = H(pos.x, pos.z);
    for (let k = 1; k <= 4; k++) g = Math.max(g, H(pos.x + _t1.x * k * 450, pos.z + _t1.z * k * 450));
    const need = Math.min(2900, g + CFG.spawnClearance);
    if (pos.y < need) pos.y = need;
  }

  function patchedReset(p) {
    ORIG.reset(p);
    try {
      if (CFG.resetWeaponState) { p.heat = 0; p.jam = 0; p.bombT = 0; p.lastHitBy = null; p.lastHitT = -1e9; p.airbrake = false; p._w20 = 0; p._w8 = 0; p._fxServiced = false; }
      if (G.mode !== 'race' && !G.space) {
        if (CFG.teamSpawnSpacing && teamModeUsesLine() && G.pl.indexOf(p) >= 0) respaceOnLine(p);
        if (CFG.safeSpawnAltitude) lift(p);
      }
    } catch (e) { reportOnce('reset', e); }
  }

  function patchedStart() {
    ORIG.start.apply(this, arguments);
    try {
      if (CFG.inputFixes) { bombReq = 0; mslReq = 0; }
      G.lockForced = false;
      if (CFG.teamSpawnSpacing && !G.space && teamModeUsesLine()) {
        G.pl.forEach(p => { respaceOnLine(p); if (CFG.safeSpawnAltitude) lift(p); });
      }
    } catch (e) { reportOnce('start', e); }
  }

  // ---------------------------------------------------------------------------------
  //  FIX 14/15: end() timer guard, cleanup() of bombs
  // ---------------------------------------------------------------------------------
  function patchedEnd(t) {
    if (G.over) return;
    const g = G;
    g.over = true; msg(t, 99);
    setTimeout(() => { if (G === g && G.run) cancelLoadingToHangar(); }, 4200);
  }

  function patchedCleanup() {
    try {
      if (G && G.bombs) { G.bombs.forEach(b => { S.remove(b.m); disposeObject(b.m, true); }); G.bombs = []; }
      if (G && G.missiles && CFG.disposeProjectileResources) G.missiles.forEach(ms => disposeObject(ms.m, false));
    } catch (e) { reportOnce('cleanup', e); }
    return ORIG.cleanup.apply(this, arguments);
  }

  // ---------------------------------------------------------------------------------
  //  update(): faithful copy of the original with fixes 02, 03, 04, 07, 15 applied
  // ---------------------------------------------------------------------------------
  function updateCollisions() {
    for (let a = 0; a < G.pl.length; a++) {
      const p1 = G.pl[a];
      if (!p1.alive || p1.landed || G.mode === 'race') continue;
      for (let b = a + 1; b < G.pl.length; b++) {
        if (CFG.collisionFixes && !p1.alive) break;                       // FIX 07: dead planes don't collide
        const p2 = G.pl[b];
        if (!p2.alive || p2.landed) continue;
        if (CFG.collisionFixes && (p1.invuln > 0 || p2.invuln > 0)) continue;   // FIX 07: respawn protection
        const hitRad = (p1.def.span + p2.def.span) * 0.65;
        if (p1.mesh.position.distanceToSquared(p2.mesh.position) < hitRad * hitRad) {
          kill(p1, p2, 'collision');
          kill(p2, p1, 'collision');
        }
      }
    }
  }

  function updateBullets(dt) {
    const mode = G.mode;
    const groundMode = (mode == 'mission' || mode == 'freeroam' || mode == 'basewar' || mode == 'tutorial');
    for (const b of bl) if (b.on) {
      _bA.copy(b.m.position);
      b.m.position.addScaledVector(b.v, dt);
      b.life -= dt;
      const q = b.m.position;
      _bMid.copy(q).addScaledVector(b.v, -dt * .5);
      if (b.own && b.own.pl && G.lockedTgt && G.lockedTgt.alive && G.lockQuality > .2) {
        const r = G.lockedTgt.mesh.position.clone().sub(q), dd = r.length();
        if (dd < 1300) { const sp = b.v.length(); b.v.lerp(r.normalize().multiplyScalar(sp), Math.min(1, dt * (G.diff.bulletAssist || .5) * 5 + .02)); b.v.setLength(sp); }
      }
      let dead = b.life <= 0 || q.y < H(q.x, q.z);

      // FIX 02: terrain between the two samples (ridge crossing at low FPS)
      if (!dead && CFG.sweptBullets) {
        const n = clamp(Math.ceil(_ab.subVectors(q, _bA).length() / 25), 1, 6);
        for (let k = 1; k < n && !dead; k++) {
          _bP.copy(_bA).lerp(q, k / n);
          if (_bP.y < H(_bP.x, _bP.z)) dead = true;
        }
      }

      // ground targets
      if (!dead && groundMode) {
        const ownTeam = b.own ? b.own.team : -1;
        if (CFG.singleHitPerBulletOnGround) {                          // FIX 03
          for (const t of G.tg) {
            if (!t.alive || (t.team !== undefined && t.team === ownTeam)) continue;
            if (targetSegmentHit(t, _bA, q, b.dmg)) { damageTarget(t, b.dmg); dead = true; break; }
          }
        } else {
          const n = G.tg.filter(t => t.alive).length;
          hitTarget(q, b.dmg, ownTeam);
          if (G.tg.filter(t => t.alive).length < n) dead = true;
        }
      }

      // aircraft
      if (!dead) for (const p of G.pl) {
        if (!p.alive || p === b.own || p.team === b.own.team) continue;
        const R2 = Math.pow(7 * p.def.sc, 2), c = p.mesh.position;
        if (q.distanceToSquared(c) < R2 || _bMid.distanceToSquared(c) < R2) { hit(p, q, b.dmg, b.own); dead = true; break; }
        if (CFG.sweptBullets && segClosest(_bA, q, c, _bHit) < R2) { hit(p, _bHit, b.dmg, b.own); dead = true; break; }   // FIX 02
      }
      if (dead) { b.on = false; b.m.visible = false; }
    }
  }

  function updateMissiles(dt) {
    const PH = window.SKYDUEL_PHYS;                       // handling-and-balance.js owns the new guided missiles
    if (PH && PH.installed && PH.cfg.missiles && PH.updateMissiles) PH.updateMissiles(dt);
    for (let i = G.missiles.length - 1; i >= 0; i--) {
      const ms = G.missiles[i];
      if (ms.pn) continue;
      ms.life -= dt;
      const pos = ms.m.position;
      puff(pos, 0.9, 0xe2e8f0, 0.45, _zero);
      _mA.copy(pos);

      ms.age = (ms.age || 0) + dt;
      if (typeof ms.guide === 'function') ms.guide(ms, dt);          // HOOK: handling-and-balance.js supplies its own guidance
      else if (ms.tgt && ms.tgt.alive) {
        const toTgt = ms.tgt.mesh.position.clone().sub(pos);
        const curDir = ms.vel.clone().normalize();
        const desDir = toTgt.normalize();
        const angle = Math.acos(clamp(curDir.dot(desDir), -1, 1));
        if (angle < ms.cone) {
          curDir.lerp(desDir, clamp(ms.turnRate * dt, 0, 1)).normalize();
          ms.vel.copy(curDir).multiplyScalar(ms.speed);
        } else ms.tgt = null;
      }

      pos.addScaledVector(ms.vel, dt);
      if (CFG.fixMissileOrientation) {                     // FIX 04: -Z is "forward" in this game; lookAt() pointed +Z (the fins) forward
        _mDir.copy(ms.vel).normalize();
        ms.m.quaternion.setFromUnitVectors(_fwdAxis, _mDir);
      } else ms.m.lookAt(pos.clone().add(ms.vel));

      const hitGround = pos.y < H(pos.x, pos.z);
      let detonated = ms.life <= 0 || hitGround;
      if (!detonated) {
        for (const p of G.pl) {
          if (!p.alive || p === ms.own || p.team === ms.own.team) continue;
          const c = p.mesh.position;
          const fz2 = (ms.fuze || 15) * (ms.fuze || 15);
          if (ms.armT && ms.age < ms.armT) continue;                     // HOOK: missile not armed yet
          const near = pos.distanceToSquared(c) < fz2 || (CFG.sweptMissiles && segClosest(_mA, pos, c, _mHit) < fz2);
          if (!near) continue;
          detonated = true;
          if (CFG.missileRespectsInvulnerability && p.invuln > 0) { boom(pos, 10); break; }
          boom(pos, 22);
          if (typeof ms.onHit === 'function') ms.onHit(ms, p, pos);       // HOOK: graded warhead damage
          else kill(p, ms.own, 'missile');
          break;
        }
      }
      if (detonated) {
        if (hitGround && CFG.missilesDamageGroundTargets && G.tg.length) hitTarget(pos, ms.dmgGround || CFG.missileGroundDamage, ms.own ? ms.own.team : -1);
        if (pos.y <= H(pos.x, pos.z) + 2) boom(pos, 18);
        S.remove(ms.m);
        if (CFG.disposeProjectileResources) disposeObject(ms.m, false);
        G.missiles.splice(i, 1);
      }
    }
  }

  function updateBombs(dt) {
    const PH = window.SKYDUEL_PHYS;                       // bombs with drag + per-type warheads
    if (PH && PH.installed && PH.cfg.bombs && PH.updateBombs) return PH.updateBombs(dt);
    for (let i = G.bombs.length - 1; i >= 0; i--) {
      const b = G.bombs[i];
      if (typeof b.stepFn === 'function') b.stepFn(b, dt);              // HOOK: drag / per-bomb ballistics
      else { b.v.y -= 42 * dt; b.m.position.addScaledVector(b.v, dt); }
      const q = b.m.position;
      if (q.y < H(q.x, q.z)) {
        boom(q, b.boom || 36); hitTarget(q, b.dmg || 120, b.own ? b.own.team : -1);
        S.remove(b.m);
        if (CFG.disposeProjectileResources) disposeObject(b.m, true);   // geometry is the shared puff geometry
        G.bombs.splice(i, 1);
      }
    }
  }

  function patchedUpdateBody(dt) {
    G.time += dt;
    if (G.lockedTgt && !G.lockedTgt.alive) G.lockedTgt = null;
    astUpd(dt); raceUpd(dt);
    for (const p of G.pl) {
      if (!p.alive) {
        if (!G.over) { p.rt -= dt; if (p.rt <= 0 && (G.mode != 'mission' || (p.pl && G.lives > 0))) { if (G.space) reskin(p); reset(p); } }
        continue;
      }
      if (G.over || (G.race && G.race.cd > 0)) continue;
      if (p.pl) {
        G.lk = lockOn(p);
        G.li = assistInput(pInput(p, dt), p);
        G.ccip = (bombSightOn && p.bombs > 0) ? predictBombImpact(p) : null;
      }
      step(p, p.pl ? G.li : G.mode == 'tutorial' ? { p: 0, r: 0, y: .25, t: .6 - p.thr, fire: false, msl: false } : (G.mode === 'race' && G.race ? raceBrain(p, dt) : brain(p, dt)), dt);
    }

    updateCollisions();
    tutUpd(dt);
    updateBullets(dt);
    updateMissiles(dt);
    updateBombs(dt);

    if (G.mode == 'zone' && !G.over && G.zm) {
      const c = {};
      for (const p of G.pl) if (p.alive && p.mesh.position.distanceTo(G.zm.position) < 520) c[p.team] = (c[p.team] || 0) + 1;
      const k = Object.keys(c);
      if (k.length == 1) { G.zt = +k[0]; G.sc[k[0]] += dt * 2.5; } else if (k.length == 0) G.zt = -1;
      G.zm.material.color.setHex(G.zt < 0 ? 0xffffff : PAL[G.zt]);
      check();
    }
    for (const f of G.feed) f.l -= dt;
  }

  function patchedUpdate(dt) {
    if (!CFG.safeUpdate) return patchedUpdateBody(dt);
    try { patchedUpdateBody(dt); } catch (e) { reportOnce('update', e); }
  }

  // ---------------------------------------------------------------------------------
  //  FIX 13: input robustness
  // ---------------------------------------------------------------------------------
  function clearKeys() { for (const k in K) K[k] = 0; }
  const onBlur = () => { if (CFG.inputFixes) clearKeys(); };
  const onVis = () => { if (CFG.inputFixes && document.hidden) clearKeys(); };
  const onAirbrakeKey = e => {
    if (CFG.airbrake && e.code === KB.airbrake && !e.repeat && G.run && !exitPaused && G.P && G.P.alive) msg('AIRBRAKE', .6);
  };

  // ---------------------------------------------------------------------------------
  //  Install
  // ---------------------------------------------------------------------------------
  window.step = patchedStep;
  window.update = patchedUpdate;
  window.hit = patchedHit;
  window.kill = patchedKill;
  window.fire = patchedFire;
  window.reset = patchedReset;
  window.cleanup = patchedCleanup;
  window.end = CFG.endTimerGuard ? patchedEnd : ORIG.end;
  window.start = patchedStart;
  window.pInput = patchedPInput;

  window.addEventListener('blur', onBlur);
  document.addEventListener('visibilitychange', onVis);
  window.addEventListener('keydown', onAirbrakeKey);

  window.SKYDUEL_FIX = {
    installed: true, version: '1.0', config: CFG, originals: ORIG,
    disable: function () {
      Object.keys(ORIG).forEach(k => { window[k] = ORIG[k]; });
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('keydown', onAirbrakeKey);
      window.SKYDUEL_FIX.installed = false;
      console.log(TAG, 'disabled — original game functions restored');
    }
  };
  console.log(TAG, 'installed (v1.0). SKYDUEL_FIX.config to toggle fixes, SKYDUEL_FIX.disable() to undo.');
})();
