# Design

## What moves

Coordinates are in the scene's `0 0 600 300` view box. All six are visible in the phone crop (`0 92 600 208`).

| Part | Movement | Cycle | Note |
|---|---|---|---|
| Sun rays (dashed ring, r 29) | turn 22.5°, linear, repeating | 6 s | 16 rays, so each repeat lands on the same picture: a seamless slow turn. The disc is still. |
| Birds (one path) | drift 12 right and 3 up, and back | 9 s | ease-in-out, alternating |
| Field sprouts (patterned strip) | lean ±3° from the bottom edge | 6 s | strip widened past both sides so no gap shows |
| Woman with the pot | sway ±1.5° about the feet | 5 s | pot and arms move with the figure |
| Sower's seeds (five dots) | fall 7 and fade, one after another | 3 s | the sower is still |
| Bullock's tail | one flick of about 12°, then rest | 6 s | split from the horns-and-neck path into its own path |

Still: hut, tree, ploughing farmer, plough, bullock body, ground line, sun disc, and all text and controls. The plough joins the farmer to the bullock, so moving either would break the drawing.

## Decisions

**1. CSS keyframes on SVG elements, `transform` and `opacity` only.** No SMIL, no `@angular/animations`, no `requestAnimationFrame`, no change detection.

**2. Animate an inner wrapper.** A CSS `transform` replaces an SVG `transform` attribute. Elements already placed with `translate(...) scale(...)` get an inner `<g>` (or path) that carries the animation. Each rotation or skew sets `transform-box` and `transform-origin` explicitly.

**3. Reduced motion: motion is opt-in.** All `animation` rules sit inside `@media (prefers-reduced-motion: no-preference)`. Without it nothing is applied, so the still picture is today's drawing. The global reduced-motion rule stays as a second guard.

**4. One duration token.** The design system says motion takes its timing from tokens, and the existing ones (0.15 s, 0.22 s) are for interface feedback. Add `--mf-dur-ambient: 6s`; other cycles are `calc()` multiples of it.

**5. Unique pattern and figure ids per instance.** A counter in the component suffixes `lgdots`, `lghatch`, `lgspr` and `lgfig`; the template binds `id`, `fill` and `href` to them.

**6. Low-end phones.** Only one copy of the scene is displayed, and the hidden one does not animate. Movements are few and small. Animations inside an SVG may repaint on the main thread instead of the compositor, so smoothness has to be measured, not assumed: type a number and PIN with the CPU throttled 6x, and check on a real low-end Android phone. If frames drop, stop the sprout sway first (largest repainted area), then give the other loops `steps()` timing.

**7. No link to the #424 loading screen.** This change stays inside the scene component, so the two can merge in either order. If #424 shows the same component, it gets the movement for free.

## Risks

- Movement near the input can distract. The phone hero sits above the card; amplitudes above are upper limits and can be lowered after the owner sees it.
