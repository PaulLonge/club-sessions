---
id: demo-storage
title: Demo keeps all data in the visitor's browser
status: built
summary: The demo has no server or database; state lives in localStorage so each visitor gets a private sandbox and nothing needs setting up.
type: decision
code: [src/lib/store.ts#load@137656cb, src/lib/store.ts#act@f44537b4, src/lib/types.ts@ab467237]
---
Decided 13 Dec 2026 (Claude). Paul asked for "a test button for a demo where you can put on the Berkshire royals dodgeball club" and called it
"a demo front end". Supabase's free plan was full (guest-star and Gymlog running) and Neon needed a marketplace approval, so the demo ships with
no backend: one JSON document in localStorage, changed only through `act()` in the store.

Going live swaps the storage half of `store.ts` for a database and real logins ([[going-live]]); the rules stay.

```facts
src/lib/store.ts: KEY = "club-sessions-v1"
src/lib/store.ts: has "localStorage.setItem(KEY"
```
