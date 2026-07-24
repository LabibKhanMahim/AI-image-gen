# Palette's UX Journal

## 2025-07-24 - [Accessible Icon-Only Buttons in Editor Canvas]
**Learning:** Icon-only control/tool buttons (such as those for canvas select/crop/brush tools, viewport zoom, rotate, and history undo/redo) lack descriptive text for screen readers if they only rely on a custom tooltip CSS element or title attribute. This makes the editor interface inaccessible to assistive technologies.
**Action:** Always provide descriptive `aria-label` attributes on icon-only buttons to make them completely accessible and screen reader-friendly, in addition to any visual tooltips.
