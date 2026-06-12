import { E, pickerState } from '../state/etf-state.js';
import { REGION_GROUPS, REGION_BY_KEY } from '../data/region-data.js';

export function buildPickerGroups() {
  const container = document.getElementById('rp-groups');
  container.innerHTML = REGION_GROUPS.map(g => `
    <div class="rp-group" data-group="${g.label}">
      <span class="rp-group-label">${g.label}</span>
      ${g.regions.map(r => `
        <div class="rp-option" data-key="${r.key}" data-action="add-region">
          <span>${r.flag}</span><span>${r.label}</span>
        </div>`).join('')}
    </div>`).join('');
}

export function toggleRegionPicker() {
  pickerState.open = !pickerState.open;
  const picker = document.getElementById('regionPicker');
  picker.classList.toggle('open', pickerState.open);
  if (pickerState.open) {
    updatePickerDisabled();
    document.getElementById('rp-groups').querySelectorAll('[data-group]').forEach(g => g.style.display = '');
  }
}

export function closeRegionPicker() {
  pickerState.open = false;
  const picker = document.getElementById('regionPicker');
  if (picker) picker.classList.remove('open');
}

export function updatePickerDisabled() {
  document.querySelectorAll('.rp-option').forEach(el => {
    el.classList.toggle('rp-disabled', E.addedRegions.some(r => r.key === el.dataset.key));
  });
}

export function filterRegionPicker(query) {
  const q = query.toLowerCase().trim();
  if (!q) {
    document.querySelectorAll('.rp-group').forEach(g => g.style.display = '');
    document.querySelectorAll('.rp-option').forEach(el => el.style.display = '');
    return;
  }
  document.querySelectorAll('.rp-option').forEach(el => {
    const def = REGION_BY_KEY[el.dataset.key];
    el.style.display = def && def.label.toLowerCase().includes(q) ? '' : 'none';
  });
  document.querySelectorAll('.rp-group').forEach(g => {
    const visible = [...g.querySelectorAll('.rp-option')].some(o => o.style.display !== 'none');
    g.style.display = visible ? '' : 'none';
  });
}

export function addRegion(key) {
  if (E.addedRegions.some(r => r.key === key)) return;
  const rem = 100 - E.addedRegions.reduce((s, r) => s + r.pct, 0);
  E.addedRegions.push({ key, pct: Math.max(5, Math.min(rem, 20)) });
  closeRegionPicker();
  renderRegionList();
}

export function removeRegion(key) {
  E.addedRegions = E.addedRegions.filter(r => r.key !== key);
  renderRegionList();
}

export function updateRegionPct(key, val) {
  const r = E.addedRegions.find(r => r.key === key);
  if (r) r.pct = Math.max(1, parseFloat(val) || 0);
  updateRegionTotalBar();
}

export function normalizeRegions() {
  const total = E.addedRegions.reduce((s, r) => s + r.pct, 0);
  if (total === 0) return;
  E.addedRegions.forEach(r => r.pct = Math.round(r.pct * 100 / total));
  const diff = 100 - E.addedRegions.reduce((s, r) => s + r.pct, 0);
  if (diff !== 0 && E.addedRegions.length > 0) E.addedRegions[0].pct += diff;
  renderRegionList();
}

export function renderRegionList() {
  const list = document.getElementById('regionList');
  if (E.addedRegions.length === 0) {
    list.innerHTML = '<div class="region-empty">Noch keine Regionen hinzugefügt.</div>';
  } else {
    list.innerHTML = E.addedRegions.map(r => {
      const def = REGION_BY_KEY[r.key];
      return `<div class="region-item">
        <span class="ri-flag">${def.flag}</span>
        <span class="ri-label">${def.label}</span>
        <input type="number" class="ri-input" value="${r.pct}" min="1" max="100" step="1"
          data-action="region-pct" data-key="${r.key}">
        <span class="ri-pct">%</span>
        <button class="ri-remove" data-action="remove-region" data-key="${r.key}" title="Entfernen">✕</button>
      </div>`;
    }).join('');
  }
  updateRegionTotalBar();
  updatePickerDisabled();
}

export function updateRegionTotalBar() {
  const total = E.addedRegions.reduce((s, r) => s + r.pct, 0);
  const rem   = 100 - total;
  const fill   = document.getElementById('regionTotalFill');
  const lbl    = document.getElementById('regionTotalLabel');
  const remLbl = document.getElementById('regionRemLabel');
  fill.style.width      = Math.min(total, 100) + '%';
  fill.style.background = total > 100 ? 'var(--red)' : total === 100 ? 'var(--green)' : 'var(--accent)';
  lbl.textContent = total.toFixed(0) + '%';
  if (total > 100)       { remLbl.style.color = 'var(--red)';    remLbl.textContent = `Überschreitung: +${(total - 100).toFixed(0)}%`; }
  else if (total === 100){ remLbl.style.color = 'var(--green)';  remLbl.textContent = 'Vollständig zugeteilt ✓'; }
  else                   { remLbl.style.color = 'var(--accent)'; remLbl.textContent = `+${rem.toFixed(0)}% als "Sonstige"`; }
}
