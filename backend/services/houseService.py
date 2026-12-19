from typing import Any, Dict, List

from core.constants import ZODIAC_SIGNS
from models.kundaliModels import HouseSystemChoice
from services.nakshatraService import formatDms


class HouseService:
    """Calculates 12 astrological house cusps, lords, signs, and planetary house placements."""

    def buildHouses(
        self,
        ascendantSiderealLon: float,
        mcSiderealLon: float,
        houseSystem: HouseSystemChoice,
    ) -> List[Dict[str, Any]]:
        lagnaSignIndex = int(ascendantSiderealLon // 30.0) % 12
        cuspLongitudes = self._computeCusps(
            ascendantSiderealLon, mcSiderealLon, lagnaSignIndex, houseSystem
        )

        houses: List[Dict[str, Any]] = []
        for idx in range(12):
            cuspLon = cuspLongitudes[idx] % 360.0
            if houseSystem == "wholeSign":
                signIdx = (lagnaSignIndex + idx) % 12
            else:
                signIdx = int(cuspLon // 30.0) % 12
            signInfo = ZODIAC_SIGNS[signIdx]
            degInSign = cuspLon % 30.0
            houses.append(
                {
                    "houseNumber": idx + 1,
                    "cuspLongitude": round(cuspLon, 6),
                    "signNumber": signInfo["number"],
                    "signName": signInfo["name"],
                    "sanskritName": signInfo["sanskrit"],
                    "signAbbr": signInfo["abbr"],
                    "houseLord": signInfo["lord"],
                    "cuspDegreeFormatted": formatDms(degInSign),
                    "planets": [],
                }
            )
        return houses

    def assignHousePlacement(
        self,
        planetSiderealLon: float,
        houses: List[Dict[str, Any]],
        houseSystem: HouseSystemChoice,
    ) -> int:
        if houseSystem == "wholeSign":
            lagnaSign = houses[0]["signNumber"]
            planetSign = int((planetSiderealLon % 360.0) // 30.0) + 1
            return ((planetSign - lagnaSign) % 12) + 1

        lon = planetSiderealLon % 360.0
        for idx in range(12):
            start = houses[idx]["cuspLongitude"]
            end = houses[(idx + 1) % 12]["cuspLongitude"]
            if start <= end:
                if start <= lon < end:
                    return idx + 1
            else:
                if lon >= start or lon < end:
                    return idx + 1
        return 1

    def _computeCusps(
        self,
        ascLon: float,
        mcLon: float,
        lagnaSignIndex: int,
        houseSystem: HouseSystemChoice,
    ) -> List[float]:
        if houseSystem == "wholeSign":
            return [((lagnaSignIndex + i) % 12) * 30.0 for i in range(12)]
        if houseSystem == "equal":
            return [(ascLon + i * 30.0) % 360.0 for i in range(12)]

        # Porphyry / Sripati trisection between Ascendant (H1) and MC (H10)
        icLon = (mcLon + 180.0) % 360.0
        dscLon = (ascLon + 180.0) % 360.0

        def arcForward(a: float, b: float) -> float:
            return (b - a) % 360.0

        q1 = arcForward(ascLon, icLon) / 3.0
        q2 = arcForward(icLon, dscLon) / 3.0
        q3 = arcForward(dscLon, mcLon) / 3.0
        q4 = arcForward(mcLon, ascLon) / 3.0

        cusps = [
            ascLon,
            (ascLon + q1) % 360.0,
            (ascLon + 2.0 * q1) % 360.0,
            icLon,
            (icLon + q2) % 360.0,
            (icLon + 2.0 * q2) % 360.0,
            dscLon,
            (dscLon + q3) % 360.0,
            (dscLon + 2.0 * q3) % 360.0,
            mcLon,
            (mcLon + q4) % 360.0,
            (mcLon + 2.0 * q4) % 360.0,
        ]
        if houseSystem == "sripati":
            # Sripati shifts house start to midpoint preceding each Bhava Madhya cusp
            midpoints: List[float] = []
            for i in range(12):
                prevCusp = cusps[(i - 1) % 12]
                currCusp = cusps[i]
                midpoints.append((prevCusp + arcForward(prevCusp, currCusp) / 2.0) % 360.0)
            return midpoints
        return cusps
