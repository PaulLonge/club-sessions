---
id: legal-pages
title: Legal and policy pages (templates)
status: built
summary: Booking terms, refunds, privacy (UK GDPR), safeguarding, participation declaration and cookies, filled with the club's settings.
type: feature
code: [src/app/legal/[slug]/page.tsx@1f3daae5, src/app/signup/page.tsx@c062d70f, src/app/info/page.tsx@4f6486b9]
---
Paul asked for "the legal pages etc in this demo already". Each page shows a banner that it is a template for the committee to check.
Pages read the club's live settings (cut-off, fee, discount, email), so they never disagree with the app. Sign-up requires 16+, terms and
the participation declaration; marketing is a separate, unticked opt-in. Players see each other by first name and initial only.

```facts
src/app/legal/[slug]/page.tsx: has "Consumer Contracts Regulations 2013"
src/app/legal/[slug]/page.tsx: has "ico.org.uk"
src/app/signup/page.tsx: has "16 or over"
```
