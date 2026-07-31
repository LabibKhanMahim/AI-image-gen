# Palette's Journal

🎨 UX and Accessibility Insights & Critical Learnings

## 2025-03-01 - Icon-Only Controls Screen Reader Accessibility
**Learning:** Dense creative interfaces like Canvas-based image editors or generator outputs frequently leverage icon-only controls to maximize the workspace area. However, without custom `aria-label` tags, screen reader users are completely unable to navigate critical toolbar items (e.g., zoom, rotation, undo/redo, or layering actions), rendering the entire workspace inaccessible. Tooltips with a simple `title` attribute are often ignored by screen readers, meaning explicit `aria-label` or `aria-describedby` attributes are required.
**Action:** Always map icon-only layout/canvas/editor controls to descriptive and action-oriented `aria-label` properties, specifying precisely what action the button triggers or which specific layer it operates on (e.g., "Delete Background layer" instead of a generic "Delete layer").
