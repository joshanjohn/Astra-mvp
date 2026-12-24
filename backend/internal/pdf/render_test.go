package pdf

import (
	"context"
	"os"
	"path/filepath"
	"testing"
	"time"

	"github.com/joshanjohn/Astra-mvp/backend/internal/engine"
	"github.com/joshanjohn/Astra-mvp/backend/internal/freeastro"
	"github.com/joshanjohn/Astra-mvp/backend/internal/freeastro/fakeapi"
	"github.com/joshanjohn/Astra-mvp/backend/internal/geo"
)

type nopStore struct{}

func (nopStore) Save(context.Context, engine.Record) error                   { return nil }
func (nopStore) Get(context.Context, string) ([]byte, error)                 { return nil, nil }
func (nopStore) Owner(context.Context, string) (string, error)               { return "", nil }
func (nopStore) List(context.Context, string, int) ([]engine.Summary, error) { return nil, nil }
func (nopStore) Delete(context.Context, string) (bool, error)                { return false, nil }

func TestRenderAllStyles(t *testing.T) {
	f := fakeapi.New()
	defer f.Close()
	c := freeastro.New(f.URL, fakeapi.Key, nil, 0)
	c.Limiter = freeastro.NewLimiter(time.Millisecond, time.Second)
	o := &engine.Orchestrator{Astro: c, Timezone: geo.NewTimezoneService(nil), Store: nopStore{},
		Now: func() time.Time { return time.Date(2026, 12, 19, 10, 0, 0, 0, time.UTC) }}
	tz := "Asia/Kolkata"
	gender := "Female"
	for _, style := range []string{"north", "south", "east"} {
		k, err := o.Generate(context.Background(), engine.BirthInput{UserID: "t", FullName: "Priya Raghavan-Nair", Gender: &gender,
			BirthDate: "1994-08-19", BirthTime: "14:35", Country: "India", State: "Telangana", City: "Hyderabad",
			Latitude: 17.385, Longitude: 78.4867, TimezoneOverride: &tz, Ayanamsa: "lahiri", ChartStyle: style,
			HouseSystem: "wholeSign", NodeType: "mean", Language: "en-IN"}, "knd-test")
		if err != nil {
			t.Fatal(err)
		}
		b, err := Render(k)
		if err != nil {
			t.Fatal(err)
		}
		if len(b) < 20000 || string(b[:5]) != "%PDF-" {
			t.Fatalf("%s: bad pdf (%d bytes)", style, len(b))
		}
		if dir := os.Getenv("ASTRA_PDF_OUT"); dir != "" {
			_ = os.WriteFile(filepath.Join(dir, "report-"+style+".pdf"), b, 0o644)
		}
	}
}
