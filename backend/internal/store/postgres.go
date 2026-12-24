// Package store persists Kundali records in PostgreSQL.
package store

import (
	"context"
	"errors"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/joshanjohn/Astra-mvp/backend/internal/engine"
)

const schema = `
CREATE TABLE IF NOT EXISTS kundali_records (
    id             TEXT PRIMARY KEY,
    user_id        TEXT NOT NULL,
    full_name      TEXT NOT NULL,
    birth_date     TEXT NOT NULL,
    birth_time     TEXT NOT NULL,
    city           TEXT NOT NULL,
    country        TEXT NOT NULL,
    latitude       DOUBLE PRECISION NOT NULL,
    longitude      DOUBLE PRECISION NOT NULL,
    timezone_name  TEXT NOT NULL,
    utc_timestamp  TEXT NOT NULL,
    ayanamsa       TEXT NOT NULL,
    house_system   TEXT NOT NULL,
    node_type      TEXT NOT NULL,
    chart_style    TEXT NOT NULL,
    language       TEXT NOT NULL,
    engine_version TEXT NOT NULL,
    payload        JSON NOT NULL,
    created_at     TIMESTAMPTZ NOT NULL,
    updated_at     TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_kundali_user ON kundali_records (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_kundali_created ON kundali_records (created_at DESC);
CREATE TABLE IF NOT EXISTS freeastro_cache (
    key          TEXT PRIMARY KEY,
    endpoint     TEXT NOT NULL,
    content_type TEXT NOT NULL,
    body         BYTEA NOT NULL,
    created_at   TIMESTAMPTZ NOT NULL,
    expires_at   TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_freeastro_cache_expires ON freeastro_cache (expires_at);
DELETE FROM freeastro_cache WHERE expires_at < now();
`

type Postgres struct{ pool *pgxpool.Pool }

// Open connects, verifies the connection and creates the schema if needed.
func Open(ctx context.Context, databaseURL string) (*Postgres, error) {
	cfg, err := pgxpool.ParseConfig(databaseURL)
	if err != nil {
		return nil, err
	}
	cfg.MaxConns = 5
	pool, err := pgxpool.NewWithConfig(ctx, cfg)
	if err != nil {
		return nil, err
	}
	if _, err := pool.Exec(ctx, schema); err != nil {
		pool.Close()
		return nil, err
	}
	return &Postgres{pool: pool}, nil
}

func (p *Postgres) Close()                         { p.pool.Close() }
func (p *Postgres) Ping(ctx context.Context) error { return p.pool.Ping(ctx) }

func (p *Postgres) Save(ctx context.Context, r engine.Record) error {
	_, err := p.pool.Exec(ctx, `
INSERT INTO kundali_records (id, user_id, full_name, birth_date, birth_time, city, country,
    latitude, longitude, timezone_name, utc_timestamp, ayanamsa, house_system, node_type,
    chart_style, language, engine_version, payload, created_at, updated_at)
VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$19)
ON CONFLICT (id) DO UPDATE SET
    full_name = excluded.full_name, birth_date = excluded.birth_date, birth_time = excluded.birth_time,
    city = excluded.city, country = excluded.country, latitude = excluded.latitude,
    longitude = excluded.longitude, timezone_name = excluded.timezone_name,
    utc_timestamp = excluded.utc_timestamp, ayanamsa = excluded.ayanamsa,
    house_system = excluded.house_system, node_type = excluded.node_type,
    chart_style = excluded.chart_style, language = excluded.language,
    engine_version = excluded.engine_version, payload = excluded.payload,
    updated_at = excluded.updated_at`,
		r.ID, r.UserID, r.FullName, r.BirthDate, r.BirthTime, r.City, r.Country, r.Latitude,
		r.Longitude, r.TimezoneName, r.UTCTimestamp, r.Ayanamsa, r.HouseSystem, r.NodeType,
		r.ChartStyle, r.Language, r.EngineVersion, string(r.Payload), r.CreatedAt)
	return err
}

func (p *Postgres) Get(ctx context.Context, id string) ([]byte, error) {
	var payload string
	err := p.pool.QueryRow(ctx, `SELECT payload::text FROM kundali_records WHERE id = $1`, id).Scan(&payload)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return []byte(payload), nil
}

func (p *Postgres) Owner(ctx context.Context, id string) (string, error) {
	var owner string
	err := p.pool.QueryRow(ctx, `SELECT user_id FROM kundali_records WHERE id = $1`, id).Scan(&owner)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", nil
	}
	return owner, err
}

func (p *Postgres) List(ctx context.Context, userID string, limit int) ([]engine.Summary, error) {
	q := `SELECT id, user_id, full_name, birth_date, birth_time, city, country, ayanamsa,
       house_system, created_at, updated_at FROM kundali_records
       WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2`
	rows, err := p.pool.Query(ctx, q, userID, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []engine.Summary{}
	for rows.Next() {
		var s engine.Summary
		var created, updated time.Time
		if err := rows.Scan(&s.ID, &s.UserID, &s.FullName, &s.BirthDate, &s.BirthTime, &s.City,
			&s.Country, &s.Ayanamsa, &s.HouseSystem, &created, &updated); err != nil {
			return nil, err
		}
		s.CreatedAt, s.UpdatedAt = isoUTC(created), isoUTC(updated)
		out = append(out, s)
	}
	return out, rows.Err()
}

func (p *Postgres) Delete(ctx context.Context, id string) (bool, error) {
	tag, err := p.pool.Exec(ctx, `DELETE FROM kundali_records WHERE id = $1`, id)
	if err != nil {
		return false, err
	}
	return tag.RowsAffected() > 0, nil
}

func isoUTC(t time.Time) string {
	t = t.UTC()
	if t.Nanosecond()/1000 != 0 {
		return t.Format("2006-01-02T15:04:05.000000-07:00")
	}
	return t.Format("2006-01-02T15:04:05-07:00")
}

// GetCached returns an unexpired FreeAstroAPI response, if any.
func (p *Postgres) GetCached(ctx context.Context, key string) ([]byte, string, bool, error) {
	var body []byte
	var ct string
	err := p.pool.QueryRow(ctx,
		`SELECT body, content_type FROM freeastro_cache WHERE key = $1 AND expires_at > now()`, key).Scan(&body, &ct)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, "", false, nil
	}
	if err != nil {
		return nil, "", false, err
	}
	return body, ct, true, nil
}

// PutCached stores a FreeAstroAPI response and prunes expired rows now and then.
func (p *Postgres) PutCached(ctx context.Context, key, endpoint, contentType string, body []byte, expires time.Time) error {
	_, err := p.pool.Exec(ctx, `
INSERT INTO freeastro_cache (key, endpoint, content_type, body, created_at, expires_at)
VALUES ($1, $2, $3, $4, now(), $5)
ON CONFLICT (key) DO UPDATE SET body = excluded.body, content_type = excluded.content_type,
    created_at = excluded.created_at, expires_at = excluded.expires_at`,
		key, endpoint, contentType, body, expires)
	if err == nil && strings.HasPrefix(key, "0") { // roughly 1 write in 16
		_, _ = p.pool.Exec(ctx, `DELETE FROM freeastro_cache WHERE expires_at < now()`)
	}
	return err
}
