# Palette's Journal - Critical UX learnings

## 2025-02-18 - Keyboard Accessibility on Hover Overlays
**Learning:** In modern card/image layouts, hover overlays (e.g. download or action buttons) are frequently hidden with `opacity-0 group-hover:opacity-100`. This breaks keyboard accessibility completely because screen-reader and keyboard users tabbing through elements cannot see or interact with them unless we explicitly handle focus.
**Action:** Always apply Tailwind's `group-focus-within:opacity-100` and `focus-within:opacity-100` classes to container divs so that hidden interactive child elements become visible when keyboard users tab onto them.

## 2025-02-18 - Screen-reader Support for Toolbar Icons
**Learning:** Icon-only buttons (like Brush, Erase, Zoom, Layers toggle) are elegant but completely inaccessible to visually impaired users without an explicit text alternative.
**Action:** Always supply descriptive `aria-label` and `title` attributes on all icon-only buttons, and ensure proper `focus-visible` styling is present for navigation visibility.
