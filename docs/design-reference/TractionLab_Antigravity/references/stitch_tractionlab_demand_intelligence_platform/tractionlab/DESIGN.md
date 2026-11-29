---
name: TractionLab
colors:
  surface: '#07160f'
  surface-dim: '#07160f'
  surface-bright: '#2c3d34'
  surface-container-lowest: '#03110a'
  surface-container-low: '#0f1f17'
  surface-container: '#13231b'
  surface-container-high: '#1d2d25'
  surface-container-highest: '#283830'
  on-surface: '#d4e7da'
  on-surface-variant: '#c7c8b6'
  inverse-surface: '#d4e7da'
  inverse-on-surface: '#24342b'
  outline: '#919282'
  outline-variant: '#46483b'
  surface-tint: '#c0ce7c'
  primary: '#dfed98'
  on-primary: '#2c3400'
  primary-container: '#c3d17f'
  on-primary-container: '#4e5a15'
  inverse-primary: '#58641e'
  secondary: '#4edea3'
  on-secondary: '#003824'
  secondary-container: '#00a572'
  on-secondary-container: '#00311f'
  tertiary: '#d6ebd5'
  on-tertiary: '#233425'
  tertiary-container: '#bacfb9'
  on-tertiary-container: '#475948'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#dcea95'
  primary-fixed-dim: '#c0ce7c'
  on-primary-fixed: '#181e00'
  on-primary-fixed-variant: '#414c06'
  secondary-fixed: '#6ffbbe'
  secondary-fixed-dim: '#4edea3'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#d3e8d2'
  tertiary-fixed-dim: '#b7ccb7'
  on-tertiary-fixed: '#0e1f12'
  on-tertiary-fixed-variant: '#394b3b'
  background: '#07160f'
  on-background: '#d4e7da'
  surface-variant: '#283830'
typography:
  display-xl:
    fontFamily: Newsreader
    fontSize: 56px
    fontWeight: '400'
    lineHeight: 64px
    letterSpacing: -0.02em
  display-xl-mobile:
    fontFamily: Newsreader
    fontSize: 36px
    fontWeight: '400'
    lineHeight: 44px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Newsreader
    fontSize: 40px
    fontWeight: '400'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Newsreader
    fontSize: 28px
    fontWeight: '400'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Newsreader
    fontSize: 28px
    fontWeight: '500'
    lineHeight: 36px
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
    letterSpacing: 0.04em
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.06em
  metric-xl:
    fontFamily: Plus Jakarta Sans
    fontSize: 44px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.03em
  metric-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.02em
rounded:
  sm: 0.5rem
  DEFAULT: 1rem
  md: 1.5rem
  lg: 2rem
  xl: 3rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-mobile: 0.75rem
  margin: 3rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system embodies "Organic Intelligence" — a synthesis of high-end editorial prestige and quantitative precision. Built specifically for elite founders, institutional venture analysts, and app acquirers, the aesthetic moves away from generic SaaS tech tropes toward a grounded, botanical luxury palette fused with technical dashboard clarity.

The visual direction pairs Minimalist Luxury with subtle tactical Glassmorphism. High-stakes market telemetry, revenue projections, and real-time deal flow metrics are rendered with hyper-clean, utilitarian data structures, cushioned inside deep moss and charcoal tones with muted sage and sharp olive lime highlights. The interface evokes the quiet confidence of an established wealth management terminal crossed with an avant-garde investment research collective.

## Colors

The palette leverages high-contrast organic darkness to prioritize data clarity and executive focus:

- **Deep Forest Canvas & Layers**: `#14241C` (Canvas background) and `#191B19` (Charcoal black root layers) establish an immersive, non-glare environment. `#293D29` (Moss green) is deployed for surface cards, navigation docks, and container structures.
- **Accents & Signals**: `#C3D17F` (Olive lime) serves as the primary visual driver for primary CTAs, positive alpha deltas, and focal telemetry highlights. `#10B981` (Subtle emerald) acts as secondary confirmation for transactional security, active validation states, and top-tier metrics.
- **Support & Balance**: `#8DA18D` (Muted sage) softens secondary labels, borders, axis lines, and structural dividers. `#F5F5F0` (Ivory white) delivers razor-sharp legibility across editorial display headers, key statistics, and tabular figures without the harshness of pure white.

## Typography

The typographic hierarchy intentionally contrasts editorial authority against mathematical rigidity:

- **Newsreader**: Applied to macro-narratives, hero messaging, thesis summaries, and valuation review titles. Its editorial cadence brings an institutional, publication-grade tone to private equity and venture markets.
- **Plus Jakarta Sans**: Drives structural UI, dashboard modules, form fields, and long-form thesis copy, providing pristine legibility and soft geometry that balances the serif.
- **JetBrains Mono**: Used strictly for financial numbers, ARR run-rates, confidence intervals, code snippets, ticker symbols, and telemetry tags.

## Layout & Spacing

The layout model runs on a 12-column fluid grid system on desktop, collapsing to an 8-column layout on tablet, and a 4-column stack on mobile. 

Wide margins (`3rem`) anchor the luxury baseline on widescreen viewports, framing the content as an executive report. Dashboard cards, telemetry grids, and comparison matrices strictly align to modular multiples of `0.5rem` (`8px` base unit). Compact padding is applied within dense telemetry cards to ensure high visual information density without visual chaos, while marketing and strategic reports expand using generous vertical margins (`space-xl`).

## Elevation & Depth

Visual hierarchy uses frosted glassmorphism over tonal layers instead of heavy drop shadows:

- **Base Canvas**: Solid Deep Forest Green (`#14241C`) overlaid with subtle organic noise and radial ambient meshes of Olive Lime and Emerald at `< 6%` opacity.
- **Containers & Panels**: Semi-transparent `#293D29` at `65%` opacity, paired with a backdrop blur of `16px` to `24px` and a microscopic, low-contrast ghost border (`#8DA18D` at `18%` opacity).
- **Floating Overlays & Menus**: Raised glass surfaces use `#191B19` at `80%` opacity, `32px` backdrop blur, a 1px border (`#C3D17F` at `25%` opacity), and an ambient tint shadow: `0 20px 40px -15px rgba(20, 36, 28, 0.6)`.

## Shapes

The interface embraces a strict duality: smooth pill shapes (`roundedness: 3`) for all navigation bars, chips, floating docks, and primary interactive triggers, juxtaposed against clean `rounded-lg` (`2rem`) container cards and data visualization viewports. 

This balance keeps technical analytics clear and uncropped while giving interactive inputs and status monitors an organic, tactile presence.

## Components

- **Buttons**:
  - *Primary*: Full pill shape (`rounded-full`), Olive lime (`#C3D17F`) background with Charcoal black (`#191B19`) bold sans typography. Hover triggers a subtle outer glow: `0 0 20px rgba(195, 209, 127, 0.3)`.
  - *Secondary / Ghost*: Frosted glass pill, `#293D29` at `40%` opacity, 1px border of `#8DA18D` (`30%` opacity), Ivory white text (`#F5F5F0`).
- **Chips & Metric Badges**:
  - Tiny pill enclosures with `label-sm` (JetBrains Mono). Positive confidence scores feature emerald backgrounds (`rgba(16, 185, 129, 0.12)`) and emerald text (`#10B981`) paired with a pulsating 6px status dot.
- **Cards & Data Modules**:
  - Frosted glass structures (`#293D29` at `60%`, `20px` blur) encased in a hairline border of `#8DA18D` at `15%`. Internal headers pair Newsreader titles with mono label telemetry badges.
- **Inputs & Filters**:
  - Enclosed search and range filters feature subtle inset backgrounds (`#191B19` at `50%`), rounded pills or `rounded-lg`, with active focus states rendering a crisp 1px ring of `#C3D17F`.
- **Telemetry & Visualization**:
  - Sparklines and area charts utilize gradient fills descending from `#C3D17F` (at `25%`) down to transparent deep forest green. Crosshairs and reference lines are rendered in dotted `#8DA18D` at `40%`.
- **Acquisition Deal Matrix**:
  - Modular list items with subtle alternating row tinting, embedded valuation range sliders, ARR multiplier pills, and quick-action deal-room buttons.