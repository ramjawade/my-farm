# Spec Delta

## ADDED Requirements

### Requirement: The sign-in screen links to Privacy and terms
The line "Your information is safe with us" under the sign-in card SHALL be a link that opens Privacy and terms. It SHALL work before the farmer has signed in, and Back from that page SHALL return to the sign-in screen, which starts again at the number step.

#### Scenario: Open from sign-in
- **WHEN** a visitor selects the line under the sign-in card
- **THEN** Privacy and terms opens

#### Scenario: Come back
- **WHEN** the visitor selects Back on Privacy and terms
- **THEN** the sign-in screen opens at the number step

#### Scenario: Link is announced
- **WHEN** a screen reader reaches the line
- **THEN** it is announced as a link to Privacy and terms
