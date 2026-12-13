---
id: cancellations-and-refunds
title: Cancellations and refunds
status: built
summary: Players cancelling before the cut-off get the price back as credit or to card; the club cancelling refunds everyone the way they paid.
type: feature
code: [src/lib/store.ts#cancelMyBooking@3308824f, src/lib/store.ts#cancelOcc@1f637e08, src/lib/store.ts#refundBooking@5219d32e, src/lib/store.ts#adminRemoveBooking@1e290ba8, src/components/BookingSheets.tsx#CancelSheet@0599b45e, src/app/me/page.tsx@f5695590, src/lib/store.ts#refundable@e139af48]
---
Player cancels: refundable if the place cost something and the start is at least `cancelCutoffHours` away; credit-paid places refund to credit;
card-paid ones let the player pick credit (instant) or card, and any part paid with credit always goes back as credit. Late: no refund, but the
space is freed and the waitlist told. The booking fee is never refunded. A free place can be cancelled any time and the free first session comes back.
If the club changes a week's venue or time after someone booked (`changedAt`), they can cancel for a full refund whatever the timing, as the refunds page promises.
Club cancels a week: every booking refunded by its original method, everyone and the waitlist notified. Admin removes a player: refund to credit.

```facts
src/lib/demo.ts: cancelCutoffHours: 24
src/lib/store.ts#refundable: has "v.occ.changedAt > b.createdAt"
src/lib/store.ts#refundBooking: has "Math.min(b.creditPart ?? 0, amount)"
src/lib/store.ts#cancelOcc: has "b.method === \"free\" ? \"none\" : b.method"
```
