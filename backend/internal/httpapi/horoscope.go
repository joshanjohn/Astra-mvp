package httpapi

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"net/url"
	"time"

	"github.com/gin-gonic/gin"

	"github.com/joshanjohn/Astra-mvp/backend/internal/freeastro"
	"github.com/joshanjohn/Astra-mvp/backend/internal/horoscope"
)

const horoscopeTZ = "Asia/Kolkata"

// bulkDay fetches the all-signs reading for one date. The dates come from
// horoscope.RangeFor, never from the visitor, so the set of possible calls is
// small and shared by everyone: these calls skip the per-visitor guard and
// are cached for 30 days.
func (s *Server) bulkDay(ctx context.Context, date, lang string) (horoscope.Bulk, bool, error) {
	q := url.Values{}
	q.Set("target_date", date)
	q.Set("tz_str", horoscopeTZ)
	q.Set("include_interpretation", "true")
	q.Set("lang", lang)
	res, err := s.Astro.Do(ctx, freeastro.Request{Method: "GET", Path: "/api/v2/vedic/horoscope/daily/bulk", Query: q, TTL: freeastro.TTLDated})
	if err != nil {
		return horoscope.Bulk{}, false, err
	}
	var b horoscope.Bulk
	if err := json.Unmarshal(res.Body, &b); err != nil {
		return horoscope.Bulk{}, false, fmt.Errorf("decode horoscope for %s: %w", date, err)
	}
	return b, res.Cached, nil
}

// GET /api/vedic/horoscope?sign=leo&period=week&lang=en
func (s *Server) horoscope(c *gin.Context) {
	sign := c.Query("sign")
	period := c.DefaultQuery("period", "today")
	lang := c.DefaultQuery("lang", "en")
	switch {
	case !horoscope.IsSign(sign):
		detail(c, http.StatusBadRequest, "sign must be one of aries, taurus, gemini, cancer, leo, virgo, libra, scorpio, sagittarius, capricorn, aquarius or pisces.")
		return
	case !horoscope.IsPeriod(period):
		detail(c, http.StatusBadRequest, "period must be yesterday, today, tomorrow, week, month or year.")
		return
	case lang != "en" && lang != "hi":
		detail(c, http.StatusBadRequest, "lang must be en or hi.")
		return
	}
	r, err := horoscope.RangeFor(period, todayIn(horoscopeTZ, s.now()))
	if err != nil {
		detail(c, http.StatusBadRequest, err.Error())
		return
	}
	days := make([]horoscope.SignDay, 0, len(r.Dates))
	allCached := true
	for _, date := range r.Dates {
		b, cached, err := s.bulkDay(c.Request.Context(), date, lang)
		if err != nil {
			handleErr(c, err)
			return
		}
		allCached = allCached && cached
		d, ok := b.Data[sign]
		if !ok {
			detail(c, http.StatusBadGateway, "The astrology service returned an unexpected response.")
			return
		}
		d.Date = date
		days = append(days, d)
	}
	reading := horoscope.Build(sign, period, lang, r, days)
	reading.Cached = allCached
	c.JSON(http.StatusOK, reading)
}

// WarmHoroscopes keeps every period's English readings in the cache so the
// first visitor of the day does not wait for up to 12 upstream calls. It
// checks once at start and then hourly; cached dates cost nothing.
func (s *Server) WarmHoroscopes(ctx context.Context) {
	run := func() {
		seen := map[string]bool{}
		today := todayIn(horoscopeTZ, s.now())
		for _, p := range horoscope.Periods {
			r, err := horoscope.RangeFor(p, today)
			if err != nil {
				continue
			}
			for _, d := range r.Dates {
				if seen[d] {
					continue
				}
				seen[d] = true
				if _, _, err := s.bulkDay(ctx, d, "en"); err != nil {
					log.Printf("horoscope warm %s: %v", d, err)
					return
				}
			}
		}
	}
	select {
	case <-time.After(10 * time.Second):
	case <-ctx.Done():
		return
	}
	run()
	t := time.NewTicker(time.Hour)
	defer t.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case <-t.C:
			run()
		}
	}
}
