# Spec Delta

## ADDED Requirements

### Requirement: Weather conditions follow the language
Every weather condition the app shows (the Home weather line, the Weather page's today card and each forecast day, and the sample-data labels) SHALL be shown in the selected language. A condition the app has no translation for SHALL be shown as plain "Weather" text in the selected language, never as a raw provider word.

#### Scenario: Marathi condition on Home
- **WHEN** the language is Marathi and the weather provider reports the condition "Clouds"
- **THEN** the Home date line shows the Marathi word for cloudy, not "Clouds"

#### Scenario: Forecast day
- **WHEN** the language is Hindi and a forecast day's condition is "Rain"
- **THEN** that day shows the Hindi word for rain

#### Scenario: Sample data
- **WHEN** the weather is sample data and the language is Marathi
- **THEN** the sample conditions are shown in Marathi

#### Scenario: Unknown condition
- **WHEN** the provider reports a condition the app has no label for
- **THEN** a generic weather label in the selected language is shown

### Requirement: No development text reaches the farmer
Text shown to a farmer SHALL NOT contain issue numbers, ticket references, "TODO", or notes about how the app is being built.

#### Scenario: Activity chart note
- **WHEN** the farmer sees the note under the activity chart in any language
- **THEN** it contains no issue number and does not describe internal tracking

## MODIFIED Requirements

### Requirement: Wording uses farmer vocabulary
Marathi and Hindi wording SHALL use the everyday words farmers use, following the prototype's glossary, rather than formal or literal translations. Where the app and the glossary differ, the glossary wins. One word SHALL be used for one idea across screens.

#### Scenario: Marathi terms
- **WHEN** the language is Marathi
- **THEN** activity is "कामे", harvest is "काढणी", the rice crop is "भात", notes are "नोंदी", and logging an activity is "काम नोंदवा"

#### Scenario: Crop and activity names
- **WHEN** a crop or activity type from the reference data is shown in Marathi
- **THEN** its Marathi name is used, for example कांदा for Onion and फवारणी for Spray Application

#### Scenario: One word per idea in Marathi
- **WHEN** the language is Marathi
- **THEN** pending work is "बाकी", a saved entry is "जतन", deleting is "हटवा", the sign-in code is always written "PIN", a watchlist is "आवडत्या भावांची यादी", and the assistant review screen labels the activity type "कामाचा प्रकार"

#### Scenario: Everyday words instead of textbook words
- **WHEN** the language is Marathi
- **THEN** the screens do not use "पक्वता", "निविष्ठा", "अंदाजपत्रक", "निर्देशांक", "मध्यबिंदू", "शाकीय वाढ" or "भूखंड"; plainer farmer words are used instead

#### Scenario: Marathi market and edit wording (after prototype approval)
- **WHEN** the language is Marathi and the approved prototype glossary uses "बाजार समिती" for a market and "बदला" for edit
- **THEN** the app uses those words wherever it shows an APMC or an edit action

#### Scenario: Hindi stays consistent
- **WHEN** the language is Hindi and a Marathi change above has the same meaning in Hindi
- **THEN** the Hindi text is checked and aligned where it had the same problem
