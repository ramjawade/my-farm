# Proposal

## Why

The Warli village on the sign-in screen is the first thing a farmer sees, and it is completely still. Gentle movement makes the screen feel alive and welcoming. This change resolves GitHub issue #425.

## What Changes

- **Six small loops in the existing scene:** the sun's rays turn, the birds drift, the field sprouts sway, the woman carrying a pot sways, the sower's seeds fall and the bullock flicks its tail. Everything else stays still.
- **Calm by design:** slow, small movements, all inside the hero; nothing on the card or the number pad moves.
- **Reduced motion:** the scene is still and looks exactly as it does today.
- **CSS and SVG only:** no library, image, script or timer is added.
- **Field and dot fills on wide screens:** the two copies of the scene (phone and wide) reuse the same SVG ids, so on a wide screen the hut hatching, tree dots and sprouts point at patterns inside the hidden copy. Chromium does not paint those (checked with a minimal test page, not yet on the live app). Each copy gets its own ids, otherwise there are no fields to move on desktop.
- Prototype: not updated (not required for this change); the movements are listed in `design.md`.

## Non-goals

- Redrawing the scene or adding figures, weather or day and night.
- Animating the hero text, chips, card or number pad.
- A pause button or setting.
- The loading screen while the server wakes (#424).

## Capabilities

### Modified Capabilities

- `farmer-sign-in`: the Warli village moves gently, and stays still when the device asks for reduced motion.

## Impact

- Code: `features/auth/warli-scene/warli-scene.component.{html,scss,ts}` and a new component spec; one motion token in `projects/home/src/styles/_tokens.scss` (and the motion tokens in `design/prototype/myfarm-design-system.html`).
- No backend, API or translation changes. The login component is not touched.
