# Spec Delta

## ADDED Requirements

### Requirement: Profile links to Privacy and terms
Profile SHALL show an "About" group below the App group, with one row, "Privacy and terms", that opens the Privacy and terms page. Back from that page SHALL return to Profile.

#### Scenario: Open from Profile
- **WHEN** the farmer selects "Privacy and terms" on Profile
- **THEN** the Privacy and terms page opens

#### Scenario: Come back to Profile
- **WHEN** the farmer selects Back on that page
- **THEN** Profile opens again

#### Scenario: Row looks like the others
- **WHEN** the farmer views Profile
- **THEN** the About row has the same size, spacing and arrow as the rows in the other groups, and Sign out stays below it
