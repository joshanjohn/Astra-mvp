package engine

// EngineVersion identifies the calculation engine stored with each record.
const EngineVersion = "2.0.0-freeastroapi-v2"

// TropicalYearDays is the year length used for Vimshottari calendar dates.
const TropicalYearDays = 365.2425

type signInfo struct {
	Number                                       int
	Name, Sanskrit, Abbr, Lord, Element, Quality string
}

type nakshatraMeta struct {
	Number                                  int
	Name, Lord, Deity, Symbol, Gana, Nature string
}

type dashaLord struct {
	Lord  string
	Years float64
}

var vimshottariSequence = [9]dashaLord{
	{"Ketu", 7}, {"Venus", 20}, {"Sun", 6}, {"Moon", 10}, {"Mars", 7},
	{"Rahu", 18}, {"Jupiter", 16}, {"Saturn", 19}, {"Mercury", 17},
}

var planetAbbr = map[string]string{
	"Sun": "Su", "Moon": "Mo", "Mars": "Ma", "Mercury": "Me", "Jupiter": "Ju", "Venus": "Ve",
	"Saturn": "Sa", "Rahu": "Ra", "Ketu": "Ke", "Uranus": "Ur", "Neptune": "Ne", "Pluto": "Pl",
}

var traditionalGrahas = []string{"Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"}
var outerPlanets = []string{"Uranus", "Neptune", "Pluto"}

type signDegree struct {
	Sign   int
	Degree float64
}

var exaltationSign = map[string]signDegree{
	"Sun": {1, 10}, "Moon": {2, 3}, "Mars": {10, 28}, "Mercury": {6, 15}, "Jupiter": {4, 5},
	"Venus": {12, 27}, "Saturn": {7, 20}, "Rahu": {2, 20}, "Ketu": {8, 20},
}

var debilitationSign = map[string]signDegree{
	"Sun": {7, 10}, "Moon": {8, 3}, "Mars": {4, 28}, "Mercury": {12, 15}, "Jupiter": {10, 5},
	"Venus": {6, 27}, "Saturn": {1, 20}, "Rahu": {8, 20}, "Ketu": {2, 20},
}

var ownSigns = map[string][]int{
	"Sun": {5}, "Moon": {4}, "Mars": {1, 8}, "Mercury": {3, 6}, "Jupiter": {9, 12},
	"Venus": {2, 7}, "Saturn": {10, 11}, "Rahu": {11}, "Ketu": {8},
}

type moolatrikona struct {
	Sign       int
	Start, End float64
}

var moolatrikonaRanges = map[string]moolatrikona{
	"Sun": {5, 0, 20}, "Moon": {2, 3, 30}, "Mars": {1, 0, 12}, "Mercury": {6, 15, 20},
	"Jupiter": {9, 0, 10}, "Venus": {7, 0, 15}, "Saturn": {11, 0, 20},
}

var naturalFriends = map[string][]string{
	"Sun": {"Moon", "Mars", "Jupiter"}, "Moon": {"Sun", "Mercury"}, "Mars": {"Sun", "Moon", "Jupiter"},
	"Mercury": {"Sun", "Venus"}, "Jupiter": {"Sun", "Moon", "Mars"}, "Venus": {"Mercury", "Saturn"},
	"Saturn": {"Mercury", "Venus"}, "Rahu": {"Venus", "Saturn", "Mercury"}, "Ketu": {"Mars", "Jupiter", "Venus"},
}

var naturalEnemies = map[string][]string{
	"Sun": {"Venus", "Saturn", "Rahu", "Ketu"}, "Moon": {"Rahu", "Ketu"}, "Mars": {"Mercury", "Rahu"},
	"Mercury": {"Moon"}, "Jupiter": {"Mercury", "Venus"}, "Venus": {"Sun", "Moon"},
	"Saturn": {"Sun", "Moon", "Mars"}, "Rahu": {"Sun", "Moon", "Mars"}, "Ketu": {"Sun", "Moon"},
}

type orb struct{ Direct, Retro float64 }

var combustionOrbs = map[string]orb{
	"Moon": {12, 12}, "Mars": {17, 17}, "Mercury": {14, 12}, "Jupiter": {11, 11},
	"Venus": {10, 8}, "Saturn": {15, 15},
}

// AyanamsaLabels are the display names for each ayanamsa option.
var AyanamsaLabels = map[string]string{
	"lahiri": "Lahiri (Chitrapaksha)", "kp": "Krishnamurti (KP)",
	"raman": "B.V. Raman", "faganBradley": "Fagan-Bradley",
}

func contains[T comparable](list []T, v T) bool {
	for _, x := range list {
		if x == v {
			return true
		}
	}
	return false
}
