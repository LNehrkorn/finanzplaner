# Graph Report - finanzplaner  (2026-06-17)

## Corpus Check
- 86 files · ~52,440 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 804 nodes · 1264 edges · 64 communities (49 shown, 15 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3d060689`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- [[_COMMUNITY_Legacy Monolith (app.js)|Legacy Monolith (app.js)]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Legacy ETF Module (etf.js)|Legacy ETF Module (etf.js)]]
- [[_COMMUNITY_ETF Recommendation Engine|ETF Recommendation Engine]]
- [[_COMMUNITY_Simulation Controller|Simulation Controller]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Dev Server Config|Dev Server Config]]
- [[_COMMUNITY_Project Permissions|Project Permissions]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Graphify Instructions|Graphify Instructions]]
- [[_COMMUNITY_App Shell (HTML)|App Shell (HTML)]]
- [[_COMMUNITY_Launch Config|Launch Config]]
- [[_COMMUNITY_Settings Config|Settings Config]]
- [[_COMMUNITY_Community 16|Community 16]]
- [[_COMMUNITY_Community 17|Community 17]]
- [[_COMMUNITY_Community 18|Community 18]]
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
- [[_COMMUNITY_Community 41|Community 41]]
- [[_COMMUNITY_Community 42|Community 42]]
- [[_COMMUNITY_Community 43|Community 43]]
- [[_COMMUNITY_Community 44|Community 44]]
- [[_COMMUNITY_Community 45|Community 45]]
- [[_COMMUNITY_Community 46|Community 46]]
- [[_COMMUNITY_Community 47|Community 47]]
- [[_COMMUNITY_Community 48|Community 48]]
- [[_COMMUNITY_Community 49|Community 49]]
- [[_COMMUNITY_Community 50|Community 50]]
- [[_COMMUNITY_Community 51|Community 51]]
- [[_COMMUNITY_Community 52|Community 52]]
- [[_COMMUNITY_Community 53|Community 53]]
- [[_COMMUNITY_Community 54|Community 54]]
- [[_COMMUNITY_Community 55|Community 55]]
- [[_COMMUNITY_Community 56|Community 56]]
- [[_COMMUNITY_Community 57|Community 57]]
- [[_COMMUNITY_Community 60|Community 60]]
- [[_COMMUNITY_Community 62|Community 62]]
- [[_COMMUNITY_Community 63|Community 63]]
- [[_COMMUNITY_Community 65|Community 65]]
- [[_COMMUNITY_Community 67|Community 67]]
- [[_COMMUNITY_Community 68|Community 68]]

## God Nodes (most connected - your core abstractions)
1. `SimulationServiceTest` - 27 edges
2. `base()` - 27 edges
3. `useApp()` - 21 edges
4. `fmt()` - 19 edges
5. `compilerOptions` - 19 edges
6. `Long` - 16 edges
7. `WithdrawalServiceTest` - 16 edges
8. `getJson()` - 13 edges
9. `sendJson()` - 13 edges
10. `EtfService` - 12 edges

## Surprising Connections (you probably didn't know these)
- `grossToNetDetail()` --calls--> `sendJson()`  [INFERRED]
  frontend/src/features/career/api/index.ts → frontend/src/lib/api-client.ts
- `calcSimulation()` --calls--> `sendJson()`  [INFERRED]
  frontend/src/features/simulation/api/index.ts → frontend/src/lib/api-client.ts
- `Shell()` --calls--> `useApp()`  [EXTRACTED]
  frontend/src/app/app.tsx → frontend/src/app/provider.tsx
- `Feature` --references--> `TabId`  [EXTRACTED]
  frontend/src/features/home/components/home-page.tsx → frontend/src/app/provider.tsx
- `Tool` --references--> `TabId`  [EXTRACTED]
  frontend/src/features/home/components/tool-card.tsx → frontend/src/app/provider.tsx

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Simulation Refresh Cycle: State → Calc → UI** — state_simulation_state_s, simulation_calculator_calc, controllers_simulation_controller_refresh, ui_charts_renderchart, ui_milestones_rendermilestones, ui_simulation_view_updatestats [INFERRED 0.95]
- **ETF Recommendation Cycle: State → Engine → Renderer** — state_etf_state_e, etf_engine_computerecommendation, controllers_etf_controller_runrecommendation, etf_renderer_renderetfoutput, data_etf_database_etf_db [INFERRED 0.95]
- **Region Allocation System: Data + State + Picker + Engine** — data_region_data_region_groups, data_region_data_region_by_key, state_etf_state_e, etf_region_picker_renderregionlist, etf_engine_buildtarget [INFERRED 0.85]

## Communities (64 total, 15 thin omitted)

### Community 1 - "Community 1"
Cohesion: 0.05
Nodes (54): calcWithdrawal(), fetchDefaults(), fetchDisplayRegions(), fetchEtfBounds(), fetchEtfCatalog(), fetchEtfPlans(), fetchJobs(), fetchPortfolio() (+46 more)

### Community 2 - "Legacy ETF Module (etf.js)"
Cohesion: 0.29
Nodes (6): Antwortregeln (immer einhalten), graphify, Laufende Projekte, Nutzer, Persönlicher Kontext, Tech-Stack & Tools

### Community 3 - "ETF Recommendation Engine"
Cohesion: 0.15
Nodes (10): coverageTone(), DEFAULTS, edgeLabel(), IncomePillar(), Params, Segment, Tone, tooltipStyle (+2 more)

### Community 5 - "Community 5"
Cohesion: 0.05
Nodes (44): grossToNetDetail(), AppProvider(), AppState, BudgetItem, BudgetState, CareerFounding, CareerStage, CareerState (+36 more)

### Community 6 - "Community 6"
Cohesion: 0.22
Nodes (8): Accessibility & Inclusion, Anti-references, Brand Personality, Design Principles, Product, Product Purpose, Register, Users

### Community 7 - "Community 7"
Cohesion: 0.13
Nodes (25): Candle, clamp(), Ctx2D, grid(), makeCandles(), makeData(), makeSeries(), MarketCanvas() (+17 more)

### Community 8 - "Community 8"
Cohesion: 0.09
Nodes (22): dependencies, react, react-dom, react-simple-maps, recharts, world-atlas, devDependencies, @types/node (+14 more)

### Community 11 - "Community 11"
Cohesion: 0.09
Nodes (21): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleDetection (+13 more)

### Community 16 - "Community 16"
Cohesion: 0.10
Nodes (16): DEFAULT_STOCK_PLAN, FLOW_ICONS, FLOW_PRESETS, GOAL_ICONS, GOAL_META, GOAL_PRESETS, SimulationTab(), tooltipStyle (+8 more)

### Community 17 - "Community 17"
Cohesion: 0.15
Nodes (13): DisplayRegion, Double, Etf, EtfBounds, EtfPlan, List, Map, Recommendation (+5 more)

### Community 19 - "Community 19"
Cohesion: 0.21
Nodes (10): Double, Int, List, Long, SimulationInput, SimulationResult, DoubleArray, Long (+2 more)

### Community 20 - "Community 20"
Cohesion: 0.06
Nodes (60): App(), FLUID_TABS, Shell(), TABS, TabId, useApp(), CareerTab(), DetailSidebar() (+52 more)

### Community 21 - "Community 21"
Cohesion: 0.21
Nodes (7): Int, List, Portfolio, PortfolioSimResult, CalendarMonth, Holding, PortfolioService

### Community 23 - "Community 23"
Cohesion: 0.15
Nodes (9): DepotTab(), tooltipStyle, Collapsible(), RiskDots(), Stat(), Etf, Holding, MONTH_NAMES (+1 more)

### Community 24 - "Community 24"
Cohesion: 0.15
Nodes (9): DisplayRegion, Etf, EtfBounds, List, Recommendation, RecommendationRequest, RegionGroup, ResolvedPlan (+1 more)

### Community 25 - "Community 25"
Cohesion: 0.27
Nodes (8): Double, Int, Job, List, NetBreakdown, NetDetailRequest, String, CareerService

### Community 26 - "Community 26"
Cohesion: 0.29
Nodes (7): DisplayRegion, List, Map, RegionGroup, String, Region, RegionRepository

### Community 27 - "Community 27"
Cohesion: 0.20
Nodes (9): Akzeptanzkriterien, Berechnungslogik, Datenmodell-Vorschlag, Fachliche Anforderungen, Feature-Prompt: Mitarbeiteraktien (Employee Stock), Kontext, Offene Annahmen, die vor Umsetzung zu klären sind, UI/UX-Integration (+1 more)

### Community 28 - "Community 28"
Cohesion: 0.25
Nodes (5): Portfolio, PortfolioSimResult, PortfolioController, PortfolioSimRequest, PortfolioWriteDto

### Community 29 - "Community 29"
Cohesion: 0.39
Nodes (5): Etf, List, Map, String, EtfRepository

### Community 30 - "Community 30"
Cohesion: 0.18
Nodes (7): Job, List, NetBreakdown, NetDetailRequest, CareerController, NetRequest, NetResponse

### Community 31 - "Community 31"
Cohesion: 0.29
Nodes (6): API, Features, Finanzplaner, Starten (Entwicklung), Struktur, Tests

### Community 32 - "Community 32"
Cohesion: 0.17
Nodes (8): ApplicationArguments, ApplicationRunner, Int, WithdrawalInput, WithdrawalResult, PortfolioMigrationRunner, Path, WithdrawalService

### Community 33 - "Community 33"
Cohesion: 0.33
Nodes (4): Array, String, FinanzplanerApplication, main()

### Community 34 - "Community 34"
Cohesion: 0.25
Nodes (7): EtfAllocation, EtfBounds, Recommendation, RecommendationRequest, RegionWeight, ResolvedPlan, SimpleAlloc

### Community 36 - "Community 36"
Cohesion: 0.33
Nodes (3): Portfolio, Path, PortfolioRepository

### Community 41 - "Community 41"
Cohesion: 0.40
Nodes (3): SimulationInput, SimulationResult, SimulationController

### Community 42 - "Community 42"
Cohesion: 0.40
Nodes (3): WithdrawalInput, WithdrawalResult, WithdrawalController

### Community 43 - "Community 43"
Cohesion: 0.20
Nodes (7): CalendarMonth, CalendarPayout, HoldingWriteDto, PortfolioRow, PortfolioSimRequest, PortfolioSimResult, PortfolioWriteDto

### Community 44 - "Community 44"
Cohesion: 0.33
Nodes (5): GoalProgress, SimBandPoint, SimulationInput, SimulationResult, SimulationRow

### Community 45 - "Community 45"
Cohesion: 0.60
Nodes (3): Job, List, CareerRepository

### Community 46 - "Community 46"
Cohesion: 0.60
Nodes (3): EtfPlan, List, EtfPlanRepository

### Community 47 - "Community 47"
Cohesion: 0.40
Nodes (3): WebConfig, CorsRegistry, WebMvcConfigurer

### Community 49 - "Community 49"
Cohesion: 0.50
Nodes (3): Int, Job, JobLevel

### Community 50 - "Community 50"
Cohesion: 0.50
Nodes (3): WithdrawalInput, WithdrawalResult, WithdrawalRow

### Community 51 - "Community 51"
Cohesion: 0.50
Nodes (3): Etf, EtfPlan, PlanPosition

### Community 52 - "Community 52"
Cohesion: 0.50
Nodes (3): DisplayRegion, Region, RegionGroup

### Community 53 - "Community 53"
Cohesion: 0.40
Nodes (4): EmployeeStockPlan, Goal, SpecialFlow, Stage

### Community 54 - "Community 54"
Cohesion: 0.40
Nodes (4): NetBreakdown, NetDetailRequest, NetRequest, NetResponse

### Community 56 - "Community 56"
Cohesion: 0.25
Nodes (4): AppUserJpaRepository, PortfolioJpaRepository, PortfolioStorageService, PortfolioStorageServiceTest

### Community 57 - "Community 57"
Cohesion: 0.22
Nodes (6): calcSimulation(), NumField(), SCEN_COLORS, Scenario, ScenarioCompare(), SimulationResult

### Community 60 - "Community 60"
Cohesion: 0.17
Nodes (11): Akzeptanzkriterien, Phase 1 — Layout-/Design-Konsistenz (risikoarm, zuerst), Phase 2 — Backend: MySQL + JPA + Flyway einziehen, Phase 3 — Backend: Persistenz umstellen, Phase 4 — Frontend: bulletproof-react aufräumen & Server-State, Phase 5 — Auth/Multi-User (optional, klar abgegrenzt), Phase 6 — README & Doku angleichen, Projekt-Verbesserungs-Prompt: Finext — MySQL-Persistenz, saubere Architektur, Layout-Konsistenz (+3 more)

### Community 62 - "Community 62"
Cohesion: 0.10
Nodes (29): AppUser, AppUser, Boolean, List, Long, String, Boolean, CareerStateEntity (+21 more)

### Community 63 - "Community 63"
Cohesion: 0.07
Nodes (22): AppUserJpaRepository, AppUser, Boolean, Portfolio, AppUserJpaRepository, PortfolioJpaRepository, EtfCatalogJpaRepository, PersistenceMappingTest (+14 more)

### Community 65 - "Community 65"
Cohesion: 0.20
Nodes (12): CareerSummary(), BreakdownChart(), Milestones(), PortfolioChart(), PortfolioTooltip(), useChartData(), WealthChart(), IncomeOverview() (+4 more)

### Community 67 - "Community 67"
Cohesion: 0.29
Nodes (6): Check(), NumFieldProps, RangeField(), RangeFieldProps, Toggle(), ToggleProps

### Community 68 - "Community 68"
Cohesion: 0.40
Nodes (4): CareerStateEntity, CashflowProfileEntity, NetCalcEntity, ScenarioEntity

## Knowledge Gaps
- **261 isolated node(s):** `version`, `configurations`, `allow`, `holdings`, `Array` (+256 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `useApp()` connect `Community 20` to `Community 16`, `Community 1`, `Community 5`?**
  _High betweenness centrality (0.008) - this node is a cross-community bridge._
- **Why does `fmt()` connect `Community 65` to `ETF Recommendation Engine`, `Community 5`, `Community 16`, `Community 23`, `Community 57`?**
  _High betweenness centrality (0.003) - this node is a cross-community bridge._
- **Why does `IconArrowRight()` connect `Community 20` to `Community 16`, `Community 5`?**
  _High betweenness centrality (0.002) - this node is a cross-community bridge._
- **What connects `version`, `configurations`, `allow` to the rest of the system?**
  _262 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.052313883299798795 - nodes in this community are weakly interconnected._
- **Should `Community 5` be split into smaller, more focused modules?**
  _Cohesion score 0.050505050505050504 - nodes in this community are weakly interconnected._
- **Should `Community 7` be split into smaller, more focused modules?**
  _Cohesion score 0.13054187192118227 - nodes in this community are weakly interconnected._