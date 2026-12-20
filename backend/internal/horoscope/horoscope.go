// Package horoscope turns FreeAstroAPI's daily Moon-sign readings into short,
// scored horoscopes for one sign over a day, week, month or year.
//
// The upstream bulk endpoint returns all 12 signs for one date. Its sections
// carry a tone and evidence references to calculated factors, each marked
// supportive, mixed or difficult, but no numeric score. Score blends the two:
// half from the section's tone, half from the share of its factors that are
// supportive (mixed counts half). It is a summary of the reading, not a
// probability.
package horoscope

import (
	"fmt"
	"math"
	"sort"
	"strings"
	"time"
	"unicode"
)

// Signs lists the 12 Moon signs in zodiac order.
var Signs = []string{"aries", "taurus", "gemini", "cancer", "leo", "virgo", "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces"}

// Periods are the supported horoscope ranges.
var Periods = []string{"yesterday", "today", "tomorrow", "week", "month", "year"}

// IsSign reports whether s is one of Signs.
func IsSign(s string) bool { return contains(Signs, s) }

// IsPeriod reports whether p is one of Periods.
func IsPeriod(p string) bool { return contains(Periods, p) }

func contains(list []string, v string) bool {
	for _, x := range list {
		if x == v {
			return true
		}
	}
	return false
}

// Range is the span a period covers and the dates sampled for it.
type Range struct {
	Start, End string
	Dates      []string
}

// RangeFor returns the dates to read for period, relative to today
// (YYYY-MM-DD). Week = Monday to Sunday, every day. Month = the 1st, 8th,
// 15th, 22nd and last day. Year = the 15th of each month.
func RangeFor(period, today string) (Range, error) {
	t, err := time.Parse("2006-01-02", today)
	if err != nil {
		return Range{}, err
	}
	day := func(t time.Time) string { return t.Format("2006-01-02") }
	switch period {
	case "yesterday", "today", "tomorrow":
		d := day(t.AddDate(0, 0, map[string]int{"yesterday": -1, "today": 0, "tomorrow": 1}[period]))
		return Range{Start: d, End: d, Dates: []string{d}}, nil
	case "week":
		offset := (int(t.Weekday()) + 6) % 7 // Monday = 0
		mon := t.AddDate(0, 0, -offset)
		r := Range{Start: day(mon), End: day(mon.AddDate(0, 0, 6))}
		for i := 0; i < 7; i++ {
			r.Dates = append(r.Dates, day(mon.AddDate(0, 0, i)))
		}
		return r, nil
	case "month":
		first := time.Date(t.Year(), t.Month(), 1, 0, 0, 0, 0, time.UTC)
		last := first.AddDate(0, 1, -1)
		r := Range{Start: day(first), End: day(last)}
		for _, d := range []int{1, 8, 15, 22} {
			r.Dates = append(r.Dates, day(first.AddDate(0, 0, d-1)))
		}
		r.Dates = append(r.Dates, day(last))
		return r, nil
	case "year":
		r := Range{Start: fmt.Sprintf("%d-01-01", t.Year()), End: fmt.Sprintf("%d-12-31", t.Year())}
		for m := time.January; m <= time.December; m++ {
			r.Dates = append(r.Dates, day(time.Date(t.Year(), m, 15, 0, 0, 0, 0, time.UTC)))
		}
		return r, nil
	}
	return Range{}, fmt.Errorf("unknown period %q", period)
}

// Bulk is the part of the upstream daily bulk response we use.
type Bulk struct {
	Data map[string]SignDay `json:"data"`
}

// SignDay is one sign's reading for one date.
type SignDay struct {
	Sign         string `json:"sign"`
	SignLabel    string `json:"sign_label"`
	Date         string `json:"date"`
	Calculations struct {
		Factors    []factor `json:"factors"`
		Conditions []factor `json:"conditions"`
	} `json:"calculations"`
	Interpretation struct {
		OverallTone string      `json:"overall_tone"`
		Summary     string      `json:"summary"`
		Sections    []section   `json:"sections"`
		Background  []influence `json:"background_influences"`
	} `json:"interpretation"`
}

type factor struct {
	ID       string `json:"id"`
	Polarity string `json:"polarity"`
}

type section struct {
	Key          string   `json:"key"`
	Tone         string   `json:"tone"`
	Opportunity  string   `json:"opportunity"`
	Caution      string   `json:"caution"`
	Advice       string   `json:"advice"`
	Text         string   `json:"text"`
	EvidenceRefs []string `json:"evidence_refs"`
}

type influence struct {
	Text     string `json:"text"`
	Polarity string `json:"polarity"`
}

// Areas maps our life areas to the upstream section keys, in display order.
var Areas = []struct{ Key, Upstream string }{
	{"health", "wellbeing"},
	{"finance", "money"},
	{"love", "relationships"},
	{"career", "career"},
}

// Area is one life area of a reading.
type Area struct {
	Key       string `json:"key"`
	Tone      string `json:"tone"`
	Score     int    `json:"score"`
	GoodFor   string `json:"goodFor,omitempty"`
	WatchFor  string `json:"watchFor,omitempty"`
	Tip       string `json:"tip,omitempty"`
	BestDate  string `json:"bestDate,omitempty"`
	ToughDate string `json:"toughDate,omitempty"`
}

// Point is one sampled date on a period's timeline.
type Point struct {
	Date    string         `json:"date"`
	Overall int            `json:"overall"`
	Scores  map[string]int `json:"scores"`
}

// Influence is a slower background condition.
type Influence struct {
	Text string `json:"text"`
	Tone string `json:"tone"`
}

// Reading is the horoscope for one sign over a period.
type Reading struct {
	Sign       string      `json:"sign"`
	SignLabel  string      `json:"signLabel"`
	Period     string      `json:"period"`
	Start      string      `json:"start"`
	End        string      `json:"end"`
	Lang       string      `json:"lang"`
	Headline   string      `json:"headline"`
	Tone       string      `json:"tone"`
	Score      int         `json:"score"`
	BestDate   string      `json:"bestDate,omitempty"`
	Areas      []Area      `json:"areas"`
	Timeline   []Point     `json:"timeline"`
	Influences []Influence `json:"influences"`
	Cached     bool        `json:"cached"`
}

var toneScore = map[string]float64{"supportive": 80, "mixed": 55, "cautious": 30}

func sectionScore(day SignDay, s section) int {
	pol := map[string]string{}
	for _, f := range day.Calculations.Factors {
		pol[f.ID] = f.Polarity
	}
	for _, f := range day.Calculations.Conditions {
		pol[f.ID] = f.Polarity
	}
	var n, good float64
	for _, ref := range s.EvidenceRefs {
		switch pol[ref] {
		case "supportive":
			n, good = n+1, good+1
		case "mixed":
			n, good = n+1, good+0.5
		case "difficult":
			n++
		}
	}
	ts, ok := toneScore[s.Tone]
	if !ok {
		ts = 55
	}
	if n == 0 {
		return int(math.Round(ts))
	}
	return int(math.Round(0.5*ts + 0.5*100*good/n))
}

// toneOf turns an averaged score back into a tone label.
func toneOf(score int) string {
	switch {
	case score >= 62:
		return "supportive"
	case score <= 42:
		return "cautious"
	}
	return "mixed"
}

func findSection(day SignDay, key string) (section, bool) {
	for _, s := range day.Interpretation.Sections {
		if s.Key == key {
			return s, true
		}
	}
	return section{}, false
}

// dayScores scores each area and the day overall.
func dayScores(day SignDay) (map[string]int, int) {
	scores := map[string]int{}
	total, n := 0, 0
	for _, a := range Areas {
		if s, ok := findSection(day, a.Upstream); ok {
			sc := sectionScore(day, s)
			scores[a.Key] = sc
			total += sc
			n++
		}
	}
	if n == 0 {
		return scores, int(toneScore["mixed"])
	}
	return scores, int(math.Round(float64(total) / float64(n)))
}

// Build assembles the reading for one sign from its readings on each sampled
// date (in date order).
func Build(sign, period, lang string, r Range, days []SignDay) Reading {
	out := Reading{Sign: sign, Period: period, Start: r.Start, End: r.End, Lang: lang, Areas: []Area{}, Timeline: []Point{}, Influences: []Influence{}}
	if len(days) == 0 {
		return out
	}
	out.SignLabel = days[0].SignLabel

	type scored struct {
		day     SignDay
		scores  map[string]int
		overall int
	}
	all := make([]scored, len(days))
	sum := 0
	for i, d := range days {
		sc, ov := dayScores(d)
		all[i] = scored{d, sc, ov}
		sum += ov
		out.Timeline = append(out.Timeline, Point{Date: d.Date, Overall: ov, Scores: sc})
	}
	single := len(days) == 1
	out.Score = int(math.Round(float64(sum) / float64(len(days))))
	best := all[0]
	for _, s := range all[1:] {
		if s.overall > best.overall {
			best = s
		}
	}
	if single {
		out.Tone = days[0].Interpretation.OverallTone
	} else {
		out.Tone = toneOf(out.Score)
		out.BestDate = best.day.Date
	}
	out.Headline = Simplify(firstSentence(best.day.Interpretation.Summary))

	seen := map[string]bool{normalise(out.Headline): true}
	unique := func(s string) string {
		s = Simplify(s)
		k := normalise(s)
		if s == "" || seen[k] {
			return ""
		}
		seen[k] = true
		return s
	}
	for _, a := range Areas {
		hi, lo := -1, -1
		total, n := 0, 0
		for i, s := range all {
			sc, ok := s.scores[a.Key]
			if !ok {
				continue
			}
			total += sc
			n++
			if hi < 0 || sc > all[hi].scores[a.Key] {
				hi = i
			}
			if lo < 0 || sc < all[lo].scores[a.Key] {
				lo = i
			}
		}
		if n == 0 {
			continue
		}
		bestSec, _ := findSection(all[hi].day, a.Upstream)
		toughSec, _ := findSection(all[lo].day, a.Upstream)
		area := Area{Key: a.Key, Score: int(math.Round(float64(total) / float64(n)))}
		if single {
			area.Tone = bestSec.Tone
		} else {
			area.Tone = toneOf(area.Score)
			area.BestDate = all[hi].day.Date
			area.ToughDate = all[lo].day.Date
		}
		area.GoodFor = unique(bestSec.Opportunity)
		area.WatchFor = unique(toughSec.Caution)
		area.Tip = unique(bestSec.Advice)
		out.Areas = append(out.Areas, area)
	}

	// Background influences: slower conditions, newest reading first.
	for i := len(days) - 1; i >= 0 && len(out.Influences) < 4; i-- {
		for _, b := range days[i].Interpretation.Background {
			if len(out.Influences) >= 4 {
				break
			}
			t := unique(firstSentence(b.Text))
			if t == "" {
				continue
			}
			tone := map[string]string{"supportive": "supportive", "difficult": "cautious"}[b.Polarity]
			if tone == "" {
				tone = "mixed"
			}
			out.Influences = append(out.Influences, Influence{Text: t, Tone: tone})
		}
	}
	sort.SliceStable(out.Influences, func(i, j int) bool {
		return out.Influences[i].Tone == "supportive" && out.Influences[j].Tone != "supportive"
	})
	return out
}

func normalise(s string) string {
	return strings.ToLower(strings.TrimRight(strings.TrimSpace(s), ".।"))
}

func firstSentence(s string) string {
	s = strings.TrimSpace(s)
	for i, r := range s {
		if (r == '.' || r == '।') && (i+len(string(r)) == len(s) || s[i+len(string(r))] == ' ') {
			return s[:i+len(string(r))]
		}
	}
	return s
}

// trailing clauses that can be dropped from a long sentence without losing
// its point ("…, noting what still needs another person's response").
var droppable = map[string]bool{
	"noting": true, "with": true, "so": true, "while": true, "without": true, "which": true,
	"leaving": true, "ensuring": true, "especially": true, "rather": true, "then": true,
	"because": true, "as": true, "until": true, "before": true, "and": true, "but": true,
}

// Simplify shortens one prediction sentence: it keeps the part before a
// semicolon and, for long sentences, drops a trailing qualifying clause.
func Simplify(s string) string {
	s = strings.TrimSpace(firstSentence(s))
	if s == "" {
		return ""
	}
	devanagari := strings.ContainsRune(s, '।') || strings.IndexFunc(s, func(r rune) bool { return unicode.In(r, unicode.Devanagari) }) >= 0
	if i := strings.Index(s, ";"); i >= 30 {
		s = s[:i]
	}
	if len([]rune(s)) > 95 {
		rest := s
		pos := 0
		for {
			i := strings.Index(rest, ", ")
			if i < 0 {
				break
			}
			at := pos + i
			next := strings.Fields(s[at+2:])
			if at >= 40 && len(next) > 0 && droppable[strings.ToLower(next[0])] {
				s = s[:at]
				break
			}
			pos = at + 2
			rest = s[pos:]
		}
	}
	s = strings.TrimRight(s, " .,;:।")
	if devanagari {
		return s + "।"
	}
	return s + "."
}
