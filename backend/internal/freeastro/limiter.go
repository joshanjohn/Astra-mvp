package freeastro

import (
	"context"
	"sync"
	"time"
)

// Limiter spaces upstream calls (the free plan allows 1 per second) and
// latches once the daily quota is exhausted, until the next UTC midnight.
type Limiter struct {
	mu         sync.Mutex
	interval   time.Duration
	maxWait    time.Duration
	next       time.Time
	quotaUntil time.Time
	remaining  int
	now        func() time.Time
	sleep      func(ctx context.Context, d time.Duration) error
}

// NewLimiter allows one call per interval; a caller that would have to wait
// longer than maxWait for its slot gets ErrBusy instead.
func NewLimiter(interval, maxWait time.Duration) *Limiter {
	return &Limiter{interval: interval, maxWait: maxWait, remaining: -1, now: time.Now, sleep: sleepCtx}
}

func sleepCtx(ctx context.Context, d time.Duration) error {
	if d <= 0 {
		return ctx.Err()
	}
	t := time.NewTimer(d)
	defer t.Stop()
	select {
	case <-ctx.Done():
		return ctx.Err()
	case <-t.C:
		return nil
	}
}

func nextUTCMidnight(t time.Time) time.Time {
	y, m, d := t.UTC().Date()
	return time.Date(y, m, d, 0, 0, 0, 0, time.UTC).Add(24 * time.Hour)
}

// Wait blocks until the caller may send one request.
func (l *Limiter) Wait(ctx context.Context) error {
	l.mu.Lock()
	now := l.now()
	if now.Before(l.quotaUntil) {
		l.mu.Unlock()
		return ErrQuotaExhausted
	}
	slot := now
	if l.next.After(slot) {
		slot = l.next
	}
	if slot.Sub(now) > l.maxWait {
		l.mu.Unlock()
		return ErrBusy
	}
	l.next = slot.Add(l.interval)
	l.mu.Unlock()
	return l.sleep(ctx, slot.Sub(now))
}

// Exhaust latches the quota until the next UTC midnight.
func (l *Limiter) Exhaust(now time.Time) {
	l.mu.Lock()
	l.quotaUntil = nextUTCMidnight(now)
	l.remaining = 0
	l.mu.Unlock()
}

// ObserveRemaining records the x-ratelimit-remaining header.
func (l *Limiter) ObserveRemaining(n int, now time.Time) {
	l.mu.Lock()
	l.remaining = n
	l.mu.Unlock()
	if n <= 0 {
		l.Exhaust(now)
	}
}

// Remaining is the last quota count seen, or -1 when unknown. It resets to
// unknown once a latched quota window has passed.
func (l *Limiter) Remaining() int {
	l.mu.Lock()
	defer l.mu.Unlock()
	if l.remaining == 0 && !l.now().Before(l.quotaUntil) {
		return -1
	}
	return l.remaining
}

type callerKey struct{}

// WithCaller tags ctx with an identifier (e.g. the client IP) for CallerGuard.
func WithCaller(ctx context.Context, id string) context.Context {
	return context.WithValue(ctx, callerKey{}, id)
}

// CallerGuard caps uncached upstream calls per caller per UTC day so one
// visitor cannot use up the shared quota.
type CallerGuard struct {
	mu    sync.Mutex
	limit int
	day   string
	used  map[string]int
}

func NewCallerGuard(limit int) *CallerGuard {
	return &CallerGuard{limit: limit, used: map[string]int{}}
}

// Take counts one call for the caller in ctx (callers without an id are not
// limited) and fails with ErrQuotaExhausted past the limit.
func (g *CallerGuard) Take(ctx context.Context, now time.Time) error {
	id, _ := ctx.Value(callerKey{}).(string)
	if id == "" {
		return nil
	}
	day := now.UTC().Format("2006-01-02")
	g.mu.Lock()
	defer g.mu.Unlock()
	if g.day != day {
		g.day, g.used = day, map[string]int{}
	}
	if g.used[id] >= g.limit {
		return ErrQuotaExhausted
	}
	g.used[id]++
	return nil
}
