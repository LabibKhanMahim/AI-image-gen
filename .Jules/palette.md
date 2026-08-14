# Palette's Journal - Critical UX/Accessibility Learnings

## 2025-08-14 - Accessible Toolbars in Canvas-based Editors
**Learning:** In highly visual browser-based canvas editors, toolbars and layer panels are often built with dense icon-only buttons. Without ARIA labels, accessible focus states, and aria-pressed attributes, these critical design controls are completely invisible and unusable for keyboard-only and screen-reader users, creating a major barrier to creative tools.
**Action:** Always enrich icon-only toolbar buttons with explicit `aria-label`, `aria-pressed` state for active tools, and clear `focus-visible:ring-2` focus outlines to support seamless keyboard tab navigation.
