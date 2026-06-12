import { DISPLAY_REGIONS } from '../data/region-data.js';
import { fmt } from '../utils/formatter.js';

export function renderETFOutput(results, actual, target, blendedDiv, blendedTer) {
  const n = results.length;

  const cardsHtml = `
    <div class="etf-cards-grid" style="grid-template-columns:repeat(${Math.min(n, 2)},1fr);">
      ${results.map(({ etf, alloc }) => `
        <div class="etf-card">
          <div class="etf-card-top">
            <div class="etf-card-ids">
              <span class="etf-card-ticker">${etf.ticker}</span>
              <span class="etf-card-isin">${etf.isin}</span>
            </div>
            <div class="etf-card-alloc">${alloc}%</div>
          </div>
          <div class="etf-card-name">${etf.name}</div>
          <div class="etf-card-meta">
            <div class="etf-meta-pill"><span class="pl">TER</span><span class="pv">${etf.ter.toFixed(2)}%</span></div>
            <div class="etf-meta-pill"><span class="pl">Div.</span><span class="pv ${etf.divY > 0 ? 'green' : 'accent'}">${etf.divY > 0 ? etf.divY.toFixed(1) + '%' : '—'}</span></div>
            <span class="etf-type-badge ${etf.acc ? 'acc' : 'dist'}">${etf.acc ? 'Thesaurierend' : 'Ausschüttend'}</span>
          </div>
          <div class="etf-card-desc">${etf.desc}</div>
        </div>`).join('')}
    </div>`;

  const summaryHtml = `
    <div class="ptf-summary">
      <div class="ptf-sum-item">
        <span class="ptf-sum-lbl">Ø TER (gewichtet)</span>
        <span class="ptf-sum-val" style="color:var(--accent)">${blendedTer.toFixed(2)}% p.a.</span>
      </div>
      <div class="ptf-sum-item">
        <span class="ptf-sum-lbl">Erwartete Dividende</span>
        <span class="ptf-sum-val" style="color:var(--green)">${blendedDiv > 0 ? blendedDiv.toFixed(1) + '% p.a.' : 'Thesaurierend'}</span>
      </div>
      <div class="ptf-sum-item">
        <span class="ptf-sum-lbl">Anzahl ETFs</span>
        <span class="ptf-sum-val" style="color:var(--text)">${n}</span>
      </div>
    </div>`;

  const relevantKeys = new Set([
    ...Object.keys(target).filter(k => target[k] > 0.005),
    ...Object.keys(actual).filter(k => actual[k] > 0.005),
  ]);
  const regionRows = DISPLAY_REGIONS
    .filter(r => relevantKeys.has(r.key))
    .map(r => {
      const tgt = (target[r.key] || 0) * 100;
      const act = (actual[r.key] || 0) * 100;
      const diff = act - tgt;
      const maxV = Math.max(tgt, act, 0.1);
      const diffClass = Math.abs(diff) < 0.8 ? 'neu' : diff > 0 ? 'pos' : 'neg';
      const diffStr = Math.abs(diff) < 0.5 ? '≈ 0%' : (diff > 0 ? '+' : '') + diff.toFixed(1) + '%';
      return `
        <div class="rc-row">
          <div class="rc-label">${r.flag} ${r.label}</div>
          <div class="rc-bars">
            <div class="rc-bar-wrap">
              <div class="rc-bar-track"><div class="rc-bar-fill" style="width:${(tgt / maxV * 100).toFixed(1)}%;background:${r.color};opacity:0.35;"></div></div>
              <span class="rc-val" style="color:var(--muted)">${tgt.toFixed(1)}%</span>
            </div>
            <div class="rc-bar-wrap">
              <div class="rc-bar-track"><div class="rc-bar-fill" style="width:${(act / maxV * 100).toFixed(1)}%;background:${r.color};"></div></div>
              <span class="rc-val" style="color:${r.color}">${act.toFixed(1)}%</span>
            </div>
          </div>
          <span class="rc-diff ${diffClass}">${diffStr}</span>
        </div>`;
    }).join('');

  const compareHtml = `
    <div class="region-compare-card">
      <div class="rc-title">
        Regionale Verteilung
        <div class="rc-legend">
          <div class="rc-legend-item"><div class="rc-dot" style="background:var(--muted);opacity:0.4;"></div>Ziel</div>
          <div class="rc-legend-item"><div class="rc-dot" style="background:var(--accent);"></div>Tatsächlich</div>
        </div>
      </div>
      ${regionRows}
    </div>`;

  const noteHtml = `
    <div class="etf-note">
      ℹ️ Empfehlungen basieren auf deiner Wunsch-Allokation und Dividendenpräferenz.
      Alle Angaben (TER, Renditen, Zusammensetzungen) sind Näherungswerte — prüfe die aktuellen Factsheets der ETFs vor dem Kauf. Keine Anlageberatung.
    </div>`;

  document.getElementById('etfOutput').innerHTML = cardsHtml + summaryHtml + compareHtml + noteHtml;
}

export function renderETFEmpty(message) {
  document.getElementById('etfOutput').innerHTML = `
    <div class="etf-empty">
      <div class="empty-icon">📊</div>
      <p>${message}</p>
    </div>`;
}
