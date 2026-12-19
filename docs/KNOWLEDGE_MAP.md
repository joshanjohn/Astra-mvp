# Astra MVP — Knowledge Map

> "Where does X live, and what does Y mean?" A map of the codebase, how its parts connect, and a Jyotish glossary for non-astrologers.
> See [`CONTEXT.md`](../CONTEXT.md) for architecture and [`DESIGN.md`](../DESIGN.md) for the visual system.
>
> **Last reviewed:** 2026-12-19

---

## 1. Repository map

```
Astra-mvp/
├── CONTEXT.md                 Product, stack, routes, API, pipeline, gaps
├── DESIGN.md                  Vedic Sanctum design system
├── render.yaml                Single-service Render deploy
├── docs/
│   ├── KNOWLEDGE_MAP.md       This file
│   └── application-context.md Earlier feature summary (historical)
├── frontend/
│   ├── index.html             Fonts, meta/OG tags, favicon, <body class="paper-bg">
│   ├── tailwind.config.js     ▶ Design tokens (colors, type, spacing, radius)
│   ├── vite.config.ts         /api proxy → 127.0.0.1:8000
│   ├── public/images/         Portraits, textures, edges, emblem
│   └── src/
│       ├── App.tsx            ▶ Router + AstraOrderProvider
│       ├── context/AstraOrderContext.tsx   Language, selected product, intake, docket ref
│       ├── services/kundaliApiService.ts   ▶ All fetch() calls to the backend
│       ├── types/
│       │   ├── astraTypes.ts  Storefront types (ReportProduct, OrderIntakeData, …)
│       │   └── kundaliTypes.ts ▶ Mirror of backend Kundali payload
│       ├── data/              Mock content: catalogData, orderData, reportData
│       ├── utils/seoHelper.ts usePageMetadata, formatLanguageLabel
│       ├── styles/index.css   Textures, motifs, focus, validation, print
│       ├── components/
│       │   ├── layout/        PageShell, SiteHeader, SiteFooter, MobileBottomNav, AmbientBackdrop
│       │   └── ui/            MaterialIcon, BrandEmblem, SectionAccent, ThaliOllaCard
│       └── features/<name>/view/{pages,components}/
│           ├── catalog/       Home: hero, featured Talapatra, report cards, council, shloka…
│           ├── intake/        Order form: birth details, language/focus, contact, sticky checkout
│           ├── tracking/      Confirmation, SLA countdown, fulfillment timeline, upsells
│           ├── report/        Delivery: diamond chart, dignities, dasha ledger, rating
│           └── kundali/       ▶ Live engine UI (see §3)
└── backend/
    ├── main.py                ▶ App factory: wires every service, serves frontend/dist/
    ├── controllers/kundaliController.py   All /api routes
    ├── models/kundaliModels.py            Pydantic request/response schemas
    ├── core/constants.py      Signs, grahas, nakshatras, lords, ENGINE_VERSION
    ├── core/database.py       SQLite (kundaliRecords table)
    ├── services/              One file per calculation domain (see §4)
    ├── data/de440s.bsp        NASA JPL ephemeris (required)
    └── tests/testKundaliEngine.py
```

▶ = start here when orienting.

## 2. "I want to change…" → go here

| Task | Files |
|---|---|
| Add a page / route | `frontend/src/App.tsx`, new `frontend/src/features/<x>/view/pages/`, `MobileBottomNav.tsx` + `SiteHeader.tsx` nav lists |
| Change prices or report products | `frontend/src/data/catalogData.ts` |
| Change a colour or font | `frontend/tailwind.config.js` (+ `frontend/index.html` if it's a new font) → update `DESIGN.md` |
| Add a field to birth input | `backend/models/kundaliModels.py` → `frontend/src/types/kundaliTypes.ts` → `BirthDetailsForm.tsx` (+ DB column in `core/database.py` if persisted) |
| Add a calculation (new yoga, dosha…) | `backend/services/<domain>Service.py` → include in orchestrator payload → `kundaliTypes.ts` → a panel in `features/kundali/view/components/` → test |
| Add an endpoint | `kundaliController.py` `_registerRoutes` → `kundaliApiService.ts` |
| Change PDF output | `backend/services/pdfGeneratorService.py` (Typst markup) + `chartSvgService.py` |
| Change chart drawing (web) | `features/kundali/view/components/KundaliChartRenderer.tsx` |
| Page title / meta | `usePageMetadata` call at the top of each page |
| Deploy settings | `render.yaml`, static serving in `backend/main.py` |

## 3. Kundali feature: frontend ↔ backend

| UI component (`frontend/src/features/kundali/view/components/`) | Backend source (`backend/services/`) |
|---|---|
| `BirthDetailsForm` (location search, tz preview, options) | `locationService`, `timezoneService` |
| `KundaliChartRenderer` (N/S/E, D1–D60) | `divisionalChartService`, `houseService`, `lagnaService` |
| `PlanetaryTable` | `planetaryService`, `ephemerisService` |
| `NakshatraPanel` | `nakshatraService` |
| `DashaTimeline` | `dashaService` |
| `YogaAnalysis` | `yogaService` |
| `DoshaAnalysis` | `doshaService` |
| `ShadbalaPanel` | `shadbalaService` |
| `AshtakavargaChart` | `ashtakavargaService` |
| `TransitDashboard` | `transitService` (`GET /kundali/{id}/transits`) |
| `InterpretationsPanel` | `interpretationService` |
| `PDFDownloadButton` | `pdfGeneratorService` + `chartSvgService` |
| `SavedKundalisPanel` | `core/database.py` (list/get/delete) |
| `KundaliDashboard` | Tabbed container for all of the above |

## 4. Backend service dependency graph

```
main.createApplication()
 ├─ DatabaseManager
 ├─ TimezoneService ──► LocationService
 ├─ EphemerisService (de440s.bsp)
 │    ├─► LagnaService (+ NakshatraService)
 │    ├─► PlanetaryService (+ NakshatraService, HouseService)
 │    └─► TransitService (+ PlanetaryService, HouseService)
 ├─ NakshatraService ──► DashaService
 ├─ HouseService, DivisionalChartService, YogaService, DoshaService,
 │  ShadbalaService, AshtakavargaService, InterpretationService
 ├─ ChartSvgService ──► PdfGeneratorService
 └─ KundaliOrchestratorService (all of the above)
       └─► KundaliController (+ LocationService, TimezoneService) → /api router
```

## 5. Data model

**SQLite `kundaliRecords`:** `id` (uuid PK), `userId`, `fullName`, `birthDate`, `birthTime`, `city`, `country`, `latitude`, `longitude`, `timezoneName`, `utcTimestamp`, `ayanamsa`, `houseSystem`, `nodeType`, `chartStyle`, `language`, `engineVersion`, **`payloadJson`** (the full calculated result), `createdAt`, `updatedAt`. Index on `(userId, createdAt DESC)`.

Because the whole result is stored as JSON, changing calculation logic does **not** change old records. Bump `ENGINE_VERSION` in `core/constants.py` so stale records can be identified.

**Client state (`AstraOrderContext`):** `orderIntake: OrderIntakeData`, `activeLanguage`, `docketReference`. It's in-memory only and lost on refresh.

## 6. Jyotish glossary

| Term | Meaning | In code |
|---|---|---|
| **Jyotish** | Vedic / Indian astrology | — |
| **Kundali / Kundli** | Birth chart | the whole engine |
| **Lagna** | Ascendant: the sign rising in the east at birth; defines house 1 | `lagnaService` |
| **Rashi** | Zodiac sign (12) | `core/constants.py` |
| **Bhava** | House (12) | `houseService` |
| **Graha** | Planet. The 9 traditional ones: Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu, Ketu | `TRADITIONAL_GRAHAS` |
| **Rahu / Ketu** | Lunar nodes (north/south). "Mean" or "true" calculation | `nodeType` |
| **Sidereal vs tropical** | Vedic astrology uses the sidereal (star-fixed) zodiac, which is offset from the Western tropical one | — |
| **Ayanamsa** | The sidereal offset in degrees. Options: Lahiri (Indian govt standard, default), Raman, KP, Fagan-Bradley | `ephemerisService.AYANAMSA_*` |
| **Nakshatra** | One of 27 lunar mansions (13°20′ each), split into 4 **padas** | `nakshatraService` |
| **Varga / Divisional chart (D-n)** | Harmonic sub-charts: D1 Rashi (main), D9 Navamsa (marriage/dharma), D10 Dashamsha (career) … up to D60 | `divisionalChartService` |
| **Dasha** | Planetary period system | `dashaService` |
| **Vimshottari** | 120-year dasha cycle starting from the Moon's nakshatra lord. Levels: Mahadasha → Antardasha → Pratyantardasha | `dashaService` |
| **Yoga** | A beneficial (usually) combination of placements, e.g. Gaja Kesari, Raja Yoga | `yogaService` |
| **Dosha** | An affliction, e.g. Mangal (Manglik), Kaal Sarp, Sade Sati | `doshaService` |
| **Shadbala** | "Six-fold strength": numeric planetary strength score | `shadbalaService` |
| **Ashtakavarga** | Bindu-point (0–8) strength grid per sign. Sarvashtakavarga is the total | `ashtakavargaService` |
| **Gochar** | Current transits relative to the natal chart | `transitService` |
| **Dignity** | Planet's condition by sign: exalted, own, friendly, debilitated… | report `EssentialDignitiesList` |
| **Parashari / Jaimini** | Two classical systems (Brihat Parashara Hora Shastra; Jaimini Sutras) | marketing copy |
| **North / South / East style** | Regional chart layouts: diamond / fixed-sign grid / Bengali | `chartStyle` |
| **Talapatra / Thali Olla** | Palm-leaf manuscript; Astra's premium report edition and card motif | `ThaliOllaCard` |
| **Acharya** | Teacher / learned astrologer | copy |
| **Shloka** | Sanskrit verse | `ShlokaStrip` |
| **Docket** | Astra's order reference (`AST-YYYYMMDD-####`) | `AstraOrderContext` |
| **DPDP** | India's Digital Personal Data Protection Act 2023 | `PrivacyShieldBanner` |

## 7. External references

- NASA JPL DE440 ephemerides: https://ssd.jpl.nasa.gov/planets/eph_export.html
- Skyfield docs: https://rhodesmill.org/skyfield/
- Typst docs: https://typst.app/docs/
- Tailwind v3 docs: https://v3.tailwindcss.com/

## 8. Keeping this file current

Add new folders and files to §1, new tasks to §2, and new UI↔service pairs to §3–4. If a PR introduces a Jyotish term, add it to §6. Bump **Last reviewed**.
