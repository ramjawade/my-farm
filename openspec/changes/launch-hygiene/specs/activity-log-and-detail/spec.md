# Spec Delta

## ADDED Requirements

### Requirement: No photo upload until photos are stored
The Log activity and Edit activity forms SHALL NOT offer a photo upload while photos cannot be saved. A form SHALL NOT show a control that accepts files whose contents are lost when the form is saved.

#### Scenario: Log activity
- **WHEN** the farmer opens Log activity
- **THEN** the form has no photo or file control

#### Scenario: Edit activity
- **WHEN** the farmer edits an existing activity
- **THEN** the form has no photo or file control, and saving it does not send any image data

#### Scenario: Existing activities
- **WHEN** the farmer opens an activity that was saved before this change
- **THEN** it opens and saves as before, with no photo section
