package geo

import (
	"context"
	"errors"
	"strings"
	"testing"
)

// fixedCountry stands in for Nominatim so tests need no network.
type fixedCountry map[[2]float64]string

func (f fixedCountry) CountryCode(_ context.Context, lat, lon float64) (string, error) {
	if cc, ok := f[[2]float64{lat, lon}]; ok {
		return cc, nil
	}
	return "", errors.New("unknown")
}

var testCountries = fixedCountry{
	{17.3850, 78.4867}: "in", {40.7128, -74.0060}: "us", {28.6139, 77.2090}: "in",
}

func TestUtcConversion(t *testing.T) {
	s := NewTimezoneService(testCountries)
	res, err := s.ConvertLocalToUTC(context.Background(), "1994-08-19", "14:35", 17.3850, 78.4867, nil)
	if err != nil {
		t.Fatal(err)
	}
	if res.TimezoneName != "Asia/Kolkata" || res.UtcOffsetLabel != "UTC+05:30" || res.IsDstActive {
		t.Fatalf("unexpected %+v", res)
	}
	if !strings.HasPrefix(res.UtcIso, "1994-08-19T09:05:00") {
		t.Fatalf("utc %s", res.UtcIso)
	}
}

func TestHistoricalDstAndInvalidSpringForward(t *testing.T) {
	s := NewTimezoneService(testCountries)
	ctx := context.Background()
	summer, err := s.ConvertLocalToUTC(ctx, "1994-07-15", "10:00", 40.7128, -74.0060, nil)
	if err != nil {
		t.Fatal(err)
	}
	if summer.TimezoneName != "America/New_York" || !summer.IsDstActive || summer.UtcOffsetLabel != "UTC-04:00" ||
		summer.DstOffsetMinutes != 60 || !strings.HasPrefix(summer.UtcIso, "1994-07-15T14:00:00") {
		t.Fatalf("summer %+v", summer)
	}
	winter, err := s.ConvertLocalToUTC(ctx, "1994-01-15", "10:00", 40.7128, -74.0060, nil)
	if err != nil {
		t.Fatal(err)
	}
	if winter.IsDstActive || winter.UtcOffsetLabel != "UTC-05:00" || !strings.HasPrefix(winter.UtcIso, "1994-01-15T15:00:00") {
		t.Fatalf("winter %+v", winter)
	}
	_, err = s.ConvertLocalToUTC(ctx, "2023-03-12", "02:30", 40.7128, -74.0060, nil)
	var ie *InputError
	if !errors.As(err, &ie) || !strings.Contains(ie.Msg, "does not exist in America/New_York") {
		t.Fatalf("expected nonexistent-time error, got %v", err)
	}
	// Fall-back ambiguity resolves to the earlier (daylight) instant, like Python's fold=0.
	amb, err := s.ConvertLocalToUTC(ctx, "2023-11-05", "01:30", 40.7128, -74.0060, nil)
	if err != nil || amb.UtcIso != "2023-11-05T05:30:00+00:00" || !amb.IsDstActive {
		t.Fatalf("ambiguous %+v %v", amb, err)
	}
}

func TestOverrideAndUnknownZone(t *testing.T) {
	s := NewTimezoneService(nil)
	tz := "Europe/London"
	res, err := s.ConvertLocalToUTC(context.Background(), "1901-03-06", "04:30:46", 0, 0, &tz)
	if err != nil || res.UtcOffsetLabel != "UTC+00:00" {
		t.Fatalf("%+v %v", res, err)
	}
	bad := "Mars/Olympus"
	if _, err := s.ConvertLocalToUTC(context.Background(), "2000-01-01", "00:00", 0, 0, &bad); err == nil {
		t.Fatal("expected error for unknown zone")
	}
}

func TestNearestZoneWithinCountry(t *testing.T) {
	cases := []struct {
		lat, lon float64
		cc, want string
	}{
		{17.385, 78.4867, "IN", "Asia/Kolkata"},
		{34.0522, -118.2437, "US", "America/Los_Angeles"},
		{41.8781, -87.6298, "US", "America/Chicago"},
		{-33.8688, 151.2093, "AU", "Australia/Sydney"},
		{51.5072, -0.1276, "GB", "Europe/London"},
	}
	for _, c := range cases {
		if got := NearestZone(c.lat, c.lon, c.cc); got != c.want {
			t.Errorf("%v,%v %s: got %s want %s", c.lat, c.lon, c.cc, got, c.want)
		}
	}
}

func TestCuratedSearch(t *testing.T) {
	s := NewLocationService(nil)
	if got := s.Search(context.Background(), "", 3); len(got) != 3 || got[0].City != "Hyderabad" {
		t.Fatalf("empty query: %+v", got)
	}
	got := s.Search(context.Background(), "kerala", 8)
	if len(got) != 2 || got[0].DisplayName != "Kochi, Kerala, India" {
		t.Fatalf("kerala: %+v", got)
	}
}

func TestDetectionWithoutCountry(t *testing.T) {
	s := NewTimezoneService(fixedCountry{}) // every lookup fails
	ctx := context.Background()
	// Curated city: resolved offline.
	if z, err := s.DetectTimezone(ctx, 17.40, 78.47); err != nil || z != "Asia/Kolkata" {
		t.Fatalf("hyderabad: %q %v", z, err)
	}
	// At a zone.tab reference city: trusted.
	if z, err := s.DetectTimezone(ctx, 48.8566, 2.3522); err != nil || z != "Europe/Paris" {
		t.Fatalf("paris: %q %v", z, err)
	}
	// Far from any reference city: refuse rather than guess.
	var ie *InputError
	if _, err := s.DetectTimezone(ctx, 21.1458, 79.0882); !errors.As(err, &ie) {
		t.Fatalf("nagpur without country should fail, got %v", err)
	}
}
