# Proposal

## Why

The Warli village on the sign-in screen is the first thing a farmer sees, and it is completely still. Gentle movement makes the screen feel alive and welcoming. This change resolves GitHub issue #425.

## What Changes

- **Gentle loops in the existing scene:** the sun's rays turn; two flocks of birds fly left to right (the second is new: smaller, higher, slower and offset); the tree and the field sprouts sway; the farmer, plough and bullock move forward and back as one; the woman carrying a pot and the sower sway; the sower's seeds fall and the bullock flicks its tail. The hut and ground line stay still.
- **Calm by design:** slow movements, all inside the hero; nothing on the card or the number pad moves.
- **Reduced motion:** nothing moves. The still picture is today's drawing plus the second flock.
- **CSS and SVG only:** no library, image, script or timer is added.
- **Field and dot fills on wide screens:** the two copies of the scene (phone and wide) reuse the same SVG ids, so on a wide screen the hut hatching, tree dots and sprouts point at patterns inside the hidden copy. Each copy gets its own ids.
- Prototype: not updated. The owner approved a standalone preview of these movements; `design.md` records them.

## Non-goals

- Redrawing the scene, adding figures other than the second flock, weather or day and night.
- Animating the hero text, chips, card or number pad.
- A pause button or setting.
- The loading screen while the server wakes (#424).

## Capabilities

### Modified Capabilities

- `farmer-sign-in`: the Warli village moves gently, and stays still when the device asks for reduced motion.

## Impact

- Code: `features/auth/warli-scene/warli-scene.component.{html,scss,ts}` and a new component spec; one motion token in `projects/home/src/styles/_tokens.scss` (and the motion tokens in `design/prototype/myfarm-design-system.html`).
- No backend, API or translation changes. The login component is not touched.
