package pdf

import (
	"strconv"
	"strings"

	"github.com/go-pdf/fpdf"

	"github.com/joshanjohn/Astra-mvp/backend/internal/engine"
)

// Charts are drawn in a 400x400 design space (matching the web SVGs) and
// scaled into a square of side `size` mm whose top-left is (x0, y0).
type chartPen struct {
	d         *doc
	x0, y0, k float64
}

func (p chartPen) X(v float64) float64 { return p.x0 + v*p.k }
func (p chartPen) Y(v float64) float64 { return p.y0 + v*p.k }

func (p chartPen) line(x1, y1, x2, y2, w float64, c rgb) {
	p.d.draw(c)
	p.d.f.SetLineWidth(w * p.k)
	p.d.f.Line(p.X(x1), p.Y(y1), p.X(x2), p.Y(y2))
}

func (p chartPen) rect(x, y, w, h, lw float64, fill, stroke rgb) {
	p.d.fill(fill)
	p.d.draw(stroke)
	p.d.f.SetLineWidth(lw * p.k)
	p.d.f.Rect(p.X(x), p.Y(y), w*p.k, h*p.k, "FD")
}

// label draws text with its baseline at (x, y); align is "C" or "L".
func (p chartPen) label(x, y float64, s string, sizeUnits float64, bold bool, c rgb, align string) {
	style := ""
	if bold {
		style = "B"
	}
	sizePt := sizeUnits * p.k / ptToMM
	p.d.font(style, sizePt)
	p.d.text(c)
	s = p.d.tr(s)
	w := p.d.f.GetStringWidth(s)
	px := p.X(x)
	if align == "C" {
		px -= w / 2
	}
	p.d.f.Text(px, p.Y(y), s)
}

func planetLabel(p engine.VargaHousePlanet) string {
	if p.IsRetrograde {
		return p.Abbr + "*"
	}
	return p.Abbr
}

var northHouseCoords = map[int][2]float64{
	1: {200, 95}, 2: {100, 48}, 3: {48, 100}, 4: {95, 200}, 5: {48, 300}, 6: {100, 352},
	7: {200, 305}, 8: {300, 352}, 9: {352, 300}, 10: {305, 200}, 11: {352, 100}, 12: {300, 48},
}

var southSignBoxes = map[int][2]int{
	12: {0, 0}, 1: {1, 0}, 2: {2, 0}, 3: {3, 0}, 4: {3, 1}, 5: {3, 2},
	6: {3, 3}, 7: {2, 3}, 8: {1, 3}, 9: {0, 3}, 10: {0, 2}, 11: {0, 1},
}

var eastGrid = map[int][2]float64{
	1: {200, 70}, 2: {95, 42}, 3: {42, 95}, 4: {70, 200}, 5: {42, 305}, 6: {95, 358},
	7: {200, 330}, 8: {305, 358}, 9: {358, 305}, 10: {330, 200}, 11: {358, 95}, 12: {305, 42},
}

func (d *doc) chart(c *engine.DivisionalChart, style string, x0, y0, size float64) {
	p := chartPen{d: d, x0: x0, y0: y0, k: size / 400}
	switch style {
	case "south":
		d.southChart(p, c)
	case "east":
		d.eastChart(p, c)
	default:
		d.northChart(p, c)
	}
}

func (d *doc) northChart(p chartPen, c *engine.DivisionalChart) {
	p.rect(10, 10, 380, 380, 2.2, colPage, colSlate)
	d.fill(colWhite)
	d.draw(colSlate)
	d.f.SetLineWidth(2 * p.k)
	d.f.Polygon([]fpdf.PointType{{X: p.X(200), Y: p.Y(10)}, {X: p.X(390), Y: p.Y(200)}, {X: p.X(200), Y: p.Y(390)}, {X: p.X(10), Y: p.Y(200)}}, "FD")
	p.line(10, 10, 390, 390, 1.6, colSlate)
	p.line(10, 390, 390, 10, 1.6, colSlate)
	p.label(200, 54, "Asc", 10, true, colSaffron, "C")
	for _, h := range c.Houses {
		xy := northHouseCoords[h.HouseNumber]
		cx, cy := xy[0], xy[1]
		p.label(cx, cy-14, itoa(h.SignNumber), 10, false, colSlate, "C")
		for idx, pl := range h.Planets {
			if idx >= 4 {
				break
			}
			p.label(cx, cy+float64(idx)*13, planetLabel(pl), 11, true, colInk, "C")
		}
		if len(h.Planets) > 4 {
			var extra []string
			for _, pl := range h.Planets[4:] {
				extra = append(extra, planetLabel(pl))
			}
			p.label(cx, cy+50, strings.Join(extra, " "), 9, false, colSaffron, "C")
		}
	}
}

func (d *doc) southChart(p chartPen, c *engine.DivisionalChart) {
	bySign := map[int]engine.VargaHouse{}
	for _, h := range c.Houses {
		bySign[h.SignNumber] = h
	}
	asc := c.Ascendant.SignNumber
	const cell = 95.0
	p.rect(10, 10, 380, 380, 2.2, colPage, colSlate)
	p.rect(105, 105, 190, 190, 1.6, colSoft, colSlate)
	p.label(200, 194, c.Code+" • "+c.Sanskrit, 14, true, colSaffron, "C")
	p.label(200, 214, "Asc: "+c.Ascendant.SignName, 10, false, colSlate, "C")
	for sign := 1; sign <= 12; sign++ {
		cr := southSignBoxes[sign]
		x, y := 10+float64(cr[0])*cell, 10+float64(cr[1])*cell
		fill := colWhite
		if sign == asc {
			fill = colAscCell
		}
		p.rect(x, y, cell, cell, 1.2, fill, colSlate)
		h := bySign[sign]
		lbl := h.SignAbbr
		if sign == asc {
			lbl += " (Asc)"
		}
		p.label(x+7, y+15, lbl, 9, false, colSlate, "L")
		for idx, pl := range h.Planets {
			if idx >= 5 {
				break
			}
			p.label(x+10+float64(idx%2)*42, y+34+float64(idx/2)*16, planetLabel(pl), 11, true, colInk, "L")
		}
	}
}

func (d *doc) eastChart(p chartPen, c *engine.DivisionalChart) {
	bySign := map[int]engine.VargaHouse{}
	for _, h := range c.Houses {
		bySign[h.SignNumber] = h
	}
	asc := c.Ascendant.SignNumber
	p.rect(10, 10, 380, 380, 2.2, colWhite, colSlate)
	for _, v := range []float64{136.6, 263.3} {
		p.line(v, 10, v, 390, 1.5, colSlate)
		p.line(10, v, 390, v, 1.5, colSlate)
	}
	p.line(10, 10, 136.6, 136.6, 1.2, colSlate)
	p.line(390, 10, 263.3, 136.6, 1.2, colSlate)
	p.line(10, 390, 136.6, 263.3, 1.2, colSlate)
	p.line(390, 390, 263.3, 263.3, 1.2, colSlate)
	p.label(200, 194, c.Code+" East Style", 14, true, colSaffron, "C")
	p.label(200, 214, "Asc: "+c.Ascendant.SignName, 10, false, colSlate, "C")
	for sign := 1; sign <= 12; sign++ {
		xy := eastGrid[sign]
		h := bySign[sign]
		lbl, col := h.SignAbbr, colSlate
		if sign == asc {
			lbl, col = lbl+"*", colSaffron
		}
		p.label(xy[0], xy[1]-10, lbl, 9, false, col, "C")
		var names []string
		for _, pl := range h.Planets {
			names = append(names, planetLabel(pl))
		}
		if len(names) > 0 {
			p.label(xy[0], xy[1]+7, strings.Join(names, " "), 10, true, colInk, "C")
		}
	}
}

func itoa(i int) string { return strconv.Itoa(i) }
