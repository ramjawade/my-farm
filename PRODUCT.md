# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Indian smallholder farmers managing their own farm: registering it, drawing its lands, tracking
crops and logging field work and money, often on a phone.

## Product Purpose

MyFarm lets a farmer register a farm, draw fields on a map, track crops through their lifecycle,
log activities and expenses, check weather and market prices, and run season reports. An in-app
assistant answers questions about the farmer's data and records sales.

## Positioning

One record of the farmer's own farm, in their language: lands drawn on a map, with each crop,
activity, expense and sale tied to them, so the farmer can see what a crop earned and whether it
made a profit. Crop prices at the mandis they follow sit alongside, and an assistant answers from
their own data and records sales.

(Drafted from the product's specs; awaiting the owner's confirmation.)

## Operating Context

Installable web app (PWA). Sidebar on wide screens; header and bottom tabs under 992 px.
Writes are online-only, and sign-in needs a connection.

## Capabilities and Constraints

- Marathi by default, with Hindi and English; dates, numbers and money follow the language.
- Sign-in with phone number and PIN. Phone OTP is deferred.
- Angular front end (standalone components, signals), Bootstrap CSS first; FastAPI and Postgres
  back end.
- Photo attachments are disabled for now.

## Brand Commitments

- Name: MyFarm. Logo: sprout emblem inside a leaf ring, always on a light round backing.
- Design system and UX reference: `design/prototype/myfarm-design-system.html`.

## Evidence on Hand

- Specs for built behaviour: `openspec/specs/`. Status and remaining work: `ROADMAP.md`.
- Example screens: `design/prototype/myfarm-prototype.html` (may lag the app).
- No testimonials, usage numbers or pricing: do not invent any.

## Product Principles

- Speak the farmer's language: every on-screen word works in Marathi, Hindi and English.
- One visual language: follow the design system and its tokens.
- Show real data only.

## Accessibility & Inclusion

Text must stay readable in Devanagari and Latin scripts, in both themes.
