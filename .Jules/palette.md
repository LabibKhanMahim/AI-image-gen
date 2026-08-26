## 2025-08-26 - Icon-Only Editor Toolbar Accessibility
**Learning:** Dense image editors often rely heavily on icon-only buttons for actions like Select, Crop, Zoom, Rotate, Undo, and Redo. Without `aria-label`, `aria-pressed`, and `focus-visible` styles, keyboard users and screen reader users cannot identify or navigate the active tool state.
**Action:** Always add descriptive `aria-label`s, dynamic `aria-pressed` states for tool selection, and clear `focus-visible:ring-2` focus rings to canvas editor toolbars.
