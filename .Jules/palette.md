## 2025-02-14 - [A11y: Input Labels and State Toggles]
**Learning:** For password or sensitive text inputs, screen-reader users rely on associated labels to understand the purpose of the field. Additionally, when eye icon-only buttons are used to toggle visibility, they require dynamic `aria-label` values to reflect current visual states (e.g., "Show API Key" or "Hide API Key").
**Action:** Always map inputs to labels via `id`/`htmlFor` and apply dynamic, localized `aria-label` tags to icon buttons toggle state handlers.
