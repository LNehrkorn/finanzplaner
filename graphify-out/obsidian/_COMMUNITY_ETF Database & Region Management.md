---
type: community
members: 8
---

# ETF Database & Region Management

**Members:** 8 nodes

## Members
- [[ETF_DB]] - code - js/etf.js
- [[addRegion()]] - code - js/etf.js
- [[normalizeRegions()]] - code - js/etf.js
- [[removeRegion()]] - code - js/etf.js
- [[renderRegionList()]] - code - js/etf.js
- [[runRecommendation()]] - code - js/etf.js
- [[updateRegionPct()]] - code - js/etf.js
- [[updateRegionTotalBar()]] - code - js/etf.js

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/ETF_Database__Region_Management
SORT file.name ASC
```

## Connections to other communities
- 10 edges to [[_COMMUNITY_ETF Output & Region Picker UI]]
- 6 edges to [[_COMMUNITY_ETF Scoring & Optimization]]
- 2 edges to [[_COMMUNITY_ETF Target Building & Filtering]]
- 1 edge to [[_COMMUNITY_App Shell & Stage Controls]]

## Top bridge nodes
- [[runRecommendation()]] - degree 12, connects to 3 communities
- [[renderRegionList()]] - degree 7, connects to 2 communities
- [[addRegion()]] - degree 4, connects to 2 communities
- [[removeRegion()]] - degree 4, connects to 2 communities
- [[normalizeRegions()]] - degree 4, connects to 2 communities