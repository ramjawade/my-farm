---
name: canvas
description: Turn an approved HTML prototype into its own design canvas, with the final design on page 1 and all its states on page 2. Use after a prototype version is approved, or when the user asks to put a prototype on a canvas.
---

# Prototype to canvas

## Input

The approved HTML prototype (one version, not the whole picker), from `design/prototypes/<feature>/`,
after CDS step 4 review and step 5 technical approval. If it is unclear which version
was approved, ask. Do not redesign it: keep its layout, copy, colours and type.

## Context

Read `PRODUCT.md` first; it holds the users, languages and constraints.

## Steps

1. Create a new canvas from the Design type, one per feature, titled with the app name and the feature
   name, such as "MyFarm app shell".
   Follow the instructions that the create call returns. Never add to another feature's canvas.
   For a change to an approved feature, update that feature's existing canvas instead of creating
   one, and redraw only the artboards the change touches.
2. Take the state list confirmed at CDS step 3 and check that the prototype has every state. If
   one is missing, stop: it goes back to step 3, and the canvas never draws a state the prototype
   doesn't have. With no confirmed list (an older prototype), list the states first (default,
   empty, loading, error, success, disabled, long text, offline, plus the feature's own steps),
   confirm them with the user, and send any missing ones back to step 3.
3. In `project/canvas.json` add two pages: `final` ("Final") and `states` ("All states").
4. Page `final`: the approved design, one artboard per width: 390, 768, 1024 and 1440px
   (phone up to 767px, tablet 768 to 1023px, laptop 1024 to 1279px, desktop 1280px and up).
5. Page `states`: one artboard per confirmed state, titled with its number, state and size, such
   as "8 Offline, phone". Put states in the order the user meets them.
6. Build every artboard from the prototype's own CSS: copy its tokens, sizes and spacing, and
   start each artboard with `*{box-sizing:border-box}` as the prototype does. Keep its device
   details, such as the phone status bar, and its stand-in content and wording.
7. Make it playable: give every artboard `"is_interactive": true`, and link each button, tab and
   menu row that has a target artboard with `<a href="/path.dc.html">`. Say which controls have no
   target.
8. English only. Use the tokens in `design/prototype/myfarm-design-system.html`.
9. Check it against the prototype in a browser (CDS step 6b): render each artboard and the same
   state of the prototype, compare text, sizes, colours and positions side by side at every width, and fix every
   difference on the canvas. List what was fixed.
10. Save a copy of the canvas files in `design/<feature>/`.
11. Give the user the link, and stop for approval. Changes asked here go back to CDS step 3.

## Done when

Both pages exist, every confirmed state has an artboard, Play mode works, the canvas matches the
prototype, and the user has the link.
