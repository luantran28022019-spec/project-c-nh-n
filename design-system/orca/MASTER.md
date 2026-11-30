# Design System Master File — Orca

**Project:** Orca Electronics Store  
**Pattern:** Bento Grid Showcase + Minimalism & Swiss Style  
**Category:** Consumer Electronics E-commerce (Điện thoại, Laptop, MacBook)

---

## Color Palette

| Role | Hex | Usage |
|------|-----|-------|
| Primary | `#0F172A` | Brand obsidian navy, primary headings, dark surfaces |
| Accent / Interactive | `#0284C7` | Ocean cyan CTAs, active chips, links, focus rings |
| Accent Hover | `#0369A1` | Button hover states |
| Page Background | `#F5F5F7` | Neutral Apple-style canvas contrasting crisp white cards |
| Card Surface | `#FFFFFF` | Elevated product, checkout, and dashboard cards |
| Muted Surface | `#F8FAFC` | Image showcase stages, table headers, subtle inputs |
| Text Primary | `#0F172A` | Primary copy (>= 15:1 contrast on white) |
| Text Secondary | `#475569` | Descriptions, metadata (>= 7:1 contrast on white) |
| Border | `#E2E8F0` | Subtle 1px card/control boundaries |
| Success | `#059669` | In-stock indicators, completed status |
| Destructive | `#DC2626` | Discounts, validation errors, cancelled status |

---

## Typography

- **Heading Font:** `Space Grotesk` (vietnamese + latin, weights 500–700)
- **Body Font:** `Plus Jakarta Sans` (vietnamese + latin, weights 400–700)
- **Numbers / Prices:** `tabular-nums` for aligned VND currency and KPI counts

---

## Key UX & Accessibility Rules

1. **Visible keyboard focus:** All buttons, links, inputs, and modal controls expose a clear `2px` `#0284C7` `:focus-visible` ring.
2. **Focus not obscured:** `scroll-padding-top: 5.5rem` accounts for the sticky header height.
3. **Reduced motion:** `@media (prefers-reduced-motion: reduce)` disables transforms and transition animations.
4. **Vector icons only:** Crisp Lucide SVG icons (`aria-hidden="true"` when decorative beside text), zero structural emojis.
5. **Accessible error feedback:** Form/checkout errors use `role="alert"` and `aria-live="polite"`.
