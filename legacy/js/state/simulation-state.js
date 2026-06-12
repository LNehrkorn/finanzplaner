export const S = {
  netSalary: 3000,
  savingsRate: 600,
  years: 25,
  etfAmount: 400,
  tgAmount: 200,
  hasTg: false,
  hasCap: false,
  tgCap: 9000,
  afterCap: 'etf',
  etfReturn: 7,
  tgRate: 3,
  type: 'thes',
  divYield: 2.0,
  reinv: 'full',
  reinvRatio: 50,
  divThresh: false,
  divThreshMode: 'full',
  divThreshAmt: 600,
  hasTargetWealth: false,
  targetWealth: 500000,
  stages: [],
  taxEnabled: false,
  usePauschbetrag: true,
  pauschbetrag: 1000,
};

let _counter = 0;
export function nextStageId() { return ++_counter; }
