from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from models.kundaliModels import AyanamsaChoice, HouseSystemChoice, NodeTypeChoice
from services.ephemerisService import EphemerisService
from services.houseService import HouseService
from services.planetaryService import PlanetaryService


class TransitService:
    """Computes Gochar (planetary transits) against natal Lagna and natal Moon using matching sidereal settings."""

    def __init__(
        self,
        ephemerisService: EphemerisService,
        planetaryService: PlanetaryService,
        houseService: HouseService,
    ) -> None:
        self.ephemerisService = ephemerisService
        self.planetaryService = planetaryService
        self.houseService = houseService

    def calculateTransits(
        self,
        natalPlanets: List[Dict[str, Any]],
        natalHouses: List[Dict[str, Any]],
        ayanamsa: AyanamsaChoice,
        houseSystem: HouseSystemChoice,
        nodeType: NodeTypeChoice,
        transitDateStr: Optional[str] = None,
    ) -> Dict[str, Any]:
        if transitDateStr:
            transitDt = datetime.strptime(f"{transitDateStr} 12:00:00", "%Y-%m-%d %H:%M:%S").replace(
                tzinfo=timezone.utc
            )
        else:
            transitDt = datetime.now(timezone.utc)

        timeObj = self.ephemerisService.buildTime(transitDt)
        ayanamsaDeg = self.ephemerisService.getAyanamsaDegrees(timeObj, ayanamsa)
        transitPlanets = self.planetaryService.calculateAllPlanets(
            timeObj=timeObj,
            ayanamsaDeg=ayanamsaDeg,
            nodeType=nodeType,
            houses=[{**h, "planets": []} for h in natalHouses],
            houseSystem=houseSystem,
            includeOuter=True,
        )

        natalMoon = next(p for p in natalPlanets if p["name"] == "Moon")
        natalMoonSign = int(natalMoon["signNumber"])
        natalMap = {p["name"]: p for p in natalPlanets}

        enrichedTransits: List[Dict[str, Any]] = []
        for tp in transitPlanets:
            houseFromMoon = ((int(tp["signNumber"]) - natalMoonSign) % 12) + 1
            natalCounterpart = natalMap.get(tp["name"])
            angularSep = None
            relationNote = "Transit progression"
            if natalCounterpart:
                diff = abs(tp["siderealLongitude"] - natalCounterpart["siderealLongitude"])
                angularSep = round(min(diff, 360.0 - diff), 2)
                if angularSep <= 10.0:
                    relationNote = f"Exact Natal Return / Conjunction ({angularSep}°)"
                elif abs(angularSep - 180.0) <= 10.0:
                    relationNote = f"Natal Opposition ({angularSep}°)"
                elif abs(angularSep - 120.0) <= 8.0:
                    relationNote = f"Harmonious Trine ({angularSep}°)"

            enrichedTransits.append(
                {
                    "name": tp["name"],
                    "abbr": tp["abbr"],
                    "isTraditional": tp["isTraditional"],
                    "signNumber": tp["signNumber"],
                    "signName": tp["signName"],
                    "degreeFormatted": tp["degreeFormatted"],
                    "houseFromLagna": tp["house"],
                    "houseFromMoon": houseFromMoon,
                    "nakshatraName": tp["nakshatra"]["name"],
                    "nakshatraPada": tp["nakshatra"]["pada"],
                    "isRetrograde": tp["isRetrograde"],
                    "relationToNatal": relationNote,
                }
            )

        saturnTransit = next(p for p in enrichedTransits if p["name"] == "Saturn")
        jupiterTransit = next(p for p in enrichedTransits if p["name"] == "Jupiter")
        rahuTransit = next(p for p in enrichedTransits if p["name"] == "Rahu")
        ketuTransit = next(p for p in enrichedTransits if p["name"] == "Ketu")

        sadeSati = self._evaluateSadeSati(saturnTransit["houseFromMoon"], saturnTransit["signName"], natalMoon["signName"])

        return {
            "transitDate": transitDt.strftime("%Y-%m-%d"),
            "transitUtcIso": transitDt.isoformat(),
            "ayanamsaDeg": round(ayanamsaDeg, 6),
            "planets": enrichedTransits,
            "sadeSati": sadeSati,
            "keyHighlights": {
                "saturn": f"Saturn transits {saturnTransit['signName']} (House {saturnTransit['houseFromLagna']} from Lagna, House {saturnTransit['houseFromMoon']} from Moon).",
                "jupiter": f"Jupiter transits {jupiterTransit['signName']} (House {jupiterTransit['houseFromLagna']} from Lagna, House {jupiterTransit['houseFromMoon']} from Moon).",
                "rahuKetu": f"Nodal axis across {rahuTransit['signName']} (Rahu H{rahuTransit['houseFromLagna']}) and {ketuTransit['signName']} (Ketu H{ketuTransit['houseFromLagna']}).",
            },
        }

    def _evaluateSadeSati(
        self, saturnHouseFromMoon: int, saturnSign: str, moonSign: str
    ) -> Dict[str, Any]:
        if saturnHouseFromMoon == 12:
            return {
                "active": True,
                "phase": "Rising Phase (First 2.5 Years)",
                "description": f"Saturn in {saturnSign} occupies the 12th sign from natal Moon in {moonSign}, initiating expenditure review and inner discipline.",
            }
        if saturnHouseFromMoon == 1:
            return {
                "active": True,
                "phase": "Peak Phase (Middle 2.5 Years)",
                "description": f"Saturn transits directly over natal Moon sign {moonSign}, emphasizing personal maturity, patience, and structured focus.",
            }
        if saturnHouseFromMoon == 2:
            return {
                "active": True,
                "phase": "Setting Phase (Final 2.5 Years)",
                "description": f"Saturn in {saturnSign} occupies the 2nd sign from natal Moon in {moonSign}, encouraging steady financial consolidation.",
            }
        if saturnHouseFromMoon in (4, 8):
            return {
                "active": False,
                "phase": f"Dhaiya / Ashtama Shani ({saturnHouseFromMoon}th from Moon)",
                "description": f"Sade Sati is inactive, though Saturn occupies the {saturnHouseFromMoon}th sign from natal Moon, favoring methodical caution.",
            }
        return {
            "active": False,
            "phase": "Not Active",
            "description": f"Saturn in {saturnSign} ({saturnHouseFromMoon}th from natal Moon in {moonSign}) is outside the Sade Sati 12-1-2 window.",
        }
