package engine

import (
	"fmt"
	"math"
)

// Small, purely arithmetic or table-driven helpers applied on top of the
// positions FreeAstroAPI returns. No astronomy is computed here.

type planetMap map[string]*Planet

func mapPlanets(planets []Planet) planetMap {
	m := planetMap{}
	for i := range planets {
		m[planets[i].Name] = &planets[i]
	}
	return m
}

func houseLordMap(houses []House) map[int]string {
	m := map[int]string{}
	for _, h := range houses {
		m[h.HouseNumber] = h.HouseLord
	}
	return m
}

func angularDist(a, b float64) float64 {
	d := math.Abs(a - b)
	return math.Min(d, 360.0-d)
}

func signOf(lon float64) signInfo { return zodiacSigns[imod(int(floorDiv(pyMod(lon, 360), 30.0)), 12)] }

func signByNumber(n int) signInfo {
	if n < 1 || n > 12 {
		n = 1
	}
	return zodiacSigns[n-1]
}

func checkCombustion(name string, sid, sunSid float64, isRetro bool) (bool, float64) {
	dist := angularDist(sid, sunSid)
	o, ok := combustionOrbs[name]
	if !ok {
		return false, dist
	}
	threshold := o.Direct
	if isRetro {
		threshold = o.Retro
	}
	return dist <= threshold, dist
}

func evaluateDignity(name string, signNum int, degInSign float64, signLord string) string {
	if contains(outerPlanets, name) {
		return "Supplementary Outer Planet"
	}
	if ex, ok := exaltationSign[name]; ok && ex.Sign == signNum {
		return "Exalted (Uchcha)"
	}
	if db, ok := debilitationSign[name]; ok && db.Sign == signNum {
		return "Debilitated (Neecha)"
	}
	if mt, ok := moolatrikonaRanges[name]; ok && signNum == mt.Sign && mt.Start <= degInSign && degInSign < mt.End {
		return "Moolatrikona"
	}
	if contains(ownSigns[name], signNum) || signLord == name {
		return "Own Sign (Swakshetra)"
	}
	if contains(naturalFriends[name], signLord) {
		return "Friendly Sign (Mitra)"
	}
	if contains(naturalEnemies[name], signLord) {
		return "Enemy Sign (Shatru)"
	}
	return "Neutral Sign (Sama)"
}

// houseForLongitude places a longitude in the natal houses: by sign for
// whole-sign houses, otherwise between successive cusps.
func houseForLongitude(lon float64, houses []House, houseSystem string) int {
	if len(houses) != 12 {
		return 1
	}
	lon = pyMod(lon, 360.0)
	if houseSystem == "wholeSign" {
		return imod(signOf(lon).Number-houses[0].SignNumber, 12) + 1
	}
	for idx := 0; idx < 12; idx++ {
		start := houses[idx].CuspLongitude
		end := houses[(idx+1)%12].CuspLongitude
		if start <= end {
			if start <= lon && lon < end {
				return idx + 1
			}
		} else if lon >= start || lon < end {
			return idx + 1
		}
	}
	return 1
}

type vargaMeta struct {
	Division                    int
	Code, Name, Sanskrit, Focus string
}

// divisionalMetadata lists the sixteen calibrated vargas FreeAstroAPI returns.
var divisionalMetadata = []vargaMeta{
	{1, "D1", "Rashi Chart", "Rashi", "Overall life blueprint, body, and natal houses"},
	{2, "D2", "Hora Chart", "Hora", "Wealth, liquid resources, and financial prosperity"},
	{3, "D3", "Drekkana Chart", "Drekkana", "Siblings, courage, initiative, and self-effort"},
	{4, "D4", "Chaturthamsha Chart", "Chaturthamsha", "Fixed assets, property, home, and fortune"},
	{5, "D5", "Panchamsha Chart", "Panchamsha", "Fame, power, authority, and merit from past deeds"},
	{7, "D7", "Saptamsha Chart", "Saptamsha", "Children, progeny, and creative legacy"},
	{9, "D9", "Navamsa Chart", "Navamsa", "Marriage, dharma, inner strength, and planetary fruit"},
	{10, "D10", "Dashamsha Chart", "Dashamsha", "Career, profession, authority, and public status"},
	{12, "D12", "Dwadashamsha Chart", "Dwadashamsha", "Parents, lineage, and ancestral heritage"},
	{16, "D16", "Shodashamsha Chart", "Shodashamsha", "Vehicles, comforts, conveyances, and luxuries"},
	{20, "D20", "Vimshamsha Chart", "Vimshamsha", "Spiritual devotion, sadhana, and religious inclination"},
	{24, "D24", "Chaturvimshamsha Chart", "Siddhamsha", "Higher education, scholarship, and learning"},
	{27, "D27", "Saptavimshamsha Chart", "Bhamsa", "Innate vitality, stamina, and personal strengths"},
	{30, "D30", "Trimshamsha Chart", "Trimshamsha", "Challenges, vulnerabilities, and karmic tests"},
	{40, "D40", "Khavedamsha Chart", "Khavedamsha", "Maternal legacy and auspicious or inauspicious effects"},
	{45, "D45", "Akshavedamsha Chart", "Akshavedamsha", "Paternal legacy, character, and general conduct"},
	{60, "D60", "Shashtiamsha Chart", "Shashtiamsha", "Fine karmic distinctions and subtle past-life imprint"},
}

func vargaDivisions() []int {
	out := make([]int, len(divisionalMetadata))
	for i, m := range divisionalMetadata {
		out[i] = m.Division
	}
	return out
}

func vargaDignity(name string, signNum int) string {
	if ex, ok := exaltationSign[name]; ok && ex.Sign == signNum {
		return "Exalted"
	}
	if db, ok := debilitationSign[name]; ok && db.Sign == signNum {
		return "Debilitated"
	}
	if contains(ownSigns[name], signNum) {
		return "Own Sign"
	}
	return "Placed"
}

func d1ToD9Relation(d1, d9 int) string {
	if d1 == d9 {
		return "Vargottama (Same sign in D1 & D9)"
	}
	dist := imod(d9-d1, 12) + 1
	switch dist {
	case 5, 9:
		return fmt.Sprintf("Trikona shift (%s from D1 sign)", ordinal(dist))
	case 4, 7, 10:
		return fmt.Sprintf("Kendra shift (%s from D1 sign)", ordinal(dist))
	case 6, 8, 12:
		return fmt.Sprintf("Dusthana shift (%s from D1 sign)", ordinal(dist))
	}
	return fmt.Sprintf("%s sign from D1", ordinal(dist))
}

func evaluateSadeSati(house int, saturnSign, moonSign string) SadeSati {
	switch house {
	case 12:
		return SadeSati{true, "Rising Phase (First 2.5 Years)", fmt.Sprintf("Saturn in %s occupies the 12th sign from natal Moon in %s, initiating expenditure review and inner discipline.", saturnSign, moonSign)}
	case 1:
		return SadeSati{true, "Peak Phase (Middle 2.5 Years)", fmt.Sprintf("Saturn transits directly over natal Moon sign %s, emphasizing personal maturity, patience, and structured focus.", moonSign)}
	case 2:
		return SadeSati{true, "Setting Phase (Final 2.5 Years)", fmt.Sprintf("Saturn in %s occupies the 2nd sign from natal Moon in %s, encouraging steady financial consolidation.", saturnSign, moonSign)}
	case 4, 8:
		return SadeSati{false, fmt.Sprintf("Dhaiya / Ashtama Shani (%s from Moon)", ordinal(house)), fmt.Sprintf("Sade Sati is inactive, though Saturn occupies the %s sign from natal Moon, favoring methodical caution.", ordinal(house))}
	}
	return SadeSati{false, "Not Active", fmt.Sprintf("Saturn in %s (%s from natal Moon in %s) is outside the Sade Sati 12-1-2 window.", saturnSign, ordinal(house), moonSign)}
}

func formatYearsToYmd(years float64) string {
	whole := int(years)
	remMonths := (years - float64(whole)) * 12.0
	months := int(remMonths)
	days := int(math.RoundToEven((remMonths - float64(months)) * 30.436875))
	return fmt.Sprintf("%dy %dm %dd", whole, months, days)
}

func collectUpcomingTransitions(mahas []Mahadasha, refDate string) []DashaTransition {
	out := []DashaTransition{}
	for _, m := range mahas {
		for _, a := range m.Antardashas {
			if a.StartDate > refDate {
				out = append(out, DashaTransition{Period: m.Lord + " / " + a.Lord, StartsOn: a.StartDate, EndsOn: a.EndDate})
				if len(out) >= 5 {
					return out
				}
			}
		}
	}
	return out
}

func vimshottariYears(lord string) float64 {
	for _, s := range vimshottariSequence {
		if s.Lord == lord {
			return s.Years
		}
	}
	return 0
}

// ordinal formats 1 → "1st", 2 → "2nd", 11 → "11th".
func ordinal(n int) string {
	suffix := "th"
	if n%100 < 11 || n%100 > 13 {
		switch n % 10 {
		case 1:
			suffix = "st"
		case 2:
			suffix = "nd"
		case 3:
			suffix = "rd"
		}
	}
	return fmt.Sprintf("%d%s", n, suffix)
}
