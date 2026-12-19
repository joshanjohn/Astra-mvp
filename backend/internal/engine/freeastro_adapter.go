package engine

import (
	"fmt"
	"sort"
	"strconv"
	"strings"
)

// This file maps FreeAstroAPI V2 responses onto the app's Kundali shape, so
// storage, the PDF and the frontend keep one stable contract.

// ProviderName is recorded in Metadata.Source.
const ProviderName = "FreeAstroAPI v2"

var apiAyanamsha = map[string]string{
	"lahiri": "lahiri", "raman": "raman", "kp": "kp", "faganBradley": "fagan_bradley",
}

var apiHouseSystem = map[string]string{
	"wholeSign": "whole_sign", "equal": "equal", "sripati": "sripati", "placidus": "placidus",
}

// APIAyanamsha converts the app's ayanamsa option to the API value.
func APIAyanamsha(a string) string {
	if v, ok := apiAyanamsha[a]; ok {
		return v
	}
	return "lahiri"
}

// APIHouseSystem converts the app's house-system option to the API value.
func APIHouseSystem(h string) string {
	if v, ok := apiHouseSystem[h]; ok {
		return v
	}
	return "whole_sign"
}

// BirthParams builds the common FreeAstroAPI birth fields from stored input.
// tzName must be an IANA zone (already resolved by geo.TimezoneService).
func BirthParams(b BirthInput, tzName string) (map[string]any, error) {
	var y, m, d, hh, mm int
	if _, err := fmt.Sscanf(b.BirthDate, "%d-%d-%d", &y, &m, &d); err != nil {
		return nil, fmt.Errorf("invalid birth date %q", b.BirthDate)
	}
	if _, err := fmt.Sscanf(b.BirthTime, "%d:%d", &hh, &mm); err != nil {
		return nil, fmt.Errorf("invalid birth time %q", b.BirthTime)
	}
	nodeType := b.NodeType
	if nodeType != "true" {
		nodeType = "mean"
	}
	return map[string]any{
		"year": y, "month": m, "day": d, "hour": hh, "minute": mm,
		"lat": b.Latitude, "lng": b.Longitude, "tz_str": tzName,
		"ayanamsha":    APIAyanamsha(b.Ayanamsa),
		"house_system": APIHouseSystem(b.HouseSystem),
		"node_type":    nodeType,
	}, nil
}

type apiNakshatra struct {
	ID   int    `json:"id"`
	Name string `json:"name"`
	Pada int    `json:"pada"`
	Lord string `json:"lord"`
}

type apiPlanet struct {
	Name           string  `json:"name"`
	AbsoluteDegree float64 `json:"absolute_degree"`
	SignID         int     `json:"sign_id"`
	DegreeInSign   float64 `json:"degree_in_sign"`
	House          int     `json:"house"`
	IsRetrograde   bool    `json:"is_retrograde"`
}

type apiHouse struct {
	House      int     `json:"house"`
	SignID     int     `json:"sign_id"`
	DegreeCusp float64 `json:"degree_cusp"`
}

type apiSadeSati struct {
	Active      bool    `json:"active"`
	Phase       *string `json:"phase"`
	Description string  `json:"description"`
}

type apiChart struct {
	Ascendant struct {
		Degree    float64      `json:"degree"`
		SignID    int          `json:"sign_id"`
		Nakshatra apiNakshatra `json:"nakshatra"`
	} `json:"ascendant"`
	Planets  []apiPlanet `json:"planets"`
	Houses   []apiHouse  `json:"houses"`
	SadeSati apiSadeSati `json:"sade_sati"`
}

type apiVarga struct {
	Division  int `json:"division"`
	Ascendant struct {
		SignID int      `json:"sign_id"`
		Degree *float64 `json:"degree"`
	} `json:"ascendant"`
	Planets []struct {
		Name   string `json:"name"`
		SignID int    `json:"sign_id"`
		House  int    `json:"house"`
	} `json:"planets"`
}

type apiDashaPeriod struct {
	Level         string           `json:"level"`
	Lord          string           `json:"lord"`
	Start         string           `json:"start"`
	End           string           `json:"end"`
	DurationYears float64          `json:"duration_years"`
	SubPeriods    []apiDashaPeriod `json:"sub_periods"`
}

type apiDasha struct {
	MoonNakshatra apiNakshatra `json:"moon_nakshatra"`
	BirthBalance  struct {
		Lord              string  `json:"lord"`
		FullDurationYears float64 `json:"full_duration_years"`
		RemainingYears    float64 `json:"remaining_years"`
	} `json:"birth_balance"`
	ActivePeriods []apiDashaPeriod `json:"active_periods"`
	Timeline      []apiDashaPeriod `json:"timeline"`
	Metadata      struct {
		RulesetVersion string `json:"ruleset_version"`
		ReferenceDate  string `json:"reference_date"`
	} `json:"metadata"`
}

type apiYoga struct {
	ID             string   `json:"id"`
	Name           string   `json:"name"`
	Type           string   `json:"type"`
	Category       string   `json:"category"`
	Active         bool     `json:"active"`
	Description    string   `json:"description"`
	Planets        []string `json:"planets"`
	HousesInvolved []int    `json:"houses_involved"`
	Strength       string   `json:"strength"`
	Evidence       []struct {
		Kind    string `json:"kind"`
		Message string `json:"message"`
	} `json:"evidence"`
}

type apiShadbalaRow struct {
	SthanaBala         float64 `json:"sthana_bala"`
	DigBala            float64 `json:"dig_bala"`
	KalaBala           float64 `json:"kala_bala"`
	CheshtaBala        float64 `json:"cheshta_bala"`
	NaisargikaBala     float64 `json:"naisargika_bala"`
	DrikBala           float64 `json:"drik_bala"`
	Total              float64 `json:"total"`
	ShadbalaInRupas    float64 `json:"shadbala_in_rupas"`
	MinimumRequirement float64 `json:"minimum_requirements"`
	Ratio              float64 `json:"ratio"`
}

type apiPanchang struct {
	Sunrise string `json:"sunrise"`
	Sunset  string `json:"sunset"`
	Weekday struct {
		Name string `json:"name"`
	} `json:"weekday"`
	LunarMonth struct {
		Name         string `json:"name"`
		VikramSamvat int    `json:"vikram_samvat"`
	} `json:"lunar_month"`
	RequestTime struct {
		Tithi struct {
			Name   string `json:"name"`
			Paksha string `json:"paksha"`
		} `json:"tithi"`
		Nakshatra struct {
			Name string `json:"name"`
			Pada int    `json:"pada"`
		} `json:"nakshatra"`
		Yoga struct {
			Name string `json:"name"`
		} `json:"yoga"`
		Karana struct {
			Name string `json:"name"`
		} `json:"karana"`
	} `json:"request_time_panchang"`
	RahuKalam struct {
		Start string `json:"start"`
		End   string `json:"end"`
	} `json:"rahu_kalam"`
}

// CalculateResponse is the subset of POST /api/v2/vedic/calculate we use.
type CalculateResponse struct {
	Chart  apiChart `json:"chart"`
	Vargas struct {
		Vargas map[string]apiVarga `json:"vargas"`
	} `json:"vargas"`
	Dasha        apiDasha                  `json:"vimshottari_dasha"`
	Yogas        struct{ Yogas []apiYoga } `json:"yogas"`
	Panchang     *apiPanchang              `json:"panchang"`
	Shadbala     map[string]apiShadbalaRow `json:"shadbala"`
	Ashtakavarga struct {
		Sarva       []int            `json:"sarvashtakavarga"`
		Bhinna      map[string][]int `json:"bhinnashtakavarga"`
		TotalPoints int              `json:"total_points"`
	} `json:"ashtakavarga"`
}

// ChartResponse is the subset of POST /api/v2/vedic/chart we use.
type ChartResponse = apiChart

// calculateRequest builds the single call that yields a full Kundali.
func calculateRequest(params map[string]any, referenceDate string) map[string]any {
	body := map[string]any{}
	for k, v := range params {
		body[k] = v
	}
	body["vargas"] = vargaDivisions()
	body["include_yogas"] = true
	body["include_panchang"] = true
	body["include_shadbala"] = true
	body["include_ashtakavarga"] = true
	body["dasha_levels"] = 3
	body["reference_date"] = referenceDate
	return body
}

func buildAngle(label string, sid float64) Angle {
	sign := signOf(sid)
	deg := pyMod(sid, 30.0)
	return Angle{
		Label: label, SiderealLongitude: pyRound(pyMod(sid, 360), 6),
		SignNumber: sign.Number, SignName: sign.Name, SanskritName: sign.Sanskrit, SignAbbr: sign.Abbr,
		SignLord: sign.Lord, DegreeInSign: pyRound(deg, 6), DegreeFormatted: formatDms(deg),
		Nakshatra: analyzeNakshatra(sid),
	}
}

func mapHouses(api []apiHouse, ascLon float64, houseSystem string) []House {
	houses := make([]House, 12)
	ascSign := signOf(ascLon).Number
	for i := 0; i < 12; i++ {
		s := signByNumber((ascSign-1+i)%12 + 1)
		cusp := float64(s.Number-1) * 30.0
		if i < len(api) && api[i].House == i+1 {
			s = signByNumber(api[i].SignID)
			if houseSystem == "wholeSign" {
				cusp = float64(s.Number-1) * 30.0
			} else {
				cusp = pyMod(api[i].DegreeCusp, 360)
			}
		}
		houses[i] = House{
			HouseNumber: i + 1, CuspLongitude: pyRound(cusp, 6), SignNumber: s.Number,
			SignName: s.Name, SanskritName: s.Sanskrit, SignAbbr: s.Abbr, HouseLord: s.Lord,
			CuspDegreeFormatted: formatDms(pyMod(cusp, 30.0)), Planets: []string{},
		}
	}
	return houses
}

func mapPlanetsFromAPI(api []apiPlanet, houses []House, houseSystem, nodeType string) []Planet {
	sunLon := 0.0
	for _, p := range api {
		if p.Name == "Sun" {
			sunLon = p.AbsoluteDegree
		}
	}
	out := make([]Planet, 0, len(api))
	for _, p := range api {
		sid := pyMod(p.AbsoluteDegree, 360)
		sign := signOf(sid)
		if p.SignID >= 1 && p.SignID <= 12 {
			sign = signByNumber(p.SignID)
		}
		deg := pyMod(sid, 30)
		isRetro := p.IsRetrograde
		if (p.Name == "Rahu" || p.Name == "Ketu") && nodeType == "mean" {
			isRetro = true
		}
		motion := "Direct"
		if isRetro {
			motion = "Retrograde"
		}
		isCombust, dist := checkCombustion(p.Name, sid, sunLon, isRetro)
		var sunDist *float64
		if p.Name != "Sun" {
			v := pyRound(dist, 4)
			sunDist = &v
		}
		house := p.House
		if house < 1 || house > 12 {
			house = houseForLongitude(sid, houses, houseSystem)
		}
		out = append(out, Planet{
			Name: p.Name, Abbr: planetAbbr[p.Name], IsTraditional: contains(traditionalGrahas, p.Name),
			SiderealLongitude: pyRound(sid, 6), SignNumber: sign.Number, SignName: sign.Name,
			SanskritSign: sign.Sanskrit, SignAbbr: sign.Abbr, SignLord: sign.Lord,
			DegreeInSign: pyRound(deg, 6), DegreeFormatted: formatDms(deg), House: house,
			Nakshatra: analyzeNakshatra(sid), IsRetrograde: isRetro, MotionStatus: motion,
			IsCombust: isCombust, SunDistanceDeg: sunDist,
			Dignity: evaluateDignity(p.Name, sign.Number, deg, sign.Lord),
		})
		if contains(traditionalGrahas, p.Name) {
			houses[house-1].Planets = append(houses[house-1].Planets, p.Name)
		}
	}
	return out
}

func mapVargas(api map[string]apiVarga, ascLon float64, planets []Planet) DivisionalCharts {
	natal := mapPlanets(planets)
	charts := make(DivisionalCharts, 0, len(divisionalMetadata))
	for _, meta := range divisionalMetadata {
		v, ok := api[meta.Code]
		if !ok {
			continue
		}
		n := float64(meta.Division)
		ascSign := v.Ascendant.SignID
		ascDeg := pyMod(pyMod(ascLon, 30)*n, 30)
		ascInfo := signByNumber(ascSign)
		houses := make([]VargaHouse, 12)
		for i := 0; i < 12; i++ {
			s := signByNumber((ascSign-1+i)%12 + 1)
			houses[i] = VargaHouse{HouseNumber: i + 1, SignNumber: s.Number, SignName: s.Name,
				SanskritName: s.Sanskrit, SignAbbr: s.Abbr, HouseLord: s.Lord, Planets: []VargaHousePlanet{}}
		}
		placements := make([]VargaPlacement, 0, len(v.Planets))
		for _, vp := range v.Planets {
			p := natal[vp.Name]
			if p == nil {
				continue
			}
			info := signByNumber(vp.SignID)
			houseNum := imod(vp.SignID-ascSign, 12) + 1
			// Each varga sign spans 30/n degrees of the natal sign, so the
			// position inside the varga sign is the natal degree scaled by n.
			pDeg := pyMod(p.DegreeInSign*n, 30)
			dignity := vargaDignity(vp.Name, vp.SignID)
			isVargottama := meta.Code == "D9" && vp.SignID == p.SignNumber
			houses[houseNum-1].Planets = append(houses[houseNum-1].Planets, VargaHousePlanet{
				Name: vp.Name, Abbr: planetAbbr[vp.Name], IsRetrograde: p.IsRetrograde,
				DegreeFormatted: formatDms(pDeg), Dignity: dignity, IsVargottama: isVargottama,
			})
			entry := VargaPlacement{
				Name: vp.Name, Abbr: planetAbbr[vp.Name], SignNumber: vp.SignID, SignName: info.Name,
				SanskritSign: info.Sanskrit, SignAbbr: info.Abbr, House: houseNum,
				DegreeInSign: pyRound(pDeg, 4), DegreeFormatted: formatDms(pDeg), Dignity: dignity,
				IsRetrograde: p.IsRetrograde,
			}
			if meta.Code == "D9" {
				vg := isVargottama
				entry.IsVargottama = &vg
				entry.D1SignName = p.SignName
				entry.D1ToD9Relation = d1ToD9Relation(p.SignNumber, vp.SignID)
			}
			placements = append(placements, entry)
		}
		charts = append(charts, &DivisionalChart{
			Code: meta.Code, Name: meta.Name, Sanskrit: meta.Sanskrit, Focus: meta.Focus,
			Ascendant: VargaAscendant{SignNumber: ascSign, SignName: ascInfo.Name, SanskritName: ascInfo.Sanskrit,
				SignAbbr: ascInfo.Abbr, SignLord: ascInfo.Lord, DegreeInSign: pyRound(ascDeg, 4),
				DegreeFormatted: formatDms(ascDeg)},
			Houses: houses, Placements: placements,
		})
	}
	return charts
}

func inPeriod(ref, start, end string) bool { return start <= ref && ref < end }

func mapDasha(api apiDasha, refDate string) Dasha {
	mahas := make([]Mahadasha, 0, len(api.Timeline))
	for i, m := range api.Timeline {
		antars := make([]Antardasha, 0, len(m.SubPeriods))
		for _, a := range m.SubPeriods {
			praty := make([]Pratyantardasha, 0, len(a.SubPeriods))
			for _, p := range a.SubPeriods {
				praty = append(praty, Pratyantardasha{
					Lord: p.Lord, Days: pyRound(p.DurationYears*TropicalYearDays, 1),
					StartDate: p.Start, EndDate: p.End, IsCurrent: inPeriod(refDate, p.Start, p.End),
				})
			}
			antars = append(antars, Antardasha{
				MahadashaLord: m.Lord, Lord: a.Lord, Years: pyRound(a.DurationYears, 4),
				StartDate: a.Start, EndDate: a.End, IsCurrent: inPeriod(refDate, a.Start, a.End),
				Pratyantardashas: praty,
			})
		}
		mahas = append(mahas, Mahadasha{
			Lord: m.Lord, Years: pyRound(m.DurationYears, 4), FullYears: vimshottariYears(m.Lord),
			IsPartialBirthBalance: i == 0, StartDate: m.Start, EndDate: m.End,
			StartIso: m.Start, EndIso: m.End, IsCurrent: inPeriod(refDate, m.Start, m.End),
			Antardashas: antars,
		})
	}
	current := map[string]DashaRef{}
	for _, p := range api.ActivePeriods {
		current[p.Level] = DashaRef{Lord: p.Lord, StartDate: p.Start, EndDate: p.End}
	}
	// Fall back to the timeline flags for any level the API did not list.
	for _, m := range mahas {
		if !m.IsCurrent {
			continue
		}
		if _, ok := current["Mahadasha"]; !ok {
			current["Mahadasha"] = DashaRef{m.Lord, m.StartDate, m.EndDate}
		}
		for _, a := range m.Antardashas {
			if !a.IsCurrent {
				continue
			}
			if _, ok := current["Antardasha"]; !ok {
				current["Antardasha"] = DashaRef{a.Lord, a.StartDate, a.EndDate}
			}
			for _, p := range a.Pratyantardashas {
				if _, ok := current["Pratyantardasha"]; !ok && p.IsCurrent {
					current["Pratyantardasha"] = DashaRef{p.Lord, p.StartDate, p.EndDate}
				}
			}
		}
	}
	balance := api.BirthBalance.RemainingYears
	return Dasha{
		Convention:             "Parashari Vimshottari (120 years), calculated by " + ProviderName,
		BirthNakshatra:         api.MoonNakshatra.Name,
		BirthNakshatraPada:     api.MoonNakshatra.Pada,
		BirthMahadashaLord:     api.BirthBalance.Lord,
		BirthBalanceYears:      pyRound(balance, 4),
		BirthBalanceFormatted:  formatYearsToYmd(balance),
		BirthBalanceDays:       pyRound(balance*TropicalYearDays, 2),
		CurrentMahadasha:       current["Mahadasha"],
		CurrentAntardasha:      current["Antardasha"],
		CurrentPratyantardasha: current["Pratyantardasha"],
		UpcomingTransitions:    collectUpcomingTransitions(mahas, refDate),
		Mahadashas:             mahas,
	}
}

var yogaTypeLabels = map[string]string{
	"raj_yoga": "Raja Yoga", "dhana_yoga": "Dhana Yoga", "auspicious": "Auspicious Yoga", "dosha": "Dosha",
}

func evidenceMessages(y apiYoga, match func(kind string) bool) []string {
	out := []string{}
	for _, e := range y.Evidence {
		if match(e.Kind) && e.Message != "" {
			out = append(out, e.Message)
		}
	}
	return out
}

func isMitigation(kind string) bool {
	k := strings.ToLower(kind)
	return strings.Contains(k, "cancel") || strings.Contains(k, "weaken") || strings.Contains(k, "exception")
}

func mapYogasAndDoshas(api []apiYoga, planets []Planet, sade apiSadeSati) ([]Yoga, []Dosha) {
	pm := mapPlanets(planets)
	yogas := []Yoga{}
	doshas := []Dosha{}
	for _, y := range api {
		houses := y.HousesInvolved
		if houses == nil {
			houses = []int{}
		}
		if y.Type == "dosha" {
			status := "Not Present"
			exceptions := evidenceMessages(y, isMitigation)
			if y.Active {
				status = "Confirmed combination"
				if len(exceptions) > 0 {
					status = "Conditional combination"
				}
			}
			explanation := strings.Join(evidenceMessages(y, func(k string) bool { return !isMitigation(k) }), " ")
			if explanation == "" {
				explanation = y.Description
			}
			d := Dosha{Name: y.Name, Status: status, Rule: y.Description, HousesInvolved: houses,
				ExceptionsFound: exceptions, Explanation: explanation}
			if y.ID == "manglik_dosha" {
				if mars, moon := pm["Mars"], pm["Moon"]; mars != nil && moon != nil {
					fromLagna := mars.House
					fromMoon := imod(mars.SignNumber-moon.SignNumber, 12) + 1
					d.MarsFromLagnaHouse, d.MarsFromMoonHouse = &fromLagna, &fromMoon
				}
			}
			doshas = append(doshas, d)
			continue
		}
		planetsInvolved := y.Planets
		if planetsInvolved == nil {
			planetsInvolved = []string{}
		}
		label := yogaTypeLabels[y.Type]
		if label == "" {
			label = strings.ReplaceAll(y.Type, "_", " ")
		}
		strength := y.Strength
		if !y.Active {
			strength = "Not Present"
		}
		yogas = append(yogas, Yoga{
			Name: y.Name, Present: y.Active, Strength: strength, Rule: y.Description,
			SupportingPlanets: planetsInvolved, HousesInvolved: houses,
			QualifyingConditions: strings.Join(evidenceMessages(y, func(string) bool { return true }), " "),
			Interpretation:       fmt.Sprintf("%s — %s.", label, y.Category),
		})
	}
	status := "Not Present"
	if sade.Active {
		status = "Confirmed combination"
	}
	phase := ""
	if sade.Phase != nil {
		phase = *sade.Phase
	}
	explanation := sade.Description
	if phase != "" {
		explanation = fmt.Sprintf("%s (%s phase).", strings.TrimSuffix(sade.Description, "."), phase)
	}
	doshas = append(doshas, Dosha{Name: "Sade Sati (Saturn over natal Moon)", Status: status,
		Rule: "Saturn transiting the 12th, 1st or 2nd sign from the natal Moon.", HousesInvolved: []int{},
		ExceptionsFound: []string{}, Explanation: explanation})
	return yogas, doshas
}

var shadbalaOrder = []string{"Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"}

func mapShadbala(api map[string]apiShadbalaRow) Shadbala {
	rows := []ShadbalaPlanet{}
	for _, name := range shadbalaOrder {
		r, ok := api[name]
		if !ok {
			continue
		}
		rows = append(rows, ShadbalaPlanet{
			Planet: name, SthanaBala: r.SthanaBala, DigBala: r.DigBala, KalaBala: r.KalaBala,
			CheshtaBala: r.CheshtaBala, NaisargikaBala: r.NaisargikaBala, DrikBala: r.DrikBala,
			TotalVirupas: r.Total, TotalRupas: r.ShadbalaInRupas, RequiredRupas: r.MinimumRequirement,
			Ratio: r.Ratio, MeetsThreshold: r.ShadbalaInRupas >= r.MinimumRequirement,
		})
	}
	return Shadbala{
		Methodology: "Parashari Shadbala in Virupas (60 Virupas = 1 Rupa) across Sthana, Dig, Kala, Cheshta, Naisargika and Drik components, calculated by " + ProviderName + ".",
		Planets:     rows,
	}
}

func mapAshtakavarga(sarva []int, bhinnaAPI map[string][]int, ascSign int) Ashtakavarga {
	bhinna := OrderedIntSlices{Values: map[string][]int{}}
	totals := OrderedInts{Values: map[string]int{}}
	for _, name := range shadbalaOrder {
		b, ok := bhinnaAPI[name]
		if !ok || len(b) != 12 {
			continue
		}
		sum := 0
		for _, x := range b {
			sum += x
		}
		bhinna.Keys = append(bhinna.Keys, name)
		bhinna.Values[name] = b
		totals.Keys = append(totals.Keys, name)
		totals.Values[name] = sum
	}
	if len(sarva) != 12 {
		sarva = make([]int, 12)
	}
	summary := make([]AshtakavargaSign, 12)
	total := 0
	for idx, s := range zodiacSigns {
		b := sarva[idx]
		total += b
		label := "Sensitive (<25 Bindus)"
		if b >= 30 {
			label = "Strong (30+ Bindus)"
		} else if b >= 25 {
			label = "Average (25–29 Bindus)"
		}
		summary[idx] = AshtakavargaSign{SignNumber: s.Number, SignName: s.Name, SignAbbr: s.Abbr,
			HouseNumber: imod(s.Number-ascSign, 12) + 1, Sarvashtakavarga: b, StrengthLabel: label}
	}
	overview := append([]AshtakavargaSign(nil), summary...)
	sort.SliceStable(overview, func(i, j int) bool { return overview[i].HouseNumber < overview[j].HouseNumber })
	return Ashtakavarga{
		TotalSarvashtakavargaBindus: total, Bhinnashtakavarga: bhinna, BhinnTotals: totals,
		SarvashtakavargaBySign: sarva, SignSummary: summary, HouseOverview: overview,
	}
}

func mapPanchang(p *apiPanchang) *BirthPanchang {
	if p == nil {
		return nil
	}
	nak := p.RequestTime.Nakshatra.Name
	if p.RequestTime.Nakshatra.Pada > 0 {
		nak += " (Pada " + strconv.Itoa(p.RequestTime.Nakshatra.Pada) + ")"
	}
	rahu := ""
	if p.RahuKalam.Start != "" {
		rahu = p.RahuKalam.Start + "–" + p.RahuKalam.End
	}
	return &BirthPanchang{
		Weekday: p.Weekday.Name, Tithi: p.RequestTime.Tithi.Name, Paksha: p.RequestTime.Tithi.Paksha,
		Nakshatra: nak, Yoga: p.RequestTime.Yoga.Name, Karana: p.RequestTime.Karana.Name,
		LunarMonth: p.LunarMonth.Name, VikramSamvat: p.LunarMonth.VikramSamvat,
		Sunrise: p.Sunrise, Sunset: p.Sunset, RahuKalam: rahu,
	}
}

// transitsFromChart builds the Gochar snapshot for transit positions
// (geocentric, so independent of place) against the natal chart.
func transitsFromChart(c apiChart, natalPlanets []Planet, natalHouses []House, houseSystem, nodeType, transitDate string) Transits {
	natal := mapPlanets(natalPlanets)
	moon := natal["Moon"]
	moonSign := 1
	moonName := ""
	if moon != nil {
		moonSign, moonName = moon.SignNumber, moon.SignName
	}
	out := make([]TransitPlanet, 0, len(c.Planets))
	byName := map[string]TransitPlanet{}
	for _, p := range c.Planets {
		sid := pyMod(p.AbsoluteDegree, 360)
		sign := signOf(sid)
		nak := analyzeNakshatra(sid)
		retro := p.IsRetrograde || ((p.Name == "Rahu" || p.Name == "Ketu") && nodeType == "mean")
		relation := "Transit progression"
		if n, ok := natal[p.Name]; ok {
			sep := pyRound(angularDist(sid, n.SiderealLongitude), 2)
			switch {
			case sep <= 10.0:
				relation = fmt.Sprintf("Exact Natal Return / Conjunction (%s°)", pyRepr(sep))
			case sep >= 170.0:
				relation = fmt.Sprintf("Natal Opposition (%s°)", pyRepr(sep))
			case sep >= 112.0 && sep <= 128.0:
				relation = fmt.Sprintf("Harmonious Trine (%s°)", pyRepr(sep))
			}
		}
		tp := TransitPlanet{
			Name: p.Name, Abbr: planetAbbr[p.Name], IsTraditional: contains(traditionalGrahas, p.Name),
			SignNumber: sign.Number, SignName: sign.Name, DegreeFormatted: formatDms(pyMod(sid, 30)),
			HouseFromLagna: houseForLongitude(sid, natalHouses, houseSystem),
			HouseFromMoon:  imod(sign.Number-moonSign, 12) + 1,
			NakshatraName:  nak.Name, NakshatraPada: nak.Pada, IsRetrograde: retro, RelationToNatal: relation,
		}
		out = append(out, tp)
		byName[p.Name] = tp
	}
	sat, jup, rahu, ketu := byName["Saturn"], byName["Jupiter"], byName["Rahu"], byName["Ketu"]
	return Transits{
		TransitDate: transitDate, TransitUtcIso: transitDate + "T12:00:00+00:00", Planets: out,
		SadeSati: evaluateSadeSati(sat.HouseFromMoon, sat.SignName, moonName),
		KeyHighlights: TransitHighlights{
			Saturn:   fmt.Sprintf("Saturn transits %s (House %d from Lagna, House %d from Moon).", sat.SignName, sat.HouseFromLagna, sat.HouseFromMoon),
			Jupiter:  fmt.Sprintf("Jupiter transits %s (House %d from Lagna, House %d from Moon).", jup.SignName, jup.HouseFromLagna, jup.HouseFromMoon),
			RahuKetu: fmt.Sprintf("Nodal axis across %s (Rahu H%d) and %s (Ketu H%d).", rahu.SignName, rahu.HouseFromLagna, ketu.SignName, ketu.HouseFromLagna),
		},
	}
}
