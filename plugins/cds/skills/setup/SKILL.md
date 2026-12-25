---
name: setup
description: Set up the Canvas Design System for this project. Runs Impeccable's init in the background and loads the context that Emil's skills need. Use when the user types /cds:setup or before the first design step.
---

# CDS setup

Do this yourself; the user does not run anything else.

**One time only.** If `PRODUCT.md` exists, setup is done: do not run `init` again or ask anything,
just do step 2. Run `init` again only when the user asks to redo the setup.

1. Run Impeccable's `init` flow (`/impeccable init`). Only when `PRODUCT.md` is missing, fill it from `ROADMAP.md`, `README.md` and `openspec/`. Ask only
   about a gap that blocks the work, and mark anything unknown as an open decision.
2. Emil's skills have no setup step of their own. Read `PRODUCT.md` and
   `design/prototype/myfarm-design-system.html`, and hold every Impeccable and Emil skill to them.
3. Say in one or two lines what is ready and what is still open. Next step: `/cds:design`.
