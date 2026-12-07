/* ==========================================================================
 * space/space-ship-selection.js
 * shipFor() and reskin(): which space ship a team gets and swapping a pilot into it.
 * Moved as-is from the original index.html (lines 1570-1572, 1573-1573). No code was changed.
 * ========================================================================== */

function shipFor(team,mode){const ks=Object.keys(DEF).filter(k=>DEF[k].space);
  if(['tdm','zone','basewar','mission'].includes(mode)){const l=ks.filter(k=>DEF[k].fac===G.fac[team%2]);return l[Math.floor(Math.random()*l.length)]}
  return ks[Math.floor(Math.random()*ks.length)]}
function reskin(p){const k=shipFor(p.team,G.mode),d=DEF[k];S.remove(p.mesh);p.def=d;const m=model(d);S.add(m);p.mesh=m;p.props=[];p.jets=[];p.gearObj=null;p.name=p.pl?'You':d.n.split(' ')[0]+' #'+(p.idx+1)}
