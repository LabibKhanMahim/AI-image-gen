## 2025-08-21 - Accessible Navigation Icons & Focus Indicators
**Learning:** Icon-only navigation buttons in dark-themed layouts (such as mobile drawer toggles and external YouTube links) need explicit `aria-label` tags and `focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none` so keyboard and screen-reader users can locate and interact with header controls.
**Action:** Always inspect icon buttons in shared layouts (`Layout.tsx`) and ensure `aria-label` and `focus-visible` ring utilities are applied.
