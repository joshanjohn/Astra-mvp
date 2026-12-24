# Astra MVP — Context

> What this product is, how it's built, and how it runs.
> Pair with [`DESIGN.md`](./DESIGN.md) (visual system) and [`KNOWLEDGE_MAP.md`](./docs/KNOWLEDGE_MAP.md) (where everything lives + Jyotish glossary).
>
> **Last reviewed:** 2026-12-24 (saved charts private to each browser, manuscript redesign)

---

## 1. Product in one paragraph

Astra is a Vedic Jyotish (Indian astrology) platform with two halves:

1. **A storefront for human-reviewed horoscope reports and consultations.** Catalog → birth-details intake → order tracking → report delivery. Right now this is a **front-end-only prototype running on mock data** (`frontend/src/data/*`). There's no payments, no order backend and no auth.
2. **Working Vedic tools.** A Go (Gin) API that gets its calculations from the hosted [FreeAstroAPI](https://www.freeastroapi.com) service, caches them, stores Kundalis in PostgreSQL and outputs A4 PDF reports. The `/kundali` page and the four free tool pages (`/horoscope`, `/panchang`, `/muhurat`, `/matching`) talk to the backend.

Target market: India (₹ pricing, `en-IN` / `te-IN` / `hi-IN` languages, DPDP-compliance messaging, WhatsApp opt-in).

## 2. Tech stack

| Layer | Choice |
|---|---|
| Frontend | React 19, TypeScript ~5.7, Vite 6, React Router 7, Tailwind CSS 3.4 |
| State | One React context (`AstraOrderContext`) plus local component state. No Redux or query library |
| Backend | Go 1.25+, Gin (`backend/cmd/server`, `backend/internal/...`) |
| Astrology calculations | FreeAstroAPI v2 (hosted, `https://api.freeastroapi.com`), called by `internal/freeastro` with plain `net/http`. Responses cached in PostgreSQL (`freeastro_cache`) |
| Timezones | IANA tzdata embedded in the binary; zone chosen from IANA `zone.tab` using the country from OpenStreetMap Nominatim (historical DST aware) |
| PDF | go-pdf/fpdf with PDF core fonts, A4 |
| Storage | PostgreSQL (`astra` database on the `moving_postgres` container, JESLIFE-database droplet), via pgx |
| Tests | `go test ./...` in `backend/` |
| Hosting | Frontend: Cloudflare Worker `astra-mvp` (static assets). API: Docker container `astra-api` on the DigitalOcean BackEnd droplet behind nginx |
| Licences | External dependencies must be MIT or Apache-2.0. See `backend/THIRD_PARTY_LICENSES.md` |

## 3. Running it

```bash
# Frontend (http://localhost:5173, proxies /api → 127.0.0.1:8000)
cd frontend
npm install
npm run dev

# Backend (http://127.0.0.1:8000). Needs a PostgreSQL database.
cd backend
DATABASE_URL=postgres://user:pass@localhost:5432/astra?sslmode=disable go run ./cmd/server

# Tests (no database needed)
cd backend && go test ./...
```

Backend environment: `DATABASE_URL` (required), `FREE_ASTRO_API_KEY` (required; server-side only, never in the frontend or git), `FREE_ASTRO_API_BASE_URL` (default `https://api.freeastroapi.com`), `FREE_ASTRO_PER_IP_DAILY` (default 30), `HOROSCOPE_WARM` (`1` to pre-fetch horoscopes; set in production), `PORT` (8000), `ALLOWED_ORIGINS` (comma-separated CORS origins, default `*`), `NOMINATIM_USER_AGENT`.

Locally, put `FREE_ASTRO_API_KEY=…` in `backend/.env.local` (gitignored); the `api` entry in `.claude/launch.json` loads it. Tests use a recorded fake (`internal/freeastro/fakeapi`) and need no key.

**Production:**

- **Frontend** → Cloudflare Worker `astra-mvp` (`frontend/wrangler.jsonc`, SPA fallback). `frontend/.env.production` sets `VITE_API_BASE_URL`. Deploy: `cd frontend && npm run build && npx wrangler deploy` (wrangler must be signed in to the Joshanjohn2003 account; otherwise use the Workers assets-upload-session API). URL: https://astra-mvp.joshanjohn2003.workers.dev
- **API** → https://astra-api.146-190-116-175.sslip.io. The `astra-api` container runs on the BackEnd droplet (146.190.116.175), bound to 127.0.0.1:8090, behind nginx (`/etc/nginx/sites-available/astra-api`, Let's Encrypt via certbot). Deploy: `backend/deploy/deploy-backend.sh`. Secrets (`DATABASE_URL`, `FREE_ASTRO_API_KEY`) live only on the droplet in `/etc/astra/api.env` (root, 0600).
- **Database** → the `astra` database and role on `moving_postgres` (JESLIFE-database droplet, 164.92.75.112), reached over TLS (`sslmode=require`). The schema is created on startup.
- CORS allows only the Worker origin. Health check: `GET /api/health` (also pings the DB).

## 4. Routes

| Path | Page | Data source |
|---|---|---|
| `/` | `CatalogHomePage` (landing: hero with today's Panchang for Hyderabad over a WebGL gold-dust mandala, free tools, night-sky horoscope band with the zodiac wheel, reports, process, consultation; sections in `features/catalog/view/components/landing/`, motifs in `components/sacred/`) | `POST /api/vedic/panchang` (cached daily) + `frontend/src/data/catalogData.ts` (mock) |
| `/kundali` | `KundaliGeneratorPage` | **Live backend** via `frontend/src/services/kundaliApiService.ts` and `vedicApiService.ts` |
| `/horoscope`, `/horoscope/:sign?period=` | `HoroscopePage` (sign picker, Yesterday/Today/Tomorrow/This week/This month/This year, overall score and column chart, Health/Finance/Love/Career cards, palm-leaf influences; the sign is remembered in `localStorage`). Each sign has its own indexable URL; legacy `?sign=` and `/rashifal` redirect to `/horoscope/<sign>` | **Live backend** (`/api/vedic/horoscope`) |
| `/pricing` | `PricingPage` (`features/pricing/`): plans (Free, Personal ₹365/yr, Complete ₹999/yr), the four reports, consultation, comparison table, FAQ | `frontend/src/data/offers.ts` |
| `/reports/:slug` | `ReportDetailPage`: one landing page per report (`full-horoscope-report`, `career-report`, `love-marriage-report`, `money-wealth-report`). Unknown slugs go to `/pricing#reports` | `offers.ts` |
| `/panchang` | `PanchangPage` | **Live backend** (`/api/vedic/panchang`, `/api/vedic/qa`) |
| `/muhurat` | `MuhuratPage` | **Live backend** (`/api/vedic/muhurat`) |
| `/matching` | `KundliMatchingPage` | **Live backend** (`/api/vedic/match`, `/api/vedic/compatibility`) |
| `/order?product=<id>` / `?plan=<id>` | `OrderIntakePage`; `?product=` preselects a report. Plan checkout is a button only for now (no payments yet) | `AstraOrderContext` + `frontend/src/data/orderData.ts` |
| `/orders/tracking` | `OrderTrackingPage` | Context + mock milestones |
| `/report` | `ReportDeliveryPage` | `frontend/src/data/reportData.ts` (mock) |
| `*` | → redirect to `/` | |

## 5. Backend API (`/api`, `backend/internal/httpapi/router.go`)

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Liveness, plus `freeastro: {configured, quotaRemaining}` (never the key) |
| GET | `/locations/search?q=&limit=` | City lookup with coordinates and timezone |
| POST | `/timezone/preview` | Converts local birth time to UTC/offset before generating |
| POST | `/kundali/generate` | Runs the full pipeline and saves the result |
| GET | `/kundali` | Lists the calling visitor's saved charts |
| GET / PUT / DELETE | `/kundali/{id}` | Read / recalculate / delete |
| GET | `/kundali/{id}/charts` · `/dasha` · `/interpretations` | Slices of a saved payload |
| GET | `/kundali/{id}/transits?transitDate=YYYY-MM-DD` | Gochar for a given date |
| GET | `/kundali/{id}/download-pdf` | A4 PDF report (`internal/pdf`) |
| GET | `/kundali/{id}/dasha-insights` | Dasha insight facts for the running periods |
| GET | `/kundali/{id}/daily?date=` | Personal daily forecast (scores, life areas, timing, remedy) |
| GET | `/kundali/{id}/kp` | KP system: cusps, sub-lords, significators, ruling planets |
| GET | `/kundali/{id}/gochar?start=&end=` | Transit timeline (≤ 31 days) |
| GET | `/kundali/{id}/visual-chart?division=D9&style=north\|south\|east` | Chart image (SVG) |
| POST | `/vedic/match` | Ashtakoota matching from two sets of birth details |
| POST | `/vedic/compatibility` | Quick matching from Moon nakshatra + pada |
| POST | `/vedic/panchang` | Panchang for a date and place (`language: en\|hi`) |
| POST | `/vedic/qa` | One of 9 daily timing systems (chaughadia, hora, abhijit, rahu kaal, brahma, do ghati, gowri, panchak, bhadra) |
| POST | `/vedic/muhurat` | Muhurat search (6 purposes, ≤ 31 days); with `subject`, personalised |
| GET | `/vedic/rashifal?date=&lang=` | Daily forecast for all 12 Moon signs (raw pass-through; no longer used by the frontend) |
| GET | `/vedic/horoscope?sign=&period=&lang=` | One sign's horoscope for `yesterday`, `today`, `tomorrow`, `week`, `month` or `year`, in our own camelCase shape (see below) |

The FreeAstroAPI-backed endpoints added for these features (`dasha-insights` through `rashifal`) validate camelCase input but return `{ "data": <FreeAstroAPI JSON>, "cached": bool }` with FreeAstroAPI's **snake_case** keys passed through unchanged. This is a deliberate exception to the camelCase rule; their TS types are in `frontend/src/types/vedicTypes.ts`.

`/vedic/horoscope` is the exception to the exception: `internal/horoscope` turns FreeAstroAPI's daily bulk readings into a short, camelCase `Reading` (`headline`, `tone`, `score`, `areas[health|finance|love|career]` with `goodFor`/`watchFor`/`tip`, `timeline`, `influences`).
- FreeAstroAPI has no numeric score and no weekly/monthly/yearly Vedic forecast. Scores (0–100) are half the section tone (supportive 80, mixed 55, cautious 30) and half the share of supportive factors behind it.
- Longer periods average sampled days: every day of the week (Mon–Sun), five days across the month (1st, 8th, 15th, 22nd, last), and the 15th of each month for the year. Every sign shares the same bulk call per date, so the whole site costs at most 7 + 5 + 12 + 3 calls per set of dates.
- Text is cut to one plain sentence (`horoscope.Simplify`) and deduplicated across days.
- These calls are server-chosen dates, cached 30 days (`TTLDated`), and are not counted against the per-IP limit.
- With `HOROSCOPE_WARM=1` the server fetches every period's dates 10 s after start and then hourly (about 25 calls the first time, then 1–2 a day), so visitors never wait. Unwarmed, a first "This year" view takes about 15 s.

**Chart ownership:** every `/kundali` route needs an `X-Astra-Visitor` header: a random key the browser makes once and keeps in `localStorage` (`frontend/src/services/visitor.ts`). `internal/httpapi/owner.go` stores its SHA-256 as `user_id` and ignores any `userId` in the body or query. No key returns 401; someone else's chart returns 404. Add new chart routes to the `chart` group in `router.go` so they are guarded too.

Request schema: `BirthInput` in `backend/internal/engine/types.go`, validated in `internal/httpapi/validate.go` (422 errors in FastAPI's `detail` format). The options are ayanamsa `lahiri|raman|kp|faganBradley`, house system `wholeSign|equal|sripati|placidus`, nodes `mean|true` and chart style `north|south|east`. The frontend mirror lives in `frontend/src/types/kundaliTypes.ts`, and **the two must be changed together**.

`latitude`/`longitude` are optional on generate and update. Send both or neither. When both are left out, the API looks the place up from city, state and country through `geo.LocationService` (curated list, then Nominatim), taking the timezone from the match. An unknown place returns 400 asking for the place or its coordinates. `POST /api/kundali/timezone/preview` still needs coordinates, so the form skips it when they are empty.

## 6. Kundali calculation pipeline

`Orchestrator.Generate` (`backend/internal/engine/orchestrator.go`):

1. Timezone → IANA zone name (`internal/geo/timezone.go`)
2. **One** `POST /api/v2/vedic/calculate` call (`freeastro_adapter.go`): chart, all 17 vargas the API offers (D1–D60 incl. D5, D40, D45), Vimshottari dasha to 3 levels, yogas and doshas, Shadbala, Ashtakavarga and birth Panchang
3. One `POST /api/v2/vedic/chart` call for today's transits, at a fixed location (lat 0, lng 0, UTC), so one cached call a day serves every user. House positions and Sade Sati are worked out against the natal chart locally
4. Mapping into the existing `engine.Kundali` JSON (Descendant, combustion, dignity, vargottama, house occupants and formatting are derived locally), interpretations, then saved to PostgreSQL (`kundali_records.payload`) with `engineVersion` `2.0.0-freeastroapi-v2` and `metadata.source`

Not supplied by the API, so no longer shown: Midheaven/IC, planet speed, Julian day, ayanamsa degrees, ishta/kashta phala. Older saved records keep these fields.

### FreeAstroAPI quota and cache (`internal/freeastro`)

- Free plan: **200 requests a day, 1 a second**. The free plan is described by FreeAstroAPI as not meant for production; upgrade before real traffic.
- The client spaces calls 1.25 s apart (queue up to 15 s, then 503 "busy"). A per-second 429 is retried once. A 429 with nothing remaining, or `x-ratelimit-remaining: 0`, stops upstream calls until UTC midnight; the API then answers **503** with "Daily astrology calculation limit reached — please try again tomorrow." and `Retry-After`.
- Each visitor IP gets 30 uncached calls a day (`FREE_ASTRO_PER_IP_DAILY`); cached answers are always free.
- Cache table `freeastro_cache` (key = sha256 of method + path + body): natal results 90 days; date-based results (daily, transits) until 48 h after the next UTC midnight; dated bulk horoscopes 30 days. Identical concurrent requests share one upstream call. POSTs send the same hash as `Idempotency-Key`.
- Not used: FreeAstroAPI's hosted AI chat (metered separately) and its city search (costs credits); Nominatim is used for places.

## 7. Conventions

- **camelCase in the API and frontend** (JSON keys, TS files and variables). Go code follows Go naming; SQL columns are snake_case.
- Frontend is organised by feature: `frontend/src/features/<feature>/view/{pages,components}/`. Shared code goes in `frontend/src/components/{layout,ui}`.
- Every page is wrapped in `<PageShell>` and calls `usePageMetadata(routeMeta('/path'))`. **`frontend/src/seo/routes.ts` is the single registry** of title, description, canonical, JSON-LD and a plain-HTML summary per URL. Add new pages there.
- **Prerender for SEO/AEO/GEO:** `npm run build` runs `scripts/prerender.ts` after Vite. It writes `dist/<path>.html` for every route (own head tags, JSON-LD, readable summary inside `#root` that React replaces), plus `sitemap.xml`, `robots.txt` (AI crawlers allowed; `/order`, `/orders/` disallowed) and `llms.txt`. Cloudflare's `html_handling: auto-trailing-slash` serves `x.html` at `/x`.
- **Prices and offers live in one file:** `frontend/src/data/offers.ts` (plans, reports, consultation, FAQ, assurances). `catalogData.ts` derives the storefront products from it, and the prerender script reads it too.
- **Artwork:** tools, reports and the consultation use drawn SVG plates (`frontend/src/components/sacred/Plate.tsx`), so there are no picture files to generate or load. `frontend/scripts/generate-images.py` (Gemini, needs `GEMINI_API_KEY`) is still in the repo for photographic images but nothing on the site uses its output. The share image `public/images/og/astra-og.jpg` is a render of the home page hero.
- Backend layering: `httpapi` (HTTP only) → `engine.Orchestrator` → `internal/freeastro` (FreeAstroAPI client, limiter, cache). `engine/freeastro_adapter.go` maps API responses to `engine.Kundali`; reference tables live in `internal/engine/constants.go`. Time zones and places are in `internal/geo`.
- Generated files aren't committed: `frontend/dist/` is gitignored. `internal/geo/zones_gen.go` is generated by `backend/scripts/gen_zones.py` (dev-only). Test fixtures in `internal/freeastro/fakeapi/testdata` are recorded FreeAstroAPI responses for fictitious birth data.

## 8. Known gaps / open decisions

- Every calculation depends on FreeAstroAPI's free plan (200 calls/day shared by all visitors). If it is down or the quota is spent, new Kundalis and tools return 503; saved Kundalis and cached results still load.
- Report storefront (catalog, intake, tracking, report) has no backend: no orders table, payments or email/WhatsApp delivery. Plan buttons on `/pricing` lead to `/order?plan=` but there is no subscription billing yet (Razorpay/Cashfree undecided). Plan cadence, renewal and GST display are still open (implementation plan R01).
- Offer and tool images are not generated yet: the `GEMINI_API_KEY` in the environment was rejected as invalid on 2026-12-19. `public/images/og/astra-og.jpg` is a typographic stand-in.
- Docket references are random client-side strings (`AST-20261219-####`).
- No accounts. Saved charts belong to a browser (see §5), so clearing browser data or switching device loses access to them.
- The API host uses a free `sslip.io` name. Move it to your own domain (DNS A record → 146.190.116.175, `certbot --nginx -d <host>`, then update `frontend/.env.production`).
- Time-zone detection for manually typed coordinates depends on Nominatim. If that is down, the API asks the user to pick a place or a time zone rather than guessing.
- PDF uses Latin-only core fonts: non-Latin characters in names print as `?`.
- The frontend loads Google Fonts that are SIL OFL-1.1, not MIT/Apache.
- `/report` shows hard-coded sample charts and isn't yet linked to a generated kundali.
- Language selector stores the preference but no UI strings are translated yet.

## 9. Keeping this file current

Update this file in the same commit when you add or rename a route, an endpoint, a pipeline step, a dependency or a deploy setting, or when you close or open a gap in §8. Bump **Last reviewed**.
