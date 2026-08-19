## 2025-05-18 - Keyboard Focus for Hover Action Overlays on Image Cards
**Learning:** In Tailwind-styled card components with hover-only action overlays (`opacity-0 group-hover:opacity-100`), keyboard users tabbing into the hidden action buttons cannot see what they are focusing on unless focus-within classes are explicitly applied.
**Action:** Always combine `group-hover:opacity-100` with `group-focus-within:opacity-100` and `focus-within:opacity-100` on overlay containers and include `focus-visible:ring-2` on child interactive elements.
