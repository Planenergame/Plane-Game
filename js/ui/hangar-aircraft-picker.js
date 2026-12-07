/* ==========================================================================
 * ui/hangar-aircraft-picker.js
 * The aircraft card grid in the hangar.
 * Moved as-is from the original index.html (lines 3466-3466, 3467-3482). No code was changed.
 * ========================================================================== */

const pGrid=$('plane-grid');
for(const k in DEF){if(DEF[k].space)continue;
  const card=document.createElement('div');
  card.className='p-card'+(k===selectedPlane?' active':'');
  const badgeHtml = DEF[k].canWaterLand
    ? `<span class="p-sea">WATER LAND</span>`
    : DEF[k].missiles>0 ? `<span class="p-msl">${DEF[k].missiles} MSL</span>` : `<span class="p-tag">${DEF[k].tag}</span>`;
  card.innerHTML=`<div class="p-name"><span>${DEF[k].n}</span>${badgeHtml}</div><div class="p-role">${DEF[k].role}</div>`;
  card.onclick=()=>{
    SFX.uiClick();
    selectedPlane=k;
    document.querySelectorAll('.p-card').forEach(el=>el.classList.remove('active'));
    card.classList.add('active');
    rebuildPreview();
  };
  pGrid.appendChild(card);
}
