# Palette's UX Journal

## 2025-03-03 - Keyboard Accessibility and Focus States in Dark Glassmorphism Designs
**Learning:** For dark glassmorphism interfaces, interactive icon-only elements (such as toolbars and action overlays) must have clear focus rings (`focus-visible`) and `aria-label` attributes to ensure they are screen-reader compatible. Furthermore, action overlays that appear on hover should use `group-focus-within` and `focus-within` selectors to become visible during keyboard navigation.
**Action:** Always verify that hover-triggered visual elements are fully compatible with keyboard focus flows, and style them appropriately using Tailwind's `focus-within` and `focus-visible:ring` utilities.
