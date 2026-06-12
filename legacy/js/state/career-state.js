export const C = {
  jobKey: 'fiae',
  stages: [],
  defaultSavingsPct: 20,
  etfPct: 80,
};

let _cCounter = 0;
export function nextCareerStageId() { return ++_cCounter; }
