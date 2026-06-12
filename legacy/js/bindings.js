import { S } from './state/simulation-state.js';
import { C } from './state/career-state.js';
import { E, pickerState } from './state/etf-state.js';
import { switchTab } from './ui/tabs.js';
import { updateTgCapHint, renderStages } from './ui/simulation-view.js';
import { addStage, removeStage, updateStageYear, updateStageAmount } from './simulation/stage-manager.js';
import { refresh, setYears, toggleTg, setAfterCap, setType, setReinv, setThreshMode, setTgCapMonths } from './controllers/simulation-controller.js';
import { runRecommendation, setEtfMode } from './controllers/etf-controller.js';
import { updateSimpleAlloc, normalizeSimple } from './etf/simple-mode.js';
import { toggleRegionPicker, closeRegionPicker, filterRegionPicker, addRegion, removeRegion, updateRegionPct, normalizeRegions } from './etf/region-picker.js';
import { initCareerFromJob, addCareerStage, removeCareerStage, updateCareerStage, transferToSim } from './controllers/career-controller.js';
import { renderCareerFlow } from './ui/career-view.js';
import { addIncome, addExpense, removeIncome, removeExpense, updateItem, transferSavingsToSim } from './controllers/budget-controller.js';
import { B } from './state/budget-state.js';

function bindNum(id, key, cb) {
  document.getElementById(id).addEventListener('input', e => {
    S[key] = parseFloat(e.target.value) || 0;
    if (cb) cb();
    refresh();
  });
}

export function setupBindings() {
  // ── Tabs ──
  document.getElementById('tab-btn-sim').addEventListener('click',    () => switchTab('sim'));
  document.getElementById('tab-btn-career').addEventListener('click', () => switchTab('career'));
  document.getElementById('tab-btn-sankey').addEventListener('click', () => {
    switchTab('sankey');
    // Sankey neu rendern damit die echte Container-Breite genutzt wird
    requestAnimationFrame(() => renderBudget());
  });
  document.getElementById('tab-btn-etf').addEventListener('click',    () => switchTab('etf'));

  // ── Kollabierbare Sektionen ──
  document.querySelectorAll('.sec-collapsible').forEach(title => {
    title.addEventListener('click', () => {
      const groupId = title.dataset.toggle;
      if (groupId) document.getElementById(groupId).classList.toggle('collapsed');
    });
  });

  // ── Numeric inputs (Simulation) ──
  bindNum('netSalary',    'netSalary',    updateTgCapHint);
  bindNum('savingsRate',  'savingsRate');
  bindNum('etfAmount',    'etfAmount');
  bindNum('tgAmount',     'tgAmount');
  bindNum('etfReturn',    'etfReturn');
  bindNum('tgRate',       'tgRate');
  bindNum('tgCap',        'tgCap',        updateTgCapHint);
  bindNum('divYield',     'divYield',     () => { const el = document.getElementById('presetDivYield'); if (el) el.value = S.divYield; });
  bindNum('divThreshAmt', 'divThreshAmt');
  bindNum('targetWealth', 'targetWealth');

  // ── Checkboxes ──
  document.getElementById('tgToggle').addEventListener('change', e => toggleTg(e.target.checked));
  document.getElementById('divThreshToggle').addEventListener('change', e => {
    S.divThresh = e.target.checked;
    document.getElementById('divThreshSection').style.display = e.target.checked ? 'block' : 'none';
    refresh();
  });
  document.getElementById('targetToggle').addEventListener('change', e => {
    S.hasTargetWealth = e.target.checked;
    document.getElementById('targetSection').style.display = e.target.checked ? 'block' : 'none';
    refresh();
  });
  document.getElementById('taxToggle').addEventListener('change', e => {
    S.taxEnabled = e.target.checked;
    document.getElementById('taxSection').style.display = e.target.checked ? 'block' : 'none';
    refresh();
  });
  document.getElementById('pauschbetragToggle').addEventListener('change', e => {
    S.usePauschbetrag = e.target.checked;
    document.getElementById('pauschbetragSection').style.display = e.target.checked ? 'block' : 'none';
    refresh();
  });

  document.getElementById('pausch1000').addEventListener('click', () => {
    S.pauschbetrag = 1000;
    document.getElementById('pausch1000').classList.add('on');
    document.getElementById('pausch2000').classList.remove('on');
    refresh();
  });
  document.getElementById('pausch2000').addEventListener('click', () => {
    S.pauschbetrag = 2000;
    document.getElementById('pausch1000').classList.remove('on');
    document.getElementById('pausch2000').classList.add('on');
    refresh();
  });
  document.getElementById('capToggle').addEventListener('change', e => {
    S.hasCap = e.target.checked;
    if (e.target.checked && S.netSalary > 0) {
      S.tgCap = 3 * S.netSalary;
      document.getElementById('tgCap').value = S.tgCap;
    }
    document.getElementById('capSection').style.display = e.target.checked ? 'block' : 'none';
    updateTgCapHint();
    refresh();
  });

  // ── Range sliders ──
  document.getElementById('years').addEventListener('input', e => {
    S.years = parseInt(e.target.value);
    document.getElementById('yearsVal').textContent = `${S.years} Jahre`;
    refresh();
  });
  document.getElementById('reinvRatio').addEventListener('input', e => {
    S.reinvRatio = parseInt(e.target.value);
    document.getElementById('reinvRatioVal').textContent = `${S.reinvRatio}%`;
    refresh();
  });

  // ── Toggle button groups ──
  document.getElementById('btnThes').addEventListener('click',    () => setType('thes'));
  document.getElementById('btnDist').addEventListener('click',    () => setType('dist'));
  document.getElementById('capEtfBtn').addEventListener('click',  () => setAfterCap('etf'));
  document.getElementById('capStopBtn').addEventListener('click', () => setAfterCap('stop'));
  document.getElementById('reinvFull').addEventListener('click',  () => setReinv('full'));
  document.getElementById('reinvPart').addEventListener('click',  () => setReinv('partial'));
  document.getElementById('reinvNone').addEventListener('click',  () => setReinv('none'));
  document.getElementById('threshFull').addEventListener('click', () => setThreshMode('full'));
  document.getElementById('threshSpar').addEventListener('click', () => setThreshMode('sparrate'));

  // ── Tagesgeld month quick-set buttons ──
  [1, 3, 6, 12].forEach(n => {
    document.querySelector(`.tg-month-btn[data-m="${n}"]`).addEventListener('click', () => setTgCapMonths(n));
  });

  // ── Stage add button ──
  document.getElementById('addStageBtn').addEventListener('click', () => {
    addStage();
    renderStages();
    refresh();
  });

  // ── Stage container: event delegation ──
  const stagesContainer = document.getElementById('stagesContainer');
  stagesContainer.addEventListener('change', e => {
    if (e.target.dataset.action === 'stage-year') {
      updateStageYear(+e.target.dataset.id, e.target.value);
      renderStages();
      refresh();
    }
  });
  stagesContainer.addEventListener('input', e => {
    if (e.target.dataset.action === 'stage-amount') {
      updateStageAmount(+e.target.dataset.id, e.target.dataset.key, e.target.value);
      renderStages();
      refresh();
    }
  });
  stagesContainer.addEventListener('click', e => {
    const btn = e.target.closest('[data-action="stage-remove"]');
    if (btn) {
      removeStage(+btn.dataset.id);
      renderStages();
      refresh();
    }
  });

  // ── Milestone jump buttons ──
  document.getElementById('milestonesWrap').addEventListener('click', e => {
    const btn = e.target.closest('.mjump');
    if (btn) setYears(+btn.dataset.years);
  });

  // ── ETF mode ──
  document.getElementById('modeEinfach').addEventListener('click', () => setEtfMode('simple'));
  document.getElementById('modeDetail').addEventListener('click',  () => setEtfMode('detail'));

  // ── Simple allocation inputs ──
  document.getElementById('saDev').addEventListener('input', () => { updateSimpleAlloc(); runRecommendation(); });
  document.getElementById('saEm').addEventListener('input',  () => { updateSimpleAlloc(); runRecommendation(); });
  document.getElementById('saSc').addEventListener('input',  () => { updateSimpleAlloc(); runRecommendation(); });
  document.getElementById('normalizeSimpleBtn').addEventListener('click', () => { normalizeSimple(); runRecommendation(); });

  // ── Dividend preference slider ──
  const divLabels = {
    0: 'Thesaurierend (0%)', 0.5: 'Sehr niedrig (0.5%)', 1: 'Niedrig (1%)',
    1.5: 'Niedrig-Mittel (1.5%)', 2: 'Moderat (2%)', 2.5: 'Moderat (2.5%)',
    3: 'Gut (3%)', 3.5: 'Hoch (3.5%)', 4: 'Hoch (4%)', 4.5: 'Sehr hoch (4.5%)', 5: 'Sehr hoch (5%)',
  };
  document.getElementById('divPrefSlider').addEventListener('input', e => {
    E.divPref = parseFloat(e.target.value);
    document.getElementById('divPrefValue').textContent = divLabels[E.divPref] || E.divPref + '%';
    runRecommendation();
  });

  // ── Region picker ──
  document.getElementById('addRegionBtn').addEventListener('click', toggleRegionPicker);
  document.querySelector('.rp-search').addEventListener('input', e => filterRegionPicker(e.target.value));
  document.getElementById('normalizeRegionsBtn').addEventListener('click', () => { normalizeRegions(); runRecommendation(); });

  document.getElementById('rp-groups').addEventListener('click', e => {
    const opt = e.target.closest('[data-action="add-region"]');
    if (opt && !opt.classList.contains('rp-disabled')) {
      addRegion(opt.dataset.key);
      runRecommendation();
    }
  });

  const regionList = document.getElementById('regionList');
  regionList.addEventListener('click', e => {
    const btn = e.target.closest('[data-action="remove-region"]');
    if (btn) { removeRegion(btn.dataset.key); runRecommendation(); }
  });
  regionList.addEventListener('input', e => {
    if (e.target.dataset.action === 'region-pct') {
      updateRegionPct(e.target.dataset.key, e.target.value);
      runRecommendation();
    }
  });

  document.addEventListener('click', e => {
    if (!e.target.closest('.region-dropdown') && pickerState.open) {
      closeRegionPicker();
    }
  });

  // ════════════════════════════
  //  KARRIERE-TAB BINDINGS
  // ════════════════════════════

  // Job-Auswahl
  document.getElementById('careerJobSelect').addEventListener('change', e => {
    initCareerFromJob(e.target.value);
  });

  // Standard-Sparquote
  document.getElementById('careerSavePct').addEventListener('input', e => {
    C.defaultSavingsPct = Math.min(Math.max(0, parseInt(e.target.value) || 0), 100);
    renderCareerFlow();
  });

  // ETF-Anteil
  document.getElementById('careerEtfPct').addEventListener('input', e => {
    C.etfPct = Math.min(Math.max(0, parseInt(e.target.value) || 0), 100);
    const tgPct = 100 - C.etfPct;
    const hint = document.getElementById('careerTgPctHint');
    if (hint) hint.textContent = tgPct > 0 ? `Restliche ${tgPct} % → Tagesgeld` : 'Gesamte Sparrate → ETF';
    renderCareerFlow();
  });

  // Karrierestufe hinzufügen
  document.getElementById('addCareerStageBtn').addEventListener('click', () => {
    addCareerStage();
  });

  // In Simulation übertragen
  document.getElementById('transferToSimBtn').addEventListener('click', () => {
    transferToSim();
  });

  // Karriere-Flow: event delegation
  const careerFlow = document.getElementById('careerFlow');
  careerFlow.addEventListener('click', e => {
    const btn = e.target.closest('[data-action="c-remove"]');
    if (btn) removeCareerStage(+btn.dataset.id);
  });
  careerFlow.addEventListener('change', e => {
    const el = e.target;
    const id = +el.dataset.id;
    if (el.dataset.action === 'c-year') updateCareerStage(id, 'yearStart', el.value);
  });
  careerFlow.addEventListener('input', e => {
    const el = e.target;
    const id = +el.dataset.id;
    if (el.dataset.action === 'c-gross')   updateCareerStage(id, 'grossMonthly', el.value);
    if (el.dataset.action === 'c-savepct') updateCareerStage(id, 'savingsPct', el.value);
    if (el.dataset.action === 'c-label')   updateCareerStage(id, 'label', el.value);
  });

  // ════════════════════════════
  //  CASHFLOW / SANKEY BINDINGS
  // ════════════════════════════

  document.getElementById('addIncomeBtn').addEventListener('click',  () => addIncome());
  document.getElementById('addExpenseBtn').addEventListener('click', () => addExpense());
  document.getElementById('transferSavingsBtn').addEventListener('click', () => transferSavingsToSim());

  // Income table: event delegation
  const incomeTable = document.getElementById('incomeTable');
  incomeTable.addEventListener('click', e => {
    const btn = e.target.closest('[data-action="inc-remove"]');
    if (btn) removeIncome(+btn.dataset.id);
  });
  incomeTable.addEventListener('input', e => {
    const el = e.target, id = +el.dataset.id;
    if (el.dataset.action === 'inc-label')  updateItem(B.incomes, id, 'label', el.value);
    if (el.dataset.action === 'inc-amount') updateItem(B.incomes, id, 'amount', el.value);
  });

  // Expense table: event delegation
  const expenseTable = document.getElementById('expenseTable');
  expenseTable.addEventListener('click', e => {
    const btn = e.target.closest('[data-action="exp-remove"]');
    if (btn) removeExpense(+btn.dataset.id);
  });
  expenseTable.addEventListener('input', e => {
    const el = e.target, id = +el.dataset.id;
    if (el.dataset.action === 'exp-label')  updateItem(B.expenses, id, 'label', el.value);
    if (el.dataset.action === 'exp-amount') updateItem(B.expenses, id, 'amount', el.value);
  });
}
