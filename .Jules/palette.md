## 2025-02-18 - [Accessible Icon Actions & Form Bindings]
**Learning:** Icon-only buttons/links (like downloads, copy prompt, or settings toggle buttons) lack screen reader feedback if they do not contain descriptive ARIA labels or screen-reader-only text. Textarea or input inputs require proper programmatic labels via `id` and `htmlFor` attributes to be successfully announced to screen readers.
**Action:** Always add descriptive `aria-label` tags on SVG/Icon buttons and use matching `id` / `htmlFor` pairings on inputs and textareas.
