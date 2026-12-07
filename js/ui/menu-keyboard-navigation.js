/* ==========================================================================
 * ui/menu-keyboard-navigation.js
 * Arrow / Enter / Esc navigation through menus and the showScreen() focus wrapper.
 * Moved as-is from the original index.html (lines 1898-1905, 1906-1910, 1911-1939, 1940-1940, 1941-1941). No code was changed.
 * ========================================================================== */

// ----- keyboard navigation of menus -----
function navContainer(){
  const sm=$('settings-modal'),em=$('exit-modal'),ls=$('loading-screen');
  if(sm&&sm.style.display==='flex')return sm;
  if(em&&em.style.display==='flex')return em;
  if(G.run||(ls&&ls.style.display==='flex'))return null;
  if($('menu').style.display==='flex')return $('menu');
  return [...document.querySelectorAll('.scr')].find(e=>e.style.display==='flex')||null;
}
function navItems(c){
  const L=[...c.querySelectorAll('button,select,input,.p-card,.dcard,.swatch,.ch-col')];
  L.forEach(e=>{if(!/^(BUTTON|SELECT|INPUT)$/.test(e.tagName))e.tabIndex=0});
  return L.filter(e=>!e.disabled&&(e.offsetParent!==null||getComputedStyle(e).position==='fixed'));
}
addEventListener('keydown',e=>{
  if(kbListen)return;const c=navContainer();if(!c)return;
  const k=e.code,act=document.activeElement,hangar=c.id==='menu';
  if(k==='Escape'||k==='Backspace'){
    if(c.id==='settings-modal'||c.id==='exit-modal')return;
    if(k==='Backspace'&&act&&/^(INPUT|SELECT)$/.test(act.tagName))return;
    const b=c.querySelector('[data-back]');if(b&&b.offsetParent!==null){e.preventDefault();b.click()}return}
  const items=navItems(c);if(!items.length)return;
  const cur=items.indexOf(act);
  if(k==='Enter'||k==='NumpadEnter'||k==='Space'){
    if(cur<0)return;
    if(act.tagName==='SELECT'){e.preventDefault();act.selectedIndex=(act.selectedIndex+1)%act.options.length;act.dispatchEvent(new Event('change'));return}
    if(act.tagName==='INPUT')return;
    e.preventDefault();act.click();return}
  if(hangar&&(k==='ArrowLeft'||k==='ArrowRight')){hangarYaw+=(k==='ArrowLeft'?-.14:.14);e.preventDefault();return}
  if(hangar&&(k==='Equal'||k==='NumpadAdd'||k==='Minus'||k==='NumpadSubtract')){hangarZoom=clamp(hangarZoom+((k==='Minus'||k==='NumpadSubtract')?1.4:-1.4),8,60);e.preventDefault();return}
  if(!k.startsWith('Arrow')&&k!=='Tab')return;
  if(act&&act.tagName==='INPUT'&&act.type==='range'&&(k==='ArrowLeft'||k==='ArrowRight'))return;
  e.preventDefault();
  if(cur<0){items[0].focus();return}
  if(act.tagName==='SELECT'&&!hangar&&(k==='ArrowLeft'||k==='ArrowRight')){act.selectedIndex=clamp(act.selectedIndex+(k==='ArrowLeft'?-1:1),0,act.options.length-1);act.dispatchEvent(new Event('change'));return}
  let nx=act;
  if(hangar||k==='Tab'){const d=(k==='ArrowUp'||k==='ArrowLeft'||(k==='Tab'&&e.shiftKey))?-1:1;nx=items[(cur+d+items.length)%items.length]}
  else{const r0=act.getBoundingClientRect(),cx=r0.left+r0.width/2,cy=r0.top+r0.height/2;let bs=1e9;
    for(const it of items){if(it===act)continue;const r=it.getBoundingClientRect(),dx=r.left+r.width/2-cx,dy=r.top+r.height/2-cy,vert=k==='ArrowUp'||k==='ArrowDown';
      const ok=k==='ArrowUp'?dy<-4:k==='ArrowDown'?dy>4:k==='ArrowLeft'?dx<-4:dx>4;if(!ok)continue;
      const sc=(vert?Math.abs(dy):Math.abs(dx))+(vert?Math.abs(dx):Math.abs(dy))*2.2;if(sc<bs){bs=sc;nx=it}}}
  nx.focus();if(nx.scrollIntoView)nx.scrollIntoView({block:'nearest'});
},true);
const _showScreen=showScreen;
showScreen=function(n){_showScreen(n);setTimeout(()=>{const c=navContainer();if(c){const it=navItems(c),pf=c.querySelector('.big')||it[0];if(pf)pf.focus()}},40)};
