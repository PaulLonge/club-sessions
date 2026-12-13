---
id: going-live
title: Going live: hosting, database, logins, email
status: planned
summary: What the real version needs and costs; shown to the club on /going-live. Hosting choice (Vercel Pro ~£16/month vs Cloudflare free) is open.
type: decision
code: [src/app/going-live/page.tsx@25b7cba3]
---
Open decision for Paul and the committee. Vercel Hobby is non-commercial only, so taking payments there needs Pro ($20/month); Cloudflare's
free plan allows commercial use. Database: Neon free. Email: Resend free. Logins with two-step sign-in for admins. Juniors need parent accounts.
Paul asked for the requirements and costs to be in the demo itself ("in the footer ... requires vercel pro $20 a month ... a what it takes to get
fully set up and also include payment details").

```facts
src/app/going-live/page.tsx: has "$20/month (~£16)"
src/components/AppShell.tsx: has "What it takes to go live"
```
