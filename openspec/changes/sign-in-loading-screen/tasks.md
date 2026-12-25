# Tasks

## 1. Prototype

- [ ] 1.1 Show the loading screen and the "Try again" state on the Sign in screen in `design/prototype/myfarm-prototype.html` (demo number ending in 9) and get the owner's approval before any app code (CLAUDE.md step 1a); verify the prototype script parses.

## 2. Wait for the API

- [ ] 2.1 In `SessionAuthService.createSession`, remove `WAKE_BUDGET_MS`, loop until an answer or abort, limit each try to `WAKE_ATTEMPT_MS` (90 s) and retry on its timeout; verify with specs: signs in after a long run of failures, a hanging try is retried, 401/404/429/500 end at once, abort stops the loop.

## 3. Loading screen

- [ ] 3.1 Update `login.waking1` and `login.waking3` and add the loading heading, "Change number" and "Try again" strings in `en.json`, `hi.json`, `mr.json`; verify `npm run i18n:check`.
- [ ] 3.2 In `LoginComponent`, swap the card's PIN entry and pad for the loading screen when `wakeStage() > 0` (stages 3 s, 20 s, 60 s), remove the note from the PIN screen, focus the heading, keep the status region announced; verify with specs: no screen on a fast answer, opens at 3 s, messages change, each outcome lands on the right step.
- [ ] 3.3 Add "Change number" (calls `changeNumber()`); verify with a spec that the request is aborted and nothing happens later.
- [ ] 3.4 Add "Try again" under the unexpected-error message on the PIN step; verify with a spec that it sends the same number and PIN and that a wrong PIN shows no button.

## 4. Finish

- [ ] 4.1 `npm run lint`, `npm run format:check`, `npm run build`; CI green.
- [ ] 4.2 Archive the change on the branch (sync `openspec/specs/farmer-sign-in`, including its Purpose flowchart) and mark the PR ready.
