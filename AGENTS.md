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
9. **No hooks here, so do by hand what they do.** At session start run `node tools/specdoc/specdoc.mjs overview`. Before editing a file run `node tools/specdoc/specdoc.mjs which <file>`
   and read the pages it names; after editing, re-read them, fix what changed, then `specdoc stamp <id>`. Before you finish, run `specdoc check`.
<!-- /specdoc:rules -->
