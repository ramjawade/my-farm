---
name: design
description: Take a My Farm feature from requirement discussion to an approved design on the canvas, one step at a time. Use when the user wants to design a new feature or redesign an existing one.
---

# Canvas Design System (CDS)

The My Farm design flow, on top of the Impeccable skill and Emil Kowalski's design skills.

Run one step at a time. Ask one question at a time. Stop at every gate and wait for the user.
Designs are HTML, never PNG. Start from `design/prototype/` and use the UI design system in
`design/prototype/myfarm-design-system.html`.

| # | Step | Tool | Output | Gate |
|---|---|---|---|---|
| 0 | Setup | `cds:setup` | `PRODUCT.md`, a working browser, token check | Open token differences settled |
| 1 | Requirement discussion | `/impeccable shape` | Short design brief | User confirms the brief |
| 2 | Versions | `/prototype <brief>` (Claude or the user) | Three HTML demos with a picker | Loop until the user approves one |
| 3 | Refine, in HTML | `layout`, `typeset`, `colorize`, `clarify`, `animate`, `onboard` | Detailed design | - |
| 4 | Review, in a browser | `detect`, `measure`, `critique`, `audit`, `harden`, `adapt`, then `polish` | Final design and states, findings fixed in the same step | - |
| 5 | Technical approval | PM or tech designer | Approved design and technical design | Approval |
| 6 | Move to canvas | `cds:canvas` | Feature canvas. Page 1: final, one artboard per width. Page 2: all states | - |
| 6b | Check the canvas | Browser, side by side with the prototype | Canvas matches the prototype | User approves the canvas |
| 7 | Main app canvas | `extract`, `document` | Feature added to the main app canvas; design system updated | - |
| 8 | Build | Repo pipeline in `CLAUDE.md` | Issue, plan, code, PR | User approves plan, then merges |

## Setup (step 0)

Run `cds:setup` quietly. `init` runs once; once `PRODUCT.md` exists it loads the context and runs
the token check for the feature.

## Step 2 loop

1. `/prototype` proposes three versions.
2. The user checks them.
3. Combine, remove or add as asked, rebuild in the same picker, and go back to 2.
4. Leave the loop only when the user approves one version; then go to step 3 (Refine).

## Rules

- Steps 1 to 7 happen before the feature is built, with no PR. An issue can be logged early, but a
  feature with a design change is built only after its design is approved.
- Prototypes and canvases are in English only. Languages are checked when the code is built.
- Every design works on all platforms: mobile (390px), tablet (768px), laptop (1280px) and desktop (1920px). Take the widths from the design
  system's breakpoints once they are set. Prototype, review and canvas cover all four.
- Changes asked at step 5 or 6b go back to step 3.
- Claude can run `/prototype` itself with the confirmed brief; the user can also start it.
- Impeccable commands run as `/impeccable <command>`; use only the ones the feature needs.
- No app code before step 8.

## Review (step 4)

- Open the design in a real browser (see `cds:setup`) at all four widths, light and dark.
- Run `detect` and `measure` (align, optical) on the rendered page, then `critique` and `audit`, and
  fix what they find in the same step before `harden`, `adapt` and `polish`.
- End the step with a short list of which commands ran and what each found. Say plainly if one
  could not run.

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
- Then `extract`: add the feature's reusable parts and tokens to
  `design/prototype/myfarm-design-system.html`, replacing any section the feature changes.

## Open points

- `DESIGN.md` (`document`) is not written yet; the design system page is the source of truth.
- Desktop breakpoint: the design system says 768px, the app shell prototype says 992px.
- Who the PM or tech designer is, and how they approve.
