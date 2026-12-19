import os
from datetime import datetime, timezone
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from core.constants import TROPICAL_YEAR_DAYS
from main import createApplication
from models.kundaliModels import BirthInputRequest
from services.ashtakavargaService import AshtakavargaService
from services.dashaService import DashaService
from services.divisionalChartService import DivisionalChartService
from services.doshaService import DoshaService
from services.ephemerisService import EphemerisService
from services.houseService import HouseService
from services.lagnaService import LagnaService
from services.nakshatraService import NakshatraService
from services.planetaryService import PlanetaryService
from services.timezoneService import TimezoneService
from services.transitService import TransitService
from services.yogaService import YogaService


@pytest.fixture(scope="module")
def services():
    tz = TimezoneService()
    eph = EphemerisService()
    nak = NakshatraService()
    lagna = LagnaService(eph, nak)
    house = HouseService()
    planet = PlanetaryService(eph, nak, house)
    div = DivisionalChartService()
    dasha = DashaService(nak)
    yoga = YogaService()
    dosha = DoshaService()
    ashtakavarga = AshtakavargaService()
    transit = TransitService(eph, planet, house)
    return {
        "tz": tz,
        "eph": eph,
        "nak": nak,
        "lagna": lagna,
        "house": house,
        "planet": planet,
        "div": div,
        "dasha": dasha,
        "yoga": yoga,
        "dosha": dosha,
        "ashtakavarga": ashtakavarga,
        "transit": transit,
    }


def testUtcConversion(services):
    tz: TimezoneService = services["tz"]
    res = tz.convertLocalToUtc("1994-08-19", "14:35", 17.3850, 78.4867)
    assert res.timezoneName == "Asia/Kolkata"
    assert res.utcOffsetLabel == "UTC+05:30"
    assert res.utcIso.startswith("1994-08-19T09:05:00")
    assert res.isDstActive is False


def testHistoricalDstAndInvalidSpringForward(services):
    tz: TimezoneService = services["tz"]
    # Summer in New York (EDT UTC-04:00)
    summer = tz.convertLocalToUtc("1994-07-15", "10:00", 40.7128, -74.0060)
    assert summer.timezoneName == "America/New_York"
    assert summer.isDstActive is True
    assert summer.utcOffsetLabel == "UTC-04:00"
    assert summer.utcIso.startswith("1994-07-15T14:00:00")

    # Winter in New York (EST UTC-05:00)
    winter = tz.convertLocalToUtc("1994-01-15", "10:00", 40.7128, -74.0060)
    assert winter.isDstActive is False
    assert winter.utcOffsetLabel == "UTC-05:00"
    assert winter.utcIso.startswith("1994-01-15T15:00:00")

    # Invalid nonexistent DST jump time: 2023-03-12 02:30 in America/New_York
    with pytest.raises(ValueError):
        tz.convertLocalToUtc("2023-03-12", "02:30", 40.7128, -74.0060)


def testJulianDayConversion(services):
    eph: EphemerisService = services["eph"]
    j2000Utc = datetime(2000, 1, 1, 12, 0, 0, tzinfo=timezone.utc)
    t = eph.buildTime(j2000Utc)
    jdUt, jdTt = eph.getJulianDays(t)
    assert abs(jdUt - 2451545.0) < 0.002
    assert abs(jdTt - 2451545.00074) < 0.001


def testReferenceIndiaIndependenceChart(services):
    tz: TimezoneService = services["tz"]
    eph: EphemerisService = services["eph"]
    lagna: LagnaService = services["lagna"]
    house: HouseService = services["house"]
    planet: PlanetaryService = services["planet"]

    tzRes = tz.convertLocalToUtc("1947-08-15", "00:00", 28.6139, 77.2090)
    t = eph.buildTime(tzRes.utcDatetime)
    ayanamsa = eph.getAyanamsaDegrees(t, "lahiri")
    assert 23.08 < ayanamsa < 23.16  # ~23°07'

    angles = lagna.calculateAngles(t, 28.6139, 77.2090, ayanamsa)
    assert angles["ascendant"]["signName"] == "Taurus"
    assert 7.4 < angles["ascendant"]["degreeInSign"] < 8.1

    houses = house.buildHouses(
        angles["ascendant"]["siderealLongitude"],
        angles["midheaven"]["siderealLongitude"],
        "wholeSign",
    )
    planets = planet.calculateAllPlanets(t, ayanamsa, "mean", houses, "wholeSign")
    pMap = {p["name"]: p for p in planets}

    assert pMap["Sun"]["signName"] == "Cancer"
    assert 27.5 < pMap["Sun"]["degreeInSign"] < 28.5
    assert pMap["Moon"]["signName"] == "Cancer"
    assert pMap["Moon"]["nakshatra"]["name"] == "Pushya"
    assert pMap["Moon"]["nakshatra"]["pada"] == 1
    assert pMap["Mars"]["signName"] == "Gemini"
    assert pMap["Jupiter"]["signName"] == "Libra"
    assert pMap["Rahu"]["signName"] == "Taurus"
    assert pMap["Ketu"]["signName"] == "Scorpio"
    assert pMap["Sun"]["house"] == 3  # Cancer is 3rd from Taurus Lagna


def testAyanamsaVariations(services):
    eph: EphemerisService = services["eph"]
    dt = datetime(2000, 1, 1, 12, 0, 0, tzinfo=timezone.utc)
    t = eph.buildTime(dt)
    lahiri = eph.getAyanamsaDegrees(t, "lahiri")
    kp = eph.getAyanamsaDegrees(t, "kp")
    raman = eph.getAyanamsaDegrees(t, "raman")
    fagan = eph.getAyanamsaDegrees(t, "faganBradley")

    assert 23.8 < lahiri < 23.9
    assert kp < lahiri < fagan
    assert raman < kp


def testHouseSystems(services):
    house: HouseService = services["house"]
    whole = house.buildHouses(45.0, 315.0, "wholeSign")
    equal = house.buildHouses(45.0, 315.0, "equal")
    sripati = house.buildHouses(45.0, 315.0, "sripati")

    assert whole[0]["signNumber"] == 2
    assert whole[0]["cuspLongitude"] == 30.0
    assert equal[0]["cuspLongitude"] == 45.0
    assert len(sripati) == 12


def testNakshatraAndPadaBoundaries(services):
    nak: NakshatraService = services["nak"]
    n0 = nak.analyzeLongitude(0.5)
    assert n0["name"] == "Ashwini"
    assert n0["pada"] == 1
    assert n0["lord"] == "Ketu"

    # Boundary just before and after 3°20' (Pada 1 -> Pada 2)
    n1 = nak.analyzeLongitude(3.33)
    n2 = nak.analyzeLongitude(3.34)
    assert n1["pada"] == 1
    assert n2["pada"] == 2

    # Boundary at 13°20' (Ashwini -> Bharani)
    bharani = nak.analyzeLongitude(13.34)
    assert bharani["name"] == "Bharani"
    assert bharani["pada"] == 1
    assert bharani["lord"] == "Venus"

    # End of zodiac -> Revati Pada 4
    revati = nak.analyzeLongitude(359.5)
    assert revati["name"] == "Revati"
    assert revati["pada"] == 4
    assert revati["lord"] == "Mercury"


def testDivisionalChartRulesAndBoundaries(services):
    div: DivisionalChartService = services["div"]
    # D2 Hora: Aries 10° (odd sign, first half) -> Leo (5); Aries 20° -> Cancer (4)
    assert div.computeVargaPosition(10.0, "D2")[0] == 5
    assert div.computeVargaPosition(20.0, "D2")[0] == 4
    # Taurus 10° (even sign, first half) -> Cancer (4); Taurus 20° -> Leo (5)
    assert div.computeVargaPosition(40.0, "D2")[0] == 4
    assert div.computeVargaPosition(50.0, "D2")[0] == 5

    # D3 Drekkana: Aries 15° -> Leo (5); Aries 25° -> Sagittarius (9)
    assert div.computeVargaPosition(15.0, "D3")[0] == 5
    assert div.computeVargaPosition(25.0, "D3")[0] == 9

    # D9 Navamsha: Aries 0–3°20' -> Aries (1); Taurus 0–3°20' -> Capricorn (10)
    assert div.computeVargaPosition(1.0, "D9")[0] == 1
    assert div.computeVargaPosition(31.0, "D9")[0] == 10

    # D10 Dashamsha: Odd sign starts same; Even sign (Taurus 31°) starts 9th from Taurus = Capricorn (10)
    assert div.computeVargaPosition(1.0, "D10")[0] == 1
    assert div.computeVargaPosition(31.0, "D10")[0] == 10

    # D30 Trimshamsha: Odd sign 4° -> Aries (1), 7° -> Aquarius (11)
    assert div.computeVargaPosition(4.0, "D30")[0] == 1
    assert div.computeVargaPosition(7.0, "D30")[0] == 11
    # Even sign (Taurus 34°) -> Taurus (2), 37° -> Virgo (6)
    assert div.computeVargaPosition(34.0, "D30")[0] == 2
    assert div.computeVargaPosition(37.0, "D30")[0] == 6


def testVimshottariDashaBalanceAndDates(services):
    dasha: DashaService = services["dasha"]
    birthDt = datetime(1994, 8, 19, 9, 5, 0, tzinfo=timezone.utc)
    # Moon at exact midpoint of Ashwini (6.6666667° -> 50% remaining of Ketu 7 yrs = 3.5 yrs)
    res = dasha.calculateVimshottari(6.6666666667, birthDt, referenceUtcDt=birthDt)
    assert res["birthMahadashaLord"] == "Ketu"
    assert abs(res["birthBalanceYears"] - 3.5) < 0.01
    totalSpan = sum(m["years"] for m in res["mahadashas"])
    assert abs(totalSpan - (120.0 - 3.5)) < 0.02
    assert len(res["mahadashas"]) == 9
    # Verify Antardasha sum for full 2nd Mahadasha (Venus 20y)
    venusMaha = res["mahadashas"][1]
    assert venusMaha["lord"] == "Venus"
    assert abs(sum(a["years"] for a in venusMaha["antardashas"]) - 20.0) < 0.01


def testYogaAndDoshaDetection(services):
    yoga: YogaService = services["yoga"]
    dosha: DoshaService = services["dosha"]

    mockHouses = [{"houseNumber": i + 1, "houseLord": "Mars"} for i in range(12)]
    mockPlanets = [
        {"name": "Sun", "house": 1, "signNumber": 1, "signName": "Aries", "siderealLongitude": 10.0, "isCombust": False, "dignity": "Exalted (Uchcha)"},
        {"name": "Mercury", "house": 1, "signNumber": 1, "signName": "Aries", "siderealLongitude": 25.0, "isCombust": False, "dignity": "Neutral Sign (Sama)"},
        {"name": "Moon", "house": 4, "signNumber": 4, "signName": "Cancer", "siderealLongitude": 95.0, "isCombust": False, "dignity": "Own Sign (Swakshetra)"},
        {"name": "Jupiter", "house": 4, "signNumber": 4, "signName": "Cancer", "siderealLongitude": 98.0, "isCombust": False, "dignity": "Exalted (Uchcha)"},
        {"name": "Mars", "house": 10, "signNumber": 10, "signName": "Capricorn", "siderealLongitude": 290.0, "isCombust": False, "dignity": "Exalted (Uchcha)"},
        {"name": "Venus", "house": 12, "signNumber": 12, "signName": "Pisces", "siderealLongitude": 350.0, "isCombust": False, "dignity": "Exalted (Uchcha)"},
        {"name": "Saturn", "house": 7, "signNumber": 7, "signName": "Libra", "siderealLongitude": 200.0, "isCombust": False, "dignity": "Exalted (Uchcha)"},
        {"name": "Rahu", "house": 2, "signNumber": 2, "signName": "Taurus", "siderealLongitude": 40.0, "isCombust": False, "dignity": "Exalted (Uchcha)"},
        {"name": "Ketu", "house": 8, "signNumber": 8, "signName": "Scorpio", "siderealLongitude": 220.0, "isCombust": False, "dignity": "Exalted (Uchcha)"},
    ]
    yogas = yoga.analyzeYogas(mockPlanets, mockHouses)
    yMap = {y["name"]: y for y in yogas}
    assert yMap["Gajakesari Yoga"]["present"] is True
    assert yMap["Budhaditya Yoga"]["present"] is True
    assert yMap["Panch Mahapurusha: Hamsa Yoga"]["present"] is True
    assert yMap["Panch Mahapurusha: Ruchaka Yoga"]["present"] is True

    doshas = dosha.analyzeDoshas(mockPlanets)
    dMap = {d["name"]: d for d in doshas}
    assert dMap["Manglik / Kuja Dosha"]["status"] == "Conditional combination"  # Mars in H10 from Lagna, H7 from Moon, mitigated by Exalted Mars


def testAshtakavargaInvariantAndPdfApi(services, tmp_path):
    ashtakavarga: AshtakavargaService = services["ashtakavarga"]
    os.environ["ASTRA_DB_PATH"] = str(tmp_path / "testKundali.db")
    app = createApplication()
    client = TestClient(app)

    payload = {
        "userId": "test-user",
        "fullName": "Joshan John",
        "gender": "Male",
        "birthDate": "1994-08-19",
        "birthTime": "14:35",
        "country": "India",
        "state": "Telangana",
        "city": "Hyderabad",
        "latitude": 17.3850,
        "longitude": 78.4867,
        "ayanamsa": "lahiri",
        "chartStyle": "north",
        "houseSystem": "wholeSign",
        "nodeType": "mean",
        "language": "en-IN",
    }
    resp = client.post("/api/kundali/generate", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    kundaliId = data["metadata"]["id"]

    # Ashtakavarga invariant: Sarvashtakavarga ALWAYS totals 337 bindus
    assert data["ashtakavarga"]["totalSarvashtakavargaBindus"] == 337
    avDirect = ashtakavarga.calculateAshtakavarga(
        data["planets"], data["angles"]["ascendant"]["signNumber"]
    )
    assert avDirect["totalSarvashtakavargaBindus"] == 337

    # All 14 divisional charts generated
    assert len(data["divisionalCharts"]) == 14
    assert "D1" in data["divisionalCharts"] and "D60" in data["divisionalCharts"]

    # Transits endpoint
    trResp = client.get(f"/api/kundali/{kundaliId}/transits?transitDate=2026-12-19")
    assert trResp.status_code == 200
    assert trResp.json()["transitDate"] == "2026-12-19"

    # Saved record retrieval
    getResp = client.get(f"/api/kundali/{kundaliId}")
    assert getResp.status_code == 200
    assert getResp.json()["birthDetails"]["fullName"] == "Joshan John"

    # Real Typst vector PDF generation
    pdfResp = client.get(f"/api/kundali/{kundaliId}/download-pdf")
    assert pdfResp.status_code == 200
    assert pdfResp.headers["content-type"] == "application/pdf"
    assert pdfResp.content.startswith(b"%PDF-")
    assert len(pdfResp.content) > 20000


def testOuterPlanetsTrueNodeShadbalaTransitsAndCrud(services, tmp_path):
    os.environ["ASTRA_DB_PATH"] = str(tmp_path / "crudKundali.db")
    app = createApplication()
    client = TestClient(app)

    payload = {
        "userId": "joshan",
        "fullName": "Aarav Sharma",
        "gender": "Male",
        "birthDate": "1994-08-19",
        "birthTime": "14:35",
        "country": "India",
        "state": "Telangana",
        "city": "Hyderabad",
        "latitude": 17.3850,
        "longitude": 78.4867,
        "ayanamsa": "lahiri",
        "chartStyle": "south",
        "houseSystem": "wholeSign",
        "nodeType": "true",
        "language": "en-IN",
    }
    res = client.post("/api/kundali/generate", json=payload)
    assert res.status_code == 200
    body = res.json()
    kid = body["metadata"]["id"]

    # 9 traditional + 3 outer = 12 celestial bodies
    assert len(body["planets"]) == 12
    names = {p["name"] for p in body["planets"]}
    assert {"Uranus", "Neptune", "Pluto"}.issubset(names)

    # Shadbala 7 planets with all 6 components + Ishta/Kashta Phala
    assert len(body["shadbala"]["planets"]) == 7
    for s in body["shadbala"]["planets"]:
        assert s["totalVirupas"] > 0
        assert s["ishtaPhala"] >= 0
        assert s["kashtaPhala"] >= 0

    # Transits & Sade Sati evaluation present
    assert "sadeSati" in body["transits"]
    assert len(body["transits"]["planets"]) == 12

    # List saved Kundalis
    listRes = client.get("/api/kundali?userId=joshan")
    assert listRes.status_code == 200
    assert any(item["id"] == kid for item in listRes.json())

    # Update & recalculate (switch to KP ayanamsa)
    updatedPayload = {**payload, "ayanamsa": "kp"}
    updRes = client.put(f"/api/kundali/{kid}", json=updatedPayload)
    assert updRes.status_code == 200
    assert updRes.json()["astronomicalContext"]["ayanamsa"] == "kp"

    # Delete record
    delRes = client.delete(f"/api/kundali/{kid}")
    assert delRes.status_code == 200
    assert client.get(f"/api/kundali/{kid}").status_code == 404
