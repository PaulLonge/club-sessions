---
id: stripe-payments
title: Real payments with Stripe Checkout
status: planned
summary: Pay hands over to Stripe Checkout; a webhook confirms the booking; refunds through the Stripe API; the club's Stripe account pays out to its bank.
type: feature
---
Not built: the demo's "Pay" is a pretend step with Stripe's test card number shown. Plan: create a Checkout Session server-side for the quote
from [[booking-and-pricing]], hold the places briefly, confirm on `checkout.session.completed` (never on the redirect), refund card cancellations
via the Refunds API. Needs the club's own Stripe account (the treasurer signs up; test keys first).
