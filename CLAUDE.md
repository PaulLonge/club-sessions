# Club Sessions

Booking app for sports clubs: recurring sessions (picture, description, venue, cap, prices), single-week edits and cancellations,
player booking / block booking / cancellation / waitlist, refunds to card or account credit. Built for Berkshire Royals Dodgeball Club
(Paul plays there); the generic app has a "Load the demo club" button.

- **Demo, no backend:** all data is in the visitor's browser (`src/lib/store.ts`, localStorage). See `docs/pages/demo-storage.md`.
- Next.js 16 App Router, all pages client components; shadcn/ui on Base UI (`src/components/ui`), house kit in `src/components/kit.tsx`.
- Rules live in `src/lib/store.ts` (`quote`, `checkout`, `cancelMyBooking`, `cancelOcc`); pages only display them.
- Checks: `npm test` (eslint, tsc, specdoc check). Dev: `npm run dev -- -p 3217`.
- Deploy: Vercel project `club-sessions` (Hobby; fine for a non-commercial demo, NOT for taking payments: see `docs/pages/going-live.md`).
- Work-state: `.claude/STATE.md`.

<!-- specdoc:rules -->
## Design pages (specdoc)
Tool: `node tools/specdoc/specdoc.mjs` (below: `specdoc`).
Design lives in `docs/pages/` as small pages, one thing each; `docs/pages/INDEX.md` is generated. These rules bind every session and agent.
1. **Page before code.** Before building anything, find its page (INDEX.md or `specdoc list --json`). None: write one with `status: planned` first.
   Code still churning (an experiment): `status: sketch`, which may claim code but is never owed a re-read.
2. **Decisions get pages the same session.** A choice the human makes in chat becomes (or updates) a page with `type: decision`, quoting them and dated.
   Never leave a decision only in chat, a commit message or STATE.md.
3. **Built means proved.** When something is built: set the status, claim what the page is about (`specdoc claim <id> <path>`; in a big shared file
   `path#symbol`, not the whole file; its subject, not every function it mentions), put the numbers and claims the page makes in a ```facts block,
   then `specdoc stamp <id>` and `specdoc index`. Never say "built" or "live" from memory: read the page and run `specdoc check`.
4. **A failing fact is a real disagreement.** Fix the code or the page (and say which, and why); never delete a fact to make check pass.
5. **Replacing something:** the new page lists it in `replaces:`; the old page becomes `superseded` and keeps facts describing the OLD behaviour, so
   check warns while the old code still runs. Remove the old code, or record on the page why it stays.
6. **"Changed since stamped"** means re-read the page against the change, fix it, then stamp. Never stamp without reading.
7. **Keep pages small** (under ~300 words); point at code instead of copying it; numbers that must be stated go in facts.
8. **Handing work to another AI or a person:** `specdoc pack <ids>` (or `--brief <name>`, `--since <date>`). Packs are regenerated, never saved as docs.
9. **Open work is to-do lists**, one dated file per piece of work: `docs/todo/YYYY-MM-DD-what.md`, tick boxes, items for the human starting with their name
   (`- [ ] Sam: pick a name`). STATE.md only points at them; never type a count, `specdoc todo` counts. A finished list is deleted (git keeps it).
10. `specdoc check` runs with the tests; errors fail them. `specdoc coverage` lists code no page describes: give new code a page.
11. **Start from the overview** (`specdoc overview`; the hooks load it, and bring a file's pages when it is read). A new code file is claimed by
   a page when it is created; an edited file leaves its pages owed until they are re-read and stamped. The map: `specdoc map`.
<!-- /specdoc:rules -->
