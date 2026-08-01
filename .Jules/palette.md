# Palette's Journal - Critical Learnings

## 2025-03-01 - Icon-only Canvas/Media Controls Accessibility Gap
**Learning:** In media-heavy and canvas editors, control panels and interactive hover overlays are heavily designed around clean, minimalist visual-only aesthetics using icon-only buttons. While visually appealing, this leaves them completely inaccessible to screen reader users as they contain no textual labels or descriptive content.
**Action:** When working on creative or graphic tool suites, always ensure icon-only control elements are implemented as semantic HTML buttons or anchors with descriptive `aria-label` attributes to maintain accessibility without altering the visual design system.
