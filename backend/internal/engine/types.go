package engine

import (
	"bytes"
	"encoding/json"
)

// BirthInput is the request body for generating or updating a Kundali. Field
// order and JSON names match the original Pydantic model.
type BirthInput struct {
	UserID           string  `json:"userId"`
	FullName         string  `json:"fullName"`
	Gender           *string `json:"gender"`
	BirthDate        string  `json:"birthDate"`
	BirthTime        string  `json:"birthTime"`
	Country          string  `json:"country"`
	State            string  `json:"state"`
	City             string  `json:"city"`
	Latitude         float64 `json:"latitude"`
	Longitude        float64 `json:"longitude"`
	TimezoneOverride *string `json:"timezoneOverride"`
	Ayanamsa         string  `json:"ayanamsa"`
	ChartStyle       string  `json:"chartStyle"`
	HouseSystem      string  `json:"houseSystem"`
	NodeType         string  `json:"nodeType"`
	Language         string  `json:"language"`
	TransitDate      *string `json:"transitDate"`
}

type NakshatraInfo struct {
	Number            int     `json:"number"`
	Name              string  `json:"name"`
	Lord              string  `json:"lord"`
	Deity             string  `json:"deity"`
	Symbol            string  `json:"symbol"`
	Gana              string  `json:"gana"`
	Nature            string  `json:"nature"`
	Pada              int     `json:"pada"`
	StartLongitude    float64 `json:"startLongitude"`
	EndLongitude      float64 `json:"endLongitude"`
	ExactLongitude    float64 `json:"exactLongitude"`
	DegreeInNakshatra float64 `json:"degreeInNakshatra"`
	RemainingFraction float64 `json:"remainingFraction"`
	Rashi             string  `json:"rashi"`
	NavamsaRashi      string  `json:"navamsaRashi"`
}

type Angle struct {
	Label             string        `json:"label"`
	SiderealLongitude float64       `json:"siderealLongitude"`
	TropicalLongitude float64       `json:"tropicalLongitude"`
	SignNumber        int           `json:"signNumber"`
	SignName          string        `json:"signName"`
	SanskritName      string        `json:"sanskritName"`
	SignAbbr          string        `json:"signAbbr"`
	SignLord          string        `json:"signLord"`
	DegreeInSign      float64       `json:"degreeInSign"`
	DegreeFormatted   string        `json:"degreeFormatted"`
	Nakshatra         NakshatraInfo `json:"nakshatra"`
}

type Angles struct {
	LocalSiderealTimeDeg float64 `json:"localSiderealTimeDeg,omitempty"`
	Ascendant            Angle   `json:"ascendant"`
	Descendant           Angle   `json:"descendant"`
	// Midheaven and ImumCoeli are only present on records made by the
	// earlier in-house engine; FreeAstroAPI does not return them.
	Midheaven *Angle `json:"midheaven,omitempty"`
	ImumCoeli *Angle `json:"imumCoeli,omitempty"`
}

type House struct {
	HouseNumber         int      `json:"houseNumber"`
	CuspLongitude       float64  `json:"cuspLongitude"`
	SignNumber          int      `json:"signNumber"`
	SignName            string   `json:"signName"`
	SanskritName        string   `json:"sanskritName"`
	SignAbbr            string   `json:"signAbbr"`
	HouseLord           string   `json:"houseLord"`
	CuspDegreeFormatted string   `json:"cuspDegreeFormatted"`
	Planets             []string `json:"planets"`
}

type Planet struct {
	Name              string        `json:"name"`
	Abbr              string        `json:"abbr"`
	IsTraditional     bool          `json:"isTraditional"`
	SiderealLongitude float64       `json:"siderealLongitude"`
	TropicalLongitude float64       `json:"tropicalLongitude,omitempty"`
	Latitude          float64       `json:"latitude,omitempty"`
	SignNumber        int           `json:"signNumber"`
	SignName          string        `json:"signName"`
	SanskritSign      string        `json:"sanskritSign"`
	SignAbbr          string        `json:"signAbbr"`
	SignLord          string        `json:"signLord"`
	DegreeInSign      float64       `json:"degreeInSign"`
	DegreeFormatted   string        `json:"degreeFormatted"`
	House             int           `json:"house"`
	Nakshatra         NakshatraInfo `json:"nakshatra"`
	Speed             float64       `json:"speed,omitempty"`
	IsRetrograde      bool          `json:"isRetrograde"`
	MotionStatus      string        `json:"motionStatus"`
	IsCombust         bool          `json:"isCombust"`
	SunDistanceDeg    *float64      `json:"sunDistanceDeg"`
	Dignity           string        `json:"dignity"`
}

type VargaAscendant struct {
	SignNumber      int     `json:"signNumber"`
	SignName        string  `json:"signName"`
	SanskritName    string  `json:"sanskritName"`
	SignAbbr        string  `json:"signAbbr"`
	SignLord        string  `json:"signLord"`
	DegreeInSign    float64 `json:"degreeInSign"`
	DegreeFormatted string  `json:"degreeFormatted"`
}

type VargaHousePlanet struct {
	Name            string `json:"name"`
	Abbr            string `json:"abbr"`
	IsRetrograde    bool   `json:"isRetrograde"`
	DegreeFormatted string `json:"degreeFormatted"`
	Dignity         string `json:"dignity"`
	IsVargottama    bool   `json:"isVargottama"`
}

type VargaHouse struct {
	HouseNumber  int                `json:"houseNumber"`
	SignNumber   int                `json:"signNumber"`
	SignName     string             `json:"signName"`
	SanskritName string             `json:"sanskritName"`
	SignAbbr     string             `json:"signAbbr"`
	HouseLord    string             `json:"houseLord"`
	Planets      []VargaHousePlanet `json:"planets"`
}

type VargaPlacement struct {
	Name            string  `json:"name"`
	Abbr            string  `json:"abbr"`
	SignNumber      int     `json:"signNumber"`
	SignName        string  `json:"signName"`
	SanskritSign    string  `json:"sanskritSign"`
	SignAbbr        string  `json:"signAbbr"`
	House           int     `json:"house"`
	DegreeInSign    float64 `json:"degreeInSign"`
	DegreeFormatted string  `json:"degreeFormatted"`
	Dignity         string  `json:"dignity"`
	IsRetrograde    bool    `json:"isRetrograde"`
	// D9 only.
	IsVargottama   *bool  `json:"isVargottama,omitempty"`
	D1SignName     string `json:"d1SignName,omitempty"`
	D1ToD9Relation string `json:"d1ToD9Relation,omitempty"`
}

type DivisionalChart struct {
	Code       string           `json:"code"`
	Name       string           `json:"name"`
	Sanskrit   string           `json:"sanskrit"`
	Focus      string           `json:"focus"`
	Ascendant  VargaAscendant   `json:"ascendant"`
	Houses     []VargaHouse     `json:"houses"`
	Placements []VargaPlacement `json:"placements"`
}

// DivisionalCharts keeps the D1…D60 order when marshalled as a JSON object.
type DivisionalCharts []*DivisionalChart

func (d DivisionalCharts) Get(code string) *DivisionalChart {
	for _, c := range d {
		if c.Code == code {
			return c
		}
	}
	return nil
}

func (d DivisionalCharts) MarshalJSON() ([]byte, error) {
	var buf bytes.Buffer
	buf.WriteByte('{')
	for i, c := range d {
		if i > 0 {
			buf.WriteByte(',')
		}
		k, _ := json.Marshal(c.Code)
		buf.Write(k)
		buf.WriteByte(':')
		v, err := json.Marshal(c)
		if err != nil {
			return nil, err
		}
		buf.Write(v)
	}
	buf.WriteByte('}')
	return buf.Bytes(), nil
}

func (d *DivisionalCharts) UnmarshalJSON(b []byte) error {
	dec := json.NewDecoder(bytes.NewReader(b))
	if _, err := dec.Token(); err != nil {
		return err
	}
	var out DivisionalCharts
	for dec.More() {
		if _, err := dec.Token(); err != nil {
			return err
		}
		var c DivisionalChart
		if err := dec.Decode(&c); err != nil {
			return err
		}
		out = append(out, &c)
	}
	*d = out
	return nil
}

// OrderedIntSlices is a JSON object of int lists that keeps insertion order.
type OrderedIntSlices struct {
	Keys   []string
	Values map[string][]int
}

func (o OrderedIntSlices) MarshalJSON() ([]byte, error) {
	var buf bytes.Buffer
	buf.WriteByte('{')
	for i, k := range o.Keys {
		if i > 0 {
			buf.WriteByte(',')
		}
		kb, _ := json.Marshal(k)
		vb, _ := json.Marshal(o.Values[k])
		buf.Write(kb)
		buf.WriteByte(':')
		buf.Write(vb)
	}
	buf.WriteByte('}')
	return buf.Bytes(), nil
}

func (o *OrderedIntSlices) UnmarshalJSON(b []byte) error {
	dec := json.NewDecoder(bytes.NewReader(b))
	if _, err := dec.Token(); err != nil {
		return err
	}
	o.Values = map[string][]int{}
	for dec.More() {
		tok, err := dec.Token()
		if err != nil {
			return err
		}
		k := tok.(string)
		var v []int
		if err := dec.Decode(&v); err != nil {
			return err
		}
		o.Keys = append(o.Keys, k)
		o.Values[k] = v
	}
	return nil
}

// OrderedInts is a JSON object of ints that keeps insertion order.
type OrderedInts struct {
	Keys   []string
	Values map[string]int
}

func (o OrderedInts) MarshalJSON() ([]byte, error) {
	var buf bytes.Buffer
	buf.WriteByte('{')
	for i, k := range o.Keys {
		if i > 0 {
			buf.WriteByte(',')
		}
		kb, _ := json.Marshal(k)
		vb, _ := json.Marshal(o.Values[k])
		buf.Write(kb)
		buf.WriteByte(':')
		buf.Write(vb)
	}
	buf.WriteByte('}')
	return buf.Bytes(), nil
}

func (o *OrderedInts) UnmarshalJSON(b []byte) error {
	dec := json.NewDecoder(bytes.NewReader(b))
	if _, err := dec.Token(); err != nil {
		return err
	}
	o.Values = map[string]int{}
	for dec.More() {
		tok, err := dec.Token()
		if err != nil {
			return err
		}
		k := tok.(string)
		var v int
		if err := dec.Decode(&v); err != nil {
			return err
		}
		o.Keys = append(o.Keys, k)
		o.Values[k] = v
	}
	return nil
}

type DashaRef struct {
	Lord      string `json:"lord"`
	StartDate string `json:"startDate"`
	EndDate   string `json:"endDate"`
}

type Pratyantardasha struct {
	Lord      string  `json:"lord"`
	Days      float64 `json:"days"`
	StartDate string  `json:"startDate"`
	EndDate   string  `json:"endDate"`
	IsCurrent bool    `json:"isCurrent"`
}

type Antardasha struct {
	MahadashaLord    string            `json:"mahadashaLord"`
	Lord             string            `json:"lord"`
	Years            float64           `json:"years"`
	StartDate        string            `json:"startDate"`
	EndDate          string            `json:"endDate"`
	IsCurrent        bool              `json:"isCurrent"`
	Pratyantardashas []Pratyantardasha `json:"pratyantardashas"`
}

type Mahadasha struct {
	Lord                  string       `json:"lord"`
	Years                 float64      `json:"years"`
	FullYears             float64      `json:"fullYears"`
	IsPartialBirthBalance bool         `json:"isPartialBirthBalance"`
	StartDate             string       `json:"startDate"`
	EndDate               string       `json:"endDate"`
	StartIso              string       `json:"startIso"`
	EndIso                string       `json:"endIso"`
	IsCurrent             bool         `json:"isCurrent"`
	Antardashas           []Antardasha `json:"antardashas"`
}

type DashaTransition struct {
	Period   string `json:"period"`
	StartsOn string `json:"startsOn"`
	EndsOn   string `json:"endsOn"`
}

type Dasha struct {
	Convention             string            `json:"convention"`
	BirthNakshatra         string            `json:"birthNakshatra"`
	BirthNakshatraPada     int               `json:"birthNakshatraPada"`
	BirthMahadashaLord     string            `json:"birthMahadashaLord"`
	BirthBalanceYears      float64           `json:"birthBalanceYears"`
	BirthBalanceFormatted  string            `json:"birthBalanceFormatted"`
	BirthBalanceDays       float64           `json:"birthBalanceDays"`
	CurrentMahadasha       DashaRef          `json:"currentMahadasha"`
	CurrentAntardasha      DashaRef          `json:"currentAntardasha"`
	CurrentPratyantardasha DashaRef          `json:"currentPratyantardasha"`
	UpcomingTransitions    []DashaTransition `json:"upcomingTransitions"`
	Mahadashas             []Mahadasha       `json:"mahadashas"`
}

type Yoga struct {
	Name                 string   `json:"name"`
	Present              bool     `json:"present"`
	Strength             string   `json:"strength"`
	Rule                 string   `json:"rule"`
	SupportingPlanets    []string `json:"supportingPlanets"`
	HousesInvolved       []int    `json:"housesInvolved"`
	QualifyingConditions string   `json:"qualifyingConditions"`
	Interpretation       string   `json:"interpretation"`
}

type Dosha struct {
	Name               string   `json:"name"`
	Status             string   `json:"status"`
	Rule               string   `json:"rule"`
	HousesInvolved     []int    `json:"housesInvolved"`
	MarsFromLagnaHouse *int     `json:"marsFromLagnaHouse,omitempty"`
	MarsFromMoonHouse  *int     `json:"marsFromMoonHouse,omitempty"`
	ExceptionsFound    []string `json:"exceptionsFound"`
	Explanation        string   `json:"explanation"`
}

type ShadbalaPlanet struct {
	Planet         string  `json:"planet"`
	SthanaBala     float64 `json:"sthanaBala"`
	DigBala        float64 `json:"digBala"`
	KalaBala       float64 `json:"kalaBala"`
	CheshtaBala    float64 `json:"cheshtaBala"`
	NaisargikaBala float64 `json:"naisargikaBala"`
	DrikBala       float64 `json:"drikBala"`
	TotalVirupas   float64 `json:"totalVirupas"`
	TotalRupas     float64 `json:"totalRupas"`
	RequiredRupas  float64 `json:"requiredRupas"`
	Ratio          float64 `json:"ratio"`
	IshtaPhala     float64 `json:"ishtaPhala,omitempty"`
	KashtaPhala    float64 `json:"kashtaPhala,omitempty"`
	MeetsThreshold bool    `json:"meetsThreshold"`
}

type Shadbala struct {
	Methodology string           `json:"methodology"`
	Planets     []ShadbalaPlanet `json:"planets"`
}

type AshtakavargaSign struct {
	SignNumber       int    `json:"signNumber"`
	SignName         string `json:"signName"`
	SignAbbr         string `json:"signAbbr"`
	HouseNumber      int    `json:"houseNumber"`
	Sarvashtakavarga int    `json:"sarvashtakavarga"`
	StrengthLabel    string `json:"strengthLabel"`
}

type Ashtakavarga struct {
	TotalSarvashtakavargaBindus int                `json:"totalSarvashtakavargaBindus"`
	Bhinnashtakavarga           OrderedIntSlices   `json:"bhinnashtakavarga"`
	BhinnTotals                 OrderedInts        `json:"bhinnTotals"`
	SarvashtakavargaBySign      []int              `json:"sarvashtakavargaBySign"`
	SignSummary                 []AshtakavargaSign `json:"signSummary"`
	HouseOverview               []AshtakavargaSign `json:"houseOverview"`
}

type TransitPlanet struct {
	Name            string `json:"name"`
	Abbr            string `json:"abbr"`
	IsTraditional   bool   `json:"isTraditional"`
	SignNumber      int    `json:"signNumber"`
	SignName        string `json:"signName"`
	DegreeFormatted string `json:"degreeFormatted"`
	HouseFromLagna  int    `json:"houseFromLagna"`
	HouseFromMoon   int    `json:"houseFromMoon"`
	NakshatraName   string `json:"nakshatraName"`
	NakshatraPada   int    `json:"nakshatraPada"`
	IsRetrograde    bool   `json:"isRetrograde"`
	RelationToNatal string `json:"relationToNatal"`
}

type SadeSati struct {
	Active      bool   `json:"active"`
	Phase       string `json:"phase"`
	Description string `json:"description"`
}

type TransitHighlights struct {
	Saturn   string `json:"saturn"`
	Jupiter  string `json:"jupiter"`
	RahuKetu string `json:"rahuKetu"`
}

type Transits struct {
	TransitDate   string            `json:"transitDate"`
	TransitUtcIso string            `json:"transitUtcIso"`
	AyanamsaDeg   float64           `json:"ayanamsaDeg"`
	Planets       []TransitPlanet   `json:"planets"`
	SadeSati      SadeSati          `json:"sadeSati"`
	KeyHighlights TransitHighlights `json:"keyHighlights"`
}

type LifeArea struct {
	Area       string `json:"area"`
	KeyFactors string `json:"keyFactors"`
	Narrative  string `json:"narrative"`
}

type InterpretationOverview struct {
	Lagna             string `json:"lagna"`
	MoonSign          string `json:"moonSign"`
	SunSign           string `json:"sunSign"`
	BirthNakshatra    string `json:"birthNakshatra"`
	CurrentMahadasha  string `json:"currentMahadasha"`
	CurrentAntardasha string `json:"currentAntardasha"`
}

type Interpretations struct {
	Disclaimer string                 `json:"disclaimer"`
	Overview   InterpretationOverview `json:"overview"`
	LifeAreas  []LifeArea             `json:"lifeAreas"`
}

type Metadata struct {
	ID            string `json:"id"`
	UserID        string `json:"userId"`
	EngineVersion string `json:"engineVersion"`
	GeneratedAt   string `json:"generatedAt"`
	GeneratedDate string `json:"generatedDate"`
	// Source names the calculation provider (empty on older records).
	Source string `json:"source,omitempty"`
}

type TimezoneConversion struct {
	TimezoneName     string `json:"timezoneName"`
	LocalIso         string `json:"localIso"`
	UtcIso           string `json:"utcIso"`
	UtcOffsetLabel   string `json:"utcOffsetLabel"`
	UtcOffsetMinutes int    `json:"utcOffsetMinutes"`
	IsDstActive      bool   `json:"isDstActive"`
	DstOffsetMinutes int    `json:"dstOffsetMinutes"`
}

type AstronomicalContext struct {
	JulianDayUt     float64 `json:"julianDayUt,omitempty"`
	JulianDayTt     float64 `json:"julianDayTt,omitempty"`
	Ayanamsa        string  `json:"ayanamsa"`
	AyanamsaLabel   string  `json:"ayanamsaLabel"`
	AyanamsaDegrees float64 `json:"ayanamsaDegrees,omitempty"`
	HouseSystem     string  `json:"houseSystem"`
	NodeType        string  `json:"nodeType"`
}

// Kundali is the full generated record returned by the API and stored as JSON.
// BirthPanchang is the Panchang at the birth moment and place.
type BirthPanchang struct {
	Weekday      string `json:"weekday"`
	Tithi        string `json:"tithi"`
	Paksha       string `json:"paksha"`
	Nakshatra    string `json:"nakshatra"`
	Yoga         string `json:"yoga"`
	Karana       string `json:"karana"`
	LunarMonth   string `json:"lunarMonth"`
	VikramSamvat int    `json:"vikramSamvat"`
	Sunrise      string `json:"sunrise"`
	Sunset       string `json:"sunset"`
	RahuKalam    string `json:"rahuKalam"`
}

type Kundali struct {
	Metadata            Metadata            `json:"metadata"`
	BirthDetails        BirthInput          `json:"birthDetails"`
	TimezoneConversion  TimezoneConversion  `json:"timezoneConversion"`
	AstronomicalContext AstronomicalContext `json:"astronomicalContext"`
	Angles              Angles              `json:"angles"`
	Houses              []House             `json:"houses"`
	Planets             []Planet            `json:"planets"`
	DivisionalCharts    DivisionalCharts    `json:"divisionalCharts"`
	VimshottariDasha    Dasha               `json:"vimshottariDasha"`
	Yogas               []Yoga              `json:"yogas"`
	Doshas              []Dosha             `json:"doshas"`
	Shadbala            Shadbala            `json:"shadbala"`
	Ashtakavarga        Ashtakavarga        `json:"ashtakavarga"`
	Transits            Transits            `json:"transits"`
	Interpretations     Interpretations     `json:"interpretations"`
	BirthPanchang       *BirthPanchang      `json:"birthPanchang,omitempty"`
}
