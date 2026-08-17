## 2025-05-18 - Keyboard Accessibility on Hover Overlays
**Learning:** Hidden hover action overlays on cards/images (e.g. `opacity-0 group-hover:opacity-100`) remain invisible to screen reader / keyboard users when tabbing through action buttons unless focus-within triggers are added.
**Action:** Always include `group-focus-within:opacity-100` and `focus-within:opacity-100` along with explicit `aria-label` and `focus-visible:ring-2` on hover overlay action controls.
