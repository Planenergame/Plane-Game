/* ==========================================================================
 * ui/crosshair-picker.js
 * Crosshair style and colour picker.
 * Moved as-is from the original index.html (lines 3509-3509, 3510-3522, 3523-3526, 3527-3527). No code was changed.
 * ========================================================================== */

const chColBox=$('ch-colors');
CH_COLORS.forEach((col,idx)=>{
  const b=document.createElement('div');
  b.className='ch-col'+(idx===0?' active':'');
  b.style.background=col;
  b.onclick=()=>{
    SFX.uiClick();
    crosshair.color=col;
    $('ch-custom').value=col;
    document.querySelectorAll('.ch-col').forEach(el=>el.classList.remove('active'));
    b.classList.add('active');
  };
  chColBox.appendChild(b);
});
$('ch-custom').oninput=e=>{
  crosshair.color=e.target.value;
  document.querySelectorAll('.ch-col').forEach(el=>el.classList.remove('active'));
};
$('ch-style').onchange=e=>{SFX.uiClick();crosshair.style=e.target.value};
