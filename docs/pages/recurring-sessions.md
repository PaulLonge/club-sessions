---
id: recurring-sessions
title: Recurring sessions and single-week changes
status: built
summary: An admin sets a weekly session up once (picture, description, venue, times, cap, prices); each week is an occurrence that can be edited or cancelled on its own.
type: feature
code: [src/lib/store.ts#ensureOccurrences@c02655c8, src/lib/store.ts#view@0b90321d, src/app/admin/series/[id]/page.tsx@01044fb2, src/app/admin/sessions/[id]/page.tsx@ba9228b1, src/app/admin/series/page.tsx@b94e1b9f, src/lib/store.ts#saveSeries@8419aed6, src/lib/store.ts#updateOccurrence@8d4829e6, src/lib/store.ts#reinstateOccurrence@cb2aa952]
---
A series makes one occurrence per week for `weeksAhead` weeks, rolling forward (`ensureOccurrences`). An occurrence is the series plus
`overrides` (title, venue, times, cap, note), so editing the series still flows to weeks nobody changed. Paul: sessions are "twice a week
Tuesday and Thursday in a different location each time", hence per-week venue.

Changing a series' weekday is refused while players are booked on it. Ending a series cancels and refunds booked future weeks
([[cancellations-and-refunds]]); switching it back on reopens the future weeks that ending cancelled. Per-week edits can notify booked players,
and the message lists what actually changed (venue, times, name, new note). Putting a cancelled week back on tells the refunded players they can book again.
Admin number and money fields keep what you type and tidy it when you leave the field (`NumberInput`, `MoneyInput` in the kit).

```facts
src/lib/store.ts#ensureOccurrences: has "series.weeksAhead"
src/lib/store.ts#view: has "o.venueId ?? series.venueId"
src/lib/store.ts#saveSeries: has "DISCONTINUED"
src/components/kit.tsx#MoneyInput: has "onBlur"
```
