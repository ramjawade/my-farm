# Proposal

## Why

A review of the app's styles against `design/prototype/myfarm-design-system.html` found the colour, spacing and layer tokens solid but motion and touch behaviour drifting from it: 16 `transition: all` rules with hard-coded timings, a bouncing dialog entrance the design system never specified, almost no press feedback, hover styles that stick on phones, `100vh` heights that overshoot on mobile browsers, and reduced-motion handled in only three files. Farmers use the app on phones, so these gaps are felt most there.

## What Changes

- Add a stronger ease-out curve and a press-scale token (`--mf-ease-out`, `--mf-press`), matching the updated design system.
- Replace every `transition: all` with named properties and token timings; replace hard-coded durations and curves in shared styles with tokens.
- Remove the overshoot from the dialog entrance (`modalPop`) so it matches the design system's calm pop-in.
- Add a pressed state (scale to 97%) to buttons, chips and tappable cards.
- Apply hover styles only on devices with a real pointer.
- Use `100dvh` instead of `100vh` for full-height screens.
- Honour reduced motion globally in one place.
- Convert the remaining literal `px` font sizes to `rem`, case by case.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `design-system`: buttons gain a pressed state; dialogs enter without overshoot; motion becomes tokenised; hover, full-height and reduced-motion rules added.

## Impact

- `projects/home/src/styles/_tokens.scss`, `styles/components/*`, `_bootstrap-bridge.scss` and about 10 component stylesheets (profile edit dialog, weather, history trend, activity dashboard and detail, home, map, login, crop timeline, farm activity).
- `design/prototype/myfarm-design-system.html` already updated on this branch (approved).
- No API, data or routing change; no new dependencies.
