from typing import Any, Dict, List

from core.constants import EXALTATION_SIGN, OWN_SIGNS, ZODIAC_SIGNS


class YogaService:
    """Evaluates classical Parashari Vedic Yogas from computed planetary and house placements."""

    def analyzeYogas(
        self, planets: List[Dict[str, Any]], houses: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        planetMap = {p["name"]: p for p in planets}
        houseLords = {h["houseNumber"]: h["houseLord"] for h in houses}
        yogas: List[Dict[str, Any]] = []

        yogas.append(self._checkGajakesari(planetMap))
        yogas.append(self._checkBudhaditya(planetMap))
        yogas.append(self._checkChandraMangala(planetMap))
        yogas.append(self._checkRajaYoga(planetMap, houseLords))
        yogas.append(self._checkDhanaYoga(planetMap, houseLords))
        yogas.append(self._checkViparitaRajaYoga(planetMap, houseLords))
        yogas.append(self._checkNeechaBhanga(planetMap, houses))
        yogas.extend(self._checkPanchMahapurusha(planetMap))
        yogas.append(self._checkAmalaYoga(planetMap))
        yogas.append(self._checkAdhiYoga(planetMap))
        yogas.append(self._checkLakshmiYoga(planetMap, houseLords))
        yogas.append(self._checkSaraswatiYoga(planetMap))

        return yogas

    def _houseDiff(self, fromHouse: int, toHouse: int) -> int:
        return ((toHouse - fromHouse) % 12) + 1

    def _checkGajakesari(self, pMap: Dict[str, Any]) -> Dict[str, Any]:
        moon = pMap["Moon"]
        jup = pMap["Jupiter"]
        dist = self._houseDiff(moon["house"], jup["house"])
        present = dist in (1, 4, 7, 10)
        strength = "Strong" if (present and not jup["isCombust"] and jup["dignity"] in ("Exalted (Uchcha)", "Own Sign (Swakshetra)", "Friendly Sign (Mitra)")) else ("Moderate" if present else "Not Formed")
        return {
            "name": "Gajakesari Yoga",
            "present": present,
            "strength": strength,
            "rule": "Jupiter placed in a Kendra (1st, 4th, 7th, or 10th) from the natal Moon.",
            "supportingPlanets": ["Jupiter", "Moon"],
            "housesInvolved": [moon["house"], jup["house"]],
            "qualifyingConditions": (
                f"Jupiter is in house {jup['house']} ({dist}th from Moon in house {moon['house']}); Jupiter dignity: {jup['dignity']}."
            ),
            "interpretation": (
                "Traditional texts associate Gajakesari Yoga with respected counsel, ethical poise, enduring reputation, and resilient intellect."
                if present
                else "Not active in the natal chart as Jupiter does not occupy an angular house from the Moon."
            ),
        }

    def _checkBudhaditya(self, pMap: Dict[str, Any]) -> Dict[str, Any]:
        sun = pMap["Sun"]
        merc = pMap["Mercury"]
        present = sun["house"] == merc["house"]
        sep = abs(sun["siderealLongitude"] - merc["siderealLongitude"])
        sep = min(sep, 360.0 - sep)
        strength = (
            "Strong"
            if (present and not merc["isCombust"] and sep >= 10.0)
            else ("Conditional (Combust Mercury)" if (present and merc["isCombust"]) else ("Moderate" if present else "Not Formed"))
        )
        return {
            "name": "Budhaditya Yoga",
            "present": present,
            "strength": strength,
            "rule": "Sun and Mercury occupying the same Rashi/house.",
            "supportingPlanets": ["Sun", "Mercury"],
            "housesInvolved": [sun["house"]] if present else [sun["house"], merc["house"]],
            "qualifyingConditions": f"Sun-Mercury angular separation is {sep:.2f}° ({'combust' if merc['isCombust'] else 'uncombust'}).",
            "interpretation": (
                "Classically indicates analytical articulation, administrative acumen, and facility with numbers or communication."
                if present
                else "Sun and Mercury occupy separate signs in this chart."
            ),
        }

    def _checkChandraMangala(self, pMap: Dict[str, Any]) -> Dict[str, Any]:
        moon = pMap["Moon"]
        mars = pMap["Mars"]
        present = moon["house"] == mars["house"] or self._houseDiff(moon["house"], mars["house"]) == 7
        return {
            "name": "Chandra Mangala Yoga",
            "present": present,
            "strength": "Moderate" if present else "Not Formed",
            "rule": "Moon and Mars conjoined in the same house or in mutual 7th-house aspect.",
            "supportingPlanets": ["Moon", "Mars"],
            "housesInvolved": sorted(list({moon["house"], mars["house"]})),
            "qualifyingConditions": f"Moon in house {moon['house']}, Mars in house {mars['house']}.",
            "interpretation": (
                "Traditional Jyotish links this combination with commercial drive, decisive execution, and financial initiative."
                if present
                else "Moon and Mars are neither conjoined nor in direct 1/7 opposition."
            ),
        }

    def _checkRajaYoga(self, pMap: Dict[str, Any], houseLords: Dict[int, str]) -> Dict[str, Any]:
        kendras = {1, 4, 7, 10}
        trikonas = {1, 5, 9}
        kendraLords = {houseLords[h] for h in kendras}
        trikonaLords = {houseLords[h] for h in trikonas}

        links: List[str] = []
        involvedHouses = set()
        involvedPlanets = set()

        for kl in kendraLords:
            for tl in trikonaLords:
                if kl == tl:
                    # Yogakaraka
                    p = pMap[kl]
                    if p["house"] in (1, 4, 5, 7, 9, 10, 11):
                        links.append(f"{kl} acts as Yogakaraka (rules Kendra & Trikona, placed in H{p['house']})")
                        involvedPlanets.add(kl)
                        involvedHouses.add(p["house"])
                else:
                    pk = pMap[kl]
                    pt = pMap[tl]
                    if pk["house"] == pt["house"]:
                        links.append(f"{kl} & {tl} conjoined in H{pk['house']}")
                        involvedPlanets.update([kl, tl])
                        involvedHouses.add(pk["house"])
                    elif self._houseDiff(pk["house"], pt["house"]) == 7:
                        links.append(f"{kl} (H{pk['house']}) & {tl} (H{pt['house']}) in mutual opposition")
                        involvedPlanets.update([kl, tl])
                        involvedHouses.update([pk["house"], pt["house"]])

        present = len(links) > 0
        return {
            "name": "Raja Yoga (Kendra-Trikona Sambandha)",
            "present": present,
            "strength": "Strong" if len(links) >= 2 else ("Moderate" if present else "Not Formed"),
            "rule": "Conjunction, mutual aspect, or Yogakaraka status between Kendra (1,4,7,10) and Trikona (1,5,9) lords.",
            "supportingPlanets": sorted(list(involvedPlanets)),
            "housesInvolved": sorted(list(involvedHouses)),
            "qualifyingConditions": "; ".join(links) if links else "No direct Kendra-Trikona lord conjunction or mutual opposition.",
            "interpretation": (
                "Classical texts describe Kendra-Trikona Raja Yoga as supporting leadership capacity, rise in responsibility, and institutional standing."
                if present
                else "No direct Kendra-Trikona lord conjunction or mutual 1/7 aspect detected."
            ),
        }

    def _checkDhanaYoga(self, pMap: Dict[str, Any], houseLords: Dict[int, str]) -> Dict[str, Any]:
        wealthHouses = {2, 5, 9, 11}
        wealthLords = {houseLords[h] for h in wealthHouses}
        links: List[str] = []
        involvedPlanets = set()
        involvedHouses = set()

        for wl in wealthLords:
            p = pMap[wl]
            if p["house"] in (2, 11):
                links.append(f"{wl} (wealth-house lord) occupies H{p['house']}")
                involvedPlanets.add(wl)
                involvedHouses.add(p["house"])

        present = len(links) > 0
        return {
            "name": "Dhana Yoga",
            "present": present,
            "strength": "Strong" if len(links) >= 2 else ("Moderate" if present else "Not Formed"),
            "rule": "Lords of houses 2, 5, 9, or 11 occupying houses 2 or 11 or linking across wealth houses.",
            "supportingPlanets": sorted(list(involvedPlanets)),
            "housesInvolved": sorted(list(involvedHouses)),
            "qualifyingConditions": "; ".join(links) if links else "Wealth house lords occupy non-Dhana houses.",
            "interpretation": (
                "Associated in traditional texts with steady resource accumulation and financial stewardship across Dasha periods."
                if present
                else "Primary Dhana Yoga placement in houses 2 or 11 is not formed."
            ),
        }

    def _checkViparitaRajaYoga(self, pMap: Dict[str, Any], houseLords: Dict[int, str]) -> Dict[str, Any]:
        dusthanas = {6, 8, 12}
        matches: List[str] = []
        planetsFound = set()
        housesFound = set()
        for dh in dusthanas:
            lord = houseLords[dh]
            p = pMap[lord]
            if p["house"] in dusthanas:
                matches.append(f"H{dh} lord {lord} placed in H{p['house']}")
                planetsFound.add(lord)
                housesFound.add(p["house"])
        present = len(matches) > 0
        return {
            "name": "Viparita Raja Yoga",
            "present": present,
            "strength": "Moderate" if present else "Not Formed",
            "rule": "Lord of a Dusthana house (6th, 8th, or 12th) placed inside another Dusthana house.",
            "supportingPlanets": sorted(list(planetsFound)),
            "housesInvolved": sorted(list(housesFound)),
            "qualifyingConditions": "; ".join(matches) if matches else "No Dusthana lord placed inside houses 6, 8, or 12.",
            "interpretation": (
                "Classically signifies turning adversity, restructuring, or competitive challenges into unexpected resilience."
                if present
                else "Viparita Raja Yoga condition is not active."
            ),
        }

    def _checkNeechaBhanga(self, pMap: Dict[str, Any], houses: List[Dict[str, Any]]) -> Dict[str, Any]:
        cancellations: List[str] = []
        planetsInvolved: List[str] = []
        housesInvolved: List[int] = []
        for p in pMap.values():
            if p["dignity"] == "Debilitated (Neecha)":
                signInfo = ZODIAC_SIGNS[p["signNumber"] - 1]
                signLordName = str(signInfo["lord"])
                signLord = pMap.get(signLordName)
                if signLord and signLord["house"] in (1, 4, 7, 10):
                    cancellations.append(f"{p['name']} debilitated in {p['signName']}, dispositor {signLordName} in Kendra H{signLord['house']}")
                    planetsInvolved.extend([p["name"], signLordName])
                    housesInvolved.extend([p["house"], signLord["house"]])
                if p["house"] in (1, 4, 7, 10):
                    cancellations.append(f"{p['name']} occupies Kendra H{p['house']}")
        present = len(cancellations) > 0
        return {
            "name": "Neecha Bhanga Raja Yoga",
            "present": present,
            "strength": "Strong" if present else "Not Formed",
            "rule": "A debilitated planet whose debilitation is cancelled by its dispositor or exaltation lord in a Kendra from Lagna/Moon.",
            "supportingPlanets": sorted(list(set(planetsInvolved))),
            "housesInvolved": sorted(list(set(housesInvolved))),
            "qualifyingConditions": "; ".join(cancellations) if cancellations else "No debilitated planets with Kendra cancellation.",
            "interpretation": (
                "Traditional texts view Neecha Bhanga as initial struggle maturing into remarkable mastery after persistence."
                if present
                else "Not applicable as no qualifying cancelled debilitation exists."
            ),
        }

    def _checkPanchMahapurusha(self, pMap: Dict[str, Any]) -> List[Dict[str, Any]]:
        specs = [
            ("Ruchaka Yoga", "Mars", "courage, executive command, and physical vitality"),
            ("Bhadra Yoga", "Mercury", "eloquence, intellect, commerce, and scholarly agility"),
            ("Hamsa Yoga", "Jupiter", "wisdom, ethical leadership, counsel, and spiritual grace"),
            ("Malavya Yoga", "Venus", "refinement, artistic sensibility, diplomacy, and comfort"),
            ("Shasha Yoga", "Saturn", "discipline, administrative endurance, and organizational authority"),
        ]
        out: List[Dict[str, Any]] = []
        for yogaName, planetName, meaning in specs:
            p = pMap[planetName]
            inKendra = p["house"] in (1, 4, 7, 10)
            strongDignity = p["dignity"] in ("Exalted (Uchcha)", "Own Sign (Swakshetra)", "Moolatrikona")
            present = inKendra and strongDignity
            out.append(
                {
                    "name": f"Panch Mahapurusha: {yogaName}",
                    "present": present,
                    "strength": "Strong" if present else "Not Formed",
                    "rule": f"{planetName} in a Kendra (1, 4, 7, 10) in its own, Moolatrikona, or exaltation sign.",
                    "supportingPlanets": [planetName],
                    "housesInvolved": [p["house"]],
                    "qualifyingConditions": f"{planetName} in house {p['house']} ({p['signName']}), dignity: {p['dignity']}.",
                    "interpretation": (
                        f"Traditional Jyotish associates {yogaName} with {meaning}."
                        if present
                        else f"{yogaName} is not formed in the chart."
                    ),
                }
            )
        return out

    def _checkAmalaYoga(self, pMap: Dict[str, Any]) -> Dict[str, Any]:
        benefics = ["Jupiter", "Venus", "Mercury"]
        inTenth = [name for name in benefics if pMap[name]["house"] == 10]
        present = len(inTenth) > 0
        return {
            "name": "Amala Yoga",
            "present": present,
            "strength": "Strong" if present else "Not Formed",
            "rule": "Natural benefic planet (Jupiter, Venus, or Mercury) placed in the 10th house from Lagna.",
            "supportingPlanets": inTenth,
            "housesInvolved": [10] if present else [],
            "qualifyingConditions": f"10th house benefics: {', '.join(inTenth) if inTenth else 'None'}.",
            "interpretation": (
                "Traditionally linked to spotless professional ethics, public goodwill, and honorable conduct."
                if present
                else "No natural benefic occupies the 10th house from Lagna."
            ),
        }

    def _checkAdhiYoga(self, pMap: Dict[str, Any]) -> Dict[str, Any]:
        moonHouse = pMap["Moon"]["house"]
        benefics = ["Jupiter", "Venus", "Mercury"]
        placed = [
            b for b in benefics if self._houseDiff(moonHouse, pMap[b]["house"]) in (6, 7, 8)
        ]
        present = len(placed) >= 2
        return {
            "name": "Adhi Yoga",
            "present": present,
            "strength": "Strong" if len(placed) == 3 else ("Moderate" if present else "Not Formed"),
            "rule": "Natural benefics occupying the 6th, 7th, and 8th houses from the natal Moon.",
            "supportingPlanets": placed,
            "housesInvolved": sorted(list({pMap[b]["house"] for b in placed})),
            "qualifyingConditions": f"{len(placed)}/3 benefics in 6/7/8 from Moon ({', '.join(placed) if placed else 'None'}).",
            "interpretation": (
                "Classically signifies steadiness, protective alliances, and respected leadership."
                if present
                else "Insufficient natural benefics in the 6th, 7th, and 8th houses from Moon."
            ),
        }

    def _checkLakshmiYoga(self, pMap: Dict[str, Any], houseLords: Dict[int, str]) -> Dict[str, Any]:
        venus = pMap["Venus"]
        ninthLord = pMap[houseLords[9]]
        venusStrong = venus["house"] in (1, 4, 5, 7, 9, 10) and venus["dignity"] in ("Exalted (Uchcha)", "Own Sign (Swakshetra)", "Moolatrikona")
        ninthStrong = ninthLord["house"] in (1, 4, 5, 7, 9, 10) and ninthLord["dignity"] in ("Exalted (Uchcha)", "Own Sign (Swakshetra)", "Moolatrikona", "Friendly Sign (Mitra)")
        present = venusStrong and ninthStrong
        return {
            "name": "Lakshmi Yoga",
            "present": present,
            "strength": "Strong" if present else "Not Formed",
            "rule": "Venus and the 9th house lord both strong and placed in Kendra or Trikona houses.",
            "supportingPlanets": sorted(list({"Venus", ninthLord["name"]})),
            "housesInvolved": sorted(list({venus["house"], ninthLord["house"]})),
            "qualifyingConditions": f"Venus in H{venus['house']} ({venus['dignity']}); 9th lord {ninthLord['name']} in H{ninthLord['house']} ({ninthLord['dignity']}).",
            "interpretation": (
                "Traditional texts associate Lakshmi Yoga with enduring prosperity, gracious stewardship, and fortune."
                if present
                else "Full dual strength of Venus and the 9th lord in Kendra/Trikona is not present."
            ),
        }

    def _checkSaraswatiYoga(self, pMap: Dict[str, Any]) -> Dict[str, Any]:
        goodHouses = {1, 2, 4, 5, 7, 9, 10}
        trio = ["Jupiter", "Venus", "Mercury"]
        allInGood = all(pMap[n]["house"] in goodHouses for n in trio)
        jupStrong = pMap["Jupiter"]["dignity"] in ("Exalted (Uchcha)", "Own Sign (Swakshetra)", "Moolatrikona", "Friendly Sign (Mitra)")
        present = allInGood and jupStrong
        return {
            "name": "Saraswati Yoga",
            "present": present,
            "strength": "Strong" if present else "Not Formed",
            "rule": "Jupiter, Venus, and Mercury occupying Kendra, Trikona, or 2nd house with dignified Jupiter.",
            "supportingPlanets": trio,
            "housesInvolved": sorted(list({pMap[n]["house"] for n in trio})),
            "qualifyingConditions": f"Ju H{pMap['Jupiter']['house']} ({pMap['Jupiter']['dignity']}), Ve H{pMap['Venus']['house']}, Me H{pMap['Mercury']['house']}.",
            "interpretation": (
                "Traditionally linked with scholarship, refined literary or artistic expression, and philosophical depth."
                if present
                else "Not all three wisdom/artistic planets fulfill the Kendra/Trikona/2nd house condition."
            ),
        }
