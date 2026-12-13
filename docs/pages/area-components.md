---
id: area-components
title: Components (area)
status: built
summary: The shell (top bar, demo bar, phone tab bar, user switcher, footer), shared kit, session card, booking and cancel sheets, shadcn/ui.
type: area
area: components
---
`AppShell` wraps every page and applies the club colours. `kit.tsx` is the house kit on top of shadcn/ui ([[ui-kit]]).
`BookingSheets.tsx` holds checkout and cancel; they call lib actions and show lib quotes, never compute prices themselves.

```facts
area components uses only lib
```
