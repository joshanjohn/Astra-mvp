package engine

import (
	"fmt"
	"strings"
)

func generateInterpretations(angles Angles, planets []Planet, houses []House, dasha Dasha, yogas []Yoga, doshas []Dosha, charts DivisionalCharts) Interpretations {
	pm := mapPlanets(planets)
	for _, name := range traditionalGrahas {
		if pm[name] == nil {
			pm[name] = &Planet{Name: name}
		}
	}
	for _, lord := range houseLordMap(houses) {
		if pm[lord] == nil {
			pm[lord] = &Planet{Name: lord}
		}
	}
	lords := houseLordMap(houses)
	lagna := angles.Ascendant
	moon, sun := pm["Moon"], pm["Sun"]
	var activeYogas []string
	for _, y := range yogas {
		if y.Present {
			activeYogas = append(activeYogas, y.Name)
		}
	}
	activeDoshas := 0
	for _, d := range doshas {
		if d.Status != "Not Present" {
			activeDoshas++
		}
	}
	tenth, second, eleventh, seventh := pm[lords[10]], pm[lords[2]], pm[lords[11]], pm[lords[7]]
	fourth, fifth, sixth, ninth := pm[lords[4]], pm[lords[5]], pm[lords[6]], pm[lords[9]]
	lagnaLord := pm[lagna.SignLord]
	placements := func(code string) map[string]VargaPlacement {
		m := map[string]VargaPlacement{}
		if c := charts.Get(code); c != nil {
			for _, p := range c.Placements {
				m[p.Name] = p
			}
		}
		return m
	}
	d9, d10 := placements("D9"), placements("D10")
	asc := func(code string) string {
		if c := charts.Get(code); c != nil {
			return c.Ascendant.SignName
		}
		return "—"
	}
	merc, jup, ketu := pm["Mercury"], pm["Jupiter"], pm["Ketu"]
	maha, antar := dasha.CurrentMahadasha.Lord, dasha.CurrentAntardasha.Lord
	topYogas := "steady foundational chart"
	if len(activeYogas) > 0 {
		n := len(activeYogas)
		if n > 3 {
			n = 3
		}
		topYogas = strings.Join(activeYogas[:n], ", ")
	}

	lifeAreas := []LifeArea{
		{
			Area:       "Personality & Temperament",
			KeyFactors: fmt.Sprintf("Lagna in %s (%s), Lagna Lord %s in H%d (%s), Moon in %s.", lagna.SignName, lagna.DegreeFormatted, lagnaLord.Name, lagnaLord.House, lagnaLord.Dignity, moon.Nakshatra.Name),
			Narrative: fmt.Sprintf("From a traditional Jyotish perspective, %s rising shapes an approach marked by %s rulership. ", lagna.SignName, lagna.SignLord) +
				fmt.Sprintf("With Lagna lord %s placed in house %d (%s, %s), ", lagnaLord.Name, lagnaLord.House, lagnaLord.SignName, lagnaLord.Dignity) +
				fmt.Sprintf("personal focus gravitates toward the themes of that house. Natal Moon in %s within %s Nakshatra (Pada %d) emphasizes %s.", moon.SignName, moon.Nakshatra.Name, moon.Nakshatra.Pada, strings.ToLower(moon.Nakshatra.Nature)),
		},
		{
			Area:       "Education & Intellect",
			KeyFactors: fmt.Sprintf("Mercury in %s (H%d), 5th Lord %s in H%d, D24 Ascendant %s.", merc.SignName, merc.House, fifth.Name, fifth.House, asc("D24")),
			Narrative: fmt.Sprintf("Analytical learning is classically viewed through Mercury (%s in house %d) and the 5th house lord %s in house %d. ", merc.Dignity, merc.House, fifth.Name, fifth.House) +
				fmt.Sprintf("In the D24 Siddhamsha division, the Ascendant falls in %s, pointing toward structured study and contemplative retention.", asc("D24")),
		},
		{
			Area:       "Career & Vocation",
			KeyFactors: fmt.Sprintf("10th Lord %s in H%d (%s), D10 Ascendant %s, D10 10th %s.", tenth.Name, tenth.House, tenth.Dignity, asc("D10"), d10[tenth.Name].SignName),
			Narrative: fmt.Sprintf("The 10th house is ruled by %s, and its lord %s occupies house %d in %s (%s). ", lords[10], tenth.Name, tenth.House, tenth.SignName, tenth.Dignity) +
				fmt.Sprintf("In the D10 Dashamsha chart, %s moves to %s (H%d). ", tenth.Name, d10[tenth.Name].SignName, d10[tenth.Name].House) +
				fmt.Sprintf("Current %s Mahadasha / %s Antardasha sets the seasonal tone for professional growth.", maha, antar),
		},
		{
			Area:       "Finance & Stewardship",
			KeyFactors: fmt.Sprintf("2nd Lord %s in H%d, 11th Lord %s in H%d, D2 Hora Lagna %s.", second.Name, second.House, eleventh.Name, eleventh.House, asc("D2")),
			Narrative: fmt.Sprintf("Traditional wealth indicators combine the 2nd lord %s (house %d, %s) with the 11th lord of gains %s (house %d). ", second.Name, second.House, second.Dignity, eleventh.Name, eleventh.House) +
				fmt.Sprintf("Jupiter occupies house %d in %s, lending perspective to long-term asset preservation.", jup.House, jup.SignName),
		},
		{
			Area:       "Marriage & Partnerships",
			KeyFactors: fmt.Sprintf("7th Lord %s in H%d, Venus in %s (D9 %s), D9 Lagna %s.", seventh.Name, seventh.House, pm["Venus"].SignName, d9["Venus"].SignName, asc("D9")),
			Narrative: fmt.Sprintf("Partnership themes center on the 7th house ruled by %s, with %s placed in house %d (%s). ", lords[7], seventh.Name, seventh.House, seventh.Dignity) +
				fmt.Sprintf("In the D9 Navamsa chart, Venus resides in %s (%s), while the Navamsa Lagna in %s reflects relational ideals.", d9["Venus"].SignName, d9["Venus"].Dignity, asc("D9")),
		},
		{
			Area:       "Family & Roots",
			KeyFactors: fmt.Sprintf("4th Lord %s in H%d, Moon in H%d, D12 Ascendant %s.", fourth.Name, fourth.House, moon.House, asc("D12")),
			Narrative: fmt.Sprintf("Home life and ancestral grounding are examined via the 4th lord %s in house %d and Moon in house %d. ", fourth.Name, fourth.House, moon.House) +
				fmt.Sprintf("D12 Dwadashamsha Ascendant in %s underscores lineage traditions and domestic stability.", asc("D12")),
		},
		{
			Area:       "Health & Vitality (Traditional View)",
			KeyFactors: fmt.Sprintf("Lagna Lord %s (%s), 6th Lord %s in H%d, Sun in %s.", lagnaLord.Name, lagnaLord.Dignity, sixth.Name, sixth.House, sun.SignName),
			Narrative: fmt.Sprintf("Classical Jyotish views physical constitution through Lagna lord %s and the 6th house lord %s (house %d). ", lagnaLord.Name, sixth.Name, sixth.House) +
				fmt.Sprintf("Sun in %s (house %d) symbolizes baseline pranic vigor. This traditional perspective does not constitute medical advice.", sun.SignName, sun.House),
		},
		{
			Area:       "Spirituality & Dharma",
			KeyFactors: fmt.Sprintf("9th Lord %s in H%d, Ketu in H%d, D20 Ascendant %s.", ninth.Name, ninth.House, ketu.House, asc("D20")),
			Narrative: fmt.Sprintf("Dharmic orientation is reflected by the 9th lord %s in house %d and Ketu in %s (house %d). ", ninth.Name, ninth.House, ketu.SignName, ketu.House) +
				fmt.Sprintf("The D20 Vimshamsha Ascendant in %s highlights reflective practice and ethical inquiry.", asc("D20")),
		},
		{
			Area:       "General Life Tendencies",
			KeyFactors: fmt.Sprintf("Active Yogas: %d, Evaluated Doshas: %d, Running %s-%s Dasha.", len(activeYogas), activeDoshas, maha, antar),
			Narrative: fmt.Sprintf("With %d classical Yogas detected (%s) and current Vimshottari period ", len(activeYogas), topYogas) +
				fmt.Sprintf("%s Mahadasha / %s Antardasha, this chart emphasizes balanced action calibrated to planetary timing rather than fatalism.", maha, antar),
		},
	}
	return Interpretations{
		Disclaimer: "Interpretations reflect classical Parashari Jyotish perspectives derived mathematically from this birth chart and are intended for contemplative guidance rather than factual prediction.",
		Overview: InterpretationOverview{
			Lagna:             fmt.Sprintf("%s (%s)", lagna.SignName, lagna.DegreeFormatted),
			MoonSign:          fmt.Sprintf("%s (%s)", moon.SignName, moon.DegreeFormatted),
			SunSign:           fmt.Sprintf("%s (%s)", sun.SignName, sun.DegreeFormatted),
			BirthNakshatra:    fmt.Sprintf("%s — Pada %d", moon.Nakshatra.Name, moon.Nakshatra.Pada),
			CurrentMahadasha:  fmt.Sprintf("%s (%s to %s)", maha, dasha.CurrentMahadasha.StartDate, dasha.CurrentMahadasha.EndDate),
			CurrentAntardasha: fmt.Sprintf("%s (%s to %s)", antar, dasha.CurrentAntardasha.StartDate, dasha.CurrentAntardasha.EndDate),
		},
		LifeAreas: lifeAreas,
	}
}
