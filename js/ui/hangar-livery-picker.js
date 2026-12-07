/* ==========================================================================
 * ui/hangar-livery-picker.js
 * Paint pattern buttons, the 3 colour pickers and the insignia dropdown.
 * Moved as-is from the original index.html (lines 3485-3485, 3486-3498, 3500-3500, 3501-3501, 3502-3502, 3503-3503, ...). No code was changed.
 * ========================================================================== */

// Custom Designs Grid (No preset color swatches — player chooses custom design + 3 colors!)
const dGrid=$('design-grid');
DESIGN_PATTERNS.forEach(dp=>{
  const btn=document.createElement('div');
  btn.className='d-btn'+(dp.id===selectedDesign?' active':'');
  btn.textContent=dp.name;
  btn.onclick=()=>{
    SFX.uiClick();
    selectedDesign=dp.id;
    document.querySelectorAll('.d-btn').forEach(el=>el.classList.remove('active'));
    btn.classList.add('active');
    rebuildPreview();
  };
  dGrid.appendChild(btn);
});
$('cust-main').value=customMain;
$('cust-trim').value=customTrim;
$('cust-pattern').value=customPattern;
$('cust-main').oninput=e=>{customMain=e.target.value;rebuildPreview()};
$('cust-trim').oninput=e=>{customTrim=e.target.value;rebuildPreview()};
$('cust-pattern').oninput=e=>{customPattern=e.target.value;rebuildPreview()};
INSIGNIA.forEach(([id,nm])=>$('insignia').add(new Option(nm,id)));
$('insignia').onchange=e=>{selectedInsignia=e.target.value;SFX.uiClick();rebuildPreview()};
