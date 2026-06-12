import { C, nextCareerStageId } from '../state/career-state.js';
import { JOBS, grossToNet } from '../data/salary-data.js';
import { S } from '../state/simulation-state.js';
import { refresh } from './simulation-controller.js';
import { renderStages, updateTgCapHint } from '../ui/simulation-view.js';
import { renderCareerFlow } from '../ui/career-view.js';
import { switchTab } from '../ui/tabs.js';

export function initCareerFromJob(jobKey) {
  C.jobKey = jobKey;
  const job = JOBS[jobKey];
  if (!job) {
    C.stages = [];
    renderCareerFlow();
    return;
  }
  C.stages = job.levels.map(level => ({
    id: nextCareerStageId(),
    yearStart: level.yearStart,
    label: level.label,
    grossMonthly: Math.round(level.annualGross / 12),
    netMonthly: grossToNet(Math.round(level.annualGross / 12)),
    savingsPct: C.defaultSavingsPct,
  }));
  renderCareerFlow();
  updateCareerInfoBar();
}

export function addCareerStage() {
  const last = C.stages[C.stages.length - 1];
  const yearStart = last ? Math.min(last.yearStart + 5, 45) : 0;
  const grossMonthly = last ? last.grossMonthly + 500 : 3000;
  C.stages.push({
    id: nextCareerStageId(),
    yearStart,
    label: 'Neue Stufe',
    grossMonthly,
    netMonthly: grossToNet(grossMonthly),
    savingsPct: C.defaultSavingsPct,
  });
  renderCareerFlow();
}

export function removeCareerStage(id) {
  C.stages = C.stages.filter(s => s.id !== id);
  renderCareerFlow();
}

export function updateCareerStage(id, key, val) {
  const stage = C.stages.find(s => s.id === id);
  if (!stage) return;
  if (key === 'grossMonthly') {
    stage.grossMonthly = Math.max(0, parseInt(val) || 0);
    stage.netMonthly = grossToNet(stage.grossMonthly);
  } else if (key === 'yearStart') {
    stage.yearStart = Math.min(Math.max(0, parseInt(val) || 0), 49);
    C.stages.sort((a, b) => a.yearStart - b.yearStart);
  } else if (key === 'savingsPct') {
    stage.savingsPct = Math.min(Math.max(0, parseInt(val) || 0), 100);
  } else if (key === 'label') {
    stage.label = val;
  }
  renderCareerFlow();
}

export function transferToSim() {
  if (C.stages.length === 0) return;
  const sorted = [...C.stages].sort((a, b) => a.yearStart - b.yearStart);

  const withAmounts = sorted.map(s => {
    const savingsAmt = Math.round(s.netMonthly * s.savingsPct / 100);
    const etfAmt = Math.round(savingsAmt * C.etfPct / 100);
    const tgAmt = savingsAmt - etfAmt;
    return { ...s, savingsAmt, etfAmt, tgAmt };
  });

  const first = withAmounts[0];
  S.netSalary  = first.netMonthly;
  S.savingsRate = first.savingsAmt;
  S.etfAmount  = first.etfAmt;

  if (first.tgAmt > 0) {
    S.hasTg = true;
    S.tgAmount = first.tgAmt;
    document.getElementById('tgToggle').checked = true;
    document.getElementById('tgSection').style.display = 'block';
    document.getElementById('tgAmount').value = S.tgAmount;
  } else {
    S.hasTg = false;
    S.tgAmount = 0;
    document.getElementById('tgToggle').checked = false;
    document.getElementById('tgSection').style.display = 'none';
  }

  S.stages = withAmounts.slice(1).map((s, i) => ({
    id: i + 1,
    year: s.yearStart,
    etfAmount: s.etfAmt,
    tgAmount: s.tgAmt,
  }));

  document.getElementById('netSalary').value   = S.netSalary;
  document.getElementById('savingsRate').value  = S.savingsRate;
  document.getElementById('etfAmount').value    = S.etfAmount;

  renderStages();
  updateTgCapHint();
  refresh();
  switchTab('sim');
}

function updateCareerInfoBar() {
  const job = JOBS[C.jobKey];
  const lbl = document.getElementById('careerJobLabel');
  const src = document.getElementById('careerSourceNote');
  if (lbl) lbl.textContent = job ? `Karriereplan: ${job.name}` : 'Karriereplan (individuell)';
  if (src) src.textContent = job?.source || '';
}
