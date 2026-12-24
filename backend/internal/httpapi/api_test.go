package httpapi

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"sort"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/gin-gonic/gin"

	"github.com/joshanjohn/Astra-mvp/backend/internal/engine"
	"github.com/joshanjohn/Astra-mvp/backend/internal/freeastro"
	"github.com/joshanjohn/Astra-mvp/backend/internal/freeastro/fakeapi"
	"github.com/joshanjohn/Astra-mvp/backend/internal/geo"
	"github.com/joshanjohn/Astra-mvp/backend/internal/pdf"
)

type memStore struct {
	mu   sync.Mutex
	recs map[string]engine.Record
}

func (m *memStore) Save(_ context.Context, r engine.Record) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	if old, ok := m.recs[r.ID]; ok {
		r.CreatedAt, r.UserID = old.CreatedAt, old.UserID
	}
	m.recs[r.ID] = r
	return nil
}
func (m *memStore) Get(_ context.Context, id string) ([]byte, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	if r, ok := m.recs[id]; ok {
		return r.Payload, nil
	}
	return nil, nil
}
func (m *memStore) Owner(_ context.Context, id string) (string, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	return m.recs[id].UserID, nil
}
func (m *memStore) List(_ context.Context, userID string, limit int) ([]engine.Summary, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	out := []engine.Summary{}
	for _, r := range m.recs {
		if r.UserID == userID {
			out = append(out, engine.Summary{ID: r.ID, UserID: r.UserID, FullName: r.FullName})
		}
	}
	sort.Slice(out, func(i, j int) bool { return out[i].ID < out[j].ID })
	if len(out) > limit {
		out = out[:limit]
	}
	return out, nil
}
func (m *memStore) Delete(_ context.Context, id string) (bool, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	_, ok := m.recs[id]
	delete(m.recs, id)
	return ok, nil
}

type countries struct{}

func (countries) CountryCode(context.Context, float64, float64) (string, error) { return "in", nil }

func newTestServer(t *testing.T) http.Handler {
	h, _ := newTestServerWithFake(t)
	return h
}

func newTestServerWithFake(t *testing.T) (http.Handler, *fakeapi.Server) {
	return newTestServerFor(t, nil)
}

type testCache struct {
	mu   sync.Mutex
	data map[string][]byte
}

func (m *testCache) GetCached(_ context.Context, key string) ([]byte, string, bool, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	b, ok := m.data[key]
	return b, "application/json", ok, nil
}

func (m *testCache) PutCached(_ context.Context, key, _, _ string, body []byte, _ time.Time) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.data[key] = body
	return nil
}

func newTestServerWithCache(t *testing.T) (http.Handler, *fakeapi.Server) {
	return newTestServerFor(t, &testCache{data: map[string][]byte{}})
}

func newTestServerFor(t *testing.T, cache freeastro.Cache) (http.Handler, *fakeapi.Server) {
	t.Helper()
	gin.SetMode(gin.TestMode)
	f := fakeapi.New()
	t.Cleanup(f.Close)
	astroClient := freeastro.New(f.URL, fakeapi.Key, nil, 0)
	if cache != nil {
		astroClient.Cache = cache
	}
	astroClient.Limiter = freeastro.NewLimiter(time.Millisecond, time.Second)
	tz := geo.NewTimezoneService(countries{})
	s := &Server{
		Orchestrator: &engine.Orchestrator{Astro: astroClient, Timezone: tz,
			Store: &memStore{recs: map[string]engine.Record{}}, Now: time.Now},
		Astro:     astroClient,
		Locations: geo.NewLocationService(nil), Timezone: tz, RenderPDF: pdf.Render,
		AllowedOrigins: []string{"https://astra-mvp.example.workers.dev"},
	}
	return s.Router(), f
}

const visitorA, visitorB = "visitor-a-0123456789abcdef0123456789", "visitor-b-0123456789abcdef0123456789"

func do(t *testing.T, h http.Handler, method, path string, body any) *httptest.ResponseRecorder {
	t.Helper()
	return doAs(t, h, visitorA, method, path, body)
}

func doAs(t *testing.T, h http.Handler, visitor, method, path string, body any) *httptest.ResponseRecorder {
	t.Helper()
	var r *http.Request
	if body != nil {
		b, _ := json.Marshal(body)
		r = httptest.NewRequest(method, path, bytes.NewReader(b))
		r.Header.Set("Content-Type", "application/json")
	} else {
		r = httptest.NewRequest(method, path, nil)
	}
	if visitor != "" {
		r.Header.Set(visitorHeader, visitor)
	}
	w := httptest.NewRecorder()
	h.ServeHTTP(w, r)
	return w
}

func birthPayload() map[string]any {
	return map[string]any{
		"userId": "joshan", "fullName": "Aarav Sharma", "gender": "Male", "birthDate": "1994-08-19", "birthTime": "14:35",
		"country": "India", "state": "Telangana", "city": "Hyderabad", "latitude": 17.3850, "longitude": 78.4867,
		"ayanamsa": "lahiri", "chartStyle": "south", "houseSystem": "wholeSign", "nodeType": "true", "language": "en-IN",
	}
}

func TestFullKundaliFlow(t *testing.T) {
	h := newTestServer(t)
	if w := do(t, h, "GET", "/api/health", nil); w.Code != 200 || !strings.Contains(w.Body.String(), `"status":"ok"`) {
		t.Fatalf("health %d %s", w.Code, w.Body)
	}
	w := do(t, h, "POST", "/api/kundali/generate", birthPayload())
	if w.Code != 200 {
		t.Fatalf("generate %d %s", w.Code, w.Body)
	}
	var k engine.Kundali
	if err := json.Unmarshal(w.Body.Bytes(), &k); err != nil {
		t.Fatal(err)
	}
	id := k.Metadata.ID
	if len(k.Planets) != 9 || k.Ashtakavarga.TotalSarvashtakavargaBindus != 337 || len(k.DivisionalCharts) != 17 ||
		k.TimezoneConversion.UtcIso != "1994-08-19T09:05:00+00:00" || len(k.Transits.Planets) != 9 {
		t.Fatalf("payload looks wrong: %d planets, SAV %d", len(k.Planets), k.Ashtakavarga.TotalSarvashtakavargaBindus)
	}
	for _, s := range k.Shadbala.Planets {
		if s.TotalVirupas <= 0 {
			t.Errorf("shadbala %+v", s)
		}
	}
	if strings.Contains(w.Body.String(), `"midheaven"`) || strings.Contains(w.Body.String(), `"julianDayUt"`) {
		t.Error("fields the API does not supply should be omitted")
	}

	if w := do(t, h, "GET", "/api/kundali/"+id+"/transits?transitDate=2026-12-19", nil); w.Code != 200 || !strings.Contains(w.Body.String(), `"transitDate":"2026-12-19"`) {
		t.Fatalf("transits %d %s", w.Code, w.Body)
	}
	for _, sub := range []string{"", "/charts", "/dasha", "/interpretations"} {
		if w := do(t, h, "GET", "/api/kundali/"+id+sub, nil); w.Code != 200 {
			t.Errorf("GET %s: %d", sub, w.Code)
		}
	}
	w = do(t, h, "GET", "/api/kundali/"+id+"/download-pdf", nil)
	if w.Code != 200 || w.Header().Get("Content-Type") != "application/pdf" || !bytes.HasPrefix(w.Body.Bytes(), []byte("%PDF-")) || w.Body.Len() < 20000 {
		t.Fatalf("pdf %d %s %d bytes", w.Code, w.Header().Get("Content-Type"), w.Body.Len())
	}
	if cd := w.Header().Get("Content-Disposition"); cd != `attachment; filename="Aarav-Sharma-Kundali-Report.pdf"` {
		t.Errorf("content-disposition %q", cd)
	}

	if w := do(t, h, "GET", "/api/kundali", nil); w.Code != 200 || !strings.Contains(w.Body.String(), id) {
		t.Fatalf("list %d %s", w.Code, w.Body)
	}
	upd := birthPayload()
	upd["ayanamsa"] = "kp"
	if w := do(t, h, "PUT", "/api/kundali/"+id, upd); w.Code != 200 || !strings.Contains(w.Body.String(), `"ayanamsa":"kp"`) {
		t.Fatalf("update %d", w.Code)
	}
	if w := do(t, h, "DELETE", "/api/kundali/"+id, nil); w.Code != 200 || w.Body.String() != `{"deleted":true}` {
		t.Fatalf("delete %d %s", w.Code, w.Body)
	}
	if w := do(t, h, "GET", "/api/kundali/"+id, nil); w.Code != 404 || !strings.Contains(w.Body.String(), "Kundali record not found.") {
		t.Fatalf("after delete %d %s", w.Code, w.Body)
	}
}

// Walks the router itself, so a chart route added without the guard fails here.
func TestChartsArePrivateToTheirVisitor(t *testing.T) {
	h := newTestServer(t)
	w := do(t, h, "POST", "/api/kundali/generate", birthPayload())
	if w.Code != 200 {
		t.Fatalf("generate %d %s", w.Code, w.Body)
	}
	if strings.Contains(w.Body.String(), visitorA) {
		t.Error("the visitor key must not be returned")
	}
	var k engine.Kundali
	_ = json.Unmarshal(w.Body.Bytes(), &k)
	id, checked := k.Metadata.ID, 0
	for _, rt := range h.(*gin.Engine).Routes() {
		if !strings.HasPrefix(rt.Path, "/api/kundali") {
			continue
		}
		path := strings.Replace(rt.Path, ":id", id, 1)
		if w := doAs(t, h, "", rt.Method, path, birthPayload()); w.Code != 401 {
			t.Errorf("%s %s without a key: %d", rt.Method, rt.Path, w.Code)
		}
		if strings.Contains(rt.Path, ":id") {
			if w := doAs(t, h, visitorB, rt.Method, path, birthPayload()); w.Code != 404 || strings.Contains(w.Body.String(), "Aarav") {
				t.Errorf("%s %s as another visitor: %d", rt.Method, rt.Path, w.Code)
			}
			checked++
		}
	}
	if checked < 12 {
		t.Errorf("only %d chart routes checked", checked)
	}
	for _, q := range []string{"", "?userId=joshan", "?userId=" + k.Metadata.UserID} {
		if w := doAs(t, h, visitorB, "GET", "/api/kundali"+q, nil); w.Code != 200 || w.Body.String() != "[]" {
			t.Errorf("list%s as another visitor: %d %s", q, w.Code, w.Body)
		}
	}
	if w := do(t, h, "GET", "/api/kundali/"+id, nil); w.Code != 200 {
		t.Errorf("owner lost the chart: %d", w.Code)
	}
}

func TestValidationAndErrors(t *testing.T) {
	h := newTestServer(t)
	bad := birthPayload()
	bad["birthDate"] = "19-08-1994"
	bad["latitude"] = 123.0
	bad["ayanamsa"] = "foo"
	delete(bad, "fullName")
	w := do(t, h, "POST", "/api/kundali/generate", bad)
	if w.Code != 422 {
		t.Fatalf("expected 422, got %d", w.Code)
	}
	var body struct {
		Detail []fieldError `json:"detail"`
	}
	_ = json.Unmarshal(w.Body.Bytes(), &body)
	fields := map[string]bool{}
	for _, e := range body.Detail {
		fields[e.Loc[1]] = true
	}
	for _, f := range []string{"birthDate", "latitude", "ayanamsa", "fullName"} {
		if !fields[f] {
			t.Errorf("no error reported for %s: %s", f, w.Body)
		}
	}
	gap := birthPayload()
	gap["birthDate"], gap["birthTime"], gap["timezoneOverride"] = "2023-03-12", "02:30", "America/New_York"
	if w := do(t, h, "POST", "/api/kundali/generate", gap); w.Code != 400 || !strings.Contains(w.Body.String(), "DST clock jump") {
		t.Fatalf("dst gap %d %s", w.Code, w.Body)
	}
	if w := do(t, h, "GET", "/api/locations/search?q=hyd&limit=99", nil); w.Code != 422 {
		t.Errorf("limit validation %d", w.Code)
	}
	if w := do(t, h, "GET", "/api/locations/search?q=hyd", nil); w.Code != 200 || !strings.Contains(w.Body.String(), "Hyderabad") {
		t.Errorf("search %d %s", w.Code, w.Body)
	}
	if w := do(t, h, "POST", "/api/timezone/preview", map[string]any{"birthDate": "1994-08-19", "birthTime": "14:35", "latitude": 17.385, "longitude": 78.4867}); w.Code != 200 || !strings.Contains(w.Body.String(), `"utcOffsetLabel":"UTC+05:30"`) {
		t.Errorf("preview %d %s", w.Code, w.Body)
	}
}

func TestCORS(t *testing.T) {
	h := newTestServer(t)
	r := httptest.NewRequest("OPTIONS", "/api/kundali/generate", nil)
	r.Header.Set("Origin", "https://astra-mvp.example.workers.dev")
	r.Header.Set("Access-Control-Request-Method", "POST")
	r.Header.Set("Access-Control-Request-Headers", "content-type")
	w := httptest.NewRecorder()
	h.ServeHTTP(w, r)
	if w.Code != 200 || w.Header().Get("Access-Control-Allow-Origin") != "https://astra-mvp.example.workers.dev" {
		t.Fatalf("preflight %d %v", w.Code, w.Header())
	}
	r = httptest.NewRequest("GET", "/api/health", nil)
	r.Header.Set("Origin", "https://evil.example")
	w = httptest.NewRecorder()
	h.ServeHTTP(w, r)
	if w.Header().Get("Access-Control-Allow-Origin") != "" {
		t.Fatal("unlisted origin was allowed")
	}
}

func TestKundaliLinkedFeatures(t *testing.T) {
	h, f := newTestServerWithFake(t)
	w := do(t, h, "POST", "/api/kundali/generate", birthPayload())
	if w.Code != 200 {
		t.Fatalf("generate %d %s", w.Code, w.Body)
	}
	var k engine.Kundali
	_ = json.Unmarshal(w.Body.Bytes(), &k)
	id := k.Metadata.ID
	cases := [][2]string{
		{"/dasha-insights", "/api/v1/vedic/dasha/insights"},
		{"/daily?date=2026-12-20", "/api/v2/vedic/horoscope/daily/personal"},
		{"/kp", "/api/v2/vedic/kp"},
		{"/gochar?start=2026-12-01&end=2026-12-31", "/api/v2/vedic/gochar/timeline"},
	}
	for _, tc := range cases {
		sub, upstream := tc[0], tc[1]
		before := len(f.Calls())
		w := do(t, h, "GET", "/api/kundali/"+id+sub, nil)
		if w.Code != 200 || !strings.HasPrefix(w.Body.String(), `{"cached":false,"data":{`) {
			t.Fatalf("%s: %d %.200s", sub, w.Code, w.Body)
		}
		calls := f.Calls()
		if len(calls) != before+1 || calls[len(calls)-1].Path != upstream {
			t.Fatalf("%s: upstream %+v", sub, calls[len(calls)-1])
		}
		if body := calls[len(calls)-1].Body; body["tz_str"] != "Asia/Kolkata" || body["year"] != 1994.0 {
			t.Fatalf("%s: birth fields %v", sub, body)
		}
	}
	last := f.Calls()
	if b := last[len(last)-1].Body; b["range_end"] != "2026-12-31" {
		t.Fatalf("gochar range %v", b)
	}
	if w := do(t, h, "GET", "/api/kundali/"+id+"/gochar?start=2026-12-01&end=2027-02-01", nil); w.Code != 400 {
		t.Fatalf("long gochar range %d", w.Code)
	}
	if w := do(t, h, "GET", "/api/kundali/"+id+"/daily?date=bad", nil); w.Code != 400 {
		t.Fatalf("bad date %d", w.Code)
	}
	w = do(t, h, "GET", "/api/kundali/"+id+"/visual-chart?division=D9&style=south", nil)
	if w.Code != 200 || !strings.HasPrefix(w.Header().Get("Content-Type"), "image/svg+xml") || !strings.Contains(w.Body.String(), "<svg") ||
		w.Header().Get("X-Content-Type-Options") != "nosniff" {
		t.Fatalf("visual %d %v", w.Code, w.Header())
	}
	calls := f.Calls()
	if b := calls[len(calls)-1].Body; b["chart_style"] != "south_indian" || b["divisions"].([]any)[0] != 9.0 {
		t.Fatalf("visual request %v", b)
	}
	if w := do(t, h, "GET", "/api/kundali/"+id+"/visual-chart?division=D6", nil); w.Code != 400 {
		t.Fatalf("bad division %d", w.Code)
	}
	if w := do(t, h, "GET", "/api/kundali/knd-missing/kp", nil); w.Code != 404 {
		t.Fatalf("missing record %d", w.Code)
	}
}

func TestStandaloneTools(t *testing.T) {
	h, f := newTestServerWithFake(t)
	person := func(date string) map[string]any {
		return map[string]any{"name": "A", "birthDate": date, "birthTime": "10:30", "latitude": 28.6139, "longitude": 77.209}
	}
	last := func() fakeapi.Call { c := f.Calls(); return c[len(c)-1] }

	if w := do(t, h, "POST", "/api/vedic/match", map[string]any{"person1": person("1990-05-15"), "person2": person("1993-08-21")}); w.Code != 200 || !strings.Contains(w.Body.String(), `"ashtakoota"`) {
		t.Fatalf("match %d %.200s", w.Code, w.Body)
	}
	if b := last().Body; b["person1"].(map[string]any)["tz_str"] != "Asia/Kolkata" || b["person1"].(map[string]any)["label"] != "A" {
		t.Fatalf("match body %v", b)
	}
	w := do(t, h, "POST", "/api/vedic/match", map[string]any{"person1": map[string]any{"birthDate": "x"}})
	if w.Code != 422 || !strings.Contains(w.Body.String(), `"loc":["body","person1","birthDate"]`) || !strings.Contains(w.Body.String(), `"loc":["body","person2"]`) {
		t.Fatalf("match validation %d %s", w.Code, w.Body)
	}

	if w := do(t, h, "POST", "/api/vedic/compatibility", map[string]any{
		"person1": map[string]any{"nakshatra": 22, "pada": 2}, "person2": map[string]any{"nakshatra": 13, "pada": 3}}); w.Code != 200 {
		t.Fatalf("compat %d %s", w.Code, w.Body)
	}
	if m := last().Body["person1_moon"].(map[string]any); m["moon_sign"] != 10.0 || m["moon_nakshatra"] != 22.0 {
		t.Fatalf("compat moon %v", m)
	}

	if w := do(t, h, "POST", "/api/vedic/panchang", map[string]any{"date": "2026-12-19", "latitude": 17.385, "longitude": 78.4867, "language": "hi"}); w.Code != 200 {
		t.Fatalf("panchang %d %s", w.Code, w.Body)
	}
	if b := last().Body; b["lang"] != "hi" || b["hour"] != 12.0 || b["tz_str"] != "Asia/Kolkata" {
		t.Fatalf("panchang body %v", b)
	}

	if w := do(t, h, "POST", "/api/vedic/qa", map[string]any{"question": "chaughadia", "date": "2026-12-19", "time": "10:30", "latitude": 17.385, "longitude": 78.4867}); w.Code != 200 {
		t.Fatalf("qa %d %s", w.Code, w.Body)
	}
	if w := do(t, h, "POST", "/api/vedic/qa", map[string]any{"question": "lottery", "date": "2026-12-19", "latitude": 17.385, "longitude": 78.4867}); w.Code != 422 {
		t.Fatalf("qa validation %d", w.Code)
	}

	muhurat := map[string]any{"purpose": "griha_pravesh", "startDate": "2027-01-01", "endDate": "2027-01-31", "latitude": 17.385, "longitude": 78.4867}
	if w := do(t, h, "POST", "/api/vedic/muhurat", muhurat); w.Code != 200 || last().Path != "/api/v2/vedic/muhurat/search" {
		t.Fatalf("muhurat %d %s", w.Code, w.Body)
	}
	muhurat["subject"] = person("1990-05-17")
	if w := do(t, h, "POST", "/api/vedic/muhurat", muhurat); w.Code != 200 || last().Path != "/api/v2/vedic/muhurat/personalized-search" {
		t.Fatalf("personal muhurat %d %s", w.Code, w.Body)
	}
	muhurat["endDate"] = "2027-03-01"
	if w := do(t, h, "POST", "/api/vedic/muhurat", muhurat); w.Code != 400 {
		t.Fatalf("long range %d", w.Code)
	}

	before := len(f.Calls())
	if w := do(t, h, "GET", "/api/vedic/rashifal?date=2026-12-19&lang=hi", nil); w.Code != 200 || !strings.Contains(w.Body.String(), `"aries"`) {
		t.Fatalf("rashifal %d %.200s", w.Code, w.Body)
	}
	if c := last(); len(f.Calls()) != before+1 || c.Method != "GET" || !strings.Contains(c.RawQuery, "lang=hi") || !strings.Contains(c.RawQuery, "target_date=2026-12-19") {
		t.Fatalf("rashifal call %+v", c)
	}
	if w := do(t, h, "GET", "/api/vedic/rashifal?lang=fr", nil); w.Code != 400 {
		t.Fatalf("rashifal lang %d", w.Code)
	}
}

func TestAstroErrorsMapToStatus(t *testing.T) {
	h, f := newTestServerWithFake(t)
	body := map[string]any{"date": "2026-12-19", "latitude": 17.385, "longitude": 78.4867}
	f.Status = 422
	if w := do(t, h, "POST", "/api/vedic/panchang", body); w.Code != 400 || !strings.Contains(w.Body.String(), "forced failure") {
		t.Fatalf("upstream 4xx → %d %s", w.Code, w.Body)
	}
	f.Status = 500
	if w := do(t, h, "POST", "/api/vedic/panchang", body); w.Code != 502 {
		t.Fatalf("upstream 5xx → %d", w.Code)
	}
	f.Status, f.Remaining = 429, 1 // the 429 reports nothing remaining
	w := do(t, h, "POST", "/api/vedic/panchang", body)
	if w.Code != 503 || !strings.Contains(w.Body.String(), "Daily astrology calculation limit") || w.Header().Get("Retry-After") == "" {
		t.Fatalf("quota → %d %s", w.Code, w.Body)
	}
	if w := do(t, h, "GET", "/api/health", nil); !strings.Contains(w.Body.String(), `"freeastro":{"configured":true,"quotaRemaining":0}`) {
		t.Fatalf("health %s", w.Body)
	}
	if strings.Contains(w.Body.String(), fakeapi.Key) {
		t.Fatal("key leaked")
	}
}

func TestCoordinatesAreOptional(t *testing.T) {
	h, f := newTestServerWithFake(t)
	body := birthPayload()
	delete(body, "latitude")
	delete(body, "longitude")
	delete(body, "timezoneOverride")
	w := do(t, h, "POST", "/api/kundali/generate", body)
	if w.Code != 200 {
		t.Fatalf("generate without coordinates: %d %s", w.Code, w.Body)
	}
	var k engine.Kundali
	if err := json.Unmarshal(w.Body.Bytes(), &k); err != nil {
		t.Fatal(err)
	}
	if k.BirthDetails.Latitude < 17 || k.BirthDetails.Latitude > 18 || k.BirthDetails.Longitude < 78 || k.BirthDetails.Longitude > 79 {
		t.Fatalf("Hyderabad not located: %v, %v", k.BirthDetails.Latitude, k.BirthDetails.Longitude)
	}
	if b := f.Calls()[0].Body; b["tz_str"] != "Asia/Kolkata" {
		t.Fatalf("timezone from looked-up place: %v", b["tz_str"])
	}

	body["city"], body["state"], body["country"] = "Nowhereville", "", "Atlantis"
	if w := do(t, h, "POST", "/api/kundali/generate", body); w.Code != 400 || !strings.Contains(w.Body.String(), "couldn't find") {
		t.Fatalf("unknown place: %d %s", w.Code, w.Body)
	}

	body = birthPayload()
	delete(body, "longitude")
	if w := do(t, h, "POST", "/api/kundali/generate", body); w.Code != 422 || !strings.Contains(w.Body.String(), "longitude") {
		t.Fatalf("latitude without longitude: %d %s", w.Code, w.Body)
	}
}

func TestHoroscopeWeek(t *testing.T) {
	// The shared test server has no cache; this one has a small in-memory cache.
	h, f := newTestServerWithCache(t)
	w := do(t, h, "GET", "/api/vedic/horoscope?sign=leo&period=week", nil)
	if w.Code != 200 {
		t.Fatalf("week: %d %s", w.Code, w.Body)
	}
	var r struct {
		Sign, Period, Start, End, Tone, Headline string
		Score                                    int
		Cached                                   bool
		Areas                                    []struct{ Key, GoodFor string }
		Timeline                                 []struct{ Date string }
	}
	if err := json.Unmarshal(w.Body.Bytes(), &r); err != nil {
		t.Fatal(err)
	}
	if r.Sign != "leo" || len(r.Timeline) != 7 || len(r.Areas) != 4 || r.Headline == "" || r.Cached {
		t.Fatalf("reading: %+v", r)
	}
	calls := len(f.Calls())
	if calls != 7 {
		t.Fatalf("expected 7 upstream calls for a week, got %d", calls)
	}
	if b := f.Calls()[0]; b.Path != "/api/v2/vedic/horoscope/daily/bulk" {
		t.Fatalf("path %s", b.Path)
	}
	// Same week again, another sign: served from the cache.
	w = do(t, h, "GET", "/api/vedic/horoscope?sign=aries&period=week", nil)
	if w.Code != 200 || len(f.Calls()) != calls || !strings.Contains(w.Body.String(), `"cached":true`) {
		t.Fatalf("second week: %d calls=%d %s", w.Code, len(f.Calls()), w.Body.String()[:120])
	}
	for _, bad := range []string{"sign=ophiuchus", "sign=leo&period=decade", "sign=leo&lang=fr"} {
		if w := do(t, h, "GET", "/api/vedic/horoscope?"+bad, nil); w.Code != 400 {
			t.Errorf("%s: %d", bad, w.Code)
		}
	}
}
