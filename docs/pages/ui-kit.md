---
id: ui-kit
title: UI kit and phone-first shell
status: built
summary: shadcn/ui (Base UI) with 44px targets, bottom sheets on phones and centred panels on desktop, a phone tab bar, toasts, and the club's colours as theme tokens.
type: decision
code: [src/components/kit.tsx@01f329a0, src/components/AppShell.tsx#AppShell@6679b5a0, src/app/globals.css@48abf3eb, src/app/layout.tsx@69d08dcd, src/components/ui/@d9b1d975]
---
Paul, 13 Dec 2026: "For good UI worth looking at guest star or gymlog so you don't cut corners on UI elements." Following Guest Star: shadcn/ui,
lucide icons, sonner toasts, bottom sheets, a status pill vocabulary (Booked, Full, N left, Cancelled, On waitlist), named colour tokens.
The club's two colours set `--primary` and `--brand-accent`; text colour on each is picked for contrast (`inkFor`).

```facts
src/components/ui/button.tsx: has "h-11 gap-2 px-4"
src/components/kit.tsx: has "export function BottomSheet"
```
