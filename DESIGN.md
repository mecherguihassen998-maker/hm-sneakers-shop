---
name: HM Sneakers Shop
description: A sneaker shop that reads like a footwear factory's specification sheet.
colors:
  ground: "#dedad3"
  surface: "#d3cec6"
  raised: "#ebe8e2"
  ink: "#0a0a0a"
  muted: "#55514b"
  faint: "#77736c"
  line: "rgb(10 10 10 / 0.14)"
  line-strong: "rgb(10 10 10 / 0.32)"
  action: "#256f82"
  action-hover: "#1f6274"
  action-press: "#1a5262"
  on-action: "#ffffff"
  accent-text: "#1d5c6d"
  accent-wash: "rgb(37 111 130 / 0.10)"
  inv-ground: "#0a0a0a"
  inv-ink: "#dedad3"
  inv-muted: "#a19e98"
  error: "#9b2218"
  success: "#2a5f34"
  warning: "#6e4700"
typography:
  display-xl:
    fontFamily: "Mona Sans Variable, Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(3rem, 1.55rem + 5vw, 6rem)"
    fontWeight: 600
    lineHeight: 0.92
    letterSpacing: "-0.04em"
    fontVariation: "'wdth' 112"
  display:
    fontFamily: "Mona Sans Variable, Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 1.7rem + 2.8vw, 4.5rem)"
    fontWeight: 600
    lineHeight: 0.96
    letterSpacing: "-0.035em"
    fontVariation: "'wdth' 108"
  headline:
    fontFamily: "Mona Sans Variable, Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2rem, 1.45rem + 2.2vw, 3.5rem)"
    fontWeight: 600
    lineHeight: 1.04
    letterSpacing: "-0.028em"
    fontVariation: "'wdth' 104"
  title:
    fontFamily: "Mona Sans Variable, Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.375rem, 1.2rem + 0.7vw, 1.75rem)"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.015em"
  lead:
    fontFamily: "Mona Sans Variable, Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 1.05rem + 0.35vw, 1.3125rem)"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "-0.005em"
  body:
    fontFamily: "Mona Sans Variable, Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  small:
    fontFamily: "Mona Sans Variable, Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0.005em"
  label:
    fontFamily: "Martian Mono Variable, Martian Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0.04em"
    fontVariation: "'wdth' 87.5"
  micro:
    fontFamily: "Martian Mono Variable, Martian Mono, ui-monospace, monospace"
    fontSize: "0.6875rem"
    fontWeight: 400
    letterSpacing: "0.06em"
    fontVariation: "'wdth' 87.5"
rounded:
  xs: "2px"
  sm: "6px"
  md: "10px"
  lg: "18px"
  pill: "999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "24px"
  "6": "32px"
  "7": "48px"
  "8": "64px"
  "9": "96px"
  "10": "128px"
  "11": "160px"
components:
  button-primary:
    backgroundColor: "{colors.action}"
    textColor: "{colors.on-action}"
    rounded: "{rounded.sm}"
    padding: "0 24px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.action-hover}"
  button-primary-active:
    backgroundColor: "{colors.action-press}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 24px"
    height: "44px"
  button-large:
    padding: "0 32px"
    height: "52px"
  input:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "44px"
  chip:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "36px"
  chip-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
  badge:
    typography: "{typography.micro}"
    rounded: "{rounded.xs}"
    padding: "4px 8px"
  panel:
    backgroundColor: "{colors.raised}"
    rounded: "{rounded.md}"
---

# Design System: HM Sneakers Shop

## Overview

**Creative North Star: "The Tech Pack"**

The shop uses the language of a footwear factory specification sheet. Product photographs carry hairline callouts that name each material zone, spec tables are set in monospace, and every product has a title block (Modèle · Série · Réf.). The warmth comes from the photographed materials (leather, suede, canvas), never from decoration. Products are always shown in photographs and never drawn: callouts sit on the photo, with no line-art stand-ins.

Discovery pages are expressive: a hero entrance, callouts that draw onto the photograph, a card hover, a spring on the cart counter. Checkout and payment stay quiet, legible and still. The page is light only, on a warm putty ground, with one inverse band per page.

**Key Characteristics:**
- Putty ground, ink type, and a single teal accent reserved for what is active.
- Mona Sans for words, Martian Mono only for data.
- State is shown by line form as well as colour: solid, dashed, struck.
- Every number is set in tabular figures.
- Warm two-part shadows and two frosted materials (header and cart sheet); nothing else is glass.

## Colors

A restrained palette: warm drafting-card neutrals, near-black ink, and one deep teal that only marks action and current state.

### Primary
- **Workshop Teal** (action): filled primary buttons, the current checkout step's line, the current point on the order timeline. Hover and press darken it one step each (action-hover, action-press). White text on it reaches 5.25:1.
- **Deep Teal Ink** (accent-text): teal used as text, such as links, the active step label, step numbers and the mobile stepper line. It is also the focus-ring colour (5.4:1 on ground).
- **Teal Wash** (accent-wash): the halo around the current timeline point and the background of active rows.

### Neutral
- **Putty Ground** (ground): the page background.
- **Recessed Putty** (surface): spec-table and photo-frame backdrops, disabled buttons.
- **Raised Card** (raised): inputs, cards, panels, the cart sheet, callout labels.
- **Ink** (ink): text, rules, title-block borders, callout leaders (14.2:1).
- **Graphite** (muted): secondary text and spec-table labels (5.7:1 on ground). Under `prefers-contrast: more` it darkens to #3a3732.
- **Faint Stroke** (faint): UI strokes only, never text (3.4:1).
- **Hairline / Strong Hairline** (line, line-strong): table rules, dividers, and outlines on fields, chips and secondary buttons.
- **Inverse band** (inv-ground, inv-ink, inv-muted): the single dark band per page (the "problème" section on the home page, and the educational banner).

### Semantic
- **Brick** (error), **Bottle Green** (success, « Payée »), **Umber** (warning: low stock, countdown under 2 minutes). Each one has a 8–10 % wash, and each stays apart from the teal.

### Named Rules
**The One Accent Rule.** Teal marks only the primary action, the focused element and the current step. It never decorates.

**The No Pure White Rule.** Shop surfaces are never #fff. White appears only as text on teal and inside the Atlas Pay gateway.

## Typography

**Display Font:** Mona Sans Variable (width axis 75–125), with fallback ui-sans-serif, system-ui
**Body Font:** Mona Sans Variable
**Label/Mono Font:** Martian Mono Variable at 87.5 % width, with fallback ui-monospace
Both fonts load from `@fontsource-variable` (wdth subsets).

**Character:** a wide, confident grotesque whose presence comes from the width axis, not from size or tracking. A condensed mono sets the factory data.

### Hierarchy
- **Display XL** (600, wdth 112): only the hero h1, capped at 9.5ch.
- **Display** (600, wdth 108): product names and the closing statement.
- **Headline** (600, wdth 104): section h2.
- **Title** (600): h3.
- **Lead** (400): intros in muted, capped at the 62ch measure.
- **Body** (400, 17px, 1.6): running text.
- **Small** (14px): help text, card taglines.
- **Label** (Martian Mono, 12px, uppercase, +0.04em): the `.spec` class, spec-table terms and title-block values.
- **Micro** (Martian Mono, 11px, uppercase, +0.06em): badges, callout labels and series numbers.

Headings use `text-wrap: balance` and paragraphs use `pretty`. Buttons, labels and nav are weight 500.

### Named Rules
**The Data-Only Mono Rule.** Martian Mono sets prices, references, series, quantities, countdowns and spec labels, through `.num`, which adds tabular-nums. It never sets prose as a "technical" costume.

**The Width-Not-Size Rule.** Display size is capped at 6rem and tracking is floored at −0.04em. Emphasis comes from the wdth axis.

## Layout

- 1320px wrap with a gutter of `clamp(20px … 48px)` and equal left and right edges. The grid gap is `clamp(16px … 24px)`.
- 4px spacing base. Section padding is `clamp(64px, 4rem + 6vw, 160px)`. Leave more space above a heading than below it.
- 64px sticky header and 32px banner. The minimum target size is 44px.
- Breakpoints observed: 899px (hero stacks and its callouts hide, 3 columns become 2), 560px (cart becomes a bottom sheet, grids go to 1 column), 520px (single-line stepper), 419px (cart line price wraps under the name). The product card uses a container query at 240px.

### Named Rules
**The Shrinkable Track Rule.** Fluid grid tracks are `minmax(0, 1fr)`, never a bare `1fr`, so long content cannot widen a column. Fixed media columns such as the 72px or 112px thumbnails sit beside them.

**The Long Data Rule.** User and product data (cart line names and info, the order recap lines, the delivery address, every `dd`) gets `min-width: 0; overflow-wrap: anywhere`. The body defaults to `break-word`.

**The Stable Footer Rule.** `main` has `min-height: 100svh`, so the footer never jumps while a route loads (CLS).

**The Container Card Rule.** The product card is its own inline-size container. At 240px or narrower, the price drops under the name and the add button text may wrap.

## Elevation & Depth

A hybrid system. Surfaces are tonal at rest (ground, surface, raised). Warm two-part shadows lift what floats, and two frosted materials carry the chrome.

### Shadow Vocabulary
- **sh-1** (`0 1px 1px rgb(40 30 20 / .06), 0 1px 3px rgb(40 30 20 / .06)`): panels and cards at rest.
- **sh-2** (`0 1px 2px rgb(40 30 20 / .08), 0 6px 16px -4px rgb(40 30 20 / .12)`): hover.
- **sh-3** (`0 2px 4px rgb(40 30 20 / .08), 0 18px 40px -12px rgb(40 30 20 / .22)`): popovers.
- **sh-4** (`0 4px 8px rgb(40 30 20 / .10), 0 32px 72px -16px rgb(40 30 20 / .32)`): the cart sheet.

### Materials
- **Header:** `rgb(222 218 211 / .72)` with `blur(20px) saturate(160%)` and an 8 % ink hairline.
- **Cart sheet:** `rgb(235 232 226 / .84)` with `blur(36px) saturate(170%)`, a bright 50 % white edge, and a 32 % ink scrim.
- `prefers-reduced-transparency` and `prefers-contrast: more` turn both into solid ground or raised surfaces.

### Named Rules
**The Thicker-For-Bigger Rule.** A larger surface gets a thicker material. Never stack light glass on light glass.

## Shapes

The corners are soft but technical, because a spec sheet has few curves: 2px for badges, title blocks, callout labels and focus rings; 6px for buttons, inputs and thumbnails; 10px for cards, product frames and photos; 18px for the cart sheet (on its inner side as a drawer, on the top as a bottom sheet); pill for chips, the quantity stepper, the cart counter and the sheet handle. Borders are 1px hairlines. The only 1.5px strokes are callout points and the brand mark.

## Components

### Buttons
- **Shape:** gently rounded (6px), 44px tall, weight 500, no wrap.
- **Primary:** filled Workshop Teal with white text.
- **Secondary:** transparent with a strong hairline. On hover the border turns ink with a 4 % ink wash.
- **Tertiary (`.link`):** teal text whose underline fades in on hover. `.link--underlined` keeps the underline visible.
- **Press:** scales to 0.97 over 100ms on `--ease-press`. Disabled buttons use the recessed surface with muted text.
- **On photos:** the hero secondary button takes a 92 % raised fill so it stays legible.

### Chips
- **Style:** a pill outline 36px tall with a strong hairline. On hover the border turns ink.
- **Selected** (`aria-pressed`): an ink fill with putty text.

### Badges
- An outline in `currentColor`, 2px corners, Martian Mono at micro size and uppercase, with warning, error, success and action variants. Used for stock state on cards.

### Inputs / Fields
- **Style:** the visible label sits above the field (500, 15px). The input is 44px tall on Raised Card with a strong hairline and 6px corners. Selects use an inline SVG chevron.
- **Focus:** a teal border plus a 3px teal ring at 28 % opacity.
- **Error:** an error border plus an error wash, with the message under the field at weight 500.

### Navigation
- **Header:** frosted and sticky. It holds the brand mark (a bordered "HM" at wdth 125) and the nav at 15px, weight 500. The hover underline is 1.5px, scales from the left on `--ease-out-expo`, and sits 10px from the bottom.
- **Cart counter:** a pill. On add it bumps from scale 1.35 to 1 on the `--spring-bump` spring (0.35 bounce, 0.35s). This uses Motion, which `chargerMotion()` imports lazily on first use and never at startup.

### Spec Table and Title Block (signature)
- **Spec table:** two columns (`minmax(7.5rem, 30%) 1fr`). Terms are muted mono uppercase. Each row has a hairline under it and the table has a strong rule on top. No zebra striping.
- **Title block:** three bordered ink cells (Modèle · Série · Réf.) with a 10px muted mono caption over a 12px value.

### Callouts with Leader Lines (signature)
- A 10px ink-outlined point, a 1px ink leader, and a raised mono micro label. On the product photo the leaders are horizontal. On the hero they are vertical, with their length set in `cqh`.
- **Draw order:** the point fades in, the leader scales from 0 (transform only, starting 120ms after the point), then the label fades in. Product page stagger is `ordre × 2 × 60ms + 320ms`. Hero stagger is `ordre × 140ms + 700ms`.
- The hero callouts are hidden below 900px.

### Hero Entrance
- Plays once on load. The title, subtitle, actions and title block rise 16px and fade in over 720ms on `--ease-out-expo`, staggered 60ms apart. The callouts start drawing at 700ms. The photo never moves.

### Cart Sheet
- A right-hand drawer that slides in over 480ms on `--ease-out-expo` through `@starting-style`.
- At 560px or narrower it becomes a bottom sheet (up to 88dvh) with a handle (a 40 × 5px bar in a full-width 24px zone).
- **Drag to dismiss:** the sheet follows the finger 1:1. Dragging upward rubber-bands (constant 0.55). On release it projects the momentum (deceleration 0.998); past 40 % of its height it closes, otherwise it springs back on `--spring-drawer` while keeping the finger's velocity.
- **Touch zones:** only the handle and the header take `touch-action: none`. The line list scrolls natively.

### Checkout Stepper and Order Timeline
- **Stepper:** four segments. Done segments are a solid ink line, the current segment is a solid teal line with a teal label, and pending segments are a dashed strong hairline. At 520px or narrower the labels collapse into one mono line in teal, « Étape N sur 4 · Libellé ».
- **Timeline:** a 2px ink spine with 10px points. The current point is teal with a teal wash halo.

### Atlas Pay Gateway (deliberate exception)
- The payment gateway is styled as a third party on purpose. It has its own cool scoped palette (ground #eef1f4, white sheet, brand blue #3b4cc0, press #2f3d9c), the system UI font, ui-monospace for figures, 12px sheet corners and cool shadows. None of these values leave the gateway, and none of the shop's tokens are used for its colours.

### Motion Vocabulary
- **Easings:** `--ease-out-expo` for entrances, `--ease-out-quart` for state changes, `--ease-in-out-expo` for route moves, `--ease-exit` for leaving, `--ease-press` for pointer-down. Never `ease` or `linear`.
- **Durations:** 100 / 160 / 280 / 480 / 720ms, with a 60ms stagger.
- **Springs:** `--spring-*` are written `bounce duration` and read in JS by `ressort()`: default `0 0.4`, snappy `0 0.3`, drawer `0.2 0.3`, bump `0.35 0.35`.
- **Reduced motion:** the tokens themselves drop the bounce (drawer and bump become `0 0.2`). The stagger and press scale are cancelled and durations shorten to 160–200ms. The hero and the product callouts fall back to a plain fade, and the sheet release uses a 0.2s tween.

## Do's and Don'ts

### Do:
- **Do** keep teal for the primary action, focus and current state only.
- **Do** set every price, quantity, reference and countdown in Martian Mono with tabular-nums (`.num`).
- **Do** show state with line form (solid, dashed or struck) as well as colour.
- **Do** use `minmax(0, 1fr)` tracks and `overflow-wrap: anywhere` on any user or product data.
- **Do** read springs from the `--spring-*` tokens and load Motion lazily through `chargerMotion()`.
- **Do** keep checkout and the gateway still: no entrance choreography there.
- **Do** keep targets at least 44px.

### Don't:
- **Don't** put an eyebrow or kicker above headings, or number sections unless the order informs (the three "étapes" may).
- **Don't** use gradients, decorative glass, one-sided accent bars or violet.
- **Don't** use emoji or unicode glyphs as icons. Use the inline SVG icon component.
- **Don't** draw products as line art, put captions under images, or invent reviews.
- **Don't** use pure white or pure black page backgrounds in the shop.
- **Don't** let the Atlas Pay palette or system font leak into shop surfaces.
- **Don't** add `touch-action: none` beyond a gesture's grab zone.
