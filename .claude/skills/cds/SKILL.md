---
name: cds
description: Take a My Farm feature from requirement discussion to an approved design on the canvas, one step at a time. Use when the user wants to design a new feature or redesign an existing one.
---

# Canvas Design System (CDS)

The My Farm design flow, on top of the Impeccable skill and Emil Kowalski's design skills.

Run one step at a time. Ask one question at a time. Stop at every gate and wait for the user.
Designs are HTML, never PNG. Start from `design/prototype/` and use the UI design system in
`design/prototype/myfarm-design-system.html`.

| # | Step | Tool | Output | Gate |
|---|---|---|---|---|
| 0 | Setup, automatic | `/impeccable init` (CDS runs it) | `PRODUCT.md` | None, runs in the background |
| 1 | Requirement discussion | `/impeccable shape` | Short design brief | User confirms the brief |
| 2 | Versions | User types `/prototype <brief>` | Three HTML demos with a picker | Loop until the user approves one |
| 3 | Refine, in HTML | `layout`, `typeset`, `colorize`, `clarify`, `animate`, `onboard` | Detailed design | - |
| 4 | Review | `critique`, `audit`, `harden`, `adapt`, then `polish` | Final design and states | - |
| 5 | Move to canvas | `cds-canvas` skill | New feature canvas. Page 1: final. Page 2: all states | User approves |
| 6 | Technical approval | PM or tech designer | Approved design and technical design | Approval |
| 7 | Main app canvas | `extract`, `document` | Feature merged; design system updated | - |
| 8 | Build | Repo pipeline in `CLAUDE.md` | Issue, plan, code, PR | User approves plan, then merges |

## Setup (step 0)

Run this yourself at the start, quietly; do not ask the user to run anything.

1. If `PRODUCT.md` is missing, run Impeccable's `init` flow. Fill it from the existing product
   description (`ROADMAP.md`, `README.md`, `openspec/`). Ask only about a gap that blocks the
   current feature, and mark anything unknown as an open decision.
2. Emil's skills have no setup step of their own. Read `PRODUCT.md` and
   `design/prototype/myfarm-design-system.html`, and hold every Impeccable and Emil skill to them.

## Step 2 loop

1. `/prototype` proposes three versions.
2. The user checks them.
3. Combine, remove or add as asked, rebuild in the same picker, and go back to 2.
4. Leave the loop only when the user approves one version; then go to step 3 (Refine).

## Rules

- Changes asked at step 5 or 6 go back to step 3.
- `/prototype` can only be started by the user. Give them the exact line to send; do not imitate it.
- Impeccable commands run as `/impeccable <command>`; use only the ones the feature needs.
- No app code before step 8.

## Open points

- Shell canvas, system design library and per-feature system design: not created yet.
- Who the PM or tech designer is, and how they approve.
