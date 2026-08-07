# Palette's Journal - Critical UX Learnings Only

## 2025-05-15 - Glassmorphism Neon Focus States
**Learning:** For application designs utilizing dark glassmorphism panels with high-contrast neon glows (`--color-primary`, `--color-secondary`), default browser focus outlines look jarring and can disrupt the dark space aesthetic. Standard focus rings must match the brand colors and use outline-none with a colored ring wrapper (`focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none`) to create a cohesive, glowing focus state that is highly accessible and perfectly aligns with the interactive design language.
**Action:** Always apply brand-aligned neon rings (`focus-visible:ring-2 focus-visible:ring-[color] focus-visible:outline-none`) to icon-only controls and buttons inside glassmorphic screens.
