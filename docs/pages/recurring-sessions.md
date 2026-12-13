---
id: recurring-sessions
title: Recurring sessions and single-week changes
status: built
summary: An admin sets a weekly session up once (picture, description, venue, times, cap, prices); each week is an occurrence that can be edited or cancelled on its own.
type: feature
code: [src/lib/store.ts#ensureOccurrences@c02655c8, src/lib/store.ts#view@0b90321d, src/app/admin/series/[id]/page.tsx@da37de90, src/app/admin/sessions/[id]/page.tsx@4bd6d9b2, src/app/admin/series/page.tsx@b94e1b9f]
---
A series makes one occurrence per week for `weeksAhead` weeks, rolling forward (`ensureOccurrences`). An occurrence is the series plus
`overrides` (title, venue, times, cap, note), so editing the series still flows to weeks nobody changed. Paul: sessions are "twice a week
Tuesday and Thursday in a different location each time", hence per-week venue.

Changing a series' weekday is refused while players are booked on it. Ending a series cancels and refunds booked future weeks
([[cancellations-and-refunds]]). Per-week edits can notify booked players.

```facts
src/lib/store.ts#ensureOccurrences: has "series.weeksAhead"
src/lib/store.ts#view: has "o.venueId ?? series.venueId"
```
