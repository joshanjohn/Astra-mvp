package pdf

import (
	"bytes"
	"fmt"
	"math"
	"strings"

	"github.com/go-pdf/fpdf"

	"github.com/joshanjohn/Astra-mvp/backend/internal/engine"
)

// Render builds the full multi-page report. It lays the document out twice:
// the first pass records which page each section lands on so the contents
// page can list real page numbers.
func Render(k *engine.Kundali) ([]byte, error) {
	first, err := layout(k, nil)
	if err != nil {
		return nil, err
	}
	final, err := layout(k, first.sections)
	if err != nil {
		return nil, err
	}
	var buf bytes.Buffer
	if err := final.f.Output(&buf); err != nil {
		return nil, err
	}
	return buf.Bytes(), nil
}

func layout(k *engine.Kundali, toc []sectionEntry) (*doc, error) {
	f := fpdf.New("P", "mm", "A4", "")
	f.SetMargins(marginL, marginT, marginR)
	f.SetAutoPageBreak(false, marginB)
	f.SetCompression(true)
	f.SetCreator("Astra Vedic Jyotish Engine", true)
	f.SetAuthor("Astra Vedic Jyotish Engine", true)
	f.SetTitle("Vedic Kundali Report - "+k.BirthDetails.FullName, true)
	f.AliasNbPages("{nb}")
	d := &doc{f: f, tr: translator(f), name: k.BirthDetails.FullName, gen: k.Metadata.GeneratedDate, toc: toc}

	f.SetHeaderFuncMode(func() {
		d.fill(colPage)
		f.Rect(0, 0, pageW, pageH, "F")
		if f.PageNo() > 1 {
			d.font("", 8)
			d.text(colMuted)
			f.SetXY(marginL, 8)
			f.CellFormat(contentW/2, 4, d.tr("Astra  ·  Vedic birth chart  ·  "+d.name), "", 0, "L", false, 0, "")
			f.CellFormat(contentW/2, 4, d.tr("Generated "+d.gen), "", 0, "R", false, 0, "")
			d.draw(colGold)
			f.SetLineWidth(0.5 * ptToMM)
			f.Line(marginL, 13, marginL+contentW, 13)
		}
		f.SetXY(marginL, marginT)
	}, false)
	f.SetFooterFunc(func() {
		if f.PageNo() <= 1 {
			return
		}
		y := pageH - 12
		d.draw(colRule)
		f.SetLineWidth(0.4 * ptToMM)
		f.Line(marginL, y, marginL+contentW, y)
		d.font("", 8)
		d.text(colMuted)
		f.SetXY(marginL, y+1.5)
		f.CellFormat(contentW/2, 4, d.tr("For guidance and reflection  ·  Calculated with FreeAstroAPI"), "", 0, "L", false, 0, "")
		f.CellFormat(contentW/2, 4, fmt.Sprintf("Page %d of {nb}", f.PageNo()), "", 0, "R", false, 0, "")
	})

	// Readable sections first, reference tables after.
	d.newPage()
	d.cover(k)
	d.contents()
	d.overview(k)
	d.interpretations(k)
	d.primaryChart(k, "D1", "Birth Chart (D1 Rashi)",
		"The main chart of your life: where each planet was at the moment you were born, by sign and house.")
	d.navamsa(k)
	d.primaryChart(k, "D10", "Career Chart (D10 Dashamsha)",
		"A divisional chart read for work, status and public life.")
	d.mahadashas(k)
	d.antardashas(k)
	d.yogas(k)
	d.doshas(k)
	d.newPage()
	d.planetaryPositions(k)
	d.gap()
	d.houseAnalysis(k)
	d.newPage()
	d.nakshatras(k)
	d.newPage()
	d.transits(k)
	d.newPage()
	d.shadbala(k)
	d.gap()
	d.ashtakavarga(k)
	d.newPage()
	d.remainingVargas(k)
	d.gap()
	d.birthDetails(k)
	d.newPage()
	d.methodology(k)
	if err := f.Error(); err != nil {
		return nil, err
	}
	return d, nil
}

// translator maps UTF-8 to the cp1252 encoding of the core fonts. Characters
// outside cp1252 (e.g. Devanagari) cannot be shown by core fonts and are
// replaced with "?".
func translator(f *fpdf.Fpdf) func(string) string {
	tr := f.UnicodeTranslatorFromDescriptor("cp1252")
	return func(s string) string {
		s = strings.NewReplacer("′", "'", "″", "\"", "×", "x").Replace(s)
		return tr(s)
	}
}

func f1(v float64) string { return fmt.Sprintf("%.1f", v) }
func f2(v float64) string { return fmt.Sprintf("%.2f", v) }

func (d *doc) cover(k *engine.Kundali) {
	b, ov := k.BirthDetails, k.Interpretations.Overview

	// Double gold frame with kumkum corner beads.
	d.draw(colGold)
	d.f.SetLineWidth(1.2 * ptToMM)
	d.f.Rect(9, 9, pageW-18, pageH-18, "D")
	d.f.SetLineWidth(0.4 * ptToMM)
	d.f.Rect(11.5, 11.5, pageW-23, pageH-23, "D")
	d.fill(colKumkum)
	for _, c := range [][2]float64{{11.5, 11.5}, {pageW - 11.5, 11.5}, {11.5, pageH - 11.5}, {pageW - 11.5, pageH - 11.5}} {
		d.f.Circle(c[0], c[1], 1.1, "F")
	}

	// Mandala: concentric rings, twelve spokes and bead ring, drawn as vectors.
	cx, cy := pageW/2, 74.0
	d.draw(colGold)
	for i, r := range []float64{30, 26.5, 14, 6} {
		d.f.SetLineWidth([]float64{1.1, 0.4, 0.6, 0.6}[i] * ptToMM)
		d.f.Circle(cx, cy, r, "D")
	}
	d.draw(colSaffron)
	d.f.SetLineWidth(0.5 * ptToMM)
	for i := 0; i < 12; i++ {
		a := float64(i) * math.Pi / 6
		d.f.Line(cx+14*math.Cos(a), cy+14*math.Sin(a), cx+26.5*math.Cos(a), cy+26.5*math.Sin(a))
	}
	d.fill(colKumkum)
	for i := 0; i < 36; i++ {
		a := float64(i) * math.Pi / 18
		d.f.Circle(cx+28.25*math.Cos(a), cy+28.25*math.Sin(a), 0.5, "F")
	}
	d.fill(colSaffron)
	d.f.Circle(cx, cy, 3.2, "F")

	center := func(s string, sizePt float64, serif bool, style string, c rgb) {
		if serif {
			d.serif(style, sizePt)
		} else {
			d.font(style, sizePt)
		}
		d.text(c)
		d.f.SetX(marginL)
		d.f.MultiCell(contentW, lineH(sizePt), d.tr(s), "", "C", false)
	}
	d.f.SetY(118)
	center("|| Om Shri Ganeshaya Namah ||", 10, false, "", colSaffron)
	d.space(5)
	center("Vedic Birth Chart", 34, true, "B", colSlate)
	d.space(1)
	center("Janma Kundali", 13, true, "I", colMuted)
	d.space(9)
	center("Prepared for", 9, false, "", colMuted)
	d.space(1)
	center(b.FullName, 22, true, "B", colSaffron)
	d.space(4)
	d.beads(pageW/2-23, d.f.GetY(), 46)
	d.space(10)

	// Key facts in two columns.
	place := strings.Join(nonEmpty(b.City, b.State, b.Country), ", ")
	facts := [][2]string{
		{"Born", b.BirthDate + " at " + b.BirthTime}, {"Place", place},
		{"Ascendant", ov.Lagna}, {"Moon sign", ov.MoonSign},
		{"Birth star", ov.BirthNakshatra}, {"Current dasha", ov.CurrentMahadasha},
	}
	colW := 78.0
	x0 := pageW/2 - colW - 4
	y0 := d.f.GetY()
	for i, kv := range facts {
		x := x0 + float64(i%2)*(colW+8)
		y := y0 + float64(i/2)*15
		d.font("", 8)
		d.text(colMuted)
		d.f.SetXY(x, y)
		d.f.CellFormat(colW, 4, d.tr(strings.ToUpper(kv[0])), "", 0, "L", false, 0, "")
		d.serif("", 12.5)
		d.text(colInk)
		d.f.SetXY(x, y+4.6)
		v := d.tr(kv[1])
		for d.f.GetStringWidth(v) > colW && len(v) > 4 {
			v = v[:len(v)-4] + "..."
		}
		d.f.CellFormat(colW, 6, v, "", 0, "L", false, 0, "")
	}

	d.f.SetY(pageH - 34)
	center("Astra  ·  Vedic astrology", 9, false, "B", colSlate)
	center("Prepared "+d.gen, 8, false, "", colMuted)
	d.newPage()
}

// contents lists the sections with dotted leaders; page numbers come from the first layout pass.
func (d *doc) contents() {
	d.serif("B", 20)
	d.text(colSlate)
	d.f.SetX(marginL)
	d.f.CellFormat(contentW, lineH(20), "Contents", "", 1, "L", false, 0, "")
	d.space(1.5)
	d.beads(marginL, d.f.GetY(), 46)
	d.space(8)
	rowH := 8.2
	for i, s := range d.toc {
		y := d.f.GetY()
		title := d.tr(s.title)
		page := fmt.Sprint(s.page)
		d.serif("", 12.5)
		d.text(colInk)
		tw := d.f.GetStringWidth(title)
		d.f.SetXY(marginL, y)
		d.f.CellFormat(tw+1, rowH, title, "", 0, "L", false, 0, "")
		d.font("B", 10)
		d.text(colSaffron)
		pw := d.f.GetStringWidth(page)
		d.f.SetXY(marginL+contentW-pw, y)
		d.f.CellFormat(pw, rowH, page, "", 0, "R", false, 0, "")
		// dotted leader
		d.fill(colRule)
		for x := marginL + tw + 3; x < marginL+contentW-pw-3; x += 1.6 {
			d.f.Circle(x, y+rowH*0.62, 0.18, "F")
		}
		d.f.SetY(y + rowH)
		if i == 1 {
			d.space(2) // the two plain-language sections, then the rest
		}
	}
	d.newPage()
}

func nonEmpty(vals ...string) []string {
	var out []string
	for _, v := range vals {
		if strings.TrimSpace(v) != "" {
			out = append(out, v)
		}
	}
	return out
}

func (d *doc) birthDetails(k *engine.Kundali) {
	b, tz, a, m := k.BirthDetails, k.TimezoneConversion, k.AstronomicalContext, k.Metadata
	gender := "Not specified"
	if b.Gender != nil && *b.Gender != "" {
		gender = *b.Gender
	}
	dst := "Standard Time (No DST)"
	if tz.IsDstActive {
		dst = fmt.Sprintf("Active (%d min)", tz.DstOffsetMinutes)
	}
	d.heading1("Birth Details and Settings", "The exact inputs and conventions used to calculate this chart.")
	rows := [][2]string{
		{"Full name", b.FullName},
		{"Gender", gender},
		{"Local birth time", tz.LocalIso},
		{"Birth time in UTC", tz.UtcIso},
		{"Time zone at birth", fmt.Sprintf("%s (%s)", tz.TimezoneName, tz.UtcOffsetLabel)},
		{"Daylight saving", dst},
		{"Coordinates", fmt.Sprintf("%.4f° N/S, %.4f° E/W", b.Latitude, b.Longitude)},
	}
	if a.JulianDayUt != 0 {
		rows = append(rows, [2]string{"Julian Day (UT1 / TT)", fmt.Sprintf("%.6f / %.6f", a.JulianDayUt, a.JulianDayTt)})
	}
	ayan := a.AyanamsaLabel
	if a.AyanamsaDegrees != 0 {
		ayan = fmt.Sprintf("%s — %.6f°", a.AyanamsaLabel, a.AyanamsaDegrees)
	}
	rows = append(rows, [][2]string{
		{"Ayanamsa", ayan},
		{"House system", houseSystemLabel(b.HouseSystem)},
		{"Rahu / Ketu", titleCase(b.NodeType) + " nodes"},
		{"Chart style", titleCase(b.ChartStyle) + " Indian"},
		{"Report language", b.Language},
		{"Reference", m.ID},
	}...)
	if m.Source != "" {
		rows = append(rows, [2]string{"Calculations", m.Source})
	}
	d.keyValue(150, rows)
}

func titleCase(s string) string {
	if s == "" {
		return s
	}
	return strings.ToUpper(s[:1]) + strings.ToLower(s[1:])
}

func houseSystemLabel(s string) string {
	switch s {
	case "wholeSign":
		return "Whole sign"
	case "placidus":
		return "Placidus"
	case "equal":
		return "Equal"
	}
	return s
}

func (d *doc) overview(k *engine.Kundali) {
	ov, an := k.Interpretations.Overview, k.Angles
	d.heading1("Your Chart at a Glance", "The handful of facts astrologers look at first: your rising sign, Moon sign, birth star and the planetary period you are in now.")
	kv := [][2]string{
		{"Ascendant (Lagna)", ov.Lagna + ", ruled by " + an.Ascendant.SignLord},
		{"Descendant (7th house)", fmt.Sprintf("%s (%s)", an.Descendant.SignName, an.Descendant.DegreeFormatted)},
	}
	if an.Midheaven != nil && an.ImumCoeli != nil {
		kv = append(kv,
			[2]string{"Midheaven (MC)", fmt.Sprintf("%s (%s)", an.Midheaven.SignName, an.Midheaven.DegreeFormatted)},
			[2]string{"Imum Coeli (IC)", fmt.Sprintf("%s (%s)", an.ImumCoeli.SignName, an.ImumCoeli.DegreeFormatted)})
	}
	kv = append(kv, [][2]string{
		{"Moon sign (Rashi)", ov.MoonSign},
		{"Sun sign", ov.SunSign},
		{"Birth star (Nakshatra)", ov.BirthNakshatra},
		{"Current dasha", ov.CurrentMahadasha},
		{"Current sub-period", ov.CurrentAntardasha},
		{"Dasha balance at birth", k.VimshottariDasha.BirthMahadashaLord + ": " + k.VimshottariDasha.BirthBalanceFormatted},
	}...)
	if bp := k.BirthPanchang; bp != nil {
		kv = append(kv,
			[2]string{"Lunar day (Tithi)", strings.TrimSpace(bp.Paksha + " " + bp.Tithi)},
			[2]string{"Yoga / Karana", bp.Yoga + " / " + bp.Karana},
			[2]string{"Weekday / lunar month", fmt.Sprintf("%s / %s (VS %d)", bp.Weekday, bp.LunarMonth, bp.VikramSamvat)})
	}
	d.keyValue(150, kv)
	d.gap()
}

func (d *doc) chartBlock(k *engine.Kundali, code string, widthPt float64) {
	size := widthPt * ptToMM
	d.ensure(size + 4)
	y := d.f.GetY()
	d.chart(k.DivisionalCharts.Get(code), k.BirthDetails.ChartStyle, marginL+(contentW-size)/2, y, size)
	d.f.SetY(y + size)
}

func (d *doc) primaryChart(k *engine.Kundali, code, title, intro string) {
	c := k.DivisionalCharts.Get(code)
	if c == nil {
		return
	}
	d.newPage()
	d.heading1(title, intro)
	d.para(fmt.Sprintf("Ascendant in this chart: **%s (%s)**", c.Ascendant.SignName, c.Ascendant.DegreeFormatted), 9.5, colInk)
	d.space(5)
	d.chartBlock(k, code, 290)
	d.space(6)
	var rows [][]string
	for _, p := range c.Placements {
		rows = append(rows, []string{p.Name, p.SignName, p.DegreeFormatted, fmt.Sprintf("H%d", p.House), p.Dignity})
	}
	d.table(tableSpec{widthsPt: []float64{65, 80, 75, 45, 0}, header: []string{"Planet", "Sign", "Degree", "House", "Dignity"},
		headerPt: 8.5, bodyPt: defaultSizePt, padPt: 5, rows: rows})
}

func (d *doc) navamsa(k *engine.Kundali) {
	c := k.DivisionalCharts.Get("D9")
	if c == nil {
		return
	}
	d.newPage()
	d.heading1("Navamsa (D9): Marriage and Inner Strength",
		"Read alongside the birth chart for marriage, partnership and how well each planet delivers its promise.")
	d.para(fmt.Sprintf("Ascendant in this chart: **%s (%s)**", c.Ascendant.SignName, c.Ascendant.DegreeFormatted), 9.5, colInk)
	d.space(5)
	d.chartBlock(k, "D9", 270)
	d.space(6)
	var rows [][]string
	for _, p := range c.Placements {
		rows = append(rows, []string{p.Name, p.D1SignName, p.SignName, fmt.Sprintf("H%d", p.House), p.Dignity, p.D1ToD9Relation})
	}
	d.table(tableSpec{widthsPt: []float64{60, 68, 68, 42, 66, 0}, header: []string{"Planet", "Birth chart", "Navamsa", "House", "Dignity", "Shift from birth chart"},
		headerPt: 8, bodyPt: 9, padPt: 5, rows: rows})
}

func (d *doc) planetaryPositions(k *engine.Kundali) {
	d.heading1("Planet Positions", "Every planet's sign, degree, house and birth star, with whether it was moving backwards (retrograde).")
	var rows [][]string
	for _, p := range k.Planets {
		motion := p.MotionStatus
		if p.IsCombust {
			motion += " (C)"
		}
		rows = append(rows, []string{p.Name, p.SignName, p.DegreeFormatted, fmt.Sprint(p.House),
			fmt.Sprintf("%s %d", p.Nakshatra.Name, p.Nakshatra.Pada), motion, p.Dignity})
	}
	d.table(tableSpec{widthsPt: []float64{55, 62, 68, 34, 95, 68, 0}, header: []string{"Planet", "Sign", "Degree", "House", "Nakshatra, pada", "Motion", "Dignity"},
		headerPt: 8, bodyPt: 8.8, padPt: 4.5, boldCols: map[int]bool{0: true}, rows: rows})
	d.space(2.5)
	d.para("(C) = combust: too close to the Sun to act at full strength. Uranus, Neptune and Pluto are listed for reference only.", 8, colMuted)
}

func (d *doc) houseAnalysis(k *engine.Kundali) {
	d.heading1("Houses and Their Lords", "Each house covers an area of life. Its sign, the planet that rules it and the planets inside it shape that area.")
	showCusp := false
	for _, h := range k.Houses {
		if math.Mod(h.CuspLongitude, 30) > 0.01 {
			showCusp = true
		}
	}
	var rows [][]string
	for _, h := range k.Houses {
		occ := "–"
		if len(h.Planets) > 0 {
			occ = strings.Join(h.Planets, ", ")
		}
		row := []string{fmt.Sprint(h.HouseNumber), fmt.Sprintf("%s (%s)", h.SignName, h.SanskritName)}
		if showCusp {
			row = append(row, h.CuspDegreeFormatted)
		}
		rows = append(rows, append(row, h.HouseLord, occ))
	}
	spec := tableSpec{widthsPt: []float64{40, 120, 75, 0}, header: []string{"House", "Sign", "Lord", "Planets in it"},
		headerPt: 8.5, bodyPt: defaultSizePt, padPt: 5, rows: rows}
	if showCusp {
		spec.widthsPt = []float64{40, 110, 72, 68, 0}
		spec.header = []string{"House", "Sign", "Cusp", "Lord", "Planets in it"}
	}
	d.table(spec)
}

func (d *doc) nakshatras(k *engine.Kundali) {
	var moon engine.Planet
	for _, p := range k.Planets {
		if p.Name == "Moon" {
			moon = p
		}
	}
	n := moon.Nakshatra
	d.heading1("Birth Star (Nakshatra)", "The Moon's nakshatra at birth sets your dasha sequence and is read for temperament.")
	d.box(colSoft, colGold, []string{
		fmt.Sprintf("**Moon Nakshatra:** %s (#%d of 27) — **Pada %d**", n.Name, n.Number, n.Pada),
		fmt.Sprintf("**Ruling Planet:** %s | **Deity:** %s | **Gana:** %s | **Symbol:** %s", n.Lord, n.Deity, n.Gana, n.Symbol),
		fmt.Sprintf("**Arc Span:** %.2f° to %.2f° (Moon at %.4f°, Navamsa Rashi: %s)", n.StartLongitude, n.EndLongitude, n.ExactLongitude, n.NavamsaRashi),
		"**Traditional Nature:** " + n.Nature,
	}, []float64{defaultSizePt, defaultSizePt, defaultSizePt, defaultSizePt}, []rgb{colInk, colInk, colInk, colInk})
	d.space(5)
	d.heading2("Every planet's nakshatra")
	var rows [][]string
	for _, p := range k.Planets {
		if p.IsTraditional {
			pn := p.Nakshatra
			rows = append(rows, []string{p.Name, pn.Name, fmt.Sprint(pn.Pada), pn.Lord,
				fmt.Sprintf("%.1f°–%.1f°", pn.StartLongitude, pn.EndLongitude), pn.Gana + " / " + pn.Deity})
		}
	}
	d.table(tableSpec{widthsPt: []float64{60, 92, 32, 55, 82, 0}, header: []string{"Planet", "Nakshatra", "Pada", "Ruler", "Span", "Gana / deity"},
		headerPt: 8, bodyPt: 9, padPt: 5, rows: rows})
}

func (d *doc) mahadashas(k *engine.Kundali) {
	ds := k.VimshottariDasha
	d.newPage()
	d.heading1("Life Periods (Vimshottari Dasha)",
		"Your life runs through a fixed sequence of planetary periods. The planet ruling each period colours those years.")
	d.para(fmt.Sprintf("You were born with **%s** of the **%s** period remaining.", ds.BirthBalanceFormatted, ds.BirthMahadashaLord), 9.5, colInk)
	d.space(4)
	var rows [][]string
	for _, m := range ds.Mahadashas {
		status := ""
		if m.IsCurrent {
			status = "Now"
		} else if m.IsPartialBirthBalance {
			status = "At birth"
		}
		rows = append(rows, []string{m.Lord, f1(m.Years) + " years", m.StartDate, m.EndDate, status})
	}
	d.table(tableSpec{widthsPt: []float64{80, 70, 85, 85, 0}, header: []string{"Period of", "Length", "Starts", "Ends", ""},
		headerPt: 8.5, bodyPt: defaultSizePt, padPt: 5.5, rows: rows,
		highlight: func(i int) bool { return ds.Mahadashas[i].IsCurrent }})
}

func (d *doc) antardashas(k *engine.Kundali) {
	ds := k.VimshottariDasha
	if len(ds.Mahadashas) == 0 {
		return
	}
	maha := ds.Mahadashas[0]
	for _, m := range ds.Mahadashas {
		if m.IsCurrent {
			maha = m
			break
		}
	}
	if len(maha.Antardashas) == 0 {
		return
	}
	antar := maha.Antardashas[0]
	for _, a := range maha.Antardashas {
		if a.IsCurrent {
			antar = a
			break
		}
	}
	d.gap()
	d.heading1("Current Sub-periods", fmt.Sprintf("Inside the %s period, shorter sub-periods (antardashas) fine-tune the timing.", maha.Lord))
	d.heading2(fmt.Sprintf("Sub-periods of %s", maha.Lord))
	var rows [][]string
	for _, a := range maha.Antardashas {
		rows = append(rows, []string{maha.Lord + " / " + a.Lord, f1(a.Years) + " years", a.StartDate, a.EndDate, activeMark(a.IsCurrent)})
	}
	d.table(tableSpec{widthsPt: []float64{120, 80, 90, 90, 0}, header: []string{"Sub-period", "Length", "Starts", "Ends", ""},
		headerPt: 8.5, bodyPt: defaultSizePt, padPt: 5, rows: rows,
		highlight: func(i int) bool { return maha.Antardashas[i].IsCurrent }})
	d.space(4)
	d.heading2(fmt.Sprintf("Smaller periods within %s / %s", maha.Lord, antar.Lord))
	rows = nil
	for _, p := range antar.Pratyantardashas {
		rows = append(rows, []string{maha.Lord + " / " + antar.Lord + " / " + p.Lord, fmt.Sprintf("%.0f days", p.Days), p.StartDate, p.EndDate, activeMark(p.IsCurrent)})
	}
	d.table(tableSpec{widthsPt: []float64{140, 70, 90, 90, 0}, header: []string{"Period", "Length", "Starts", "Ends", ""},
		headerPt: 8.5, bodyPt: defaultSizePt, padPt: 5, rows: rows,
		highlight: func(i int) bool { return antar.Pratyantardashas[i].IsCurrent }})
}

func activeMark(b bool) string {
	if b {
		return "Now"
	}
	return ""
}

func (d *doc) yogas(k *engine.Kundali) {
	var active, inactive []engine.Yoga
	for _, y := range k.Yogas {
		if y.Present {
			active = append(active, y)
		} else {
			inactive = append(inactive, y)
		}
	}
	d.newPage()
	d.heading1("Yogas in Your Chart", fmt.Sprintf("Yogas are planet combinations with a traditional meaning. %d were found in your chart.", len(active)))
	var rows [][]string
	for _, y := range active {
		rows = append(rows, []string{y.Name, y.Strength, y.Interpretation + "\n" + y.QualifyingConditions})
	}
	if len(rows) > 0 {
		d.table(tableSpec{widthsPt: []float64{120, 55, 0}, header: []string{"Yoga", "Strength", "What it means, and why it applies"},
			headerPt: 8.5, bodyPt: 8.8, padPt: 5.5, boldCols: map[int]bool{0: true}, rows: rows})
	}
	if len(inactive) > 0 {
		names := make([]string, len(inactive))
		for i, y := range inactive {
			names[i] = y.Name
		}
		d.space(3)
		d.para("**Also checked, not present:** "+strings.Join(names, ", ")+".", 8.5, colMuted)
	}
}

func (d *doc) doshas(k *engine.Kundali) {
	d.gap()
	d.heading1("Doshas", "Traditional afflictions, each checked against its rule and the classical exceptions that cancel it.")
	for _, ds := range k.Doshas {
		lines := []string{"**" + ds.Name + ":** " + ds.Status, ds.Explanation, "**Rule:** " + ds.Rule}
		sizes := []float64{10, 9.2, 8.2}
		colors := []rgb{colSaffron, colInk, colMuted}
		if len(ds.ExceptionsFound) > 0 {
			lines = append(lines, "**Exceptions / Details:** "+strings.Join(ds.ExceptionsFound, "; "))
			sizes = append(sizes, 8.5)
			colors = append(colors, colSlate)
		}
		d.box(colWhite, colBorder, lines, sizes, colors)
		d.space(3)
	}
}

func (d *doc) shadbala(k *engine.Kundali) {
	d.heading1("Planet Strength (Shadbala)", "Six measures of each planet's strength, in rupas. A planet above its required minimum can deliver its results fully.")
	var rows [][]string
	for _, p := range k.Shadbala.Planets {
		th := "Below"
		if p.MeetsThreshold {
			th = "Meets"
		}
		rows = append(rows, []string{p.Planet, f1(p.SthanaBala), f1(p.DigBala), f1(p.KalaBala), f1(p.CheshtaBala), f1(p.NaisargikaBala),
			f1(p.DrikBala), f1(p.TotalVirupas), f2(p.TotalRupas), f2(p.Ratio), fmt.Sprintf("%s (%v)", th, p.RequiredRupas)})
	}
	d.table(tableSpec{widthsPt: []float64{52, 42, 38, 40, 42, 42, 38, 45, 42, 42, 0},
		header:   []string{"Planet", "Sthana", "Dig", "Kala", "Cheshta", "Naisarg.", "Drik", "Virupas", "Rupas", "Ratio", "Needs"},
		headerPt: 7.5, bodyPt: 8.5, padPt: 4, boldCols: map[int]bool{0: true}, rows: rows})
	d.space(2.5)
	d.para(k.Shadbala.Methodology, 7.8, colMuted)
}

func (d *doc) ashtakavarga(k *engine.Kundali) {
	a := k.Ashtakavarga
	d.heading1("Sign Strength (Ashtakavarga)", fmt.Sprintf("Points (bindus) each planet gives each sign; the SAV column totals them. Signs with 28 or more support what passes through them. Total: %d.", a.TotalSarvashtakavargaBindus))
	order := []string{"Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"}
	var rows [][]string
	for _, s := range a.SignSummary {
		row := []string{s.SignName, fmt.Sprintf("H%d", s.HouseNumber)}
		for _, pl := range order {
			row = append(row, fmt.Sprint(a.Bhinnashtakavarga.Values[pl][s.SignNumber-1]))
		}
		row = append(row, fmt.Sprint(s.Sarvashtakavarga), s.StrengthLabel)
		rows = append(rows, row)
	}
	d.table(tableSpec{widthsPt: []float64{58, 48, 30, 30, 30, 30, 30, 30, 30, 36, 0},
		header:   []string{"Sign", "House", "Su", "Mo", "Ma", "Me", "Ju", "Ve", "Sa", "SAV", "Strength"},
		headerPt: 7.5, bodyPt: 8.5, padPt: 4, boldCols: map[int]bool{9: true}, rows: rows})
}

func (d *doc) transits(k *engine.Kundali) {
	t := k.Transits
	d.heading1("Transits on "+t.TransitDate, "Where the planets are now, counted from your ascendant and your Moon (Gochar).")
	d.box(colSoft, colGold, []string{
		"**Sade Sati Status:** " + t.SadeSati.Phase, t.SadeSati.Description,
		"**Saturn:** " + t.KeyHighlights.Saturn, "**Jupiter:** " + t.KeyHighlights.Jupiter, "**Rahu/Ketu:** " + t.KeyHighlights.RahuKetu,
	}, []float64{9, 9, 9, 9, 9}, []rgb{colInk, colInk, colInk, colInk, colInk})
	d.space(4)
	var rows [][]string
	for _, p := range t.Planets {
		rows = append(rows, []string{p.Name, p.SignName, p.DegreeFormatted, fmt.Sprintf("H%d", p.HouseFromLagna), fmt.Sprintf("H%d", p.HouseFromMoon), p.NakshatraName, p.RelationToNatal})
	}
	d.table(tableSpec{widthsPt: []float64{62, 72, 68, 48, 48, 75, 0},
		header:   []string{"Planet", "Sign now", "Degree", "From Lagna", "From Moon", "Nakshatra", "Against birth chart"},
		headerPt: 7.5, bodyPt: 8.5, padPt: 4.5, boldCols: map[int]bool{0: true}, rows: rows})
}

func (d *doc) remainingVargas(k *engine.Kundali) {
	var codes []string
	for _, code := range []string{"D2", "D3", "D4", "D5", "D7", "D12", "D16", "D20", "D24", "D27", "D30", "D40", "D45", "D60"} {
		if k.DivisionalCharts.Get(code) != nil {
			codes = append(codes, code)
		}
	}
	d.heading1("Other Divisional Charts (D2 to D60)", "Each divisional chart is read for one area of life. Astrologers use them to confirm what the birth chart shows.")
	const gutter = 10 * ptToMM
	colW := (contentW - gutter) / 2
	const pad = 3.0
	chartSize := 200 * ptToMM
	for i := 0; i < len(codes); i += 2 {
		pair := codes[i:min(i+2, len(codes))]
		// Measure both cards so they share a height.
		cardH := 0.0
		for _, code := range pair {
			c := k.DivisionalCharts.Get(code)
			h := 2*pad + lineH(9) + d.paraHeight(colW-2*pad, c.Focus+" | Asc: "+c.Ascendant.SignName, 8) + chartSize + 2 + d.paraHeight(colW-2*pad, vargaSummary(c), 7.8)
			cardH = max(cardH, h)
		}
		d.ensure(cardH)
		y := d.f.GetY()
		for j, code := range pair {
			c := k.DivisionalCharts.Get(code)
			x := marginL + float64(j)*(colW+gutter)
			d.fill(colWhite)
			d.draw(colBorder)
			d.f.SetLineWidth(0.5 * ptToMM)
			d.f.RoundedRect(x, y, colW, cardH, 1.8, "1234", "FD")
			d.f.SetY(y + pad)
			d.paraAt(x+pad, colW-2*pad, "**"+code+" — "+c.Name+"**", 9, colSaffron)
			d.paraAt(x+pad, colW-2*pad, c.Focus+" | Asc: "+c.Ascendant.SignName, 8, colMuted)
			cy := d.f.GetY()
			d.chart(c, k.BirthDetails.ChartStyle, x+(colW-chartSize)/2, cy, chartSize)
			d.f.SetY(cy + chartSize + 2)
			d.paraAt(x+pad, colW-2*pad, vargaSummary(c), 7.8, colInk)
		}
		d.f.SetY(y + cardH)
		d.space(4)
		if (i == 2 || i == 6) && i+2 < len(codes) {
			d.newPage()
		}
	}
}

func vargaSummary(c *engine.DivisionalChart) string {
	parts := make([]string, 0, len(c.Placements))
	for _, p := range c.Placements {
		parts = append(parts, fmt.Sprintf("%s: %s(H%d)", p.Abbr, p.SignAbbr, p.House))
	}
	return strings.Join(parts, ", ")
}

func (d *doc) interpretations(k *engine.Kundali) {
	in := k.Interpretations
	d.newPage()
	d.heading1("What Your Chart Says", "A plain-language reading of each area of life, with the chart factors behind it.")
	for _, a := range in.LifeAreas {
		d.box(colWhite, colBorder, []string{"**" + a.Area + "**", a.Narrative, "Based on: " + a.KeyFactors},
			[]float64{11, 9.6, 8}, []rgb{colSlate, colInk, colMuted})
		d.space(3)
	}
	d.space(2)
	d.para(in.Disclaimer, 8, colMuted)
}

func (d *doc) methodology(k *engine.Kundali) {
	a, m := k.AstronomicalContext, k.Metadata
	d.heading1("How This Report Was Made")
	d.heading2("Calculations")
	source := m.Source
	if source == "" {
		source = "Astra's earlier in-house engine (NASA JPL DE440s)"
	}
	sidereal := "**Sidereal Reference:** " + a.AyanamsaLabel + " ayanamsa."
	if a.AyanamsaDegrees != 0 {
		sidereal = fmt.Sprintf("**Sidereal Reference:** %s (%.6f°).", a.AyanamsaLabel, a.AyanamsaDegrees)
	}
	bullets := []string{
		"**Calculations:** " + source + " — planetary positions, houses, divisional charts, Vimshottari Dasha, yogas, doshas, Shadbala, Ashtakavarga and Panchang.",
		sidereal,
		"**Time & DST Resolution:** IANA Time Zone Database historical rules (embedded tzdata), with the zone chosen from the IANA zone.tab for the birthplace's country.",
		"**Engine Version:** " + m.EngineVersion,
	}
	for _, b := range bullets {
		d.para("•  "+b, defaultSizePt, colInk)
		d.space(1)
	}
	d.heading2("Glossary")
	glossary := []string{
		"**Lagna (Ascendant):** The eastern horizon zodiac degree rising at birth for the exact geographic coordinates.",
		"**Rashi:** One of the 12 sidereal 30° zodiac divisions starting from Mesha (Aries).",
		"**Nakshatra & Pada:** The 27 lunar mansions (13°20' each) subdivided into 4 Padas (3°20' each).",
		"**Varga (Divisional Chart):** Classical harmonic subdivisions (D2–D60) revealing focused life domains.",
		"**Vimshottari Dasha:** Traditional 120-year planetary timeline initiated from the Moon's birth Nakshatra.",
		"**Ashtakavarga:** Eight-fold benefic point matrix (Bindus) evaluating sign and house support.",
		"**Gochar:** Current planetary transits evaluated relative to natal Lagna and Chandra Rashi.",
	}
	for _, g := range glossary {
		d.para("•  "+g, defaultSizePt, colInk)
		d.space(1)
	}
}
