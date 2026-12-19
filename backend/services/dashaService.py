from datetime import datetime, timedelta
from typing import Any, Dict, List

from core.constants import TROPICAL_YEAR_DAYS, VIMSHOTTARI_SEQUENCE
from services.nakshatraService import NakshatraService


class DashaService:
    """Computes complete 120-year Vimshottari Mahadasha, Antardasha, and Pratyantardasha periods."""

    def __init__(self, nakshatraService: NakshatraService) -> None:
        self.nakshatraService = nakshatraService

    def calculateVimshottari(
        self,
        moonSiderealLon: float,
        birthUtcDt: datetime,
        referenceUtcDt: datetime | None = None,
    ) -> Dict[str, Any]:
        moonNakshatra = self.nakshatraService.analyzeLongitude(moonSiderealLon)
        birthLord = moonNakshatra["lord"]
        remainingFraction = float(moonNakshatra["remainingFraction"])

        startIdx = next(
            idx for idx, (lord, _) in enumerate(VIMSHOTTARI_SEQUENCE) if lord == birthLord
        )
        fullYearsAtBirth = VIMSHOTTARI_SEQUENCE[startIdx][1]
        balanceYears = fullYearsAtBirth * remainingFraction
        balanceDays = balanceYears * TROPICAL_YEAR_DAYS

        refDt = referenceUtcDt or birthUtcDt
        mahadashas: List[Dict[str, Any]] = []
        cursor = birthUtcDt

        for offset in range(9):
            seqIdx = (startIdx + offset) % 9
            lord, fullYears = VIMSHOTTARI_SEQUENCE[seqIdx]
            durationYears = balanceYears if offset == 0 else fullYears
            durationDays = durationYears * TROPICAL_YEAR_DAYS
            endDt = cursor + timedelta(days=durationDays)

            # For Antardashas, Parashara subdivides the FULL Mahadasha cycle ending at `endDt`
            fullCycleDays = fullYears * TROPICAL_YEAR_DAYS
            theoreticalStart = endDt - timedelta(days=fullCycleDays)
            antardashas = self._buildAntardashas(
                mahadashaLord=lord,
                mahadashaIdx=seqIdx,
                mahadashaFullYears=fullYears,
                theoreticalStart=theoreticalStart,
                actualWindowStart=cursor,
                actualWindowEnd=endDt,
                refDt=refDt,
            )

            isCurrent = cursor <= refDt < endDt
            mahadashas.append(
                {
                    "lord": lord,
                    "years": round(durationYears, 4),
                    "fullYears": fullYears,
                    "isPartialBirthBalance": offset == 0,
                    "startDate": cursor.strftime("%Y-%m-%d"),
                    "endDate": endDt.strftime("%Y-%m-%d"),
                    "startIso": cursor.isoformat(),
                    "endIso": endDt.isoformat(),
                    "isCurrent": isCurrent,
                    "antardashas": antardashas,
                }
            )
            cursor = endDt

        currentMaha = next((m for m in mahadashas if m["isCurrent"]), mahadashas[0])
        currentAntar = next(
            (a for a in currentMaha["antardashas"] if a["isCurrent"]),
            currentMaha["antardashas"][0],
        )
        currentPratyantar = next(
            (p for p in currentAntar["pratyantardashas"] if p["isCurrent"]),
            currentAntar["pratyantardashas"][0],
        )

        upcomingTransitions = self._collectUpcomingTransitions(mahadashas, refDt)

        return {
            "convention": f"Gregorian solar year = {TROPICAL_YEAR_DAYS} days (120-year Parashari Vimshottari)",
            "birthNakshatra": moonNakshatra["name"],
            "birthNakshatraPada": moonNakshatra["pada"],
            "birthMahadashaLord": birthLord,
            "birthBalanceYears": round(balanceYears, 4),
            "birthBalanceFormatted": self._formatYearsToYmd(balanceYears),
            "birthBalanceDays": round(balanceDays, 2),
            "currentMahadasha": {
                "lord": currentMaha["lord"],
                "startDate": currentMaha["startDate"],
                "endDate": currentMaha["endDate"],
            },
            "currentAntardasha": {
                "lord": currentAntar["lord"],
                "startDate": currentAntar["startDate"],
                "endDate": currentAntar["endDate"],
            },
            "currentPratyantardasha": {
                "lord": currentPratyantar["lord"],
                "startDate": currentPratyantar["startDate"],
                "endDate": currentPratyantar["endDate"],
            },
            "upcomingTransitions": upcomingTransitions,
            "mahadashas": mahadashas,
        }

    def _buildAntardashas(
        self,
        mahadashaLord: str,
        mahadashaIdx: int,
        mahadashaFullYears: float,
        theoreticalStart: datetime,
        actualWindowStart: datetime,
        actualWindowEnd: datetime,
        refDt: datetime,
    ) -> List[Dict[str, Any]]:
        antardashas: List[Dict[str, Any]] = []
        cursor = theoreticalStart

        for subOffset in range(9):
            subIdx = (mahadashaIdx + subOffset) % 9
            antarLord, antarWeight = VIMSHOTTARI_SEQUENCE[subIdx]
            antarYears = (mahadashaFullYears * antarWeight) / 120.0
            antarDays = antarYears * TROPICAL_YEAR_DAYS
            endDt = cursor + timedelta(days=antarDays)

            if endDt <= actualWindowStart or cursor >= actualWindowEnd:
                cursor = endDt
                continue

            clippedStart = max(cursor, actualWindowStart)
            clippedEnd = min(endDt, actualWindowEnd)
            pratyantars = self._buildPratyantardashas(
                antarIdx=subIdx,
                antarYears=antarYears,
                theoreticalStart=cursor,
                actualStart=clippedStart,
                actualEnd=clippedEnd,
                refDt=refDt,
            )

            antardashas.append(
                {
                    "mahadashaLord": mahadashaLord,
                    "lord": antarLord,
                    "years": round(antarYears, 4),
                    "startDate": clippedStart.strftime("%Y-%m-%d"),
                    "endDate": clippedEnd.strftime("%Y-%m-%d"),
                    "isCurrent": clippedStart <= refDt < clippedEnd,
                    "pratyantardashas": pratyantars,
                }
            )
            cursor = endDt

        return antardashas

    def _buildPratyantardashas(
        self,
        antarIdx: int,
        antarYears: float,
        theoreticalStart: datetime,
        actualStart: datetime,
        actualEnd: datetime,
        refDt: datetime,
    ) -> List[Dict[str, Any]]:
        items: List[Dict[str, Any]] = []
        cursor = theoreticalStart

        for pOffset in range(9):
            pIdx = (antarIdx + pOffset) % 9
            pLord, pWeight = VIMSHOTTARI_SEQUENCE[pIdx]
            pYears = (antarYears * pWeight) / 120.0
            pDays = pYears * TROPICAL_YEAR_DAYS
            endDt = cursor + timedelta(days=pDays)

            if endDt <= actualStart or cursor >= actualEnd:
                cursor = endDt
                continue

            clippedStart = max(cursor, actualStart)
            clippedEnd = min(endDt, actualEnd)
            items.append(
                {
                    "lord": pLord,
                    "days": round(pDays, 1),
                    "startDate": clippedStart.strftime("%Y-%m-%d"),
                    "endDate": clippedEnd.strftime("%Y-%m-%d"),
                    "isCurrent": clippedStart <= refDt < clippedEnd,
                }
            )
            cursor = endDt

        return items

    def _collectUpcomingTransitions(
        self, mahadashas: List[Dict[str, Any]], refDt: datetime
    ) -> List[Dict[str, str]]:
        transitions: List[Dict[str, str]] = []
        for maha in mahadashas:
            for antar in maha["antardashas"]:
                startDt = datetime.fromisoformat(antar["startDate"]).replace(tzinfo=refDt.tzinfo)
                if startDt > refDt:
                    transitions.append(
                        {
                            "period": f"{maha['lord']} / {antar['lord']}",
                            "startsOn": antar["startDate"],
                            "endsOn": antar["endDate"],
                        }
                    )
                    if len(transitions) >= 5:
                        return transitions
        return transitions

    def _formatYearsToYmd(self, yearsFloat: float) -> str:
        wholeYears = int(yearsFloat)
        remMonths = (yearsFloat - wholeYears) * 12.0
        wholeMonths = int(remMonths)
        wholeDays = int(round((remMonths - wholeMonths) * 30.436875))
        return f"{wholeYears}y {wholeMonths}m {wholeDays}d"
