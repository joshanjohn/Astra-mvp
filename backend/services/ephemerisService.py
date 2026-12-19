import math
from datetime import datetime
from pathlib import Path
from typing import Dict, Tuple

import numpy as np
from skyfield.api import Loader
from skyfield.framelib import ecliptic_frame
from skyfield.nutationlib import iau2000b_radians

from models.kundaliModels import AyanamsaChoice


AYANAMSA_J2000_BASE_DEG: Dict[AyanamsaChoice, float] = {
    "lahiri": 23.853203,
    "kp": 23.756944,
    "raman": 22.413056,
    "faganBradley": 24.736389,
}

AYANAMSA_LABELS: Dict[AyanamsaChoice, str] = {
    "lahiri": "Lahiri (Chitrapaksha)",
    "kp": "Krishnamurti (KP)",
    "raman": "B.V. Raman",
    "faganBradley": "Fagan-Bradley",
}

SKYFIELD_TARGETS: Dict[str, str] = {
    "Sun": "sun",
    "Moon": "moon",
    "Mars": "mars barycenter",
    "Mercury": "mercury",
    "Jupiter": "jupiter barycenter",
    "Venus": "venus",
    "Saturn": "saturn barycenter",
    "Uranus": "uranus barycenter",
    "Neptune": "neptune barycenter",
    "Pluto": "pluto barycenter",
}


class EphemerisService:
    """Computes high-precision astronomical coordinates from NASA JPL DE440s ephemeris."""

    def __init__(self, dataDir: Path | None = None) -> None:
        resolvedDir = dataDir or (Path(__file__).resolve().parent.parent / "data")
        self.loader = Loader(str(resolvedDir))
        bspPath = resolvedDir / "de440s.bsp"
        if not bspPath.exists():
            raise FileNotFoundError(
                f"Required NASA JPL ephemeris file missing at {bspPath}."
            )
        self.ephemeris = self.loader("de440s.bsp")
        self.timescale = self.loader.timescale()
        self.earth = self.ephemeris["earth"]

    def buildTime(self, utcDt: datetime):
        return self.timescale.from_datetime(utcDt)

    def getJulianDays(self, timeObj) -> Tuple[float, float]:
        return float(timeObj.ut1), float(timeObj.tt)

    def getAyanamsaDegrees(self, timeObj, ayanamsa: AyanamsaChoice) -> float:
        tCenturies = (float(timeObj.tt) - 2451545.0) / 36525.0
        base = AYANAMSA_J2000_BASE_DEG[ayanamsa]
        meanAyanamsa = base + (5028.796195 * tCenturies + 1.1054348 * (tCenturies ** 2)) / 3600.0
        dpsiRad, _ = iau2000b_radians(timeObj)
        return (meanAyanamsa + math.degrees(float(dpsiRad))) % 360.0

    def getTrueObliquityRadians(self, timeObj) -> float:
        tCenturies = (float(timeObj.tt) - 2451545.0) / 36525.0
        eps0Deg = 23.439291111 - (
            46.8150 * tCenturies + 0.00059 * (tCenturies ** 2) - 0.001813 * (tCenturies ** 3)
        ) / 3600.0
        _, depsRad = iau2000b_radians(timeObj)
        return math.radians(eps0Deg) + float(depsRad)

    def getLocalSiderealDegrees(self, timeObj, longitudeDeg: float) -> float:
        return (float(timeObj.gast) * 15.0 + longitudeDeg) % 360.0

    def getBodyTropicalLongitudeAndSpeed(self, timeObj, bodyName: str) -> Tuple[float, float, float]:
        targetKey = SKYFIELD_TARGETS[bodyName]
        target = self.ephemeris[targetKey]
        lat1, lon1, _ = self.earth.at(timeObj).observe(target).apparent().frame_latlon(ecliptic_frame)
        dtDays = 0.01
        timePlus = self.timescale.tt_jd(float(timeObj.tt) + dtDays)
        _, lon2, _ = self.earth.at(timePlus).observe(target).apparent().frame_latlon(ecliptic_frame)

        lon1Deg = float(lon1.degrees) % 360.0
        lon2Deg = float(lon2.degrees) % 360.0
        delta = ((lon2Deg - lon1Deg + 180.0) % 360.0) - 180.0
        speedDegPerDay = delta / dtDays
        return lon1Deg, float(lat1.degrees), speedDegPerDay

    def getLunarNodeTropicalLongitudeAndSpeed(
        self, timeObj, nodeType: str
    ) -> Tuple[float, float]:
        if nodeType == "true":
            lon1 = self._osculatingNodeLon(timeObj)
            dtDays = 0.01
            timePlus = self.timescale.tt_jd(float(timeObj.tt) + dtDays)
            lon2 = self._osculatingNodeLon(timePlus)
            delta = ((lon2 - lon1 + 180.0) % 360.0) - 180.0
            return lon1, delta / dtDays

        tCenturies = (float(timeObj.tt) - 2451545.0) / 36525.0
        omegaMean = (
            125.0445479
            - 1934.1362891 * tCenturies
            + 0.0020754 * (tCenturies ** 2)
            + (tCenturies ** 3) / 467441.0
            - (tCenturies ** 4) / 60616000.0
        ) % 360.0
        meanDailyMotion = -1934.1362891 / 36525.0
        return omegaMean, meanDailyMotion

    def _osculatingNodeLon(self, timeObj) -> float:
        posVel = self.earth.at(timeObj).observe(self.ephemeris["moon"]).frame_xyz_and_velocity(
            ecliptic_frame
        )
        rVec = posVel[0].au
        vVec = posVel[1].au_per_d
        angularMomentum = np.cross(rVec, vVec)
        return math.degrees(math.atan2(float(angularMomentum[0]), float(-angularMomentum[1]))) % 360.0
