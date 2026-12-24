# Tasks

## 1. Prototype

- [x] 1.1 Add the three waking notes (Marathi, Hindi, English) to the Sign in screen in `design/prototype/myfarm-prototype.html`, with a demo number ending in 9; verify the prototype script parses.

## 2. Retry

- [x] 2.1 Add `errorToast` and `timeoutMs` options to `HttpService.post`; verify with specs that an opted-out POST rethrows without a toast and a POST past its timeout rejects with `TimeoutError` and is cancelled.
- [x] 2.2 Retry `createSession` on status 0, 502, 503 and 504 with 2 s, 4 s, then 8 s pauses inside a 60 s budget, each try limited to the time left, no toast and no top loader; verify with specs: retries then signs in, 503 and 504 retried, 401/404/429 and 500 not retried, gives up within 60 s, a hanging request is stopped at 60 s.

## 3. Note on screen

- [x] 3.1 Add `login.waking1..3` in `en.json`, `hi.json`, `mr.json`; verify `npm run i18n:check`.
- [x] 3.2 Show the staged note (3 s, 20 s, 40 s) under the PIN while the PIN request runs, `role="status"`, cleared when it ends; verify with the login spec that the note changes at each stage and goes away on the answer.

## 4. Finish

- [x] 4.1 `npm run lint`, `npm run format:check` and `npm run build` pass locally (unit tests run in CI; no Chrome here).
- [x] 4.2 Open a draft PR; CI green.
- [x] 4.3 Archive the change on the branch (sync `openspec/specs/farmer-sign-in`) and mark the PR ready; Yash checks the note's wording before he merges.
