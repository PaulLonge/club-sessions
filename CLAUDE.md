# Club Sessions

Booking app for sports clubs: recurring sessions (picture, description, venue, cap, prices), single-week edits and cancellations,
player booking / block booking / cancellation / waitlist, refunds to card or account credit. Built for Berkshire Royals Dodgeball Club
(Paul plays there); the generic app has a "Load the demo club" button.

- **Demo, no backend:** all data is in the visitor's browser (`src/lib/store.ts`, localStorage). See `docs/pages/demo-storage.md`.
- Next.js 16 App Router, all pages client components; shadcn/ui on Base UI (`src/components/ui`), house kit in `src/components/kit.tsx`.
- Rules live in `src/lib/store.ts` (`quote`, `checkout`, `cancelMyBooking`, `cancelOcc`); pages only display them.
- Checks: `npm test` (eslint, tsc, specdoc check). Dev: `npm run dev -- -p 3217`.
- Deploy: Vercel project `club-sessions` (Hobby; fine for a non-commercial demo, NOT for taking payments: see `docs/pages/going-live.md`).
- Work-state: `.claude/STATE.md` (gitignored: this repo is public).

<!-- specdoc:rules -->
## Design pages (specdoc)
Tool: `node tools/specdoc/specdoc.mjs` (below: `specdoc`).
Design lives in `docs/pages/`, one small page per thing; `INDEX.md` there is generated. These rules bind every session and agent.
1. **Page before code.** Find its page (INDEX.md or `specdoc list --json`) before building; none: write one, `status: planned` (`sketch` for an experiment).
2. **A decision the human makes gets a page the same session** (`type: decision`, quoted, dated), never only chat, a commit or STATE.md.
3. **Built means proved.** Set the status, `specdoc claim <id> <path>` (in a big shared file `path#symbol`, not the whole file), put its numbers in a ```facts block, `stamp`, `index`. Never say "built" or "live" from memory.
4. **A failing fact is a real disagreement:** fix the code or the page, never delete the fact. A changed page is re-read, then stamped.
5. **Replacing something:** the new page lists it in `replaces:`; the old one becomes `superseded` until its code is gone.
6. **Keep pages under ~300 words;** point at code instead of copying it. To hand work to someone: `specdoc pack <ids>`.
7. **Open work is to-do lists,** `docs/todo/YYYY-MM-DD-what.md`, tick boxes, the human's items starting with their name. STATE.md only points at them.
   `specdoc todo` counts; a finished list is deleted.
8. `specdoc check` runs with the tests. Lost? `specdoc overview`.
<!-- /specdoc:rules -->
