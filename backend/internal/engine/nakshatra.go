package engine

const nakshatraSpanDeg = 360.0 / 27.0
const padaSpanDeg = nakshatraSpanDeg / 4.0

func analyzeNakshatra(siderealLongitude float64) NakshatraInfo {
	lon := pyMod(siderealLongitude, 360.0)
	index := int(floorDiv(lon, nakshatraSpanDeg))
	if index >= 27 {
		index = 26
	}
	meta := nakshatras[index]
	// Explicit float64 conversions stop the compiler fusing these products
	// into later subtractions (FMA), keeping results identical to Python.
	startLon := float64(float64(index) * nakshatraSpanDeg)
	endLon := float64(float64(index+1) * nakshatraSpanDeg)
	offset := lon - startLon
	pada := int(floorDiv(offset, padaSpanDeg)) + 1
	if pada > 4 {
		pada = 4
	}
	navamsaIndex := imod(int(floorDiv(lon, padaSpanDeg)), 12)
	signIndex := imod(int(floorDiv(lon, 30.0)), 12)
	remaining := (endLon - lon) / nakshatraSpanDeg
	if remaining < 0 {
		remaining = 0
	}
	return NakshatraInfo{
		Number: meta.Number, Name: meta.Name, Lord: meta.Lord, Deity: meta.Deity,
		Symbol: meta.Symbol, Gana: meta.Gana, Nature: meta.Nature, Pada: pada,
		StartLongitude: pyRound(startLon, 6), EndLongitude: pyRound(endLon, 6),
		ExactLongitude: pyRound(lon, 6), DegreeInNakshatra: pyRound(offset, 6),
		RemainingFraction: remaining,
		Rashi:             zodiacSigns[signIndex].Name, NavamsaRashi: zodiacSigns[navamsaIndex].Name,
	}
}
