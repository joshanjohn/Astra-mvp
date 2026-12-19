# Astra MVP Application Context

## Overview
Astra is a Vedic Jyotish consultation and human-reviewed horoscope report platform built in React, TypeScript, Tailwind CSS, and React Router DOM based on the Stitch **Astra-mvp-design** (*Vedic Sanctum*) design system.

## Design System Tokens (`frontend/tailwind.config.js` & `frontend/src/styles/index.css`)
- **Palette**: Warm parchment `surface` (`#fcf9f4`), `surface-card` (`#FFFFFF`), `primary` (`#944600`), `secondary` (`#4a607a`), `gold-hairline` (`#D4AF37`), `status-success` (`#059669`), `status-warning` (`#D97706`), `border-sand` (`#E6DFD3`).
- **Typography**: `Yatra One` & `Cormorant Garamond` for editorial/display headings, `Crimson Pro` for narrative copy, `Plus Jakarta Sans` for UI labels/body, `Tiro Devanagari Sanskrit` for Sanskrit shlokas.
- **Textures & Motifs**: Handmade paper background, floral botanical top edge, sandalwood powder bottom edge, Talapatra / Thali Olla palm-leaf manuscript cards, and spinning Vedic zodiac wheel.

## Feature Architecture (`frontend/src/features/`)
1. **Catalog (`frontend/src/features/catalog/`)**: `CatalogHomePage` (`/`) — Hero banner with trust strip, featured Talapatra Edition report (₹399), 3 domain reports (Career, Love, Financial at ₹199), 1-on-1 Consultation upsell, Transit Pulse card, Scholarly Council, DPDP compliance shield, Sacred visuals, and Brihadaranyaka Upanishad shloka strip.
2. **Intake (`frontend/src/features/intake/`)**: `OrderIntakePage` (`/order`) — Accessible 3-section birth details & order intake form with `autocomplete`, `:user-invalid` post-interaction validation, unknown birth time toggle, city coordinate lookup, language selector (`English`, `తెలుగు`, `हिन्दी`), character-counted focus question, contact & WhatsApp opt-in, and sticky checkout bar.
3. **Tracking (`frontend/src/features/tracking/`)**: `OrderTrackingPage` (`/orders/tracking`) — Order confirmation banner with copyable docket reference, 72% radial SLA gauge + live countdown timer, 4-stage Parashari fulfillment milestones, dynamic Consultation Docket reflecting submitted intake data, Direct Call upsell, and WhatsApp assistance desk.
4. **Report (`frontend/src/features/report/`)**: `ReportDeliveryPage` (`/report`) — Scholar verification banner, executive delivery hero with PDF download feedback & print view, interactive `D-1 Janma Lagna` / `D-10 Dashamsha` North Indian Diamond Kundli SVG chart & Essential Dignities, Vimshottari Dasha cycle ledger, Q2 2027 transition takeaway, report excerpts, upgrade sidebar, and interactive 5-star Quality Assurance rating widget.

## Shared Infrastructure
- `frontend/src/context/AstraOrderContext.tsx`: Holds active language, selected report, order intake data, and docket reference across routes.
- `frontend/src/components/layout/`: `PageShell`, `SiteHeader`, `SiteFooter`, `MobileBottomNav`, `AmbientBackdrop`.
- `frontend/src/components/ui/`: `MaterialIcon`, `BrandEmblem`, `SectionAccent`, `ThaliOllaCard`.
- `frontend/src/utils/seoHelper.ts`: Route-level document title and meta description synchronization.

5. **Kundali Generator (`frontend/src/features/kundali/` + `backend/`)**: `KundaliGeneratorPage` (`/kundali`)
   - **Backend (`backend/`)**: FastAPI controller (`controllers/kundaliController.py`) + modular services (`ephemerisService.py` using MIT Skyfield + NASA JPL `de440s.bsp`, `timezoneService.py` using `timezonefinder` + `zoneinfo`, `locationService.py`, `lagnaService.py`, `houseService.py`, `nakshatraService.py`, `planetaryService.py`, `divisionalChartService.py` for D1–D60, `dashaService.py` for 120-year Vimshottari Mahadasha/Antardasha/Pratyantardasha, `yogaService.py`, `doshaService.py`, `shadbalaService.py`, `ashtakavargaService.py`, `transitService.py`, `interpretationService.py`, `chartSvgService.py`, `pdfGeneratorService.py` using Apache-2.0 Typst, and `core/database.py` SQLite persistence).
   - **Frontend (`frontend/src/features/kundali/view/`)**: `BirthDetailsForm`, `KundaliDashboard`, `KundaliChartRenderer` (North/South/East styles, hover/house inspector, fullscreen `<dialog>`, PNG/SVG export), `PlanetaryTable`, `NakshatraPanel`, `DashaTimeline`, `YogaAnalysis`, `DoshaAnalysis`, `ShadbalaPanel`, `AshtakavargaChart`, `TransitDashboard`, `InterpretationsPanel`, `PDFDownloadButton`, and `SavedKundalisPanel`.
