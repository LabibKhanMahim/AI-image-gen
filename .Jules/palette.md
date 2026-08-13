## 2024-08-13 - [Keyboard Accessibility for Hover Action Overlays]
**Learning:** Hover-triggered action overlays (such as image card overlays) are completely inaccessible to screen reader and keyboard-only users who navigate via the Tab key unless focus-within and group-focus-within behavior is explicitly wired up.
**Action:** Always apply Tailwind's `group-focus-within:opacity-100` and `focus-within:opacity-100` classes to container divs, and ensure any icon-only interactive child elements (like links/buttons) have explicit `aria-label` tags and visible focus styles (`focus-visible:ring-2`).
