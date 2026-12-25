# Tasks

One PR on this branch. Frontend only. Load the `angular-best-practices` skill before writing code.

## 1. Scene ids

- [ ] 1.1 Give each `WarliSceneComponent` instance its own pattern and figure ids; verify with a component spec that two instances share no id and that every `url(#…)` and `href` points inside its own SVG.

## 2. Movement

- [ ] 2.1 Add `--mf-dur-ambient` to `_tokens.scss` and the motion tokens in `design/prototype/myfarm-design-system.html`.
- [ ] 2.2 Add the wrappers, the split tail path, the wider sprout strip and the six keyframe loops inside `prefers-reduced-motion: no-preference`, as in `design.md`; verify the component stylesheet stays within the build budget.

## 3. Check

- [ ] 3.1 On the running app, phone and wide widths, light and dark: all six parts move, nothing is clipped or out of place.
- [ ] 3.2 With reduced motion emulated the scene is still and matches the drawing before the change.
- [ ] 3.3 Type a number and PIN with the CPU throttled 6x; no visible lag. Follow decision 6 if there is.
- [ ] 3.4 `npm run lint`, `npm run format:check` and `npm run build` pass; unit and e2e tests green in CI.

## 4. Finish

- [ ] 4.1 Open a draft PR with `Refs #425`; CI green.
- [ ] 4.2 Archive the change on the branch (sync `openspec/specs/farmer-sign-in`) and mark the PR ready.
- [ ] 4.3 After deploy, check the live sign-in screen on a phone and a desktop.
