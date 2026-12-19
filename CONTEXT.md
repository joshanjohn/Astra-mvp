# Astra MVP — Context

> What this product is, how it's built, and how it runs.
> Pair with [`DESIGN.md`](./DESIGN.md) (visual system) and [`KNOWLEDGE_MAP.md`](./docs/KNOWLEDGE_MAP.md) (where everything lives + Jyotish glossary).
>
> **Last reviewed:** 2026-12-19

---

## 1. Product in one paragraph

Astra is a Vedic Jyotish (Indian astrology) platform with two halves:

1. **A storefront for human-reviewed horoscope reports and consultations.** Catalog → birth-details intake → order tracking → report delivery. Right now this is a **front-end-only prototype running on mock data** (`frontend/src/data/*`). There's no payments, no order backend and no auth.
2. **A working Kundali (birth chart) engine.** A FastAPI backend that calculates real charts from NASA JPL ephemeris data, stores them in SQLite, and outputs vector PDFs via Typst. The `/kundali` page is the only part of the UI that talks to the backend.

Target market: India (₹ pricing, `en-IN` / `te-IN` / `hi-IN` languages, DPDP-compliance messaging, WhatsApp opt-in).

## 2. Tech stack

| Layer | Choice |
|---|---|
| Frontend | React 19, TypeScript ~5.7, Vite 6, React Router 7, Tailwind CSS 3.4 |
| State | One React context (`AstraOrderContext`) plus local component state. No Redux or query library |
| Backend | Python, FastAPI, Pydantic v2, Uvicorn |
| Astronomy | Skyfield + jplephem, reading `backend/data/de440s.bsp` (NASA JPL DE440s, ~32 MB) |
| Timezones | `timezonefinder` + `zoneinfo` (historical DST aware) |
| PDF | Typst (Python binding), A4 vector output |
| Storage | SQLite at `backend/data/astraKundali.db` (path can be overridden with `ASTRA_DB_PATH`) |
| Tests | pytest (`backend/tests/testKundaliEngine.py`) |
| Hosting | Render free tier, a single service (`render.yaml`) |

## 3. Running it

```bash
# Frontend (http://localhost:5173, proxies /api → 127.0.0.1:8000)
cd frontend
npm install
npm run dev

# Backend (http://127.0.0.1:8000, docs at /docs)
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# Tests
cd backend && pytest
```

**Production:** `render.yaml` builds the SPA (`npm run build` → `frontend/dist/`), installs the Python deps and starts Uvicorn. FastAPI then serves `frontend/dist/` itself (`/assets`, `/images`, plus an SPA fallback for every non-`/api` path). There's one origin, so CORS doesn't matter in prod. Health check: `GET /api/health`.

## 4. Routes

| Path | Page | Data source |
|---|---|---|
| `/` | `CatalogHomePage` | `frontend/src/data/catalogData.ts` (mock) |
| `/kundali` | `KundaliGeneratorPage` | **Live backend** via `frontend/src/services/kundaliApiService.ts` |
| `/order` | `OrderIntakePage` | `AstraOrderContext` + `frontend/src/data/orderData.ts` |
| `/orders/tracking` | `OrderTrackingPage` | Context + mock milestones |
| `/report` | `ReportDeliveryPage` | `frontend/src/data/reportData.ts` (mock) |
| `*` | → redirect to `/` | |

## 5. Backend API (`/api`, `controllers/kundaliController.py`)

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
| GET | `/kundali/{id}/download-pdf` | Typst-rendered A4 PDF |

Request schema: `BirthInputRequest` in `backend/models/kundaliModels.py`. The options are ayanamsa `lahiri|raman|kp|faganBradley`, house system `wholeSign|equal|sripati|placidus`, nodes `mean|true` and chart style `north|south|east`. The frontend mirror lives in `frontend/src/types/kundaliTypes.ts`, and **the two must be changed together**.

## 6. Kundali calculation pipeline

`KundaliOrchestratorService.generateKundali` runs these steps in order:

1. Timezone → UTC (`timezoneService`)
2. Skyfield time + Julian days (`ephemerisService`)
3. Sidereal ayanamsa offset
4. Angles: Lagna/Asc, Desc, MC, IC (`lagnaService`)
5. 12 house cusps (`houseService`)
6. 9 grahas + Uranus/Neptune/Pluto (`planetaryService`)
7. 14 divisional charts D1–D60 (`divisionalChartService`)
8. 120-year Vimshottari dasha to pratyantardasha level (`dashaService`, from the Moon's nakshatra)
9. Yogas + doshas
10. Shadbala + Ashtakavarga
11. Gochar transits
12. Interpretations, then saved to SQLite as `payloadJson` with `engineVersion` (`1.0.0-jpl-de440s`)

All services are plain classes wired up by hand in `backend/main.py:createApplication()`. There's no DI framework.

## 7. Conventions

- **camelCase everywhere, Python included** (files, functions, variables, DB columns). Keep to it.
- Frontend is organised by feature: `frontend/src/features/<feature>/view/{pages,components}/`. Shared code goes in `frontend/src/components/{layout,ui}`.
- Every page is wrapped in `<PageShell>` and calls `usePageMetadata({title, description})` for SEO.
- Backend layering: controller (HTTP only) → orchestrator → single-purpose services. Constants live in `backend/core/constants.py`.
- Generated files aren't committed: `frontend/dist/`, `*.db`, `.pytest_cache/` are gitignored. `de440s.bsp` **is** required at runtime (the engine raises an error if it's missing).

## 8. Known gaps / open decisions

- Report storefront (catalog, intake, tracking, report) has no backend: no orders table, payments or email/WhatsApp delivery.
- Docket references are random client-side strings (`AST-20261219-####`).
- No auth. Kundalis default to `userId = "guest-user"`, so every visitor sees the same saved list.
- CORS is `allow_origins=["*"]` with credentials. Tighten it before adding auth.
- Render free tier: the SQLite file is ephemeral, so saved charts are lost on redeploy or spin-down.
- `/report` shows hard-coded sample charts and isn't yet linked to a generated kundali.
- Language selector stores the preference but no UI strings are translated yet.

## 9. Keeping this file current

Update this file in the same commit when you add or rename a route, an endpoint, a pipeline step, a dependency or a deploy setting, or when you close or open a gap in §8. Bump **Last reviewed**.
