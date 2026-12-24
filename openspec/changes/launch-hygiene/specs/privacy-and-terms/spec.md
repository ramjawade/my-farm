# Spec Delta

## Purpose

The Privacy and terms page tells a farmer, in plain words and in their language, what MyFarm keeps about them, who can see it, how to get their data removed, and how far to trust its weather, prices and assistant. It also gives them a phone number to call for help.

## ADDED Requirements

### Requirement: Privacy and terms answers six questions
The Privacy and terms page SHALL show the title "Privacy and terms", the date the wording last changed, and six questions that open and close: what the app keeps about the farmer, who can see it, how long it is kept, whether they can delete their data, whether to trust the weather and prices, and how to look after their PIN. The first question SHALL be open when the page opens, and more than one question MAY be open at once. Each answer SHALL be short, in plain words, and SHALL describe only what the app actually does.

#### Scenario: Page opens
- **WHEN** a farmer opens Privacy and terms
- **THEN** they see the last-updated date and the six questions with the first answer showing

#### Scenario: Open another question
- **WHEN** the farmer selects a closed question
- **THEN** its answer opens and the others stay as they were

#### Scenario: What is kept
- **WHEN** the farmer reads the first answer
- **THEN** it lists their name, phone number, PIN (kept scrambled and never readable), village, lands with their place on the map, crops, activities, expenses, sales and their chats with the assistant

#### Scenario: Who can see it
- **WHEN** the farmer reads the second answer
- **THEN** it names the farmer and the person who runs MyFarm as the ones who can see it, says the app does not sell it or show ads, names the hosting services (Render, Neon), says the assistant sends the typed question and the farm records it needs (lands, crops, activities, expenses) to Google's Gemini AI, and says the land's location is sent to a weather service

#### Scenario: How long it is kept
- **WHEN** the farmer reads the third answer
- **THEN** it says farm records stay until the farmer asks for deletion, that the assistant keeps the last 500 chat messages, and that the farmer can clear the chat in the assistant

#### Scenario: Keyboard and screen reader
- **WHEN** the farmer uses the keyboard or a screen reader
- **THEN** each question is a control that announces whether it is open or closed, and can be opened and closed with Enter or Space

### Requirement: Help and data deletion by phone
When a support number is configured, the page SHALL keep a bar at the bottom that shows "Help and data deletion", the support phone number, a **Call** button that opens the phone's dialler with that number, and a **WhatsApp** button that opens a WhatsApp chat with it. The number SHALL come from one configured value and SHALL NOT be written into translations or templates. The answer to "Can I delete my data?" SHALL say that the farmer can see, correct or delete their data, or close their account, by calling or messaging that number, and that the same number takes complaints.

#### Scenario: Call
- **WHEN** the farmer selects Call on a phone
- **THEN** the dialler opens with the support number

#### Scenario: WhatsApp
- **WHEN** the farmer selects WhatsApp
- **THEN** a WhatsApp chat with the support number opens

#### Scenario: Bar stays in view
- **WHEN** the farmer scrolls the page
- **THEN** the bar stays at the bottom, and no answer text is hidden behind it

#### Scenario: No number configured
- **WHEN** the app is built for production without a support number configured
- **THEN** the page is published without the help bar, and the deploy warns that the number is missing

#### Scenario: Number is never a placeholder in production
- **WHEN** a support number is configured but is not a real phone number
- **THEN** the production deploy fails instead of publishing the page

### Requirement: The page opens without signing in
Privacy and terms SHALL open for a visitor who is not signed in, at its own address, so it can be linked from the sign-in screen and shared. Back SHALL return to the screen it was opened from: the sign-in screen for a signed-out visitor, and Profile for a signed-in farmer. If the page was opened directly, Back SHALL go to Profile when signed in and to the sign-in screen when not.

#### Scenario: Signed out
- **WHEN** a visitor who is not signed in opens Privacy and terms from the sign-in screen
- **THEN** the page opens, and Back returns to the sign-in screen

#### Scenario: Signed in
- **WHEN** a signed-in farmer opens it from Profile
- **THEN** the page opens inside the app, and Back returns to Profile

#### Scenario: Direct address
- **WHEN** someone opens the page address directly
- **THEN** the page opens without asking them to sign in

### Requirement: The page follows the language and the theme
All text on the page SHALL be available in Marathi, Hindi and English and SHALL change with the language. The page SHALL follow the light and dark themes, and its controls SHALL be at least 44 px tall.

#### Scenario: Marathi
- **WHEN** the language is Marathi
- **THEN** the title, questions, answers and buttons are in Marathi, except the app name, "PIN" and "WhatsApp"

#### Scenario: Dark theme
- **WHEN** the theme is Dark
- **THEN** the page and the bottom bar use the dark colours and all text stays readable

### Requirement: The wording is reviewed before release
The page text SHALL be a plain-language statement of what the app does, and a qualified person SHALL review it before the change is merged. The page SHALL NOT promise anything the app does not do.

#### Scenario: Review recorded
- **WHEN** the change is ready to merge
- **THEN** the pull request records who reviewed the wording
