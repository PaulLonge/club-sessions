<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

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
12. **No hooks here, so do by hand what they do.** At session start run `node tools/specdoc/specdoc.mjs overview`. Before editing a file run `node tools/specdoc/specdoc.mjs which <file>`
   and read the pages it names; after editing, re-read them, fix what changed, then `specdoc stamp <id>`. Before you finish, run `specdoc check`.
<!-- /specdoc:rules -->
