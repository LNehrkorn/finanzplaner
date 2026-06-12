import { S, nextStageId } from '../state/simulation-state.js';

export function addStage() {
  const id = nextStageId();
  let nextYear = S.stages.length > 0 ? Math.max(...S.stages.map(s => s.year)) + 5 : 5;
  nextYear = Math.min(nextYear, 49);
  const last = S.stages[S.stages.length - 1];
  S.stages.push({
    id,
    year: nextYear,
    etfAmount: last ? last.etfAmount : S.etfAmount,
    tgAmount:  last ? last.tgAmount  : S.tgAmount,
  });
  S.stages.sort((a, b) => a.year - b.year);
}

export function removeStage(id) {
  S.stages = S.stages.filter(s => s.id !== id);
}

export function updateStageYear(id, val) {
  const st = S.stages.find(s => s.id === id);
  if (!st) return;
  st.year = Math.min(Math.max(parseInt(val) || 1, 1), 49);
  S.stages.sort((a, b) => a.year - b.year);
}

export function updateStageAmount(id, key, val) {
  const st = S.stages.find(s => s.id === id);
  if (!st) return;
  st[key] = parseFloat(val) || 0;
}
