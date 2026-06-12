import { setupBindings } from './bindings.js';
import { refresh } from './controllers/simulation-controller.js';
import { runRecommendation } from './controllers/etf-controller.js';
import { renderStages } from './ui/simulation-view.js';
import { buildPickerGroups, renderRegionList } from './etf/region-picker.js';
import { updateSimpleAlloc } from './etf/simple-mode.js';
import { initCareerFromJob } from './controllers/career-controller.js';
import { renderBudget } from './ui/budget-view.js';

setupBindings();
renderStages();
buildPickerGroups();
renderRegionList();
updateSimpleAlloc();
refresh();
runRecommendation();
initCareerFromJob('fiae');
renderBudget();
