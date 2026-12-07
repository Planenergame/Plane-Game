/* ==========================================================================
 * data/difficulty-ai-tuning.js
 * Extra per-difficulty AI numbers (reaction, aim, evade, missiles, HP/damage scaling) and the air-race AI numbers.
 * Moved as-is from the original index.html (lines 687-687, 688-688, 689-689, 690-690, 1516-1516, 1516-1516, ...). No code was changed.
 * ========================================================================== */

Object.assign(DIFFS.Easy,{react:1.7,aim:.07,spread:.08,cone:.13,range:700,leadK:.3,thrK:.72,evadeP:.25,evadeSkill:.5,mslP:0,turn:.6,hpK:.5,pdmg:1.9,zoom:false,coord:false});
Object.assign(DIFFS.Medium,{react:1.0,aim:.035,spread:.038,cone:.1,range:900,leadK:.75,thrK:.9,evadeP:.6,evadeSkill:.8,mslP:.15,turn:.85,hpK:.8,pdmg:1.4,zoom:false,coord:false});
Object.assign(DIFFS.Hard,{react:.6,aim:.016,spread:.017,cone:.085,range:1100,leadK:1,thrK:1,evadeP:.9,evadeSkill:1,mslP:.4,turn:1,hpK:1,pdmg:1.1,zoom:true,coord:true});
Object.assign(DIFFS.Ace,{react:.35,aim:.007,spread:.008,cone:.07,range:1300,leadK:1.05,thrK:1,evadeP:1,evadeSkill:1.1,mslP:.7,turn:1,hpK:1.15,pdmg:1,zoom:true,coord:true});
// ----- race AI params -----
Object.assign(DIFFS.Easy,{rpre:.45,apex:false,raceThr:.85,smart:false});
Object.assign(DIFFS.Medium,{rpre:.7,apex:false,raceThr:.95,smart:false});
Object.assign(DIFFS.Hard,{rpre:.9,apex:true,raceThr:1,smart:false});
Object.assign(DIFFS.Ace,{rpre:.98,apex:true,raceThr:1,smart:true});
