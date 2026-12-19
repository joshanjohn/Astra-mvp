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
├── docs/
│   ├── KNOWLEDGE_MAP.md       This file
│   └── application-context.md Earlier feature summary (historical)
├── frontend/
│   ├── index.html             Fonts, meta/OG tags, favicon, <body class="paper-bg">
│   ├── tailwind.config.js     ▶ Design tokens (colors, type, spacing, radius)
│   ├── vite.config.ts         /api proxy → 127.0.0.1:8000 (dev)
│   ├── wrangler.jsonc         Cloudflare Worker `astra-mvp` (static assets + SPA fallback)
│   ├── .env.production        VITE_API_BASE_URL → DigitalOcean API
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
└── backend/                 Go + Gin API
    ├── cmd/server/main.go     ▶ Entry point: env config, wires everything, starts HTTP
    ├── internal/
    │   ├── httpapi/           ▶ Gin router, handlers, request validation (422), CORS
    │   ├── engine/            ▶ Orchestrator + one file per calculation domain (see §4); types.go = payload
    │   ├── astro/             JPL SPK reader, time scales, ΔT, precession/nutation, apparent positions
    │   ├── geo/               Time-zone resolution (IANA tzdata + zone.tab) and place search
    │   ├── store/             PostgreSQL persistence (pgx), kundali_records table
    │   └── pdf/               A4 report (go-pdf/fpdf): layout.go, charts.go, report.go
    ├── scripts/               Dev-only Python generators for astro/geo tables + Skyfield reference export
    ├── deploy/                deploy-backend.sh, nginx-astra-api.conf
    ├── Dockerfile             Static binary on scratch + de440s.bsp
    ├── THIRD_PARTY_LICENSES.md Licence audit (MIT/Apache-2.0 rule)
    └── data/de440s.bsp        NASA JPL ephemeris (required)
```

▶ = start here when orienting.

## 2. "I want to change…" → go here

| Task | Files |
|---|---|
| Add a page / route | `frontend/src/App.tsx`, new `frontend/src/features/<x>/view/pages/`, `MobileBottomNav.tsx` + `SiteHeader.tsx` nav lists |
| Change prices or report products | `frontend/src/data/catalogData.ts` |
| Change a colour or font | `frontend/tailwind.config.js` (+ `frontend/index.html` if it's a new font) → update `DESIGN.md` |
| Add a field to birth input | `backend/internal/engine/types.go` (`BirthInput`) + `internal/httpapi/validate.go` → `frontend/src/types/kundaliTypes.ts` → `BirthDetailsForm.tsx` (+ column in `internal/store/postgres.go` if it needs its own column) |
| Add a calculation (new yoga, dosha…) | `backend/internal/engine/<domain>.go` → add to `Kundali` in `types.go` + `orchestrator.go` → `kundaliTypes.ts` → a panel in `features/kundali/view/components/` → test |
| Add an endpoint | `backend/internal/httpapi/router.go` → `kundaliApiService.ts` |
| Change PDF output | `backend/internal/pdf/report.go` (sections) + `charts.go` (N/S/E drawing) |
| Change chart drawing (web) | `features/kundali/view/components/KundaliChartRenderer.tsx` |
| Page title / meta | `usePageMetadata` call at the top of each page |
| Deploy settings | Frontend: `frontend/wrangler.jsonc`, `.env.production`. API: `backend/Dockerfile`, `backend/deploy/`, `/etc/astra/api.env` on the droplet |

## 3. Kundali feature: frontend ↔ backend

| UI component (`frontend/src/features/kundali/view/components/`) | Backend source (`backend/internal/`) |
|---|---|
| `BirthDetailsForm` (location search, tz preview, options) | `geo/location.go`, `geo/timezone.go` |
| `KundaliChartRenderer` (N/S/E, D1–D60) | `engine/divisional.go`, `house.go`, `lagna.go` |
| `PlanetaryTable` | `engine/planetary.go`, `ephemeris.go`, `astro/` |
| `NakshatraPanel` | `engine/nakshatra.go` |
| `DashaTimeline` | `engine/dasha.go` |
| `YogaAnalysis` | `engine/yoga.go` |
| `DoshaAnalysis` | `engine/dosha.go` |
| `ShadbalaPanel` | `engine/shadbala.go` |
| `AshtakavargaChart` | `engine/ashtakavarga.go` |
| `TransitDashboard` | `engine/transit.go` (`GET /kundali/{id}/transits`) |
| `InterpretationsPanel` | `engine/interpretation.go` |
| `PDFDownloadButton` | `pdf/` |
| `SavedKundalisPanel` | `store/postgres.go` (list/get/delete) |
| `KundaliDashboard` | Tabbed container for all of the above |

## 4. Backend dependency graph

```
cmd/server/main.go
 ├─ astro.OpenEphemeris(de440s.bsp) ──► engine.Ephemeris
 ├─ store.Open(DATABASE_URL)          (PostgreSQL, creates schema)
 ├─ geo.NewNominatim ──► geo.TimezoneService, geo.LocationService
 ├─ engine.Orchestrator{Eph, Timezone, Store}
 │     lagna → house → planetary → divisional → dasha → yoga/dosha
 │     → shadbala/ashtakavarga → transit → interpretation
 └─ httpapi.Server{Orchestrator, Locations, Timezone, RenderPDF: pdf.Render} → Gin /api router
```

## 5. Data model

**PostgreSQL `kundali_records`:** `id` (`knd-…` PK), `user_id`, `full_name`, `birth_date`, `birth_time`, `city`, `country`, `latitude`, `longitude`, `timezone_name`, `utc_timestamp`, `ayanamsa`, `house_system`, `node_type`, `chart_style`, `language`, `engine_version`, **`payload`** (JSON: the full calculated result, key order preserved), `created_at`, `updated_at`. Indexes on `(user_id, created_at DESC)` and `(created_at DESC)`.

Because the whole result is stored as JSON, changing calculation logic does **not** change old records. Bump `EngineVersion` in `backend/internal/engine/constants.go` so stale records can be identified.

**Client state (`AstraOrderContext`):** `orderIntake: OrderIntakeData`, `activeLanguage`, `docketReference`. It's in-memory only and lost on refresh.

## 6. Jyotish glossary

| Term | Meaning | In code |
|---|---|---|
| **Jyotish** | Vedic / Indian astrology | — |
| **Kundali / Kundli** | Birth chart | the whole engine |
| **Lagna** | Ascendant: the sign rising in the east at birth; defines house 1 | `engine/lagna.go` |
| **Rashi** | Zodiac sign (12) | `engine/constants_gen.go` |
| **Bhava** | House (12) | `engine/house.go` |
| **Graha** | Planet. The 9 traditional ones: Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu, Ketu | `traditionalGrahas` |
| **Rahu / Ketu** | Lunar nodes (north/south). "Mean" or "true" calculation | `nodeType` |
| **Sidereal vs tropical** | Vedic astrology uses the sidereal (star-fixed) zodiac, which is offset from the Western tropical one | — |
| **Ayanamsa** | The sidereal offset in degrees. Options: Lahiri (Indian govt standard, default), Raman, KP, Fagan-Bradley | `engine/ephemeris.go` |
| **Nakshatra** | One of 27 lunar mansions (13°20′ each), split into 4 **padas** | `engine/nakshatra.go` |
| **Varga / Divisional chart (D-n)** | Harmonic sub-charts: D1 Rashi (main), D9 Navamsa (marriage/dharma), D10 Dashamsha (career) … up to D60 | `engine/divisional.go` |
| **Dasha** | Planetary period system | `engine/dasha.go` |
| **Vimshottari** | 120-year dasha cycle starting from the Moon's nakshatra lord. Levels: Mahadasha → Antardasha → Pratyantardasha | `engine/dasha.go` |
| **Yoga** | A beneficial (usually) combination of placements, e.g. Gaja Kesari, Raja Yoga | `engine/yoga.go` |
| **Dosha** | An affliction, e.g. Mangal (Manglik), Kaal Sarp, Sade Sati | `engine/dosha.go` |
| **Shadbala** | "Six-fold strength": numeric planetary strength score | `engine/shadbala.go` |
| **Ashtakavarga** | Bindu-point (0–8) strength grid per sign. Sarvashtakavarga is the total | `engine/ashtakavarga.go` |
| **Gochar** | Current transits relative to the natal chart | `engine/transit.go` |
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
- Skyfield (reference implementation the Go engine is checked against): https://rhodesmill.org/skyfield/
- Gin: https://gin-gonic.com/docs/
- go-pdf/fpdf: https://pkg.go.dev/github.com/go-pdf/fpdf
- Tailwind v3 docs: https://v3.tailwindcss.com/

## 8. Keeping this file current

Add new folders and files to §1, new tasks to §2, and new UI↔service pairs to §3–4. If a PR introduces a Jyotish term, add it to §6. Bump **Last reviewed**.
