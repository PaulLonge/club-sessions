---
id: area-lib
title: Lib (area)
status: built
summary: Types, dates, the store (state, actions, pricing and refund rules), demo seed data and poster generator.
type: area
area: lib
code: [src/lib/dates.ts@c1c11758, src/lib/utils.ts@95e2a2ed]
---
Everything that decides anything: [[recurring-sessions]], [[booking-and-pricing]], [[cancellations-and-refunds]], [[demo-club]].
`store.ts` is the only module that changes state; going live replaces its storage half with a server ([[demo-storage]]).

```facts
area lib uses nothing
```
