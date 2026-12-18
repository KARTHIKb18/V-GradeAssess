---
name: V-GradeAssess
description: Timed aptitude tests, rank lists and predicted scores, presented like a live timing board under aurora glass.
colors:
  brand-indigo: "#4F5BFF"
  brand-violet: "#7C3AED"
  brand-fuchsia: "#C026D3"
  brand-light: "#6D4AFF"
  brand-dark: "#8B74FF"
  cyan-forecast-light: "#0E7490"
  cyan-forecast-dark: "#22D3EE"
  pink-leader-light: "#BE185D"
  pink-leader-dark: "#F472B6"
  green-gain-light: "#047857"
  green-gain-dark: "#34D399"
  orange-developing-light: "#C2410C"
  orange-developing-dark: "#FB923C"
  red-decline-light: "#BE123C"
  red-decline-dark: "#FB7185"
  porcelain-bg: "#F4F5FB"
  porcelain-surface: "#FFFFFF"
  porcelain-line: "#E1E3F0"
  porcelain-text: "#0D1024"
  porcelain-muted: "#50557A"
  ink-bg: "#07080F"
  ink-surface: "#0E1020"
  ink-line: "#24283F"
  ink-text: "#EEF0FF"
  ink-muted: "#9EA3C4"
typography:
  display:
    fontFamily: "Archivo, Segoe UI Variable Text, Segoe UI, system-ui, sans-serif"
    fontSize: "4rem"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.04em"
    fontVariation: "'wdth' 116"
  headline:
    fontFamily: "Archivo, Segoe UI Variable Text, Segoe UI, system-ui, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.035em"
    fontVariation: "'wdth' 114"
  title:
    fontFamily: "Archivo, Segoe UI Variable Text, Segoe UI, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 750
    lineHeight: 1.2
    fontVariation: "'wdth' 108"
  numeral:
    fontFamily: "Archivo, Segoe UI Variable Text, Segoe UI, system-ui, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 800
    lineHeight: 1
    fontFeature: "'tnum'"
    fontVariation: "'wdth' 112"
  body:
    fontFamily: "Archivo, Segoe UI Variable Text, Segoe UI, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Archivo, Segoe UI Variable Text, Segoe UI, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 650
    letterSpacing: "0.06em"
    fontVariation: "'wdth' 80"
rounded:
  xs: "6px"
  sm: "10px"
  md: "14px"
  lg: "20px"
  card: "24px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "40px"
components:
  button-primary:
    textColor: "#FFFFFF"
    rounded: "{rounded.sm}"
    height: "48px"
    padding: "0 20px"
  button-ghost:
    textColor: "{colors.porcelain-text}"
    rounded: "{rounded.sm}"
    height: "40px"
    padding: "0 14px"
  input:
    backgroundColor: "{colors.porcelain-surface}"
    textColor: "{colors.porcelain-text}"
    rounded: "{rounded.sm}"
    height: "52px"
    padding: "0 16px 0 48px"
  chip:
    rounded: "{rounded.pill}"
    height: "24px"
    padding: "0 10px"
  panel:
    rounded: "{rounded.lg}"
    padding: "24px"
  auth-card:
    rounded: "{rounded.card}"
    padding: "36px 32px 32px"
---

# Design System: V-GradeAssess

## Overview

**Creative North Star: "The Timing Board in Aurora Glass"** (inferred from the build; confirm or rename).

Every aptitude test is treated as a timed run. Results read like a race timing board: slanted position blocks, gaps to the leader, rolling digits and a forecast trace. That data sits on frosted, translucent surfaces lit by slow-drifting aurora light. Brand moments (splash, auth stage, test loading scene) are always ink-dark. Working surfaces (forms, dashboard) follow the light or dark theme the student picks.

Rejected looks: the old blue Bootstrap gradient template, flat purple SaaS card grids, neon "gamer" glow everywhere, and yellow accents (tried, felt dull).

**Key Characteristics:**
- An indigo, violet and fuchsia gradient carries every primary action and the "you" highlight.
- Cyan means forecast or prediction; pink means leader or best; green means gain; orange means developing; red means decline or error.
- One variable family (Archivo) does every job, using the width axis: wide and heavy for numerals and titles, condensed for labels.
- Glass material for floating layers and translucent panels. Motion uses springs and inertia, and always has a reduced-motion path.

## Colors

A saturated three-stop brand gradient over cool porcelain (light) or blue-black ink (dark), with five semantic accents that always pair with text or icons.

### Primary
- **Electric Gradient** (#4F5BFF → #7C3AED → #C026D3, 120deg): primary buttons, the selected segment, "you" rank block, avatars, skill preview fills, gradient headline words. White text passes 4.5:1 on every stop.
- **Brand Violet** (#6D4AFF light / #8B74FF dark; text tone #5B3BE8 / #B3A6FF): focus rings, accent icons, links' underline colour, chart trace fallback.

### Secondary
- **Forecast Cyan** (#0E7490 / #22D3EE): predicted values, prediction markers, dashed forecast line, splash scan line, curtain line.
- **Leader Pink** (#BE185D / #F472B6): P1 position block, best score point, "Best" chip, rank tone.

### Tertiary (status)
- **Gain Green** (#047857 / #34D399): improvement, valid fields, strong skills, completed sectors.
- **Developing Orange** (#C2410C / #FB923C): developing skills and mid-band scores.
- **Decline Red** (#BE123C / #FB7185): errors, declines, weak skills.

### Neutral
- **Porcelain** (bg #F4F5FB, surface #FFFFFF, line #E1E3F0, text #0D1024, muted #50557A): light theme.
- **Ink** (bg #07080F, surface #0E1020, line #24283F, text #EEF0FF, muted #9EA3C4): dark theme and every `.ink` brand island.

### Named Rules
**The No-Yellow Rule.** Yellow and amber are out of the palette. Warm status uses orange.
**The Colour-Plus-Word Rule.** No status is shown by colour alone; every coloured state also has a label, chip or icon.

## Typography

**One family:** Archivo variable (Google Fonts, wght 100–900, wdth 62–125), with Segoe UI as the offline fallback. The width axis is the expressive tool: the splash wordmark "brakes" from 125% to 100% width.

### Hierarchy
- **Display** (800, clamp up to 4.25rem, line-height 0.98, tracking -0.04em, wdth 116): auth stage titles, splash wordmark.
- **Headline** (800, 2–2.875rem, wdth 114): page h1s.
- **Title** (750, 1.125rem, wdth 108): panel titles, preceded by a 34px tinted icon tile.
- **Numeral** (800, 2.5rem, tabular, wdth 112): stat values; they roll in on odometer reels.
- **Body** (400, 1rem, line-height 1.5).
- **Label** (650, 0.75rem, uppercase, +0.06em, wdth 80): micro labels, table headers, legend.

## Layout

- Dashboard container: `min(100% - 48px, 1280px)`, 24px gaps.
- Summary strip: 4 columns, 2 below 900px.
- Board: 1.25fr / 1fr, collapsing to one column below 1100px.
- Auth pages: split ink stage and form pane at 1025px and up. Below that the stage becomes a top band, and the preview hides below 1024px.
- Spacing runs on a 4px base. Allow more space above headings than below them.

## Elevation & Depth

Depth comes from translucency and soft, offset shadows. There are no hard offset shadows.

**Shadow vocabulary:**
- `--shadow-md`: `0 1px 2px rgba(13,16,36,.05), 0 14px 32px -16px rgba(33,24,92,.22)`, for panels.
- `--shadow-lg`: `0 2px 6px …, 0 32px 64px -24px rgba(33,24,92,.32)`, for floating glass.
- Brand glow: `0 14px 30px -14px rgba(124,58,237,.55)`, under gradient buttons only.

**Materials:**
- `.glass`: blur 20px plus saturate 180%, a translucent fill, a rim highlight, and a pointer-tracked specular light. Used for floating layers: top bar, theme toggle, auth card, previews, splash chips, chart tooltip.
- `.glass-lite`: the same rim and specular, with no backdrop blur. Used for the many large dashboard panels.

## Shapes

- **Radii:** 10px for controls, 14–20px for panels, 24–28px for hero cards, pill for chips.
- **Position blocks:** parallelograms skewed -12deg.
- **Logo:** always a round lens with a rotating conic halo ring.
- **Charts:** round line caps and joins.

## Components

- **Primary button:** a gradient pill-rectangle. It shifts its gradient and runs a light sheen on hover, presses to 0.97, and swaps its label for a spinner plus "Signing in…" or "Registering…" while busy.
- **Inputs:** 52px tall with a leading icon. Focus shows a violet border and halo; errors show a red border plus a hint. Valid fields show a green check that springs in. Password fields have a show/hide button whose slash draws on.
- **Segmented control:** real radios. The gradient thumb springs between options and stretches like liquid.
- **Rank tower:** slanted position blocks (P1 pink, "you" gradient), initials avatars, and a gradient bar showing marks relative to the leader.
- **Liquid orb (test loading):** a glass sphere whose wave-topped liquid rises with real progress, with bubbles, a specular shine and an orbiting cyan dot.
- **Page curtain:** wipes in from the right with a cyan finish line and a three-arc loader, then wipes out to the left on the next page.

## Do's and Don'ts

- **Do** keep every logic-owned ID, name and class intact. Styling hooks attach around them.
- **Do** give every animation a `prefers-reduced-motion` path, and pause loops when they are hidden.
- **Do** label any preview or sample numbers as "sample data".
- **Don't** reintroduce yellow, or stack glass on glass.
- **Don't** use `backdrop-filter` on many large surfaces at once. Use `.glass-lite` instead.
- **Don't** use canvas pixel reads or CSS masks pointing at local image files; they break on `file://`.
