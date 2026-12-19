from typing import Dict, List, Tuple

ENGINE_VERSION = "1.0.0-jpl-de440s"

ZODIAC_SIGNS: List[Dict[str, object]] = [
    {"number": 1, "name": "Aries", "sanskrit": "Mesha", "abbr": "Ar", "lord": "Mars", "element": "Fire", "quality": "Movable"},
    {"number": 2, "name": "Taurus", "sanskrit": "Vrishabha", "abbr": "Ta", "lord": "Venus", "element": "Earth", "quality": "Fixed"},
    {"number": 3, "name": "Gemini", "sanskrit": "Mithuna", "abbr": "Ge", "lord": "Mercury", "element": "Air", "quality": "Dual"},
    {"number": 4, "name": "Cancer", "sanskrit": "Karka", "abbr": "Cn", "lord": "Moon", "element": "Water", "quality": "Movable"},
    {"number": 5, "name": "Leo", "sanskrit": "Simha", "abbr": "Le", "lord": "Sun", "element": "Fire", "quality": "Fixed"},
    {"number": 6, "name": "Virgo", "sanskrit": "Kanya", "abbr": "Vi", "lord": "Mercury", "element": "Earth", "quality": "Dual"},
    {"number": 7, "name": "Libra", "sanskrit": "Tula", "abbr": "Li", "lord": "Venus", "element": "Air", "quality": "Movable"},
    {"number": 8, "name": "Scorpio", "sanskrit": "Vrishchika", "abbr": "Sc", "lord": "Mars", "element": "Water", "quality": "Fixed"},
    {"number": 9, "name": "Sagittarius", "sanskrit": "Dhanu", "abbr": "Sg", "lord": "Jupiter", "element": "Fire", "quality": "Dual"},
    {"number": 10, "name": "Capricorn", "sanskrit": "Makara", "abbr": "Cp", "lord": "Saturn", "element": "Earth", "quality": "Movable"},
    {"number": 11, "name": "Aquarius", "sanskrit": "Kumbha", "abbr": "Aq", "lord": "Saturn", "element": "Air", "quality": "Fixed"},
    {"number": 12, "name": "Pisces", "sanskrit": "Meena", "abbr": "Pi", "lord": "Jupiter", "element": "Water", "quality": "Dual"},
]

NAKSHATRAS: List[Dict[str, object]] = [
    {"number": 1, "name": "Ashwini", "lord": "Ketu", "deity": "Ashwini Kumaras", "symbol": "Horse's Head", "gana": "Deva", "nature": "Swift, pioneering, healing"},
    {"number": 2, "name": "Bharani", "lord": "Venus", "deity": "Yama", "symbol": "Yoni", "gana": "Manushya", "nature": "Transformative, disciplined, enduring"},
    {"number": 3, "name": "Krittika", "lord": "Sun", "deity": "Agni", "symbol": "Razor / Flame", "gana": "Rakshasa", "nature": "Sharp discernment, purifying, determined"},
    {"number": 4, "name": "Rohini", "lord": "Moon", "deity": "Brahma", "symbol": "Chariot / Ox Cart", "gana": "Manushya", "nature": "Creative, fertile, prosperous"},
    {"number": 5, "name": "Mrigashira", "lord": "Mars", "deity": "Soma", "symbol": "Deer's Head", "gana": "Deva", "nature": "Curious, investigative, gentle"},
    {"number": 6, "name": "Ardra", "lord": "Rahu", "deity": "Rudra", "symbol": "Teardrop / Diamond", "gana": "Manushya", "nature": "Analytical, intense, renewing"},
    {"number": 7, "name": "Punarvasu", "lord": "Jupiter", "deity": "Aditi", "symbol": "Bow & Quiver", "gana": "Deva", "nature": "Nurturing, resilient, philosophical"},
    {"number": 8, "name": "Pushya", "lord": "Saturn", "deity": "Brihaspati", "symbol": "Cow's Udder / Lotus", "gana": "Deva", "nature": "Nourishing, dutiful, auspicious"},
    {"number": 9, "name": "Ashlesha", "lord": "Mercury", "deity": "Nagas", "symbol": "Coiled Serpent", "gana": "Rakshasa", "nature": "Perceptive, strategic, mystical"},
    {"number": 10, "name": "Magha", "lord": "Ketu", "deity": "Pitris", "symbol": "Royal Throne", "gana": "Rakshasa", "nature": "Ancestral dignity, leadership, authority"},
    {"number": 11, "name": "Purva Phalguni", "lord": "Venus", "deity": "Bhaga", "symbol": "Hammock / Swinging Cot", "gana": "Manushya", "nature": "Artistic, gracious, celebratory"},
    {"number": 12, "name": "Uttara Phalguni", "lord": "Sun", "deity": "Aryaman", "symbol": "Bedposts", "gana": "Manushya", "nature": "Patronage, reliability, partnership"},
    {"number": 13, "name": "Hasta", "lord": "Moon", "deity": "Savitar", "symbol": "Open Hand", "gana": "Deva", "nature": "Dexterous, scholarly, resourceful"},
    {"number": 14, "name": "Chitra", "lord": "Mars", "deity": "Vishwakarma", "symbol": "Bright Jewel", "gana": "Rakshasa", "nature": "Architectural vision, luminous craft"},
    {"number": 15, "name": "Swati", "lord": "Rahu", "deity": "Vayu", "symbol": "Coral / Young Shoot", "gana": "Deva", "nature": "Independent, adaptable, diplomatic"},
    {"number": 16, "name": "Vishakha", "lord": "Jupiter", "deity": "Indra-Agni", "symbol": "Triumphal Arch", "gana": "Rakshasa", "nature": "Goal-oriented, focused, ambitious"},
    {"number": 17, "name": "Anuradha", "lord": "Saturn", "deity": "Mitra", "symbol": "Lotus", "gana": "Deva", "nature": "Devoted, organizational, harmonious"},
    {"number": 18, "name": "Jyeshtha", "lord": "Mercury", "deity": "Indra", "symbol": "Circular Amulet", "gana": "Rakshasa", "nature": "Protective, senior, decisive"},
    {"number": 19, "name": "Mula", "lord": "Ketu", "deity": "Nirriti", "symbol": "Tied Roots", "gana": "Rakshasa", "nature": "Root-seeking, philosophical, penetrating"},
    {"number": 20, "name": "Purva Ashadha", "lord": "Venus", "deity": "Apas", "symbol": "Winnowing Fan", "gana": "Manushya", "nature": "Invincible spirit, persuasive, refined"},
    {"number": 21, "name": "Uttara Ashadha", "lord": "Sun", "deity": "Vishvedevas", "symbol": "Elephant Tusk", "gana": "Manushya", "nature": "Universal ethics, enduring victory"},
    {"number": 22, "name": "Shravana", "lord": "Moon", "deity": "Vishnu", "symbol": "Ear / Three Footprints", "gana": "Deva", "nature": "Attentive listening, erudite, steady"},
    {"number": 23, "name": "Dhanishta", "lord": "Mars", "deity": "Ashta Vasus", "symbol": "Mridanga Drum", "gana": "Rakshasa", "nature": "Rhythmic, resourceful, musical"},
    {"number": 24, "name": "Shatabhisha", "lord": "Rahu", "deity": "Varuna", "symbol": "Empty Circle / 100 Stars", "gana": "Rakshasa", "nature": "Contemplative, scientific, restorative"},
    {"number": 25, "name": "Purva Bhadrapada", "lord": "Jupiter", "deity": "Aja Ekapada", "symbol": "Two-Faced Man / Sword", "gana": "Manushya", "nature": "Idealist, intense austerity, visionary"},
    {"number": 26, "name": "Uttara Bhadrapada", "lord": "Saturn", "deity": "Ahir Budhnya", "symbol": "Twins / Water Snake", "gana": "Manushya", "nature": "Deep wisdom, compassionate, grounded"},
    {"number": 27, "name": "Revati", "lord": "Mercury", "deity": "Pushan", "symbol": "Fish / Drum", "gana": "Deva", "nature": "Safe guidance, empathetic, nourishing"},
]

VIMSHOTTARI_SEQUENCE: List[Tuple[str, float]] = [
    ("Ketu", 7.0),
    ("Venus", 20.0),
    ("Sun", 6.0),
    ("Moon", 10.0),
    ("Mars", 7.0),
    ("Rahu", 18.0),
    ("Jupiter", 16.0),
    ("Saturn", 19.0),
    ("Mercury", 17.0),
]

PLANET_ABBR: Dict[str, str] = {
    "Sun": "Su",
    "Moon": "Mo",
    "Mars": "Ma",
    "Mercury": "Me",
    "Jupiter": "Ju",
    "Venus": "Ve",
    "Saturn": "Sa",
    "Rahu": "Ra",
    "Ketu": "Ke",
    "Uranus": "Ur",
    "Neptune": "Ne",
    "Pluto": "Pl",
}

TRADITIONAL_GRAHAS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"]
OUTER_PLANETS = ["Uranus", "Neptune", "Pluto"]

EXALTATION_SIGN: Dict[str, Tuple[int, float]] = {
    "Sun": (1, 10.0),
    "Moon": (2, 3.0),
    "Mars": (10, 28.0),
    "Mercury": (6, 15.0),
    "Jupiter": (4, 5.0),
    "Venus": (12, 27.0),
    "Saturn": (7, 20.0),
    "Rahu": (2, 20.0),
    "Ketu": (8, 20.0),
}

DEBILITATION_SIGN: Dict[str, Tuple[int, float]] = {
    "Sun": (7, 10.0),
    "Moon": (8, 3.0),
    "Mars": (4, 28.0),
    "Mercury": (12, 15.0),
    "Jupiter": (10, 5.0),
    "Venus": (6, 27.0),
    "Saturn": (1, 20.0),
    "Rahu": (8, 20.0),
    "Ketu": (2, 20.0),
}

OWN_SIGNS: Dict[str, List[int]] = {
    "Sun": [5],
    "Moon": [4],
    "Mars": [1, 8],
    "Mercury": [3, 6],
    "Jupiter": [9, 12],
    "Venus": [2, 7],
    "Saturn": [10, 11],
    "Rahu": [11],
    "Ketu": [8],
}

MOOLATRIKONA_RANGES: Dict[str, Tuple[int, float, float]] = {
    "Sun": (5, 0.0, 20.0),
    "Moon": (2, 3.0, 30.0),
    "Mars": (1, 0.0, 12.0),
    "Mercury": (6, 15.0, 20.0),
    "Jupiter": (9, 0.0, 10.0),
    "Venus": (7, 0.0, 15.0),
    "Saturn": (11, 0.0, 20.0),
}

NATURAL_FRIENDS: Dict[str, List[str]] = {
    "Sun": ["Moon", "Mars", "Jupiter"],
    "Moon": ["Sun", "Mercury"],
    "Mars": ["Sun", "Moon", "Jupiter"],
    "Mercury": ["Sun", "Venus"],
    "Jupiter": ["Sun", "Moon", "Mars"],
    "Venus": ["Mercury", "Saturn"],
    "Saturn": ["Mercury", "Venus"],
    "Rahu": ["Venus", "Saturn", "Mercury"],
    "Ketu": ["Mars", "Jupiter", "Venus"],
}

NATURAL_ENEMIES: Dict[str, List[str]] = {
    "Sun": ["Venus", "Saturn", "Rahu", "Ketu"],
    "Moon": ["Rahu", "Ketu"],
    "Mars": ["Mercury", "Rahu"],
    "Mercury": ["Moon"],
    "Jupiter": ["Mercury", "Venus"],
    "Venus": ["Sun", "Moon"],
    "Saturn": ["Sun", "Moon", "Mars"],
    "Rahu": ["Sun", "Moon", "Mars"],
    "Ketu": ["Sun", "Moon"],
}

COMBUSTION_ORBS: Dict[str, Tuple[float, float]] = {
    "Moon": (12.0, 12.0),
    "Mars": (17.0, 17.0),
    "Mercury": (14.0, 12.0),
    "Jupiter": (11.0, 11.0),
    "Venus": (10.0, 8.0),
    "Saturn": (15.0, 15.0),
}

# Traditional 365.2425 days per Gregorian year for consistent Vimshottari calendar dates
TROPICAL_YEAR_DAYS = 365.2425
