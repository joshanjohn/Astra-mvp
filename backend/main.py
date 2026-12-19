from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from controllers.kundaliController import KundaliController
from core.database import DatabaseManager
from services.ashtakavargaService import AshtakavargaService
from services.chartSvgService import ChartSvgService
from services.dashaService import DashaService
from services.divisionalChartService import DivisionalChartService
from services.doshaService import DoshaService
from services.ephemerisService import EphemerisService
from services.houseService import HouseService
from services.interpretationService import InterpretationService
from services.kundaliOrchestratorService import KundaliOrchestratorService
from services.lagnaService import LagnaService
from services.locationService import LocationService
from services.nakshatraService import NakshatraService
from services.pdfGeneratorService import PdfGeneratorService
from services.planetaryService import PlanetaryService
from services.shadbalaService import ShadbalaService
from services.timezoneService import TimezoneService
from services.transitService import TransitService
from services.yogaService import YogaService


def createApplication() -> FastAPI:
    app = FastAPI(
        title="Astra Vedic Kundali Engine",
        description="Precision Vedic Astrology calculation engine using NASA JPL DE440s ephemeris and Typst vector PDF generation.",
        version="1.0.0",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    dbManager = DatabaseManager()
    timezoneService = TimezoneService()
    locationService = LocationService(timezoneService)
    ephemerisService = EphemerisService()
    nakshatraService = NakshatraService()
    lagnaService = LagnaService(ephemerisService, nakshatraService)
    houseService = HouseService()
    planetaryService = PlanetaryService(ephemerisService, nakshatraService, houseService)
    divisionalChartService = DivisionalChartService()
    dashaService = DashaService(nakshatraService)
    yogaService = YogaService()
    doshaService = DoshaService()
    shadbalaService = ShadbalaService()
    ashtakavargaService = AshtakavargaService()
    transitService = TransitService(ephemerisService, planetaryService, houseService)
    interpretationService = InterpretationService()
    chartSvgService = ChartSvgService()
    pdfGeneratorService = PdfGeneratorService(chartSvgService)

    orchestrator = KundaliOrchestratorService(
        dbManager=dbManager,
        timezoneService=timezoneService,
        ephemerisService=ephemerisService,
        nakshatraService=nakshatraService,
        lagnaService=lagnaService,
        houseService=houseService,
        planetaryService=planetaryService,
        divisionalChartService=divisionalChartService,
        dashaService=dashaService,
        yogaService=yogaService,
        doshaService=doshaService,
        shadbalaService=shadbalaService,
        ashtakavargaService=ashtakavargaService,
        transitService=transitService,
        interpretationService=interpretationService,
        pdfGeneratorService=pdfGeneratorService,
    )

    controller = KundaliController(orchestrator, locationService, timezoneService)
    app.include_router(controller.router)

    # Serve built React SPA when frontend/dist/ is present (production single-service hosting)
    distDir = Path(__file__).resolve().parent.parent / "frontend" / "dist"
    if distDir.is_dir():
        assetsDir = distDir / "assets"
        imagesDir = distDir / "images"
        if assetsDir.is_dir():
            app.mount("/assets", StaticFiles(directory=str(assetsDir)), name="assets")
        if imagesDir.is_dir():
            app.mount("/images", StaticFiles(directory=str(imagesDir)), name="images")

        @app.get("/{fullPath:path}", include_in_schema=False)
        def serveSpa(fullPath: str):
            if fullPath.startswith("api/"):
                raise HTTPException(status_code=404, detail="API endpoint not found.")
            candidate = distDir / fullPath
            if fullPath and candidate.is_file():
                return FileResponse(str(candidate))
            return FileResponse(str(distDir / "index.html"))

    return app


app = createApplication()
