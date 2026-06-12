import { B } from '../state/budget-state.js';

function fmtEur(n) {
  return new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 }).format(Math.round(n)) + ' €';
}
function fmtPct(n) { return n.toFixed(1).replace('.', ',') + ' %'; }
function escH(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function escS(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function hexRgba(hex, a) {
  const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
  return `rgba(${r},${g},${b},${a})`;
}

// Farben für Ausgabe-Kategorien (zyklisch)
const CAT_COLORS = ['#818cf8','#a78bfa','#60a5fa','#f472b6','#fb923c','#f87171','#38bdf8','#c084fc'];

export function renderBudget() {
  renderSankey();
  renderSummary();
  renderTable('incomeTable',  B.incomes,  'inc');
  renderTable('expenseTable', B.expenses, 'exp');
}

// ── Sankey SVG ──────────────────────────────────────────────────────────────

function renderSankey() {
  const container = document.getElementById('sankeyContainer');
  if (!container) return;

  const activeInc = B.incomes.filter(i => i.amount > 0);
  const activeExp = B.expenses.filter(e => e.amount > 0);

  const totalInc = activeInc.reduce((s, i) => s + i.amount, 0);
  const totalExp = activeExp.reduce((s, e) => s + e.amount, 0);
  const savings  = Math.max(0, totalInc - totalExp);
  const deficit  = Math.max(0, totalExp - totalInc);

  if (totalInc === 0 && totalExp === 0) {
    container.innerHTML = '<div class="sankey-empty">Beträge eingeben, um das Diagramm zu sehen.</div>';
    return;
  }

  const outputs = [...activeExp];
  if (savings > 0) outputs.push({ id: 'savings', label: 'Gespart',  amount: savings, isSavings: true });
  if (deficit > 0) outputs.push({ id: 'deficit', label: 'Defizit',  amount: deficit, isDeficit: true });

  // ── Layout-Konstanten ──
  // Feste virtuelle Breite (VW) — SVG nutzt width="100%", Skalierung via viewBox
  const VW     = 1000;
  const ROW_H  = 56;
  const rows   = Math.max(activeInc.length, outputs.length, 4);
  const H      = Math.max(520, rows * ROW_H + 80);

  const W      = VW;
  const PAD_L  = 215;  // Platz für Einnahme-Labels
  const PAD_R  = 215;  // Platz für Ausgaben-Labels
  const PAD_T  = 38;
  const PAD_B  = 32;
  const NW     = 26;   // Node-Breite
  const GAP    = 13;   // Abstand zwischen Nodes

  const avH  = H - PAD_T - PAD_B;
  const avW  = W - PAD_L - PAD_R;

  const C1 = PAD_L;
  const C2 = PAD_L + Math.round(avW * 0.40);
  const C3 = PAD_L + Math.round(avW * 0.65);

  // ── Skalierung ──
  const outTot  = totalExp + savings + deficit;
  const incGap  = Math.max(0, activeInc.length - 1) * GAP;
  const incSc   = (avH - incGap)  / Math.max(totalInc, 1);
  const outGap  = Math.max(0, outputs.length - 1) * GAP;
  const outSc   = (avH - outGap)  / Math.max(outTot, 1);

  // ── Income-Nodes: vertikal zentriert ──
  const incTotH = activeInc.reduce((s, i) => s + Math.max(i.amount * incSc, 6), 0) + incGap;
  let y = PAD_T + Math.max(0, avH - incTotH) / 2;
  const incNodes = activeInc.map(inc => {
    const h = Math.max(inc.amount * incSc, 6);
    const n = { ...inc, ny: y, nh: h };
    y += h + GAP;
    return n;
  });

  // ── Center-Node ──
  const cY = incNodes.length ? incNodes[0].ny : PAD_T;
  const cH = incNodes.length
    ? incNodes[incNodes.length - 1].ny + incNodes[incNodes.length - 1].nh - cY
    : avH;

  // ── Output-Nodes: vertikal zentriert ──
  const outTotH = outputs.reduce((s, o) => s + Math.max(o.amount * outSc, 6), 0) + outGap;
  y = PAD_T + Math.max(0, avH - outTotH) / 2;
  const outNodes = outputs.map(out => {
    const h = Math.max(out.amount * outSc, 6);
    const n = { ...out, ny: y, nh: h };
    y += h + GAP;
    return n;
  });

  // ── SVG aufbauen ──
  // width="100%" → füllt Container, viewBox übernimmt Koordinatensystem
  let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" `
    + `style="display:block; height:auto; min-height:${Math.round(H*0.6)}px" `
    + `font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif">`;

  // ── Spaltentitel ──
  svg += `<text x="${C1 + NW/2}" y="${PAD_T - 10}" text-anchor="middle" fill="#475569" font-size="11" font-weight="600" text-transform="uppercase" letter-spacing="0.05em">EINNAHMEN</text>`;
  svg += `<text x="${C3 + NW/2}" y="${PAD_T - 10}" text-anchor="middle" fill="#475569" font-size="11" font-weight="600">AUSGABEN</text>`;

  // ── Bänder: Income → Center ──
  let cLY = cY;
  incNodes.forEach(inc => {
    const x0 = C1 + NW, x1 = C2, cx = (x0 + x1) / 2;
    const t0 = inc.ny, b0 = inc.ny + inc.nh, t1 = cLY, b1 = cLY + inc.nh;
    svg += ribbon(x0,t0,b0, cx, x1,t1,b1, 'rgba(52,211,153,0.22)', 'rgba(52,211,153,0.5)');
    cLY += inc.nh;
  });

  // ── Bänder: Center → Outputs ──
  const cOutSc = cH / Math.max(outTot, 1);
  let cRY = cY;
  outNodes.forEach((out, i) => {
    const linkH = Math.max(out.amount * cOutSc, 3);
    const x0 = C2 + NW, x1 = C3, cx = (x0 + x1) / 2;
    const t0 = cRY, b0 = cRY + linkH, t1 = out.ny, b1 = out.ny + out.nh;

    let fill, stroke;
    if (out.isSavings) { fill = 'rgba(52,211,153,0.22)';  stroke = 'rgba(52,211,153,0.5)'; }
    else if (out.isDeficit) { fill = 'rgba(248,113,113,0.22)'; stroke = 'rgba(248,113,113,0.5)'; }
    else {
      const col = CAT_COLORS[i % CAT_COLORS.length];
      fill = hexRgba(col, 0.18); stroke = hexRgba(col, 0.45);
    }
    svg += ribbon(x0,t0,b0, cx, x1,t1,b1, fill, stroke);

    // Prozent-Label ins Band (wenn hoch genug)
    const bandH = (linkH + out.nh) / 2;
    if (bandH > 20 && totalInc > 0) {
      const midX = cx;
      const midY = (t0 + b1) / 2;
      svg += `<text x="${midX}" y="${midY}" text-anchor="middle" dominant-baseline="middle" `
        + `fill="rgba(255,255,255,0.6)" font-size="11.5" font-weight="700">`
        + `${(out.amount / totalInc * 100).toFixed(0)}%</text>`;
    }
    cRY += linkH;
  });

  // ── Income-Nodes + Labels ──
  incNodes.forEach(inc => {
    const my = inc.ny + inc.nh / 2;
    svg += `<rect x="${C1}" y="${inc.ny}" width="${NW}" height="${inc.nh}" rx="5" fill="#34d399"/>`;

    const lx = C1 - 14;
    if (inc.nh >= 38) {
      svg += label(lx, my - 9,  12, '#64748b', 'end', escS(inc.label));
      svg += label(lx, my + 10, 15, '#e2e8f0', 'end', fmtEur(inc.amount), true);
    } else if (inc.nh >= 18) {
      svg += label(lx, my,      14, '#e2e8f0', 'end', fmtEur(inc.amount), true);
    } else {
      svg += label(lx, my,      12, '#94a3b8', 'end', escS(inc.label));
    }
  });

  // ── Center-Node ──
  svg += `<rect x="${C2}" y="${cY}" width="${NW}" height="${cH}" rx="5" fill="#818cf8"/>`;
  if (cH > 50) {
    const cMY = cY + cH / 2;
    svg += `<text x="${C2+NW/2}" y="${cMY}" text-anchor="middle" dominant-baseline="middle" fill="white" `
      + `font-size="10" font-weight="700" transform="rotate(-90,${C2+NW/2},${cMY})">BUDGET</text>`;
  }

  // ── Total-Label unter Center-Node ──
  svg += label(C2 + NW/2, cY + cH + 16, 12, '#64748b', 'middle', fmtEur(totalInc));

  // ── Output-Nodes + Labels ──
  outNodes.forEach((out, i) => {
    let nodeColor;
    if (out.isSavings) nodeColor = '#34d399';
    else if (out.isDeficit) nodeColor = '#f87171';
    else nodeColor = CAT_COLORS[i % CAT_COLORS.length];

    const lc = out.isSavings ? '#34d399' : out.isDeficit ? '#f87171' : '#e2e8f0';
    const my = out.ny + out.nh / 2;

    svg += `<rect x="${C3}" y="${out.ny}" width="${NW}" height="${out.nh}" rx="5" fill="${nodeColor}"/>`;

    const lx = C3 + NW + 14;
    if (out.nh >= 38) {
      svg += label(lx, my - 9,  12, '#64748b', 'start', escS(out.label));
      svg += label(lx, my + 10, 15, lc,       'start', fmtEur(out.amount), true);
    } else if (out.nh >= 18) {
      svg += label(lx, my,      14, lc,       'start', fmtEur(out.amount), true);
    } else {
      svg += label(lx, my,      12, '#94a3b8', 'start', escS(out.label));
    }
  });

  svg += '</svg>';
  container.innerHTML = svg;
}

function ribbon(x0, t0, b0, cx, x1, t1, b1, fill, stroke) {
  return `<path d="M${x0},${t0} C${cx},${t0} ${cx},${t1} ${x1},${t1} L${x1},${b1} C${cx},${b1} ${cx},${b0} ${x0},${b0} Z" `
    + `fill="${fill}" stroke="${stroke}" stroke-width="0.6"/>`;
}

function label(x, y, size, color, anchor, text, bold = false) {
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" dominant-baseline="middle" `
    + `fill="${color}" font-size="${size}"${bold ? ' font-weight="700"' : ''}>${text}</text>`;
}

// ── Summary-Bar ─────────────────────────────────────────────────────────────

function renderSummary() {
  const el = document.getElementById('budgetSummary');
  if (!el) return;

  const totalInc = B.incomes.reduce((s, i) => s + i.amount, 0);
  const totalExp = B.expenses.reduce((s, e) => s + e.amount, 0);
  const savings  = totalInc - totalExp;
  const pos      = savings >= 0;
  const pct      = totalInc > 0 ? Math.abs(savings) / totalInc * 100 : 0;

  el.innerHTML = `
  <div class="bs-bar">
    <div class="bs-item">
      <div class="bs-lbl">Einnahmen</div>
      <div class="bs-val green">${fmtEur(totalInc)}/Mo.</div>
    </div>
    <div class="bs-sep">−</div>
    <div class="bs-item">
      <div class="bs-lbl">Ausgaben</div>
      <div class="bs-val">${fmtEur(totalExp)}/Mo.</div>
    </div>
    <div class="bs-sep">=</div>
    <div class="bs-item">
      <div class="bs-lbl">${pos ? 'Sparrate' : 'Defizit'}</div>
      <div class="bs-val ${pos ? 'green' : 'red'}">${pos ? '' : '−'}${fmtEur(Math.abs(savings))}/Mo.</div>
    </div>
    <div class="bs-item bs-pct-item">
      <div class="bs-lbl">Sparquote</div>
      <div class="bs-val ${pos ? 'yellow' : 'red'}">${fmtPct(pos ? pct : -pct)}</div>
    </div>
  </div>`;
}

// ── Tabellen ─────────────────────────────────────────────────────────────────

function renderTable(containerId, items, prefix) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = items.map(item => `
  <div class="bt-row">
    <input type="text" class="bt-label-inp" value="${escH(item.label)}" placeholder="Bezeichnung"
      data-action="${prefix}-label" data-id="${item.id}">
    <div class="input-wrap bt-amt-wrap">
      <input type="number" value="${item.amount}" min="0" step="10"
        data-action="${prefix}-amount" data-id="${item.id}">
      <span class="sfx">€/Mo.</span>
    </div>
    <button class="stage-del bt-del" data-action="${prefix}-remove" data-id="${item.id}" title="Entfernen">&times;</button>
  </div>`).join('');
}
