---
name: design
description: Take a feature from requirement discussion to an approved design on the canvas, one step at a time; also takes changes to an already approved feature. Use when the user wants to design a new feature, redesign one, or improve a feature whose design is already approved.
---

# Canvas Design System (CDS)

A design flow on top of the Impeccable skill and Emil Kowalski's design skills.

Read `cds.config.json` at the repo root first; if it is missing, run `cds:setup`. The app name,
paths, breakpoints, themes, design language, approver and project rules (`notes`) all come from it.

Run one step at a time. Ask one question at a time. Stop at every gate and wait for the user.
Designs are HTML, never PNG. Use the design system pages named in the config.

| # | Step | Tool | Output | Gate |
|---|---|---|---|---|
| 0 | Setup | `cds:setup` | Design system, config, product notes, a working browser, token check | Open token differences settled |
| 1 | Requirement discussion | `/impeccable shape` | Short brief with the scope locked | User confirms the brief |
| 2 | Versions | `cds:prototype` (Claude or the user starts it) | Three HTML demos with a picker, navigation checked | Loop until the user approves one |
| 3 | Refine, in HTML | `layout`, `typeset`, `colorize`, `clarify`, `animate`, `onboard` | Detailed design with every state built | User confirms the state list |
| 4 | Review, in a browser | `detect`, `measure`, `critique`, `audit`, `harden`, `adapt`, then `polish` | Final design and states, findings fixed in the same step, scores | Browser check passes and no state is missing |
| 5 | Technical approval | The config's `approver`; skipped if none | Approved design and technical design | Their approval |
| 6 | Move to canvas | `cds:canvas` | Feature canvas. Page 1: final, every size in one row. Page 2: all states, one row per state | - |
| 6b | Check the canvas | Browser, side by side with the prototype | Canvas matches the prototype | User approves the canvas |
| 7 | Main app canvas | `extract`, `document` | Feature added to "<app name> (App)"; design system updated | - |
| 8 | Build | The config's `build` process | Issue, plan, code, PR | User approves plan, then merges |

## Where to start

- **New feature or redesign:** step 0, then step 1.
- **Change to an approved feature** (it is already on the app canvas): skip steps 1 and 2 and size
  the change (below).

## Change size

State the size and the reason in one line; the user can change it. If the work grows, stop and move
up a size. Start from the approved prototype in the prototype folder (or the older prototype folder).

| Size | What counts | Path | The user approves |
|---|---|---|---|
| Small | Wording, colour or spacing inside one feature; same layout and states | Edit the prototype, check the affected screens in a browser (all widths and themes), update those artboards and check them against the prototype (6b), update the App page and Index date. No step 5. | Once, after the artboards |
| Medium | A new state, a layout change, or a change to a shared token or part | Confirm the scope in one line, refine, review what changed, step 5 if there is an approver, update the feature's canvas (6) and check it (6b), update the App page and Index date | Once, on the canvas |
| Large | A new user flow, or changed navigation | The full flow from step 1 | Every gate |

Step 8 is the same for every size. A change to a shared token or part is never small: list the
features that use it. Their canvases are updated when each is next changed, unless the user asks
sooner. Always update the feature's existing canvas, never a new one.

## Setup (step 0)

Run `cds:setup` quietly. It runs once; after that it only runs the token check for the feature.

## Requirement (step 1)

Run `/impeccable shape`, then write a short brief with two lists: **In scope** and **Out of
scope**. The user confirms it. From then on the scope is locked: anything extra that comes up in
later steps is flagged to the user in one line, never added. A scope change goes back to this step.

## Versions (step 2)

1. `cds:prototype` proposes three versions, each with navigation checked in a browser at every
   configured width.
2. The user checks them.
3. Combine, remove or add as asked, rebuild in the same picker, and go back to 2.
4. Leave the loop only when the user approves one version; then go to step 3 (Refine).

## Refine (step 3)

- First list the feature's states and confirm the list with the user in one question. Check each
  of: default, empty, loading, error, success, disabled, long text and offline, plus the
  feature's own steps. Drop only a state that cannot happen, and say why.
- Build every confirmed state into the prototype HTML, at every width and theme, with a
  state switch in the harness so each one can be opened directly.
- Then refine with the Impeccable commands the feature needs.

## Review (step 4)

- **State check first:** open every confirmed state at every width. If any state is missing or
  broken, the review fails: go back to step 3 and build it. The canvas never finds a state that
  the prototype lacks.

- Open the design in a real browser (see `cds:setup`) at every breakpoint's `check` width, in
  every theme. A screenshot alone is not a review: without a browser check that passes, there
  is no sign-off.
- Run `detect` and `measure` (align, optical) on the rendered page, then the full `critique` and
  `audit` with their scores (critique's heuristics out of 40, audit's dimensions 0 to 4). Fix what
  they find in the same step, then run `harden`, `adapt` and `polish`.
- End the step with a short list: each command that ran and what it found, each that was skipped
  and why, and the scores before and after the fixes. Say plainly if one could not run.

## Main app canvas (step 7)

- One canvas for the whole app, named with the app name and "(App)", such as "Acme (App)".
  If it does not exist, ask the user, then create it from the Design type and save a copy in
  the config's `appCanvas` folder.
- Naming: feature canvases are the app name plus the feature ("Acme sign-in"); pages here are
  `App` then `Index`; artboards are named by screen size.
- Page 1, `App`: only full, approved features, one artboard per screen size, playable. States stay on
  each feature's own canvas and are never copied here.
- Page 2, `Index`: one row per feature: what it covers, when it was approved, a link to its feature
  canvas and its folder in the repo.
- A feature is added only after its canvas is approved and checked against its prototype (6b).
- Then `extract`: add the feature's reusable parts and tokens to
  the design system pages, replacing any section the feature changes. With `source` `page`, ask
  before writing into the pages. With `source` `code`, list the new values; step 8 adds them to the
  code.

## Rules

- Steps 1 to 7 happen before the feature is built, with no PR. An issue can be logged early, but a
  feature with a design change is built only after its design is approved.
- Prototypes and canvases use the config's `language` only. Other languages are checked when the
  code is built.
- Every design works at every configured breakpoint; the sidebar starts at `sidebarFrom`.
  Prototype, review and canvas cover every breakpoint.
- Changes asked at step 5 or 6b go back to step 3.
- Claude can run `cds:prototype` itself with the confirmed brief; the user can also start it.
- Impeccable commands run as `/impeccable <command>`; use only the ones the feature needs, and say
  which were skipped.
- Prototypes (the HTML demos) are never committed: they live in `<prototypes>/<feature>/`, which git
  ignores. In a cloud session keep them at the same path in the shared project folder. Older
  prototypes that are already committed stay where they are.
- Feature canvas copies go in `<canvas>/<feature>/`, the app canvas copy in `appCanvas`.
- No app code before step 8.
