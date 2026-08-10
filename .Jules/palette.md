# Palette's UX Journal

This journal stores CRITICAL UX/accessibility learnings discovered while improving the application.

## 2025-03-08 - Keyboard accessibility for hover actions overlay
**Learning:** For actions that are only visible on hovering over a container (such as image card overlays), they become completely unreachable for keyboard and screen-reader users because focus-based tabbing cannot trigger traditional hover states.
**Action:** Use Tailwind classes `group-focus-within:opacity-100` and `focus-within:opacity-100` on the overlay container, and make sure to add descriptive `aria-label`s to the icon-only buttons so that they become fully visible and navigable once tabbed onto.
