import { C } from '../state/career-state.js';
import { JOBS } from '../data/salary-data.js';
import { fmt } from '../utils/formatter.js';

export function renderCareerFlow() {
  const flow    = document.getElementById('careerFlow');
  const summary = document.getElementById('careerSummary');
  if (!flow) return;

  if (C.stages.length === 0) {
    flow.innerHTML = '<div class="career-empty">Keine Karrierestufen — Beruf wählen oder Stufe hinzufügen.</div>';
    if (summary) summary.innerHTML = '';
    return;
  }

  const sorted = [...C.stages].sort((a, b) => a.yearStart - b.yearStart);

  flow.innerHTML = `<div class="career-flow-track">${sorted.map((stage, i) => {
    const net       = stage.netMonthly;
    const savingsAmt = Math.round(net * stage.savingsPct / 100);
    const etfAmt    = Math.round(savingsAmt * C.etfPct / 100);
    const tgAmt     = savingsAmt - etfAmt;
    const nextStage  = sorted[i + 1];
    const duration   = nextStage
      ? `${nextStage.yearStart - stage.yearStart} ${nextStage.yearStart - stage.yearStart === 1 ? 'Jahr' : 'Jahre'}`
      : 'und weiter';

    return `
    <div class="cf-node-outer">
      <div class="cf-node" id="cfNode_${stage.id}">
        <div class="cf-node-header">
          <div class="cf-year-field">
            <span class="cf-year-lbl">Ab Jahr</span>
            <input type="number" value="${stage.yearStart}" min="0" max="49" step="1"
              class="cf-year-inp" data-action="c-year" data-id="${stage.id}">
          </div>
          <button class="stage-del cf-del" data-action="c-remove" data-id="${stage.id}" title="Stufe löschen">&times;</button>
        </div>

        <input type="text" value="${escHtml(stage.label)}" placeholder="Bezeichnung"
          class="cf-label-inp" data-action="c-label" data-id="${stage.id}">

        <div class="cf-salary-block">
          <div class="cf-row">
            <span class="cf-lbl">Brutto/Mo.</span>
            <div class="input-wrap cf-sal-wrap">
              <input type="number" value="${stage.grossMonthly}" min="0" step="100"
                data-action="c-gross" data-id="${stage.id}">
              <span class="sfx">€</span>
            </div>
          </div>
          <div class="cf-row cf-net-row">
            <span class="cf-lbl">Netto/Mo.</span>
            <span class="cf-net-val">${fmt(net)}</span>
            <span class="cf-net-sub">~Steuerkl. I</span>
          </div>
        </div>

        <div class="cf-savings-block">
          <div class="cf-row">
            <span class="cf-lbl">Sparquote</span>
            <div class="cf-pct-wrap">
              <input type="number" value="${stage.savingsPct}" min="0" max="100" step="5"
                class="cf-pct-inp" data-action="c-savepct" data-id="${stage.id}">
              <span class="cf-pct-sym">%</span>
            </div>
            <span class="cf-sav-amt">${fmt(savingsAmt)}/Mo.</span>
          </div>
          <div class="cf-alloc-bar">
            <span class="cf-alloc-etf">ETF ${fmt(etfAmt)}</span>
            ${tgAmt > 0 ? `<span class="cf-alloc-tg">TG ${fmt(tgAmt)}</span>` : ''}
          </div>
        </div>

        <div class="cf-duration">${duration}</div>
      </div>
      ${i < sorted.length - 1 ? '<div class="cf-arrow">→</div>' : ''}
    </div>`;
  }).join('')}</div>`;

  if (summary) renderCareerSummary(sorted);
}

function renderCareerSummary(sorted) {
  const summary = document.getElementById('careerSummary');
  if (!summary) return;
  const first = sorted[0];
  const last  = sorted[sorted.length - 1];
  const firstSav = Math.round(first.netMonthly * first.savingsPct / 100);
  const lastSav  = Math.round(last.netMonthly  * last.savingsPct  / 100);

  summary.innerHTML = `
  <div class="cs-bar">
    <div class="cs-item">
      <div class="cs-lbl">Einstieg Netto</div>
      <div class="cs-val accent">${fmt(first.netMonthly)}/Mo.</div>
    </div>
    <div class="cs-item">
      <div class="cs-lbl">Endstufe Netto</div>
      <div class="cs-val green">${fmt(last.netMonthly)}/Mo.</div>
    </div>
    <div class="cs-item">
      <div class="cs-lbl">Sparrate (Start)</div>
      <div class="cs-val">${fmt(firstSav)}/Mo.</div>
    </div>
    <div class="cs-item">
      <div class="cs-lbl">Sparrate (Ende)</div>
      <div class="cs-val yellow">${fmt(lastSav)}/Mo.</div>
    </div>
    <div class="cs-item">
      <div class="cs-lbl">Karrierestufen</div>
      <div class="cs-val">${sorted.length}</div>
    </div>
  </div>`;
}

function escHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
