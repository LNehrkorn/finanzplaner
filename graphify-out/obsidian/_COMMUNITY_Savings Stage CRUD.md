---
type: community
members: 4
---

# Savings Stage CRUD

**Members:** 4 nodes

## Members
- [[removeStage()]] - code - js/app.js
- [[renderStages()]] - code - js/app.js
- [[toggleTg()]] - code - js/app.js
- [[updateStageYear()]] - code - js/app.js

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/Savings_Stage_CRUD
SORT file.name ASC
```

## Connections to other communities
- 5 edges to [[_COMMUNITY_App Shell & Stage Controls]]
- 4 edges to [[_COMMUNITY_Chart Rendering & UI Refresh]]
- 1 edge to [[_COMMUNITY_Simulation Engine]]

## Top bridge nodes
- [[renderStages()]] - degree 7, connects to 3 communities
- [[toggleTg()]] - degree 3, connects to 2 communities
- [[removeStage()]] - degree 3, connects to 2 communities
- [[updateStageYear()]] - degree 3, connects to 2 communities