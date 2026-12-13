---
id: booking-and-pricing
title: Booking, block booking and prices
status: built
summary: Price by member type; first session free; 2+ weeks together get the block discount; credit is used first; one booking fee per card payment.
type: feature
code: [src/lib/store.ts#quote@efcda116, src/lib/store.ts#checkout@7c7c4b72, src/lib/store.ts#cardFee@8a5ba66f, src/components/BookingSheets.tsx#BookingSheet@22ae8a8d, src/app/sessions/[id]/page.tsx@abba2e58, src/app/page.tsx@16e8622f, src/components/SessionCard.tsx@c9cd62ca]
---
`quote()` is the single source of what a player pays; the sheets only display it. Rules, in order: skip cancelled, past, already-booked and
full weeks; the earliest week is free if the player never had a session; other weeks get `blockDiscountPct` when 2+ are booked together;
account credit pays first, earliest weeks first, and each place records the part credit paid (`creditPart`); the booking fee is added once
if anything is left for the card. Full sessions offer a waitlist; a freed space notifies everyone waiting, first to book gets it (no auto-booking).
Junior sessions (max age under 18) need a parent/guardian tick before paying.

Demo defaults mirror the club's real prices: £6 non-member, £4.02 member, £3 student/junior, 29p online fee.
Card fee estimate: Stripe UK standard rate 1.5% + 20p.

```facts
src/lib/demo.ts: bookingFee: 29
src/lib/demo.ts: blockDiscountPct: 10
src/lib/store.ts#cardFee: has "Math.round(amount * 0.015) + 20"
src/lib/store.ts#quote: has "remaining > 0 ? club.bookingFee : 0"
src/lib/store.ts#checkout: has "creditPart: part"
src/components/BookingSheets.tsx#BookingSheet: has "forJuniors && !guardian"
```
