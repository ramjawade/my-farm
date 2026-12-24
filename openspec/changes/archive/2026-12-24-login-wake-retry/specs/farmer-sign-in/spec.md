# Spec Delta

## ADDED Requirements

### Requirement: Sign-in waits for a sleeping server
When the PIN step's request gets no answer or a gateway error (502, 503 or 504), the app SHALL try again after a short pause (2 s, 4 s, then every 8 s) for up to 60 seconds in all, and SHALL NOT try again after any other answer from the server (wrong PIN, new number, lock, other errors). While the PIN step waits, a translated note SHALL appear under the PIN after 3 seconds saying the server is waking up and the first sign-in can take up to a minute, SHALL change at 20 seconds to ask the farmer to keep the screen open and at 40 seconds to say it is almost ready, and SHALL disappear when the wait ends. If no answer comes within 60 seconds, the existing unreachable message SHALL show. The sign-in request SHALL NOT show the app-wide "server unreachable" toast.

#### Scenario: Server asleep, then up
- **WHEN** a farmer enters the right PIN and the first two tries get no answer and a 502
- **THEN** the app tries again on its own and signs the farmer in, with no error shown

#### Scenario: Waking note
- **WHEN** the PIN step has waited 3 seconds
- **THEN** "सर्व्हर सुरू होत आहे. पहिल्यांदा लॉगिनला एक मिनिटापर्यंत वेळ लागू शकतो." shows under the PIN and is announced politely, and it changes at 20 and 40 seconds

#### Scenario: Wrong PIN is not retried
- **WHEN** the server answers that the PIN is wrong
- **THEN** the app asks once, clears the PIN and shows the wrong-PIN message straight away

#### Scenario: Server never wakes
- **WHEN** no answer comes within 60 seconds
- **THEN** the waking note goes away and "Cannot reach the server" shows, with no account created or signed in
