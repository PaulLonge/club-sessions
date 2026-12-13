---
id: cancellations-and-refunds
title: Cancellations and refunds
status: built
summary: Players cancelling before the cut-off get the price back as credit or to card; the club cancelling refunds everyone the way they paid.
type: feature
code: [src/lib/store.ts#cancelMyBooking@8955242e, src/lib/store.ts#cancelOcc@1f637e08, src/lib/store.ts#refundBooking@bc326d68, src/lib/store.ts#adminRemoveBooking@1e290ba8, src/components/BookingSheets.tsx#CancelSheet@d6ad9d2e, src/app/me/page.tsx@131efdc4]
---
Player cancels: refundable if the place cost something and the start is at least `cancelCutoffHours` away; credit-paid places refund to credit;
card-paid ones let the player pick credit (instant) or card. Late: no refund, but the space is freed and the waitlist told. The booking fee is never refunded.
Club cancels a week: every booking refunded by its original method, everyone and the waitlist notified. Admin removes a player: refund to credit.

```facts
src/lib/demo.ts: cancelCutoffHours: 24
src/lib/store.ts#cancelOcc: has "b.method === \"free\" ? \"none\" : b.method"
```
