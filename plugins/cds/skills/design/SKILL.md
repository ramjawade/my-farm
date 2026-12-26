---
name: design
description: Take a My Farm feature from requirement discussion to an approved design on the canvas, one step at a time; also takes changes to an already approved feature. Use when the user wants to design a new feature, redesign one, or improve a feature whose design is already approved.
---

# Canvas Design System (CDS)

The My Farm design flow, on top of the Impeccable skill and Emil Kowalski's design skills. The CDS
document on claude.ai is the spec; this file follows it.

Run one step at a time. Ask one question at a time. Stop at every gate and wait for the user.
Designs are HTML, never PNG. Use the UI design system in `design/prototype/myfarm-design-system.html`.

| # | Step | Tool | Output | Gate |
|---|---|---|---|---|
| 0 | Setup | `cds:setup` | `PRODUCT.md`, a working browser, token check | Open token differences settled |
| 1 | Requirement discussion | `/impeccable shape` | Short brief with the scope locked | User confirms the brief |
| 2 | Versions | `cds:prototype` (Claude or the user starts it) | Three HTML demos with a picker, navigation checked | Loop until the user approves one |
| 3 | Refine, in HTML | `layout`, `typeset`, `colorize`, `clarify`, `animate`, `onboard` | Detailed design with every state built | User confirms the state list |
| 4 | Review, in a browser | `detect`, `measure`, `critique`, `audit`, `harden`, `adapt`, then `polish` | Final design and states, findings fixed in the same step, scores | Browser check passes and no state is missing |
| 5 | Technical approval | PM or tech designer | Approved design and technical design | Their approval |
| 6 | Move to canvas | `cds:canvas` | Feature canvas. Page 1: final, the four sizes in one row. Page 2: all states, one row per state | - |
| 6b | Check the canvas | Browser, side by side with the prototype | Canvas matches the prototype | User approves the canvas |
| 7 | Main app canvas | `extract`, `document` | Feature added to "MyFarm (App)"; design system updated | - |
| 8 | Build | Repo pipeline in `CLAUDE.md` | Issue, plan, code, PR | User approves plan, then merges |

## Where to start

- **New feature or redesign:** step 0, then step 1.
- **Change to an approved feature** (it is already on "MyFarm (App)"): skip steps 1 and 2. Start
  at step 3 from the approved prototype in `dist/prototypes/<feature>/` (or, for one approved
  before Dec 26, `design/prototypes/<feature>/`), then step 4 review,
  step 5 approval, step 6 updating the feature's existing canvas (never a new one), step 6b and
  step 7, where the App page and the Index row's approved date are updated. Confirm the change in
  one line before step 3, and lock its scope the same way as a brief.

## Setup (step 0)

Run `cds:setup` quietly. `init` runs once; once `PRODUCT.md` exists it loads the context and runs
the token check for the feature.

## Requirement (step 1)

Run `/impeccable shape`, then write a short brief with two lists: **In scope** and **Out of
scope**. The user confirms it. From then on the scope is locked: anything extra that comes up in
later steps is flagged to the user in one line, never added. A scope change goes back to this step.

## Versions (step 2)

1. `cds:prototype` proposes three versions, each with navigation checked in a browser at all four
   widths.
2. The user checks them.
3. Combine, remove or add as asked, rebuild in the same picker, and go back to 2.
4. Leave the loop only when the user approves one version; then go to step 3 (Refine).

## Refine (step 3)

- First list the feature's states and confirm the list with the user in one question. Check each
  of: default, empty, loading, error, success, disabled, long text and offline, plus the
  feature's own steps. Drop only a state that cannot happen, and say why.
- Build every confirmed state into the prototype HTML, at all four widths, light and dark, with a
  state switch in the harness so each one can be opened directly.
- Then refine with the Impeccable commands the feature needs.

## Review (step 4)

- **State check first:** open every confirmed state at every width. If any state is missing or
  broken, the review fails: go back to step 3 and build it. The canvas never finds a state that
  the prototype lacks.

- Open the design in a real browser (see `cds:setup`) at all four widths (390, 768, 1024, 1440px),
  light and dark. A screenshot alone is not a review: without a browser check that passes, there
  is no sign-off.
- Run `detect` and `measure` (align, optical) on the rendered page, then the full `critique` and
  `audit` with their scores (critique's heuristics out of 40, audit's dimensions 0 to 4). Fix what
  they find in the same step, then run `harden`, `adapt` and `polish`.
- End the step with a short list: each command that ran and what it found, each that was skipped
  and why, and the scores before and after the fixes. Say plainly if one could not run.

## Main app canvas (step 7)

- One canvas for the whole app, named with the application's name and "(App)": "MyFarm (App)".
  If it does not exist, ask the user, then create it from the Design type and save a copy in
  `design/app/`.
- Naming: feature canvases are the app name plus the feature ("MyFarm app shell"); pages here are
  `App` then `Index`; artboards are named by screen size.
- Page 1, `App`: only full, approved features, one artboard per screen size, playable. States stay on
  each feature's own canvas and are never copied here.
- Page 2, `Index`: one row per feature: what it covers, when it was approved, a link to its feature
  canvas and its folder in the repo.
- A feature is added only after its canvas is approved and checked against its prototype (6b).
- Then `extract`: add the feature's reusable parts and tokens to
  `design/prototype/myfarm-design-system.html`, replacing any section the feature changes.

## Rules

- Steps 1 to 7 happen before the feature is built, with no PR. An issue can be logged early, but a
  feature with a design change is built only after its design is approved.
- Prototypes and canvases are in English only. Languages are checked when the code is built.
- Every design works on all platforms. Breakpoints: phone up to 767px, tablet 768 to 1023px,
  laptop 1024 to 1279px, desktop 1280px and up. The sidebar starts at 1024px. Prototype, review
  and canvas cover all four, checked at 390, 768, 1024 and 1440px.
- Changes asked at step 5 or 6b go back to step 3. Changes to an approved feature start at step 3
  (see "Where to start").
- Claude can run `cds:prototype` itself with the confirmed brief; the user can also start it.
- Impeccable commands run as `/impeccable <command>`; use only the ones the feature needs, and say
  which were skipped.
- Repo folders: `dist/prototypes/<feature>/` for the prototype, `design/<feature>/` for a feature
  canvas copy, `design/app/` for the app canvas.
- Prototypes (the HTML demos) are never committed: they live in `dist/prototypes/<feature>/`, and
  `dist/` is git-ignored. In a cloud session keep them at the same path in the shared project
  folder. Prototypes already committed before Dec 26 stay where they are (Yash, Dec 26).
- No app code before step 8.
- Every improvement to this flow goes into the CDS document, then into these skill files, never
  onto a canvas.

## Open points

- `DESIGN.md` (`document`) is not written yet; the design system page is the source of truth.
- Who the PM or tech designer is, and how they approve.
