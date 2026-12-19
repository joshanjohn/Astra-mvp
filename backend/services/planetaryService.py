from typing import Any, Dict, List

from core.constants import (
    COMBUSTION_ORBS,
    DEBILITATION_SIGN,
    EXALTATION_SIGN,
    MOOLATRIKONA_RANGES,
    NATURAL_ENEMIES,
    NATURAL_FRIENDS,
    OUTER_PLANETS,
    OWN_SIGNS,
    PLANET_ABBR,
    TRADITIONAL_GRAHAS,
    ZODIAC_SIGNS,
)
from models.kundaliModels import AyanamsaChoice, HouseSystemChoice, NodeTypeChoice
from services.ephemerisService import EphemerisService
from services.houseService import HouseService
from services.nakshatraService import NakshatraService, formatDms


class PlanetaryService:
    """Calculates sidereal longitudes, speeds, retrograde status, combustion, and Vedic dignities."""

    def __init__(
        self,
        ephemerisService: EphemerisService,
        nakshatraService: NakshatraService,
        houseService: HouseService,
    ) -> None:
        self.ephemerisService = ephemerisService
        self.nakshatraService = nakshatraService
        self.houseService = houseService

    def calculateAllPlanets(
        self,
        timeObj,
        ayanamsaDeg: float,
        nodeType: NodeTypeChoice,
        houses: List[Dict[str, Any]],
        houseSystem: HouseSystemChoice,
        includeOuter: bool = True,
    ) -> List[Dict[str, Any]]:
        results: List[Dict[str, Any]] = []
        rawPositions: Dict[str, Dict[str, Any]] = {}

        for name in ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"]:
            tropLon, tropLat, speed = self.ephemerisService.getBodyTropicalLongitudeAndSpeed(
                timeObj, name
            )
            sidLon = (tropLon - ayanamsaDeg) % 360.0
            rawPositions[name] = {
                "tropicalLongitude": tropLon,
                "latitude": tropLat,
                "siderealLongitude": sidLon,
                "speed": speed,
                "isTraditional": True,
            }

        rahuTrop, rahuSpeed = self.ephemerisService.getLunarNodeTropicalLongitudeAndSpeed(
            timeObj, nodeType
        )
        rahuSid = (rahuTrop - ayanamsaDeg) % 360.0
        ketuSid = (rahuSid + 180.0) % 360.0
        rawPositions["Rahu"] = {
            "tropicalLongitude": rahuTrop,
            "latitude": 0.0,
            "siderealLongitude": rahuSid,
            "speed": rahuSpeed,
            "isTraditional": True,
        }
        rawPositions["Ketu"] = {
            "tropicalLongitude": (rahuTrop + 180.0) % 360.0,
            "latitude": 0.0,
            "siderealLongitude": ketuSid,
            "speed": rahuSpeed,
            "isTraditional": True,
        }

        if includeOuter:
            for name in OUTER_PLANETS:
                tropLon, tropLat, speed = self.ephemerisService.getBodyTropicalLongitudeAndSpeed(
                    timeObj, name
                )
                sidLon = (tropLon - ayanamsaDeg) % 360.0
                rawPositions[name] = {
                    "tropicalLongitude": tropLon,
                    "latitude": tropLat,
                    "siderealLongitude": sidLon,
                    "speed": speed,
                    "isTraditional": False,
                }

        sunSidLon = rawPositions["Sun"]["siderealLongitude"]
        orderedNames = TRADITIONAL_GRAHAS + (OUTER_PLANETS if includeOuter else [])

        for name in orderedNames:
            item = rawPositions[name]
            sidLon = item["siderealLongitude"]
            signIdx = int(sidLon // 30.0) % 12
            signInfo = ZODIAC_SIGNS[signIdx]
            degInSign = sidLon % 30.0
            speed = item["speed"]
            isRetrograde = speed < 0.0
            if name in ("Rahu", "Ketu") and nodeType == "mean":
                isRetrograde = True

            isCombust, sunDistance = self._checkCombustion(name, sidLon, sunSidLon, isRetrograde)
            dignity = self._evaluateDignity(name, int(signInfo["number"]), degInSign, str(signInfo["lord"]))
            nakshatra = self.nakshatraService.analyzeLongitude(sidLon)
            houseNum = self.houseService.assignHousePlacement(sidLon, houses, houseSystem)

            planetRecord = {
                "name": name,
                "abbr": PLANET_ABBR[name],
                "isTraditional": item["isTraditional"],
                "siderealLongitude": round(sidLon, 6),
                "tropicalLongitude": round(item["tropicalLongitude"], 6),
                "latitude": round(item["latitude"], 6),
                "signNumber": signInfo["number"],
                "signName": signInfo["name"],
                "sanskritSign": signInfo["sanskrit"],
                "signAbbr": signInfo["abbr"],
                "signLord": signInfo["lord"],
                "degreeInSign": round(degInSign, 6),
                "degreeFormatted": formatDms(degInSign),
                "house": houseNum,
                "nakshatra": nakshatra,
                "speed": round(speed, 6),
                "isRetrograde": isRetrograde,
                "motionStatus": "Retrograde" if isRetrograde else "Direct",
                "isCombust": isCombust,
                "sunDistanceDeg": round(sunDistance, 4) if name != "Sun" else None,
                "dignity": dignity,
            }
            results.append(planetRecord)
            if item["isTraditional"]:
                houses[houseNum - 1]["planets"].append(name)

        return results

    def _checkCombustion(
        self, name: str, sidLon: float, sunSidLon: float, isRetrograde: bool
    ) -> tuple[bool, float]:
        diff = abs(sidLon - sunSidLon)
        angularDistance = min(diff, 360.0 - diff)
        if name not in COMBUSTION_ORBS:
            return False, angularDistance
        directOrb, retroOrb = COMBUSTION_ORBS[name]
        threshold = retroOrb if isRetrograde else directOrb
        return angularDistance <= threshold, angularDistance

    def _evaluateDignity(
        self, name: str, signNum: int, degInSign: float, signLord: str
    ) -> str:
        if name in OUTER_PLANETS:
            return "Supplementary Outer Planet"

        if name in EXALTATION_SIGN and EXALTATION_SIGN[name][0] == signNum:
            return "Exalted (Uchcha)"
        if name in DEBILITATION_SIGN and DEBILITATION_SIGN[name][0] == signNum:
            return "Debilitated (Neecha)"
        if name in MOOLATRIKONA_RANGES:
            mtSign, mtStart, mtEnd = MOOLATRIKONA_RANGES[name]
            if signNum == mtSign and mtStart <= degInSign < mtEnd:
                return "Moolatrikona"
        if name in OWN_SIGNS and signNum in OWN_SIGNS[name]:
            return "Own Sign (Swakshetra)"
        if signLord == name:
            return "Own Sign (Swakshetra)"
        if signLord in NATURAL_FRIENDS.get(name, []):
            return "Friendly Sign (Mitra)"
        if signLord in NATURAL_ENEMIES.get(name, []):
            return "Enemy Sign (Shatru)"
        return "Neutral Sign (Sama)"
