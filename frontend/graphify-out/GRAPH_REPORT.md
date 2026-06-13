# Graph Report - frontend  (2026-06-13)

## Corpus Check
- 29 files · ~16,644 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 239 nodes · 486 edges · 9 communities
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 13 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0c436531`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 8|Community 8]]

## God Nodes (most connected - your core abstractions)
1. `base()` - 22 edges
2. `compilerOptions` - 19 edges
3. `useApp()` - 16 edges
4. `getJson()` - 13 edges
5. `sendJson()` - 10 edges
6. `fmt()` - 10 edges
7. `TabId` - 5 edges
8. `AnimatedNumber()` - 5 edges
9. `IconWallet()` - 5 edges
10. `IconArrowRight()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `CareerSummary()` --calls--> `fmt()`  [EXTRACTED]
  src/features/career/components/career-tab.tsx → src/utils/format.ts
- `Shell()` --calls--> `useApp()`  [EXTRACTED]
  src/app/app.tsx → src/app/provider.tsx
- `Feature` --references--> `TabId`  [EXTRACTED]
  src/features/home/components/home-page.tsx → src/app/provider.tsx
- `CareerTab()` --calls--> `useApp()`  [EXTRACTED]
  src/features/career/components/career-tab.tsx → src/app/provider.tsx
- `CashflowTab()` --calls--> `useApp()`  [EXTRACTED]
  src/features/cashflow/components/cashflow-tab.tsx → src/app/provider.tsx

## Import Cycles
- None detected.

## Communities (9 total, 0 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.09
Nodes (33): calcSimulation(), fetchDefaults(), fetchDisplayRegions(), fetchEtfBounds(), fetchEtfCatalog(), fetchEtfPlans(), fetchJobs(), fetchPortfolio() (+25 more)

### Community 1 - "Community 1"
Cohesion: 0.08
Nodes (40): App(), TABS, TabId, Feature, FEATURES, HomePage(), SECTION_SCENES, useActiveSection() (+32 more)

### Community 2 - "Community 2"
Cohesion: 0.11
Nodes (24): DepotTab(), tooltipStyle, Check(), NumField(), NumFieldProps, RangeField(), RangeFieldProps, Toggle() (+16 more)

### Community 3 - "Community 3"
Cohesion: 0.15
Nodes (16): AppProvider(), AppState, BudgetState, CareerStage, CareerState, clampDividend(), clampReturn(), Ctx (+8 more)

### Community 4 - "Community 4"
Cohesion: 0.09
Nodes (21): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleDetection (+13 more)

### Community 5 - "Community 5"
Cohesion: 0.11
Nodes (19): Shell(), useApp(), CountryBreakdown(), Row, countEinzelwerte(), DetailSidebar(), DivPrefPanel(), EtfTab() (+11 more)

### Community 6 - "Community 6"
Cohesion: 0.09
Nodes (22): dependencies, react, react-dom, react-simple-maps, recharts, world-atlas, devDependencies, @types/node (+14 more)

### Community 8 - "Community 8"
Cohesion: 0.16
Nodes (13): BudgetItem, AnimatedNumber(), Counter(), parse(), Parsed, useCountUp(), usePrefersReducedMotion(), CashflowTab() (+5 more)

## Knowledge Gaps
- **65 isolated node(s):** `name`, `private`, `version`, `type`, `dev` (+60 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `useApp()` connect `Community 5` to `Community 8`, `Community 1`, `Community 2`, `Community 3`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Why does `fmt()` connect `Community 2` to `Community 3`?**
  _High betweenness centrality (0.005) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `getJson()` (e.g. with `fetchDefaults()` and `fetchDisplayRegions()`) actually correct?**
  _`getJson()` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Are the 5 inferred relationships involving `sendJson()` (e.g. with `calcSimulation()` and `grossToNet()`) actually correct?**
  _`sendJson()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `name`, `private`, `version` to the rest of the system?**
  _65 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.09446693657219973 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.07542087542087542 - nodes in this community are weakly interconnected._