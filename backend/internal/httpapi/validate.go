package httpapi

import (
	"bytes"
	"encoding/json"
	"fmt"
	"regexp"
	"strconv"
	"strings"
	"unicode/utf8"

	"github.com/joshanjohn/Astra-mvp/backend/internal/engine"
)

// fieldError mirrors one entry of FastAPI/Pydantic's 422 "detail" list.
type fieldError struct {
	Type string   `json:"type"`
	Loc  []string `json:"loc"`
	Msg  string   `json:"msg"`
}

var (
	datePattern = regexp.MustCompile(`^\d{4}-\d{2}-\d{2}$`)
	timePattern = regexp.MustCompile(`^\d{2}:\d{2}(:\d{2})?$`)
)

type validator struct {
	raw    map[string]any
	errs   []fieldError
	prefix []string
	parent *validator
}

func newValidator(body []byte) (*validator, *fieldError) {
	dec := json.NewDecoder(bytes.NewReader(body))
	dec.UseNumber()
	var raw map[string]any
	if err := dec.Decode(&raw); err != nil || raw == nil {
		return nil, &fieldError{Type: "json_invalid", Loc: []string{"body"}, Msg: "JSON decode error"}
	}
	return &validator{raw: raw}, nil
}

func (v *validator) fail(field, typ, msg string) {
	loc := append(append([]string{"body"}, v.prefix...), field)
	if v.parent != nil {
		v.parent.errs = append(v.parent.errs, fieldError{Type: typ, Loc: loc, Msg: msg})
		return
	}
	v.errs = append(v.errs, fieldError{Type: typ, Loc: loc, Msg: msg})
}

// object returns a validator for a required nested object; its errors are
// recorded on v. It returns nil (after recording an error) when missing.
func (v *validator) object(field string) *validator {
	val, ok := v.raw[field]
	if !ok || val == nil {
		v.fail(field, "missing", "Field required")
		return nil
	}
	m, isMap := val.(map[string]any)
	if !isMap {
		v.fail(field, "model_type", "Input should be an object")
		return nil
	}
	root := v
	if v.parent != nil {
		root = v.parent
	}
	return &validator{raw: m, prefix: append(append([]string{}, v.prefix...), field), parent: root}
}

// str reads a string field. def is used when the field is absent.
func (v *validator) str(field string, required bool, def string, minLen, maxLen int, pattern *regexp.Regexp) string {
	val, ok := v.raw[field]
	if !ok || (val == nil && !required) {
		if required {
			v.fail(field, "missing", "Field required")
		}
		return def
	}
	s, isStr := val.(string)
	if !isStr {
		v.fail(field, "string_type", "Input should be a valid string")
		return def
	}
	n := utf8.RuneCountInString(s)
	if n < minLen {
		v.fail(field, "string_too_short", fmt.Sprintf("String should have at least %d character", minLen))
	} else if maxLen > 0 && n > maxLen {
		v.fail(field, "string_too_long", fmt.Sprintf("String should have at most %d characters", maxLen))
	} else if pattern != nil && !pattern.MatchString(s) {
		v.fail(field, "string_pattern_mismatch", fmt.Sprintf("String should match pattern '%s'", pattern.String()))
	}
	return s
}

// optStr reads a nullable string field.
func (v *validator) optStr(field string, maxLen int, pattern *regexp.Regexp) *string {
	val, ok := v.raw[field]
	if !ok || val == nil {
		return nil
	}
	s := v.str(field, false, "", 0, maxLen, pattern)
	return &s
}

func (v *validator) stripped(field string, maxLen int) string {
	s := v.str(field, true, "", 1, maxLen, nil)
	if _, ok := v.raw[field].(string); ok && strings.TrimSpace(s) == "" && s != "" {
		v.fail(field, "value_error", "Value error, Field cannot be empty.")
	}
	return strings.TrimSpace(s)
}

func (v *validator) number(field string, min, max float64) float64 {
	val, ok := v.raw[field]
	if !ok {
		v.fail(field, "missing", "Field required")
		return 0
	}
	var f float64
	var err error
	switch x := val.(type) {
	case json.Number:
		f, err = x.Float64()
	case string:
		f, err = strconv.ParseFloat(strings.TrimSpace(x), 64)
	default:
		err = fmt.Errorf("bad type")
	}
	if err != nil {
		v.fail(field, "float_parsing", "Input should be a valid number")
		return 0
	}
	if f < min {
		v.fail(field, "greater_than_equal", fmt.Sprintf("Input should be greater than or equal to %v", min))
	} else if f > max {
		v.fail(field, "less_than_equal", fmt.Sprintf("Input should be less than or equal to %v", max))
	}
	return f
}

func (v *validator) choice(field, def string, options ...string) string {
	val, ok := v.raw[field]
	if !ok {
		return def
	}
	s, isStr := val.(string)
	for _, o := range options {
		if isStr && s == o {
			return s
		}
	}
	quoted := make([]string, len(options))
	for i, o := range options {
		quoted[i] = "'" + o + "'"
	}
	v.fail(field, "literal_error", "Input should be "+strings.Join(quoted[:len(quoted)-1], ", ")+" or "+quoted[len(quoted)-1])
	return def
}

// optCoordinates reads latitude/longitude when given. Both may be left out
// (or null); then ok is false and the caller looks the place up by name.
func (v *validator) optCoordinates() (lat, lng float64, ok bool) {
	present := func(f string) bool { x, has := v.raw[f]; return has && x != nil }
	hasLat, hasLng := present("latitude"), present("longitude")
	if !hasLat && !hasLng {
		return 0, 0, false
	}
	return v.number("latitude", -90, 90), v.number("longitude", -180, 180), true
}

// parseBirthInput validates a birth-details body. hasCoords is false when
// latitude and longitude were both left out.
func parseBirthInput(body []byte) (in engine.BirthInput, hasCoords bool, errs []fieldError) {
	v, ferr := newValidator(body)
	if ferr != nil {
		return engine.BirthInput{}, false, []fieldError{*ferr}
	}
	lat, lng, hasCoords := v.optCoordinates()
	in = engine.BirthInput{
		UserID:           v.str("userId", false, "guest-user", 1, 120, nil),
		FullName:         v.stripped("fullName", 140),
		Gender:           v.optStr("gender", 40, nil),
		BirthDate:        v.str("birthDate", true, "", 0, 0, datePattern),
		BirthTime:        v.str("birthTime", true, "", 0, 0, timePattern),
		Country:          v.stripped("country", 100),
		State:            v.str("state", false, "", 0, 100, nil),
		City:             v.stripped("city", 120),
		Latitude:         lat,
		Longitude:        lng,
		TimezoneOverride: v.optStr("timezoneOverride", 80, nil),
		Ayanamsa:         v.choice("ayanamsa", "lahiri", "lahiri", "raman", "kp", "faganBradley"),
		ChartStyle:       v.choice("chartStyle", "north", "north", "south", "east"),
		HouseSystem:      v.choice("houseSystem", "wholeSign", "wholeSign", "equal", "sripati", "placidus"),
		NodeType:         v.choice("nodeType", "mean", "mean", "true"),
		Language:         v.str("language", false, "en-IN", 0, 16, nil),
		TransitDate:      v.optStr("transitDate", 0, datePattern),
	}
	return in, hasCoords, v.errs
}

type timezonePreview struct {
	BirthDate, BirthTime string
	Latitude, Longitude  float64
	TimezoneOverride     *string
}

func parseTimezonePreview(body []byte) (timezonePreview, []fieldError) {
	v, ferr := newValidator(body)
	if ferr != nil {
		return timezonePreview{}, []fieldError{*ferr}
	}
	p := timezonePreview{
		BirthDate:        v.str("birthDate", true, "", 0, 0, datePattern),
		BirthTime:        v.str("birthTime", true, "", 0, 0, timePattern),
		Latitude:         v.number("latitude", -90, 90),
		Longitude:        v.number("longitude", -180, 180),
		TimezoneOverride: v.optStr("timezoneOverride", 0, nil),
	}
	return p, v.errs
}
