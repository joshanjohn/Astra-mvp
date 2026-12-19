from typing import Any, Dict, List

from core.constants import (
    DEBILITATION_SIGN,
    EXALTATION_SIGN,
    OWN_SIGNS,
    PLANET_ABBR,
    TRADITIONAL_GRAHAS,
    ZODIAC_SIGNS,
)
from services.nakshatraService import formatDms


DIVISIONAL_METADATA: List[Dict[str, Any]] = [
    {"code": "D1", "name": "Rashi Chart", "sanskrit": "Rashi", "focus": "Overall life blueprint, body, and natal houses"},
    {"code": "D2", "name": "Hora Chart", "sanskrit": "Hora", "focus": "Wealth, liquid resources, and financial prosperity"},
    {"code": "D3", "name": "Drekkana Chart", "sanskrit": "Drekkana", "focus": "Siblings, courage, initiative, and self-effort"},
    {"code": "D4", "name": "Chaturthamsha Chart", "sanskrit": "Chaturthamsha", "focus": "Fixed assets, property, home, and fortune"},
    {"code": "D7", "name": "Saptamsha Chart", "sanskrit": "Saptamsha", "focus": "Children, progeny, and creative legacy"},
    {"code": "D9", "name": "Navamsa Chart", "sanskrit": "Navamsa", "focus": "Marriage, dharma, inner strength, and planetary fruit"},
    {"code": "D10", "name": "Dashamsha Chart", "sanskrit": "Dashamsha", "focus": "Career, profession, authority, and public status"},
    {"code": "D12", "name": "Dwadashamsha Chart", "sanskrit": "Dwadashamsha", "focus": "Parents, lineage, and ancestral heritage"},
    {"code": "D16", "name": "Shodashamsha Chart", "sanskrit": "Shodashamsha", "focus": "Vehicles, comforts, conveyances, and luxuries"},
    {"code": "D20", "name": "Vimshamsha Chart", "sanskrit": "Vimshamsha", "focus": "Spiritual devotion, sadhana, and religious inclination"},
    {"code": "D24", "name": "Chaturvimshamsha Chart", "sanskrit": "Siddhamsha", "focus": "Higher education, scholarship, and learning"},
    {"code": "D27", "name": "Saptavimshamsha Chart", "sanskrit": "Bhamsa", "focus": "Innate vitality, stamina, and personal strengths"},
    {"code": "D30", "name": "Trimshamsha Chart", "sanskrit": "Trimshamsha", "focus": "Challenges, vulnerabilities, and karmic tests"},
    {"code": "D60", "name": "Shashtiamsha Chart", "sanskrit": "Shashtiamsha", "focus": "Fine karmic distinctions and subtle past-life imprint"},
]


class DivisionalChartService:
    """Computes all 14 Parashari divisional charts (D1 through D60) using exact classical rules."""

    def generateAllCharts(
        self,
        ascendantSiderealLon: float,
        planets: List[Dict[str, Any]],
    ) -> Dict[str, Any]:
        charts: Dict[str, Any] = {}
        traditionalPlanets = [p for p in planets if p["name"] in TRADITIONAL_GRAHAS]

        for meta in DIVISIONAL_METADATA:
            code = meta["code"]
            charts[code] = self._buildChart(code, meta, ascendantSiderealLon, traditionalPlanets)
        return charts

    def _buildChart(
        self,
        code: str,
        meta: Dict[str, Any],
        ascLon: float,
        planets: List[Dict[str, Any]],
    ) -> Dict[str, Any]:
        ascSignNum, ascVargaDeg = self.computeVargaPosition(ascLon, code)
        ascSignInfo = ZODIAC_SIGNS[ascSignNum - 1]

        houses: List[Dict[str, Any]] = []
        for idx in range(12):
            sNum = ((ascSignNum - 1 + idx) % 12) + 1
            sInfo = ZODIAC_SIGNS[sNum - 1]
            houses.append(
                {
                    "houseNumber": idx + 1,
                    "signNumber": sNum,
                    "signName": sInfo["name"],
                    "sanskritName": sInfo["sanskrit"],
                    "signAbbr": sInfo["abbr"],
                    "houseLord": sInfo["lord"],
                    "planets": [],
                }
            )

        placements: List[Dict[str, Any]] = []
        for planet in planets:
            pSignNum, pVargaDeg = self.computeVargaPosition(planet["siderealLongitude"], code)
            pSignInfo = ZODIAC_SIGNS[pSignNum - 1]
            houseNum = ((pSignNum - ascSignNum) % 12) + 1
            vargaDignity = self._vargaDignity(planet["name"], pSignNum)
            isVargottama = pSignNum == planet["signNumber"] if code == "D9" else False

            houses[houseNum - 1]["planets"].append(
                {
                    "name": planet["name"],
                    "abbr": PLANET_ABBR[planet["name"]],
                    "isRetrograde": planet["isRetrograde"],
                    "degreeFormatted": formatDms(pVargaDeg),
                    "dignity": vargaDignity,
                    "isVargottama": isVargottama,
                }
            )

            entry = {
                "name": planet["name"],
                "abbr": PLANET_ABBR[planet["name"]],
                "signNumber": pSignNum,
                "signName": pSignInfo["name"],
                "sanskritSign": pSignInfo["sanskrit"],
                "signAbbr": pSignInfo["abbr"],
                "house": houseNum,
                "degreeInSign": round(pVargaDeg, 4),
                "degreeFormatted": formatDms(pVargaDeg),
                "dignity": vargaDignity,
                "isRetrograde": planet["isRetrograde"],
            }
            if code == "D9":
                entry["isVargottama"] = isVargottama
                entry["d1SignName"] = planet["signName"]
                entry["d1ToD9Relation"] = self._d1ToD9Relation(planet["signNumber"], pSignNum)
            placements.append(entry)

        return {
            "code": code,
            "name": meta["name"],
            "sanskrit": meta["sanskrit"],
            "focus": meta["focus"],
            "ascendant": {
                "signNumber": ascSignNum,
                "signName": ascSignInfo["name"],
                "sanskritName": ascSignInfo["sanskrit"],
                "signAbbr": ascSignInfo["abbr"],
                "signLord": ascSignInfo["lord"],
                "degreeInSign": round(ascVargaDeg, 4),
                "degreeFormatted": formatDms(ascVargaDeg),
            },
            "houses": houses,
            "placements": placements,
        }

    def computeVargaPosition(self, siderealLon: float, code: str) -> tuple[int, float]:
        lon = siderealLon % 360.0
        sign0 = int(lon // 30.0) % 12  # 0..11
        signNum = sign0 + 1  # 1..12
        deg = lon % 30.0
        isOdd = (signNum % 2) == 1

        if code == "D1":
            return signNum, deg

        if code == "D2":
            # Parashara Hora: Sun (Leo=5) & Moon (Cancer=4)
            part = 0 if deg < 15.0 else 1
            vargaDeg = (deg % 15.0) * 2.0
            if isOdd:
                return (5 if part == 0 else 4), vargaDeg
            return (4 if part == 0 else 5), vargaDeg

        if code == "D3":
            part = min(2, int(deg // 10.0))
            vargaDeg = (deg % 10.0) * 3.0
            return ((sign0 + part * 4) % 12) + 1, vargaDeg

        if code == "D4":
            part = min(3, int(deg // 7.5))
            vargaDeg = (deg % 7.5) * 4.0
            return ((sign0 + part * 3) % 12) + 1, vargaDeg

        if code == "D7":
            span = 30.0 / 7.0
            part = min(6, int(deg // span))
            vargaDeg = (deg - part * span) * 7.0
            start0 = sign0 if isOdd else (sign0 + 6) % 12
            return ((start0 + part) % 12) + 1, vargaDeg

        if code == "D9":
            span = 30.0 / 9.0
            part = min(8, int(deg // span))
            vargaDeg = (deg - part * span) * 9.0
            elem = sign0 % 4
            startMap = {0: 0, 1: 9, 2: 6, 3: 3}  # Fire->Ar, Earth->Cp, Air->Li, Water->Cn
            return ((startMap[elem] + part) % 12) + 1, vargaDeg

        if code == "D10":
            span = 3.0
            part = min(9, int(deg // span))
            vargaDeg = (deg - part * span) * 10.0
            start0 = sign0 if isOdd else (sign0 + 8) % 12
            return ((start0 + part) % 12) + 1, vargaDeg

        if code == "D12":
            span = 2.5
            part = min(11, int(deg // span))
            vargaDeg = (deg - part * span) * 12.0
            return ((sign0 + part) % 12) + 1, vargaDeg

        if code == "D16":
            span = 30.0 / 16.0
            part = min(15, int(deg // span))
            vargaDeg = (deg - part * span) * 16.0
            quality = sign0 % 3  # 0=Movable(Ar), 1=Fixed(Le), 2=Dual(Sg)
            startMap = {0: 0, 1: 4, 2: 8}
            return ((startMap[quality] + part) % 12) + 1, vargaDeg

        if code == "D20":
            span = 30.0 / 20.0
            part = min(19, int(deg // span))
            vargaDeg = (deg - part * span) * 20.0
            quality = sign0 % 3  # 0=Movable(Ar), 1=Fixed(Sg), 2=Dual(Le)
            startMap = {0: 0, 1: 8, 2: 4}
            return ((startMap[quality] + part) % 12) + 1, vargaDeg

        if code == "D24":
            span = 30.0 / 24.0
            part = min(23, int(deg // span))
            vargaDeg = (deg - part * span) * 24.0
            start0 = 4 if isOdd else 3  # Odd->Leo(4), Even->Cancer(3)
            return ((start0 + part) % 12) + 1, vargaDeg

        if code == "D27":
            span = 30.0 / 27.0
            part = min(26, int(deg // span))
            vargaDeg = (deg - part * span) * 27.0
            elem = sign0 % 4
            startMap = {0: 0, 1: 3, 2: 6, 3: 9}  # Fire->Ar, Earth->Cn, Air->Li, Water->Cp
            return ((startMap[elem] + part) % 12) + 1, vargaDeg

        if code == "D30":
            # Parashara unequal Trimshamsha divisions
            if isOdd:
                slabs = [(5.0, 1), (10.0, 11), (18.0, 9), (25.0, 3), (30.0, 7)]
            else:
                slabs = [(5.0, 2), (12.0, 6), (20.0, 12), (25.0, 10), (30.0, 8)]
            prev = 0.0
            for upper, targetSign in slabs:
                if deg < upper or upper == 30.0:
                    width = upper - prev
                    vargaDeg = ((deg - prev) / width) * 30.0
                    return targetSign, vargaDeg
                prev = upper
            return signNum, deg

        if code == "D60":
            span = 0.5
            part = min(59, int(deg // span))
            vargaDeg = (deg - part * span) * 60.0
            return ((sign0 + part) % 12) + 1, vargaDeg

        raise ValueError(f"Unsupported divisional chart code: {code}")

    def _vargaDignity(self, planetName: str, signNum: int) -> str:
        if planetName in EXALTATION_SIGN and EXALTATION_SIGN[planetName][0] == signNum:
            return "Exalted"
        if planetName in DEBILITATION_SIGN and DEBILITATION_SIGN[planetName][0] == signNum:
            return "Debilitated"
        if planetName in OWN_SIGNS and signNum in OWN_SIGNS[planetName]:
            return "Own Sign"
        return "Placed"

    def _d1ToD9Relation(self, d1Sign: int, d9Sign: int) -> str:
        if d1Sign == d9Sign:
            return "Vargottama (Same sign in D1 & D9)"
        houseDist = ((d9Sign - d1Sign) % 12) + 1
        if houseDist in (5, 9):
            return f"Trikona shift ({houseDist}th from D1 sign)"
        if houseDist in (4, 7, 10):
            return f"Kendra shift ({houseDist}th from D1 sign)"
        if houseDist in (6, 8, 12):
            return f"Dusthana shift ({houseDist}th from D1 sign)"
        return f"{houseDist}th sign from D1"
