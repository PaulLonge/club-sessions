---
id: area-root
title: Root (area)
status: built
summary: Config at the repo root: Next config (no Cache Components), eslint, tsconfig, shadcn components.json.
type: area
area: root
---
`next.config.ts` turns Cache Components off: every page renders on the client from browser storage, so prerendering adds nothing.

```facts
next.config.ts: code-lacks "cacheComponents"
area root uses nothing
```
