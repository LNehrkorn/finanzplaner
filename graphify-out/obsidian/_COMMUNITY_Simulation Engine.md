---
type: community
members: 5
---

# Simulation Engine

**Members:** 5 nodes

## Members
- [[S]] - code - js/app.js
- [[baseReinv()]] - code - js/app.js
- [[calc()]] - code - js/app.js
- [[pctOf()]] - code - js/app.js
- [[updateHints()]] - code - js/app.js

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/Simulation_Engine
SORT file.name ASC
```

## Connections to other communities
- 5 edges to [[_COMMUNITY_App Shell & Stage Controls]]
- 4 edges to [[_COMMUNITY_Chart Rendering & UI Refresh]]
- 1 edge to [[_COMMUNITY_Savings Stage CRUD]]
- 1 edge to [[_COMMUNITY_ETF Scoring & Optimization]]

## Top bridge nodes
- [[S]] - degree 7, connects to 4 communities
- [[calc()]] - degree 4, connects to 2 communities
- [[updateHints()]] - degree 4, connects to 2 communities
- [[pctOf()]] - degree 2, connects to 1 community
- [[baseReinv()]] - degree 2, connects to 1 community