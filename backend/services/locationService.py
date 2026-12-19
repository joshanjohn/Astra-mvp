import json
import urllib.parse
import urllib.request
from typing import List

from models.kundaliModels import LocationResult
from services.timezoneService import TimezoneService


CURATED_LOCATIONS: List[dict] = [
    {"id": "in-hyd", "city": "Hyderabad", "state": "Telangana", "country": "India", "latitude": 17.3850, "longitude": 78.4867, "timezone": "Asia/Kolkata"},
    {"id": "in-del", "city": "New Delhi", "state": "Delhi", "country": "India", "latitude": 28.6139, "longitude": 77.2090, "timezone": "Asia/Kolkata"},
    {"id": "in-bom", "city": "Mumbai", "state": "Maharashtra", "country": "India", "latitude": 19.0760, "longitude": 72.8777, "timezone": "Asia/Kolkata"},
    {"id": "in-blr", "city": "Bengaluru", "state": "Karnataka", "country": "India", "latitude": 12.9716, "longitude": 77.5946, "timezone": "Asia/Kolkata"},
    {"id": "in-maa", "city": "Chennai", "state": "Tamil Nadu", "country": "India", "latitude": 13.0827, "longitude": 80.2707, "timezone": "Asia/Kolkata"},
    {"id": "in-ccu", "city": "Kolkata", "state": "West Bengal", "country": "India", "latitude": 22.5726, "longitude": 88.3639, "timezone": "Asia/Kolkata"},
    {"id": "in-vns", "city": "Varanasi", "state": "Uttar Pradesh", "country": "India", "latitude": 25.3176, "longitude": 82.9739, "timezone": "Asia/Kolkata"},
    {"id": "in-pun", "city": "Pune", "state": "Maharashtra", "country": "India", "latitude": 18.5204, "longitude": 73.8567, "timezone": "Asia/Kolkata"},
    {"id": "in-amd", "city": "Ahmedabad", "state": "Gujarat", "country": "India", "latitude": 23.0225, "longitude": 72.5714, "timezone": "Asia/Kolkata"},
    {"id": "in-jai", "city": "Jaipur", "state": "Rajasthan", "country": "India", "latitude": 26.9124, "longitude": 75.7873, "timezone": "Asia/Kolkata"},
    {"id": "in-lko", "city": "Lucknow", "state": "Uttar Pradesh", "country": "India", "latitude": 26.8467, "longitude": 80.9462, "timezone": "Asia/Kolkata"},
    {"id": "in-cok", "city": "Kochi", "state": "Kerala", "country": "India", "latitude": 9.9312, "longitude": 76.2673, "timezone": "Asia/Kolkata"},
    {"id": "in-tvm", "city": "Thiruvananthapuram", "state": "Kerala", "country": "India", "latitude": 8.5241, "longitude": 76.9366, "timezone": "Asia/Kolkata"},
    {"id": "in-vtz", "city": "Visakhapatnam", "state": "Andhra Pradesh", "country": "India", "latitude": 17.6868, "longitude": 83.2185, "timezone": "Asia/Kolkata"},
    {"id": "in-vga", "city": "Vijayawada", "state": "Andhra Pradesh", "country": "India", "latitude": 16.5062, "longitude": 80.6480, "timezone": "Asia/Kolkata"},
    {"id": "in-tir", "city": "Tirupati", "state": "Andhra Pradesh", "country": "India", "latitude": 13.6288, "longitude": 79.4192, "timezone": "Asia/Kolkata"},
    {"id": "in-ujj", "city": "Ujjain", "state": "Madhya Pradesh", "country": "India", "latitude": 23.1765, "longitude": 75.7885, "timezone": "Asia/Kolkata"},
    {"id": "us-nyc", "city": "New York", "state": "New York", "country": "United States", "latitude": 40.7128, "longitude": -74.0060, "timezone": "America/New_York"},
    {"id": "us-lax", "city": "Los Angeles", "state": "California", "country": "United States", "latitude": 34.0522, "longitude": -118.2437, "timezone": "America/Los_Angeles"},
    {"id": "us-chi", "city": "Chicago", "state": "Illinois", "country": "United States", "latitude": 41.8781, "longitude": -87.6298, "timezone": "America/Chicago"},
    {"id": "us-sfo", "city": "San Francisco", "state": "California", "country": "United States", "latitude": 37.7749, "longitude": -122.4194, "timezone": "America/Los_Angeles"},
    {"id": "gb-lon", "city": "London", "state": "England", "country": "United Kingdom", "latitude": 51.5072, "longitude": -0.1276, "timezone": "Europe/London"},
    {"id": "ae-dxb", "city": "Dubai", "state": "Dubai", "country": "United Arab Emirates", "latitude": 25.2048, "longitude": 55.2708, "timezone": "Asia/Dubai"},
    {"id": "sg-sin", "city": "Singapore", "state": "Central Region", "country": "Singapore", "latitude": 1.3521, "longitude": 103.8198, "timezone": "Asia/Singapore"},
    {"id": "au-syd", "city": "Sydney", "state": "New South Wales", "country": "Australia", "latitude": -33.8688, "longitude": 151.2093, "timezone": "Australia/Sydney"},
    {"id": "ca-tor", "city": "Toronto", "state": "Ontario", "country": "Canada", "latitude": 43.6532, "longitude": -79.3832, "timezone": "America/Toronto"},
    {"id": "de-ber", "city": "Berlin", "state": "Berlin", "country": "Germany", "latitude": 52.5200, "longitude": 13.4050, "timezone": "Europe/Berlin"},
    {"id": "jp-tyo", "city": "Tokyo", "state": "Tokyo", "country": "Japan", "latitude": 35.6762, "longitude": 139.6503, "timezone": "Asia/Tokyo"},
]


class LocationService:
    """Provides autocomplete birthplace search with coordinates and automatic IANA timezone detection."""

    def __init__(self, timezoneService: TimezoneService) -> None:
        self.timezoneService = timezoneService

    def searchLocations(self, query: str, limit: int = 8) -> List[LocationResult]:
        q = query.strip().lower()
        if not q:
            return [self._toModel(item) for item in CURATED_LOCATIONS[:limit]]

        curatedMatches = [
            self._toModel(item)
            for item in CURATED_LOCATIONS
            if q in item["city"].lower()
            or q in item["state"].lower()
            or q in item["country"].lower()
        ]
        if len(curatedMatches) >= limit or len(q) < 3:
            return curatedMatches[:limit]

        # Supplement with live Nominatim geocoding when query does not fully match curated list
        remoteMatches = self._searchNominatim(query, limit=limit - len(curatedMatches))
        seenDisplay = {m.displayName.lower() for m in curatedMatches}
        for match in remoteMatches:
            if match.displayName.lower() not in seenDisplay:
                curatedMatches.append(match)
                seenDisplay.add(match.displayName.lower())
        return curatedMatches[:limit]

    def _toModel(self, item: dict) -> LocationResult:
        parts = [p for p in [item["city"], item["state"], item["country"]] if p]
        return LocationResult(
            id=item["id"],
            city=item["city"],
            state=item["state"],
            country=item["country"],
            displayName=", ".join(parts),
            latitude=item["latitude"],
            longitude=item["longitude"],
            timezone=item["timezone"],
        )

    def _searchNominatim(self, query: str, limit: int) -> List[LocationResult]:
        if limit <= 0:
            return []
        encoded = urllib.parse.urlencode(
            {"q": query, "format": "jsonv2", "addressdetails": 1, "limit": limit}
        )
        url = f"https://nominatim.openstreetmap.org/search?{encoded}"
        req = urllib.request.Request(
            url,
            headers={"User-Agent": "AstraJyotishGenerator/1.0 (contact@astrajyotish.example)"},
        )
        results: List[LocationResult] = []
        try:
            with urllib.request.urlopen(req, timeout=3.5) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            for idx, entry in enumerate(data):
                lat = float(entry["lat"])
                lon = float(entry["lon"])
                addr = entry.get("address", {})
                city = (
                    addr.get("city")
                    or addr.get("town")
                    or addr.get("village")
                    or addr.get("county")
                    or entry.get("name")
                    or query
                )
                state = addr.get("state") or addr.get("region") or ""
                country = addr.get("country") or ""
                tz = self.timezoneService.detectTimezone(lat, lon)
                displayParts = [p for p in [city, state, country] if p]
                results.append(
                    LocationResult(
                        id=f"osm-{entry.get('place_id', idx)}",
                        city=city,
                        state=state,
                        country=country,
                        displayName=", ".join(displayParts),
                        latitude=round(lat, 4),
                        longitude=round(lon, 4),
                        timezone=tz,
                    )
                )
        except Exception:
            return []
        return results
