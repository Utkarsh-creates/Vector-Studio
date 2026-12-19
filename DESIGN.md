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

<!-- impeccable:design-map -->
Name: VECTOR Studio
Colors: primary: green #2e765a; neutral: ink #1d2925; accent: warmGlow #d6a177; primary: teal #a6d6c7; neutral: neutralBg #f4f3ed; neutral: surface #fffefa; neutral: softSurface #e9ece4 (+3 more in the sidecar)
Fonts: Mada (display, body)
Type sizes: display clamp(43px, 5vw, 68px), body 16px
Spacing: xs 4px, sm 8px, md 16px, lg 24px, xl 40px, section 64px
Radius: control 9px, panel 10px, card 12px, window 15px
North Star: "The Clear Retrieval Console"
Rules:
- The Retrieval Path Rule. Green marks actions and VECTOR search states; soft teal and amber add controlled emphasis to the hero.
Don't:
- Don't imply VECTOR generates embeddings or that Studio is deployed.
- Don't invent scores, benchmarks, customers, pricing, or indexing capabilities.
- Don't present illustrative images as Flickr8k source data.
Do:
- Do use the existing light and dark SVG marks from `logo/` in their matching themes.
- Do label synthetic retrieval imagery as illustrative.
- Do say that embeddings come from an external model when describing the workflow.
- Do use local section anchors until product destinations are confirmed.
- Do keep UI motion short and transform-based; keep the hero color drift slow and disabled for reduced-motion preferences.
- Do maintain the same information hierarchy and blue action cues in both themes.
Components (11): Primary action, Secondary action, Navigation, Search preview, Capability row, Theme switch, Primary Action, Secondary Action, Illustrative Search Panel, Search Input, Theme Switch
Map: assets/fonts/
Map: logo/
Full: .impeccable/design-full.md (read a section when you need its detail)
