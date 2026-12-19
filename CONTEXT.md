# Astra MVP — Context

> What this product is, how it's built, and how it runs.
> Pair with [`DESIGN.md`](./DESIGN.md) (visual system) and [`KNOWLEDGE_MAP.md`](./docs/KNOWLEDGE_MAP.md) (where everything lives + Jyotish glossary).
>
> **Last reviewed:** 2026-12-19 (Go/Gin migration)

---

## 1. Product in one paragraph

Astra is a Vedic Jyotish (Indian astrology) platform with two halves:

1. **A storefront for human-reviewed horoscope reports and consultations.** Catalog → birth-details intake → order tracking → report delivery. Right now this is a **front-end-only prototype running on mock data** (`frontend/src/data/*`). There's no payments, no order backend and no auth.
2. **A working Kundali (birth chart) engine.** A Go (Gin) API that calculates real charts from NASA JPL ephemeris data, stores them in PostgreSQL, and outputs A4 PDF reports. The `/kundali` page is the only part of the UI that talks to the backend.

Target market: India (₹ pricing, `en-IN` / `te-IN` / `hi-IN` languages, DPDP-compliance messaging, WhatsApp opt-in).

## 2. Tech stack

| Layer | Choice |
|---|---|
| Frontend | React 19, TypeScript ~5.7, Vite 6, React Router 7, Tailwind CSS 3.4 |
| State | One React context (`AstraOrderContext`) plus local component state. No Redux or query library |
| Backend | Go 1.25+, Gin (`backend/cmd/server`, `backend/internal/...`) |
| Astronomy | In-house Go port of Skyfield/jplephem (`internal/astro`), reading `backend/data/de440s.bsp` (NASA JPL DE440s, ~32 MB). Matches Skyfield to <0.00001″ |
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

Backend environment: `DATABASE_URL` (required), `PORT` (8000), `EPHEMERIS_PATH` (`data/de440s.bsp`), `ALLOWED_ORIGINS` (comma-separated CORS origins, default `*`), `NOMINATIM_USER_AGENT`.

**Production:**

- **Frontend** → Cloudflare Worker `astra-mvp` (`frontend/wrangler.jsonc`, SPA fallback). `frontend/.env.production` sets `VITE_API_BASE_URL`. Deploy: `cd frontend && npm run build && npx wrangler deploy`. URL: https://astra-mvp.joshanjohn2003.workers.dev
- **API** → https://astra-api.146-190-116-175.sslip.io. The `astra-api` container runs on the BackEnd droplet (146.190.116.175), bound to 127.0.0.1:8090, behind nginx (`/etc/nginx/sites-available/astra-api`, Let's Encrypt via certbot). Deploy: `backend/deploy/deploy-backend.sh`. Secrets live only on the droplet in `/etc/astra/api.env` (root, 0600).
- **Database** → the `astra` database and role on `moving_postgres` (JESLIFE-database droplet, 164.92.75.112), reached over TLS (`sslmode=require`). The schema is created on startup.
- CORS allows only the Worker origin. Health check: `GET /api/health` (also pings the DB).

## 4. Routes

| Path | Page | Data source |
|---|---|---|
| `/` | `CatalogHomePage` | `frontend/src/data/catalogData.ts` (mock) |
| `/kundali` | `KundaliGeneratorPage` | **Live backend** via `frontend/src/services/kundaliApiService.ts` |
| `/order` | `OrderIntakePage` | `AstraOrderContext` + `frontend/src/data/orderData.ts` |
| `/orders/tracking` | `OrderTrackingPage` | Context + mock milestones |
| `/report` | `ReportDeliveryPage` | `frontend/src/data/reportData.ts` (mock) |
| `*` | → redirect to `/` | |

## 5. Backend API (`/api`, `backend/internal/httpapi/router.go`)

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Liveness |
| GET | `/locations/search?q=&limit=` | City lookup with coordinates and timezone |
| POST | `/timezone/preview` | Converts local birth time to UTC/offset before generating |
| POST | `/kundali/generate` | Runs the full pipeline and saves the result |
| GET | `/kundali?userId=` | Lists saved charts |
| GET / PUT / DELETE | `/kundali/{id}` | Read / recalculate / delete |
| GET | `/kundali/{id}/charts` · `/dasha` · `/interpretations` | Slices of a saved payload |
| GET | `/kundali/{id}/transits?transitDate=YYYY-MM-DD` | Gochar for a given date |
| GET | `/kundali/{id}/download-pdf` | A4 PDF report (`internal/pdf`) |

Request schema: `BirthInput` in `backend/internal/engine/types.go`, validated in `internal/httpapi/validate.go` (422 errors in FastAPI's `detail` format). The options are ayanamsa `lahiri|raman|kp|faganBradley`, house system `wholeSign|equal|sripati|placidus`, nodes `mean|true` and chart style `north|south|east`. The frontend mirror lives in `frontend/src/types/kundaliTypes.ts`, and **the two must be changed together**.

## 6. Kundali calculation pipeline

`Orchestrator.Generate` (`backend/internal/engine/orchestrator.go`) runs these steps in order:

1. Timezone → UTC (`internal/geo/timezone.go`)
2. Time scales + Julian days (`internal/astro`)
3. Sidereal ayanamsa offset
4. Angles: Lagna/Asc, Desc, MC, IC (`lagna.go`)
5. 12 house cusps (`house.go`)
6. 9 grahas + Uranus/Neptune/Pluto (`planetary.go`)
7. 14 divisional charts D1–D60 (`divisional.go`)
8. 120-year Vimshottari dasha to pratyantardasha level (`dasha.go`, from the Moon's nakshatra)
9. Yogas + doshas
10. Shadbala + Ashtakavarga
11. Gochar transits
12. Interpretations, then saved to PostgreSQL (`kundali_records.payload`) with `engineVersion` (`1.0.0-jpl-de440s`)

Everything is wired up by hand in `backend/cmd/server/main.go`. There's no DI framework. The JSON payload is byte-for-byte compatible with the old Python engine: key order, rounding and string formats all match.

## 7. Conventions

- **camelCase in the API and frontend** (JSON keys, TS files and variables). Go code follows Go naming; SQL columns are snake_case.
- Frontend is organised by feature: `frontend/src/features/<feature>/view/{pages,components}/`. Shared code goes in `frontend/src/components/{layout,ui}`.
- Every page is wrapped in `<PageShell>` and calls `usePageMetadata({title, description})` for SEO.
- Backend layering: `httpapi` (HTTP only) → `engine.Orchestrator` → single-purpose calculation files in `internal/engine`. Constants live in `internal/engine/constants.go`. Astronomy is in `internal/astro`; time zones and places in `internal/geo`.
- Generated files aren't committed: `frontend/dist/` is gitignored. `de440s.bsp` **is** required at runtime and is baked into the Docker image. The data tables in `internal/astro` and `internal/geo/zones_gen.go` are generated by `backend/scripts/*.py`, which need Python + Skyfield. Those scripts are dev-only.

## 8. Known gaps / open decisions

- Report storefront (catalog, intake, tracking, report) has no backend: no orders table, payments or email/WhatsApp delivery.
- Docket references are random client-side strings (`AST-20261219-####`).
- No auth. Kundalis default to `userId = "guest-user"`, so every visitor sees the same saved list.
- The API host uses a free `sslip.io` name. Move it to your own domain (DNS A record → 146.190.116.175, `certbot --nginx -d <host>`, then update `frontend/.env.production`).
- Time-zone detection for manually typed coordinates depends on Nominatim. If that is down, the API asks the user to pick a place or a time zone rather than guessing.
- PDF uses Latin-only core fonts: non-Latin characters in names print as `?`.
- The frontend loads Google Fonts that are SIL OFL-1.1, not MIT/Apache.
- `/report` shows hard-coded sample charts and isn't yet linked to a generated kundali.
- Language selector stores the preference but no UI strings are translated yet.

## 9. Keeping this file current

Update this file in the same commit when you add or rename a route, an endpoint, a pipeline step, a dependency or a deploy setting, or when you close or open a gap in §8. Bump **Last reviewed**.
