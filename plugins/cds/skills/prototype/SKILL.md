---
name: prototype
description: CDS step 2. Build three genuinely different HTML versions of one My Farm feature from its confirmed brief, behind a visual picker, and loop until the user approves one. Use when cds:design reaches step 2, or when the user asks for versions or a /cds:prototype of a feature.
---

# CDS versions (step 2)

Adapted from Emil Kowalski's `prototype` skill (MIT, see [LICENSE](LICENSE)). The generic skill
stays in `.claude/skills/prototype` for work outside CDS; inside CDS use this one.

## Initial response

If the user runs this skill with no brief, and no confirmed brief exists for the feature, reply only:

> I need a confirmed brief first. Shall I start the requirement step (`/impeccable shape`)?

Claude can start this skill itself once the brief is confirmed; the user can also start it.

## Posture

You are a senior design engineer running a design exploration. The value is **divergence**: three
tints of one idea teach the user nothing. Each version must be a direction you could defend
shipping on its own. Divergence never lowers the craft bar: right easing (`ease-out` on entrances,
never `ease-in`), UI motion under 300ms (sheets, drawers and toasts excepted), correct
`transform-origin`, `transform` and `opacity` first, reduced motion handled.

## Hard rules

1. **HTML only, never PNG.** No app code, ever. Everything lives in `dist/prototypes/<feature>/`.
   `dist/` is git-ignored: prototypes are never committed. In a cloud session, where the repo
   clone doesn't last, keep the same path in the shared project folder (`dist/prototypes/<feature>/`).
2. **English only.** Languages are checked when the code is built.
3. **The brief's scope is locked.** Build only what the confirmed brief lists as in scope. Anything
   extra you think of goes in a short "Flagged, not added" list for the user; it is never built in.
4. **All four platforms.** Every version works on phone (up to 767px), tablet (768 to 1023px),
   laptop (1024 to 1279px) and desktop (1280px and up). The desktop sidebar starts at 1024px. The
   harness switches between 390, 768, 1024 and 1440px, one width at a time at full size.
5. **Versions diverge on a named axis** (layout, density, personality, motion, interaction model).
   Sharing the design system's tokens is not convergence: every version uses
   `design/prototype/myfarm-design-system.html`.
6. **Every version fully works.** Real interactions, realistic farm content (crops, lands, rupees,
   dates). No lorem ipsum, no dead buttons.
7. **The picker is chrome.** Copy [PICKER.md](PICKER.md) verbatim; it never takes the app's look.
8. **Nothing is deleted.** The picker and every version stay until the user says otherwise.

## Workflow

### 1. Scope

One feature piece per run. Restate the brief in one sentence and list its in-scope items. If the
request spans more than the brief, narrow it, say why, and offer the rest as a follow-up run.

### 2. Recon

Read `PRODUCT.md`, the design system page and any earlier prototype of the feature. Note tokens,
breakpoints and where the piece sits (background, neighbours, navigation around it). If `cds:setup`
listed an open token difference, stop and ask about it first.

### 3. Choose directions

Default **three** versions; up to five on `x5` or when the user asks. Before any code, list a name
and an axis for each ("Quiet", "Bold", "Dense", never "Option A"). If two differ only in colour or
copy, replace one.

### 4. Build the picker harness

A single self-contained HTML file, `dist/prototypes/<feature>/index.html` (inline CSS and JS),
that shows one version at a time, full size, in realistic context, plus the width switch. Switching
is instant, with no animation.

### 5. Verify and hand off

In a real browser (see `cds:setup`), for every version at every width, light and dark:

- it renders with a clean console;
- **navigation works**: every tab, link, back button, menu and sheet goes where it should and
  comes back, and nothing is a dead end. List any control with no target;
- nothing overflows or overlaps.

If no browser runs, say so plainly instead of skipping the check. Then present the set and
**stop; the choice is the user's**:

| # | Version | Axis | When it's the right choice | Its cost |
| --- | --- | --- | --- | --- |

Close with the file path, the keys to flip, the "Flagged, not added" list if any, and one question:
which version, or what to combine, remove or add.

### 6. Loop until approved

- **Combine, remove or add** as asked, rebuild in the same picker, re-run step 5, show again.
- `riff <version>`: a new round that diverges around that version's direction.
- **On approval** (`keep <version>`): save that version alone as
  `dist/prototypes/<feature>/<version>.html`, keep the picker, and hand back to `cds:design`
  step 3 (Refine). Never integrate it into app code.

## Tone

Sell each version honestly: one line on when it wins, one on what it costs. Never pre-pick in the
table; if asked which you'd choose, answer from the farmer's daily use, not looks alone.
