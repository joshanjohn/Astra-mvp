import math
from typing import Any, Dict, List

from core.constants import DEBILITATION_SIGN, EXALTATION_SIGN


NAISARGIKA_BALA: Dict[str, float] = {
    "Sun": 60.0,
    "Moon": 51.43,
    "Venus": 42.86,
    "Jupiter": 34.29,
    "Mercury": 25.71,
    "Mars": 17.14,
    "Saturn": 8.57,
}

REQUIRED_SHADBALA_RUPAS: Dict[str, float] = {
    "Sun": 6.5,
    "Moon": 6.0,
    "Mars": 5.0,
    "Mercury": 7.0,
    "Jupiter": 6.5,
    "Venus": 5.5,
    "Saturn": 5.0,
}

DIG_BALA_BEST_HOUSE: Dict[str, int] = {
    "Sun": 10,
    "Mars": 10,
    "Jupiter": 1,
    "Mercury": 1,
    "Moon": 4,
    "Venus": 4,
    "Saturn": 7,
}


class ShadbalaService:
    """Computes Parashari 6-fold planetary strength (Shadbala), Ishta Phala, and Kashta Phala."""

    def calculateShadbala(
        self,
        planets: List[Dict[str, Any]],
        ascendantLon: float,
    ) -> Dict[str, Any]:
        sevenPlanets = [p for p in planets if p["name"] in NAISARGIKA_BALA]
        sunLon = next(p["siderealLongitude"] for p in sevenPlanets if p["name"] == "Sun")
        moonLon = next(p["siderealLongitude"] for p in sevenPlanets if p["name"] == "Moon")

        planetStrengths: List[Dict[str, Any]] = []
        for p in sevenPlanets:
            name = p["name"]
            sthana = self._sthanaBala(p)
            dig = self._digBala(name, p["house"])
            kala = self._kalaBala(name, sunLon, moonLon, ascendantLon)
            cheshta = self._cheshtaBala(p)
            naisargika = NAISARGIKA_BALA[name]
            drik = self._drikBala(p, sevenPlanets)

            totalVirupas = sthana + dig + kala + cheshta + naisargika + drik
            totalRupas = totalVirupas / 60.0
            requiredRupas = REQUIRED_SHADBALA_RUPAS[name]

            uchcha = self._uchchaBala(name, p["siderealLongitude"])
            ishtaPhala = math.sqrt(max(0.0, uchcha * cheshta))
            kashtaPhala = math.sqrt(max(0.0, (60.0 - uchcha) * (60.0 - cheshta)))

            planetStrengths.append(
                {
                    "planet": name,
                    "sthanaBala": round(sthana, 2),
                    "digBala": round(dig, 2),
                    "kalaBala": round(kala, 2),
                    "cheshtaBala": round(cheshta, 2),
                    "naisargikaBala": round(naisargika, 2),
                    "drikBala": round(drik, 2),
                    "totalVirupas": round(totalVirupas, 2),
                    "totalRupas": round(totalRupas, 2),
                    "requiredRupas": requiredRupas,
                    "ratio": round(totalRupas / requiredRupas, 2),
                    "ishtaPhala": round(ishtaPhala, 2),
                    "kashtaPhala": round(kashtaPhala, 2),
                    "meetsThreshold": totalRupas >= requiredRupas,
                }
            )

        return {
            "methodology": "Parashari Shadbala in Virupas (Shashtiamshas; 60 Virupas = 1 Rupa) across Sthana, Dig, Kala, Cheshta, Naisargika, and Drik components.",
            "planets": planetStrengths,
        }

    def _uchchaBala(self, name: str, sidLon: float) -> float:
        debSign, debDeg = DEBILITATION_SIGN[name]
        debLon = (debSign - 1) * 30.0 + debDeg
        diff = abs(sidLon - debLon)
        arc = min(diff, 360.0 - diff)
        return arc / 3.0  # 0 at debilitation, 60 at exact exaltation

    def _sthanaBala(self, p: Dict[str, Any]) -> float:
        uchcha = self._uchchaBala(p["name"], p["siderealLongitude"])
        dignityBonus = {
            "Exalted (Uchcha)": 45.0,
            "Moolatrikona": 40.0,
            "Own Sign (Swakshetra)": 35.0,
            "Friendly Sign (Mitra)": 22.5,
            "Neutral Sign (Sama)": 15.0,
            "Enemy Sign (Shatru)": 7.5,
            "Debilitated (Neecha)": 3.75,
        }.get(p["dignity"], 15.0)
        kendradi = 60.0 if p["house"] in (1, 4, 7, 10) else (30.0 if p["house"] in (2, 5, 8, 11) else 15.0)
        return uchcha + dignityBonus + kendradi

    def _digBala(self, name: str, houseNum: int) -> float:
        bestHouse = DIG_BALA_BEST_HOUSE[name]
        # Minimum distance around the 12-house wheel; 6 houses away = 0, same house = 60
        steps = abs(houseNum - bestHouse)
        steps = min(steps, 12 - steps)
        return ((6 - steps) / 6.0) * 60.0

    def _kalaBala(
        self, name: str, sunLon: float, moonLon: float, ascLon: float
    ) -> float:
        # Diurnal vs nocturnal approximation from Sun-Ascendant separation
        sunFromAsc = (sunLon - ascLon) % 360.0
        isDay = 180.0 <= sunFromAsc < 360.0
        if name in ("Sun", "Jupiter", "Venus"):
            nathonnata = 55.0 if isDay else 25.0
        elif name in ("Moon", "Mars", "Saturn"):
            nathonnata = 25.0 if isDay else 55.0
        else:
            nathonnata = 60.0

        # Paksha Bala from Sun-Moon elongation
        elongation = (moonLon - sunLon) % 360.0
        phase = elongation if elongation <= 180.0 else 360.0 - elongation
        if name in ("Moon", "Jupiter", "Venus", "Mercury"):
            paksha = (phase / 180.0) * 60.0
        else:
            paksha = ((180.0 - phase) / 180.0) * 60.0
        return nathonnata + paksha

    def _cheshtaBala(self, p: Dict[str, Any]) -> float:
        if p["name"] == "Sun":
            # Sun Ayana Bala proxy
            return 30.0 + 30.0 * abs(math.sin(math.radians(p["siderealLongitude"])))
        if p["name"] == "Moon":
            return 40.0
        if p["isRetrograde"]:
            return 60.0
        return 35.0 if abs(p["speed"]) < 0.5 else 25.0

    def _drikBala(self, target: Dict[str, Any], allSeven: List[Dict[str, Any]]) -> float:
        score = 0.0
        benefics = {"Jupiter", "Venus", "Mercury", "Moon"}
        for other in allSeven:
            if other["name"] == target["name"]:
                continue
            houseDist = ((target["house"] - other["house"]) % 12) + 1
            aspected = houseDist == 7
            if other["name"] == "Mars" and houseDist in (4, 8):
                aspected = True
            elif other["name"] == "Jupiter" and houseDist in (5, 9):
                aspected = True
            elif other["name"] == "Saturn" and houseDist in (3, 10):
                aspected = True
            if aspected:
                score += 15.0 if other["name"] in benefics else -12.0
        return max(-30.0, min(45.0, score))
