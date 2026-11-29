# Tasks

## 1. Tokens and global rules

- [x] 1.1 Add `--mf-ease-out` and `--mf-press` to `_tokens.scss`
- [x] 1.2 Add one global reduced-motion rule in `_animations.scss` (spinners excluded); per-file blocks left in place, they are harmless
- [x] 1.3 Replace the `modalPop` overshoot curve with `--mf-ease-out` at `--mf-dur-base`; use token curves for `fadeIn` and the layout underline
- [x] 1.4 Hover gating written as a plain `@media (hover: hover)` wrap instead of a mixin (component files cannot import the shared one)

## 2. Transitions and press state

- [x] 2.1 Replace all 16 `transition: all` rules (profile-edit-dialog, weather, history-trend, activity-dashboard, activity-detail, home, map) with named properties and token timings
- [x] 2.2 Add `:active` press scale to buttons, chips and interactive cards

## 3. Touch and viewport

- [x] 3.1 Wrap `:hover` rules in the hover-only mixin (shared styles first, then screens)
- [x] 3.2 Change `100vh` to `100dvh` in login, crop-timeline and farm-activity
- [ ] 3.3 Convert clean `px` font sizes to `rem` (deferred: each needs a visual check)

## 4. Verify and close

- [x] 4.1 `npm run lint` and `npm run build`
- [ ] 4.2 On archive: update the `design-system` main spec and tick the roadmap
