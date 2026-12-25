# Tasks

One PR on this branch. Frontend only. Load the `angular-best-practices` skill before writing code.

## 1. Scene ids

- [x] 1.1 Give each `WarliSceneComponent` instance its own pattern and figure ids; verify with a component spec that two instances share no id and that every `url(#…)` and `href` points inside its own SVG.

## 2. Movement

- [x] 2.1 Add `--mf-dur-ambient` to `_tokens.scss` and the motion tokens in `design/prototype/myfarm-design-system.html`.
- [x] 2.2 Add the wrappers, the split tail path, the far flock, the wider sprout strip and the keyframe loops inside `prefers-reduced-motion: no-preference`, as in `design.md`; verify the component stylesheet stays within the build budget.

## 3. Check

- [x] 3.1 On the running app, phone and wide widths, light and dark: every part in `design.md` moves, nothing is clipped or out of place.
- [x] 3.2 With reduced motion emulated the scene is still and matches the drawing before the change, plus the far flock.
- [x] 3.3 Type a number and PIN with the CPU throttled 6x; no visible lag. Follow decision 6 if there is. Measured in headless Chromium at 6x: frame times were the same moving and still (median 16.7 ms); a real low-end phone was not tried.
- [ ] 3.4 `npm run lint`, `npm run format:check` and `npm run build` pass; unit and e2e tests green in CI.

## 4. Finish

- [x] 4.1 Open a draft PR with `Refs #425`; CI green.
- [ ] 4.2 Archive the change on the branch (sync `openspec/specs/farmer-sign-in`) and mark the PR ready.
- [ ] 4.3 After deploy, check the live sign-in screen on a phone and a desktop.
