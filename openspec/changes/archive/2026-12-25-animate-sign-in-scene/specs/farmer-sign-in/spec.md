# Spec Delta

## ADDED Requirements

### Requirement: The village scene moves gently
While the sign-in screen is shown, the Warli village SHALL move slowly and continuously: the sun's rays turn, two flocks of birds fly from left to right (the second smaller, higher and slower), the tree and field sprouts sway, the farmer, plough and bullock move forward and back together, the woman carrying a pot and the sower sway, the sower's seeds fall and the bullock's tail flicks. No other part of the screen SHALL move as part of this, and the movement MUST NOT block or delay typing on the number pad. When the device asks for reduced motion, the scene SHALL be still and complete. The hut, tree and field fills SHALL show on both phone and wide screens.

#### Scenario: Motion allowed
- **WHEN** the sign-in screen is shown on a phone or a wide screen
- **THEN** the village scene moves and the number pad responds as before

#### Scenario: Reduced motion
- **WHEN** the device asks for reduced motion
- **THEN** nothing in the scene moves and every part is drawn in its resting place

#### Scenario: Wide screen fills
- **WHEN** the screen is 992 px wide or more
- **THEN** the hut hatching, the tree dots and the field sprouts are visible
