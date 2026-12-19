from typing import Any, Dict, List, Optional

from fastapi import APIRouter, HTTPException, Query, Response

from models.kundaliModels import (
    BirthInputRequest,
    LocationResult,
    TimezonePreviewRequest,
    UpdateKundaliRequest,
)
from services.kundaliOrchestratorService import KundaliOrchestratorService
from services.locationService import LocationService
from services.timezoneService import TimezoneService


class KundaliController:
    """HTTP controller exposing REST endpoints for Kundali generation, exploration, and PDF export."""

    def __init__(
        self,
        orchestrator: KundaliOrchestratorService,
        locationService: LocationService,
        timezoneService: TimezoneService,
    ) -> None:
        self.orchestrator = orchestrator
        self.locationService = locationService
        self.timezoneService = timezoneService
        self.router = APIRouter(prefix="/api", tags=["kundali"])
        self._registerRoutes()

    def _registerRoutes(self) -> None:
        self.router.add_api_route("/health", self.healthCheck, methods=["GET"])
        self.router.add_api_route("/locations/search", self.searchLocations, methods=["GET"])
        self.router.add_api_route("/timezone/preview", self.previewTimezone, methods=["POST"])
        self.router.add_api_route("/kundali/generate", self.generateKundali, methods=["POST"])
        self.router.add_api_route("/kundali", self.listKundalis, methods=["GET"])
        self.router.add_api_route("/kundali/{kundaliId}", self.getKundali, methods=["GET"])
        self.router.add_api_route("/kundali/{kundaliId}", self.updateKundali, methods=["PUT"])
        self.router.add_api_route("/kundali/{kundaliId}", self.deleteKundali, methods=["DELETE"])
        self.router.add_api_route("/kundali/{kundaliId}/charts", self.getCharts, methods=["GET"])
        self.router.add_api_route("/kundali/{kundaliId}/dasha", self.getDasha, methods=["GET"])
        self.router.add_api_route("/kundali/{kundaliId}/transits", self.getTransits, methods=["GET"])
        self.router.add_api_route(
            "/kundali/{kundaliId}/interpretations", self.getInterpretations, methods=["GET"]
        )
        self.router.add_api_route(
            "/kundali/{kundaliId}/download-pdf", self.downloadPdf, methods=["GET"]
        )

    def healthCheck(self) -> Dict[str, str]:
        return {"status": "ok", "engine": "Astra Vedic Ephemeris API"}

    def searchLocations(
        self, q: str = Query(default="", max_length=120), limit: int = Query(default=8, ge=1, le=20)
    ) -> List[LocationResult]:
        return self.locationService.searchLocations(q, limit=limit)

    def previewTimezone(self, req: TimezonePreviewRequest) -> Dict[str, Any]:
        try:
            res = self.timezoneService.convertLocalToUtc(
                birthDate=req.birthDate,
                birthTime=req.birthTime,
                latitude=req.latitude,
                longitude=req.longitude,
                timezoneOverride=req.timezoneOverride,
            )
            return {
                "timezoneName": res.timezoneName,
                "localIso": res.localIso,
                "utcIso": res.utcIso,
                "utcOffsetLabel": res.utcOffsetLabel,
                "isDstActive": res.isDstActive,
                "dstOffsetMinutes": res.dstOffsetMinutes,
            }
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    def generateKundali(self, req: BirthInputRequest) -> Dict[str, Any]:
        try:
            return self.orchestrator.generateKundali(req)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    def listKundalis(self, userId: Optional[str] = Query(default=None)) -> List[Dict[str, Any]]:
        return self.orchestrator.listKundalis(userId=userId)

    def getKundali(self, kundaliId: str) -> Dict[str, Any]:
        record = self.orchestrator.getKundali(kundaliId)
        if not record:
            raise HTTPException(status_code=404, detail="Kundali record not found.")
        return record

    def updateKundali(self, kundaliId: str, req: UpdateKundaliRequest) -> Dict[str, Any]:
        existing = self.orchestrator.getKundali(kundaliId)
        if not existing:
            raise HTTPException(status_code=404, detail="Kundali record not found.")
        try:
            return self.orchestrator.generateKundali(req, kundaliId=kundaliId)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    def deleteKundali(self, kundaliId: str) -> Dict[str, bool]:
        deleted = self.orchestrator.deleteKundali(kundaliId)
        if not deleted:
            raise HTTPException(status_code=404, detail="Kundali record not found.")
        return {"deleted": True}

    def getCharts(self, kundaliId: str) -> Dict[str, Any]:
        record = self.getKundali(kundaliId)
        return record["divisionalCharts"]

    def getDasha(self, kundaliId: str) -> Dict[str, Any]:
        record = self.getKundali(kundaliId)
        return record["vimshottariDasha"]

    def getTransits(
        self, kundaliId: str, transitDate: Optional[str] = Query(default=None)
    ) -> Dict[str, Any]:
        result = self.orchestrator.computeTransitsForRecord(kundaliId, transitDate=transitDate)
        if not result:
            raise HTTPException(status_code=404, detail="Kundali record not found.")
        return result

    def getInterpretations(self, kundaliId: str) -> Dict[str, Any]:
        record = self.getKundali(kundaliId)
        return record["interpretations"]

    def downloadPdf(self, kundaliId: str) -> Response:
        generated = self.orchestrator.generatePdfReport(kundaliId)
        if not generated:
            raise HTTPException(status_code=404, detail="Kundali record not found.")
        pdfBytes, filename = generated
        return Response(
            content=pdfBytes,
            media_type="application/pdf",
            headers={"Content-Disposition": f'attachment; filename="{filename}"'},
        )
