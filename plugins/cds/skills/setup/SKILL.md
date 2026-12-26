---
name: setup
description: Set up the Canvas Design System (CDS) for a project. Finds or creates its design system, writes cds.config.json and runs Impeccable's init. Use when the user types /cds:setup, or when a CDS skill finds no cds.config.json.
---

# CDS setup

Do this yourself; the user does not run anything else. Ask one question at a time.

**One time only.** Setup is done when `cds.config.json` exists at the repo root: then read it, do
step 6 and nothing else. `PRODUCT.md` on its own does not mean setup is done. Redo setup only when
the user asks.

## 1. Design system

First ask: **do you have a design system?** Look in the repo too (design system pages, CSS
variables, a theme file, Tailwind config) and say what you found. Then follow one path:

- **None:** copy the three files in [template/](template/) into the repo (suggest
  `design/design-system/`): [foundations.html](template/foundations.html),
  [components.html](template/components.html) and the shared [system.css](template/system.css).
  Ask for the app name, the main colour (`--brand`) and the font (`--font`), one at a time. Set the
  colour and font in `system.css` and the name in both pages' title and sidebar. The template sizes
  everything in `rem` on the 16px browser default; keep it that way. Check text contrast is at least
  4.5:1 in light and dark. Check both pages in a browser at every width, then show them and wait for
  approval. `source`: `template`.
- **HTML pages:** use them as they are and record their paths. `source`: `page`.
- **Only in code:** build the pages from the CSS or theme values, using the template's layout.
  Invent nothing; list what is missing and ask. Show it and wait for approval. The code stays the
  source. `source`: `code`.
- **Somewhere else** (Figma, a website): build the pages from what the user shares or exports, list
  the gaps, show it and wait for approval. `source`: `external`.

## 2. Config file

Write `cds.config.json` at the repo root. Fill what you can find in the repo, show it, and ask only
about what is missing. Mark nothing as decided that the user did not say.

```json
{
  "appName": "Acme",
  "designSystem": {
    "pages": ["design/design-system/foundations.html", "design/design-system/components.html"],
    "source": "template"
  },
  "productNotes": "PRODUCT.md",
  "productSources": ["README.md"],
  "folders": {
    "prototypes": "dist/prototypes",
    "olderPrototypes": null,
    "canvas": "design",
    "appCanvas": "design/app"
  },
  "breakpoints": [
    { "name": "phone", "min": 0, "check": 390 },
    { "name": "tablet", "min": 768, "check": 768 },
    { "name": "laptop", "min": 1024, "check": 1024 },
    { "name": "desktop", "min": 1280, "check": 1440 }
  ],
  "sidebarFrom": 1024,
  "themes": ["light", "dark"],
  "language": "English",
  "sampleContent": "realistic content from the product's own subject",
  "approver": null,
  "build": "the repo's own issue, plan, code and pull request process",
  "notes": []
}
```

- `breakpoints`: the values above are the CDS default. Use the project's own if it has them, and
  update the template pages to match. A breakpoint runs up to the next one's `min`.
- `approver`: who does technical approval (CDS step 5) and how. `null` skips the step.
- `notes`: project rules that every CDS skill must follow.

## 3. Ignore prototypes

Add the prototype folder to `.gitignore` if git does not ignore it yet.

## 4. Product notes

Run Impeccable's `init` flow (`/impeccable init`) only when the product notes file is missing. Fill
it from `productSources`. Ask only about a gap that blocks the work, and mark anything unknown as
an open decision. Emil's skills have no setup step; hold every Impeccable and Emil skill to the
product notes and the design system pages.

## 5. Browser

Check that a browser runs here, because review (step 4) and the canvas check (step 6b) need one.
If Playwright's Chromium or Chrome cannot be downloaded, Chrome for Testing's headless shell from
storage.googleapis.com works; as root, start it with `--no-sandbox` and point `CHROME_PATH` at it
for the Impeccable CLI. Say plainly if no browser works.

## 6. Token check, before any demo

Compare the breakpoints, colours, spacing, radii and type that the feature's prototype or existing
design uses with the design system pages. With `source` `code`, also compare the pages with the code.
List every difference (for example a sidebar that starts at 992px where the config says 1024px)
and ask which is right. Start no demo while a difference is open.

## 7. Report

Say in one or two lines what is ready and what is still open. Next step: `/cds:design`.

**Rules:** the user runs nothing; `init` is never rerun unless they ask.
