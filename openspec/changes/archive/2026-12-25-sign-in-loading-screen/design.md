# Design

## Context

`LoginComponent.submitPin()` sets `busy`, starts three timers (`WAKE_STAGE_MS`: 3 s, 20 s, 40 s) that set `wakeStage`, and awaits `SessionAuthService.createSession`, which retries status 0, 502, 503 and 504 within `WAKE_BUDGET_MS` = 60 s. The note renders under the PIN boxes. "Change" and leaving the screen abort the request.

## The failure on 25 December

Render app logs for `myfarm-api`, times in UTC:

| Time | Log |
|---|---|
| 15:00:40 | start command runs (`alembic upgrade head && uvicorn …`) |
| 15:00:59 | alembic connects (19 s later) |
| 15:01:16 | uvicorn starts the server and listens (36 s after the command) |
| 15:01:17 | first preflight for `/auth/session` answered |
| 15:01:21 | `POST /auth/session` answers 200 (4 s after the preflight) |

So the app served nothing for at least 36 s after the start command, and Render's own time to start the instance comes before that. The farmer got "Cannot reach the server". When they tapped Next is not logged, so it is an inference that the whole wait passed 60 s. One cold start is also a small sample.

## Requirement from the owner

"We do not have to wait. I mean, add the fixed wait. Wait for the API." Read as: no fixed give-up time; wait until the API answers. The other reading ("add a fixed wait") is the first open question on the PR.

## Decisions

**1. A state of the sign-in card, not a new route.** The loading screen replaces the card's content (title, PIN boxes, pad) while the step stays `pin`; the hero and language switch stay. It is driven by the existing `wakeStage() > 0`.
- The PIN stays in the component's memory: nothing to pass through a URL or router state, and no guard for someone opening a loading URL directly.
- Cancel on leaving, via `DestroyRef`, keeps working unchanged.
- Alternative: a `/login/loading` route. It gives the phone's back button a target, but needs the PIN and the pending request moved into a service.

**2. Move after 3 seconds, not at once.** A warm server answers in well under that, so a normal sign-in keeps the spinner on Next and does not flash a second screen.

**3. No give-up time.** `WAKE_BUDGET_MS` is removed. `createSession` loops until an answer or an abort; retry delays stay 2 s, 4 s, then every 8 s. "Waking" stays status 0, 502, 503 and 504. Each try still has its own limit (90 s, new constant `WAKE_ATTEMPT_MS`), so a dead connection cannot hang the loop; hitting it (`TimeoutError`) is retried too. Any other answer ends the wait at once.

**4. Messages.** Stages move to 3 s, 20 s and 60 s. `login.waking1` says "a minute or two". `login.waking3` replaces "Almost there…", which would be untrue in a long wait, with "Still trying. Check your internet connection, or change the number." Progress is an indeterminate Bootstrap bar; no percentage.

**5. An error returns to the PIN screen with a retry button.** The issue asks for failures to return to sign-in with the message. `unreachable` now means only a real error answer (500 or an unexpected 4xx). The PIN is already kept, so "Try again" under the message just calls `submit()` again. Wrong PIN and lock clear the PIN as today and get no button.

```mermaid
stateDiagram-v2
  [*] --> Pin
  Pin --> Sending: Next
  Sending --> Loading: no answer after 3 s
  Loading --> Loading: waking, retry
  Sending --> Welcome: ok
  Loading --> Welcome: ok
  Sending --> Pin: wrong PIN / locked
  Loading --> Pin: wrong PIN / locked
  Sending --> Name: no account
  Loading --> Name: no account
  Sending --> Failed: other server error
  Loading --> Failed: other server error
  Failed --> Sending: Try again
  Loading --> Number: Change number (abort)
```

`Failed` is the PIN step with the error and the button, not a new step.

## Accessibility

The loading screen's heading takes focus when it opens. The message sits in a `role="status"` region that stays in the DOM, so each change is announced. The progress bar is decorative (`aria-hidden`) and does not animate with reduced motion. The hidden pad and keyboard handler take no input (`busy` is still true).

## Risks

- **Phone offline:** status 0 looks the same as a sleeping server, so the loading screen stays until the network returns or the farmer changes the number. The 60-second message points at the connection.
- **Server truly down** (failed deploy, suspended service, database down): the same, the screen waits for ever. An unhandled 500 has no CORS headers, so it also arrives as status 0 and is retried.
- A connection that drops after the server has read the PIN means the PIN is sent again; with a wrong PIN this can count twice towards the lock.
- The phone's back button leaves `/login` altogether (which cancels the sign-in); it does not return to the number step.
- The overlay's slow-start line still says "up to a minute"; it covers other loads and is left alone.
