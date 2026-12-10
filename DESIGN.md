---
name: Tour
description: A refined, bilingual tours and travel booking platform.
colors:
  calm-teal: "#1fb9b3"
  calm-teal-deep: "#0a716d"
  calm-teal-fill: "#0b7b76"
  calm-teal-fill-hover: "#085c59"
  calm-teal-light: "#7ee3dd"
  atelier-ember: "#f2631c"
  atelier-ember-deep: "#9a3818"
  atelier-ember-fill: "#9a3818"
  success: "#17954f"
  warning: "#e6ab08"
  warning-deep: "#b54708"
  danger-deep: "#c0262d"
  success-deep: "#137a41"
  info-deep: "#1565c0"
  danger: "#f55157"
  info: "#2196f3"
  page-bg: "#f5f5f5"
  surface: "#ffffff"
  surface-muted: "#f9fafb"
  ink: "#333333"
  ink-muted: "#666666"
  ink-subtle: "#a6a6a6"
  hairline: "#eceff0"
typography:
  display:
    fontFamily: "Somar, 'Somar Fallback', Arial, sans-serif"
    fontSize: "clamp(2.25rem, 5vw, 4.5rem)"
    fontWeight: 900
    lineHeight: 1.02
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Somar, 'Somar Fallback', Arial, sans-serif"
    fontSize: "clamp(1.75rem, 3vw, 2.5rem)"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Somar, 'Somar Fallback', Arial, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "normal"
  body:
    fontFamily: "Somar, 'Somar Fallback', Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
    letterSpacing: "normal"
  label:
    fontFamily: "Somar, 'Somar Fallback', Arial, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.22em"
rounded:
  control: "7px"
  surface: "8px"
  tile: "10px"
  cover: "12px"
  card: "16px"
  panel: "20px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.calm-teal-fill}"
    textColor: "{colors.surface}"
    rounded: "{rounded.control}"
    padding: "10px 20px"
  button-primary-hover:
    backgroundColor: "{colors.calm-teal-fill-hover}"
    textColor: "{colors.surface}"
  button-secondary:
    textColor: "{colors.calm-teal-deep}"
    rounded: "{rounded.control}"
    padding: "10px 20px"
  button-ghost:
    textColor: "{colors.calm-teal-deep}"
    rounded: "{rounded.control}"
    padding: "8px 12px"
  input-field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "10px 14px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "8px"
  nav-link:
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.surface}"
    padding: "8px 12px"
---

# Design System: Tour

## 1. Overview

**Creative North Star: "The Quiet Concierge"**

Tour behaves like a discreet, expert concierge: it does the quiet work of orienting and reassuring, then steps back so the destination is what you remember. The interface earns trust through precision and restraint, not through noise. Surfaces are calm and near-white, type is set with confidence, and a single **Calm Teal** carries almost every interactive cue. Warmth arrives in small, deliberate doses: photography that fills the frame, and a rare spark of **Atelier Ember** when something genuinely wants a second glance.

The system is bilingual to the bone. Arabic (RTL) is the default and English (LTR) is a full equal; every layout is authored in logical directions so it mirrors cleanly. Somar is the single voice across both scripts, so the personality holds no matter which language is on screen. Density is generous rather than packed: whitespace is a feature, and rhythm comes from varying it, never from cramming.

What this system rejects is as important as what it embraces. It is not a budget OTA (no red urgency banners, no "2 left!" scarcity, no coupon clutter). It is not a cold enterprise dashboard (even signed-in surfaces feel like the brand, never a control panel). And it refuses the generic-AI tells: identical icon-heading-text card grids, gradient text, decorative glass, and hero-metric templates are all out.

**Key Characteristics:**
- Calm, near-white surfaces with a single teal voice and rare ember spark.
- Refined and restrained components: hairline borders, soft radii, flat at rest.
- Bilingual-first: logical layout, mirrored icons, RTL/LTR parity by construction.
- Photography leads; UI recedes.
- Light and dark are equal citizens, the same brand in two lighting conditions.

## 2. Colors

A tinted-neutral canvas ruled by one teal voice, with ember reserved as a rare accent and a full status set for feedback only.

### Primary
- **Calm Teal** (`#1fb9b3`): the system's single interactive voice. Primary buttons, active nav, focus rings, the hero kicker rule, progress indicators, selected states. When something is actionable or selected, it is teal.
- **Calm Teal Deep** (`#0a716d`): the text-safe teal, for all teal-colored text, links and meaningful icons on light surfaces. In dark mode this token lightens to `#2dc7c1` so teal text keeps AA contrast on dark surfaces. Bright Calm Teal is only 2.4:1 on white, so it is never used for text except on dark-teal panels.
- **Calm Teal Light** (`#7ee3dd`, `text-primary-light`): teal for text and icons on dark-teal surfaces (the footer, dark promo cards), 8.2:1 on Calm Teal Darkest. On those surfaces the primary action is a bright Calm Teal button with Calm Teal Darkest text (5.1:1), hovering to Calm Teal Light.
- **Calm Teal Fill** (`#0b7b76`, hover `#085c59`): the solid teal under white text (primary buttons, active chips, selected steps). Constant in light and dark; white on it is 5.1:1 (7.8:1 on hover). Bright Calm Teal is reserved for tints (`teal/10`), rings, indicators and decoration, never under white text.

### Secondary
- **Atelier Ember** (`#f2631c`): the rare warm spark. Used sparingly, chiefly as a soft tint behind badges and the occasional highlight. It is never a second button color competing with teal.
- **Atelier Ember Deep** (`#9a3818`, `#ff9a66` in dark): the text-safe ember, for ember-toned text and borders. It lightens in dark mode so it keeps AA on dark surfaces.
- **Atelier Ember Fill** (`#9a3818`, constant): the solid ember under white text, for badges only (7.1:1). Ember is never a button: actions are teal, and destructive actions use the Danger outline.

### Tertiary
- **Status set**, for feedback only, never decoration: **Success** (`#17954f`), **Warning** (`#e6ab08`), **Danger** (`#f55157`), **Info** (`#2196f3`). Danger doubles as the destructive-action and form-error color.
- **Status inks** (`text-danger-deep` `#c0262d`, `text-success-deep` `#137a41`, `text-info-deep` `#1565c0`, `text-warning-deep` `#b54708`): the bright status hues are fills, tints and dots only; as text they are 2.1 to 3.9:1 on white. Any status-colored text (form errors, badges, notices, inline confirmations) uses the `-deep` ink, which clears 4.5:1 on white, the page and its own tint, and lightens in dark mode. The one exception is star-rating glyphs, which stay bright Warning as decoration beside a printed rating.
- **Plum** (`#6941c6`, `bg-plum` / `text-plum-deep`, ink `#b4a1ee` in dark): a categorical data hue, not a status and never an action. It marks offers on the guide calendar and the "purple" badge tone, where a fourth category needs to stay distinct from teal, ember and the status set.

### Neutral
- **Page Background** (`#f5f5f5` light / `#121212` dark): the base canvas behind everything.
- **Surface** (`#ffffff` light / `#1e1e1e` dark): cards, forms, header, dropdowns.
- **Surface Muted** (`#f9fafb` light / `#262626` dark): the alternate surface for insets and quiet fills.
- **Ink** (`#333333` light / `#ededed` dark): body text.
- **Ink Muted** (`#666666` light / `#a3a3a3` dark): secondary text, nav labels, meta rows.
- **Ink Subtle** (`#a6a6a6` light / `#737373` dark): placeholders, disabled text, leading icons on meta rows.
- **Hairline** (`#eceff0` light / `#2d2d30` dark): borders and dividers, always thin.
- **Fixed ink ramp** (`ink`, `ink-body`, `ink-muted`, `ink-subtle`, `ink-line`, `ink-divider`, `ink-faint`, `ink-wash`): a light ramp that never flips, for always-light surfaces (the auth flow, white controls on dark sections). Values: `#101828`, `#344054`, `#6a7282`, `#98a2b3`, `#d0d5dd`, `#eaecf0`, `#f9fafb`, `#f2f4f7`. `ink-subtle` is for placeholders and decorative icons only; readable secondary text is `ink-muted` (4.8:1).

**The Always-Light Rule.** A surface that stays white in dark mode (the auth layout, the hero search card and its tabs, white CTAs over photography) carries the `theme-light` class (defined in `main.css`), which pins the light values of every semantic token in that subtree. Without it, `text-primary-deep` and `text-fg` flip to their dark-mode values and vanish on white.

### Named Rules
**The One Teal Voice Rule.** Teal is the only color that means "interactive." Do not introduce a second accent for buttons or links. If two things are both teal, they are both actionable; if something is teal and not actionable, it is a bug.

**The Ember Rationing Rule.** Atelier Ember appears on well under 10% of any screen. Its rarity is the point. The moment ember is doing structural work (backgrounds, multiple buttons, borders), it has been overused.

**The Constant-Hue Rule.** Brand hues (teal, ember, status) and the solid `-fill` tokens are identical in light and dark. Only the neutral ramp and the text inks flip: every `-deep` token (Calm Teal Deep, Ember Deep, and the four status inks) lightens in dark mode so colored text stays legible. A token used under white text is a `-fill` and never flips; a token used as text is a `-deep` and always does.

## 3. Typography

**Display Font:** Somar (self-hosted in `app/assets/css/fonts.css`, with a metric-matched "Somar Fallback" face, then Arial)
**Body Font:** Somar (same family)
**Label Font:** Somar (same family, tracked and uppercased)

**Character:** One family, two scripts, one personality. Somar was chosen because it carries Arabic and Latin with equal grace, so the brand voice is identical whether the page is RTL or LTR. Hierarchy is built entirely from weight and scale, not from mixing typefaces. Somar's weight range is wide (100 to 900), and the system uses the extremes: airy body text against heavy, confident display.

### Hierarchy
- **Display** (900, `clamp(2.25rem, 5vw, 4.5rem)`, line-height 1.02, `-0.02em`): hero headlines only. Black weight, tight leading, a subtle text-shadow when set over photography.
- **Headline** (800, `clamp(1.75rem, 3vw, 2.5rem)`, line-height 1.1): section titles across the marketing surfaces.
- **Title** (700, `1.125rem`, line-height 1.3): card titles, dialog titles, grouped-content headers.
- **Body** (400, `1rem`, line-height 1.625): paragraphs and descriptions. Cap measure at 65 to 75ch for comfortable reading.
- **Label** (700, `0.75rem`, `0.22em` tracking, uppercase): editorial kickers, eyebrows, and small structural labels. The wide tracking is what makes them read as labels rather than shouting.
- **UI steps** (`text-meta` 13px, `text-ui` 15px, `text-lead` 17px): the in-between sizes from the design spec, defined in `tailwind.config.ts` as rem (size only, no line-height). Use these instead of `text-[13px]`-style arbitrary values. Nothing smaller than `text-xs` (12px).

### Named Rules
**The One Family Rule.** Somar does all the work. Do not pair a second display or mono typeface; contrast comes from weight (400 vs 800 to 900) and scale (a 1.25+ ratio between steps), never from a new font.

**The Heavy-Display Rule.** Display and headline lean on 800 to 900 weights. A thin or medium hero reads as timid; the brand's confidence lives in the weight.

## 4. Elevation

Flat by default, teal-tinted lift on interaction. At rest, surfaces sit almost flush: the base card shadow (`0 0 4px 0 rgba(0,0,0,0.08)`) is barely a whisper, just enough to separate a card from the page. Depth is a response to state, not a decoration applied at rest. When a card is hovered it rises and casts a warm, teal-green-tinted shadow; dropdowns and the mobile drawer get a firmer neutral shadow because they float above everything; focus is communicated with a teal glow ring rather than a heavy border.

### Shadow Vocabulary
- **Card rest** (`box-shadow: 0 0 4px 0 rgba(0,0,0,0.08)`): the faint separation for cards and quiet surfaces at rest.
- **Card hover** (`box-shadow: 0 16px 32px -8px rgba(6,36,27,0.16), 0 4px 12px -2px rgba(6,36,27,0.08)`): the lift on hover. The green-black tint (`rgba(6,36,27)`) keeps the shadow feeling brand-native, not generic gray.
- **Dropdown** (`box-shadow: 0 8px 24px rgba(0,0,0,0.12)`): menus, popovers, the mobile drawer. Firmer, because these truly float.
- **Focus ring** (`box-shadow: 0 0 0 3px rgb(31 185 179 / 0.16)`): the teal focus glow on inputs and the expanding search field.

### Named Rules
**The Flat-At-Rest Rule.** Surfaces are flat until the user does something. A card wearing a heavy shadow before it is touched is over-lifted. Reserve real elevation for hover, focus, and true overlays.

**The Warm-Shadow Rule.** Hover shadows use the green-black tint (`rgba(6,36,27,...)`), never pure black. Pure-black lifts read cheap and cold against this palette.

## 5. Components

### Buttons
- **Shape:** gently rounded (`7px`, the control radius). Hero-scale CTAs step up to the surface radius (`8px`).
- **Primary:** solid Calm Teal Fill (`#0b7b76`, `bg-primary-fill`) with white text, medium weight, `10px 20px` padding. The default and most common action.
- **Hover / Focus:** background deepens to Calm Teal Fill Hover (`#085c59`, `hover:bg-primary-fill-hover`) on a ~200ms `ease-state` transition. Focus shows a visible ring; on photography, a white ring with an offset.
- **Secondary / Ghost:** Secondary is a hairline outline in Calm Teal with Calm Teal Deep text, filling to `teal/10` on hover. Ghost drops the border entirely: Calm Teal Deep text on a `teal/10` hover wash. Destructive actions mirror the ghost/outline pattern in Danger.

### Chips / Badges
- **Style:** small, pill-to-surface radius, set on a soft `ember/20` tint with bold, small text. Used to tag tour type (for example "In-person").
- **State:** presentational only; badges label, they do not toggle.

### Cards / Containers
- **Corner Style:** generous `16px` (card radius); image covers inside use `12px` (cover radius). Compact tiles, menus and small buttons use `rounded-tile` (10px); large panels such as the hero search use `rounded-panel` (20px).
- **Background:** Surface (`#ffffff` / `#1e1e1e`), with a small internal padding frame (`8px`) around a full-bleed cover.
- **Shadow Strategy:** Card rest at rest, Card hover on hover, paired with a subtle `-translate-y-1` lift and a slow (500ms) image zoom. See Elevation.
- **Border:** none by default; the faint shadow does the separating. Focus shows a teal ring with a page-colored offset.
- **Internal Padding:** `8px` outer frame, `16px`-ish content rhythm inside.

### Inputs / Fields
- **Style:** full-width, Surface background, hairline border (`#eceff0`), `7px` radius, `10px 14px` padding. Label above in medium 14px; optional leading icon in Ink Subtle.
- **Focus:** border shifts to Calm Teal and a `0 0 0 3px teal/16` glow ring appears. No layout shift.
- **Error / Disabled:** error swaps the border to Danger with a 12px Danger help line beneath; disabled drops to 60% opacity with a not-allowed cursor.

### Navigation
- **Style:** sticky top bar, `1400px` max width. On the homepage it floats fully transparent over the cinematic hero (white text), then turns to `surface/95` with a backdrop blur and a hover shadow once scrolled or on any other route.
- **Links:** Ink Muted, moving to Calm Teal Deep on hover; the active route is bold Calm Teal Deep. Dropdowns open on a Surface panel with the Dropdown shadow.
- **Mobile:** a hamburger opens an end-anchored drawer (`translate-x` in from the end edge, mirrored in RTL) over a `black/40` scrim, with accordion nav groups.

### Signature: The Expanding Search
A pill that lives collapsed as a single `40px` teal-hover icon button, then animates its width open (to ~`14rem`) on click to reveal an inline input, gaining the teal focus glow. It closes on blur, Escape, or outside click. It is the clearest expression of the Quiet Concierge: hidden until needed, calm when summoned.

## 6. Do's and Don'ts

### Do:
- **Do** make Calm Teal (`#1fb9b3`) the single voice of interactivity: buttons, links, active states, focus rings.
- **Do** keep surfaces flat at rest and reserve elevation for hover, focus, and true overlays (the Flat-At-Rest Rule).
- **Do** build every layout in logical directions (`ps`/`pe`, `ms`/`me`, `start`/`end`) and mirror directional icons, so Arabic RTL and English LTR are both first-class.
- **Do** drive hierarchy with Somar's weight and scale (400 body against 800 to 900 display), never a second typeface.
- **Do** let photography fill the frame and carry the warmth; keep the UI around it quiet.
- **Do** tint hover shadows green-black (`rgba(6,36,27,...)`) so depth feels brand-native.
- **Do** ration Atelier Ember to well under 10% of any screen.

### Don't:
- **Don't** build budget-OTA clutter: no red urgency banners, no "2 left!" scarcity, no coupon noise, no crammed dense cards.
- **Don't** let signed-in surfaces decay into a cold enterprise dashboard: no gray flat data tables, no generic Bootstrap/Material admin blandness. Even the app wears the brand.
- **Don't** ship the generic-AI tells: no identical icon-heading-text card grids, no hero-metric template, no gradient text, no glassmorphism by default, no purple-on-black.
- **Don't** overdesign: no heavy gradients, no excessive animation, no decoration that gets between the user and the booking.
- **Don't** use `border-left`/`border-right` greater than 1px as a colored accent stripe; use a full hairline border, a soft tint, or a leading icon instead.
- **Don't** introduce a second accent color for actions; ember is a spark, not a button.
- **Don't** re-tint brand hues for dark mode; only the neutral ramp flips (the Constant-Hue Rule).
- **Don't** use pure `#000`/`#fff` shadows or fills where a tinted neutral or the green-black shadow is called for.
