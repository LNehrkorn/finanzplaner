import { S } from '../state/simulation-state.js';
import { fmt } from '../utils/formatter.js';

const stageLinesPlugin = {
  id: 'stageLines',
  afterDraw(chart) {
    if (!S.stages.length) return;
    const ctx    = chart.ctx;
    const xScale = chart.scales.x;
    const yScale = chart.scales.y;
    if (!xScale || !yScale) return;
    S.stages.forEach(st => {
      const li = chart.data.labels.indexOf(`Jahr ${st.year}`);
      if (li < 0) return;
      const x = xScale.getPixelForValue(li);
      ctx.save();
      ctx.strokeStyle = 'rgba(251,191,36,0.45)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(x, yScale.top);
      ctx.lineTo(x, yScale.bottom);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(251,191,36,0.8)';
      ctx.font = '10px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'left';
      const total = st.etfAmount + (S.hasTg ? st.tgAmount : 0);
      ctx.fillText(`J${st.year}: ${fmt(total)}/Mo.`, x + 4, yScale.top + 13);
      ctx.restore();
    });
  },
};

const sharedTooltipOpts = {
  backgroundColor: '#1e293b',
  borderColor: '#334155',
  borderWidth: 1,
  titleColor: '#e2e8f0',
  bodyColor: '#94a3b8',
  padding: 10,
  callbacks: { label: c => `  ${c.dataset.label}: ${fmt(c.parsed.y)}` },
};

const sharedScaleOpts = {
  x: { ticks: { color: '#64748b', maxTicksLimit: 11 }, grid: { color: 'rgba(51,65,85,0.6)' } },
  y: { ticks: { color: '#64748b', callback: v => v >= 1e6 ? (v / 1e6).toFixed(1) + ' Mio' : (v / 1000).toFixed(0) + 'K' }, grid: { color: 'rgba(51,65,85,0.6)' } },
};

let cWealth = null, cBreak = null;

export function renderCharts(rows) {
  const labels = rows.map(r => r.yr === 0 ? 'Start' : `Jahr ${r.yr}`);
  const totals = rows.map(r => r.tot);
  const invArr = rows.map(r => r.inv);
  const etfArr = rows.map(r => r.etf);
  const tgArr  = rows.map(r => r.tg);

  renderWealthChart(labels, totals, invArr);
  renderBreakdownChart(labels, etfArr, tgArr);
}

function renderWealthChart(labels, totals, invArr) {
  if (cWealth) cWealth.destroy();
  const ctx  = document.getElementById('chartWealth').getContext('2d');
  const grad1 = ctx.createLinearGradient(0, 0, 0, 320);
  grad1.addColorStop(0, 'rgba(129,140,248,0.35)');
  grad1.addColorStop(1, 'rgba(129,140,248,0)');
  const grad2 = ctx.createLinearGradient(0, 0, 0, 320);
  grad2.addColorStop(0, 'rgba(100,116,139,0.18)');
  grad2.addColorStop(1, 'rgba(100,116,139,0)');

  const datasets = [
    { label: 'Gesamtvermögen',      data: totals, borderColor: '#818cf8', backgroundColor: grad1, borderWidth: 2.5, fill: true, tension: 0.4, pointRadius: 3, pointHoverRadius: 6 },
    { label: 'Eingezahltes Kapital', data: invArr, borderColor: '#64748b', backgroundColor: grad2, borderWidth: 1.5, borderDash: [5, 4], fill: true, tension: 0.4, pointRadius: 2, pointHoverRadius: 4 },
  ];
  if (S.hasTargetWealth)
    datasets.push({ label: `Ziel (${fmt(S.targetWealth)})`, data: labels.map(() => S.targetWealth), borderColor: '#fbbf24', borderWidth: 1.5, borderDash: [4, 3], pointRadius: 0, fill: false, tension: 0 });

  cWealth = new Chart(ctx, {
    type: 'line',
    data: { labels, datasets },
    options: {
      responsive: true,
      interaction: { mode: 'index', intersect: false },
      plugins: { legend: { labels: { color: '#94a3b8', boxWidth: 14, font: { size: 12 } } }, tooltip: sharedTooltipOpts },
      scales: sharedScaleOpts,
    },
    plugins: [stageLinesPlugin],
  });
}

function renderBreakdownChart(labels, etfArr, tgArr) {
  if (cBreak) cBreak.destroy();
  const ctx  = document.getElementById('chartBreakdown').getContext('2d');
  const gEtf = ctx.createLinearGradient(0, 0, 0, 240);
  gEtf.addColorStop(0, 'rgba(129,140,248,0.6)'); gEtf.addColorStop(1, 'rgba(129,140,248,0.1)');
  const gTg  = ctx.createLinearGradient(0, 0, 0, 240);
  gTg.addColorStop(0, 'rgba(52,211,153,0.5)');   gTg.addColorStop(1, 'rgba(52,211,153,0.05)');

  const datasets = [
    { label: 'ETF-Portfolio', data: etfArr, borderColor: '#818cf8', backgroundColor: gEtf, borderWidth: 2, fill: 'origin', tension: 0.4, pointRadius: 2, pointHoverRadius: 5, order: 1 },
    { label: 'Tagesgeld',     data: tgArr,  borderColor: '#34d399', backgroundColor: gTg,  borderWidth: 2, fill: 'origin', tension: 0.4, pointRadius: 2, pointHoverRadius: 5, order: 2 },
  ];
  if (S.hasTg && S.hasCap)
    datasets.push({ label: `Tagesgeld-Ziel (${fmt(S.tgCap)})`, data: labels.map(() => S.tgCap), borderColor: '#34d39988', borderWidth: 1.5, borderDash: [4, 3], pointRadius: 0, fill: false, tension: 0, order: 3 });
  if (S.type === 'dist' && S.divThresh && S.divYield > 0) {
    const goalAmt = S.divThreshMode === 'sparrate' ? S.savingsRate : S.divThreshAmt;
    const etfNeed = goalAmt / (S.divYield / 100 / 12);
    datasets.push({ label: S.divThreshMode === 'sparrate' ? 'ETF-Wert für Div. = Sparrate' : 'ETF-Wert für Div.-Ziel', data: labels.map(() => etfNeed), borderColor: '#818cf888', borderWidth: 1.5, borderDash: [4, 3], pointRadius: 0, fill: false, tension: 0, order: 4 });
  }

  cBreak = new Chart(ctx, {
    type: 'line',
    data: { labels, datasets },
    options: {
      responsive: true,
      interaction: { mode: 'index', intersect: false },
      plugins: { legend: { labels: { color: '#94a3b8', boxWidth: 14, font: { size: 12 } } }, tooltip: sharedTooltipOpts },
      scales: sharedScaleOpts,
    },
    plugins: [stageLinesPlugin],
  });
}
