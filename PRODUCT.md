# Product

## Register

product

## Users

A broad, non-expert travel audience booking tours, destinations, and experiences, plus the supply side that lists them (tour companies and independent local guides). Bilingual by nature: Arabic-first (RTL) and English (LTR) users are equally represented and neither is a second-class experience. Users arrive on personal devices, often mobile, in a planning-and-deciding mindset, and need to feel confident before committing time and money. Assume varied technical comfort, so labels, tap targets, and forms must be forgiving and obvious.

## Product Purpose

An all-in-one tours and travel booking platform: discover destinations, browse curated tours and experiences, and book end to end, with local guides and provider tools on the supply side. It is a white-label starter, so the product identity stays domain-neutral rather than tied to any single campaign or tenant (current Riadiat-flavored copy is placeholder demo content). Success is a visitor who trusts the platform enough to register and book, and a provider who trusts it enough to list. The near-term emphasis is inspiration and brand: making the experience feel aspirational and credible, not merely transactional.

## Brand Personality

Premium and refined. Elevated, editorial, and calm-confident: the feel of a trusted, slightly aspirational travel brand rather than a discount marketplace. Three words: **refined, trustworthy, aspirational**. The voice is warm but composed, never salesy or urgent. Emotional goal: the quiet confidence of a well-run journey, where restraint and craft signal quality. Reference feel: Airbnb, Away, Mr & Mrs Smith. Decoration is earned, not default.

## Anti-references

- **Budget OTA clutter** (Booking.com / Expedia): red urgency banners, "2 left!" scarcity, coupon noise, crammed dense cards. None of it.
- **Cold enterprise SaaS**: gray admin dashboards, flat data tables, generic Bootstrap/Material blandness. Even the logged-in app should feel like the brand, not a control panel.
- **Generic AI slop**: identical icon-heading-text card grids, the hero-metric template, gradient text, glassmorphism by default, purple-on-black.
- **Overdesigned and loud**: heavy gradients, excessive animation, decoration that gets between the user and the booking.

## Design Principles

- **Trust before flourish.** This is a product where people commit time and money. Every screen should first make the user feel safe and oriented; visual delight comes after clarity, never instead of it.
- **Inspire through restraint.** The aspirational feeling comes from confident whitespace, strong photography, and typographic hierarchy, not from added ornament. When in doubt, remove.
- **Bilingual as a first principle.** Nothing is designed LTR-first and mirrored later. Logical layout, mirrored icons, and RTL/LTR parity are baked in from the first pass.
- **Clarity for a broad audience.** Obvious next steps, generous tap targets, plain labels, and forgiving forms. Never assume the user is technical or in a hurry.
- **Earn the eye, do not grab it.** No scarcity tricks, no manufactured urgency, no attention-grabbing motion. Calm confidence is the conversion strategy.

## Accessibility & Inclusion

- Target **WCAG 2.1 AA**: sufficient contrast, visible focus states, semantic markup, full keyboard navigation.
- **Full RTL and LTR parity** as a hard requirement. Use logical CSS utilities (`ps`/`pe`, `ms`/`me`, `start`/`end`), mirror directional icons, and verify both directions on every layout.
- Design for **older and less technical users**: larger tap targets, clear affordances, forgiving and well-labeled forms.
- Honor `prefers-reduced-motion` everywhere (already respected in the hero). Motion is enhancement, never required to use or understand the product.
