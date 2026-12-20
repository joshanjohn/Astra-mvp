# Third-party licenses — Astra API (Go backend)

Project rule: external dependencies must be MIT or Apache-2.0. Everything
compiled into the `astra-api` binary is listed below, from
`go version -m astra-api` for a linux/amd64 build.

## Direct dependencies

| Module | Version | License |
|---|---|---|
| github.com/gin-gonic/gin | v1.12.0 | MIT |
| github.com/jackc/pgx/v5 | v5.13.0 | MIT |
| github.com/go-pdf/fpdf | v0.9.0 | MIT |

## Indirect dependencies (pulled in by Gin and pgx)

| Module | License |
|---|---|
| github.com/gabriel-vasile/mimetype | MIT |
| github.com/gin-contrib/sse | MIT |
| github.com/go-playground/locales | MIT |
| github.com/go-playground/universal-translator | MIT |
| github.com/go-playground/validator/v10 | MIT |
| github.com/goccy/go-yaml | MIT |
| github.com/jackc/pgpassfile | MIT |
| github.com/jackc/pgservicefile | MIT |
| github.com/jackc/puddle/v2 | MIT |
| github.com/leodido/go-urn | MIT |
| github.com/mattn/go-isatty | MIT |
| github.com/pelletier/go-toml/v2 | MIT |
| github.com/quic-go/qpack | MIT |
| github.com/quic-go/quic-go | MIT |
| github.com/ugorji/go/codec | MIT |
| go.mongodb.org/mongo-driver/v2 (bson only) | Apache-2.0 |

## Exceptions: the Go project's own libraries (BSD-3-Clause)

These come from the Go language project and Google. Gin and pgx can't be built
without them, and no MIT/Apache-2.0 HTTP framework or Postgres driver avoids
them, because the Go standard library is itself BSD-3-Clause.

| Module | License |
|---|---|
| Go standard library (incl. embedded `time/tzdata`) | BSD-3-Clause |
| golang.org/x/crypto, x/net, x/sync, x/sys, x/text | BSD-3-Clause |
| google.golang.org/protobuf | BSD-3-Clause |

## Hosted service (not a code dependency)

All astrological calculations come from **FreeAstroAPI**
(https://api.freeastroapi.com), called over HTTPS with plain `net/http`. No
FreeAstroAPI SDK or other code is included, so it adds no software licence;
use of the service is governed by its terms (https://www.freeastroapi.com/terms).
The free plan allows 200 requests a day at 1 request a second, and its
documentation describes it as not intended for production workloads.

The request rate limiter (`internal/freeastro`) is written in-house rather
than using `golang.org/x/time/rate`, which is BSD-3-Clause.

`internal/freeastro/fakeapi/testdata` holds responses recorded from
FreeAstroAPI for fictitious birth data; it is used only by tests and is not
compiled into the server.

## Data shipped with the API

| Data | Source | License |
|---|---|---|
| IANA time zone rules (via Go's `time/tzdata`) | IANA tz database | Public domain |
| `internal/geo/zones_gen.go` (zone.tab coordinates) | IANA tz database `zone1970.tab`/`zone.tab` | Public domain |
| PDF core-font metrics (Helvetica) | Bundled in go-pdf/fpdf | MIT (fpdf); the fonts themselves are not embedded |

## What this rule changed compared with the Python backend

* **Time-zone lookup** no longer uses `timezonefinder`'s boundary data
  (ODbL-1.0). The API asks OpenStreetMap Nominatim for the birthplace's country, then
  chooses the nearest IANA zone in that country from `zone.tab` (public domain).
  Single-zone countries (India, UK, Japan…) resolve exactly. In
  multi-zone countries, a place near a zone border can resolve to the
  neighbouring zone. Users can always set `timezoneOverride`.
* **PDF** is drawn with go-pdf/fpdf and the PDF core fonts instead of Typst
  with OFL fonts. Core fonts are Latin-only, so the cover's Devanagari invocation is
  printed transliterated ("|| Om Shri Ganeshaya Namah ||"). Any other
  non-Latin characters in names show as "?" in the PDF only; the web app is
  unaffected.
* **Container image** is `scratch`: no distribution packages. The host's CA
  bundle is mounted read-only at runtime rather than shipped in the image.

## Frontend (for reference)

Runtime npm dependencies (`react`, `react-dom`, `react-router`, and their
dependencies) are all MIT. Some build-only tools pull in ISC, BSD-3-Clause and
CC-BY-4.0 packages (`picocolors`, `source-map-js`, `caniuse-lite`, …). None of
them ship in the built site.
`frontend/index.html` loads Google Fonts at runtime: Material Symbols
(Apache-2.0), plus Cormorant Garamond, Crimson Pro, Plus Jakarta Sans,
Tiro Devanagari Sanskrit and Yatra One, which are SIL OFL-1.1.
