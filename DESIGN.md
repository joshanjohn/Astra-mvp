# Astra MVP — Design System ("Vedic Sanctum")

> Visual language, tokens and UI patterns. Source of truth: `frontend/tailwind.config.js` + `frontend/src/styles/index.css`.
> Origin: Stitch **Astra-mvp-design** design system.
>
> **Last reviewed:** 2026-12-19

---

## 1. Design intent

A **warm, scholarly, hand-crafted** feel. Think aged manuscript and temple study, not mystical neon. The cues are handmade paper, palm-leaf manuscripts, sandalwood and botanical edges, and gold hairlines. The copy and visuals should come across as authoritative and human-reviewed rather than horoscope-app gimmicky.

Principles:
- **Parchment first.** Pages sit on textured paper (`.paper-bg`). Cards are white or palm-leaf, never dark mode by default.
- **Ornament is quiet.** Texture overlays use `mix-blend-mode: multiply` at 9–20% opacity and never compete with content.
- **Trust signals are design elements.** Scholar verification, SLA timers, DPDP shields and credentials are given visual weight.
- **Accessible by default.** Visible focus rings, `:user-invalid` validation that only fires after interaction, reduced-motion support and 48px touch targets.

## 2. Color tokens

Material-3-style roles (`on-*`, `*-container`, `*-fixed`) are defined in `frontend/tailwind.config.js`. The ones you'll use most:

| Token | Hex | Use |
|---|---|---|
| `surface` / `background` | `#fcf9f4` | Page parchment |
| `surface-card` | `#FFFFFF` | Cards |
| `surface-container-low` → `-highest` | `#f6f3ee` → `#e5e2dd` | Raised or nested areas |
| `on-surface` | `#1c1c19` | Body text |
| `on-surface-variant` | `#564337` | Secondary text (warm) |
| `text-muted` | `#4A5568` | Meta and labels (cool) |
| `primary` | `#944600` | Saffron-brown: CTAs, active nav, focus ring |
| `primary-container` | `#b95a00` | Hover and emphasis |
| `primary-fixed` | `#ffdbc7` | Soft saffron tint backgrounds |
| `secondary` | `#4a607a` | Slate blue: info, secondary actions |
| `tertiary` | `#535b74` | Rarely used neutral accent |
| `gold-hairline` | `#D4AF37` | Dividers, premium borders, ornaments |
| `border-sand` | `#E6DFD3` | Default card and input borders |
| `outline` / `outline-variant` | `#897265` / `#ddc1b2` | Stronger / softer outlines |
| `status-success` | `#059669` | Verified, done, valid input |
| `status-warning` | `#D97706` | SLA pending, caution |
| `status-danger` / `error` | `#DC2626` / `#ba1a1a` | Errors, invalid input |

Rule: **Don't hard-code hex in components.** Use the token. The only hard-coded colours live in `index.css` texture classes.

## 3. Typography

Fonts are loaded from Google Fonts in `frontend/index.html`.

| Role | Family | Token(s) |
|---|---|---|
| Display / headlines | **Yatra One** → Cormorant Garamond | `display-lg` 48/56, `headline-lg` 36/44, `headline-md` 24/32, `headline-sm` 20/28 (plus `-mobile` variants 34/42, 28/36) |
| Titles | **Cormorant Garamond** 600 | `title-lg` 18/26, `title-md` 16/24 |
| Narrative / report prose | **Crimson Pro** | `body-editorial` |
| UI body | **Plus Jakarta Sans** | `body-lg` 18/28, `body-md` 15/24 (default on `<body>`), `body-sm` 13/20 |
| Labels | **Plus Jakarta Sans** 500–600 | `label-lg` 14, `label-md` 12, `label-sm` 11 (+0.05em tracking) |
| Sanskrit / Devanagari | **Tiro Devanagari Sanskrit** | `scripture` |
| Icons | Material Symbols Outlined | via `<MaterialIcon name="…" />` |

Pair each family token with its matching size token: `font-headline-md text-headline-md`.

## 4. Spacing, radius, layout

- **Spacing:** `space-xs` 4 · `space-sm` 8 · `space-md` 16 · `space-lg` 24 · `space-xl` 40 · `space-2xl` 64
- **Page margins:** `margin` 40px desktop / `margin-mobile` 16px. **Gutters:** `gutter` 24 / `gutter-mobile` 16
- **Radius:** deliberately tight. `DEFAULT` 2px, `lg` 4px, `xl` 8px, `full` 12px. ⚠️ `rounded-full` is **12px, not a pill or circle**. For true circles use `rounded-[9999px]`.
- **Header offset:** `<main>` uses `pt-16 md:pt-20`. Bottom padding `pb-24` clears the mobile tab bar.
- **Breakpoint:** `md` is the mobile/desktop switch (bottom nav below it, header nav above it).

## 5. Textures & motifs (`frontend/src/styles/index.css`)

| Class / component | What it does |
|---|---|
| `.paper-bg` | Tiled `paper-texture.png` under a parchment wash, set on `<body>` |
| `.floral-edges-top` / `.powder-edges-bottom` | Fixed full-viewport botanical (top) and sandalwood powder (bottom) fades, rendered by `<AmbientBackdrop>` |
| `<SectionAccent variant="floral\|powder\|leaves\|sacred">` | Absolute background accent inside a `relative` section |
| `<ThaliOllaCard holePlacement="top\|sides">` / `.thali-olla` | Palm-leaf manuscript card with ruled lines, inset shadows and binding holes. Used for premium content (Talapatra edition) |
| `.zodiac-spin` | 90s rotating zodiac wheel. Stops under `prefers-reduced-motion` |
| `<BrandEmblem>` | Surya emblem logo (`/images/surya-emblem.png`) |

Images live in `frontend/public/images/` (astrologer portraits, edges, palm leaves, sacred symbols, paper).

## 6. Component patterns

- **PageShell:** the frame for every page (backdrop, `SiteHeader`, `<main id="main-content">`, `SiteFooter`, `MobileBottomNav`). Props: `hideBottomNav`, `hideFooter`, `mobileHeaderTitle`, `showBackButton`.
- **Mobile bottom nav:** 5 tabs: Reports `/`, Kundali `/kundali`, Intake `/order`, Orders `/orders/tracking`, Vault `/report`. Active = `text-primary font-bold`.
- **Forms:** inputs use `.input-field` to get `:user-invalid` (red border, `#fff6f5` fill) and `:user-valid` (green border). Use real `autocomplete` attributes. Sticky checkout bar on intake.
- **Cards:** white `surface-card` + `border-sand` + small radius. Premium = `ThaliOllaCard` or a gold hairline.
- **Badges:** small `label-sm` uppercase pills, toned `primary | secondary | success | neutral` (see `DignityMetric.badgeTone`).
- **Charts:** Kundali charts are SVG with North (diamond), South (grid) and East styles. They support hover/house inspection, a fullscreen `<dialog>`, and PNG/SVG export (`KundaliChartRenderer`). The backend has its own SVG renderer for PDFs (`chartSvgService.py`). **Keep the two visually consistent.**
- **Print:** `@media print` hides header, footer, nav and `.no-print`. Report pages are print-friendly.

## 7. Accessibility checklist

- 3px `primary` focus outline on all interactive elements (`:focus-visible`), 2px offset
- `.visually-hidden` for screen-reader-only text
- Decorative layers set `aria-hidden="true"` and `pointer-events: none`
- Touch targets ≥ 48px tall (nav items `min-h-[48px]`)
- Safe-area insets: `.pt-safe` / `.pb-safe`; viewport uses `viewport-fit=cover`
- Respect `prefers-reduced-motion`
- `lang` attributes for Telugu, Hindi and Sanskrit text

## 8. Voice & content

- Formal and scholarly: "Acharya", "Scholarly Council", "Parashari", "hand-audited"
- Bilingual labels shown as `English (native script)`, e.g. `Telugu (తెలుగు) & English`
- Prices in ₹ with a struck-through original price and a discount badge
- Sanskrit shlokas in the `scripture` font with a translation

## 9. Keeping this file current

When you add or change a token in `frontend/tailwind.config.js`, a texture class in `index.css`, or a shared `frontend/src/components/ui` component, update the matching table here in the same commit.
