---
id: area-app
title: App (area)
status: built
summary: The pages: player side (sessions, booking, my bookings, signup), admin, info, going-live and legal.
type: area
area: app
code: [src/app/admin/layout.tsx@36af943d, src/app/admin/page.tsx@9518ddc9, src/app/admin/venues/page.tsx@2de0d322, src/app/admin/players/page.tsx@42911655, src/app/admin/payments/page.tsx@a58fd8a1, src/app/admin/settings/page.tsx@4cd5e3e7]
---
Next.js App Router pages, all client components reading the browser store ([[demo-storage]]).
Player: `/`, `/sessions/[id]`, `/me`, `/signup`. Admin: `/admin/*` (gated on the demo user's role). Info: `/info`, `/going-live`, `/legal/[slug]`.
Pages hold layout and wording; rules (prices, refunds, occurrences) live in lib, never here.

```facts
area app uses only components, lib
```
