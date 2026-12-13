---
id: demo-club
title: Berkshire Royals demo club and demo users
status: built
summary: One button loads BRDC's colours, sessions, venues and prices, with made-up players named after the Dodgeball film; switch between admin and players from the demo bar.
type: feature
code: [src/lib/demo.ts@2bb560b6, src/lib/posters.ts@ed22eafd, src/components/AppShell.tsx#UserSwitcher@d8898aa4]
---
Real club facts come from berkshireroyalsdbc.com and its Sportas listing (Dec 2026): navy and yellow, Tuesday social/rec league 19:30-21:30 and
Thursday competitive at Blessed Hugh Faringdon (RG30 3EP), juniors Tuesday 18:00 at Meadway (RG30 4BZ). Seeded examples: a one-week title change
(Rec League), a cancelled Thursday, a one-week venue move.

Paul, 13 Dec 2026: "using brdc colours when hitting on the test"; "it could be fun to use the names of people from the dodgeball movie and I guess
we need a admin account and a player account". Admin: Patches O'Houlihan. New player (first session free): Peter La Fleur. Member with credit: Kate Veatch.
No real players' names are used.

```facts
src/lib/demo.ts: NAVY = "#1c2a6b"
src/lib/demo.ts: YELLOW = "#ffd400"
src/lib/demo.ts: has "Patches O'Houlihan"
```
