---
name: cds-canvas
description: Turn an approved HTML prototype into its own design canvas, with the final design on page 1 and all its states on page 2. Use after a prototype version is approved, or when the user asks to put a prototype on a canvas.
---

# Prototype to canvas

## Input

The approved HTML prototype (one version, not the whole picker). If it is unclear which version
was approved, ask. Do not redesign it: keep its layout, copy, colours and type.

## Context

Read `PRODUCT.md` first; it holds the users, languages and constraints.

## Steps

1. Create a new canvas from the Design type, one per feature, titled with the feature name.
   Follow the instructions that the create call returns. Never add to another feature's canvas.
2. List the feature's states before drawing, and confirm the list with the user. Check each of:
   default, empty, loading, error, success, disabled, long text, offline, and phone and desktop
   widths. Add the feature's own steps; drop what cannot happen.
3. In `project/canvas.json` add two pages: `final` ("Final") and `states` ("All states").
4. Page `final`: the approved design, one artboard per screen size.
5. Page `states`: one artboard per confirmed state, each with a title naming the state. Put
   states in the order the user meets them.
6. Use the tokens in `design/prototype/myfarm-design-system.html`. New on-screen text is listed
   for the user in en, hi and mr (see `CLAUDE.md`).
7. Check the canvas, give the user the link, and stop for approval.

## Done when

Both pages exist, every confirmed state has an artboard, and the user has the link.
