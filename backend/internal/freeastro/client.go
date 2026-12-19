// Package freeastro is a small client for the hosted FreeAstroAPI
// (https://api.freeastroapi.com). It is the app's only source of astrological
// calculations.
//
// Calls go through three guards that protect the shared free-plan quota
// (200 requests a day, 1 per second): a response cache, a per-caller daily
// limit and a process-wide rate limiter that also latches once the daily
// quota is exhausted. The API key is only ever sent in the x-api-key header.
package freeastro

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"time"
)

// DefaultBaseURL is the production API host.
const DefaultBaseURL = "https://api.freeastroapi.com"

var (
	// ErrQuotaExhausted means the daily plan quota (or this caller's share
	// of it) is used up until the next UTC day.
	ErrQuotaExhausted = errors.New("daily astrology calculation limit reached")
	// ErrBusy means the request queue is too long to wait for a slot.
	ErrBusy = errors.New("astrology service is busy")
	// ErrNotConfigured means no API key was provided.
	ErrNotConfigured = errors.New("astrology service is not configured")
)

// UpstreamError is a non-2xx answer from FreeAstroAPI (other than 429).
type UpstreamError struct {
	Status int
	Detail string
}

func (e *UpstreamError) Error() string {
	return fmt.Sprintf("FreeAstroAPI returned %d: %s", e.Status, e.Detail)
}

// TTL selects how long a successful response is cached.
type TTL int

const (
	// TTLNatal is for results that depend only on birth data.
	TTLNatal TTL = iota
	// TTLDaily is for results tied to a calendar date or "today".
	TTLDaily
	// TTLNone disables caching.
	TTLNone
)

func (t TTL) expiry(now time.Time) time.Time {
	switch t {
	case TTLNatal:
		return now.Add(90 * 24 * time.Hour)
	case TTLDaily:
		y, m, d := now.UTC().Date()
		return time.Date(y, m, d, 0, 0, 0, 0, time.UTC).Add(48 * time.Hour)
	}
	return now
}

// Cache stores raw responses by request key.
type Cache interface {
	GetCached(ctx context.Context, key string) (body []byte, contentType string, ok bool, err error)
	PutCached(ctx context.Context, key, endpoint, contentType string, body []byte, expires time.Time) error
}

// Request describes one API call. Body is JSON-encoded; maps marshal with
// sorted keys, which keeps cache keys stable.
type Request struct {
	Method string
	Path   string
	Query  url.Values
	Body   any
	TTL    TTL
}

// Result is a successful response.
type Result struct {
	Body        []byte
	ContentType string
	Cached      bool
}

// Client calls FreeAstroAPI.
type Client struct {
	BaseURL string
	APIKey  string
	HTTP    *http.Client
	Cache   Cache // optional
	Limiter *Limiter
	Guard   *CallerGuard // optional
	Now     func() time.Time
}

// New builds a client with the default limiter (1 call / 1.05 s, 15 s queue)
// and a per-caller guard of perCaller uncached calls a day (0 disables it).
func New(baseURL, apiKey string, cache Cache, perCaller int) *Client {
	if baseURL == "" {
		baseURL = DefaultBaseURL
	}
	c := &Client{
		BaseURL: strings.TrimRight(baseURL, "/"),
		APIKey:  apiKey,
		HTTP:    &http.Client{Timeout: 60 * time.Second},
		Cache:   cache,
		Limiter: NewLimiter(1050*time.Millisecond, 15*time.Second),
		Now:     time.Now,
	}
	if perCaller > 0 {
		c.Guard = NewCallerGuard(perCaller)
	}
	return c
}

// Configured reports whether an API key is set.
func (c *Client) Configured() bool { return c != nil && c.APIKey != "" }

// QuotaRemaining is the last x-ratelimit-remaining value seen, or -1.
func (c *Client) QuotaRemaining() int { return c.Limiter.Remaining() }

func (r Request) target() string {
	p := r.Path
	if len(r.Query) > 0 {
		p += "?" + r.Query.Encode()
	}
	return p
}

// Key is the cache and idempotency key for a request.
func Key(r Request, body []byte) string {
	h := sha256.New()
	h.Write([]byte(strings.ToUpper(r.Method) + " " + r.target() + "\n"))
	h.Write(body)
	return hex.EncodeToString(h.Sum(nil))
}

// Do performs the request, serving it from the cache when possible.
func (c *Client) Do(ctx context.Context, r Request) (Result, error) {
	if !c.Configured() {
		return Result{}, ErrNotConfigured
	}
	var body []byte
	if r.Body != nil {
		b, err := json.Marshal(r.Body)
		if err != nil {
			return Result{}, err
		}
		body = b
	}
	key := Key(r, body)
	if c.Cache != nil && r.TTL != TTLNone {
		if cached, ct, ok, err := c.Cache.GetCached(ctx, key); err == nil && ok {
			return Result{Body: cached, ContentType: ct, Cached: true}, nil
		} else if err != nil {
			log.Printf("freeastro cache read: %v", err)
		}
	}
	if c.Guard != nil {
		if err := c.Guard.Take(ctx, c.Now()); err != nil {
			return Result{}, err
		}
	}
	if err := c.Limiter.Wait(ctx); err != nil {
		return Result{}, err
	}
	res, err := c.send(ctx, r, body, key)
	if err != nil {
		return Result{}, err
	}
	if c.Cache != nil && r.TTL != TTLNone {
		now := c.Now()
		if err := c.Cache.PutCached(ctx, key, r.Path, res.ContentType, res.Body, r.TTL.expiry(now)); err != nil {
			log.Printf("freeastro cache write: %v", err)
		}
	}
	return res, nil
}

// DoJSON performs the request and decodes the JSON body into out.
func (c *Client) DoJSON(ctx context.Context, r Request, out any) (cached bool, err error) {
	res, err := c.Do(ctx, r)
	if err != nil {
		return false, err
	}
	if err := json.Unmarshal(res.Body, out); err != nil {
		return false, fmt.Errorf("decode FreeAstroAPI %s response: %w", r.Path, err)
	}
	return res.Cached, nil
}

func (c *Client) send(ctx context.Context, r Request, body []byte, key string) (Result, error) {
	var rdr io.Reader
	if body != nil {
		rdr = bytes.NewReader(body)
	}
	req, err := http.NewRequestWithContext(ctx, strings.ToUpper(r.Method), c.BaseURL+r.target(), rdr)
	if err != nil {
		return Result{}, err
	}
	req.Header.Set("x-api-key", c.APIKey)
	req.Header.Set("Accept", "application/json, image/svg+xml")
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	if req.Method == http.MethodPost {
		// Same request → same key: safe retries, and replays within ~24 h
		// do not consume quota.
		req.Header.Set("Idempotency-Key", key)
	}
	start := c.Now()
	resp, err := c.HTTP.Do(req)
	if err != nil {
		return Result{}, &UpstreamError{Status: http.StatusBadGateway, Detail: "could not reach FreeAstroAPI"}
	}
	defer resp.Body.Close()
	data, err := io.ReadAll(io.LimitReader(resp.Body, 16<<20))
	if err != nil {
		return Result{}, &UpstreamError{Status: http.StatusBadGateway, Detail: "incomplete FreeAstroAPI response"}
	}
	log.Printf("freeastro %s %s %d %s", req.Method, r.Path, resp.StatusCode, c.Now().Sub(start).Round(time.Millisecond))
	if v := resp.Header.Get("x-ratelimit-remaining"); v != "" {
		if n, err := strconv.Atoi(strings.TrimSpace(v)); err == nil {
			c.Limiter.ObserveRemaining(n, c.Now())
		}
	}
	if resp.StatusCode == http.StatusTooManyRequests {
		c.Limiter.Exhaust(c.Now())
		return Result{}, ErrQuotaExhausted
	}
	if resp.StatusCode < 200 || resp.StatusCode > 299 {
		return Result{}, &UpstreamError{Status: resp.StatusCode, Detail: errorDetail(data, resp.Status)}
	}
	return Result{Body: data, ContentType: resp.Header.Get("Content-Type")}, nil
}

// errorDetail pulls a readable message out of an error body.
func errorDetail(data []byte, fallback string) string {
	var m map[string]any
	if json.Unmarshal(data, &m) == nil {
		for _, k := range []string{"detail", "message", "error"} {
			switch v := m[k].(type) {
			case string:
				return v
			case map[string]any:
				if s, ok := v["message"].(string); ok {
					return s
				}
			case []any:
				var parts []string
				for _, it := range v {
					if im, ok := it.(map[string]any); ok {
						if s, ok := im["msg"].(string); ok {
							parts = append(parts, s)
						}
					}
				}
				if len(parts) > 0 {
					return strings.Join(parts, "; ")
				}
			}
		}
	}
	return fallback
}
