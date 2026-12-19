from typing import Any, Dict, List


class DoshaService:
    """Evaluates Vedic Doshas with explicit classical exceptions and cancellation conditions."""

    def analyzeDoshas(self, planets: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        pMap = {p["name"]: p for p in planets}
        return [
            self._checkManglikDosha(pMap),
            self._checkKaalSarpDosha(pMap),
            self._checkPitraDosha(pMap),
            self._checkGrahanaDosha(pMap),
        ]

    def _checkManglikDosha(self, pMap: Dict[str, Any]) -> Dict[str, Any]:
        mars = pMap["Mars"]
        moon = pMap["Moon"]
        venus = pMap["Venus"]
        jup = pMap["Jupiter"]

        marsFromLagna = mars["house"]
        marsFromMoon = ((mars["house"] - moon["house"]) % 12) + 1
        manglikHouses = {1, 2, 4, 7, 8, 12}

        lagnaFlag = marsFromLagna in manglikHouses
        moonFlag = marsFromMoon in manglikHouses

        cancellations: List[str] = []
        if mars["dignity"] in ("Own Sign (Swakshetra)", "Exalted (Uchcha)", "Moolatrikona"):
            cancellations.append(f"Mars is in {mars['dignity']} ({mars['signName']}), neutralizing harshness.")
        if mars["house"] == jup["house"] or ((mars["house"] - jup["house"]) % 12) in (4, 6, 8):
            cancellations.append("Benefic Jupiter conjoins or aspects Mars, moderating temperament.")
        if mars["house"] == 2 and mars["signName"] in ("Gemini", "Virgo"):
            cancellations.append("Mars in 2nd house in Mercury's sign is a classical exception.")
        if mars["house"] == 12 and mars["signName"] in ("Taurus", "Libra"):
            cancellations.append("Mars in 12th house in Venusian sign is a classical exception.")
        if mars["house"] == 4 and mars["signName"] in ("Aries", "Scorpio"):
            cancellations.append("Mars in 4th house in its own sign cancels Kuja Dosha.")
        if mars["house"] == 8 and mars["signName"] in ("Sagittarius", "Pisces"):
            cancellations.append("Mars in 8th house in Jupiterian sign cancels Kuja Dosha.")
        if venus["dignity"] in ("Exalted (Uchcha)", "Own Sign (Swakshetra)"):
            cancellations.append("Strong Venus protects 7th-house relational harmony.")

        if not lagnaFlag and not moonFlag:
            status = "Not Present"
        elif cancellations:
            status = "Conditional combination"
        elif lagnaFlag and moonFlag:
            status = "Confirmed combination"
        else:
            status = "Conditional combination"

        return {
            "name": "Manglik / Kuja Dosha",
            "status": status,
            "rule": "Mars placed in houses 1, 2, 4, 7, 8, or 12 from Lagna or natal Moon, evaluated against classical sign/aspect exceptions.",
            "housesInvolved": [marsFromLagna],
            "marsFromLagnaHouse": marsFromLagna,
            "marsFromMoonHouse": marsFromMoon,
            "exceptionsFound": cancellations,
            "explanation": (
                "Mars is outside traditional Kuja Dosha houses from both Lagna and Moon."
                if status == "Not Present"
                else (
                    "Kuja Dosha condition is technically triggered but substantially mitigated by classical exceptions."
                    if cancellations
                    else "Mars occupies a sensitive house from both Lagna and Moon without major sign/aspect cancellation; traditional compatibility matching is recommended."
                )
            ),
        }

    def _checkKaalSarpDosha(self, pMap: Dict[str, Any]) -> Dict[str, Any]:
        rahuLon = pMap["Rahu"]["siderealLongitude"]
        ketuLon = pMap["Ketu"]["siderealLongitude"]
        sevenGrahas = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"]

        def inArc(target: float, start: float, end: float) -> bool:
            span = (end - start) % 360.0
            offset = (target - start) % 360.0
            return 0.0 < offset < span

        allRahuToKetu = all(inArc(pMap[g]["siderealLongitude"], rahuLon, ketuLon) for g in sevenGrahas)
        allKetuToRahu = all(inArc(pMap[g]["siderealLongitude"], ketuLon, rahuLon) for g in sevenGrahas)

        conjunctNodes = [
            g
            for g in sevenGrahas
            if min(abs(pMap[g]["siderealLongitude"] - rahuLon), 360 - abs(pMap[g]["siderealLongitude"] - rahuLon)) < 5.0
            or min(abs(pMap[g]["siderealLongitude"] - ketuLon), 360 - abs(pMap[g]["siderealLongitude"] - ketuLon)) < 5.0
        ]

        if not (allRahuToKetu or allKetuToRahu):
            status = "Not Present"
            exceptions = []
        elif conjunctNodes:
            status = "Conditional combination"
            exceptions = [f"Partial break/overlap near nodal axis by {', '.join(conjunctNodes)}."]
        else:
            status = "Confirmed combination"
            exceptions = []

        return {
            "name": "Kaal Sarp Dosha",
            "status": status,
            "rule": "All seven classical Grahas (Sun through Saturn) hemmed strictly on one side of the Rahu-Ketu nodal axis.",
            "housesInvolved": sorted(list({pMap["Rahu"]["house"], pMap["Ketu"]["house"]})),
            "exceptionsFound": exceptions,
            "explanation": (
                "Classical planets are distributed across both sides of the Rahu-Ketu axis."
                if status == "Not Present"
                else "All seven classical planets fall within one hem of the nodal axis, traditionally interpreted as focused karmic intensity requiring patience and discipline."
            ),
        }

    def _checkPitraDosha(self, pMap: Dict[str, Any]) -> Dict[str, Any]:
        sun = pMap["Sun"]
        rahu = pMap["Rahu"]
        ketu = pMap["Ketu"]
        sat = pMap["Saturn"]
        jup = pMap["Jupiter"]

        triggers: List[str] = []
        if sun["house"] == rahu["house"] or sun["house"] == ketu["house"]:
            triggers.append(f"Sun conjoined with nodal axis in house {sun['house']}")
        if sun["house"] == sat["house"]:
            triggers.append(f"Sun conjoined with Saturn in house {sun['house']}")
        if 9 in (rahu["house"], ketu["house"], sat["house"]):
            triggers.append("9th house (ancestral Dharma house) occupied by Saturn or Rahu/Ketu")

        exceptions: List[str] = []
        if jup["house"] in (1, 5, 9) or jup["house"] == sun["house"]:
            exceptions.append("Jupiter's benefic aspect or Trikona placement mitigates Pitra afflictions.")

        if not triggers:
            status = "Not Present"
        elif exceptions or len(triggers) == 1:
            status = "Conditional combination"
        else:
            status = "Confirmed combination"

        return {
            "name": "Pitra Dosha",
            "status": status,
            "rule": "Affliction of Sun or 9th house by Rahu, Ketu, or Saturn without strong Jupiterian protection.",
            "housesInvolved": sorted(list({sun["house"], 9})),
            "exceptionsFound": exceptions + triggers,
            "explanation": (
                "No primary Sun/9th-house nodal or Saturn affliction detected."
                if status == "Not Present"
                else "Traditional texts associate this combination with ancestral duties and mindfulness toward elders."
            ),
        }

    def _checkGrahanaDosha(self, pMap: Dict[str, Any]) -> Dict[str, Any]:
        sun = pMap["Sun"]
        moon = pMap["Moon"]
        rahu = pMap["Rahu"]
        ketu = pMap["Ketu"]

        def dist(a: float, b: float) -> float:
            d = abs(a - b)
            return min(d, 360.0 - d)

        triggers: List[str] = []
        for lumName, lum in [("Sun", sun), ("Moon", moon)]:
            for nodeName, node in [("Rahu", rahu), ("Ketu", ketu)]:
                orb = dist(lum["siderealLongitude"], node["siderealLongitude"])
                if lum["house"] == node["house"] and orb <= 15.0:
                    triggers.append(f"{lumName} within {orb:.1f}° of {nodeName} in house {lum['house']}")

        if not triggers:
            status = "Not Present"
        elif len(triggers) == 1 and dist(sun["siderealLongitude"], rahu["siderealLongitude"]) > 8.0 and dist(moon["siderealLongitude"], rahu["siderealLongitude"]) > 8.0:
            status = "Conditional combination"
        else:
            status = "Confirmed combination"

        return {
            "name": "Grahana Dosha (Eclipse Axis)",
            "status": status,
            "rule": "Sun or Moon closely conjoined (within 15°) with Rahu or Ketu in the same house.",
            "housesInvolved": sorted(list({sun["house"], moon["house"]})) if triggers else [],
            "exceptionsFound": triggers,
            "explanation": (
                "Luminaries are free from close nodal eclipse conjunction."
                if status == "Not Present"
                else "Close luminary-node conjunction traditionally indicates heightened emotional sensitivity or introspective periods during nodal transits."
            ),
        }
