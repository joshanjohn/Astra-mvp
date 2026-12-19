from typing import Any, Dict, List


NORTH_HOUSE_COORDS: Dict[int, tuple[float, float]] = {
    1: (200, 95),
    2: (100, 48),
    3: (48, 100),
    4: (95, 200),
    5: (48, 300),
    6: (100, 352),
    7: (200, 305),
    8: (300, 352),
    9: (352, 300),
    10: (305, 200),
    11: (352, 100),
    12: (300, 48),
}

SOUTH_SIGN_BOXES: Dict[int, tuple[int, int]] = {
    12: (0, 0),
    1: (1, 0),
    2: (2, 0),
    3: (3, 0),
    4: (3, 1),
    5: (3, 2),
    6: (3, 3),
    7: (2, 3),
    8: (1, 3),
    9: (0, 3),
    10: (0, 2),
    11: (0, 1),
}

EAST_SIGN_BOXES: Dict[int, tuple[int, int]] = {
    1: (1, 0),
    2: (0, 0),
    3: (0, 1),
    4: (0, 2),
    5: (1, 2),
    6: (2, 2),
    7: (2, 1),
    8: (2, 0),
    9: (1, 0),
    10: (0, 0),
    11: (2, 0),
    12: (2, 2),
}


class ChartSvgService:
    """Generates clean vector SVGs for North, South, and East Indian Kundali chart styles."""

    def renderChartSvg(self, chart: Dict[str, Any], style: str = "north") -> str:
        if style == "south":
            return self._renderSouthIndian(chart)
        if style == "east":
            return self._renderEastIndian(chart)
        return self._renderNorthIndian(chart)

    def _planetLabel(self, p: Dict[str, Any]) -> str:
        return f"{p['abbr']}*" if p.get("isRetrograde") else p["abbr"]

    def _renderNorthIndian(self, chart: Dict[str, Any]) -> str:
        houses: List[Dict[str, Any]] = chart["houses"]
        lines = [
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">',
            '<rect x="10" y="10" width="380" height="380" fill="#fcf9f4" stroke="#4a607a" stroke-width="2.2"/>',
            '<polygon points="200,10 390,200 200,390 10,200" fill="#ffffff" stroke="#4a607a" stroke-width="2"/>',
            '<line x1="10" y1="10" x2="390" y2="390" stroke="#4a607a" stroke-width="1.6"/>',
            '<line x1="10" y1="390" x2="390" y2="10" stroke="#4a607a" stroke-width="1.6"/>',
            '<text x="200" y="54" text-anchor="middle" font-size="10" font-weight="bold" fill="#944600">Asc</text>',
        ]
        for house in houses:
            hNum = house["houseNumber"]
            cx, cy = NORTH_HOUSE_COORDS[hNum]
            signNum = house["signNumber"]
            lines.append(
                f'<text x="{cx}" y="{cy - 14}" text-anchor="middle" font-size="10" fill="#4a607a" font-family="monospace">{signNum}</text>'
            )
            planets = house.get("planets", [])
            for idx, p in enumerate(planets[:4]):
                offsetY = cy + idx * 13
                lines.append(
                    f'<text x="{cx}" y="{offsetY}" text-anchor="middle" font-size="11" font-weight="bold" fill="#1c1c19">{self._planetLabel(p)}</text>'
                )
            if len(planets) > 4:
                extra = " ".join(self._planetLabel(p) for p in planets[4:])
                lines.append(
                    f'<text x="{cx}" y="{cy + 50}" text-anchor="middle" font-size="9" fill="#944600">{extra}</text>'
                )
        lines.append("</svg>")
        return "\n".join(lines)

    def _renderSouthIndian(self, chart: Dict[str, Any]) -> str:
        housesBySign = {h["signNumber"]: h for h in chart["houses"]}
        ascSign = chart["ascendant"]["signNumber"]
        cell = 95
        lines = [
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">',
            '<rect x="10" y="10" width="380" height="380" fill="#fcf9f4" stroke="#4a607a" stroke-width="2.2"/>',
            '<rect x="105" y="105" width="190" height="190" fill="#f6f3ee" stroke="#4a607a" stroke-width="1.6"/>',
            f'<text x="200" y="194" text-anchor="middle" font-size="14" font-weight="bold" fill="#944600">{chart["code"]} • {chart["sanskrit"]}</text>',
            f'<text x="200" y="214" text-anchor="middle" font-size="10" fill="#4a607a">Asc: {chart["ascendant"]["signName"]}</text>',
        ]

        for signNum, (col, row) in SOUTH_SIGN_BOXES.items():
            x = 10 + col * cell
            y = 10 + row * cell
            isAsc = signNum == ascSign
            fill = "#ffdbc7" if isAsc else "#ffffff"
            lines.append(
                f'<rect x="{x}" y="{y}" width="{cell}" height="{cell}" fill="{fill}" stroke="#4a607a" stroke-width="1.2"/>'
            )
            house = housesBySign[signNum]
            lines.append(
                f'<text x="{x + 7}" y="{y + 15}" font-size="9" fill="#4a607a">{house["signAbbr"]}{" (Asc)" if isAsc else ""}</text>'
            )
            for idx, p in enumerate(house.get("planets", [])[:5]):
                px = x + 10 + (idx % 2) * 42
                py = y + 34 + (idx // 2) * 16
                lines.append(
                    f'<text x="{px}" y="{py}" font-size="11" font-weight="bold" fill="#1c1c19">{self._planetLabel(p)}</text>'
                )
        lines.append("</svg>")
        return "\n".join(lines)

    def _renderEastIndian(self, chart: Dict[str, Any]) -> str:
        housesBySign = {h["signNumber"]: h for h in chart["houses"]}
        ascSign = chart["ascendant"]["signNumber"]
        cell = 126.6
        lines = [
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">',
            '<rect x="10" y="10" width="380" height="380" fill="#ffffff" stroke="#4a607a" stroke-width="2.2"/>',
            '<line x1="136.6" y1="10" x2="136.6" y2="390" stroke="#4a607a" stroke-width="1.5"/>',
            '<line x1="263.3" y1="10" x2="263.3" y2="390" stroke="#4a607a" stroke-width="1.5"/>',
            '<line x1="10" y1="136.6" x2="390" y2="136.6" stroke="#4a607a" stroke-width="1.5"/>',
            '<line x1="10" y1="263.3" x2="390" y2="263.3" stroke="#4a607a" stroke-width="1.5"/>',
            '<line x1="10" y1="10" x2="136.6" y2="136.6" stroke="#4a607a" stroke-width="1.2"/>',
            '<line x1="390" y1="10" x2="263.3" y2="136.6" stroke="#4a607a" stroke-width="1.2"/>',
            '<line x1="10" y1="390" x2="136.6" y2="263.3" stroke="#4a607a" stroke-width="1.2"/>',
            '<line x1="390" y1="390" x2="263.3" y2="263.3" stroke="#4a607a" stroke-width="1.2"/>',
            f'<text x="200" y="194" text-anchor="middle" font-size="14" font-weight="bold" fill="#944600">{chart["code"]} East Style</text>',
            f'<text x="200" y="214" text-anchor="middle" font-size="10" fill="#4a607a">Asc: {chart["ascendant"]["signName"]}</text>',
        ]

        # Standard Bengali/East Indian cell mapping (anti-clockwise from top-center Aries)
        gridPositions: Dict[int, tuple[float, float]] = {
            1: (200, 70),
            2: (95, 42),
            3: (42, 95),
            4: (70, 200),
            5: (42, 305),
            6: (95, 358),
            7: (200, 330),
            8: (305, 358),
            9: (358, 305),
            10: (330, 200),
            11: (358, 95),
            12: (305, 42),
        }
        for signNum in range(1, 13):
            cx, cy = gridPositions[signNum]
            house = housesBySign[signNum]
            isAsc = signNum == ascSign
            label = f"{house['signAbbr']}*" if isAsc else house["signAbbr"]
            lines.append(
                f'<text x="{cx}" y="{cy - 10}" text-anchor="middle" font-size="9" fill="{"#944600" if isAsc else "#4a607a"}">{label}</text>'
            )
            planetsText = " ".join(self._planetLabel(p) for p in house.get("planets", []))
            if planetsText:
                lines.append(
                    f'<text x="{cx}" y="{cy + 7}" text-anchor="middle" font-size="10" font-weight="bold" fill="#1c1c19">{planetsText}</text>'
                )
        lines.append("</svg>")
        return "\n".join(lines)
