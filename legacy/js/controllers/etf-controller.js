import { E } from '../state/etf-state.js';
import { computeRecommendation } from '../etf/engine.js';
import { renderETFOutput, renderETFEmpty } from '../etf/renderer.js';

export function runRecommendation() {
  const rec = computeRecommendation();
  if (!rec) {
    renderETFEmpty('Stelle deine gewünschte Regionengewichtung ein, um passende ETF-Empfehlungen zu erhalten.');
    return;
  }
  if (rec.empty) {
    renderETFEmpty('Keine passenden ETFs für diese Kombination gefunden.');
    return;
  }
  renderETFOutput(rec.results, rec.actual, rec.target, rec.blendedDiv, rec.blendedTer);
}

export function setEtfMode(mode) {
  E.mode = mode;
  document.getElementById('modeEinfach').classList.toggle('on', mode === 'simple');
  document.getElementById('modeDetail').classList.toggle('on', mode === 'detail');
  document.getElementById('simpleMode').style.display = mode === 'simple' ? 'block' : 'none';
  document.getElementById('detailMode').style.display = mode === 'detail' ? 'block' : 'none';
  runRecommendation();
}
