# Astra MVP — Knowledge Map

> "Where does X live, and what does Y mean?" A map of the codebase, how its parts connect, and a Jyotish glossary for non-astrologers.
> See [`CONTEXT.md`](../CONTEXT.md) for architecture and [`DESIGN.md`](../DESIGN.md) for the visual system.
>
> **Last reviewed:** 2026-12-19 (pricing, offers, SEO)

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
│   ├── public/images/         Portraits, textures, edges, emblem; offers/, tools/, og/ (generated)
│   ├── scripts/               prerender.ts (runs after vite build), generate-images.py (Gemini)
│   └── src/
│       ├── App.tsx            ▶ Router + AstraOrderProvider
│       ├── context/AstraOrderContext.tsx   Language, selected product, intake, docket ref
│       ├── services/
│       │   ├── kundaliApiService.ts ▶ Kundali/location fetch() calls, API_BASE_URL, ApiError
│       │   └── vedicApiService.ts  ▶ FreeAstroAPI-backed features (insights, KP, tools)
│       ├── types/
│       │   ├── astraTypes.ts  Storefront types (ReportProduct, OrderIntakeData, …)
│       │   ├── kundaliTypes.ts ▶ Mirror of backend Kundali payload
│       │   └── vedicTypes.ts  Pass-through FreeAstroAPI shapes (snake_case)
│       ├── data/              offers.ts ▶ (plans, reports, prices, FAQ); catalogData (derived), orderData, reportData
│       ├── seo/routes.ts      ▶ Per-URL title, description, canonical, JSON-LD, prerender summary
│       ├── utils/seoHelper.ts usePageMetadata, formatLanguageLabel
│       ├── styles/index.css   Textures, motifs, focus, validation, print
│       ├── components/
│       │   ├── layout/        PageShell, SiteHeader, SiteFooter, MobileBottomNav, AmbientBackdrop
│       │   ├── ui/            MaterialIcon, BrandEmblem, SectionAccent, ThaliOllaCard
│       │   ├── offers/        PlanCards, ReportCards, PlanComparison, FaqList, Assurances, OfferImage
│       │   └── vedic/         ApiNotice (503 quota notice), PlaceSearchField, useApiResource, format
│       └── features/<name>/view/{pages,components}/
│           ├── catalog/       Home: hero, featured Talapatra, report cards, council, shloka…
│           ├── intake/        Order form: birth details, language/focus, contact, sticky checkout
│           ├── tracking/      Confirmation, SLA countdown, fulfillment timeline, upsells
│           ├── report/        Delivery: diamond chart, dignities, dasha ledger, rating
│           ├── kundali/       ▶ Live Kundali UI (see §3); components/insights/ = Daily, Dasha Insights, KP, Gochar
│           ├── pricing/       /pricing and /reports/:slug pages
│           └── tools/         Free tool pages: Horoscope, Panchang, Muhurat, Matching
└── backend/                 Go + Gin API
    ├── cmd/server/main.go     ▶ Entry point: env config, wires everything, starts HTTP
    ├── internal/
    │   ├── httpapi/           ▶ Gin router, handlers, request validation (422), CORS
    │   ├── engine/            ▶ Orchestrator + freeastro_adapter.go (API → Kundali mapping), helpers, constants; types.go = payload
    │   ├── freeastro/         ▶ FreeAstroAPI client: rate limiter, quota latch, per-IP guard, cache; fakeapi/ test double
    │   ├── geo/               Time-zone resolution (IANA tzdata + zone.tab) and place search
    │   ├── store/             PostgreSQL persistence (pgx): kundali_records, freeastro_cache
    │   └── pdf/               A4 report (go-pdf/fpdf): layout.go, charts.go, report.go
    ├── scripts/               Dev-only gen_zones.py (geo/zones_gen.go)
    ├── deploy/                deploy-backend.sh, nginx-astra-api.conf
    ├── Dockerfile             Static binary on scratch
    └── THIRD_PARTY_LICENSES.md Licence audit (MIT/Apache-2.0 rule)
```

▶ = start here when orienting.

## 2. "I want to change…" → go here

| Task | Files |
|---|---|
| Add a page / route | `frontend/src/App.tsx`, new `frontend/src/features/<x>/view/pages/`, `MobileBottomNav.tsx` + `SiteHeader.tsx` nav lists |
| Change prices, plans or report products | `frontend/src/data/offers.ts` (everything else derives from it) → check `seo/routes.ts` copy |
| Add or change a page's SEO | `frontend/src/seo/routes.ts` (then `npm run build` regenerates the HTML, sitemap and llms.txt) |
| Regenerate images | `GEMINI_API_KEY=… python3 -I frontend/scripts/generate-images.py [--force name]` |
| Change a colour or font | `frontend/tailwind.config.js` (+ `frontend/index.html` if it's a new font) → update `DESIGN.md` |
| Add a field to birth input | `backend/internal/engine/types.go` (`BirthInput`) + `internal/httpapi/validate.go` → `frontend/src/types/kundaliTypes.ts` → `BirthDetailsForm.tsx` (+ column in `internal/store/postgres.go` if it needs its own column) |
| Add a calculation already in the `calculate` response | Map it in `backend/internal/engine/freeastro_adapter.go` → add to `Kundali` in `types.go` → `kundaliTypes.ts` → a panel in `features/kundali/view/components/` → test against `fakeapi/testdata/calculate.json` |
| Add another FreeAstroAPI endpoint | Read https://www.freeastroapi.com/llms.txt → handler in `backend/internal/httpapi/vedic.go` (use `passThrough` with a TTL) → route in `router.go` → record a fixture in `internal/freeastro/fakeapi/testdata` + route in `fakeapi.go` → `vedicApiService.ts` + `vedicTypes.ts` |
| Add an endpoint | `backend/internal/httpapi/router.go` → `kundaliApiService.ts` or `vedicApiService.ts` |
| Change PDF output | `backend/internal/pdf/report.go` (sections) + `charts.go` (N/S/E drawing) |
| Change chart drawing (web) | `features/kundali/view/components/KundaliChartRenderer.tsx` |
| Page title / meta | `frontend/src/seo/routes.ts` (pages call `usePageMetadata(routeMeta(path))`) |
| Deploy settings | Frontend: `frontend/wrangler.jsonc`, `.env.production`. API: `backend/Dockerfile`, `backend/deploy/`, `/etc/astra/api.env` on the droplet (`DATABASE_URL`, `FREE_ASTRO_API_KEY`) |

## 3. Kundali feature: frontend ↔ backend

All calculations come from FreeAstroAPI. `POST /api/v2/vedic/calculate` feeds the stored Kundali; the other tabs call their own endpoint when opened.

| UI component (`frontend/src/features/kundali/view/components/`) | Backend source (`backend/internal/`) → FreeAstroAPI |
|---|---|
| `BirthDetailsForm` (location search, tz preview, options) | `geo/location.go`, `geo/timezone.go` (Nominatim, not FreeAstroAPI) |
| `KundaliChartRenderer` (N/S/E, D1–D60) | `engine/freeastro_adapter.go` `mapVargas`, `mapHouses` → `calculate` |
| `PlanetaryTable`, `NakshatraPanel` | `mapPlanetsFromAPI` → `calculate` |
| `DashaTimeline` | `mapDasha` → `calculate` (`vimshottari_dasha`) |
| `YogaAnalysis`, `DoshaAnalysis` | `mapYogasAndDoshas` (+ Sade Sati) → `calculate` |
| `ShadbalaPanel`, `AshtakavargaChart` | `mapShadbala`, `mapAshtakavarga` → `calculate` |
| `TransitDashboard` | `engine/orchestrator.go` `transits()` → `chart` (`GET /kundali/{id}/transits`) |
| `insights/GocharTimelinePanel` | `httpapi/vedic.go` `gochar` → `gochar/timeline` |
| `insights/DailyForecastPanel` | `dailyPersonal` → `horoscope/daily/personal` |
| `insights/DashaInsightsPanel` | `dashaInsights` → `/api/v1/vedic/dasha/insights` |
| `insights/KpSystemPanel` | `kpChart` → `kp` |
| SVG download on Divisional Charts tab | `visualChart` → `visual/chart` |
| `InterpretationsPanel` | `engine/interpretation.go` (local templates) |
| `PDFDownloadButton` | `pdf/` (from the stored Kundali, no API call) |
| `SavedKundalisPanel` | `store/postgres.go` (list/get/delete) |
| `KundaliDashboard` | Tabbed container for all of the above |

Vedic Tools pages (`features/tools/view/pages/`): `HoroscopePage` → `GET /api/vedic/horoscope` → `internal/horoscope.Build` over `horoscope/daily/bulk` (one call per sampled date, shared by all signs); `PanchangPage` → `panchang` + `qa`; `MuhuratPage` → `muhurat` → `muhurat/search` or `muhurat/personalized-search`; `KundliMatchingPage` → `match` / `compatibility`.

## 4. Backend dependency graph

```
cmd/server/main.go
 ├─ store.Open(DATABASE_URL)          (PostgreSQL, creates schema incl. freeastro_cache)
 ├─ freeastro.New(base URL, FREE_ASTRO_API_KEY, cache=store, per-IP limit)
 │     Limiter (1 call / 1.25 s, daily quota latch) + CallerGuard + in-flight sharing
 ├─ geo.NewNominatim ──► geo.TimezoneService, geo.LocationService
 ├─ engine.Orchestrator{Astro, Timezone, Store}
 │     calculate → map to Kundali → transits (chart) → interpretation
 └─ httpapi.Server{Orchestrator, Astro, Locations, Timezone, RenderPDF: pdf.Render} → Gin /api router
```

## 5. Data model

**PostgreSQL `freeastro_cache`:** `key` (sha256 of method + path + body, PK), `endpoint`, `content_type`, `body` (BYTEA), `created_at`, `expires_at`. Expired rows are pruned on startup and occasionally on write.

**PostgreSQL `kundali_records`:** `id` (`knd-…` PK), `user_id`, `full_name`, `birth_date`, `birth_time`, `city`, `country`, `latitude`, `longitude`, `timezone_name`, `utc_timestamp`, `ayanamsa`, `house_system`, `node_type`, `chart_style`, `language`, `engine_version`, **`payload`** (JSON: the full calculated result, key order preserved), `created_at`, `updated_at`. Indexes on `(user_id, created_at DESC)` and `(created_at DESC)`.

Because the whole result is stored as JSON, changing calculation logic does **not** change old records. Bump `EngineVersion` in `backend/internal/engine/constants.go` so stale records can be identified.

**Client state (`AstraOrderContext`):** `orderIntake: OrderIntakeData`, `activeLanguage`, `docketReference`. It's in-memory only and lost on refresh.

## 6. Jyotish glossary

| Term | Meaning | In code |
|---|---|---|
| **Jyotish** | Vedic / Indian astrology | — |
| **Kundali / Kundli** | Birth chart | the whole engine |
| **Lagna** | Ascendant: the sign rising in the east at birth; defines house 1 | `freeastro_adapter.go` (`buildAngle`) |
| **Rashi** | Zodiac sign (12) | `engine/constants_gen.go` |
| **Bhava** | House (12) | `mapHouses` |
| **Graha** | Planet. The 9 traditional ones: Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu, Ketu | `traditionalGrahas` |
| **Rahu / Ketu** | Lunar nodes (north/south). "Mean" or "true" calculation | `nodeType` |
| **Sidereal vs tropical** | Vedic astrology uses the sidereal (star-fixed) zodiac, which is offset from the Western tropical one | — |
| **Ayanamsa** | The sidereal offset in degrees. Options: Lahiri (Indian govt standard, default), Raman, KP, Fagan-Bradley | `APIAyanamsha` in `freeastro_adapter.go` |
| **Nakshatra** | One of 27 lunar mansions (13°20′ each), split into 4 **padas** | `mapPlanetsFromAPI` |
| **Varga / Divisional chart (D-n)** | Harmonic sub-charts: D1 Rashi (main), D9 Navamsa (marriage/dharma), D10 Dashamsha (career) … up to D60 | `mapVargas`, `divisionalMetadata` in `helpers.go` |
| **Dasha** | Planetary period system | `mapDasha` |
| **Vimshottari** | 120-year dasha cycle starting from the Moon's nakshatra lord. Levels: Mahadasha → Antardasha → Pratyantardasha | `mapDasha` |
| **Yoga** | A beneficial (usually) combination of placements, e.g. Gaja Kesari, Raja Yoga | `mapYogasAndDoshas` |
| **Dosha** | An affliction, e.g. Mangal (Manglik), Kaal Sarp, Sade Sati | `mapYogasAndDoshas`, `evaluateSadeSati` |
| **Shadbala** | "Six-fold strength": numeric planetary strength score | `mapShadbala` |
| **Ashtakavarga** | Bindu-point (0–8) strength grid per sign. Sarvashtakavarga is the total | `mapAshtakavarga` |
| **Panchang** | The five limbs of a day: tithi (lunar day), vara (weekday), nakshatra, yoga, karana | `PanchangPage`, `BirthPanchang` |
| **Muhurat** | An auspicious time window chosen for an event | `MuhuratPage` |
| **Chaughadia / Hora** | Daily timing systems: eight ~1.5 h day and night periods / planetary hours | `PanchangPage` |
| **Rahu Kalam** | Daily inauspicious ~1.5 h period | Panchang, daily forecast |
| **Ashtakoota / Guna Milan** | 8-part, 36-point marriage compatibility score | `KundliMatchingPage` |
| **KP (Krishnamurti Paddhati)** | System using Placidus cusps, star lords and sub-lords | `KpSystemPanel` |
| **Rashifal** | Daily forecast by Moon sign; shown in the app as **Horoscope** | `HoroscopePage` |
| **Gochar** | Current transits relative to the natal chart | `Orchestrator.transits`, `GocharTimelinePanel` |
| **Dignity** | Planet's condition by sign: exalted, own, friendly, debilitated… | report `EssentialDignitiesList` |
| **Parashari / Jaimini** | Two classical systems (Brihat Parashara Hora Shastra; Jaimini Sutras) | marketing copy |
| **North / South / East style** | Regional chart layouts: diamond / fixed-sign grid / Bengali | `chartStyle` |
| **Talapatra / Thali Olla** | Palm-leaf manuscript; Astra's premium report edition and card motif | `ThaliOllaCard` |
| **Acharya** | Teacher / learned astrologer | copy |
| **Shloka** | Sanskrit verse | `ShlokaStrip` |
| **Docket** | Astra's order reference (`AST-YYYYMMDD-####`) | `AstraOrderContext` |
| **DPDP** | India's Digital Personal Data Protection Act 2023 | `PrivacyShieldBanner` |

## 7. External references

- FreeAstroAPI docs and endpoint map: https://www.freeastroapi.com/llms.txt
- Gin: https://gin-gonic.com/docs/
- go-pdf/fpdf: https://pkg.go.dev/github.com/go-pdf/fpdf
- Tailwind v3 docs: https://v3.tailwindcss.com/

## 8. Keeping this file current

Add new folders and files to §1, new tasks to §2, and new UI↔service pairs to §3–4. If a PR introduces a Jyotish term, add it to §6. Bump **Last reviewed**.
