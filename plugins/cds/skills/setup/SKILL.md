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
3. Check that a browser runs here, because review (step 4) and the canvas check (step 6b) need one.
   If Playwright's Chromium or Chrome cannot be downloaded, Chrome for Testing's headless shell
   from storage.googleapis.com works; as root, start it with `--no-sandbox` and point
   `CHROME_PATH` at it for the Impeccable CLI. Say plainly if no browser works.
4. Token check, before any demo: compare the breakpoints, colours, spacing, radii and type that
   the feature's prototype or existing design uses with `design/prototype/myfarm-design-system.html`,
   including the agreed breakpoints (phone up to 767px, tablet from 768, laptop from 1024, desktop
   from 1280, sidebar from 1024).
   List every difference (for example a sidebar that starts at 992px where the design system
   says 1024px) and ask the user which is right. Start no demo while a difference is open.
5. The design system's source of truth is `design/prototype/myfarm-design-system.html`. Older
   "MyFarm Design System" pages on claude.ai use other colours and fonts; do not use them.
6. Say in one or two lines what is ready and what is still open. Next step: `/cds:design`.

**Rules:** the user runs nothing; `init` is never rerun unless they ask; English only.
