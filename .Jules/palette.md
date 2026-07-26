# Palette's Journal - Critical Learnings Only

## 2025-02-17 - Keyboard and Screen-Reader Accessibility
**Learning:** Foundational navigation menus (like hamburger triggers/dismissals) and icon-heavy toolbars (like in the editor canvas) often lack basic descriptive properties. Adding exact `aria-label` and toggling state `aria-pressed` values transforms static graphical elements into fully accessible components.
**Action:** Always provide screen-reader text labels via `aria-label` for decorative icons and use boolean state-driven `aria-pressed` elements where interactive state controls visual/functional toggles.
