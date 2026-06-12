import { E } from '../state/etf-state.js';

export function updateSimpleAlloc() {
  E.simpleAlloc.dev = parseFloat(document.getElementById('saDev').value) || 0;
  E.simpleAlloc.em  = parseFloat(document.getElementById('saEm').value)  || 0;
  E.simpleAlloc.sc  = parseFloat(document.getElementById('saSc').value)  || 0;

  const total = E.simpleAlloc.dev + E.simpleAlloc.em + E.simpleAlloc.sc;
  const fill  = document.getElementById('saTotalFill');
  const lbl   = document.getElementById('saTotalLabel');
  fill.style.width      = Math.min(total, 100) + '%';
  fill.style.background = total > 100 ? 'var(--red)' : total === 100 ? 'var(--green)' : 'var(--accent)';
  if (total > 100)       { lbl.style.color = 'var(--red)';    lbl.textContent = `Gesamt: ${total}% (zu viel)`; }
  else if (total === 100){ lbl.style.color = 'var(--green)';  lbl.textContent = 'Gesamt: 100% ✓'; }
  else                   { lbl.style.color = 'var(--accent)'; lbl.textContent = `Gesamt: ${total}%`; }
}

export function normalizeSimple() {
  const total = E.simpleAlloc.dev + E.simpleAlloc.em + E.simpleAlloc.sc;
  if (total === 0) return;
  E.simpleAlloc.dev = Math.round(E.simpleAlloc.dev * 100 / total);
  E.simpleAlloc.em  = Math.round(E.simpleAlloc.em  * 100 / total);
  E.simpleAlloc.sc  = 100 - E.simpleAlloc.dev - E.simpleAlloc.em;
  document.getElementById('saDev').value = E.simpleAlloc.dev;
  document.getElementById('saEm').value  = E.simpleAlloc.em;
  document.getElementById('saSc').value  = E.simpleAlloc.sc;
  updateSimpleAlloc();
}
