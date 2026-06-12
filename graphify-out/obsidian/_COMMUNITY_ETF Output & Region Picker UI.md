---
type: community
members: 6
---

# ETF Output & Region Picker UI

**Members:** 6 nodes

## Members
- [[DISPLAY_MAP]] - code - js/etf.js
- [[DISPLAY_REGIONS]] - code - js/etf.js
- [[etf.js]] - code - js/etf.js
- [[renderETFOutput()]] - code - js/etf.js
- [[toggleRegionPicker()]] - code - js/etf.js
- [[updatePickerDisabled()]] - code - js/etf.js

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/ETF_Output__Region_Picker_UI
SORT file.name ASC
```

## Connections to other communities
- 10 edges to [[_COMMUNITY_ETF Database & Region Management]]
- 6 edges to [[_COMMUNITY_ETF Scoring & Optimization]]
- 5 edges to [[_COMMUNITY_ETF Target Building & Filtering]]
- 1 edge to [[_COMMUNITY_App Shell & Stage Controls]]

## Top bridge nodes
- [[etf.js]] - degree 24, connects to 3 communities
- [[toggleRegionPicker()]] - degree 3, connects to 1 community
- [[updatePickerDisabled()]] - degree 3, connects to 1 community
- [[renderETFOutput()]] - degree 3, connects to 1 community