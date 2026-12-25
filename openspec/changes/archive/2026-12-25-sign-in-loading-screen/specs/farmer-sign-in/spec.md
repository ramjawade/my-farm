# Spec Delta

## MODIFIED Requirements

### Requirement: Mistakes are explained next to the input
Each step SHALL validate before going on and SHALL show a short translated message in an alert banner, with the offending input shaking once: a number with fewer than 10 digits, a PIN shorter than 4, a name shorter than 3 characters, and new PINs that do not match. A wrong PIN SHALL clear the PIN and say so. A locked account and an unreachable server SHALL each show their own message. Typing again SHALL clear the message. A new farmer SHALL never be created while the server cannot be reached.

#### Scenario: Short number
- **WHEN** a farmer taps Next with 7 digits entered
- **THEN** "कृपया 10 अंकी नंबर टाका" appears in the alert banner and the number slots shake

#### Scenario: Wrong PIN
- **WHEN** a farmer enters a wrong PIN
- **THEN** the PIN is cleared, "चुकीचा PIN. पुन्हा प्रयत्न करा." is shown, and they can try again

#### Scenario: PINs do not match
- **WHEN** the repeated PIN differs from the new PIN
- **THEN** both are cleared, the screen returns to "Choose a new PIN" and a mismatch message is shown

#### Scenario: Server unreachable
- **WHEN** the server answers with an unexpected error at the PIN step, or cannot be reached at the final step
- **THEN** a retry message is shown and no account is created or signed in

### Requirement: The screen is accessible and reassuring
Every step SHALL be usable by keyboard and screen reader: the step title is a heading, the number and PIN fields announce their label and how many digits are entered, keys have accessible names ("Delete", "Next"), errors are announced, and focus moves to the name field on the name step. While a request is running the pad SHALL be disabled and the Next key SHALL show a spinner, until the loading screen replaces the pad. A line "तुमची माहिती सुरक्षित आहे" ("Your information is safe with us") SHALL appear under the card.

#### Scenario: Screen reader announcement
- **WHEN** a wrong PIN is rejected
- **THEN** the error banner is announced without moving focus away from the PIN

#### Scenario: Busy
- **WHEN** a farmer taps Next and the server is still answering
- **THEN** the number pad is disabled and Next shows a spinner until the answer arrives or the loading screen opens

#### Scenario: Name step focus
- **WHEN** the name step opens
- **THEN** the full name field has focus

### Requirement: Sign-in waits for a sleeping server
When the PIN step's request gets no answer or a gateway error (502, 503 or 504), the app SHALL try again after a short pause (2 s, 4 s, then every 8 s), with no overall time limit, until the server answers or the farmer cancels; a try with no reply after 90 seconds SHALL be dropped and tried again. It SHALL NOT try again after any other answer from the server (wrong PIN, new number, lock, other errors). If the request has no answer after 3 seconds, the sign-in card SHALL replace the PIN entry and number pad with a loading screen showing a progress indicator and a translated message; no waking note SHALL show on the PIN screen. The message SHALL say the server is waking up and the first sign-in can take a minute or two, SHALL change at 20 seconds to ask the farmer to keep the screen open and at 60 seconds to say it is still trying and to check the internet connection or change the number. The loading screen SHALL take focus when it opens and each message SHALL be announced politely. An answer SHALL leave the loading screen: success continues to the welcome, a new number to the name step, and a wrong PIN or lock back to the PIN screen with its message. If the server answers with another error, the PIN screen SHALL show the unreachable message with a "Try again" button that sends the same number and PIN again. The sign-in request SHALL NOT show the app-wide "server unreachable" toast. The loading screen SHALL offer "Change number". Tapping it, or leaving the sign-in screen, SHALL cancel the pending sign-in: the request in flight is cancelled, no further try is made, and nothing from that sign-in happens later.

#### Scenario: Server asleep, then up
- **WHEN** a farmer enters the right PIN and the first two tries get no answer and a 502
- **THEN** the app tries again on its own and signs the farmer in, with no error shown

#### Scenario: Slow answer opens the loading screen
- **WHEN** the PIN step has waited 3 seconds
- **THEN** the loading screen replaces the number pad and shows "सर्व्हर सुरू होत आहे. पहिल्यांदा लॉगिनला एक-दोन मिनिटे लागू शकतात.", and the message changes at 20 and 60 seconds

#### Scenario: Fast answer
- **WHEN** the server answers within 3 seconds
- **THEN** the loading screen never opens

#### Scenario: Wrong PIN is not retried
- **WHEN** the server answers that the PIN is wrong
- **THEN** the app asks once, clears the PIN and shows the wrong-PIN message straight away

#### Scenario: Very slow server
- **WHEN** the server first answers after five minutes
- **THEN** the loading screen is still open and the farmer is signed in

#### Scenario: Phone offline
- **WHEN** the phone has no network for more than a minute and then gets it back
- **THEN** the loading screen asks to check the connection, keeps trying and signs the farmer in

#### Scenario: Unexpected error
- **WHEN** the server answers with a 500
- **THEN** the PIN screen shows "Cannot reach the server" and "Try again", with no account created or signed in

#### Scenario: Trying again
- **WHEN** a farmer taps "Try again" after that message
- **THEN** the same number and PIN are sent again without retyping

#### Scenario: Changing the number while waiting
- **WHEN** a farmer taps "Change number" on the loading screen
- **THEN** the number step opens with no message or error, the old number is never signed in, and the corrected number can sign in

#### Scenario: Leaving the screen while waiting
- **WHEN** a farmer leaves the sign-in screen while the loading screen is open
- **THEN** the app stops trying, and does not later sign them in or move them to the map
