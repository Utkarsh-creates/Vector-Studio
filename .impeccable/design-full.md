---
name: VECTOR Studio
description: A clear, familiar developer page for exact vector retrieval.
colors:
  ink: "#1d2925"
  green: "#2e765a"
  teal: "#a6d6c7"
  warm-glow: "#d6a177"
  neutral-bg: "#f4f3ed"
  surface: "#fffefa"
  soft-surface: "#e9ece4"
  muted-text: "#64716a"
  line: "#d9ded5"
  dark-bg: "#101517"
  dark-surface: "#192124"
  dark-soft-surface: "#192326"
  dark-text: "#f1f2ee"
  dark-muted-text: "#b0b9b7"
  dark-line: "#313c3e"
typography:
  display:
    fontFamily: "Mada, sans-serif"
    fontSize: "clamp(43px, 5vw, 68px)"
    fontWeight: 700
    lineHeight: 1.055
    letterSpacing: "-0.035em"
  body:
    fontFamily: "Mada, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
rounded:
  control: "9px"
  panel: "10px"
  card: "12px"
  window: "15px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "40px"
  section: "64px"
components:
  button-primary:
    backgroundColor: "{colors.teal}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 18px"
    height: "48px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 18px"
    height: "48px"
  panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.window}"
    padding: "19px"
---

# Design System: VECTOR Studio

## Overview

**Creative North Star: "The Clear Retrieval Console"**

VECTOR uses a familiar developer-product page structure with a precise, readable presentation. The interface leads with the engine, then makes the path from an external embedding model to exact Top-K retrieval visible in a product preview.

The page leads with VECTOR Studio and makes the path from an external embedding model to exact Top-K retrieval visible in a product preview. A centered graphite hero with a quiet technical grid and warm glow sets the visual tone; warm paper surfaces and field-green actions support a soft teal highlight. A slow, transform-only color drift animates the hero atmosphere and stops for reduced-motion preferences. The existing VECTOR Studio SVG is the brand mark. Product imagery is illustrative and carries that label wherever it appears.

**Key Characteristics:**
- Familiar developer-product navigation and section hierarchy.
- Centered standalone hero followed by a separate Studio preview section.
- Fine borders, modest radii, and restrained green, teal, and amber emphasis.
- Mada is self-hosted in `assets/fonts/`.
- Persistent light and dark themes with readable contrast in each.

## Colors

The palette pairs warm paper with graphite, evergreen, soft teal, and muted amber. Dark mode shifts the page surfaces to charcoal and slate while preserving contrast.

### Primary
- **Field Green** (#2e765a): Primary actions and retrieval emphasis in the light theme.
- **Soft Teal** (#a6d6c7): Hero action and key search emphasis.
- **Warm Glow** (#d6a177): Subtle atmospheric highlight in the hero background.

### Neutral
- **Graphite** (#1d2925): Headlines and high-priority light-theme text.
- **Warm Paper** (#f4f3ed): Light-theme page background.
- **Soft White** (#fffefa): Panels, controls, and navigation surface.
- **Moss Mist** (#e9ece4): Quiet section tint.
- **Sage Text** (#64716a): Supporting copy.
- **Field Rule** (#d9ded5): Panel and section boundaries.
- **Night Canvas** (#101517): Dark theme page background.
- **Night Surface** (#192124): Dark theme panels.
- **Night Ink** (#f1f2ee): Dark theme primary text.
- **Night Sage** (#b0b9b7): Dark theme supporting copy.
- **Night Rule** (#313c3e): Dark theme borders.

**The Retrieval Path Rule.** Green marks actions and VECTOR search states; soft teal and amber add controlled emphasis to the hero.

## Typography

**Display / Body / Label-Mono Fonts:** Mada, self-hosted from `assets/fonts/`, with a sans-serif fallback. Mada provides a friendly, clear voice across the headline and dense product details. Use monospace only for real code or vector data.

### Hierarchy
- **Display** (700, 50–86px, 1.02 line height, -0.035em tracking): Hero headline.
- **Headline** (700, 30–43px, 1.12 line height, -0.03em tracking): Section headings.
- **Title** (700, 14–24px): Product-panel and capability titles.
- **Body** (400, 13–19px, 1.5–1.6 line height): Explanatory copy.
- **Label** (600–800, 9–12px): Preview status, metadata, and control labels.

## Layout

The hero is an edge-to-edge, unframed field with a centered headline and actions. The Studio preview sits in the next section as a wide, centered interface without an enclosing card; its query, process, and results remain grouped for clarity. A three-stage workflow and two-column capability explanation follow. At 760px and below, the page becomes a single column and navigation collapses into a menu. At 460px and below, the preview simplifies to prioritize the query and retrieval imagery. Section padding is generous; control and detail groups stay compact.

## Elevation & Depth

Use borders as the primary separation method. The product preview may use one soft, offset ambient shadow (`0 18px 48px rgba(24,50,89,.10)`) to lift the whole panel. Avoid layered or decorative shadows. Motion stays brief and purposeful: the hero enters once, the workflow and capability details reveal as they approach view, and theme changes transition without shifting layout. Use opacity and transform for entrance moments, with reduced-motion preferences disabling them.

## Shapes

Controls use 9px radii; internal panels use 10px; cards use 12px; the product window uses 15px. Use full, cool-toned borders for structure. Avoid pill-shaped containers except compact status labels.

## Components

- **Primary action:** Blue fill, white label, 48px minimum height, 9px radius; deepen the blue on hover and retain a visible keyboard focus ring.
- **Secondary action:** Theme-aware surface with a cool border and readable label; strengthen the border on hover.
- **Navigation:** Theme-aware sticky header, existing logo image, simple local anchors, blue active state, a compact responsive menu, and a theme switch.
- **Search preview:** Bordered surface with an editable query, a clearly identified illustrative state, and a pipeline showing external embedding followed by VECTOR search. Never imply that its static example imagery is a live result.
- **Capability row:** Plain text with a check icon and a fine divider; no nested cards or unsupported benchmark values.
- **Theme switch:** Compact sun/moon control in the navigation; it toggles and remembers the user's light or dark preference.

## Do's and Don'ts

### Do:
- **Do** use the existing light and dark SVG marks from `logo/` in their matching themes.
- **Do** label synthetic retrieval imagery as illustrative.
- **Do** say that embeddings come from an external model when describing the workflow.
- **Do** use local section anchors until product destinations are confirmed.
- **Do** keep UI motion short and transform-based; keep the hero color drift slow and disabled for reduced-motion preferences.
- **Do** maintain the same information hierarchy and blue action cues in both themes.

### Don't:
- **Don't** imply VECTOR generates embeddings or that Studio is deployed.
- **Don't** invent scores, benchmarks, customers, pricing, or indexing capabilities.
- **Don't** present illustrative images as Flickr8k source data.
