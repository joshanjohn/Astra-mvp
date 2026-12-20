package freeastro_test

import (
	"context"
	"errors"
	"sync"
	"testing"
	"time"

	"github.com/joshanjohn/Astra-mvp/backend/internal/freeastro"
	"github.com/joshanjohn/Astra-mvp/backend/internal/freeastro/fakeapi"
)

type memCache struct {
	mu   sync.Mutex
	data map[string][]byte
	exp  map[string]time.Time
}

func newMemCache() *memCache {
	return &memCache{data: map[string][]byte{}, exp: map[string]time.Time{}}
}

func (m *memCache) GetCached(_ context.Context, key string) ([]byte, string, bool, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	b, ok := m.data[key]
	return b, "application/json", ok, nil
}

func (m *memCache) PutCached(_ context.Context, key, _, _ string, body []byte, expires time.Time) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.data[key], m.exp[key] = body, expires
	return nil
}

func newClient(f *fakeapi.Server, cache freeastro.Cache, perCaller int) *freeastro.Client {
	c := freeastro.New(f.URL, fakeapi.Key, cache, perCaller)
	c.Limiter = freeastro.NewLimiter(time.Millisecond, time.Second)
	return c
}

var panchangReq = freeastro.Request{Method: "POST", Path: "/api/v2/vedic/panchang",
	Body: map[string]any{"year": 2026, "lat": 17.4}, TTL: freeastro.TTLNatal}

func TestCacheHitSkipsUpstream(t *testing.T) {
	f := fakeapi.New()
	defer f.Close()
	cache := newMemCache()
	c := newClient(f, cache, 0)
	r1, err := c.Do(context.Background(), panchangReq)
	if err != nil || r1.Cached {
		t.Fatalf("first call: cached=%v err=%v", r1.Cached, err)
	}
	r2, err := c.Do(context.Background(), panchangReq)
	if err != nil || !r2.Cached || string(r2.Body) != string(r1.Body) {
		t.Fatalf("second call: cached=%v err=%v", r2.Cached, err)
	}
	if n := len(f.Calls()); n != 1 {
		t.Fatalf("upstream calls = %d, want 1", n)
	}
	calls := f.Calls()
	if calls[0].Body["lat"] != 17.4 {
		t.Fatalf("body not forwarded: %v", calls[0].Body)
	}
	// Different body → different key → new upstream call.
	other := panchangReq
	other.Body = map[string]any{"year": 2027, "lat": 17.4}
	if _, err := c.Do(context.Background(), other); err != nil {
		t.Fatal(err)
	}
	if n := len(f.Calls()); n != 2 {
		t.Fatalf("upstream calls = %d, want 2", n)
	}
}

func TestTTLClasses(t *testing.T) {
	f := fakeapi.New()
	defer f.Close()
	cache := newMemCache()
	c := newClient(f, cache, 0)
	now := time.Date(2026, 12, 19, 15, 0, 0, 0, time.UTC)
	c.Now = func() time.Time { return now }
	daily := panchangReq
	daily.TTL = freeastro.TTLDaily
	daily.Body = map[string]any{"d": 1}
	none := panchangReq
	none.TTL = freeastro.TTLNone
	none.Body = map[string]any{"d": 2}
	for _, r := range []freeastro.Request{panchangReq, daily, none} {
		if _, err := c.Do(context.Background(), r); err != nil {
			t.Fatal(err)
		}
	}
	if len(cache.data) != 2 {
		t.Fatalf("cached %d entries, want 2 (TTLNone is not cached)", len(cache.data))
	}
	var natalExp, dailyExp time.Time
	for _, e := range cache.exp {
		if e.Sub(now) > 30*24*time.Hour {
			natalExp = e
		} else {
			dailyExp = e
		}
	}
	if natalExp.Sub(now) != 90*24*time.Hour {
		t.Fatalf("natal expiry %v", natalExp)
	}
	if want := time.Date(2026, 12, 21, 0, 0, 0, 0, time.UTC); !dailyExp.Equal(want) {
		t.Fatalf("daily expiry %v, want %v", dailyExp, want)
	}
}

func TestQuotaLatchesOn429(t *testing.T) {
	f := fakeapi.New()
	defer f.Close()
	f.Status = 429
	f.Remaining = 1 // the 429 reports nothing remaining: the daily quota
	c := newClient(f, nil, 0)
	if _, err := c.Do(context.Background(), panchangReq); !errors.Is(err, freeastro.ErrQuotaExhausted) {
		t.Fatalf("err = %v, want quota exhausted", err)
	}
	f.Status = 0
	if _, err := c.Do(context.Background(), panchangReq); !errors.Is(err, freeastro.ErrQuotaExhausted) {
		t.Fatalf("latched err = %v", err)
	}
	if n := len(f.Calls()); n != 1 {
		t.Fatalf("upstream calls = %d, want 1 (latched)", n)
	}
	if c.QuotaRemaining() != 0 {
		t.Fatalf("remaining = %d", c.QuotaRemaining())
	}
}

func TestQuotaLatchesWhenRemainingHitsZero(t *testing.T) {
	f := fakeapi.New()
	defer f.Close()
	f.Remaining = 1 // the next response reports 0 remaining
	c := newClient(f, nil, 0)
	if _, err := c.Do(context.Background(), panchangReq); err != nil {
		t.Fatal(err)
	}
	if _, err := c.Do(context.Background(), panchangReq); !errors.Is(err, freeastro.ErrQuotaExhausted) {
		t.Fatalf("err = %v", err)
	}
}

func TestUpstreamErrorDetail(t *testing.T) {
	f := fakeapi.New()
	defer f.Close()
	c := freeastro.New(f.URL, "wrong-key", nil, 0)
	_, err := c.Do(context.Background(), panchangReq)
	var ue *freeastro.UpstreamError
	if !errors.As(err, &ue) || ue.Status != 401 || ue.Detail != "Invalid API key" {
		t.Fatalf("err = %#v", err)
	}
}

func TestCallerGuard(t *testing.T) {
	f := fakeapi.New()
	defer f.Close()
	cache := newMemCache()
	c := newClient(f, cache, 2)
	ctx := freeastro.WithCaller(context.Background(), "203.0.113.9")
	for i := 0; i < 2; i++ {
		r := panchangReq
		r.Body = map[string]any{"i": i}
		if _, err := c.Do(ctx, r); err != nil {
			t.Fatal(err)
		}
	}
	r := panchangReq
	r.Body = map[string]any{"i": 99}
	if _, err := c.Do(ctx, r); !errors.Is(err, freeastro.ErrQuotaExhausted) {
		t.Fatalf("third call err = %v", err)
	}
	// Cached answers are still served past the caller limit.
	r.Body = map[string]any{"i": 0}
	if res, err := c.Do(ctx, r); err != nil || !res.Cached {
		t.Fatalf("cached call: %v %v", res.Cached, err)
	}
	// Another caller is unaffected.
	r.Body = map[string]any{"i": 100}
	if _, err := c.Do(freeastro.WithCaller(context.Background(), "198.51.100.1"), r); err != nil {
		t.Fatal(err)
	}
}

func TestLimiterSpacingAndBusy(t *testing.T) {
	l := freeastro.NewLimiter(40*time.Millisecond, 60*time.Millisecond)
	start := time.Now()
	for i := 0; i < 2; i++ {
		if err := l.Wait(context.Background()); err != nil {
			t.Fatal(err)
		}
	}
	if el := time.Since(start); el < 35*time.Millisecond {
		t.Fatalf("second slot after %v, want ≥40ms", el)
	}
	// Queue: slot 3 is 40ms out (ok), slot 4 would be 80ms out (> maxWait).
	errs := make(chan error, 2)
	go func() { errs <- l.Wait(context.Background()) }()
	time.Sleep(5 * time.Millisecond)
	go func() { errs <- l.Wait(context.Background()) }()
	got := []error{<-errs, <-errs}
	busy := 0
	for _, e := range got {
		if errors.Is(e, freeastro.ErrBusy) {
			busy++
		}
	}
	if busy != 1 {
		t.Fatalf("errors = %v, want exactly one ErrBusy", got)
	}
}

func TestNotConfigured(t *testing.T) {
	c := freeastro.New("", "", nil, 0)
	if c.Configured() {
		t.Fatal("configured without key")
	}
	if _, err := c.Do(context.Background(), panchangReq); !errors.Is(err, freeastro.ErrNotConfigured) {
		t.Fatalf("err = %v", err)
	}
}

func TestConcurrentIdenticalRequestsShareOneCall(t *testing.T) {
	f := fakeapi.New()
	defer f.Close()
	// No cache: only the in-flight sharing can prevent duplicate calls.
	c := newClient(f, nil, 0)
	c.Limiter = freeastro.NewLimiter(200*time.Millisecond, 5*time.Second)
	if err := c.Limiter.Wait(context.Background()); err != nil { // occupy the first slot so callers overlap
		t.Fatal(err)
	}
	var wg sync.WaitGroup
	results := make([]freeastro.Result, 5)
	errs := make([]error, 5)
	for i := range results {
		wg.Add(1)
		go func(i int) {
			defer wg.Done()
			results[i], errs[i] = c.Do(context.Background(), panchangReq)
		}(i)
	}
	wg.Wait()
	shared := 0
	for i, err := range errs {
		if err != nil {
			t.Fatalf("call %d: %v", i, err)
		}
		if results[i].Cached {
			shared++
		}
	}
	if n := len(f.Calls()); n != 1 || shared != 4 {
		t.Fatalf("upstream calls = %d, shared = %d; want 1 and 4", n, shared)
	}
}

func TestPerSecond429RetriesOnce(t *testing.T) {
	f := fakeapi.New()
	defer f.Close()
	f.Status, f.StatusCalls = 429, 1 // quota left: only the burst limit
	c := newClient(f, nil, 0)
	if _, err := c.Do(context.Background(), panchangReq); err != nil {
		t.Fatalf("err = %v, want success after retry", err)
	}
	if n := len(f.Calls()); n != 2 {
		t.Fatalf("upstream calls = %d, want 2", n)
	}
	if c.QuotaRemaining() == 0 {
		t.Fatal("burst 429 must not latch the daily quota")
	}
}

func TestRepeatedPerSecond429IsBusyNotExhausted(t *testing.T) {
	f := fakeapi.New()
	defer f.Close()
	f.Status = 429
	c := newClient(f, nil, 0)
	if _, err := c.Do(context.Background(), panchangReq); !errors.Is(err, freeastro.ErrBusy) {
		t.Fatalf("err = %v, want busy", err)
	}
	f.Status = 0
	if _, err := c.Do(context.Background(), panchangReq); err != nil {
		t.Fatalf("next call should go through: %v", err)
	}
}
