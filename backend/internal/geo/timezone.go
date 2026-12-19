// Package geo resolves birthplaces, time zones and historical UTC offsets.
//
// Time-zone rules come from the IANA tz database embedded in the Go runtime
// (time/tzdata). Coordinates are mapped to a zone using the IANA zone.tab
// (public domain): the place's country is found with a Nominatim reverse
// lookup, then the zone whose principal city is nearest is chosen. Countries
// with a single zone, such as India, are always exact.
package geo

import (
	"context"
	"fmt"
	"math"
	"strings"
	"sync"
	"time"
	_ "time/tzdata"
)

// InputError is a problem with the caller's input (HTTP 400).
type InputError struct{ Msg string }

func (e *InputError) Error() string { return e.Msg }

type zoneEntry struct {
	Country  string
	Lat, Lon float64
	Zone     string
}

// Conversion is the result of converting a local birth time to UTC.
type Conversion struct {
	TimezoneName     string
	LocalIso         string
	UtcIso           string
	UtcOffsetLabel   string
	UtcOffsetMinutes int
	IsDstActive      bool
	DstOffsetMinutes int
	UTC              time.Time
}

// CountryResolver finds the ISO country code for a coordinate.
type CountryResolver interface {
	CountryCode(ctx context.Context, lat, lon float64) (string, error)
}

type TimezoneService struct {
	countries CountryResolver
	mu        sync.Mutex
	cache     map[[2]float64]string
}

func NewTimezoneService(countries CountryResolver) *TimezoneService {
	return &TimezoneService{countries: countries, cache: map[[2]float64]string{}}
}

func haversineKm(lat1, lon1, lat2, lon2 float64) float64 {
	const r = 6371.0
	p1, p2 := lat1*math.Pi/180, lat2*math.Pi/180
	dp, dl := (lat2-lat1)*math.Pi/180, (lon2-lon1)*math.Pi/180
	a := math.Sin(dp/2)*math.Sin(dp/2) + math.Cos(p1)*math.Cos(p2)*math.Sin(dl/2)*math.Sin(dl/2)
	return 2 * r * math.Asin(math.Min(1, math.Sqrt(a)))
}

// NearestZone returns the zone whose principal location is closest to the
// coordinate, limited to one country when countryCode is given.
func NearestZone(lat, lon float64, countryCode string) string {
	best, bestDist := "", math.Inf(1)
	cc := strings.ToUpper(countryCode)
	for _, z := range zoneTab {
		if cc != "" && z.Country != cc {
			continue
		}
		if d := haversineKm(lat, lon, z.Lat, z.Lon); d < bestDist {
			best, bestDist = z.Zone, d
		}
	}
	if best == "" && cc != "" {
		return NearestZone(lat, lon, "")
	}
	return best
}

func nearestZoneAnywhere(lat, lon float64) (string, float64) {
	best, bestDist := "", math.Inf(1)
	for _, z := range zoneTab {
		if d := haversineKm(lat, lon, z.Lat, z.Lon); d < bestDist {
			best, bestDist = z.Zone, d
		}
	}
	return best, bestDist
}

// DetectTimezone returns an IANA zone for the coordinate.
func (s *TimezoneService) DetectTimezone(ctx context.Context, lat, lon float64) (string, error) {
	key := [2]float64{math.Round(lat*1e4) / 1e4, math.Round(lon*1e4) / 1e4}
	s.mu.Lock()
	if z, ok := s.cache[key]; ok {
		s.mu.Unlock()
		return z, nil
	}
	s.mu.Unlock()

	// Curated birthplaces have a known zone; no lookup needed.
	for _, c := range curatedLocations {
		if haversineKm(lat, lon, c.lat, c.lon) <= 25 {
			return c.tz, nil
		}
	}

	cc := ""
	if s.countries != nil {
		for attempt := 0; attempt < 2 && cc == ""; attempt++ {
			if code, err := s.countries.CountryCode(ctx, lat, lon); err == nil {
				cc = code
			}
		}
	}
	var zone string
	if cc != "" {
		zone = NearestZone(lat, lon, cc)
	} else if z, dist := nearestZoneAnywhere(lat, lon); dist <= 50 {
		// Without a country we only trust a zone whose reference city is
		// essentially at the birthplace; a wrong zone silently corrupts the chart.
		zone = z
	}
	if zone == "" {
		return "", &InputError{"Could not determine the time zone for these coordinates right now. " +
			"Please pick the birthplace from the search list or enter an IANA time zone (for example Asia/Kolkata)."}
	}
	if cc != "" { // only cache answers backed by a country lookup
		s.mu.Lock()
		if len(s.cache) >= 10000 {
			s.cache = map[[2]float64]string{}
		}
		s.cache[key] = zone
		s.mu.Unlock()
	}
	return zone, nil
}

// ConvertLocalToUTC resolves the zone, applies its historical rules for the
// date, rejects wall times skipped by a DST jump, and picks the earlier
// instant for ambiguous fall-back times (Python's fold=0).
func (s *TimezoneService) ConvertLocalToUTC(ctx context.Context, birthDate, birthTime string, lat, lon float64, override *string) (Conversion, error) {
	tzName := ""
	if override != nil && strings.TrimSpace(*override) != "" {
		tzName = strings.TrimSpace(*override)
	} else {
		z, err := s.DetectTimezone(ctx, lat, lon)
		if err != nil {
			return Conversion{}, err
		}
		tzName = z
	}
	loc, err := time.LoadLocation(tzName)
	if err != nil || tzName == "" || strings.EqualFold(tzName, "local") {
		return Conversion{}, &InputError{fmt.Sprintf("Unknown IANA time zone '%s'.", tzName)}
	}
	norm := birthTime
	if len(birthTime) != 8 {
		norm = birthTime + ":00"
	}
	wall, err := time.Parse("2006-01-02 15:04:05", birthDate+" "+norm)
	if err != nil {
		return Conversion{}, &InputError{fmt.Sprintf("Invalid birth date or time: %s %s.", birthDate, birthTime)}
	}

	instant, ok := resolveWallTime(wall, loc)
	if !ok {
		return Conversion{}, &InputError{fmt.Sprintf("The local time %s %s does not exist in %s due to a DST clock jump.", birthDate, birthTime, tzName)}
	}
	local := instant.In(loc)
	_, offset := local.Zone()
	totalMinutes := floorDiv(offset, 60)
	sign := "+"
	if totalMinutes < 0 {
		sign = "-"
	}
	abs := totalMinutes
	if abs < 0 {
		abs = -abs
	}
	dst := dstMinutes(local, loc)
	return Conversion{
		TimezoneName:     tzName,
		LocalIso:         pyIso(local),
		UtcIso:           pyIso(instant.UTC()),
		UtcOffsetLabel:   fmt.Sprintf("UTC%s%02d:%02d", sign, abs/60, abs%60),
		UtcOffsetMinutes: totalMinutes,
		IsDstActive:      dst != 0,
		DstOffsetMinutes: dst,
		UTC:              instant.UTC(),
	}, nil
}

// resolveWallTime finds the instant for a wall-clock time in loc.
func resolveWallTime(wall time.Time, loc *time.Location) (time.Time, bool) {
	naiveUTC := time.Date(wall.Year(), wall.Month(), wall.Day(), wall.Hour(), wall.Minute(), wall.Second(), 0, time.UTC)
	offsets := map[int]bool{}
	for _, h := range []int{-36, -12, 0, 12, 36} {
		_, off := naiveUTC.Add(time.Duration(h) * time.Hour).In(loc).Zone()
		offsets[off] = true
	}
	var found []time.Time
	for off := range offsets {
		candidate := naiveUTC.Add(-time.Duration(off) * time.Second)
		if _, got := candidate.In(loc).Zone(); got == off {
			found = append(found, candidate)
		}
	}
	if len(found) == 0 {
		return time.Time{}, false
	}
	earliest := found[0]
	for _, f := range found[1:] {
		if f.Before(earliest) {
			earliest = f
		}
	}
	return earliest, true
}

// dstMinutes returns how far the offset is ahead of the zone's standard
// offset when daylight time is in effect, else 0.
func dstMinutes(local time.Time, loc *time.Location) int {
	if !local.IsDST() {
		return 0
	}
	_, offset := local.Zone()
	for step := 1; step <= 30; step++ {
		for _, dir := range []int{-1, 1} {
			probe := local.AddDate(0, dir*step, 0).In(loc)
			if !probe.IsDST() {
				_, std := probe.Zone()
				if offset != std {
					return floorDiv(offset-std, 60)
				}
			}
		}
	}
	return 60
}

func floorDiv(a, b int) int {
	q := a / b
	if (a%b != 0) && ((a < 0) != (b < 0)) {
		q--
	}
	return q
}

// pyIso matches Python's datetime.isoformat(): microseconds only when
// non-zero, and an offset with seconds when the zone has them (old LMT).
func pyIso(t time.Time) string {
	layout := "2006-01-02T15:04:05"
	if t.Nanosecond()/1000 != 0 {
		layout += ".000000"
	}
	if _, off := t.Zone(); off%60 != 0 {
		layout += "-07:00:00"
	} else {
		layout += "-07:00"
	}
	return t.Format(layout)
}
