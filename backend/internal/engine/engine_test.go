package engine_test

import (
	"context"
	"encoding/json"
	"testing"
	"time"

	"github.com/joshanjohn/Astra-mvp/backend/internal/engine"
	"github.com/joshanjohn/Astra-mvp/backend/internal/freeastro"
	"github.com/joshanjohn/Astra-mvp/backend/internal/freeastro/fakeapi"
	"github.com/joshanjohn/Astra-mvp/backend/internal/geo"
)

type nopStore struct{ saved []engine.Record }

func (s *nopStore) Save(_ context.Context, r engine.Record) error {
	s.saved = append(s.saved, r)
	return nil
}
func (s *nopStore) Get(_ context.Context, id string) ([]byte, error) {
	for _, r := range s.saved {
		if r.ID == id {
			return r.Payload, nil
		}
	}
	return nil, nil
}
func (*nopStore) Owner(context.Context, string) (string, error)               { return "", nil }
func (*nopStore) List(context.Context, string, int) ([]engine.Summary, error) { return nil, nil }
func (*nopStore) Delete(context.Context, string) (bool, error)                { return false, nil }

// The fixture was recorded for 1995-03-14 10:20 IST, Hyderabad, Lahiri,
// whole-sign houses, mean nodes, reference date 2026-12-19.
func birth() engine.BirthInput {
	tz := "Asia/Kolkata"
	return engine.BirthInput{UserID: "u", FullName: "Test Person", BirthDate: "1995-03-14", BirthTime: "10:20",
		Country: "India", City: "Hyderabad", Latitude: 17.385, Longitude: 78.4867, TimezoneOverride: &tz,
		Ayanamsa: "lahiri", ChartStyle: "north", HouseSystem: "wholeSign", NodeType: "mean", Language: "en-IN"}
}

func newOrchestrator(t *testing.T) (*engine.Orchestrator, *fakeapi.Server, *nopStore) {
	t.Helper()
	f := fakeapi.New()
	t.Cleanup(f.Close)
	c := freeastro.New(f.URL, fakeapi.Key, nil, 0)
	c.Limiter = freeastro.NewLimiter(time.Millisecond, time.Second)
	st := &nopStore{}
	return &engine.Orchestrator{Astro: c, Timezone: geo.NewTimezoneService(nil), Store: st,
		Now: func() time.Time { return time.Date(2026, 12, 19, 10, 0, 0, 0, time.UTC) }}, f, st
}

func TestGenerateMapsCalculateResponse(t *testing.T) {
	o, f, st := newOrchestrator(t)
	k, err := o.Generate(context.Background(), birth(), "")
	if err != nil {
		t.Fatal(err)
	}

	calls := f.Calls()
	if len(calls) != 2 || calls[0].Path != "/api/v2/vedic/calculate" || calls[1].Path != "/api/v2/vedic/chart" {
		t.Fatalf("calls = %+v", calls)
	}
	req := calls[0].Body
	if req["tz_str"] != "Asia/Kolkata" || req["hour"] != 10.0 || req["minute"] != 20.0 || req["house_system"] != "whole_sign" ||
		req["dasha_levels"] != 3.0 || req["reference_date"] != "2026-12-19" || len(req["vargas"].([]any)) != 17 {
		t.Fatalf("calculate request = %v", req)
	}
	if tr := calls[1].Body; tr["lat"] != 0.0 || tr["tz_str"] != "UTC" || tr["day"] != 19.0 {
		t.Fatalf("transit request = %v", tr)
	}

	if k.Metadata.Source != engine.ProviderName || k.Metadata.EngineVersion != engine.EngineVersion {
		t.Fatalf("metadata %+v", k.Metadata)
	}
	if k.Angles.Ascendant.SignName != "Taurus" || k.Angles.Descendant.SignName != "Scorpio" || k.Angles.Midheaven != nil {
		t.Fatalf("angles %+v", k.Angles)
	}
	if len(k.Planets) != 9 || len(k.Houses) != 12 {
		t.Fatalf("planets %d houses %d", len(k.Planets), len(k.Houses))
	}
	byName := map[string]engine.Planet{}
	for _, p := range k.Planets {
		byName[p.Name] = p
	}
	moon := byName["Moon"]
	if moon.SignName != "Cancer" || moon.Nakshatra.Name != "Ashlesha" || moon.Nakshatra.Pada != 3 || moon.House != 3 {
		t.Fatalf("moon %+v", moon)
	}
	if mars := byName["Mars"]; mars.Dignity != "Debilitated (Neecha)" {
		t.Fatalf("mars dignity %q", mars.Dignity)
	}
	if !byName["Rahu"].IsRetrograde || byName["Sun"].SunDistanceDeg != nil {
		t.Fatal("node retrograde / sun distance")
	}
	if h := k.Houses[2]; h.SignName != "Cancer" || len(h.Planets) == 0 {
		t.Fatalf("house 3 %+v", h)
	}

	if len(k.DivisionalCharts) != 17 {
		t.Fatalf("vargas %d", len(k.DivisionalCharts))
	}
	d9 := k.DivisionalCharts.Get("D9")
	if d9 == nil || d9.Ascendant.SignName != "Pisces" {
		t.Fatalf("D9 %+v", d9)
	}
	for _, p := range d9.Placements {
		if p.Name == "Sun" && (p.SignName != "Gemini" || p.House != 4 || p.D1SignName != "Aquarius" || p.IsVargottama == nil) {
			t.Fatalf("D9 sun %+v", p)
		}
	}

	d := k.VimshottariDasha
	if d.CurrentMahadasha.Lord != "Venus" || d.CurrentAntardasha.Lord != "Mercury" || d.CurrentPratyantardasha.Lord == "" {
		t.Fatalf("current dasha %+v %+v %+v", d.CurrentMahadasha, d.CurrentAntardasha, d.CurrentPratyantardasha)
	}
	if d.BirthMahadashaLord != "Mercury" || d.BirthNakshatra != "Ashlesha" || len(d.Mahadashas) != 9 || len(d.UpcomingTransitions) == 0 {
		t.Fatalf("dasha %+v", d)
	}
	if len(d.Mahadashas[0].Antardashas) == 0 || len(d.Mahadashas[0].Antardashas[0].Pratyantardashas) == 0 {
		t.Fatal("dasha levels missing")
	}

	var manglik *engine.Dosha
	for i := range k.Doshas {
		if k.Doshas[i].Name == "Manglik Dosha" {
			manglik = &k.Doshas[i]
		}
	}
	if manglik == nil || manglik.Status != "Conditional combination" || manglik.MarsFromMoonHouse == nil || *manglik.MarsFromMoonHouse != 1 {
		t.Fatalf("manglik %+v", manglik)
	}
	if last := k.Doshas[len(k.Doshas)-1]; last.Status != "Not Present" {
		t.Fatalf("sade sati %+v", last)
	}
	present := 0
	for _, y := range k.Yogas {
		if y.Present {
			present++
		}
	}
	if len(k.Yogas) != 16 || present != 8 {
		t.Fatalf("yogas %d present %d", len(k.Yogas), present)
	}

	if s := k.Shadbala.Planets[0]; s.Planet != "Sun" || s.Ratio != 1.52 || !s.MeetsThreshold {
		t.Fatalf("shadbala %+v", s)
	}
	if k.Ashtakavarga.TotalSarvashtakavargaBindus != 337 || len(k.Ashtakavarga.Bhinnashtakavarga.Keys) != 7 {
		t.Fatalf("ashtakavarga %+v", k.Ashtakavarga)
	}
	if k.Ashtakavarga.HouseOverview[0].SignName != "Taurus" {
		t.Fatalf("house overview starts at %s", k.Ashtakavarga.HouseOverview[0].SignName)
	}
	if bp := k.BirthPanchang; bp == nil || bp.Tithi != "Trayodashi" || bp.Weekday != "Tuesday" {
		t.Fatalf("panchang %+v", bp)
	}
	if len(k.Transits.Planets) != 9 || k.Transits.TransitDate != "2026-12-19" {
		t.Fatalf("transits %+v", k.Transits)
	}
	if len(k.Interpretations.LifeAreas) != 9 {
		t.Fatal("interpretations missing")
	}

	if len(st.saved) != 1 || st.saved[0].EngineVersion != engine.EngineVersion {
		t.Fatal("record not saved")
	}
	var round engine.Kundali
	if err := json.Unmarshal(st.saved[0].Payload, &round); err != nil || len(round.DivisionalCharts) != 17 {
		t.Fatalf("payload round-trip: %v", err)
	}
}

func TestGenerateIsCachedAcrossRuns(t *testing.T) {
	o, f, _ := newOrchestrator(t)
	if _, err := o.Generate(context.Background(), birth(), ""); err != nil {
		t.Fatal(err)
	}
	if _, err := o.TransitsFor(context.Background(), "missing", ""); err != nil {
		t.Fatal(err)
	}
	if n := len(f.Calls()); n != 2 {
		t.Fatalf("calls %d", n)
	}
}

func TestBirthParams(t *testing.T) {
	b := birth()
	b.Ayanamsa, b.HouseSystem, b.NodeType = "faganBradley", "sripati", "true"
	p, err := engine.BirthParams(b, "Asia/Kolkata")
	if err != nil {
		t.Fatal(err)
	}
	if p["ayanamsha"] != "fagan_bradley" || p["house_system"] != "sripati" || p["node_type"] != "true" || p["year"] != 1995 {
		t.Fatalf("%v", p)
	}
	b.BirthTime = "bad"
	if _, err := engine.BirthParams(b, "UTC"); err == nil {
		t.Fatal("expected error")
	}
}

func TestPDFFilename(t *testing.T) {
	if got := engine.PDFFilename("Aarav  Sharma!"); got != "Aarav-Sharma-Kundali-Report.pdf" {
		t.Fatal(got)
	}
}
