import math
from typing import Any, Dict

from core.constants import ZODIAC_SIGNS
from services.ephemerisService import EphemerisService
from services.nakshatraService import NakshatraService, formatDms


class LagnaService:
    """Calculates Ascendant (Lagna), Descendant, Midheaven (MC), and Imum Coeli (IC)."""

    def __init__(
        self, ephemerisService: EphemerisService, nakshatraService: NakshatraService
    ) -> None:
        self.ephemerisService = ephemerisService
        self.nakshatraService = nakshatraService

    def calculateAngles(
        self,
        timeObj,
        latitudeDeg: float,
        longitudeDeg: float,
        ayanamsaDeg: float,
    ) -> Dict[str, Any]:
        epsRad = self.ephemerisService.getTrueObliquityRadians(timeObj)
        lstDeg = self.ephemerisService.getLocalSiderealDegrees(timeObj, longitudeDeg)
        theta = math.radians(lstDeg)
        phi = math.radians(latitudeDeg)

        # Midheaven (MC)
        mcTropDeg = math.degrees(
            math.atan2(math.sin(theta), math.cos(theta) * math.cos(epsRad))
        ) % 360.0

        # Ascendant (eastern horizon intersection with ecliptic)
        ascTropDeg = math.degrees(
            math.atan2(
                math.cos(theta),
                -(math.sin(theta) * math.cos(epsRad) + math.tan(phi) * math.sin(epsRad)),
            )
        ) % 360.0

        ascSid = (ascTropDeg - ayanamsaDeg) % 360.0
        dscSid = (ascSid + 180.0) % 360.0
        mcSid = (mcTropDeg - ayanamsaDeg) % 360.0
        icSid = (mcSid + 180.0) % 360.0

        return {
            "localSiderealTimeDeg": round(lstDeg, 6),
            "ascendant": self._buildAnglePayload("Ascendant (Lagna)", ascSid, ascTropDeg),
            "descendant": self._buildAnglePayload("Descendant", dscSid, (ascTropDeg + 180.0) % 360.0),
            "midheaven": self._buildAnglePayload("Midheaven (MC)", mcSid, mcTropDeg),
            "imumCoeli": self._buildAnglePayload("Imum Coeli (IC)", icSid, (mcTropDeg + 180.0) % 360.0),
        }

    def _buildAnglePayload(
        self, label: str, siderealLon: float, tropicalLon: float
    ) -> Dict[str, Any]:
        signIdx = int(siderealLon // 30.0) % 12
        signInfo = ZODIAC_SIGNS[signIdx]
        degInSign = siderealLon % 30.0
        nakshatra = self.nakshatraService.analyzeLongitude(siderealLon)
        return {
            "label": label,
            "siderealLongitude": round(siderealLon, 6),
            "tropicalLongitude": round(tropicalLon, 6),
            "signNumber": signInfo["number"],
            "signName": signInfo["name"],
            "sanskritName": signInfo["sanskrit"],
            "signAbbr": signInfo["abbr"],
            "signLord": signInfo["lord"],
            "degreeInSign": round(degInSign, 6),
            "degreeFormatted": formatDms(degInSign),
            "nakshatra": nakshatra,
        }
