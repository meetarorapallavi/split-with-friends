---
name: "Fresh Mint Ledger"
description: "Crisp, high-legibility light-mode design system for Split with friends—combining soft mint-tinted surfaces, deep teal primary actions, and clear emerald/coral balance cues for Indian group trips."
---

## Overview

**Fresh Mint Ledger** is designed for **Split with friends**, a mobile-first group trip expense-splitting web app for friends in India. It feels calm, trustworthy, and effortless to scan on a phone—even in bright daylight or after a long travel day. Crisp white cards float above a soft mint-tinted canvas, while deep teal primary actions and high-contrast positive/negative balance pills make it immediately obvious who is owed and who owes.

## Colors

The palette pairs a grounded deep teal primary (`#005C55` / `#0F766E`) with a soft mint secondary container (`#C2ECD9`) and crisp neutral-mint surfaces (`#F7FAF8` canvas, `#FFFFFF` elevated cards).

- **Primary (`primary` / `primary-container`)**: Used for primary CTAs (`Add expense`, `Create trip`, `Settle up`), active selection states, and positive "you are owed" emphasis.
- **Secondary (`secondary` / `secondary-container`)**: Used for friend group pills, per-person summary chips, and soft teal-tinted icon badges.
- **Error (`error` / `error-container`)**: Used strictly for "owes" balances, destructive actions, and offline/not-found error states.
- **Surface (`surface` / `surface-container-lowest`)**: `surface` (`#F7FAF8`) forms the app canvas; `surface-container-lowest` (`#FFFFFF`) forms elevated cards, list containers, and form inputs.
- **Outline (`outline` / `outline-variant`)**: `outline-variant` (`#BDC9C6`) defines 1px card and list-row dividers; `outline` (`#6E7977`) handles input borders and secondary icons.

```yaml
colors:
  light:
    primary: "#005C55"
    on-primary: "#FFFFFF"
    primary-container: "#0F766E"
    on-primary-container: "#A3FAEF"
    secondary: "#406657"
    on-secondary: "#FFFFFF"
    secondary-container: "#C2ECD9"
    on-secondary-container: "#466C5D"
    tertiary: "#7F4025"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#9C573A"
    on-tertiary-container: "#FFE5DB"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F7FAF8"
    on-background: "#181C1C"
    surface: "#F7FAF8"
    surface-dim: "#D7DBD9"
    surface-bright: "#F7FAF8"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F1F4F3"
    surface-container: "#EBEFED"
    surface-container-high: "#E5E9E7"
    surface-container-highest: "#E0E3E1"
    on-surface: "#181C1C"
    surface-variant: "#D9E5E2"
    on-surface-variant: "#3E4947"
    outline: "#6E7977"
    outline-variant: "#BDC9C6"
    inverse-surface: "#2D3130"
    inverse-on-surface: "#EEF1F0"
    inverse-primary: "#80D5CB"
    shadow: "#000000"
    scrim: "#000000"
  dark:
    primary: "#80D5CB"
    on-primary: "#003733"
    primary-container: "#0F766E"
    on-primary-container: "#A3FAEF"
    secondary: "#A7CFBE"
    on-secondary: "#10372B"
    secondary-container: "#284E40"
    on-secondary-container: "#96BEAD"
    tertiary: "#FFB598"
    on-tertiary: "#552007"
    tertiary-container: "#9C573A"
    on-tertiary-container: "#FFE5DB"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#101414"
    on-background: "#E0E3E1"
    surface: "#101414"
    surface-dim: "#101414"
    surface-bright: "#363A39"
    surface-container-lowest: "#0B0F0E"
    surface-container-low: "#181C1C"
    surface-container: "#1C2020"
    surface-container-high: "#262B2A"
    surface-container-highest: "#313635"
    on-surface: "#E0E3E1"
    surface-variant: "#3E4947"
    on-surface-variant: "#BDC9C6"
    outline: "#889391"
    outline-variant: "#3E4947"
    inverse-surface: "#E0E3E1"
    inverse-on-surface: "#2D3130"
    inverse-primary: "#006A63"
    shadow: "#000000"
    scrim: "#000000"
```

## Typography

**Plus Jakarta Sans** drives all display totals, screen titles, card headings, and action labels with crisp geometric clarity. **Lato** handles body copy, expense metadata, and helper text for high legibility on small phone screens. **Source Code Pro** is reserved for trip codes or reference IDs when needed. All currency amounts in rupees (`₹`) use `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 40px
    fontWeight: 800
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Lato"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Lato"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 15px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.4px
```

## Layout & Spacing

Mobile-first single-column fluid layout (`390px` target width, `20px` horizontal page padding) built on a strict `4px` base grid (`8px` primary rhythm). All interactive tap targets (buttons, list rows, friend chips, checkboxes) maintain at least `48px` height (`56px` for primary bottom-docked CTAs). Sticky bottom action docks include `24px` bottom safe-area padding with matching `112px` bottom clearance on scrollable content.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 20px
  gutter-xl: 24px
  section: 24px
  page-margin: 20px
```

## Elevation & Depth

Hierarchy relies on tonal contrast between the soft mint-tinted `surface` (`#F7FAF8`) and crisp white `surface-container-lowest` (`#FFFFFF`) cards, reinforced by `1px` `outline-variant` borders. Shadows are kept ultra-light (`0 2px 10px rgba(24, 28, 28, 0.04)`) on cards and slightly stronger only on the sticky bottom primary CTA so it lifts cleanly above scrolling lists.

## Shapes

Generous, friendly rounded corners soften financial numbers without losing precision:
- **Buttons**: `full` (`9999px`) pill shape for primary CTAs and status chips; `md` (`16px`) for secondary/inline action buttons.
- **Cards**: `lg` (`24px`) for hero summary cards, grouped expense lists, and settle-up cards; `md` (`16px`) for horizontal friend balance tiles.
- **List rows**: Sit inside `lg` (`24px`) card containers with `1px` `outline-variant` dividers and `16px` internal padding.
- **Inputs**: `md` (`16px`) rounded rectangles with `52px`–`56px` height, `1px` `outline-variant` border, and `2px` `primary` focus ring.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 24px
  xl: 28px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel immediate and tactile. Button presses scale subtly (`0.985`) within `100ms`, while list rows and chips transition background color smoothly without shifting layout.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone**: Warm, plain-spoken, and practical—written like a helpful friend organizing a trip. Avoid banking jargon.
- **Capitalisation**: Sentence case for headings, buttons, and labels (`Add expense`, `Settle up`, `Create trip`).
- **Numbers & Currency**: Always format Indian rupees with the `₹` symbol and Indian comma grouping where applicable (`₹48,650`, `₹9,730`).
- **Empty & Error States**: State clearly what is missing or went wrong and pair it with one obvious action button (`Add first expense`, `Try again`, `Go to my trips`).
