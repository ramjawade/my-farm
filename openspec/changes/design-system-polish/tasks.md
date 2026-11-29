# Tasks

## 1. Tokens and global rules

- [ ] 1.1 Add `--mf-ease-out` and `--mf-press` to `_tokens.scss`
- [ ] 1.2 Add one global reduced-motion rule in `_animations.scss` (spinners excluded); remove redundant per-file blocks in login, chat-panel and `_sheet`
- [ ] 1.3 Replace the `modalPop` overshoot curve with `--mf-ease-out` at `--mf-dur-base`; use token curves for `fadeIn` and the layout underline
- [ ] 1.4 Add a `hover-only` SCSS mixin

## 2. Transitions and press state

- [ ] 2.1 Replace all 16 `transition: all` rules (profile-edit-dialog, weather, history-trend, activity-dashboard, activity-detail, home, map) with named properties and token timings
- [ ] 2.2 Add `:active` press scale to buttons, chips and interactive cards

## 3. Touch and viewport

- [ ] 3.1 Wrap `:hover` rules in the hover-only mixin (shared styles first, then screens)
- [ ] 3.2 Change `100vh` to `100dvh` in login, crop-timeline and farm-activity
- [ ] 3.3 Convert clean `px` font sizes to `rem`

## 4. Verify and close

- [ ] 4.1 `npm run lint` and `npm run build`
- [ ] 4.2 On archive: update the `design-system` main spec and tick the roadmap
