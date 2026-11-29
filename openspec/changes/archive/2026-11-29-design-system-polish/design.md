# Design

## Context

Tokens already live in `styles/_tokens.scss` with `--mf-dur-fast`, `--mf-dur-base` and `--mf-ease`. The design system file (updated on this branch) now adds `--ease-out: cubic-bezier(.23,1,.32,1)` and `--press: .97`, and already specifies a no-overshoot dialog pop-in; the app's `modalPop` bounce (`_animations.scss`) is a deviation, not a design choice. Bootstrap supplies most button/chip states through `--bs-btn-*` variables.

## Goals / Non-Goals

**Goals:** make motion and touch behaviour match the design system; keep each fix mechanical and low risk.

**Non-Goals:** new animations, layout changes, new screens, JS-driven motion, or touching colour tokens.

## Decisions

- **Tokens:** add `--mf-ease-out` and `--mf-press` to `_tokens.scss` (both palettes inherit; they are not theme-specific).
- **Transitions:** list properties per rule (usually `background-color`, `border-color`, `color`, `box-shadow`, `transform`, `opacity`). Where a rule only changes one property, name only that.
- **Press state:** one shared rule in `_buttons.scss`, `_chips.scss` and `_cards.scss` using `:active`, wrapped in `prefers-reduced-motion: no-preference`. Cards get it only when interactive.
- **Hover gating:** wrap `:hover` rules in `@media (hover: hover) and (pointer: fine)`. A small SCSS mixin `hover-only` keeps component files readable.
- **Reduced motion:** a single global block in `_animations.scss` setting animation and transition durations to near zero; remove the per-file blocks that become redundant.
- **Viewport:** swap `100vh` for `100dvh` in the three screens.
- **Font sizes:** convert the ~20 `px` sizes to `rem` only where the value maps cleanly to the existing scale.

## Risks / Trade-offs

- Naming properties can drop a transition that `all` was covering by accident; check each rule's changed properties.
- A global reduced-motion rule could cut animation that conveys state (spinners); exclude spinners so loading still reads.
- Hover gating changes nothing on desktop but removes sticky hover on touch; low risk.
