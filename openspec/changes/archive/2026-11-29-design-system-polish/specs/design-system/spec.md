## MODIFIED Requirements

### Requirement: Buttons follow the design system
Buttons SHALL have a default (surface with a line border), primary (leaf fill), warning (sun fill), danger (rose fill) and link variant. They SHALL have 8 px corners and semibold labels. Buttons SHALL NOT use gradient fills or lift on hover. Every variant SHALL show a visible keyboard focus ring. While a button is pressed it SHALL shrink to 97% of its size, unless the device asks for reduced motion.

#### Scenario: Primary action
- **WHEN** a primary button such as "Save" is shown
- **THEN** it has a solid leaf-green fill with white text, 8 px corners and no gradient

#### Scenario: Keyboard focus
- **WHEN** a user tabs onto any button
- **THEN** a visible focus ring appears around it

#### Scenario: Press feedback
- **WHEN** a user presses and holds a button, chip or tappable card
- **THEN** it shrinks slightly to 97% and returns when released

### Requirement: Toasts and dialogs follow the design system
Toast messages SHALL appear as small rounded surfaces near the bottom of the screen, tinted by kind (success, warning, error, info). Confirmation dialogs SHALL appear centred on wider screens and as a bottom sheet anchored to the bottom edge on phone-width screens. Both have a dimmed backdrop, and focus is trapped while they are open. Dialogs and sheets SHALL enter with a short ease-out, without overshoot or bounce.

#### Scenario: Confirm on phone
- **WHEN** a destructive action asks for confirmation on a screen narrower than 576 px
- **THEN** the confirmation slides up as a bottom sheet with rounded top corners over a dimmed backdrop

#### Scenario: Confirm on desktop
- **WHEN** the same confirmation appears on a wide screen
- **THEN** it appears as a centred dialog with 14 px corners

#### Scenario: Dialog entrance
- **WHEN** a dialog opens
- **THEN** it settles into place in about 0.22 s without growing past its final size

### Requirement: Design tokens drive colour, spacing, radius and elevation in both palettes
The app SHALL define its colours, spacing steps, corner radii, shadows, layers and motion (durations, the standard ease, the strong ease-out and the press scale) as named design tokens whose light values match the prototype design system and whose dark values match the prototype's dark palette. Shared styles and shared components SHALL take these values from the tokens rather than from literal colour codes or literal timings, so that both palettes work on every screen.

#### Scenario: Page background and text use the token palette
- **WHEN** any signed-in screen loads in the light appearance
- **THEN** the page background is the prototype's light background (#eef1ec), body text is the prototype foreground (#18231a), and cards use the surface colour (#ffffff) with the line colour (#dde3d8) as their border

#### Scenario: Brand colour is the prototype leaf green
- **WHEN** a primary button, active chip, active segment or link is shown in the light appearance
- **THEN** its accent colour is the prototype leaf green (#2f7a3f), not the previous Material green (#2e7d32)

#### Scenario: Dark appearance uses the dark palette
- **WHEN** the app's theme resolves to dark
- **THEN** the page background is the prototype's dark background (#0f1611), body text is the dark foreground (#e8efe8), cards use the dark surface (#17211a) with the dark line colour (#2a3a2d), and accents use the dark palette's leaf green (#5fbf72)

#### Scenario: Motion uses tokens
- **WHEN** any stylesheet animates a property
- **THEN** it names the property (never `all`) and takes its duration and curve from the motion tokens

## ADDED Requirements

### Requirement: Hover styles apply only to pointer devices
Hover styling SHALL apply only where the device has a real hover-capable pointer, so a tap on a touch screen never leaves an element looking hovered.

#### Scenario: Tap on a phone
- **WHEN** a user taps a chip or card on a touch screen
- **THEN** it does not keep a hover appearance after the tap

#### Scenario: Mouse on desktop
- **WHEN** a user moves a mouse over a card or button on a desktop
- **THEN** its hover appearance shows as before

### Requirement: Reduced motion is honoured everywhere
When the device asks for reduced motion, every animation and transition in the app SHALL be removed or reduced to an instant change, handled by one global rule rather than per screen.

#### Scenario: Reduced motion on
- **WHEN** the device has reduced motion turned on and a dialog opens
- **THEN** it appears at once with no slide, pop or press scaling

### Requirement: Full-height screens fit the visible viewport
Screens that fill the viewport height SHALL size to the visible area of mobile browsers, not the area behind their toolbars.

#### Scenario: Login on a phone
- **WHEN** the sign-in screen loads on a phone with the browser toolbar visible
- **THEN** its content is not cut off below the visible area
