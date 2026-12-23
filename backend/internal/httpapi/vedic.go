package httpapi

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"math"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"

	"github.com/joshanjohn/Astra-mvp/backend/internal/engine"
	"github.com/joshanjohn/Astra-mvp/backend/internal/freeastro"
)

// Endpoints that pass FreeAstroAPI results through. They answer
// {"data": <upstream JSON, snake_case keys>, "cached": bool}.

const quotaMessage = "Daily astrology calculation limit reached — please try again tomorrow."

// astroErr maps FreeAstroAPI client errors to HTTP answers. It reports
// whether err was one of them.
func astroErr(c *gin.Context, err error) bool {
	var ue *freeastro.UpstreamError
	switch {
	case errors.Is(err, freeastro.ErrQuotaExhausted):
		c.Header("Retry-After", strconv.Itoa(secondsToUTCMidnight(time.Now())))
		detail(c, http.StatusServiceUnavailable, quotaMessage)
	case errors.Is(err, freeastro.ErrBusy):
		c.Header("Retry-After", "5")
		detail(c, http.StatusServiceUnavailable, "The astrology service is busy — please try again in a few seconds.")
	case errors.Is(err, freeastro.ErrNotConfigured):
		detail(c, http.StatusServiceUnavailable, "The astrology service is not configured.")
	case errors.As(err, &ue):
		if ue.Status >= 400 && ue.Status < 500 {
			detail(c, http.StatusBadRequest, ue.Detail)
		} else {
			detail(c, http.StatusBadGateway, "The astrology service is temporarily unavailable — please try again shortly.")
		}
	case errors.Is(err, context.Canceled), errors.Is(err, context.DeadlineExceeded):
		detail(c, http.StatusGatewayTimeout, "The astrology service took too long to answer.")
	default:
		return false
	}
	return true
}

func secondsToUTCMidnight(now time.Time) int {
	y, m, d := now.UTC().Date()
	next := time.Date(y, m, d, 0, 0, 0, 0, time.UTC).Add(24 * time.Hour)
	return int(next.Sub(now).Seconds()) + 1
}

// astroCtx tags the request context with the client IP for the per-visitor
// quota guard.
func astroCtx(c *gin.Context) context.Context {
	return freeastro.WithCaller(c.Request.Context(), c.ClientIP())
}

func (s *Server) passThrough(c *gin.Context, r freeastro.Request) {
	res, err := s.Astro.Do(astroCtx(c), r)
	if err != nil {
		handleErr(c, err)
		return
	}
	if !json.Valid(res.Body) {
		detail(c, http.StatusBadGateway, "The astrology service returned an unexpected response.")
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": json.RawMessage(res.Body), "cached": res.Cached})
}

func todayIn(tzName string, now time.Time) string {
	if loc, err := time.LoadLocation(tzName); err == nil && tzName != "" {
		return now.In(loc).Format("2006-01-02")
	}
	return now.UTC().Format("2006-01-02")
}

func clone(m map[string]any) map[string]any {
	out := make(map[string]any, len(m)+8)
	for k, v := range m {
		out[k] = v
	}
	return out
}

func (s *Server) now() time.Time {
	if s.Orchestrator != nil && s.Orchestrator.Now != nil {
		return s.Orchestrator.Now()
	}
	return time.Now()
}

// recordParams loads a stored Kundali's birth fields, answering 404 itself.
func (s *Server) recordParams(c *gin.Context) (map[string]any, *engine.Kundali, bool) {
	params, k, err := s.Orchestrator.BirthParamsFor(c.Request.Context(), c.Param("id"))
	if err != nil {
		handleErr(c, err)
		return nil, nil, false
	}
	if k == nil {
		detail(c, http.StatusNotFound, "Kundali record not found.")
		return nil, nil, false
	}
	return params, k, true
}

func queryDate(c *gin.Context, name, def string) (string, bool) {
	v := c.Query(name)
	if v == "" {
		return def, true
	}
	if !datePattern.MatchString(v) {
		detail(c, http.StatusBadRequest, name+" must be in YYYY-MM-DD format.")
		return "", false
	}
	if _, err := time.Parse("2006-01-02", v); err != nil {
		detail(c, http.StatusBadRequest, name+" is not a valid date.")
		return "", false
	}
	return v, true
}

// ---- Kundali-linked features -------------------------------------------

func (s *Server) dashaInsights(c *gin.Context) {
	params, k, ok := s.recordParams(c)
	if !ok {
		return
	}
	body := clone(params)
	body["levels"] = 3
	body["reference_date"] = todayIn(k.TimezoneConversion.TimezoneName, s.now())
	s.passThrough(c, freeastro.Request{Method: "POST", Path: "/api/v1/vedic/dasha/insights", Body: body, TTL: freeastro.TTLDaily})
}

func (s *Server) dailyPersonal(c *gin.Context) {
	params, k, ok := s.recordParams(c)
	if !ok {
		return
	}
	date, ok := queryDate(c, "date", todayIn(k.TimezoneConversion.TimezoneName, s.now()))
	if !ok {
		return
	}
	body := clone(params)
	body["target_date"] = date
	body["include_evidence"] = false
	body["include_raw_facts"] = false
	s.passThrough(c, freeastro.Request{Method: "POST", Path: "/api/v2/vedic/horoscope/daily/personal", Body: body, TTL: freeastro.TTLDaily})
}

func (s *Server) kpChart(c *gin.Context) {
	params, k, ok := s.recordParams(c)
	if !ok {
		return
	}
	body := clone(params)
	body["ayanamsha"] = "kp"
	body["house_system"] = "placidus"
	body["reference_date"] = todayIn(k.TimezoneConversion.TimezoneName, s.now())
	body["dasha_levels"] = 2
	s.passThrough(c, freeastro.Request{Method: "POST", Path: "/api/v2/vedic/kp", Body: body, TTL: freeastro.TTLDaily})
}

var gocharPlanets = []string{"saturn", "jupiter", "rahu", "ketu", "mars"}

func (s *Server) gochar(c *gin.Context) {
	params, k, ok := s.recordParams(c)
	if !ok {
		return
	}
	today := todayIn(k.TimezoneConversion.TimezoneName, s.now())
	start, ok := queryDate(c, "start", today)
	if !ok {
		return
	}
	st, _ := time.Parse("2006-01-02", start)
	end, ok := queryDate(c, "end", st.AddDate(0, 0, 30).Format("2006-01-02"))
	if !ok {
		return
	}
	en, _ := time.Parse("2006-01-02", end)
	if en.Before(st) || en.Sub(st) > 31*24*time.Hour {
		detail(c, http.StatusBadRequest, "The gochar range must run forwards and cover at most 31 days.")
		return
	}
	body := clone(params)
	body["range_start"] = start
	body["range_end"] = end
	body["transit_hour"] = 12
	body["transit_minute"] = 0
	body["transit_planets"] = gocharPlanets
	body["include_dasha_overlay"] = false
	s.passThrough(c, freeastro.Request{Method: "POST", Path: "/api/v2/vedic/gochar/timeline", Body: body, TTL: freeastro.TTLDaily})
}

var visualDivisions = map[int]bool{1: true, 2: true, 3: true, 4: true, 5: true, 7: true, 9: true, 10: true, 12: true,
	16: true, 20: true, 24: true, 27: true, 30: true, 40: true, 45: true, 60: true}

var visualStyles = map[string]string{"north": "north_indian", "south": "south_indian", "east": "east_indian"}

func (s *Server) visualChart(c *gin.Context) {
	params, k, ok := s.recordParams(c)
	if !ok {
		return
	}
	division := 1
	if raw := c.Query("division"); raw != "" {
		n, err := strconv.Atoi(strings.TrimPrefix(strings.ToUpper(raw), "D"))
		if err != nil || !visualDivisions[n] {
			detail(c, http.StatusBadRequest, "division must be one of D1, D2, D3, D4, D5, D7, D9, D10, D12, D16, D20, D24, D27, D30, D40, D45 or D60.")
			return
		}
		division = n
	}
	styleKey := c.DefaultQuery("style", k.BirthDetails.ChartStyle)
	style, ok := visualStyles[styleKey]
	if !ok {
		detail(c, http.StatusBadRequest, "style must be north, south or east.")
		return
	}
	body := clone(params)
	body["divisions"] = []int{division}
	body["chart_style"] = style
	body["format"] = "svg"
	body["size"] = 600
	body["theme_type"] = "light"
	res, err := s.Astro.Do(astroCtx(c), freeastro.Request{Method: "POST", Path: "/api/v2/vedic/visual/chart", Body: body, TTL: freeastro.TTLNatal})
	if err != nil {
		handleErr(c, err)
		return
	}
	if !strings.Contains(string(res.Body[:min(len(res.Body), 512)]), "<svg") {
		detail(c, http.StatusBadGateway, "The astrology service returned an unexpected chart image.")
		return
	}
	h := c.Writer.Header()
	// Served as an image only: no scripts, no embedding elsewhere.
	h.Set("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; img-src data:")
	h.Set("X-Content-Type-Options", "nosniff")
	h.Set("Content-Disposition", fmt.Sprintf(`inline; filename="%s-D%d.svg"`, strings.TrimSuffix(engine.PDFFilename(k.BirthDetails.FullName), "-Kundali-Report.pdf"), division))
	c.Data(http.StatusOK, "image/svg+xml; charset=utf-8", res.Body)
}

// ---- Standalone tools -------------------------------------------------

type placeInput struct {
	Date, Time          string
	Latitude, Longitude float64
	TimezoneOverride    *string
}

// resolveTZ finds the IANA zone for a place (and date, for DST).
func (s *Server) resolveTZ(ctx context.Context, p placeInput) (string, error) {
	t := p.Time
	if t == "" {
		t = "12:00"
	}
	conv, err := s.Timezone.ConvertLocalToUTC(ctx, p.Date, t, p.Latitude, p.Longitude, p.TimezoneOverride)
	if err != nil {
		return "", err
	}
	return conv.TimezoneName, nil
}

func (v *validator) place(requireTime bool) placeInput {
	p := placeInput{
		Date:             v.str("date", true, "", 0, 0, datePattern),
		Latitude:         v.number("latitude", -90, 90),
		Longitude:        v.number("longitude", -180, 180),
		TimezoneOverride: v.optStr("timezoneOverride", 80, nil),
	}
	if requireTime {
		p.Time = v.str("time", true, "", 0, 0, timePattern)
	} else if t := v.optStr("time", 0, timePattern); t != nil {
		p.Time = *t
	}
	return p
}

type personInput struct {
	Name      string
	Birth     placeInput
	Nakshatra int
	Pada      int
}

func (v *validator) birthPerson(field string) personInput {
	sub := v.object(field)
	if sub == nil {
		return personInput{}
	}
	return personInput{
		Name: sub.str("name", false, "", 0, 80, nil),
		Birth: placeInput{
			Date:             sub.str("birthDate", true, "", 0, 0, datePattern),
			Time:             sub.str("birthTime", true, "", 0, 0, timePattern),
			Latitude:         sub.number("latitude", -90, 90),
			Longitude:        sub.number("longitude", -180, 180),
			TimezoneOverride: sub.optStr("timezoneOverride", 80, nil),
		},
	}
}

func (s *Server) birthBody(ctx context.Context, p placeInput, ayanamsa string) (map[string]any, error) {
	tz, err := s.resolveTZ(ctx, p)
	if err != nil {
		return nil, err
	}
	return engine.BirthParams(engine.BirthInput{BirthDate: p.Date, BirthTime: p.Time, Latitude: p.Latitude,
		Longitude: p.Longitude, Ayanamsa: ayanamsa, HouseSystem: "wholeSign", NodeType: "mean"}, tz)
}

func (s *Server) match(c *gin.Context) {
	body, ok := readBody(c)
	if !ok {
		return
	}
	v, ferr := newValidator(body)
	if ferr != nil {
		validationFailed(c, []fieldError{*ferr})
		return
	}
	p1, p2 := v.birthPerson("person1"), v.birthPerson("person2")
	ayanamsa := v.choice("ayanamsa", "lahiri", "lahiri", "raman", "kp", "faganBradley")
	lang := v.choice("language", "en", "en", "hi")
	if validationFailed(c, v.errs) {
		return
	}
	persons := map[string]any{}
	for key, p := range map[string]personInput{"person1": p1, "person2": p2} {
		b, err := s.birthBody(c.Request.Context(), p.Birth, ayanamsa)
		if err != nil {
			handleErr(c, err)
			return
		}
		if p.Name != "" {
			b["label"] = p.Name
		}
		persons[key] = b
	}
	persons["language"] = lang
	s.passThrough(c, freeastro.Request{Method: "POST", Path: "/api/v2/vedic/match", Body: persons, TTL: freeastro.TTLNatal})
}

// moonFromNakshatra places the Moon at the middle of a nakshatra pada.
func moonFromNakshatra(nak, pada int) (sign int, degree float64) {
	span := 360.0 / 27.0
	lon := float64(nak-1)*span + (float64(pada)-0.5)*span/4
	sign = int(math.Floor(lon/30.0)) + 1
	degree = math.Round(math.Mod(lon, 30.0)*10000) / 10000
	return
}

func (s *Server) compatibility(c *gin.Context) {
	body, ok := readBody(c)
	if !ok {
		return
	}
	v, ferr := newValidator(body)
	if ferr != nil {
		validationFailed(c, []fieldError{*ferr})
		return
	}
	read := func(field string) personInput {
		sub := v.object(field)
		if sub == nil {
			return personInput{}
		}
		return personInput{
			Name:      sub.str("name", false, "", 0, 80, nil),
			Nakshatra: int(sub.number("nakshatra", 1, 27)),
			Pada:      int(sub.number("pada", 1, 4)),
		}
	}
	p1, p2 := read("person1"), read("person2")
	lang := v.choice("language", "en", "en", "hi")
	if validationFailed(c, v.errs) {
		return
	}
	moon := func(p personInput, def string) map[string]any {
		sign, deg := moonFromNakshatra(p.Nakshatra, p.Pada)
		label := p.Name
		if label == "" {
			label = def
		}
		return map[string]any{"label": label, "moon_nakshatra": p.Nakshatra, "moon_sign": sign, "moon_degree": deg, "moon_pada": p.Pada}
	}
	s.passThrough(c, freeastro.Request{Method: "POST", Path: "/api/v2/vedic/compatibility", TTL: freeastro.TTLNatal,
		Body: map[string]any{"person1_moon": moon(p1, "Person 1"), "person2_moon": moon(p2, "Person 2"), "language": lang}})
}

func (s *Server) panchang(c *gin.Context) {
	body, ok := readBody(c)
	if !ok {
		return
	}
	v, ferr := newValidator(body)
	if ferr != nil {
		validationFailed(c, []fieldError{*ferr})
		return
	}
	p := v.place(false)
	lang := v.choice("language", "en", "en", "hi")
	if validationFailed(c, v.errs) {
		return
	}
	if p.Time == "" {
		p.Time = "12:00"
	}
	b, err := s.birthBody(c.Request.Context(), p, "lahiri")
	if err != nil {
		handleErr(c, err)
		return
	}
	delete(b, "house_system")
	delete(b, "node_type")
	b["lang"] = lang
	s.passThrough(c, freeastro.Request{Method: "POST", Path: "/api/v2/vedic/panchang", Body: b, TTL: freeastro.TTLNatal})
}

var qaQuestions = []string{"abhijit_muhurat_today", "rahu_kaal_today", "brahma_muhurat", "do_ghati_muhurat",
	"hora", "chaughadia", "gowri_panchangam", "panchak_today", "bhadra_today"}

func (s *Server) qa(c *gin.Context) {
	body, ok := readBody(c)
	if !ok {
		return
	}
	v, ferr := newValidator(body)
	if ferr != nil {
		validationFailed(c, []fieldError{*ferr})
		return
	}
	question := v.choice("question", "", qaQuestions...)
	if _, present := v.raw["question"]; !present {
		v.fail("question", "missing", "Field required")
	}
	p := v.place(false)
	lang := v.choice("language", "en", "en", "hi")
	if validationFailed(c, v.errs) {
		return
	}
	tz, err := s.resolveTZ(c.Request.Context(), p)
	if err != nil {
		handleErr(c, err)
		return
	}
	b := map[string]any{"question": question, "date": p.Date, "lat": p.Latitude, "lng": p.Longitude,
		"tz_str": tz, "ayanamsha": "lahiri", "language": lang}
	if p.Time != "" {
		b["time"] = p.Time
	}
	s.passThrough(c, freeastro.Request{Method: "POST", Path: "/api/v2/vedic/qa", Body: b, TTL: freeastro.TTLNatal})
}

var muhuratPurposes = []string{"general_work", "vehicle_purchase", "property_purchase", "griha_pravesh", "namkaran", "mundan"}

func (s *Server) muhurat(c *gin.Context) {
	body, ok := readBody(c)
	if !ok {
		return
	}
	v, ferr := newValidator(body)
	if ferr != nil {
		validationFailed(c, []fieldError{*ferr})
		return
	}
	purpose := v.choice("purpose", "general_work", muhuratPurposes...)
	start := v.str("startDate", true, "", 0, 0, datePattern)
	end := v.str("endDate", true, "", 0, 0, datePattern)
	lat, lng := v.number("latitude", -90, 90), v.number("longitude", -180, 180)
	tzOverride := v.optStr("timezoneOverride", 80, nil)
	limit := 10
	if _, present := v.raw["limit"]; present {
		limit = int(v.number("limit", 1, 20))
	}
	var subject *personInput
	if _, present := v.raw["subject"]; present && v.raw["subject"] != nil {
		p := v.birthPerson("subject")
		subject = &p
	}
	if validationFailed(c, v.errs) {
		return
	}
	st, err1 := time.Parse("2006-01-02", start)
	en, err2 := time.Parse("2006-01-02", end)
	if err1 != nil || err2 != nil || en.Before(st) || en.Sub(st) > 30*24*time.Hour {
		detail(c, http.StatusBadRequest, "The search range must run forwards and cover at most 31 days.")
		return
	}
	tz, err := s.resolveTZ(c.Request.Context(), placeInput{Date: start, Latitude: lat, Longitude: lng, TimezoneOverride: tzOverride})
	if err != nil {
		handleErr(c, err)
		return
	}
	b := map[string]any{"purpose": purpose, "start_date": start, "end_date": end, "lat": lat, "lng": lng,
		"tz_str": tz, "ayanamsha": "lahiri", "language": "en", "limit": limit}
	path := "/api/v2/vedic/muhurat/search"
	if subject != nil {
		sb, err := s.birthBody(c.Request.Context(), subject.Birth, "lahiri")
		if err != nil {
			handleErr(c, err)
			return
		}
		delete(sb, "house_system")
		delete(sb, "node_type")
		b["subject"] = sb
		path = "/api/v2/vedic/muhurat/personalized-search"
	}
	s.passThrough(c, freeastro.Request{Method: "POST", Path: path, Body: b, TTL: freeastro.TTLNatal})
}

func (s *Server) rashifal(c *gin.Context) {
	date, ok := queryDate(c, "date", todayIn("Asia/Kolkata", s.now()))
	if !ok {
		return
	}
	lang := c.DefaultQuery("lang", "en")
	if lang != "en" && lang != "hi" {
		detail(c, http.StatusBadRequest, "lang must be en or hi.")
		return
	}
	q := url.Values{}
	q.Set("target_date", date)
	q.Set("tz_str", "Asia/Kolkata")
	q.Set("include_interpretation", "true")
	q.Set("lang", lang)
	s.passThrough(c, freeastro.Request{Method: "GET", Path: "/api/v2/vedic/horoscope/daily/bulk", Query: q, TTL: freeastro.TTLDated})
}
