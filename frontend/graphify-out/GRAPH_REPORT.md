# Graph Report - frontend  (2026-06-13)

## Corpus Check
- 23 files · ~13,274 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 199 nodes · 417 edges · 8 communities
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 13 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cc4aa8cf`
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

## God Nodes (most connected - your core abstractions)
1. `base()` - 22 edges
2. `compilerOptions` - 18 edges
3. `useApp()` - 16 edges
4. `getJson()` - 13 edges
5. `sendJson()` - 10 edges
6. `fmt()` - 10 edges
7. `IconWallet()` - 5 edges
8. `IconArrowRight()` - 5 edges
9. `IconTransfer()` - 5 edges
10. `CashflowTab()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `Shell()` --calls--> `useApp()`  [EXTRACTED]
  src/app/app.tsx → src/app/provider.tsx
- `CashflowTab()` --calls--> `useApp()`  [EXTRACTED]
  src/features/cashflow/components/cashflow-tab.tsx → src/app/provider.tsx
- `DetailSidebar()` --calls--> `useApp()`  [EXTRACTED]
  src/features/etf/components/etf-tab.tsx → src/app/provider.tsx
- `DivPrefPanel()` --calls--> `useApp()`  [EXTRACTED]
  src/features/etf/components/etf-tab.tsx → src/app/provider.tsx
- `SimpleSidebar()` --calls--> `useApp()`  [EXTRACTED]
  src/features/etf/components/etf-tab.tsx → src/app/provider.tsx

## Import Cycles
- None detected.

## Communities (8 total, 0 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.09
Nodes (34): calcSimulation(), fetchDefaults(), fetchDisplayRegions(), fetchEtfBounds(), fetchEtfCatalog(), fetchEtfPlans(), fetchJobs(), fetchPortfolio() (+26 more)

### Community 1 - "Community 1"
Cohesion: 0.12
Nodes (32): TabId, Feature, FEATURES, ArtCareer(), ArtCashflow(), ArtDepot(), ArtEtf(), ArtSimulation() (+24 more)

### Community 2 - "Community 2"
Cohesion: 0.10
Nodes (24): CareerSummary(), DepotTab(), tooltipStyle, Check(), NumField(), NumFieldProps, RangeField(), RangeFieldProps (+16 more)

### Community 3 - "Community 3"
Cohesion: 0.11
Nodes (20): AppProvider(), AppState, BudgetItem, BudgetState, CareerState, clampDividend(), clampReturn(), Ctx (+12 more)

### Community 4 - "Community 4"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleDetection (+12 more)

### Community 5 - "Community 5"
Cohesion: 0.16
Nodes (13): App(), Shell(), TABS, useApp(), CareerTab(), DetailSidebar(), DivPrefPanel(), EtfTab() (+5 more)

### Community 6 - "Community 6"
Cohesion: 0.10
Nodes (19): dependencies, react, react-dom, recharts, devDependencies, @types/node, @types/react, @types/react-dom (+11 more)

## Knowledge Gaps
- **56 isolated node(s):** `name`, `private`, `version`, `type`, `dev` (+51 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `useApp()` connect `Community 5` to `Community 0`, `Community 1`, `Community 2`, `Community 3`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Why does `fmt()` connect `Community 2` to `Community 0`, `Community 5`?**
  _High betweenness centrality (0.007) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `getJson()` (e.g. with `fetchDefaults()` and `fetchDisplayRegions()`) actually correct?**
  _`getJson()` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Are the 5 inferred relationships involving `sendJson()` (e.g. with `calcSimulation()` and `grossToNet()`) actually correct?**
  _`sendJson()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `name`, `private`, `version` to the rest of the system?**
  _56 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.09146341463414634 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.11561561561561562 - nodes in this community are weakly interconnected._