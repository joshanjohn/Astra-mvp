import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from core.constants import ENGINE_VERSION
from core.database import DatabaseManager
from models.kundaliModels import BirthInputRequest
from services.ashtakavargaService import AshtakavargaService
from services.dashaService import DashaService
from services.divisionalChartService import DivisionalChartService
from services.doshaService import DoshaService
from services.ephemerisService import AYANAMSA_LABELS, EphemerisService
from services.houseService import HouseService
from services.interpretationService import InterpretationService
from services.lagnaService import LagnaService
from services.nakshatraService import NakshatraService
from services.pdfGeneratorService import PdfGeneratorService
from services.planetaryService import PlanetaryService
from services.shadbalaService import ShadbalaService
from services.timezoneService import TimezoneService
from services.transitService import TransitService
from services.yogaService import YogaService


class KundaliOrchestratorService:
    """Coordinates the end-to-end Vedic astronomical calculation pipeline and persistence."""

    def __init__(
        self,
        dbManager: DatabaseManager,
        timezoneService: TimezoneService,
        ephemerisService: EphemerisService,
        nakshatraService: NakshatraService,
        lagnaService: LagnaService,
        houseService: HouseService,
        planetaryService: PlanetaryService,
        divisionalChartService: DivisionalChartService,
        dashaService: DashaService,
        yogaService: YogaService,
        doshaService: DoshaService,
        shadbalaService: ShadbalaService,
        ashtakavargaService: AshtakavargaService,
        transitService: TransitService,
        interpretationService: InterpretationService,
        pdfGeneratorService: PdfGeneratorService,
    ) -> None:
        self.dbManager = dbManager
        self.timezoneService = timezoneService
        self.ephemerisService = ephemerisService
        self.nakshatraService = nakshatraService
        self.lagnaService = lagnaService
        self.houseService = houseService
        self.planetaryService = planetaryService
        self.divisionalChartService = divisionalChartService
        self.dashaService = dashaService
        self.yogaService = yogaService
        self.doshaService = doshaService
        self.shadbalaService = shadbalaService
        self.ashtakavargaService = ashtakavargaService
        self.transitService = transitService
        self.interpretationService = interpretationService
        self.pdfGeneratorService = pdfGeneratorService

    def generateKundali(
        self, req: BirthInputRequest, kundaliId: Optional[str] = None
    ) -> Dict[str, Any]:
        # 1. Resolve historical timezone, DST, and convert local birth time to UTC
        tzResult = self.timezoneService.convertLocalToUtc(
            birthDate=req.birthDate,
            birthTime=req.birthTime,
            latitude=req.latitude,
            longitude=req.longitude,
            timezoneOverride=req.timezoneOverride,
        )

        # 2. Build Skyfield time object & Julian Days
        timeObj = self.ephemerisService.buildTime(tzResult.utcDatetime)
        jdUt, jdTt = self.ephemerisService.getJulianDays(timeObj)

        # 3. Calculate selected sidereal Ayanamsa
        ayanamsaDeg = self.ephemerisService.getAyanamsaDegrees(timeObj, req.ayanamsa)

        # 4. Calculate Ascendant (Lagna), Descendant, Midheaven, and IC
        angles = self.lagnaService.calculateAngles(
            timeObj=timeObj,
            latitudeDeg=req.latitude,
            longitudeDeg=req.longitude,
            ayanamsaDeg=ayanamsaDeg,
        )
        ascLon = angles["ascendant"]["siderealLongitude"]
        mcLon = angles["midheaven"]["siderealLongitude"]

        # 5. Build 12 house cusps using selected house system
        houses = self.houseService.buildHouses(
            ascendantSiderealLon=ascLon,
            mcSiderealLon=mcLon,
            houseSystem=req.houseSystem,
        )

        # 6. Calculate all 9 traditional Grahas + 3 outer planets
        planets = self.planetaryService.calculateAllPlanets(
            timeObj=timeObj,
            ayanamsaDeg=ayanamsaDeg,
            nodeType=req.nodeType,
            houses=houses,
            houseSystem=req.houseSystem,
            includeOuter=True,
        )

        # 7. Generate all 14 divisional charts (D1 through D60)
        divisionalCharts = self.divisionalChartService.generateAllCharts(
            ascendantSiderealLon=ascLon,
            planets=planets,
        )

        # 8. Calculate complete 120-year Vimshottari Dasha
        moonPlanet = next(p for p in planets if p["name"] == "Moon")
        nowUtc = datetime.now(timezone.utc)
        dasha = self.dashaService.calculateVimshottari(
            moonSiderealLon=moonPlanet["siderealLongitude"],
            birthUtcDt=tzResult.utcDatetime,
            referenceUtcDt=nowUtc,
        )

        # 9. Evaluate Yogas and Doshas
        yogas = self.yogaService.analyzeYogas(planets, houses)
        doshas = self.doshaService.analyzeDoshas(planets)

        # 10. Calculate Shadbala and Ashtakavarga
        shadbala = self.shadbalaService.calculateShadbala(planets, ascLon)
        ashtakavarga = self.ashtakavargaService.calculateAshtakavarga(
            planets, int(angles["ascendant"]["signNumber"])
        )

        # 11. Calculate Gochar Transits
        transits = self.transitService.calculateTransits(
            natalPlanets=planets,
            natalHouses=houses,
            ayanamsa=req.ayanamsa,
            houseSystem=req.houseSystem,
            nodeType=req.nodeType,
            transitDateStr=req.transitDate,
        )

        # 12. Generate chart-driven interpretations
        interpretations = self.interpretationService.generateInterpretations(
            angles=angles,
            planets=planets,
            houses=houses,
            dasha=dasha,
            yogas=yogas,
            doshas=doshas,
            divisionalCharts=divisionalCharts,
        )

        recordId = kundaliId or f"knd-{uuid.uuid4().hex[:12]}"
        createdIso = nowUtc.isoformat()
        generatedDateStr = nowUtc.strftime("%Y-%m-%d %H:%M UTC")

        payload: Dict[str, Any] = {
            "metadata": {
                "id": recordId,
                "userId": req.userId,
                "engineVersion": ENGINE_VERSION,
                "generatedAt": createdIso,
                "generatedDate": generatedDateStr,
            },
            "birthDetails": req.model_dump(),
            "timezoneConversion": {
                "timezoneName": tzResult.timezoneName,
                "localIso": tzResult.localIso,
                "utcIso": tzResult.utcIso,
                "utcOffsetLabel": tzResult.utcOffsetLabel,
                "utcOffsetMinutes": tzResult.utcOffsetMinutes,
                "isDstActive": tzResult.isDstActive,
                "dstOffsetMinutes": tzResult.dstOffsetMinutes,
            },
            "astronomicalContext": {
                "julianDayUt": round(jdUt, 8),
                "julianDayTt": round(jdTt, 8),
                "ayanamsa": req.ayanamsa,
                "ayanamsaLabel": AYANAMSA_LABELS[req.ayanamsa],
                "ayanamsaDegrees": round(ayanamsaDeg, 6),
                "houseSystem": req.houseSystem,
                "nodeType": req.nodeType,
            },
            "angles": angles,
            "houses": houses,
            "planets": planets,
            "divisionalCharts": divisionalCharts,
            "vimshottariDasha": dasha,
            "yogas": yogas,
            "doshas": doshas,
            "shadbala": shadbala,
            "ashtakavarga": ashtakavarga,
            "transits": transits,
            "interpretations": interpretations,
        }

        self.dbManager.saveRecord(
            {
                "id": recordId,
                "userId": req.userId,
                "fullName": req.fullName,
                "birthDate": req.birthDate,
                "birthTime": req.birthTime,
                "city": req.city,
                "country": req.country,
                "latitude": req.latitude,
                "longitude": req.longitude,
                "timezoneName": tzResult.timezoneName,
                "utcTimestamp": tzResult.utcIso,
                "ayanamsa": req.ayanamsa,
                "houseSystem": req.houseSystem,
                "nodeType": req.nodeType,
                "chartStyle": req.chartStyle,
                "language": req.language,
                "engineVersion": ENGINE_VERSION,
                "payload": payload,
                "createdAt": createdIso,
                "updatedAt": createdIso,
            }
        )
        return payload

    def getKundali(self, kundaliId: str) -> Optional[Dict[str, Any]]:
        return self.dbManager.getRecord(kundaliId)

    def listKundalis(self, userId: Optional[str] = None) -> List[Dict[str, Any]]:
        return self.dbManager.listRecords(userId=userId)

    def deleteKundali(self, kundaliId: str) -> bool:
        return self.dbManager.deleteRecord(kundaliId)

    def computeTransitsForRecord(
        self, kundaliId: str, transitDate: Optional[str] = None
    ) -> Optional[Dict[str, Any]]:
        record = self.dbManager.getRecord(kundaliId)
        if not record:
            return None
        birth = record["birthDetails"]
        return self.transitService.calculateTransits(
            natalPlanets=record["planets"],
            natalHouses=record["houses"],
            ayanamsa=birth["ayanamsa"],
            houseSystem=birth["houseSystem"],
            nodeType=birth["nodeType"],
            transitDateStr=transitDate,
        )

    def generatePdfReport(self, kundaliId: str) -> Optional[tuple[bytes, str]]:
        record = self.dbManager.getRecord(kundaliId)
        if not record:
            return None
        pdfBytes = self.pdfGeneratorService.generatePdfBytes(record)
        safeName = "".join(
            ch if ch.isalnum() else "-" for ch in record["birthDetails"]["fullName"]
        ).strip("-")
        while "--" in safeName:
            safeName = safeName.replace("--", "-")
        filename = f"{safeName or 'Vedic'}-Kundali-Report.pdf"
        return pdfBytes, filename
