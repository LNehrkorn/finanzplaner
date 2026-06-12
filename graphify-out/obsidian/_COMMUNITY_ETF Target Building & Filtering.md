---
type: community
members: 5
---

# ETF Target Building & Filtering

**Members:** 5 nodes

## Members
- [[REGION_BY_KEY]] - code - js/etf.js
- [[REGION_GROUPS]] - code - js/etf.js
- [[buildPickerGroups()]] - code - js/etf.js
- [[buildTarget()]] - code - js/etf.js
- [[filterRegionPicker()]] - code - js/etf.js

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/ETF_Target_Building__Filtering
SORT file.name ASC
```

## Connections to other communities
- 5 edges to [[_COMMUNITY_ETF Output & Region Picker UI]]
- 2 edges to [[_COMMUNITY_ETF Database & Region Management]]
- 1 edge to [[_COMMUNITY_ETF Scoring & Optimization]]

## Top bridge nodes
- [[buildTarget()]] - degree 4, connects to 3 communities
- [[REGION_BY_KEY]] - degree 5, connects to 2 communities
- [[REGION_GROUPS]] - degree 3, connects to 1 community
- [[buildPickerGroups()]] - degree 2, connects to 1 community
- [[filterRegionPicker()]] - degree 2, connects to 1 community