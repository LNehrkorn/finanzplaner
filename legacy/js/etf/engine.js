import { E } from '../state/etf-state.js';
import { ETF_DB } from '../data/etf-database.js';
import { REGION_BY_KEY } from '../data/region-data.js';

export function buildTarget() {
  const target = {};
  const add = (mapTo, weight) => {
    for (const [k, v] of Object.entries(mapTo))
      target[k] = (target[k] || 0) + v * weight;
  };

  if (E.mode === 'simple') {
    const { dev, em, sc } = E.simpleAlloc;
    const total = dev + em + sc;
    if (total === 0) return {};
    add(REGION_BY_KEY['dev'].mapTo, dev / total);
    add(REGION_BY_KEY['em'].mapTo,  em  / total);
    add(REGION_BY_KEY['sc'].mapTo,  sc  / total);
  } else {
    if (E.addedRegions.length === 0) return {};
    const specified = E.addedRegions.reduce((s, r) => s + r.pct, 0);
    if (specified === 0) return {};
    for (const ur of E.addedRegions)
      add(REGION_BY_KEY[ur.key].mapTo, ur.pct / Math.max(specified, 100));
    const rest = Math.max(0, 100 - specified) / 100;
    if (rest > 0.01) add(REGION_BY_KEY['dev'].mapTo, rest);
  }

  const s = Object.values(target).reduce((a, b) => a + b, 0);
  if (s === 0) return {};
  for (const k of Object.keys(target)) target[k] /= s;
  return target;
}

function scoreETF(etf, remaining, totalRem) {
  let cov = 0;
  for (const [k, v] of Object.entries(etf.exp)) {
    const remFrac = (remaining[k] || 0) / Math.max(totalRem, 0.001);
    cov += Math.min(v / 100, remFrac);
  }
  let divScore;
  if (E.divPref === 0) {
    divScore = etf.acc ? 1.0 : 0.05;
  } else if (E.divPref <= 1.5) {
    divScore = etf.acc ? 0.7 : Math.max(0, 1 - Math.abs(etf.divY - E.divPref) / 2);
  } else {
    const diff = Math.abs(etf.divY - E.divPref);
    divScore = Math.max(0, 1 - diff / Math.max(E.divPref, 1));
    if (etf.acc) divScore *= 0.15;
  }
  return cov * 0.72 + divScore * 0.28;
}

function optimizeWeights(etfs, target) {
  const n = etfs.length;
  const MIN_W = 0.05;
  let w = Array(n).fill(1 / n);

  for (let iter = 0; iter < 500; iter++) {
    const actual = {};
    for (let i = 0; i < n; i++)
      for (const [k, v] of Object.entries(etfs[i].exp))
        actual[k] = (actual[k] || 0) + (v / 100) * w[i];

    const grad = Array(n).fill(0);
    for (const [k, t] of Object.entries(target)) {
      const err = (actual[k] || 0) - t;
      for (let i = 0; i < n; i++) grad[i] += 2 * err * (etfs[i].exp[k] || 0) / 100;
    }
    if (E.divPref > 0) {
      const bd = w.reduce((s, wi, i) => s + wi * etfs[i].divY, 0);
      const de = (bd - E.divPref) * 0.4;
      for (let i = 0; i < n; i++) grad[i] += de * etfs[i].divY;
    }
    const lr = 0.025;
    for (let i = 0; i < n; i++) w[i] = Math.max(MIN_W, w[i] - lr * grad[i]);
    const s = w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < n; i++) w[i] /= s;
  }
  return w;
}

export function computeRecommendation() {
  const target = buildTarget();
  if (Object.keys(target).length === 0) return null;

  const pool = ETF_DB.filter(etf => {
    if (E.divPref === 0 && !etf.acc) return false;
    if (E.divPref >= 2.5 && etf.acc && !['VWCE', 'XMAW', 'IUSN'].includes(etf.ticker)) return false;
    return true;
  });

  const selected = [];
  let remaining = { ...target };

  for (let round = 0; round < 4; round++) {
    const totalRem = Object.values(remaining).reduce((a, b) => a + b, 0);
    if (totalRem < 0.02) break;

    let best = null, bestScore = -1;
    for (const etf of pool) {
      if (selected.find(s => s.ticker === etf.ticker)) continue;
      const score = scoreETF(etf, remaining, totalRem);
      if (score > bestScore) { bestScore = score; best = etf; }
    }
    if (!best || bestScore < 0.08) break;
    selected.push(best);

    const etfTotal = Object.values(best.exp).reduce((a, b) => a + b, 0);
    for (const [k, v] of Object.entries(best.exp))
      remaining[k] = Math.max(0, (remaining[k] || 0) - (v / 100) * Math.min(totalRem, etfTotal / 100));
  }

  if (selected.length === 0) return { empty: true };

  const weights = optimizeWeights(selected, target);
  let allocs = weights.map(w => Math.round(w * 20) * 5);
  const aSum = allocs.reduce((a, b) => a + b, 0);
  allocs[allocs.indexOf(Math.max(...allocs))] += 100 - aSum;

  const results = selected.map((etf, i) => ({ etf, alloc: allocs[i] }));

  const actual = {};
  for (const { etf, alloc } of results)
    for (const [k, v] of Object.entries(etf.exp))
      actual[k] = (actual[k] || 0) + (v / 100) * (alloc / 100);

  const blendedDiv = results.reduce((s, { etf, alloc }) => s + etf.divY * (alloc / 100), 0);
  const blendedTer = results.reduce((s, { etf, alloc }) => s + etf.ter * (alloc / 100), 0);

  return { results, actual, target, blendedDiv, blendedTer };
}
