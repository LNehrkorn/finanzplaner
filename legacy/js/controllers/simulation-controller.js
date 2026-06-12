import { S } from '../state/simulation-state.js';
import { calc } from '../simulation/calculator.js';
import { updateHints, updateStats, updateTgCapHint, renderStages } from '../ui/simulation-view.js';
import { renderMilestones } from '../ui/milestones.js';
import { renderCharts } from '../ui/charts.js';

export function refresh() {
  updateHints();
  const result = calc();
  updateStats(result.rows);
  renderMilestones(result);
  renderCharts(result.rows);
}

export function setYears(y) {
  y = Math.min(Math.max(y, 1), 50);
  S.years = y;
  document.getElementById('years').value = y;
  document.getElementById('yearsVal').textContent = `${y} Jahre`;
  refresh();
}

export function toggleTg(checked) {
  S.hasTg = checked;
  document.getElementById('tgSection').style.display = checked ? 'block' : 'none';
  renderStages();
  refresh();
}

export function setAfterCap(v) {
  S.afterCap = v;
  document.getElementById('capEtfBtn').classList.toggle('on', v === 'etf');
  document.getElementById('capStopBtn').classList.toggle('on', v === 'stop');
  refresh();
}

export function setType(v) {
  S.type = v;
  document.getElementById('btnThes').classList.toggle('on', v === 'thes');
  document.getElementById('btnDist').classList.toggle('on', v === 'dist');
  document.getElementById('distSection').style.display = v === 'dist' ? 'block' : 'none';
  refresh();
}

export function setReinv(v) {
  S.reinv = v;
  document.getElementById('reinvFull').classList.toggle('on', v === 'full');
  document.getElementById('reinvPart').classList.toggle('on', v === 'partial');
  document.getElementById('reinvNone').classList.toggle('on', v === 'none');
  document.getElementById('reinvRatioBox').style.display = v === 'partial' ? 'block' : 'none';
  refresh();
}

export function setThreshMode(v) {
  S.divThreshMode = v;
  document.getElementById('threshFull').classList.toggle('on', v === 'full');
  document.getElementById('threshSpar').classList.toggle('on', v === 'sparrate');
  document.getElementById('threshAmtBox').style.display    = v === 'full'     ? 'block' : 'none';
  document.getElementById('threshSparInfo').style.display  = v === 'sparrate' ? 'block' : 'none';
  refresh();
}

export function setTgCapMonths(n) {
  if (S.netSalary <= 0) return;
  S.tgCap = n * S.netSalary;
  document.getElementById('tgCap').value = S.tgCap;
  updateTgCapHint();
  refresh();
}
