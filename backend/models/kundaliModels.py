from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field, field_validator


AyanamsaChoice = Literal["lahiri", "raman", "kp", "faganBradley"]
ChartStyleChoice = Literal["north", "south", "east"]
HouseSystemChoice = Literal["wholeSign", "equal", "sripati", "placidus"]
NodeTypeChoice = Literal["mean", "true"]


class BirthInputRequest(BaseModel):
    userId: str = Field(default="guest-user", min_length=1, max_length=120)
    fullName: str = Field(..., min_length=1, max_length=140)
    gender: Optional[str] = Field(default=None, max_length=40)
    birthDate: str = Field(..., pattern=r"^\d{4}-\d{2}-\d{2}$")
    birthTime: str = Field(..., pattern=r"^\d{2}:\d{2}(:\d{2})?$")
    country: str = Field(..., min_length=1, max_length=100)
    state: str = Field(default="", max_length=100)
    city: str = Field(..., min_length=1, max_length=120)
    latitude: float = Field(..., ge=-90.0, le=90.0)
    longitude: float = Field(..., ge=-180.0, le=180.0)
    timezoneOverride: Optional[str] = Field(default=None, max_length=80)
    ayanamsa: AyanamsaChoice = "lahiri"
    chartStyle: ChartStyleChoice = "north"
    houseSystem: HouseSystemChoice = "wholeSign"
    nodeType: NodeTypeChoice = "mean"
    language: str = Field(default="en-IN", max_length=16)
    transitDate: Optional[str] = Field(default=None, pattern=r"^\d{4}-\d{2}-\d{2}$")

    @field_validator("fullName", "country", "city")
    @classmethod
    def stripRequiredText(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field cannot be empty.")
        return cleaned


class UpdateKundaliRequest(BirthInputRequest):
    pass


class LocationResult(BaseModel):
    id: str
    city: str
    state: str
    country: str
    displayName: str
    latitude: float
    longitude: float
    timezone: str


class TimezonePreviewRequest(BaseModel):
    birthDate: str = Field(..., pattern=r"^\d{4}-\d{2}-\d{2}$")
    birthTime: str = Field(..., pattern=r"^\d{2}:\d{2}(:\d{2})?$")
    latitude: float = Field(..., ge=-90.0, le=90.0)
    longitude: float = Field(..., ge=-180.0, le=180.0)
    timezoneOverride: Optional[str] = None


class TransitQueryRequest(BaseModel):
    transitDate: str = Field(..., pattern=r"^\d{4}-\d{2}-\d{2}$")


class KundaliSummaryItem(BaseModel):
    id: str
    userId: str
    fullName: str
    birthDate: str
    birthTime: str
    city: str
    country: str
    ayanamsa: str
    houseSystem: str
    createdAt: str
    updatedAt: str
