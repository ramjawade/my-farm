# Spec Delta

## ADDED Requirements

### Requirement: The signed-out landing page describes only what the app does
The signed-out Home page SHALL describe only features the app has today, in every language. It SHALL NOT promise soil moisture readings, hourly wind speeds, sun position tracking or field photo upload.

#### Scenario: Weather feature text
- **WHEN** a signed-out visitor reads the weather feature on the landing page
- **THEN** it speaks of local weather and alerts for their village and makes no claim about soil moisture, hourly wind or sun position

#### Scenario: Crop timeline feature text
- **WHEN** a signed-out visitor reads the crop timeline feature
- **THEN** it speaks of stage-by-stage guidance and logging observations and makes no claim about uploading field photos
