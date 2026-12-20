package horoscope

import (
	"encoding/json"
	"os"
	"strings"
	"testing"
)

func loadFixture(t *testing.T) Bulk {
	t.Helper()
	raw, err := os.ReadFile("../freeastro/fakeapi/testdata/daily_bulk.json")
	if err != nil {
		t.Fatal(err)
	}
	var b Bulk
	if err := json.Unmarshal(raw, &b); err != nil {
		t.Fatal(err)
	}
	return b
}

func TestRangeFor(t *testing.T) {
	cases := []struct {
		period, today, start, end string
		n                         int
	}{
		{"yesterday", "2026-12-19", "2026-12-18", "2026-12-18", 1},
		{"tomorrow", "2026-12-31", "2027-01-01", "2027-01-01", 1},
		{"week", "2026-12-19", "2026-12-14", "2026-12-20", 7}, // Saturday -> Mon 14 to Sun 20
		{"week", "2026-12-14", "2026-12-14", "2026-12-20", 7}, // Monday
		{"month", "2026-02-10", "2026-02-01", "2026-02-28", 5},
		{"year", "2026-12-19", "2026-01-01", "2026-12-31", 12},
	}
	for _, c := range cases {
		r, err := RangeFor(c.period, c.today)
		if err != nil || r.Start != c.start || r.End != c.end || len(r.Dates) != c.n {
			t.Errorf("%s %s: %+v %v", c.period, c.today, r, err)
		}
	}
	if r, _ := RangeFor("month", "2026-02-10"); r.Dates[4] != "2026-02-28" {
		t.Errorf("month samples end on the last day: %v", r.Dates)
	}
}

func TestSimplify(t *testing.T) {
	cases := map[string]string{
		"Bring the paperwork for an expense you are trying to simplify to a clear stopping point, noting what still needs another person's response.": "Bring the paperwork for an expense you are trying to simplify to a clear stopping point.",
		"Handle expenses, quiet work, and the need for adequate rest patiently; a measured response can prevent avoidable friction.":                  "Handle expenses, quiet work, and the need for adequate rest patiently.",
		"Verify advice before reorganizing a plan around it.":                                                                                         "Verify advice before reorganizing a plan around it.",
		"साझा खर्च पर बात करें।":                                                                                                                      "साझा खर्च पर बात करें।",
		"": "",
	}
	for in, want := range cases {
		if got := Simplify(in); got != want {
			t.Errorf("Simplify(%q)\n got %q\nwant %q", in, got, want)
		}
	}
}

func TestBuildDay(t *testing.T) {
	b := loadFixture(t)
	r, _ := RangeFor("today", "2026-12-19")
	got := Build("aries", "today", "en", r, []SignDay{b.Data["aries"]})
	if got.SignLabel != "Aries" || got.Tone != "cautious" || len(got.Areas) != 4 {
		t.Fatalf("reading: %+v", got)
	}
	keys := []string{}
	for _, a := range got.Areas {
		keys = append(keys, a.Key)
		if a.Score < 0 || a.Score > 100 || a.Tone == "" {
			t.Errorf("area %+v", a)
		}
		for _, s := range []string{a.GoodFor, a.WatchFor, a.Tip} {
			if len([]rune(s)) > 140 {
				t.Errorf("not simplified: %q", s)
			}
		}
	}
	if strings.Join(keys, ",") != "health,finance,love,career" {
		t.Errorf("area order %v", keys)
	}
	if got.Headline == "" || strings.Contains(got.Headline, ";") {
		t.Errorf("headline %q", got.Headline)
	}
	if len(got.Timeline) != 1 || got.BestDate != "" {
		t.Errorf("single day timeline %+v best %q", got.Timeline, got.BestDate)
	}
	if len(got.Influences) == 0 {
		t.Error("expected background influences")
	}
	// A supportive sign should score above a cautious one.
	gem := Build("gemini", "today", "en", r, []SignDay{b.Data["gemini"]})
	vir := Build("virgo", "today", "en", r, []SignDay{b.Data["virgo"]})
	if gem.Score <= vir.Score {
		t.Errorf("supportive gemini %d should beat cautious virgo %d", gem.Score, vir.Score)
	}
}

func TestBuildWeekPicksBestAndToughDays(t *testing.T) {
	b := loadFixture(t)
	r, _ := RangeFor("week", "2026-12-19")
	days := make([]SignDay, 7)
	for i := range days {
		// Alternate a strong and a weak sign's reading to make a varied week.
		d := b.Data["virgo"]
		if i == 3 {
			d = b.Data["libra"]
		}
		d.Date = r.Dates[i]
		days[i] = d
	}
	got := Build("virgo", "week", "en", r, days)
	if got.BestDate != r.Dates[3] || len(got.Timeline) != 7 {
		t.Fatalf("best %q timeline %d", got.BestDate, len(got.Timeline))
	}
	for _, a := range got.Areas {
		if a.BestDate == "" || a.ToughDate == "" {
			t.Errorf("area dates missing: %+v", a)
		}
	}
	seen := map[string]bool{}
	for _, a := range got.Areas {
		for _, s := range []string{a.GoodFor, a.WatchFor, a.Tip} {
			if s != "" && seen[s] {
				t.Errorf("repeated line %q", s)
			}
			seen[s] = true
		}
	}
}
