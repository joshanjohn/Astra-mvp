from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Optional
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
from timezonefinder import TimezoneFinder


@dataclass(frozen=True)
class TimezoneConversionResult:
    timezoneName: str
    localIso: str
    utcIso: str
    utcOffsetLabel: str
    utcOffsetMinutes: int
    isDstActive: bool
    dstOffsetMinutes: int
    utcDatetime: datetime


class TimezoneService:
    """Resolves historical IANA timezones, DST offsets, and local-to-UTC conversions."""

    def __init__(self) -> None:
        self.finder = TimezoneFinder()

    def detectTimezone(self, latitude: float, longitude: float) -> str:
        tzName = self.finder.timezone_at(lng=longitude, lat=latitude)
        if not tzName:
            tzName = self.finder.closest_timezone_at(lng=longitude, lat=latitude)
        if not tzName:
            raise ValueError(
                f"Unable to determine IANA time zone for coordinates ({latitude}, {longitude})."
            )
        return tzName

    def convertLocalToUtc(
        self,
        birthDate: str,
        birthTime: str,
        latitude: float,
        longitude: float,
        timezoneOverride: Optional[str] = None,
    ) -> TimezoneConversionResult:
        tzName = timezoneOverride.strip() if timezoneOverride else self.detectTimezone(latitude, longitude)
        try:
            zone = ZoneInfo(tzName)
        except ZoneInfoNotFoundError as exc:
            raise ValueError(f"Unknown IANA time zone '{tzName}'.") from exc

        normalizedTime = birthTime if len(birthTime) == 8 else f"{birthTime}:00"
        try:
            naiveDt = datetime.strptime(f"{birthDate} {normalizedTime}", "%Y-%m-%d %H:%M:%S")
        except ValueError as exc:
            raise ValueError(f"Invalid birth date or time: {birthDate} {birthTime}.") from exc

        # Attach historical zone rules for that exact date (Python ZoneInfo uses IANA tzdata)
        localDt = naiveDt.replace(tzinfo=zone, fold=0)
        # Validate against impossible spring-forward gap times
        roundTrip = localDt.astimezone(timezone.utc).astimezone(zone)
        if (
            roundTrip.year != localDt.year
            or roundTrip.month != localDt.month
            or roundTrip.day != localDt.day
            or roundTrip.hour != localDt.hour
            or roundTrip.minute != localDt.minute
        ):
            raise ValueError(
                f"The local time {birthDate} {birthTime} does not exist in {tzName} due to a DST clock jump."
            )

        utcDt = localDt.astimezone(timezone.utc)
        offsetTd = localDt.utcoffset() or timedelta(0)
        dstTd = localDt.dst() or timedelta(0)

        totalMinutes = int(offsetTd.total_seconds() // 60)
        sign = "+" if totalMinutes >= 0 else "-"
        absMinutes = abs(totalMinutes)
        hours = absMinutes // 60
        minutes = absMinutes % 60
        offsetLabel = f"UTC{sign}{hours:02d}:{minutes:02d}"

        return TimezoneConversionResult(
            timezoneName=tzName,
            localIso=localDt.isoformat(),
            utcIso=utcDt.isoformat(),
            utcOffsetLabel=offsetLabel,
            utcOffsetMinutes=totalMinutes,
            isDstActive=dstTd.total_seconds() != 0,
            dstOffsetMinutes=int(dstTd.total_seconds() // 60),
            utcDatetime=utcDt,
        )
