package pdf

import (
	"bytes"
	"fmt"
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
			f.CellFormat(contentW/2, 4, d.tr("Astra Vedic Jyotish Ledger — "+d.name), "", 0, "L", false, 0, "")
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
		f.CellFormat(contentW/2, 4, d.tr("Traditional Jyotish Siddhanta • Calculations: FreeAstroAPI"), "", 0, "L", false, 0, "")
		f.CellFormat(contentW/2, 4, fmt.Sprintf("Page %d of {nb}", f.PageNo()), "", 0, "R", false, 0, "")
	})

	d.newPage()
	d.cover(k)
	d.birthDetails(k)
	d.overview(k)
	d.primaryChart(k, "D1", "Page 4: D1 Rashi Chart (Primary Natal Blueprint)")
	d.navamsa(k)
	d.primaryChart(k, "D10", "Page 6: D10 Dashamsha Chart (Career & Authority)")
	d.planetaryPositions(k)
	d.houseAnalysis(k)
	d.nakshatras(k)
	d.mahadashas(k)
	d.antardashas(k)
	d.yogas(k)
	d.doshas(k)
	d.shadbala(k)
	d.ashtakavarga(k)
	d.transits(k)
	d.remainingVargas(k)
	d.interpretations(k)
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
	b, m := k.BirthDetails, k.Metadata
	d.f.SetY(marginT + 14)
	center := func(s string, sizePt float64, style string, c rgb) {
		d.font(style, sizePt)
		d.text(c)
		d.f.SetX(marginL)
		d.f.MultiCell(contentW, lineH(sizePt), d.tr(s), "", "C", false)
	}
	center("|| Om Shri Ganeshaya Namah ||", 11, "B", colSaffron)
	d.space(4)
	center("ASTRA VEDIC KUNDALI REPORT", 24, "B", colSlate)
	d.space(2)
	center("Authentic Parashari Janma Patrika", 11, "", colMuted)
	d.space(6)
	d.draw(colGold)
	d.f.SetLineWidth(1.5 * ptToMM)
	y := d.f.GetY()
	d.f.Line(pageW/2-contentW*0.3, y, pageW/2+contentW*0.3, y)
	d.space(8)

	place := strings.Join(nonEmpty(b.City, b.State, b.Country), ", ")
	rows := [][2]string{
		{"Subject Full Name:", b.FullName}, {"Date of Birth:", b.BirthDate}, {"Local Birth Time:", b.BirthTime},
		{"Place of Birth:", place}, {"Report Generated:", m.GeneratedDate}, {"Engine Version:", m.EngineVersion},
	}
	boxW := contentW * 0.88
	bx := marginL + (contentW-boxW)/2
	const pad = 5.0
	rowH := lineH(defaultSizePt) + 2.8
	h := float64(len(rows))*rowH + 2*pad
	y = d.f.GetY()
	d.fill(colWhite)
	d.draw(colBorder)
	d.f.SetLineWidth(0.8 * ptToMM)
	d.f.RoundedRect(bx, y, boxW, h, 2, "1234", "FD")
	labelW := 130 * ptToMM
	for i, r := range rows {
		ry := y + pad + float64(i)*rowH
		d.font("B", defaultSizePt)
		d.text(colInk)
		d.f.SetXY(bx+pad, ry)
		d.f.CellFormat(labelW, lineH(defaultSizePt), d.tr(r[0]), "", 0, "L", false, 0, "")
		d.font("", defaultSizePt)
		d.f.CellFormat(boxW-2*pad-labelW, lineH(defaultSizePt), d.tr(r[1]), "", 0, "L", false, 0, "")
	}
	d.f.SetY(y + h)
	d.space(8)
	d.heading2("Table of Contents")
	d.font("", defaultSizePt)
	d.text(colInk)
	for _, s := range d.toc {
		page := fmt.Sprint(s.page)
		d.f.SetX(marginL + 4)
		title := d.tr(s.title)
		tw := contentW - 4 - 12
		for d.f.GetStringWidth(title) > tw-4 && len(title) > 4 {
			title = title[:len(title)-4] + "..."
		}
		d.f.CellFormat(tw, lineH(defaultSizePt)+0.6, title, "", 0, "L", false, 0, "")
		d.f.CellFormat(12, lineH(defaultSizePt)+0.6, page, "", 1, "R", false, 0, "")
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
	d.heading1("Birth Details & Astronomical Configuration")
	rows := [][2]string{
		{"Full Name", b.FullName},
		{"Gender", gender},
		{"Local Birth Timestamp", tz.LocalIso},
		{"UTC Birth Timestamp", tz.UtcIso},
		{"Historical IANA Time Zone", fmt.Sprintf("%s (%s)", tz.TimezoneName, tz.UtcOffsetLabel)},
		{"Historical DST Status", dst},
		{"Birth Coordinates", fmt.Sprintf("%.4f° N/S, %.4f° E/W", b.Latitude, b.Longitude)},
	}
	if a.JulianDayUt != 0 {
		rows = append(rows, [2]string{"Julian Day (UT1 / TT)", fmt.Sprintf("%.6f / %.6f", a.JulianDayUt, a.JulianDayTt)})
	}
	ayan := a.AyanamsaLabel
	if a.AyanamsaDegrees != 0 {
		ayan = fmt.Sprintf("%s — %.6f°", a.AyanamsaLabel, a.AyanamsaDegrees)
	}
	rows = append(rows, [][2]string{
		{"Sidereal Ayanamsa", ayan},
		{"House Calculation System", b.HouseSystem},
		{"Lunar Node Convention", strings.ToUpper(b.NodeType) + " Rahu / Ketu"},
		{"Chart Display Format", strings.ToUpper(b.ChartStyle) + " Indian Style"},
		{"Report Language", b.Language},
		{"Record Reference ID", m.ID},
	}...)
	if m.Source != "" {
		rows = append(rows, [2]string{"Calculations", m.Source})
	}
	d.keyValue(180, rows)
	d.newPage()
}

func (d *doc) overview(k *engine.Kundali) {
	ov, an := k.Interpretations.Overview, k.Angles
	d.heading1("Horoscope Overview & Cardinal Angles")
	kv := [][2]string{
		{"Ascendant (Lagna)", ov.Lagna + " — Lord: " + an.Ascendant.SignLord},
		{"Descendant (7th Cusp)", fmt.Sprintf("%s (%s)", an.Descendant.SignName, an.Descendant.DegreeFormatted)},
	}
	if an.Midheaven != nil && an.ImumCoeli != nil {
		kv = append(kv,
			[2]string{"Midheaven (MC)", fmt.Sprintf("%s (%s)", an.Midheaven.SignName, an.Midheaven.DegreeFormatted)},
			[2]string{"Imum Coeli (IC)", fmt.Sprintf("%s (%s)", an.ImumCoeli.SignName, an.ImumCoeli.DegreeFormatted)})
	}
	kv = append(kv, [][2]string{
		{"Chandra Rashi (Moon)", ov.MoonSign},
		{"Surya Rashi (Sun)", ov.SunSign},
		{"Birth Nakshatra & Pada", ov.BirthNakshatra},
		{"Current Mahadasha", ov.CurrentMahadasha},
		{"Current Antardasha", ov.CurrentAntardasha},
		{"Birth Mahadasha Balance", k.VimshottariDasha.BirthMahadashaLord + ": " + k.VimshottariDasha.BirthBalanceFormatted},
	}...)
	if bp := k.BirthPanchang; bp != nil {
		kv = append(kv,
			[2]string{"Birth Tithi", strings.TrimSpace(bp.Paksha + " " + bp.Tithi)},
			[2]string{"Birth Yoga / Karana", bp.Yoga + " / " + bp.Karana},
			[2]string{"Weekday / Lunar Month", fmt.Sprintf("%s / %s (VS %d)", bp.Weekday, bp.LunarMonth, bp.VikramSamvat)})
	}
	d.keyValue(170, kv)
	d.space(6)
	d.heading2("Key Traditional Graha Summary")
	var rows [][]string
	for _, p := range k.Planets {
		if p.IsTraditional {
			rows = append(rows, []string{p.Name, p.SignName, p.DegreeFormatted, fmt.Sprintf("H%d", p.House),
				fmt.Sprintf("%s (%d)", p.Nakshatra.Name, p.Nakshatra.Pada), p.Dignity})
		}
	}
	d.table(tableSpec{widthsPt: []float64{75, 80, 75, 45, 95, 0}, header: []string{"Planet", "Sign", "Degree", "House", "Nakshatra", "Dignity"},
		headerBg: colSlate, headerPt: 8.5, bodyPt: defaultSizePt, padPt: 5, rows: rows})
	d.newPage()
}

func (d *doc) chartBlock(k *engine.Kundali, code string, widthPt float64) {
	size := widthPt * ptToMM
	d.ensure(size + 4)
	y := d.f.GetY()
	d.chart(k.DivisionalCharts.Get(code), k.BirthDetails.ChartStyle, marginL+(contentW-size)/2, y, size)
	d.f.SetY(y + size)
}

func (d *doc) primaryChart(k *engine.Kundali, code, title string) {
	c := k.DivisionalCharts.Get(code)
	if c == nil {
		return
	}
	d.heading1(title)
	d.para(fmt.Sprintf("%s — %s Ascendant: **%s (%s)**", c.Focus, code, c.Ascendant.SignName, c.Ascendant.DegreeFormatted), 9, colMuted)
	d.space(4)
	d.chartBlock(k, code, 255)
	d.space(4)
	var rows [][]string
	for _, p := range c.Placements {
		rows = append(rows, []string{p.Name, p.SignName, p.DegreeFormatted, fmt.Sprintf("H%d", p.House), p.Dignity})
	}
	d.table(tableSpec{widthsPt: []float64{65, 80, 75, 45, 0}, header: []string{"Planet", "Varga Sign", "Varga Deg", "House", "Dignity"},
		headerBg: colSaffron, headerPt: 8.5, bodyPt: defaultSizePt, padPt: 5, rows: rows})
	d.newPage()
}

func (d *doc) navamsa(k *engine.Kundali) {
	c := k.DivisionalCharts.Get("D9")
	if c == nil {
		return
	}
	d.heading1("Page 5: D9 Navamsa Chart & D1-to-D9 Relationships")
	d.para(fmt.Sprintf("D9 Ascendant: **%s (%s)** — Evaluates marriage, dharma, and inner planetary fruition.", c.Ascendant.SignName, c.Ascendant.DegreeFormatted), 9, colMuted)
	d.space(4)
	d.chartBlock(k, "D9", 245)
	d.space(4)
	var rows [][]string
	for _, p := range c.Placements {
		rows = append(rows, []string{p.Name, p.D1SignName, p.SignName, fmt.Sprintf("H%d", p.House), p.Dignity, p.D1ToD9Relation})
	}
	d.table(tableSpec{widthsPt: []float64{65, 70, 70, 40, 65, 0}, header: []string{"Planet", "D1 Sign", "D9 Sign", "House", "D9 Dignity", "D1–D9 Relationship"},
		headerBg: colSlate, headerPt: 8, bodyPt: defaultSizePt, padPt: 5, rows: rows})
	d.newPage()
}

func (d *doc) planetaryPositions(k *engine.Kundali) {
	d.heading1("All Planetary Positions (Traditional Grahas & Outer Planets)")
	var rows [][]string
	for _, p := range k.Planets {
		motion := p.MotionStatus
		if p.IsCombust {
			motion += " (C)"
		}
		rows = append(rows, []string{p.Name, f2(p.SiderealLongitude) + "°", p.SignName, p.DegreeFormatted, fmt.Sprintf("H%d", p.House),
			fmt.Sprintf("%s P%d", p.Nakshatra.Name, p.Nakshatra.Pada), motion, p.Dignity})
	}
	d.table(tableSpec{widthsPt: []float64{58, 60, 62, 65, 35, 75, 45, 0}, header: []string{"Body", "Sidereal°", "Sign", "Deg", "H", "Nakshatra", "Motion", "Dignity / Status"},
		headerBg: colSlate, headerPt: 7.5, bodyPt: 8.5, padPt: 4.5, rows: rows})
	d.space(3)
	d.para("(C) = Combust within classical solar orb. Outer planets (Uranus, Neptune, Pluto) are listed as supplementary astronomical points.", 8, colMuted)
	d.newPage()
}

func (d *doc) houseAnalysis(k *engine.Kundali) {
	d.heading1("House & House-Lord Analysis")
	var rows [][]string
	for _, h := range k.Houses {
		occ := "Unoccupied"
		if len(h.Planets) > 0 {
			occ = strings.Join(h.Planets, ", ")
		}
		rows = append(rows, []string{fmt.Sprintf("House %d", h.HouseNumber), fmt.Sprintf("%s (%s)", h.SignName, h.SanskritName), h.CuspDegreeFormatted, h.HouseLord, occ})
	}
	d.table(tableSpec{widthsPt: []float64{48, 85, 78, 70, 0}, header: []string{"House", "Zodiac Sign", "Cusp Degree", "House Lord", "Occupying Grahas"},
		headerBg: colSaffron, headerPt: 8.5, bodyPt: defaultSizePt, padPt: 6, rows: rows})
	d.newPage()
}

func (d *doc) nakshatras(k *engine.Kundali) {
	var moon engine.Planet
	for _, p := range k.Planets {
		if p.Name == "Moon" {
			moon = p
		}
	}
	n := moon.Nakshatra
	d.heading1("Nakshatra Analysis")
	d.heading2("Birth Star (Janma Nakshatra) Profile")
	d.box(colSoft, colGold, []string{
		fmt.Sprintf("**Moon Nakshatra:** %s (#%d of 27) — **Pada %d**", n.Name, n.Number, n.Pada),
		fmt.Sprintf("**Ruling Planet:** %s | **Deity:** %s | **Gana:** %s | **Symbol:** %s", n.Lord, n.Deity, n.Gana, n.Symbol),
		fmt.Sprintf("**Arc Span:** %.2f° to %.2f° (Moon at %.4f°, Navamsa Rashi: %s)", n.StartLongitude, n.EndLongitude, n.ExactLongitude, n.NavamsaRashi),
		"**Traditional Nature:** " + n.Nature,
	}, []float64{defaultSizePt, defaultSizePt, defaultSizePt, defaultSizePt}, []rgb{colInk, colInk, colInk, colInk})
	d.space(5)
	d.heading2("Planetary Nakshatra Placements")
	var rows [][]string
	for _, p := range k.Planets {
		if p.IsTraditional {
			pn := p.Nakshatra
			rows = append(rows, []string{p.Name, pn.Name, fmt.Sprint(pn.Pada), pn.Lord,
				fmt.Sprintf("%.1f°–%.1f°", pn.StartLongitude, pn.EndLongitude), pn.Gana + " / " + pn.Deity})
		}
	}
	d.table(tableSpec{widthsPt: []float64{65, 85, 35, 55, 85, 0}, header: []string{"Planet", "Nakshatra", "Pada", "Ruler", "Arc Range", "Gana & Deity"},
		headerBg: colSlate, headerPt: 8, bodyPt: defaultSizePt, padPt: 5, rows: rows})
	d.newPage()
}

func (d *doc) mahadashas(k *engine.Kundali) {
	ds := k.VimshottariDasha
	d.heading1("Vimshottari Mahadasha (120-Year Planetary Cycle)")
	d.para(fmt.Sprintf("Convention: %s. Birth balance in **%s**: **%s** (%.4f yrs).", ds.Convention, ds.BirthMahadashaLord, ds.BirthBalanceFormatted, ds.BirthBalanceYears), 9, colMuted)
	d.space(5)
	var rows [][]string
	for _, m := range ds.Mahadashas {
		status := "Scheduled"
		if m.IsCurrent {
			status = "ACTIVE NOW"
		} else if m.IsPartialBirthBalance {
			status = "Birth Balance"
		}
		rows = append(rows, []string{m.Lord, f2(m.Years) + " yrs", m.StartDate, m.EndDate, status})
	}
	d.table(tableSpec{widthsPt: []float64{80, 70, 85, 85, 0}, header: []string{"Mahadasha Lord", "Duration", "Start Date", "End Date", "Status"},
		headerBg: colSaffron, headerPt: 8.5, bodyPt: defaultSizePt, padPt: 6, rows: rows})
	d.newPage()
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
	d.heading1("Antardasha & Pratyantardasha Breakdown")
	d.heading2(fmt.Sprintf("Antardashas in Active %s Mahadasha", maha.Lord))
	var rows [][]string
	for _, a := range maha.Antardashas {
		rows = append(rows, []string{maha.Lord + " / " + a.Lord, f2(a.Years) + " yrs", a.StartDate, a.EndDate, activeMark(a.IsCurrent)})
	}
	d.table(tableSpec{widthsPt: []float64{120, 80, 90, 90, 0}, header: []string{"Period", "Years", "Start Date", "End Date", "Status"},
		headerBg: colSlate, headerPt: 8.5, bodyPt: defaultSizePt, padPt: 5, rows: rows})
	d.space(5)
	d.heading2(fmt.Sprintf("Pratyantardashas in Active %s / %s Antardasha", maha.Lord, antar.Lord))
	rows = nil
	for _, p := range antar.Pratyantardashas {
		rows = append(rows, []string{maha.Lord + " / " + antar.Lord + " / " + p.Lord, f1(p.Days) + " d", p.StartDate, p.EndDate, activeMark(p.IsCurrent)})
	}
	d.table(tableSpec{widthsPt: []float64{140, 70, 90, 90, 0}, header: []string{"Sub-Period", "Days", "Start Date", "End Date", "Status"},
		headerBg: colSaffron, headerPt: 8.5, bodyPt: defaultSizePt, padPt: 5, rows: rows})
	d.newPage()
}

func activeMark(b bool) string {
	if b {
		return "ACTIVE"
	}
	return "—"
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
	d.heading1(fmt.Sprintf("Classical Vedic Yoga Analysis (%d Active Combinations)", len(active)))
	var rows [][]string
	for _, y := range append(active, inactive...) {
		rows = append(rows, []string{y.Name, y.Strength, y.QualifyingConditions + "\n" + y.Interpretation})
	}
	d.table(tableSpec{widthsPt: []float64{125, 65, 0}, header: []string{"Yoga Name", "Strength", "Qualifying Conditions & Traditional Interpretation"},
		headerBg: colSlate, headerPt: 8.5, bodyPt: 9, padPt: 5.5, boldCols: map[int]bool{0: true}, rows: rows})
	d.newPage()
}

func (d *doc) doshas(k *engine.Kundali) {
	d.heading1("Dosha & Cancellation Analysis")
	d.para("Evaluated using multi-factor classical rules including sign, lordship, and aspect exceptions.", 9, colMuted)
	d.space(4)
	for _, ds := range k.Doshas {
		lines := []string{"**" + ds.Name + "**   —   Status: " + ds.Status, "**Rule:** " + ds.Rule, ds.Explanation}
		sizes := []float64{defaultSizePt, 8.5, 9}
		colors := []rgb{colSaffron, colMuted, colInk}
		if len(ds.ExceptionsFound) > 0 {
			lines = append(lines, "**Exceptions / Details:** "+strings.Join(ds.ExceptionsFound, "; "))
			sizes = append(sizes, 8.5)
			colors = append(colors, colSlate)
		}
		d.box(colWhite, colBorder, lines, sizes, colors)
		d.space(3)
	}
	d.newPage()
}

func (d *doc) shadbala(k *engine.Kundali) {
	d.heading1("Planetary Strength (Shadbala)")
	d.para(k.Shadbala.Methodology, 8.5, colMuted)
	d.space(4)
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
		header:   []string{"Planet", "Sthana", "Dig", "Kala", "Cheshta", "Naisarg", "Drik", "Total V.", "Rupas", "Ratio", "Threshold"},
		headerBg: colSlate, headerPt: 7.5, bodyPt: 8.5, padPt: 4, rows: rows})
	d.newPage()
}

func (d *doc) ashtakavarga(k *engine.Kundali) {
	a := k.Ashtakavarga
	d.heading1(fmt.Sprintf("Ashtakavarga Matrix (Total Sarvashtakavarga: %d Bindus)", a.TotalSarvashtakavargaBindus))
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
		headerBg: colSaffron, headerPt: 7.5, bodyPt: 8.5, padPt: 4, boldCols: map[int]bool{9: true}, rows: rows})
	d.newPage()
}

func (d *doc) transits(k *engine.Kundali) {
	t := k.Transits
	d.heading1("Planetary Transit Analysis (Gochar) — " + t.TransitDate)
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
		header:   []string{"Planet", "Transit Sign", "Degree", "H (Lagna)", "H (Moon)", "Nakshatra", "Natal Relation"},
		headerBg: colSlate, headerPt: 7.5, bodyPt: 8.5, padPt: 4.5, rows: rows})
	d.newPage()
}

func (d *doc) remainingVargas(k *engine.Kundali) {
	var codes []string
	for _, code := range []string{"D2", "D3", "D4", "D7", "D12", "D16", "D20", "D24", "D27", "D30", "D40", "D45", "D60"} {
		if k.DivisionalCharts.Get(code) != nil {
			codes = append(codes, code)
		}
	}
	d.heading1("Additional Divisional Charts (Vargas D2 – D60)")
	const gutter = 10 * ptToMM
	colW := (contentW - gutter) / 2
	const pad = 3.0
	chartSize := 175 * ptToMM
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
		if i == 2 || i == 6 {
			d.newPage()
		}
	}
	d.newPage()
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
	d.heading1("Life Area Interpretations (Traditional Jyotish Perspectives)")
	d.para(in.Disclaimer, 8.5, colMuted)
	d.space(4)
	for _, a := range in.LifeAreas {
		d.box(colWhite, colBorder, []string{"**" + a.Area + "**", "Factors: " + a.KeyFactors, a.Narrative},
			[]float64{defaultSizePt, 8, 9}, []rgb{colSlate, colSaffron, colInk})
		d.space(2.5)
	}
	d.newPage()
}

func (d *doc) methodology(k *engine.Kundali) {
	a, m := k.AstronomicalContext, k.Metadata
	d.heading1("Calculation Methodology & Glossary")
	d.heading2("Calculation Source & Conventions")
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
	d.heading2("Glossary of Vedic Astrology Terms")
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
