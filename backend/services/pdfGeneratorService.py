from datetime import datetime, timezone
from pathlib import Path
import tempfile
from typing import Any, Dict, List

import typst

from core.constants import ZODIAC_SIGNS
from services.chartSvgService import ChartSvgService


def escapeTypst(value: Any) -> str:
    text = str(value if value is not None else "")
    return (
        text.replace("\\", "\\\\")
        .replace("#", "\\#")
        .replace("$", "\\$")
        .replace("[", "\\[")
        .replace("]", "\\]")
        .replace("*", "\\*")
        .replace("_", "\\_")
        .replace("<", "\\<")
        .replace(">", "\\>")
    )


class PdfGeneratorService:
    """Generates a multi-page A4 vector PDF Vedic Kundali Report using Apache-2.0 Typst."""

    def __init__(self, chartSvgService: ChartSvgService) -> None:
        self.chartSvgService = chartSvgService

    def generatePdfBytes(self, kundali: Dict[str, Any]) -> bytes:
        meta = kundali["metadata"]
        birth = kundali["birthDetails"]
        tz = kundali["timezoneConversion"]
        astro = kundali["astronomicalContext"]
        angles = kundali["angles"]
        planets = kundali["planets"]
        houses = kundali["houses"]
        charts = kundali["divisionalCharts"]
        dasha = kundali["vimshottariDasha"]
        yogas = kundali["yogas"]
        doshas = kundali["doshas"]
        shadbala = kundali["shadbala"]
        ashtakavarga = kundali["ashtakavarga"]
        transits = kundali["transits"]
        interp = kundali["interpretations"]
        chartStyle = birth.get("chartStyle", "north")

        virtualFiles: Dict[str, bytes] = {}
        for code, chart in charts.items():
            svgStr = self.chartSvgService.renderChartSvg(chart, style=chartStyle)
            virtualFiles[f"chart-{code}.svg"] = svgStr.encode("utf-8")

        docParts: List[str] = []
        docParts.append(self._buildPreamble(birth["fullName"], meta["generatedDate"]))
        docParts.append(self._buildCoverAndToc(birth, meta))
        docParts.append(self._buildBirthDetailsPage(birth, tz, astro, meta))
        docParts.append(self._buildOverviewPage(angles, planets, dasha, interp))
        docParts.append(self._buildPrimaryChartPage("D1", charts["D1"], "Page 4: D1 Rashi Chart (Primary Natal Blueprint)"))
        docParts.append(self._buildNavamsaPage(charts["D9"]))
        docParts.append(self._buildPrimaryChartPage("D10", charts["D10"], "Page 6: D10 Dashamsha Chart (Career & Authority)"))
        docParts.append(self._buildPlanetaryPositionsPage(planets))
        docParts.append(self._buildHouseAnalysisPage(houses))
        docParts.append(self._buildNakshatraPage(planets))
        docParts.append(self._buildMahadashaPage(dasha))
        docParts.append(self._buildAntardashaPage(dasha))
        docParts.append(self._buildYogaPage(yogas))
        docParts.append(self._buildDoshaPage(doshas))
        docParts.append(self._buildShadbalaPage(shadbala))
        docParts.append(self._buildAshtakavargaPage(ashtakavarga))
        docParts.append(self._buildTransitPage(transits))
        docParts.append(self._buildRemainingVargasPages(charts))
        docParts.append(self._buildInterpretationsPage(interp))
        docParts.append(self._buildMethodologyAndGlossaryPage(meta, astro))

        typstSource = "\n".join(docParts).encode("utf-8")
        return self._compileWithVirtualFiles(typstSource, virtualFiles)

    def _compileWithVirtualFiles(self, mainSrc: bytes, files: Dict[str, bytes]) -> bytes:
        with tempfile.TemporaryDirectory() as tmpDir:
            tmpPath = Path(tmpDir)
            for fname, content in files.items():
                (tmpPath / fname).write_bytes(content)
            mainFile = tmpPath / "report.typ"
            mainFile.write_bytes(mainSrc)
            return typst.compile(str(mainFile), root=str(tmpPath))

    def _buildPreamble(self, fullName: str, generatedDate: str) -> str:
        return f"""
#set document(title: "Vedic Kundali Report - {escapeTypst(fullName)}", author: "Astra Vedic Jyotish Engine")
#set page(
  paper: "a4",
  margin: (top: 18mm, bottom: 18mm, left: 16mm, right: 16mm),
  fill: rgb("#fcf9f4"),
  header: context {{
    if counter(page).get().first() > 1 [
      #set text(size: 8pt, fill: rgb("#564337"))
      #grid(
        columns: (1fr, 1fr),
        align(left)[Astra Vedic Jyotish Ledger — {escapeTypst(fullName)}],
        align(right)[Generated {escapeTypst(generatedDate)}]
      )
      #line(length: 100%, stroke: 0.5pt + rgb("#D4AF37"))
    ]
  }},
  footer: context {{
    if counter(page).get().first() > 1 [
      #line(length: 100%, stroke: 0.4pt + rgb("#ddc1b2"))
      #set text(size: 8pt, fill: rgb("#564337"))
      #grid(
        columns: (1fr, 1fr),
        align(left)[Traditional Jyotish Siddhanta • NASA JPL DE440s],
        align(right)[Page #counter(page).display("1 of 1", both: true)]
      )
    ]
  }}
)
#set text(font: ("Libertinus Serif", "Kohinoor Devanagari", "Devanagari Sangam MN", "Arial Unicode MS"), size: 9.5pt, fill: rgb("#1c1c19"))
#show heading.where(level: 1): it => block(below: 8pt)[
  #text(size: 15pt, weight: "bold", fill: rgb("#944600"))[#it.body]
  #v(2pt)
  #line(length: 100%, stroke: 0.8pt + rgb("#D4AF37"))
]
#show heading.where(level: 2): it => block(above: 8pt, below: 4pt)[
  #text(size: 11.5pt, weight: "bold", fill: rgb("#4a607a"))[#it.body]
]
"""

    def _buildCoverAndToc(self, birth: Dict[str, Any], meta: Dict[str, Any]) -> str:
        return f"""
#v(14mm)
#align(center)[
  #text(size: 11pt, fill: rgb("#944600"), weight: "bold")[॥ ॐ श्री गणेशाय नमः ॥]
  #v(4mm)
  #text(size: 24pt, weight: "bold", fill: rgb("#4a607a"))[ASTRA VEDIC KUNDALI REPORT]
  #v(2mm)
  #text(size: 11pt, fill: rgb("#564337"))[Authentic Parashari Janma Patrika & Computational Ephemeris Ledger]
  #v(6mm)
  #line(length: 60%, stroke: 1.5pt + rgb("#D4AF37"))
  #v(8mm)
  #box(fill: rgb("#ffffff"), stroke: 0.8pt + rgb("#E6DFD3"), radius: 6pt, inset: 14pt, width: 88%)[
    #align(left)[
      #grid(
        columns: (130pt, 1fr),
        row-gutter: 8pt,
        [*Subject Full Name:*], [{escapeTypst(birth['fullName'])}],
        [*Date of Birth:*], [{escapeTypst(birth['birthDate'])}],
        [*Local Birth Time:*], [{escapeTypst(birth['birthTime'])}],
        [*Place of Birth:*], [{escapeTypst(birth['city'])}, {escapeTypst(birth['state'])}, {escapeTypst(birth['country'])}],
        [*Report Generated:*], [{escapeTypst(meta['generatedDate'])}],
        [*Engine Version:*], [{escapeTypst(meta['engineVersion'])}],
      )
    ]
  ]
]
#v(8mm)
== Table of Contents
#outline(title: none, indent: 1em, depth: 1)
#pagebreak()
"""

    def _buildBirthDetailsPage(
        self,
        birth: Dict[str, Any],
        tz: Dict[str, Any],
        astro: Dict[str, Any],
        meta: Dict[str, Any],
    ) -> str:
        return f"""
= Birth Details & Astronomical Configuration
#table(
  columns: (180pt, 1fr),
  stroke: 0.5pt + rgb("#E6DFD3"),
  inset: 7pt,
  fill: (x, y) => if x == 0 {{ rgb("#f6f3ee") }} else {{ rgb("#ffffff") }},
  [*Full Name*], [{escapeTypst(birth['fullName'])}],
  [*Gender*], [{escapeTypst(birth.get('gender') or 'Not specified')}],
  [*Local Birth Timestamp*], [{escapeTypst(tz['localIso'])}],
  [*UTC Birth Timestamp*], [{escapeTypst(tz['utcIso'])}],
  [*Historical IANA Time Zone*], [{escapeTypst(tz['timezoneName'])} ({escapeTypst(tz['utcOffsetLabel'])})],
  [*Historical DST Status*], [{"Active (" + str(tz['dstOffsetMinutes']) + " min)" if tz['isDstActive'] else "Standard Time (No DST)"}],
  [*Birth Coordinates*], [{birth['latitude']:.4f}° N/S, {birth['longitude']:.4f}° E/W],
  [*Julian Day (UT1 / TT)*], [{astro['julianDayUt']:.6f} / {astro['julianDayTt']:.6f}],
  [*Sidereal Ayanamsa*], [{escapeTypst(astro['ayanamsaLabel'])} — {astro['ayanamsaDegrees']:.6f}°],
  [*House Calculation System*], [{escapeTypst(birth['houseSystem'])}],
  [*Lunar Node Convention*], [{escapeTypst(birth['nodeType']).upper()} Rahu / Ketu],
  [*Chart Display Format*], [{escapeTypst(birth['chartStyle']).upper()} Indian Style],
  [*Report Language*], [{escapeTypst(birth['language'])}],
  [*Record Reference ID*], [{escapeTypst(meta['id'])}],
)
#pagebreak()
"""

    def _buildOverviewPage(
        self,
        angles: Dict[str, Any],
        planets: List[Dict[str, Any]],
        dasha: Dict[str, Any],
        interp: Dict[str, Any],
    ) -> str:
        ov = interp["overview"]
        return f"""
= Horoscope Overview & Cardinal Angles
#table(
  columns: (170pt, 1fr),
  stroke: 0.5pt + rgb("#E6DFD3"),
  inset: 7pt,
  fill: (x, y) => if x == 0 {{ rgb("#f6f3ee") }} else {{ rgb("#ffffff") }},
  [*Ascendant (Lagna)*], [{escapeTypst(ov['lagna'])} — Lord: {escapeTypst(angles['ascendant']['signLord'])}],
  [*Descendant (7th Cusp)*], [{escapeTypst(angles['descendant']['signName'])} ({escapeTypst(angles['descendant']['degreeFormatted'])})],
  [*Midheaven (MC)*], [{escapeTypst(angles['midheaven']['signName'])} ({escapeTypst(angles['midheaven']['degreeFormatted'])})],
  [*Imum Coeli (IC)*], [{escapeTypst(angles['imumCoeli']['signName'])} ({escapeTypst(angles['imumCoeli']['degreeFormatted'])})],
  [*Chandra Rashi (Moon)*], [{escapeTypst(ov['moonSign'])}],
  [*Surya Rashi (Sun)*], [{escapeTypst(ov['sunSign'])}],
  [*Birth Nakshatra & Pada*], [{escapeTypst(ov['birthNakshatra'])}],
  [*Current Mahadasha*], [{escapeTypst(ov['currentMahadasha'])}],
  [*Current Antardasha*], [{escapeTypst(ov['currentAntardasha'])}],
  [*Birth Mahadasha Balance*], [{escapeTypst(dasha['birthMahadashaLord'])}: {escapeTypst(dasha['birthBalanceFormatted'])}],
)
#v(6mm)
== Key Traditional Graha Summary
#table(
  columns: (75pt, 80pt, 75pt, 45pt, 95pt, 1fr),
  stroke: 0.4pt + rgb("#E6DFD3"),
  inset: 5pt,
  fill: (x, y) => if y == 0 {{ rgb("#4a607a") }} else {{ rgb("#ffffff") }},
  ..(([*Planet*], [*Sign*], [*Degree*], [*House*], [*Nakshatra*], [*Dignity*]).map(h => text(fill: white, weight: "bold", size: 8.5pt)[#h])),
  {"".join(
    f"[{escapeTypst(p['name'])}], [{escapeTypst(p['signName'])}], [{escapeTypst(p['degreeFormatted'])}], [H{p['house']}], [{escapeTypst(p['nakshatra']['name'])} ({p['nakshatra']['pada']})], [{escapeTypst(p['dignity'])}],\n"
    for p in planets if p['isTraditional']
  )}
)
#pagebreak()
"""

    def _buildPrimaryChartPage(self, code: str, chart: Dict[str, Any], title: str) -> str:
        asc = chart["ascendant"]
        return f"""
= {escapeTypst(title)}
#text(size: 9pt, fill: rgb("#564337"))[{escapeTypst(chart['focus'])} — {escapeTypst(code)} Ascendant: *{escapeTypst(asc['signName'])} ({escapeTypst(asc['degreeFormatted'])})*]
#v(4mm)
#align(center)[
  #image("chart-{code}.svg", width: 255pt)
]
#v(4mm)
#table(
  columns: (65pt, 80pt, 75pt, 45pt, 1fr),
  stroke: 0.4pt + rgb("#E6DFD3"),
  inset: 5pt,
  fill: (x, y) => if y == 0 {{ rgb("#944600") }} else {{ rgb("#ffffff") }},
  ..(([*Planet*], [*Varga Sign*], [*Varga Deg*], [*House*], [*Dignity*]).map(h => text(fill: white, weight: "bold", size: 8.5pt)[#h])),
  {"".join(
    f"[{escapeTypst(p['name'])}], [{escapeTypst(p['signName'])}], [{escapeTypst(p['degreeFormatted'])}], [H{p['house']}], [{escapeTypst(p['dignity'])}],\n"
    for p in chart['placements']
  )}
)
#pagebreak()
"""

    def _buildNavamsaPage(self, d9: Dict[str, Any]) -> str:
        asc = d9["ascendant"]
        return f"""
= Page 5: D9 Navamsa Chart & D1-to-D9 Relationships
#text(size: 9pt, fill: rgb("#564337"))[D9 Ascendant: *{escapeTypst(asc['signName'])} ({escapeTypst(asc['degreeFormatted'])})* — Evaluates marriage, dharma, and inner planetary fruition.]
#v(4mm)
#align(center)[
  #image("chart-D9.svg", width: 245pt)
]
#v(4mm)
#table(
  columns: (65pt, 70pt, 70pt, 40pt, 65pt, 1fr),
  stroke: 0.4pt + rgb("#E6DFD3"),
  inset: 5pt,
  fill: (x, y) => if y == 0 {{ rgb("#4a607a") }} else {{ rgb("#ffffff") }},
  ..(([*Planet*], [*D1 Sign*], [*D9 Sign*], [*House*], [*D9 Dignity*], [*D1–D9 Relationship*]).map(h => text(fill: white, weight: "bold", size: 8pt)[#h])),
  {"".join(
    f"[{escapeTypst(p['name'])}], [{escapeTypst(p.get('d1SignName',''))}], [{escapeTypst(p['signName'])}], [H{p['house']}], [{escapeTypst(p['dignity'])}], [{escapeTypst(p.get('d1ToD9Relation',''))}],\n"
    for p in d9['placements']
  )}
)
#pagebreak()
"""

    def _buildPlanetaryPositionsPage(self, planets: List[Dict[str, Any]]) -> str:
        return f"""
= All Planetary Positions (Traditional Grahas & Outer Planets)
#table(
  columns: (58pt, 60pt, 62pt, 65pt, 35pt, 75pt, 45pt, 1fr),
  stroke: 0.4pt + rgb("#E6DFD3"),
  inset: 4.5pt,
  fill: (x, y) => if y == 0 {{ rgb("#4a607a") }} else {{ rgb("#ffffff") }},
  ..(([*Body*], [*Sidereal°*], [*Sign*], [*Deg*], [*H*], [*Nakshatra*], [*Motion*], [*Dignity / Status*]).map(h => text(fill: white, weight: "bold", size: 7.5pt)[#h])),
  {"".join(
    f"[{escapeTypst(p['name'])}], [{p['siderealLongitude']:.2f}°], [{escapeTypst(p['signName'])}], [{escapeTypst(p['degreeFormatted'])}], [H{p['house']}], [{escapeTypst(p['nakshatra']['name'])} P{p['nakshatra']['pada']}], [{escapeTypst(p['motionStatus'])}{' (C)' if p['isCombust'] else ''}], [{escapeTypst(p['dignity'])}],\n"
    for p in planets
  )}
)
#v(3mm)
#text(size: 8pt, fill: rgb("#564337"))[(C) = Combust within classical solar orb. Outer planets (Uranus, Neptune, Pluto) are listed as supplementary astronomical points.]
#pagebreak()
"""

    def _buildHouseAnalysisPage(self, houses: List[Dict[str, Any]]) -> str:
        return f"""
= House & House-Lord Analysis
#table(
  columns: (48pt, 85pt, 78pt, 70pt, 1fr),
  stroke: 0.4pt + rgb("#E6DFD3"),
  inset: 6pt,
  fill: (x, y) => if y == 0 {{ rgb("#944600") }} else {{ rgb("#ffffff") }},
  ..(([*House*], [*Zodiac Sign*], [*Cusp Degree*], [*House Lord*], [*Occupying Grahas*]).map(h => text(fill: white, weight: "bold", size: 8.5pt)[#h])),
  {"".join(
    f"[House {h['houseNumber']}], [{escapeTypst(h['signName'])} ({escapeTypst(h['sanskritName'])})], [{escapeTypst(h['cuspDegreeFormatted'])}], [{escapeTypst(h['houseLord'])}], [{escapeTypst(', '.join(h['planets']) if h['planets'] else 'Unoccupied')}],\n"
    for h in houses
  )}
)
#pagebreak()
"""

    def _buildNakshatraPage(self, planets: List[Dict[str, Any]]) -> str:
        moon = next(p for p in planets if p["name"] == "Moon")
        mn = moon["nakshatra"]
        return f"""
= Nakshatra Analysis
== Birth Star (Janma Nakshatra) Profile
#box(fill: rgb("#f6f3ee"), stroke: 0.6pt + rgb("#D4AF37"), radius: 5pt, inset: 10pt, width: 100%)[
  *Moon Nakshatra:* {escapeTypst(mn['name'])} (\\#{mn['number']} of 27) — *Pada {mn['pada']}* \\
  *Ruling Planet:* {escapeTypst(mn['lord'])} | *Deity:* {escapeTypst(mn['deity'])} | *Gana:* {escapeTypst(mn['gana'])} | *Symbol:* {escapeTypst(mn['symbol'])} \\
  *Arc Span:* {mn['startLongitude']:.2f}° to {mn['endLongitude']:.2f}° (Moon at {mn['exactLongitude']:.4f}°, Navamsa Rashi: {escapeTypst(mn['navamsaRashi'])}) \\
  *Traditional Nature:* {escapeTypst(mn['nature'])}
]
#v(5mm)
== Planetary Nakshatra Placements
#table(
  columns: (65pt, 85pt, 35pt, 55pt, 85pt, 1fr),
  stroke: 0.4pt + rgb("#E6DFD3"),
  inset: 5pt,
  fill: (x, y) => if y == 0 {{ rgb("#4a607a") }} else {{ rgb("#ffffff") }},
  ..(([*Planet*], [*Nakshatra*], [*Pada*], [*Ruler*], [*Arc Range*], [*Gana & Deity*]).map(h => text(fill: white, weight: "bold", size: 8pt)[#h])),
  {"".join(
    f"[{escapeTypst(p['name'])}], [{escapeTypst(p['nakshatra']['name'])}], [{p['nakshatra']['pada']}], [{escapeTypst(p['nakshatra']['lord'])}], [{p['nakshatra']['startLongitude']:.1f}°–{p['nakshatra']['endLongitude']:.1f}°], [{escapeTypst(p['nakshatra']['gana'])} / {escapeTypst(p['nakshatra']['deity'])}],\n"
    for p in planets if p['isTraditional']
  )}
)
#pagebreak()
"""

    def _buildMahadashaPage(self, dasha: Dict[str, Any]) -> str:
        return f"""
= Vimshottari Mahadasha (120-Year Planetary Cycle)
#text(size: 9pt, fill: rgb("#564337"))[Convention: {escapeTypst(dasha['convention'])}. Birth balance in *{escapeTypst(dasha['birthMahadashaLord'])}*: *{escapeTypst(dasha['birthBalanceFormatted'])}* ({dasha['birthBalanceYears']:.4f} yrs).]
#v(5mm)
#table(
  columns: (80pt, 70pt, 85pt, 85pt, 1fr),
  stroke: 0.4pt + rgb("#E6DFD3"),
  inset: 6pt,
  fill: (x, y) => if y == 0 {{ rgb("#944600") }} else {{ rgb("#ffffff") }},
  ..(([*Mahadasha Lord*], [*Duration*], [*Start Date*], [*End Date*], [*Status*]).map(h => text(fill: white, weight: "bold", size: 8.5pt)[#h])),
  {"".join(
    f"[{escapeTypst(m['lord'])}], [{m['years']:.2f} yrs], [{escapeTypst(m['startDate'])}], [{escapeTypst(m['endDate'])}], [{'ACTIVE NOW' if m['isCurrent'] else ('Birth Balance' if m['isPartialBirthBalance'] else 'Scheduled')}],\n"
    for m in dasha['mahadashas']
  )}
)
#pagebreak()
"""

    def _buildAntardashaPage(self, dasha: Dict[str, Any]) -> str:
        currentMaha = next((m for m in dasha["mahadashas"] if m["isCurrent"]), dasha["mahadashas"][0])
        currentAntar = next((a for a in currentMaha["antardashas"] if a["isCurrent"]), currentMaha["antardashas"][0])
        return f"""
= Antardasha & Pratyantardasha Breakdown
== Antardashas in Active {escapeTypst(currentMaha['lord'])} Mahadasha
#table(
  columns: (120pt, 80pt, 90pt, 90pt, 1fr),
  stroke: 0.4pt + rgb("#E6DFD3"),
  inset: 5pt,
  fill: (x, y) => if y == 0 {{ rgb("#4a607a") }} else {{ rgb("#ffffff") }},
  ..(([*Period*], [*Years*], [*Start Date*], [*End Date*], [*Status*]).map(h => text(fill: white, weight: "bold", size: 8.5pt)[#h])),
  {"".join(
    f"[{escapeTypst(currentMaha['lord'])} / {escapeTypst(a['lord'])}], [{a['years']:.2f} yrs], [{escapeTypst(a['startDate'])}], [{escapeTypst(a['endDate'])}], [{'ACTIVE' if a['isCurrent'] else '—'}],\n"
    for a in currentMaha['antardashas']
  )}
)
#v(5mm)
== Pratyantardashas in Active {escapeTypst(currentMaha['lord'])} / {escapeTypst(currentAntar['lord'])} Antardasha
#table(
  columns: (140pt, 70pt, 90pt, 90pt, 1fr),
  stroke: 0.4pt + rgb("#E6DFD3"),
  inset: 5pt,
  fill: (x, y) => if y == 0 {{ rgb("#944600") }} else {{ rgb("#ffffff") }},
  ..(([*Sub-Period*], [*Days*], [*Start Date*], [*End Date*], [*Status*]).map(h => text(fill: white, weight: "bold", size: 8.5pt)[#h])),
  {"".join(
    f"[{escapeTypst(currentMaha['lord'])} / {escapeTypst(currentAntar['lord'])} / {escapeTypst(p['lord'])}], [{p['days']:.1f} d], [{escapeTypst(p['startDate'])}], [{escapeTypst(p['endDate'])}], [{'ACTIVE' if p['isCurrent'] else '—'}],\n"
    for p in currentAntar['pratyantardashas']
  )}
)
#pagebreak()
"""

    def _buildYogaPage(self, yogas: List[Dict[str, Any]]) -> str:
        active = [y for y in yogas if y["present"]]
        inactive = [y for y in yogas if not y["present"]]
        ordered = active + inactive
        return f"""
= Classical Vedic Yoga Analysis ({len(active)} Active Combinations)
#table(
  columns: (125pt, 65pt, 1fr),
  stroke: 0.4pt + rgb("#E6DFD3"),
  inset: 5.5pt,
  fill: (x, y) => if y == 0 {{ rgb("#4a607a") }} else {{ rgb("#ffffff") }},
  ..(([*Yoga Name*], [*Strength*], [*Qualifying Conditions & Traditional Interpretation*]).map(h => text(fill: white, weight: "bold", size: 8.5pt)[#h])),
  {"".join(
    f"[*{escapeTypst(y['name'])}*], [{escapeTypst(y['strength'])}], [{escapeTypst(y['qualifyingConditions'])} #linebreak() #text(fill: rgb(\"#564337\"))[{escapeTypst(y['interpretation'])}]],\n"
    for y in ordered
  )}
)
#pagebreak()
"""

    def _buildDoshaPage(self, doshas: List[Dict[str, Any]]) -> str:
        return f"""
= Dosha & Cancellation Analysis
#text(size: 9pt, fill: rgb("#564337"))[Evaluated using multi-factor classical rules including sign, lordship, and aspect exceptions.]
#v(4mm)
{"".join(
  f'''#box(fill: rgb("#ffffff"), stroke: 0.6pt + rgb("#E6DFD3"), radius: 5pt, inset: 9pt, width: 100%)[
    #grid(columns: (1fr, auto), [*#text(fill: rgb("#944600"))[{escapeTypst(d['name'])}]*], [*Status:* {escapeTypst(d['status'])}])
    #v(2pt)
    #text(size: 8.5pt, fill: rgb("#564337"))[*Rule:* {escapeTypst(d['rule'])}] \\
    #text(size: 9pt)[{escapeTypst(d['explanation'])}] \\
    {f"#text(size: 8.5pt, fill: rgb(\"#4a607a\"))[*Exceptions / Details:* {escapeTypst('; '.join(d['exceptionsFound']))}]" if d.get('exceptionsFound') else ""}
  ]
  #v(3mm)
  '''
  for d in doshas
)}
#pagebreak()
"""

    def _buildShadbalaPage(self, shadbala: Dict[str, Any]) -> str:
        return f"""
= Planetary Strength (Shadbala, Ishta & Kashta Phala)
#text(size: 8.5pt, fill: rgb("#564337"))[{escapeTypst(shadbala['methodology'])}]
#v(4mm)
#table(
  columns: (52pt, 42pt, 38pt, 40pt, 42pt, 42pt, 38pt, 45pt, 42pt, 42pt, 1fr),
  stroke: 0.4pt + rgb("#E6DFD3"),
  inset: 4pt,
  fill: (x, y) => if y == 0 {{ rgb("#4a607a") }} else {{ rgb("#ffffff") }},
  ..(([*Planet*], [*Sthana*], [*Dig*], [*Kala*], [*Cheshta*], [*Naisarg*], [*Drik*], [*Total V.*], [*Rupas*], [*Ishta*], [*Threshold*]).map(h => text(fill: white, weight: "bold", size: 7.5pt)[#h])),
  {"".join(
    f"[{escapeTypst(p['planet'])}], [{p['sthanaBala']:.1f}], [{p['digBala']:.1f}], [{p['kalaBala']:.1f}], [{p['cheshtaBala']:.1f}], [{p['naisargikaBala']:.1f}], [{p['drikBala']:.1f}], [{p['totalVirupas']:.1f}], [{p['totalRupas']:.2f}], [{p['ishtaPhala']:.1f}], [{'Meets' if p['meetsThreshold'] else 'Below'} ({p['requiredRupas']})],\n"
    for p in shadbala['planets']
  )}
)
#pagebreak()
"""

    def _buildAshtakavargaPage(self, ashtakavarga: Dict[str, Any]) -> str:
        bhinna = ashtakavarga["bhinnashtakavarga"]
        planetOrder = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"]
        return f"""
= Ashtakavarga Matrix (Total Sarvashtakavarga: {ashtakavarga['totalSarvashtakavargaBindus']} Bindus)
#table(
  columns: (58pt, 48pt, 30pt, 30pt, 30pt, 30pt, 30pt, 30pt, 30pt, 36pt, 1fr),
  stroke: 0.4pt + rgb("#E6DFD3"),
  inset: 4pt,
  fill: (x, y) => if y == 0 {{ rgb("#944600") }} else {{ rgb("#ffffff") }},
  ..(([*Sign*], [*House*], [*Su*], [*Mo*], [*Ma*], [*Me*], [*Ju*], [*Ve*], [*Sa*], [*SAV*], [*Strength*]).map(h => text(fill: white, weight: "bold", size: 7.5pt)[#h])),
  {"".join(
    f"[{escapeTypst(s['signName'])}], [H{s['houseNumber']}], " +
    ", ".join(f"[{bhinna[pl][s['signNumber'] - 1]}]" for pl in planetOrder) +
    f", [*{s['sarvashtakavarga']}*], [{escapeTypst(s['strengthLabel'])}],\n"
    for s in ashtakavarga['signSummary']
  )}
)
#pagebreak()
"""

    def _buildTransitPage(self, transits: Dict[str, Any]) -> str:
        ss = transits["sadeSati"]
        kh = transits["keyHighlights"]
        return f"""
= Planetary Transit Analysis (Gochar) — {escapeTypst(transits['transitDate'])}
#box(fill: rgb("#f6f3ee"), stroke: 0.6pt + rgb("#D4AF37"), radius: 5pt, inset: 9pt, width: 100%)[
  *Sade Sati Status:* {escapeTypst(ss['phase'])} \\
  {escapeTypst(ss['description'])} \\
  *Saturn:* {escapeTypst(kh['saturn'])} \\
  *Jupiter:* {escapeTypst(kh['jupiter'])} \\
  *Rahu/Ketu:* {escapeTypst(kh['rahuKetu'])}
]
#v(4mm)
#table(
  columns: (62pt, 72pt, 68pt, 48pt, 48pt, 75pt, 1fr),
  stroke: 0.4pt + rgb("#E6DFD3"),
  inset: 4.5pt,
  fill: (x, y) => if y == 0 {{ rgb("#4a607a") }} else {{ rgb("#ffffff") }},
  ..(([*Planet*], [*Transit Sign*], [*Degree*], [*H (Lagna)*], [*H (Moon)*], [*Nakshatra*], [*Natal Relation*]).map(h => text(fill: white, weight: "bold", size: 7.5pt)[#h])),
  {"".join(
    f"[{escapeTypst(p['name'])}], [{escapeTypst(p['signName'])}], [{escapeTypst(p['degreeFormatted'])}], [H{p['houseFromLagna']}], [H{p['houseFromMoon']}], [{escapeTypst(p['nakshatraName'])}], [{escapeTypst(p['relationToNatal'])}],\n"
    for p in transits['planets']
  )}
)
#pagebreak()
"""

    def _buildRemainingVargasPages(self, charts: Dict[str, Any]) -> str:
        remainingCodes = ["D2", "D3", "D4", "D7", "D12", "D16", "D20", "D24", "D27", "D30", "D60"]
        chunks: List[str] = ["= Additional Divisional Charts (Vargas D2 – D60)\n"]
        for i in range(0, len(remainingCodes), 2):
            pair = remainingCodes[i : i + 2]
            cols = []
            for code in pair:
                c = charts[code]
                asc = c["ascendant"]
                summaryRows = ", ".join(
                    f"{p['abbr']}: {p['signAbbr']}(H{p['house']})" for p in c["placements"]
                )
                cols.append(
                    f"""[
                      #box(fill: rgb("#ffffff"), stroke: 0.5pt + rgb("#E6DFD3"), radius: 5pt, inset: 8pt, width: 100%)[
                        *#text(fill: rgb("#944600"))[{escapeTypst(code)} — {escapeTypst(c['name'])}]* \\
                        #text(size: 8pt, fill: rgb("#564337"))[{escapeTypst(c['focus'])} | Asc: {escapeTypst(asc['signName'])}]
                        #align(center)[#image("chart-{code}.svg", width: 175pt)]
                        #text(size: 7.8pt)[{escapeTypst(summaryRows)}]
                      ]
                    ]"""
                )
            if len(cols) == 1:
                cols.append("[]")
            chunks.append(f"#grid(columns: (1fr, 1fr), gutter: 10pt, {cols[0]}, {cols[1]}) #v(4mm)")
            if i == 2 or i == 6:
                chunks.append("#pagebreak()")
        chunks.append("#pagebreak()")
        return "\n".join(chunks)

    def _buildInterpretationsPage(self, interp: Dict[str, Any]) -> str:
        return f"""
= Life Area Interpretations (Traditional Jyotish Perspectives)
#text(size: 8.5pt, fill: rgb("#564337"))[{escapeTypst(interp['disclaimer'])}]
#v(4mm)
{"".join(
  f'''#box(fill: rgb("#ffffff"), stroke: 0.5pt + rgb("#E6DFD3"), radius: 4pt, inset: 8pt, width: 100%)[
    *#text(fill: rgb("#4a607a"))[{escapeTypst(area['area'])}]* \\
    #text(size: 8pt, fill: rgb("#944600"))[Factors: {escapeTypst(area['keyFactors'])}] \\
    #text(size: 9pt)[{escapeTypst(area['narrative'])}]
  ]
  #v(2.5mm)
  '''
  for area in interp['lifeAreas']
)}
#pagebreak()
"""

    def _buildMethodologyAndGlossaryPage(self, meta: Dict[str, Any], astro: Dict[str, Any]) -> str:
        return f"""
= Calculation Methodology & Glossary
== Ephemeris & Mathematical Conventions
- *Planetary Ephemeris:* NASA JPL DE440s computed via MIT-licensed Skyfield & jplephem (apparent geocentric ecliptic-of-date positions).
- *Sidereal Reference:* {escapeTypst(astro['ayanamsaLabel'])} ({astro['ayanamsaDegrees']:.6f}°) incorporating IAU 2000B nutation in longitude.
- *Time & DST Resolution:* IANA Time Zone Database historical rules via Python `zoneinfo` and `timezonefinder`.
- *Vimshottari Year Length:* 365.2425 days per solar year across the 120-year cycle.
- *Engine Version:* {escapeTypst(meta['engineVersion'])}

== Glossary of Vedic Astrology Terms
- *Lagna (Ascendant):* The eastern horizon zodiac degree rising at birth for the exact geographic coordinates.
- *Rashi:* One of the 12 sidereal 30° zodiac divisions starting from Mesha (Aries).
- *Nakshatra & Pada:* The 27 lunar mansions (13°20' each) subdivided into 4 Padas (3°20' each).
- *Varga (Divisional Chart):* Classical harmonic subdivisions (D2–D60) revealing focused life domains.
- *Vimshottari Dasha:* Traditional 120-year planetary timeline initiated from the Moon's birth Nakshatra.
- *Ashtakavarga:* Eight-fold benefic point matrix (Bindus) evaluating sign and house support.
- *Gochar:* Current planetary transits evaluated relative to natal Lagna and Chandra Rashi.
"""
