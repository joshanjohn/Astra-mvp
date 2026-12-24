package engine

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"strings"
	"time"
	"unicode"

	"github.com/joshanjohn/Astra-mvp/backend/internal/freeastro"
	"github.com/joshanjohn/Astra-mvp/backend/internal/geo"
)

// Record is what the store persists for each Kundali.
type Record struct {
	ID, UserID, FullName, BirthDate, BirthTime, City, Country string
	Latitude, Longitude                                       float64
	TimezoneName, UTCTimestamp                                string
	Ayanamsa, HouseSystem, NodeType, ChartStyle, Language     string
	EngineVersion                                             string
	Payload                                                   []byte
	CreatedAt                                                 time.Time
}

// Summary is one row of the saved-Kundali list.
type Summary struct {
	ID          string `json:"id"`
	UserID      string `json:"userId"`
	FullName    string `json:"fullName"`
	BirthDate   string `json:"birthDate"`
	BirthTime   string `json:"birthTime"`
	City        string `json:"city"`
	Country     string `json:"country"`
	Ayanamsa    string `json:"ayanamsa"`
	HouseSystem string `json:"houseSystem"`
	CreatedAt   string `json:"createdAt"`
	UpdatedAt   string `json:"updatedAt"`
}

// Store persists Kundali records.
type Store interface {
	Save(ctx context.Context, r Record) error
	Get(ctx context.Context, id string) ([]byte, error) // nil, nil when missing
	// Owner returns the user id a record belongs to, or "" when there is none.
	Owner(ctx context.Context, id string) (string, error)
	// List returns only userID's records, newest first.
	List(ctx context.Context, userID string, limit int) ([]Summary, error)
	Delete(ctx context.Context, id string) (bool, error)
}

// Orchestrator builds Kundalis from FreeAstroAPI and persists them.
type Orchestrator struct {
	Astro    *freeastro.Client
	Timezone *geo.TimezoneService
	Store    Store
	Now      func() time.Time
}

func newRecordID() string {
	b := make([]byte, 6)
	_, _ = rand.Read(b)
	return "knd-" + hex.EncodeToString(b)
}

// Generate computes a Kundali with one FreeAstroAPI /calculate call and saves
// it (updating when id is given).
func (o *Orchestrator) Generate(ctx context.Context, req BirthInput, id string) (*Kundali, error) {
	tz, err := o.Timezone.ConvertLocalToUTC(ctx, req.BirthDate, req.BirthTime, req.Latitude, req.Longitude, req.TimezoneOverride)
	if err != nil {
		return nil, err
	}
	params, err := BirthParams(req, tz.TimezoneName)
	if err != nil {
		return nil, &geo.InputError{Msg: err.Error()}
	}
	now := o.Now().UTC()
	refDate := now.Format("2006-01-02")
	if loc, err := time.LoadLocation(tz.TimezoneName); err == nil {
		refDate = now.In(loc).Format("2006-01-02")
	}
	var calc CalculateResponse
	if _, err := o.Astro.DoJSON(ctx, freeastro.Request{
		Method: "POST", Path: "/api/v2/vedic/calculate", Body: calculateRequest(params, refDate), TTL: freeastro.TTLNatal,
	}, &calc); err != nil {
		return nil, err
	}
	if len(calc.Chart.Planets) == 0 {
		return nil, &freeastro.UpstreamError{Status: 502, Detail: "FreeAstroAPI returned an empty chart"}
	}

	ascLon := calc.Chart.Ascendant.Degree
	houses := mapHouses(calc.Chart.Houses, ascLon, req.HouseSystem)
	planets := mapPlanetsFromAPI(calc.Chart.Planets, houses, req.HouseSystem, req.NodeType)
	angles := Angles{
		Ascendant:  buildAngle("Ascendant (Lagna)", ascLon),
		Descendant: buildAngle("Descendant", ascLon+180.0),
	}
	charts := mapVargas(calc.Vargas.Vargas, ascLon, planets)
	dasha := mapDasha(calc.Dasha, refDate)
	yogas, doshas := mapYogasAndDoshas(calc.Yogas.Yogas, planets, calc.Chart.SadeSati)
	shadbala := mapShadbala(calc.Shadbala)
	ashtakavarga := mapAshtakavarga(calc.Ashtakavarga.Sarva, calc.Ashtakavarga.Bhinna, angles.Ascendant.SignNumber)
	transitDate := refDate
	if req.TransitDate != nil && *req.TransitDate != "" {
		transitDate = *req.TransitDate
	}
	transits, err := o.transits(ctx, req, planets, houses, transitDate)
	if err != nil {
		return nil, err
	}
	interp := generateInterpretations(angles, planets, houses, dasha, yogas, doshas, charts)

	if id == "" {
		id = newRecordID()
	}
	k := &Kundali{
		Metadata: Metadata{ID: id, UserID: req.UserID, EngineVersion: EngineVersion,
			GeneratedAt: pyIso(now), GeneratedDate: now.Format("2006-01-02 15:04 UTC"), Source: ProviderName},
		BirthDetails: req,
		TimezoneConversion: TimezoneConversion{TimezoneName: tz.TimezoneName, LocalIso: tz.LocalIso,
			UtcIso: tz.UtcIso, UtcOffsetLabel: tz.UtcOffsetLabel, UtcOffsetMinutes: tz.UtcOffsetMinutes,
			IsDstActive: tz.IsDstActive, DstOffsetMinutes: tz.DstOffsetMinutes},
		AstronomicalContext: AstronomicalContext{Ayanamsa: req.Ayanamsa, AyanamsaLabel: AyanamsaLabels[req.Ayanamsa],
			HouseSystem: req.HouseSystem, NodeType: req.NodeType},
		Angles: angles, Houses: houses, Planets: planets, DivisionalCharts: charts,
		VimshottariDasha: dasha, Yogas: yogas, Doshas: doshas, Shadbala: shadbala,
		Ashtakavarga: ashtakavarga, Transits: transits, Interpretations: interp,
		BirthPanchang: mapPanchang(calc.Panchang),
	}
	payload, err := json.Marshal(k)
	if err != nil {
		return nil, err
	}
	err = o.Store.Save(ctx, Record{
		ID: id, UserID: req.UserID, FullName: req.FullName, BirthDate: req.BirthDate, BirthTime: req.BirthTime,
		City: req.City, Country: req.Country, Latitude: req.Latitude, Longitude: req.Longitude,
		TimezoneName: tz.TimezoneName, UTCTimestamp: tz.UtcIso, Ayanamsa: req.Ayanamsa,
		HouseSystem: req.HouseSystem, NodeType: req.NodeType, ChartStyle: req.ChartStyle,
		Language: req.Language, EngineVersion: EngineVersion, Payload: payload, CreatedAt: now,
	})
	if err != nil {
		return nil, err
	}
	return k, nil
}

// transits fetches transit positions for 12:00 UTC on date. Planet positions
// are geocentric, so the request uses a fixed place and one cached response
// serves every chart with the same ayanamsa and node type that day.
func (o *Orchestrator) transits(ctx context.Context, b BirthInput, planets []Planet, houses []House, date string) (Transits, error) {
	d, err := time.Parse("2006-01-02", date)
	if err != nil {
		return Transits{}, &geo.InputError{Msg: fmt.Sprintf("invalid transit date: %s", date)}
	}
	nodeType := b.NodeType
	if nodeType != "true" {
		nodeType = "mean"
	}
	body := map[string]any{
		"year": d.Year(), "month": int(d.Month()), "day": d.Day(), "hour": 12, "minute": 0,
		"lat": 0.0, "lng": 0.0, "tz_str": "UTC", "ayanamsha": APIAyanamsha(b.Ayanamsa),
		"house_system": "whole_sign", "node_type": nodeType,
	}
	var c ChartResponse
	if _, err := o.Astro.DoJSON(ctx, freeastro.Request{
		Method: "POST", Path: "/api/v2/vedic/chart", Body: body, TTL: freeastro.TTLNatal,
	}, &c); err != nil {
		return Transits{}, err
	}
	return transitsFromChart(c, planets, houses, b.HouseSystem, nodeType, date), nil
}

// Get loads a stored Kundali, or nil when it does not exist.
func (o *Orchestrator) Get(ctx context.Context, id string) (*Kundali, error) {
	raw, err := o.Store.Get(ctx, id)
	if err != nil || raw == nil {
		return nil, err
	}
	var k Kundali
	if err := json.Unmarshal(raw, &k); err != nil {
		return nil, err
	}
	return &k, nil
}

// GetRaw returns the stored JSON exactly as saved.
func (o *Orchestrator) GetRaw(ctx context.Context, id string) ([]byte, error) {
	return o.Store.Get(ctx, id)
}

func (o *Orchestrator) List(ctx context.Context, userID string) ([]Summary, error) {
	return o.Store.List(ctx, userID, 25)
}

func (o *Orchestrator) Delete(ctx context.Context, id string) (bool, error) {
	return o.Store.Delete(ctx, id)
}

// TransitsFor computes transits for a stored record (today when date is "").
func (o *Orchestrator) TransitsFor(ctx context.Context, id, transitDate string) (*Transits, error) {
	k, err := o.Get(ctx, id)
	if err != nil || k == nil {
		return nil, err
	}
	if transitDate == "" {
		transitDate = o.Now().UTC().Format("2006-01-02")
	}
	tr, err := o.transits(ctx, k.BirthDetails, k.Planets, k.Houses, transitDate)
	if err != nil {
		return nil, err
	}
	return &tr, nil
}

// BirthParamsFor returns the FreeAstroAPI birth fields for a stored record.
func (o *Orchestrator) BirthParamsFor(ctx context.Context, id string) (map[string]any, *Kundali, error) {
	k, err := o.Get(ctx, id)
	if err != nil || k == nil {
		return nil, nil, err
	}
	tzName := k.TimezoneConversion.TimezoneName
	if tzName == "" {
		tzName = "AUTO"
	}
	params, err := BirthParams(k.BirthDetails, tzName)
	if err != nil {
		return nil, nil, &geo.InputError{Msg: err.Error()}
	}
	return params, k, nil
}

// PDFFilename builds the download name the original API used.
func PDFFilename(fullName string) string {
	var sb strings.Builder
	for _, r := range fullName {
		if unicode.IsLetter(r) || unicode.IsDigit(r) {
			sb.WriteRune(r)
		} else {
			sb.WriteByte('-')
		}
	}
	name := strings.Trim(sb.String(), "-")
	for strings.Contains(name, "--") {
		name = strings.ReplaceAll(name, "--", "-")
	}
	if name == "" {
		name = "Vedic"
	}
	return name + "-Kundali-Report.pdf"
}
