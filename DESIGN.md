# Astra MVP — Design System ("Gold Ink by Night")

> Visual language, tokens and UI patterns. Source of truth: `frontend/src/styles/pigments.css` (colour values) + `frontend/tailwind.config.js` + `frontend/src/styles/index.css`.
>
> **Last reviewed:** 2026-12-24

---

## 1. Design intent

Indian manuscripts written in **gold ink on indigo-dyed leaves**, and the painted ceilings of temples that map the sky. Night is the ground, gold is the ink, sindoor red marks what is active, and palm leaf appears where there is something to read closely.

Principles:
- **The sky is real.** The home page wheel shows where the nine grahas actually are, and the Moon's actual phase. Never replace it with a decorative spin.
- **One bold thing per screen.** The wheel on the home page, the arch plate or Om mandala on a tool page. Everything around it stays quiet.
- **Two grounds.** Night by default. Add `.folio` (with `.thali-olla` for the leaf texture) and every token inside re-inks itself for a light ground.
- **Artwork is drawn, not stock.** SVG in code, original to Astra. New dependencies, icons and pictures must be MIT, Apache-2.0 or AI-made. Existing web fonts are SIL Open Font License.
- **No template habits:** no all-caps labels, no eyebrow line above headings, no rounded shadow cards by default, no single coloured word in a title.

## 2. Color tokens

Material-3-style roles (`on-*`, `*-container`, `*-fixed`). Each has a night, a palm-leaf (`.folio`) and a print value in `pigments.css`. The ones you'll use most:

| Token | Night | Folio | Use |
|---|---|---|---|
| `surface` | `#11163D` | `#EED9A8` | Ground |
| `surface-card`, `surface-container*` | `#1A2054` … | `#F4E3BA` … | Panels |
| `surface-container-lowest` | `#0C1030` | `#FAF0D6` | Input wells |
| `on-surface` / `on-surface-variant` / `text-muted` | `#F5EACF` / `#D6CBB6` / `#B3B0C6` | `#2A1508` / `#553319` / `#674525` | Text |
| `primary` | `#E6B950` gold | `#8E2A16` madder ink | Main buttons, links, focus ring |
| `secondary` | `#F2DDA4` | `#64200F` | Titles, selected toggles |
| `gold-hairline` | `#D9A441` | `#A8741A` | Rules and outlines |
| `kumkum` | `#BF3A21` | `#9C2A1C` | Active marks, the binding cord |
| `madder` | `#7E1D1A` | same | Red bands (Moon signs, Complete plan) |
| `night` / `night-ivory` | `#0B0F2E` / `#F5EACF` | | Footer, niches |
| `status-*`, `error` | light tints | deep tints | Always with an icon or label |

Every text/ground pair above is at least 4.5:1. Recheck after changing a value.

Rule: **Don't hard-code hex in components.** Use the token. Hard-coded colours are allowed only in drawn artwork (`Plate.tsx`, the Moon in `SkyWheel.tsx`) and in `KundaliChartRenderer`, whose SVG is exported as a file.

## 3. Typography

Fonts are loaded from Google Fonts in `frontend/index.html`.

| Role | Family | Token(s) |
|---|---|---|
| Display / headlines | **Yatra One** → Tiro Devanagari | `display-lg` 48/56, `headline-lg` 36/44, `headline-md` 24/32, `headline-sm` 20/28 (plus `-mobile` variants 34/42, 28/36) |
| Titles | **Crimson Pro** 600 | `title-lg` 21/28, `title-md` 18/25 |
| Intros, narrative, report prose | **Crimson Pro** | `body-lg` 20/30, `body-editorial` |
| UI body | **Plus Jakarta Sans** | `body-md` 15/24 (default on `<body>`), `body-sm` 13/20 |
| Labels | **Plus Jakarta Sans** 500–600 | `label-lg` 14, `label-md` 12, `label-sm` 11. Sentence case |
| Sanskrit / Devanagari | **Tiro Devanagari Sanskrit** | `scripture` |
| Icons | Material Symbols Outlined | via `<MaterialIcon name="…" />` |

Pair each family token with its matching size token: `font-headline-md text-headline-md`.

## 4. Spacing, radius, layout

- **Spacing:** `space-xs` 4 · `space-sm` 8 · `space-md` 16 · `space-lg` 24 · `space-xl` 40 · `space-2xl` 64
- **Page margins:** `margin` 40px desktop / `margin-mobile` 16px. **Gutters:** `gutter` 24 / `gutter-mobile` 16
- **Radius:** deliberately tight. `DEFAULT` 2px, `lg` 3px, `xl` 4px, `full` 12px. ⚠️ `rounded-full` is **12px, not a pill or circle**. For true circles use `rounded-[9999px]`.
- **Header offset:** `<main>` uses `pt-16 md:pt-20`. Bottom padding `pb-24` clears the mobile tab bar.
- **Breakpoints:** the bottom nav shows below `lg` (1024px) and the header's full nav from `lg` up, so tablets and small laptops keep a nav. The compact mobile header switches at `md`.

## 5. Textures & motifs

| Class / component | What it does |
|---|---|
| `.night-paper` | Indigo ground with sparse gold flecks (inline SVG tile), on `<body>` |
| `.folio` | Switches every token inside to the palm-leaf inks |
| `.thali-olla` / `<ThaliOllaCard>` | Palm-leaf texture (`leaf-texture.webp`) and binding holes. Always with `.folio` |
| `.plate` | Gold outline standing off a picture |
| `<BrandEmblem>` | Sun yantra mark; the favicon is the same drawing |

## 6. Component patterns

- **PageShell:** the frame for every page (backdrop, `SiteHeader`, `<main id="main-content">`, `SiteFooter`, `MobileBottomNav`). Props: `hideBottomNav`, `hideFooter`, `mobileHeaderTitle`, `showBackButton`.
- **Top nav (from `lg`):** Horoscope · Birth chart · Free tools ▾ (Panchang calendar, Auspicious times, Compatibility) · Reports ▾ (the four report pages with prices, Sample report, Track my order) · Pricing, then a language menu and the **Track order** button. The footer repeats every report and tool link. Menus give each item a one-line hint. English names come first; Sanskrit terms appear only as secondary labels.
- **Bottom nav (below `lg`):** 5 tabs: Home, Horoscope, Birth chart, Tools `/panchang`, Reports `/order`. Centred at max 720px on tablets. Active = `text-primary font-bold`.
- **Motion:** `framer-motion` (MIT). `<MotionConfig reducedMotion="user">` wraps the whole app in `App.tsx`, so transform animations stop for visitors who ask for reduced motion.
- **Text motion** (`frontend/src/components/motion/`, styles in `index.css`): each text reveals once, when first scrolled into view.
  - `<TextReveal>`: page titles and section titles. Words rise from behind the baseline in gold and dry to the title's colour, then return to plain text. Plain text only.
  - `<Reveal variant="wipe">`: card and panel headings, written left to right. `<Reveal>` (rise): intros and short lists; stagger a row with `delay` in 70–90ms steps.
  - `<CountUp>`: headline scores only. Never prices.
  - Do not animate form labels, tables, errors or navigation. Hidden start states live only inside `@media screen and (prefers-reduced-motion: no-preference)`, so print and reduced motion always show the full text.
- **Navigation marks:** one shared framer-motion `layoutId` mark slides to the page you open. Menus unroll with `AnimatePresence`.
- **Sacred motifs** (`frontend/src/components/sacred/`, original drawings, all `aria-hidden` unless given `alt`):

| Component | Where | Motion |
|---|---|---|
| `SkyWheel` + `utils/sky.ts` | home hero | Rings turn into alignment, grahas travel from 0° Mesha to their place once, then rest. Pointing at a graha reads out its sign |
| `Plate` (ten subjects) | tools, reports, consultation | none |
| `RashiGlyph` | wheel, niches, sign picker | draws itself when a niche is pointed at |
| Sign niches (`SkySection`) | home, on `bg-madder` | a red lamp glow rises on hover or focus |
| `Diya` | consultation | flame wavers; still under reduced motion |
| `LotusMoulding` | top of the red band and footer | none |
| `ManuscriptRule` | between page sections | none |
| Binding cord (`ProcessSection`) | order steps | drawn by scroll position |
| `ToolWindow` | tool and birth chart page headers | one scene per tool in a temple window: tonight's Moon over its sign, five nights of Moon phases, a ghati water clock, two lamps under 36 lights, a birth chart. Plays once on load |
| `ParticleField variant="stars"` | home hero | WebGL twinkling starfield |
| `MandalaSpinner` | `LoadingBlock` | three rings counter-rotate |

  `utils/sky.ts` is a low-precision picture of the sky (within about 0.2°). Charts, Panchang and reports always use the API.

- **Horoscope charts** (`features/tools/view/components/horoscope/`): one hue (primary) for magnitude. Area scores are meters (8px bar on `surface-container-high`) coloured by tone, always with the tone's icon and label (Favourable / Mixed / Take care). Multi-day periods add a column chart (≤24px columns, 4px rounded tops, 2px gaps, 0/50/100 axis); the strongest column is solid and labelled, the rest at 30%. Hover or focus shows the day's numbers; a visually hidden table carries every value.

  WebGL rules (`ParticleField.tsx`): no library; one static buffer and one draw call per frame, with all motion in the vertex shader. Device pixel ratio is capped at 1.75. The particle budget follows screen width (7,000 mandala grains on desktop, 3,200 on phones; stars by area). The loop runs only while the canvas is on screen and the tab is visible. Reduced motion draws one still frame. Without WebGL the layer is simply absent. Measured at 1440×900: about 0.7–1 ms of GPU time per frame.
- **Offers** (`frontend/src/components/offers/`, data from `src/data/offers.ts`):
  - `PlanCards`: three plans; **Complete** is the anchor card (`bg-madder`, gold "Best value" badge, struck-through worth, "Save ₹264"). Personal has the primary button, Free an outline button.
  - `FeaturedReportCard` (ThaliOllaCard, sections checklist, ₹399 against a struck-through ₹597) and `ReportCard` (plate, promise, "Answers questions like", price, "Order now"). `TopicReportGrid` sets its columns to the card count so no card sits alone on a row.
  - `PlanComparison` (real `<table>`, Complete column tinted), `FaqList` (`<details>` with an `h3` in each summary), `Assurances` (reviewed by an astrologer, 2–4 hours, three languages, private).
  - Pricing tactics in use: anchor the bundle first, show the saving and the per-day price ("About ₹1 a day"), repeat assurances near every price, one primary action per card. Never invent urgency, fake counters or fake reviews.
- **Downloadable PDF** (`backend/internal/pdf`, fpdf core fonts): Times bold for headings (slate, 20pt) over a kumkum bead rule, Helvetica 9.5pt body at 1.38 line height, 16mm margins. Tables have sand header rows, zebra rows and hairline rules (no grid); the current dasha row is tinted `#fde9d9`. Callouts are white with a gold left bar. The cover has a vector mandala in a double gold frame. Plain-language sections come first, reference tables after.
- **Forms:** inputs use `.input-field` to get `:user-invalid` (red border, tinted fill) and `:user-valid` (green border). Use real `autocomplete` attributes. Sticky checkout bar on intake.
- **Cards:** `surface-card` + `border-sand`, near-square corners. Premium = `ThaliOllaCard` or a gold hairline.
- **Badges:** small `label-sm` uppercase pills, toned `primary | secondary | success | neutral` (see `DignityMetric.badgeTone`).
- **Charts:** Kundali charts are SVG with North (diamond), South (grid) and East styles. They support hover/house inspection, a fullscreen `<dialog>`, and PNG/SVG export (`KundaliChartRenderer`). The backend has its own SVG renderer for PDFs (`chartSvgService.py`). The web chart is madder ink on palm leaf; the PDF keeps its own light print palette. Keep geometry and labels the same.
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
