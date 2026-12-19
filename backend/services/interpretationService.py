from typing import Any, Dict, List


class InterpretationService:
    """Generates dynamic traditional Jyotish interpretations strictly from calculated chart factors."""

    def generateInterpretations(
        self,
        angles: Dict[str, Any],
        planets: List[Dict[str, Any]],
        houses: List[Dict[str, Any]],
        dasha: Dict[str, Any],
        yogas: List[Dict[str, Any]],
        doshas: List[Dict[str, Any]],
        divisionalCharts: Dict[str, Any],
    ) -> Dict[str, Any]:
        pMap = {p["name"]: p for p in planets}
        houseLords = {h["houseNumber"]: h["houseLord"] for h in houses}
        lagna = angles["ascendant"]
        moon = pMap["Moon"]
        sun = pMap["Sun"]

        activeYogas = [y["name"] for y in yogas if y["present"]]
        activeDoshas = [d["name"] for d in doshas if d["status"] != "Not Present"]

        tenthLord = pMap[houseLords[10]]
        secondLord = pMap[houseLords[2]]
        eleventhLord = pMap[houseLords[11]]
        seventhLord = pMap[houseLords[7]]
        fourthLord = pMap[houseLords[4]]
        fifthLord = pMap[houseLords[5]]
        sixthLord = pMap[houseLords[6]]
        ninthLord = pMap[houseLords[9]]
        lagnaLord = pMap[lagna["signLord"]]

        d9Planets = {p["name"]: p for p in divisionalCharts["D9"]["placements"]}
        d10Planets = {p["name"]: p for p in divisionalCharts["D10"]["placements"]}

        lifeAreas = [
            {
                "area": "Personality & Temperament",
                "keyFactors": f"Lagna in {lagna['signName']} ({lagna['degreeFormatted']}), Lagna Lord {lagnaLord['name']} in H{lagnaLord['house']} ({lagnaLord['dignity']}), Moon in {moon['nakshatra']['name']}.",
                "narrative": (
                    f"From a traditional Jyotish perspective, {lagna['signName']} rising shapes an approach marked by {lagna['signLord']} rulership. "
                    f"With Lagna lord {lagnaLord['name']} placed in house {lagnaLord['house']} ({lagnaLord['signName']}, {lagnaLord['dignity']}), "
                    f"personal focus gravitates toward the themes of that house. Natal Moon in {moon['signName']} within {moon['nakshatra']['name']} Nakshatra (Pada {moon['nakshatra']['pada']}) emphasizes {moon['nakshatra']['nature'].lower()}."
                ),
            },
            {
                "area": "Education & Intellect",
                "keyFactors": f"Mercury in {pMap['Mercury']['signName']} (H{pMap['Mercury']['house']}), 5th Lord {fifthLord['name']} in H{fifthLord['house']}, D24 Ascendant {divisionalCharts['D24']['ascendant']['signName']}.",
                "narrative": (
                    f"Analytical learning is classically viewed through Mercury ({pMap['Mercury']['dignity']} in house {pMap['Mercury']['house']}) and the 5th house lord {fifthLord['name']} in house {fifthLord['house']}. "
                    f"In the D24 Siddhamsha division, the Ascendant falls in {divisionalCharts['D24']['ascendant']['signName']}, pointing toward structured study and contemplative retention."
                ),
            },
            {
                "area": "Career & Vocation",
                "keyFactors": f"10th Lord {tenthLord['name']} in H{tenthLord['house']} ({tenthLord['dignity']}), D10 Ascendant {divisionalCharts['D10']['ascendant']['signName']}, D10 10th {d10Planets[tenthLord['name']]['signName']}.",
                "narrative": (
                    f"The 10th house is ruled by {houseLords[10]}, and its lord {tenthLord['name']} occupies house {tenthLord['house']} in {tenthLord['signName']} ({tenthLord['dignity']}). "
                    f"In the D10 Dashamsha chart, {tenthLord['name']} moves to {d10Planets[tenthLord['name']]['signName']} (H{d10Planets[tenthLord['name']]['house']}). "
                    f"Current {dasha['currentMahadasha']['lord']} Mahadasha / {dasha['currentAntardasha']['lord']} Antardasha sets the seasonal tone for professional growth."
                ),
            },
            {
                "area": "Finance & Stewardship",
                "keyFactors": f"2nd Lord {secondLord['name']} in H{secondLord['house']}, 11th Lord {eleventhLord['name']} in H{eleventhLord['house']}, D2 Hora Lagna {divisionalCharts['D2']['ascendant']['signName']}.",
                "narrative": (
                    f"Traditional wealth indicators combine the 2nd lord {secondLord['name']} (house {secondLord['house']}, {secondLord['dignity']}) with the 11th lord of gains {eleventhLord['name']} (house {eleventhLord['house']}). "
                    f"Jupiter occupies house {pMap['Jupiter']['house']} in {pMap['Jupiter']['signName']}, lending perspective to long-term asset preservation."
                ),
            },
            {
                "area": "Marriage & Partnerships",
                "keyFactors": f"7th Lord {seventhLord['name']} in H{seventhLord['house']}, Venus in {pMap['Venus']['signName']} (D9 {d9Planets['Venus']['signName']}), D9 Lagna {divisionalCharts['D9']['ascendant']['signName']}.",
                "narrative": (
                    f"Partnership themes center on the 7th house ruled by {houseLords[7]}, with {seventhLord['name']} placed in house {seventhLord['house']} ({seventhLord['dignity']}). "
                    f"In the D9 Navamsa chart, Venus resides in {d9Planets['Venus']['signName']} ({d9Planets['Venus']['dignity']}), while the Navamsa Lagna in {divisionalCharts['D9']['ascendant']['signName']} reflects relational ideals."
                ),
            },
            {
                "area": "Family & Roots",
                "keyFactors": f"4th Lord {fourthLord['name']} in H{fourthLord['house']}, Moon in H{moon['house']}, D12 Ascendant {divisionalCharts['D12']['ascendant']['signName']}.",
                "narrative": (
                    f"Home life and ancestral grounding are examined via the 4th lord {fourthLord['name']} in house {fourthLord['house']} and Moon in house {moon['house']}. "
                    f"D12 Dwadashamsha Ascendant in {divisionalCharts['D12']['ascendant']['signName']} underscores lineage traditions and domestic stability."
                ),
            },
            {
                "area": "Health & Vitality (Traditional View)",
                "keyFactors": f"Lagna Lord {lagnaLord['name']} ({lagnaLord['dignity']}), 6th Lord {sixthLord['name']} in H{sixthLord['house']}, Sun in {sun['signName']}.",
                "narrative": (
                    f"Classical Jyotish views physical constitution through Lagna lord {lagnaLord['name']} and the 6th house lord {sixthLord['name']} (house {sixthLord['house']}). "
                    f"Sun in {sun['signName']} (house {sun['house']}) symbolizes baseline pranic vigor. This traditional perspective does not constitute medical advice."
                ),
            },
            {
                "area": "Spirituality & Dharma",
                "keyFactors": f"9th Lord {ninthLord['name']} in H{ninthLord['house']}, Ketu in H{pMap['Ketu']['house']}, D20 Ascendant {divisionalCharts['D20']['ascendant']['signName']}.",
                "narrative": (
                    f"Dharmic orientation is reflected by the 9th lord {ninthLord['name']} in house {ninthLord['house']} and Ketu in {pMap['Ketu']['signName']} (house {pMap['Ketu']['house']}). "
                    f"The D20 Vimshamsha Ascendant in {divisionalCharts['D20']['ascendant']['signName']} highlights reflective practice and ethical inquiry."
                ),
            },
            {
                "area": "General Life Tendencies",
                "keyFactors": f"Active Yogas: {len(activeYogas)}, Evaluated Doshas: {len(activeDoshas)}, Running {dasha['currentMahadasha']['lord']}-{dasha['currentAntardasha']['lord']} Dasha.",
                "narrative": (
                    f"With {len(activeYogas)} classical Yogas detected ({', '.join(activeYogas[:3]) if activeYogas else 'steady foundational chart'}) and current Vimshottari period "
                    f"{dasha['currentMahadasha']['lord']} Mahadasha / {dasha['currentAntardasha']['lord']} Antardasha, this chart emphasizes balanced action calibrated to planetary timing rather than fatalism."
                ),
            },
        ]

        return {
            "disclaimer": "Interpretations reflect classical Parashari Jyotish perspectives derived mathematically from this birth chart and are intended for contemplative guidance rather than factual prediction.",
            "overview": {
                "lagna": f"{lagna['signName']} ({lagna['degreeFormatted']})",
                "moonSign": f"{moon['signName']} ({moon['degreeFormatted']})",
                "sunSign": f"{sun['signName']} ({sun['degreeFormatted']})",
                "birthNakshatra": f"{moon['nakshatra']['name']} — Pada {moon['nakshatra']['pada']}",
                "currentMahadasha": f"{dasha['currentMahadasha']['lord']} ({dasha['currentMahadasha']['startDate']} to {dasha['currentMahadasha']['endDate']})",
                "currentAntardasha": f"{dasha['currentAntardasha']['lord']} ({dasha['currentAntardasha']['startDate']} to {dasha['currentAntardasha']['endDate']})",
            },
            "lifeAreas": lifeAreas,
        }
