# Graph Report - finanzplaner  (2026-06-12)

## Corpus Check
- 29 files · ~11,972 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 144 nodes · 425 edges · 17 communities (10 shown, 7 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 7 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Legacy Monolith (app.js)|Legacy Monolith (app.js)]]
- [[_COMMUNITY_Region Picker UI|Region Picker UI]]
- [[_COMMUNITY_Legacy ETF Module (etf.js)|Legacy ETF Module (etf.js)]]
- [[_COMMUNITY_ETF Recommendation Engine|ETF Recommendation Engine]]
- [[_COMMUNITY_Simulation Controller|Simulation Controller]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Chart Rendering|Chart Rendering]]
- [[_COMMUNITY_Simulation View & Formatter|Simulation View & Formatter]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Dev Server Config|Dev Server Config]]
- [[_COMMUNITY_Project Permissions|Project Permissions]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Graphify Instructions|Graphify Instructions]]
- [[_COMMUNITY_App Shell (HTML)|App Shell (HTML)]]
- [[_COMMUNITY_Launch Config|Launch Config]]
- [[_COMMUNITY_Settings Config|Settings Config]]
- [[_COMMUNITY_Community 16|Community 16]]

## God Nodes (most connected - your core abstractions)
1. `setupBindings()` - 31 edges
2. `S` - 29 edges
3. `refresh()` - 23 edges
4. `E` - 19 edges
5. `fmt()` - 15 edges
6. `renderBudget()` - 11 edges
7. `computeRecommendation()` - 9 edges
8. `renderRegionList()` - 9 edges
9. `renderStages()` - 9 edges
10. `runRecommendation()` - 8 edges

## Surprising Connections (you probably didn't know these)
- `Two-Tab Single Page App Architecture` --rationale_for--> `switchTab()`  [INFERRED]
  index.html → js/ui/tabs.js
- `ETF Recommendation Pipeline` --conceptually_related_to--> `renderETFOutput()`  [INFERRED]
  js/etf/engine.js → js/etf/renderer.js
- `normalizeRegions()` --semantically_similar_to--> `normalizeSimple()`  [INFERRED] [semantically similar]
  js/etf/region-picker.js → js/etf/simple-mode.js
- `Simulation Calculation Pipeline` --conceptually_related_to--> `calc()`  [INFERRED]
  js/controllers/simulation-controller.js → js/simulation/calculator.js
- `setupBindings()` --calls--> `runRecommendation()`  [EXTRACTED]
  js/bindings.js → js/controllers/etf-controller.js

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Simulation Refresh Cycle: State → Calc → UI** — state_simulation_state_s, simulation_calculator_calc, controllers_simulation_controller_refresh, ui_charts_renderchart, ui_milestones_rendermilestones, ui_simulation_view_updatestats [INFERRED 0.95]
- **ETF Recommendation Cycle: State → Engine → Renderer** — state_etf_state_e, etf_engine_computerecommendation, controllers_etf_controller_runrecommendation, etf_renderer_renderetfoutput, data_etf_database_etf_db [INFERRED 0.95]
- **Region Allocation System: Data + State + Picker + Engine** — data_region_data_region_groups, data_region_data_region_by_key, state_etf_state_e, etf_region_picker_renderregionlist, etf_engine_buildtarget [INFERRED 0.85]

## Communities (17 total, 7 thin omitted)

### Community 1 - "Region Picker UI"
Cohesion: 0.38
Nodes (9): addRegion(), closeRegionPicker(), removeRegion(), renderRegionList(), toggleRegionPicker(), updatePickerDisabled(), updateRegionPct(), updateRegionTotalBar() (+1 more)

### Community 2 - "Legacy ETF Module (etf.js)"
Cohesion: 0.29
Nodes (6): Antwortregeln (immer einhalten), graphify, Laufende Projekte, Nutzer, Persönlicher Kontext, Tech-Stack & Tools

### Community 3 - "ETF Recommendation Engine"
Cohesion: 0.46
Nodes (6): ETF Recommendation Pipeline, ETF_DB, buildTarget(), computeRecommendation(), optimizeWeights(), scoreETF()

### Community 4 - "Simulation Controller"
Cohesion: 0.20
Nodes (25): Simulation Calculation Pipeline, transferToSim(), refresh(), setAfterCap(), setReinv(), setTgCapMonths(), setThreshMode(), setType() (+17 more)

### Community 5 - "Community 5"
Cohesion: 0.15
Nodes (18): Two-Tab Single Page App Architecture, addExpense(), addIncome(), removeExpense(), removeIncome(), transferSavingsToSim(), updateItem(), B (+10 more)

### Community 6 - "Chart Rendering"
Cohesion: 0.29
Nodes (10): renderBreakdownChart(), renderCharts — Chart Rendering Dispatcher, renderCharts(), renderWealthChart(), sharedScaleOpts, sharedTooltipOpts, stageLinesPlugin, updateHints() (+2 more)

### Community 7 - "Simulation View & Formatter"
Cohesion: 0.25
Nodes (12): addCareerStage(), initCareerFromJob(), removeCareerStage(), updateCareerInfoBar(), updateCareerStage(), GROSS_NET_TABLE, grossToNet(), JOBS (+4 more)

### Community 8 - "Community 8"
Cohesion: 0.57
Nodes (4): runRecommendation(), setEtfMode(), renderETFEmpty(), renderETFOutput()

### Community 11 - "Community 11"
Cohesion: 0.38
Nodes (6): DISPLAY_MAP, DISPLAY_REGIONS, REGION_BY_KEY, REGION_GROUPS, buildPickerGroups(), filterRegionPicker()

### Community 16 - "Community 16"
Cohesion: 0.67
Nodes (4): normalizeRegions(), normalizeSimple(), updateSimpleAlloc(), E

## Knowledge Gaps
- **18 isolated node(s):** `version`, `configurations`, `allow`, `GROSS_NET_TABLE`, `CAT_COLORS` (+13 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `S` connect `Simulation Controller` to `Community 5`, `Chart Rendering`, `Simulation View & Formatter`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Why does `E` connect `Community 16` to `Region Picker UI`, `ETF Recommendation Engine`, `Simulation Controller`, `Community 5`, `Community 8`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Why does `refresh()` connect `Simulation Controller` to `Community 8`, `Community 5`, `Chart Rendering`, `Simulation View & Formatter`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **What connects `version`, `configurations`, `allow` to the rest of the system?**
  _19 weakly-connected nodes found - possible documentation gaps or missing edges._