# Design

## What moves

Values are copied from the preview the owner approved. Coordinates are in the scene's `0 0 600 300` view box.

| Part | Movement | Cycle | Timing |
|---|---|---|---|
| Sun rays (dashed ring) | turn 22.5°; 16 rays, so each repeat lands on the same picture | 3.5 s | linear |
| Birds, near flock | fly left to right, x −430 to +270, bobbing between y +4 and −6 | 24 s | linear |
| Birds, far flock (new) | same path inside `translate(70 30) scale(0.8)` | 30 s, starts 15 s in | linear |
| Tree | sway ±1.6° about its foot (150, 250) | 6 s | ease-in-out |
| Field sprouts (patterned strip) | skew ±5° from the bottom edge; strip widened to −20…620 | 5 s | ease-in-out |
| Farmer, plough and bullock, as one | x −6 to +7 and back, rising 1.5 between | 8 s | ease-in-out |
| Woman with the pot | sway ±2.5° about the feet | 4.5 s | ease-in-out |
| Sower | sway ±2.5° about the feet | 4 s | ease-in-out |
| Sower's seeds (five dots) | from y −4 to (5, 10), fading; 0.3 s apart | 3 s | ease-in |
| Bullock's tail | rest, flick 16°, back past to −5°, rest; split into its own path | 5 s | ease-in-out |

Still: hut, ground line, sun disc, and all text and controls.

## Decisions

**1. CSS keyframes on SVG elements, `transform` and `opacity` only.** No SMIL, no `@angular/animations`, no `requestAnimationFrame`, no change detection.

**2. Animate an inner wrapper.** A CSS `transform` replaces an SVG `transform` attribute. Elements already placed with `translate(...) scale(...)` get an inner `<g>` (or path) that carries the animation. Each rotation or skew sets `transform-box` and `transform-origin` explicitly.

**3. Reduced motion: motion is opt-in.** All `animation` rules sit inside `@media (prefers-reduced-motion: no-preference)`. Without it nothing is applied, so the scene is a still picture: today's drawing plus the second flock.

**4. One duration token.** The design system says motion takes its timing from tokens, and the existing ones (0.15 s, 0.22 s) are for interface feedback. Add `--mf-dur-ambient: 6s`; other cycles and delays are `calc()` multiples of it.

**5. Unique pattern and figure ids per instance.** A counter in the component suffixes `lgdots`, `lghatch`, `lgspr` and `lgfig`; the template binds `id`, `fill` and `href` to them.

**6. Low-end phones.** Only one copy of the scene is displayed, and the hidden one does not animate. Movements are slow. Animations inside an SVG may repaint on the main thread instead of the compositor, so smoothness has to be measured, not assumed: type a number and PIN with the CPU throttled 6x, and check on a real low-end Android phone. If frames drop, stop the sprout sway first (largest repainted area), then give the other loops `steps()` timing.

**7. No link to the #424 loading screen.** This change stays inside the scene component, so the two can merge in either order. If #424 shows the same component, it gets the movement for free.

## Risks

- Movement near the input can distract. The phone hero sits above the card; the owner approved these amplitudes in the preview.
- The far flock's path, as previewed, starts and ends just inside the view, so it appears and disappears at the edges rather than flying fully in and out.
