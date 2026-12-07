/* ==========================================================================
 * data/difficulty-levels.js
 * DIFFS: Easy / Medium / Hard / Ace base tuning (lock range, missile turn rate, bullet assist, ...).
 * Moved as-is from the original index.html (lines 653-674). No code was changed.
 * ========================================================================== */

const DIFFS={
  Easy:   {
    skill:.50, lead:.20, spread:.085, cone:.14, evade:.15, energy:false,
    lockRange:3600, lockCone:2.4, lockGain:10.0, lockPull:1.0, lockSnap:12.0, bulletAssist:0.92,
    mslTurn:5.2, mslSpeed:250, mslCone:1.35, mslLife:7.5
  },
  Medium: {
    skill:.80, lead:.70, spread:.038, cone:.105, evade:.50, energy:true,
    lockRange:2400, lockCone:1.05, lockGain:3.0, lockPull:0.75, lockSnap:5.5, bulletAssist:0.55,
    mslTurn:3.1, mslSpeed:225, mslCone:0.85, mslLife:5.8
  },
  Hard:   {
    skill:.96, lead:.95, spread:.018, cone:.085, evade:.82, energy:true,
    lockRange:1650, lockCone:0.58, lockGain:1.4, lockPull:0.42, lockSnap:2.8, bulletAssist:0.22,
    mslTurn:1.65, mslSpeed:205, mslCone:0.45, mslLife:4.5
  },
  Ace:    {
    skill:1.0, lead:1.0, spread:.008, cone:.075, evade:1.0, energy:true,
    lockRange:1100, lockCone:0.32, lockGain:0.75, lockPull:0.20, lockSnap:1.5, bulletAssist:0.05,
    mslTurn:0.75, mslSpeed:190, mslCone:0.22, mslLife:3.6
  }
};
