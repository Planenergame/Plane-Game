/* ==========================================================================
 * ui/menu-button-wiring.js
 * Click handlers for title / mode / setup / difficulty screens and launching.
 * Moved as-is from the original index.html (lines 4995-4995, 4996-4996, 4997-4997, 4998-4998, 4999-4999, 5000-5000, ...). No code was changed.
 * ========================================================================== */

addEventListener('resize',()=>{if(uiScreen==='title')drawTitleArt()});
document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{SFX.uiClick();showScreen(b.dataset.back)});
$('btn-play').onclick=()=>{SFX.init();SFX.uiClick();showScreen('mode')};
$('btn-settings').onclick=()=>{SFX.init();SFX.uiClick();$('settings-modal').style.display='flex'};
$('btn-offline').onclick=()=>{SFX.uiClick();showScreen('setup')};
$('btn-setup-next').onclick=()=>{SFX.uiClick();if($('map').value==='space'&&$('mode').value==='tutorial')$('mode').value='ffa';buildEnvironment($('map').value,$('mode').value);showScreen('hangar')};
$('go').onclick=()=>{SFX.uiClick();showScreen('diff')};
[['Easy','Forgiving rookies'],['Medium','Trained pilots'],['Hard','Skilled veterans'],['Ace','Deadly aces']].forEach(([k,t])=>{const d=document.createElement('div');d.className='dcard'+(k==='Easy'?' act':'');d.innerHTML='<b>'+k.toUpperCase()+'</b><span>'+t+'</span>';d.onclick=()=>{SFX.uiClick();$('diff').value=k;document.querySelectorAll('.dcard').forEach(e=>e.classList.remove('act'));d.classList.add('act')};$('dgrid').appendChild(d)});
$('go2').onclick=launchWithLoading;
showScreen('title');
