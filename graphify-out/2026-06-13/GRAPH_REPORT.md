# Graph Report - finanzplaner  (2026-06-12)

## Corpus Check
- 48 files · ~19,556 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 372 nodes · 578 edges · 37 communities (25 shown, 12 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 13 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ea550518`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- [[_COMMUNITY_Legacy Monolith (app.js)|Legacy Monolith (app.js)]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Legacy ETF Module (etf.js)|Legacy ETF Module (etf.js)]]
- [[_COMMUNITY_ETF Recommendation Engine|ETF Recommendation Engine]]
- [[_COMMUNITY_Simulation Controller|Simulation Controller]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Dev Server Config|Dev Server Config]]
- [[_COMMUNITY_Project Permissions|Project Permissions]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Graphify Instructions|Graphify Instructions]]
- [[_COMMUNITY_App Shell (HTML)|App Shell (HTML)]]
- [[_COMMUNITY_Launch Config|Launch Config]]
- [[_COMMUNITY_Settings Config|Settings Config]]
- [[_COMMUNITY_Community 17|Community 17]]
- [[_COMMUNITY_Community 19|Community 19]]
- [[_COMMUNITY_Community 20|Community 20]]
- [[_COMMUNITY_Community 21|Community 21]]
- [[_COMMUNITY_Community 22|Community 22]]
- [[_COMMUNITY_Community 23|Community 23]]
- [[_COMMUNITY_Community 24|Community 24]]
- [[_COMMUNITY_Community 25|Community 25]]
- [[_COMMUNITY_Community 26|Community 26]]
- [[_COMMUNITY_Community 27|Community 27]]
- [[_COMMUNITY_Community 28|Community 28]]
- [[_COMMUNITY_Community 29|Community 29]]
- [[_COMMUNITY_Community 30|Community 30]]
- [[_COMMUNITY_Community 31|Community 31]]
- [[_COMMUNITY_Community 32|Community 32]]
- [[_COMMUNITY_Community 33|Community 33]]
- [[_COMMUNITY_Community 34|Community 34]]
- [[_COMMUNITY_Community 35|Community 35]]
- [[_COMMUNITY_Community 36|Community 36]]
- [[_COMMUNITY_Community 37|Community 37]]
- [[_COMMUNITY_Community 38|Community 38]]

## God Nodes (most connected - your core abstractions)
1. `base()` - 22 edges
2. `compilerOptions` - 18 edges
3. `useApp()` - 16 edges
4. `getJson()` - 13 edges
5. `sendJson()` - 10 edges
6. `fmt()` - 10 edges
7. `EtfController` - 7 edges
8. `RegionData` - 7 edges
9. `EtfDatabase` - 6 edges
10. `PortfolioService` - 6 edges

## Surprising Connections (you probably didn't know these)
- `DetailSidebar()` --calls--> `useApp()`  [EXTRACTED]
  frontend/src/features/etf/components/etf-tab.tsx → frontend/src/app/provider.tsx
- `DivPrefPanel()` --calls--> `useApp()`  [EXTRACTED]
  frontend/src/features/etf/components/etf-tab.tsx → frontend/src/app/provider.tsx
- `SimpleSidebar()` --calls--> `useApp()`  [EXTRACTED]
  frontend/src/features/etf/components/etf-tab.tsx → frontend/src/app/provider.tsx
- `Shell()` --calls--> `useApp()`  [EXTRACTED]
  frontend/src/app/app.tsx → frontend/src/app/provider.tsx
- `CashflowTab()` --calls--> `useApp()`  [EXTRACTED]
  frontend/src/features/cashflow/components/cashflow-tab.tsx → frontend/src/app/provider.tsx

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Simulation Refresh Cycle: State → Calc → UI** — state_simulation_state_s, simulation_calculator_calc, controllers_simulation_controller_refresh, ui_charts_renderchart, ui_milestones_rendermilestones, ui_simulation_view_updatestats [INFERRED 0.95]
- **ETF Recommendation Cycle: State → Engine → Renderer** — state_etf_state_e, etf_engine_computerecommendation, controllers_etf_controller_runrecommendation, etf_renderer_renderetfoutput, data_etf_database_etf_db [INFERRED 0.95]
- **Region Allocation System: Data + State + Picker + Engine** — data_region_data_region_groups, data_region_data_region_by_key, state_etf_state_e, etf_region_picker_renderregionlist, etf_engine_buildtarget [INFERRED 0.85]

## Communities (37 total, 12 thin omitted)

### Community 1 - "Community 1"
Cohesion: 0.07
Nodes (40): calcSimulation(), fetchDefaults(), fetchDisplayRegions(), fetchEtfBounds(), fetchEtfCatalog(), fetchEtfPlans(), fetchJobs(), fetchPortfolio() (+32 more)

### Community 2 - "Legacy ETF Module (etf.js)"
Cohesion: 0.29
Nodes (6): Antwortregeln (immer einhalten), graphify, Laufende Projekte, Nutzer, Persönlicher Kontext, Tech-Stack & Tools

### Community 3 - "ETF Recommendation Engine"
Cohesion: 0.10
Nodes (24): CareerSummary(), DepotTab(), tooltipStyle, Check(), NumField(), NumFieldProps, RangeField(), RangeFieldProps (+16 more)

### Community 5 - "Community 5"
Cohesion: 0.11
Nodes (20): AppProvider(), AppState, BudgetItem, BudgetState, CareerState, clampDividend(), clampReturn(), Ctx (+12 more)

### Community 8 - "Community 8"
Cohesion: 0.10
Nodes (19): dependencies, react, react-dom, recharts, devDependencies, @types/node, @types/react, @types/react-dom (+11 more)

### Community 11 - "Community 11"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleDetection (+12 more)

### Community 17 - "Community 17"
Cohesion: 0.15
Nodes (9): Etf, EtfBounds, List, Recommendation, RecommendationRequest, ResolvedPlan, EtfController, RegionData (+1 more)

### Community 19 - "Community 19"
Cohesion: 0.26
Nodes (9): Double, Etf, List, Map, Recommendation, RecommendationRequest, String, DoubleArray (+1 more)

### Community 20 - "Community 20"
Cohesion: 0.13
Nodes (32): App(), Shell(), TABS, useApp(), CareerTab(), EtfTab(), FEATURES, HomePage() (+24 more)

### Community 21 - "Community 21"
Cohesion: 0.18
Nodes (8): Int, List, Portfolio, PortfolioSimResult, CalendarMonth, Holding, Path, PortfolioService

### Community 22 - "Community 22"
Cohesion: 0.18
Nodes (10): Etf, EtfAllocation, EtfBounds, EtfPlan, PlanPosition, Recommendation, RecommendationRequest, RegionWeight (+2 more)

### Community 23 - "Community 23"
Cohesion: 0.31
Nodes (5): Double, Int, SimulationInput, SimulationResult, SimulationCalculator

### Community 24 - "Community 24"
Cohesion: 0.32
Nodes (5): List, CareerController, NetRequest, NetResponse, Job

### Community 25 - "Community 25"
Cohesion: 0.32
Nodes (6): Double, Int, List, CareerData, Job, JobLevel

### Community 26 - "Community 26"
Cohesion: 0.25
Nodes (6): Etf, EtfBounds, List, Map, String, EtfDatabase

### Community 27 - "Community 27"
Cohesion: 0.36
Nodes (7): List, Map, String, DisplayRegion, Region, RegionData, RegionGroup

### Community 28 - "Community 28"
Cohesion: 0.29
Nodes (4): Portfolio, PortfolioSimResult, PortfolioController, PortfolioSimRequest

### Community 29 - "Community 29"
Cohesion: 0.25
Nodes (7): CalendarMonth, CalendarPayout, Holding, Portfolio, PortfolioRow, PortfolioSimRequest, PortfolioSimResult

### Community 31 - "Community 31"
Cohesion: 0.29
Nodes (6): API, Features, Finanzplaner, Starten (Entwicklung), Struktur, Tests

### Community 33 - "Community 33"
Cohesion: 0.33
Nodes (4): Array, String, FinanzplanerApplication, main()

### Community 34 - "Community 34"
Cohesion: 0.40
Nodes (4): List, ResolvedPlan, EtfPlans, EtfPlan

### Community 35 - "Community 35"
Cohesion: 0.40
Nodes (3): SimulationInput, SimulationResult, SimulationController

### Community 37 - "Community 37"
Cohesion: 0.40
Nodes (4): SimulationInput, SimulationResult, SimulationRow, Stage

## Knowledge Gaps
- **133 isolated node(s):** `version`, `configurations`, `allow`, `holdings`, `Array` (+128 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `useApp()` connect `Community 20` to `Community 1`, `ETF Recommendation Engine`, `Community 5`?**
  _High betweenness centrality (0.006) - this node is a cross-community bridge._
- **Why does `fmt()` connect `ETF Recommendation Engine` to `Community 1`, `Community 20`?**
  _High betweenness centrality (0.002) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `getJson()` (e.g. with `fetchDefaults()` and `fetchDisplayRegions()`) actually correct?**
  _`getJson()` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Are the 5 inferred relationships involving `sendJson()` (e.g. with `calcSimulation()` and `grossToNet()`) actually correct?**
  _`sendJson()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `version`, `configurations`, `allow` to the rest of the system?**
  _134 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.07239819004524888 - nodes in this community are weakly interconnected._
- **Should `ETF Recommendation Engine` be split into smaller, more focused modules?**
  _Cohesion score 0.10160427807486631 - nodes in this community are weakly interconnected._