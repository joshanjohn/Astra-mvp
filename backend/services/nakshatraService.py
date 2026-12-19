from typing import Any, Dict

from core.constants import NAKSHATRAS, ZODIAC_SIGNS


NAKSHATRA_SPAN_DEG = 360.0 / 27.0  # 13°20' = 13.333333...°
PADA_SPAN_DEG = NAKSHATRA_SPAN_DEG / 4.0  # 3°20' = 3.333333...°


def formatDms(degreesInSign: float) -> str:
    deg = int(degreesInSign)
    minutesFloat = (degreesInSign - deg) * 60.0
    minutes = int(minutesFloat)
    seconds = (minutesFloat - minutes) * 60.0
    return f"{deg:02d}° {minutes:02d}' {seconds:04.1f}\""


class NakshatraService:
    """Computes Nakshatra, Pada, ruling lord, arc boundaries, and Navamsa Rashi from sidereal longitude."""

    def analyzeLongitude(self, siderealLongitude: float) -> Dict[str, Any]:
        lon = siderealLongitude % 360.0
        index = int(lon // NAKSHATRA_SPAN_DEG)
        if index >= 27:
            index = 26

        meta = NAKSHATRAS[index]
        startLon = index * NAKSHATRA_SPAN_DEG
        endLon = (index + 1) * NAKSHATRA_SPAN_DEG
        offsetInNakshatra = lon - startLon
        pada = min(4, int(offsetInNakshatra // PADA_SPAN_DEG) + 1)

        # Navamsa Rashi corresponding to the Nakshatra Pada (108 navamsas starting from Aries)
        navamsaIndex = int(lon // PADA_SPAN_DEG) % 12
        associatedRashi = ZODIAC_SIGNS[navamsaIndex]
        signIndex = int(lon // 30.0) % 12
        rashi = ZODIAC_SIGNS[signIndex]

        remainingFraction = max(0.0, (endLon - lon) / NAKSHATRA_SPAN_DEG)

        return {
            "number": meta["number"],
            "name": meta["name"],
            "lord": meta["lord"],
            "deity": meta["deity"],
            "symbol": meta["symbol"],
            "gana": meta["gana"],
            "nature": meta["nature"],
            "pada": pada,
            "startLongitude": round(startLon, 6),
            "endLongitude": round(endLon, 6),
            "exactLongitude": round(lon, 6),
            "degreeInNakshatra": round(offsetInNakshatra, 6),
            "remainingFraction": remainingFraction,
            "rashi": rashi["name"],
            "navamsaRashi": associatedRashi["name"],
        }
