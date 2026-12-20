// Package fakeapi is a test double for FreeAstroAPI. It replays responses
// recorded from the live API (birth data in the fixtures is fictitious).
// Only tests import it.
package fakeapi

import (
	"embed"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"strconv"
	"sync"
)

//go:embed testdata
var fixtures embed.FS

// Key is the API key the fake accepts.
const Key = "test-key"

var routes = map[string]string{
	"/api/v2/vedic/calculate":                   "calculate.json",
	"/api/v2/vedic/chart":                       "chart.json",
	"/api/v1/vedic/dasha/insights":              "dasha_insights.json",
	"/api/v2/vedic/horoscope/daily/personal":    "daily_personal.json",
	"/api/v2/vedic/kp":                          "kp.json",
	"/api/v2/vedic/gochar/timeline":             "gochar.json",
	"/api/v2/vedic/visual/chart":                "visual.svg",
	"/api/v2/vedic/match":                       "match.json",
	"/api/v2/vedic/compatibility":               "compat.json",
	"/api/v2/vedic/panchang":                    "panchang.json",
	"/api/v2/vedic/qa":                          "qa.json",
	"/api/v2/vedic/muhurat/search":              "muhurat.json",
	"/api/v2/vedic/muhurat/personalized-search": "muhurat_personal.json",
	"/api/v2/vedic/horoscope/daily/bulk":        "daily_bulk.json",
}

// Call is one request the fake received.
type Call struct {
	Method, Path, RawQuery string
	Body                   map[string]any
}

// Server is a running fake.
type Server struct {
	*httptest.Server
	mu    sync.Mutex
	calls []Call
	// Remaining is sent as x-ratelimit-remaining (decremented per call).
	Remaining int
	// Status, when non-zero, is returned instead of a fixture.
	Status int
	// StatusCalls, when positive, limits Status to that many calls.
	StatusCalls int
}

// New starts a fake API server; call Close when done.
func New() *Server {
	f := &Server{Remaining: 200}
	f.Server = httptest.NewServer(http.HandlerFunc(f.handle))
	return f
}

func (f *Server) handle(w http.ResponseWriter, r *http.Request) {
	raw, _ := io.ReadAll(r.Body)
	var body map[string]any
	_ = json.Unmarshal(raw, &body)
	f.mu.Lock()
	f.calls = append(f.calls, Call{Method: r.Method, Path: r.URL.Path, RawQuery: r.URL.RawQuery, Body: body})
	f.Remaining--
	remaining, status := f.Remaining, f.Status
	if status != 0 && f.StatusCalls > 0 {
		f.StatusCalls--
		if f.StatusCalls == 0 {
			f.Status = 0
		}
	}
	f.mu.Unlock()

	w.Header().Set("x-ratelimit-limit", "200")
	w.Header().Set("x-ratelimit-remaining", strconv.Itoa(max(remaining, 0)))
	if r.Header.Get("x-api-key") != Key {
		w.WriteHeader(http.StatusUnauthorized)
		_, _ = w.Write([]byte(`{"detail":"Invalid API key"}`))
		return
	}
	if status != 0 {
		w.WriteHeader(status)
		_, _ = w.Write([]byte(`{"detail":"forced failure"}`))
		return
	}
	name, ok := routes[r.URL.Path]
	if !ok {
		w.WriteHeader(http.StatusNotFound)
		_, _ = w.Write([]byte(`{"detail":"Not Found"}`))
		return
	}
	data, err := fixtures.ReadFile("testdata/" + name)
	if err != nil {
		w.WriteHeader(http.StatusInternalServerError)
		return
	}
	if name == "visual.svg" {
		w.Header().Set("Content-Type", "image/svg+xml")
	} else {
		w.Header().Set("Content-Type", "application/json")
	}
	_, _ = w.Write(data)
}

// Calls returns a copy of the requests received so far.
func (f *Server) Calls() []Call {
	f.mu.Lock()
	defer f.mu.Unlock()
	return append([]Call(nil), f.calls...)
}

// Fixture returns a recorded response by file name.
func Fixture(name string) []byte {
	b, _ := fixtures.ReadFile("testdata/" + name)
	return b
}
