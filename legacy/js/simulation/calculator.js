import { S } from '../state/simulation-state.js';

function baseReinv(div) {
  if (S.reinv === 'full')    return div;
  if (S.reinv === 'partial') return div * S.reinvRatio / 100;
  return 0;
}

export function calc() {
  const chartMonths = S.years * 12;
  const runMonths   = Math.max(chartMonths, 100 * 12);
  const sortedStages = [...S.stages].sort((a, b) => a.year - b.year);

  const totalAnnualReturn = S.etfReturn / 100;
  const priceReturn = S.type === 'dist'
    ? Math.max(0, totalAnnualReturn - S.divYield / 100)
    : totalAnnualReturn;
  const mEtfPrice = Math.pow(1 + priceReturn, 1 / 12) - 1;
  const mTg       = Math.pow(1 + S.tgRate / 100, 1 / 12) - 1;
  const mDivRate  = S.divYield / 100 / 12;

  const divGoalAmt = S.divThreshMode === 'sparrate' ? S.savingsRate : S.divThreshAmt;

  const TAX_RATE = 0.26375; // 25% Abgeltungssteuer + 5,5% Soli

  let etfVal = 0, tgVal = 0, invested = 0, divTotal = 0, withdrawn = 0, taxPaidTotal = 0;
  let lastMonthlyDiv = 0, lastMonthlyDivNet = 0;
  let yearlyPauschRemaining = S.taxEnabled && S.usePauschbetrag ? S.pauschbetrag : 0;
  const rows = [{ yr: 0, etf: 0, tg: 0, inv: 0, div: 0, withdrawn: 0, taxPaid: 0, lastMonthlyDiv: 0, lastMonthlyDivNet: 0, tot: 0 }];

  let tgCapMonth = null, divGoalMonth = null, targetWealthMonth = null;

  for (let m = 1; m <= runMonths; m++) {
    // Reset Sparer-Pauschbetrag at start of each simulated year
    if (m > 1 && (m - 1) % 12 === 0 && S.taxEnabled && S.usePauschbetrag) {
      yearlyPauschRemaining = S.pauschbetrag;
    }
    const yearsDone = Math.floor((m - 1) / 12);
    let ec = S.etfAmount;
    let tc = S.hasTg ? S.tgAmount : 0;
    for (const st of sortedStages) {
      if (yearsDone >= st.year) { ec = st.etfAmount; tc = S.hasTg ? st.tgAmount : 0; }
      else break;
    }

    if (S.hasTg && S.hasCap && tgVal >= S.tgCap) {
      if (S.afterCap === 'etf') ec += tc;
      tc = 0;
    }

    etfVal = etfVal * (1 + mEtfPrice) + ec;

    if (S.type === 'dist') {
      const div = etfVal * mDivRate;
      divTotal += div;
      lastMonthlyDiv = div;

      // Tax calculation
      let taxOnDiv = 0;
      if (S.taxEnabled) {
        const pauschApplied = Math.min(div, yearlyPauschRemaining);
        yearlyPauschRemaining -= pauschApplied;
        const taxable = div - pauschApplied;
        taxOnDiv = taxable * TAX_RATE;
        taxPaidTotal += taxOnDiv;
      }
      const netDiv = div - taxOnDiv;
      lastMonthlyDivNet = netDiv;

      let reinvested = 0;
      if (S.divThresh) {
        if (S.divThreshMode === 'full') {
          if (netDiv >= S.divThreshAmt) { withdrawn += netDiv; }
          else { reinvested = baseReinv(netDiv); withdrawn += netDiv - reinvested; }
        } else {
          if (netDiv >= S.savingsRate) { reinvested = S.savingsRate; withdrawn += netDiv - S.savingsRate; }
          else { reinvested = baseReinv(netDiv); withdrawn += netDiv - reinvested; }
        }
      } else {
        reinvested = baseReinv(netDiv);
        withdrawn += netDiv - reinvested;
      }
      etfVal += reinvested;
    }

    tgVal    = tgVal * (1 + mTg) + tc;
    invested += ec + tc;

    if (S.hasTg && S.hasCap && tgCapMonth === null && tgVal >= S.tgCap) tgCapMonth = m;
    if (S.type === 'dist' && S.divThresh && divGoalMonth === null && etfVal * mDivRate >= divGoalAmt) divGoalMonth = m;
    if (S.hasTargetWealth && targetWealthMonth === null && etfVal + tgVal >= S.targetWealth) targetWealthMonth = m;

    if (m <= chartMonths && m % 12 === 0)
      rows.push({ yr: m / 12, etf: etfVal, tg: tgVal, inv: invested, div: divTotal, withdrawn, taxPaid: taxPaidTotal, lastMonthlyDiv, lastMonthlyDivNet, tot: etfVal + tgVal });

    if (m > chartMonths) {
      const allDone =
        (!S.hasTg || !S.hasCap || tgCapMonth !== null) &&
        (!(S.type === 'dist' && S.divThresh) || divGoalMonth !== null) &&
        (!S.hasTargetWealth || targetWealthMonth !== null);
      if (allDone) break;
    }
  }

  if (rows.length > 0) {
    rows[rows.length - 1].lastMonthlyDiv    = lastMonthlyDiv;
    rows[rows.length - 1].lastMonthlyDivNet = lastMonthlyDivNet;
  }
  return { rows, tgCapMonth, divGoalMonth, targetWealthMonth };
}
