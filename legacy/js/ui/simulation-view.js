import { S } from '../state/simulation-state.js';
import { fmt, pctOf } from '../utils/formatter.js';

export function updateHints() {
  const sr = S.savingsRate, ns = S.netSalary;
  document.getElementById('savingsHint').textContent = ns > 0 ? `= ${pctOf(sr, ns)} deines Nettogehalts` : '';

  const effectiveTg = S.hasTg ? S.tgAmount : 0;
  const sum = S.etfAmount + effectiveTg;
  document.getElementById('etfHint').textContent = sr > 0 ? `${pctOf(S.etfAmount, sr)} der Sparrate` : '';
  if (S.hasTg) {
    document.getElementById('tgHint').textContent = sr > 0 ? `${pctOf(S.tgAmount, sr)} der Sparrate` : '';
    document.getElementById('splitWarn').style.display = Math.abs(sum - sr) > 1 ? 'block' : 'none';
  } else {
    const w = document.getElementById('splitWarn');
    if (w) w.style.display = 'none';
  }
}

export function updateTgCapHint() {
  const el = document.getElementById('tgCapHint');
  if (!el) return;
  el.textContent = (S.netSalary > 0 && S.tgCap > 0)
    ? `= ${(S.tgCap / S.netSalary).toFixed(1)} Monatsgehälter`
    : '';
  [1, 3, 6, 12].forEach(n => {
    const btn = document.querySelector(`.tg-month-btn[data-m="${n}"]`);
    if (btn) btn.classList.toggle('active', S.netSalary > 0 && Math.abs(S.tgCap - n * S.netSalary) < 0.5);
  });
}

export function updateStats(rows) {
  const last = rows[rows.length - 1];
  document.getElementById('sTotal').textContent    = fmt(last.tot);
  document.getElementById('sInvested').textContent = fmt(last.inv);
  document.getElementById('sGain').textContent     = fmt(last.tot - last.inv);

  const showDiv      = S.type === 'dist';
  const showWithdraw = S.type === 'dist' && (S.divThresh || S.reinv !== 'full');
  const showTax      = S.type === 'dist' && S.taxEnabled;

  if (showDiv) {
    document.getElementById('sExtraLbl').textContent = 'Ausschüttungen gesamt (brutto)';
    document.getElementById('sExtra').textContent    = fmt(last.div);
  } else {
    document.getElementById('sExtraLbl').textContent = 'Rendite-Faktor';
    document.getElementById('sExtra').textContent    = last.inv > 0 ? (last.tot / last.inv).toFixed(2) + '×' : '—';
  }

  document.getElementById('sDivStat').style.display      = showDiv      ? 'block' : 'none';
  document.getElementById('sWithdrawStat').style.display = showWithdraw ? 'block' : 'none';
  document.getElementById('sTaxStat').style.display      = showTax      ? 'block' : 'none';

  if (showDiv) {
    const hasTax = S.taxEnabled;
    document.getElementById('sDivMonthlyLbl').textContent = hasTax ? 'Monatl. Dividende netto (Ende)' : 'Monatl. Dividende (Ende)';
    document.getElementById('sDivMonthly').textContent    = fmt(hasTax ? last.lastMonthlyDivNet : last.lastMonthlyDiv) + ' / Mo.';
  }
  if (showWithdraw) document.getElementById('sWithdrawn').textContent = fmt(last.withdrawn);
  if (showTax)      document.getElementById('sTaxPaid').textContent   = fmt(last.taxPaid);

  const visible = 4 + (showDiv ? 1 : 0) + (showWithdraw ? 1 : 0) + (showTax ? 1 : 0);
  document.getElementById('statsGrid').className =
    'stats' + (visible === 7 ? ' seven' : visible === 6 ? ' six' : visible === 5 ? ' five' : '');
}

export function renderStages() {
  const container = document.getElementById('stagesContainer');
  if (S.stages.length === 0) {
    container.innerHTML = '<div class="stages-empty">Keine Etappen — Basisrate gilt für gesamten Zeitraum.</div>';
    return;
  }
  container.innerHTML = S.stages.map((st, i) => {
    const prevEtf   = i === 0 ? S.etfAmount : S.stages[i - 1].etfAmount;
    const prevTg    = i === 0 ? S.tgAmount  : S.stages[i - 1].tgAmount;
    const prevTotal = prevEtf + (S.hasTg ? prevTg : 0);
    const newTotal  = st.etfAmount + (S.hasTg ? st.tgAmount : 0);
    const diff      = newTotal - prevTotal;
    const diffStr   = diff === 0 ? '' : (diff > 0 ? `+${fmt(diff)}` : fmt(diff));
    const diffColor = diff > 0 ? 'var(--green)' : 'var(--red)';
    const tgCell    = S.hasTg ? `
      <div class="field" style="margin-bottom:0;">
        <label>Tagesgeld</label>
        <div class="input-wrap">
          <input type="number" value="${st.tgAmount}" min="0" step="50"
            data-action="stage-amount" data-id="${st.id}" data-key="tgAmount">
          <span class="sfx">€/Mo.</span>
        </div>
      </div>` : '';

    return `
    <div class="stage-row" id="stage_${st.id}">
      <div class="stage-header">
        <span class="stage-lbl">Ab Jahr</span>
        <div class="input-wrap stage-year-wrap">
          <input type="number" value="${st.year}" min="1" max="49" step="1"
            data-action="stage-year" data-id="${st.id}">
        </div>
        <button class="stage-del" data-action="stage-remove" data-id="${st.id}" title="Etappe löschen">&times;</button>
      </div>
      <div class="stage-amounts">
        <div class="field" style="margin-bottom:0;">
          <label>ETF</label>
          <div class="input-wrap">
            <input type="number" value="${st.etfAmount}" min="0" step="50"
              data-action="stage-amount" data-id="${st.id}" data-key="etfAmount">
            <span class="sfx">€/Mo.</span>
          </div>
        </div>
        ${tgCell}
      </div>
      <div class="hint" id="stageHint_${st.id}">
        Gesamt: ${fmt(newTotal)} / Monat
        ${diffStr ? `<span style="color:${diffColor}; margin-left:6px;">(${diffStr})</span>` : ''}
      </div>
    </div>`;
  }).join('');
}
