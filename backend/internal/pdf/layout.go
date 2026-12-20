// Package pdf renders the Kundali report as an A4 PDF with go-pdf/fpdf (MIT)
// and the PDF core fonts, so no font files need to be shipped.
package pdf

import (
	"strconv"
	"strings"

	"github.com/go-pdf/fpdf"
)

const (
	pageW, pageH   = 210.0, 297.0
	marginL        = 16.0
	marginR        = 16.0
	marginT        = 18.0
	marginB        = 18.0
	contentW       = pageW - marginL - marginR
	ptToMM         = 25.4 / 72.0
	fontFamily     = "Helvetica"
	headFamily     = "Times" // serif headings, echoing the site's Cormorant/Crimson
	defaultSizePt  = 9.5
	lineHeightMult = 1.38
)

type rgb struct{ r, g, b int }

func hex(s string) rgb {
	v, _ := strconv.ParseUint(strings.TrimPrefix(s, "#"), 16, 32)
	return rgb{int(v >> 16 & 0xff), int(v >> 8 & 0xff), int(v & 0xff)}
}

var (
	colPage    = hex("#fcf9f4")
	colInk     = hex("#1c1c19")
	colMuted   = hex("#564337")
	colSaffron = hex("#944600")
	colSlate   = hex("#4a607a")
	colGold    = hex("#D4AF37")
	colBorder  = hex("#E6DFD3")
	colSoft    = hex("#f6f3ee")
	colWhite   = hex("#ffffff")
	colAscCell = hex("#ffdbc7")
	colRule    = hex("#ddc1b2")
	colHeadBg  = hex("#efe6d2") // table header: warm sand, ink text
	colZebra   = hex("#f8f4ec")
	colCurrent = hex("#fde9d9") // the row that is "now"
	colKumkum  = hex("#8B261D")
)

type doc struct {
	f        *fpdf.Fpdf
	tr       func(string) string
	name     string
	gen      string
	sections []sectionEntry
	toc      []sectionEntry // page numbers from the first pass
}

type sectionEntry struct {
	title string
	page  int
}

func (d *doc) text(c rgb) { d.f.SetTextColor(c.r, c.g, c.b) }
func (d *doc) fill(c rgb) { d.f.SetFillColor(c.r, c.g, c.b) }
func (d *doc) draw(c rgb) { d.f.SetDrawColor(c.r, c.g, c.b) }
func (d *doc) font(style string, sizePt float64) {
	d.f.SetFont(fontFamily, style, sizePt)
}
func (d *doc) serif(style string, sizePt float64) {
	d.f.SetFont(headFamily, style, sizePt)
}

// beads draws the small kumkum bead-and-rule ornament used under headings.
func (d *doc) beads(x, y, w float64) {
	d.draw(colGold)
	d.f.SetLineWidth(0.5 * ptToMM)
	d.f.Line(x, y, x+w, y)
	d.fill(colKumkum)
	for bx := x + 2; bx <= x+w-1; bx += 4.2 {
		d.f.Circle(bx, y, 0.55, "F")
	}
}

func lineH(sizePt float64) float64 { return sizePt * ptToMM * lineHeightMult }

func (d *doc) newPage() {
	d.f.AddPage()
}

// space adds vertical space, breaking the page if needed.
func (d *doc) space(mm float64) {
	if d.f.GetY()+mm > pageH-marginB {
		d.newPage()
		return
	}
	d.f.SetY(d.f.GetY() + mm)
}

func (d *doc) ensure(mm float64) {
	if d.f.GetY()+mm > pageH-marginB {
		d.newPage()
	}
}

// heading1 starts a report section and records it for the contents page.
// An optional intro says, in plain words, what the section is for.
func (d *doc) heading1(title string, intro ...string) {
	d.ensure(48)
	d.sections = append(d.sections, sectionEntry{title, d.f.PageNo()})
	d.f.Bookmark(d.tr(title), 0, -1)
	d.serif("B", 20)
	d.text(colSlate)
	d.f.SetX(marginL)
	d.f.MultiCell(contentW, lineH(20)*0.95, d.tr(title), "", "L", false)
	d.space(1.5)
	d.beads(marginL, d.f.GetY(), 46)
	d.space(4.5)
	for _, p := range intro {
		if p != "" {
			d.paraAt(marginL, contentW*0.86, p, 10, colMuted)
		}
	}
	if len(intro) > 0 {
		d.space(3)
	}
}

func (d *doc) heading2(title string) {
	d.ensure(24)
	d.space(3)
	d.serif("B", 13.5)
	d.text(colSaffron)
	d.f.SetX(marginL)
	d.f.MultiCell(contentW, lineH(13.5), d.tr(title), "", "L", false)
	d.space(1.5)
}

// gap separates two sections that share a page.
func (d *doc) gap() { d.space(9) }

// para writes a wrapped paragraph. Segments alternate plain/bold when the
// text contains **markers**.
func (d *doc) para(s string, sizePt float64, c rgb) {
	d.paraAt(marginL, contentW, s, sizePt, c)
}

func (d *doc) paraAt(x, w float64, s string, sizePt float64, c rgb) {
	d.text(c)
	h := lineH(sizePt)
	d.f.SetLeftMargin(x)
	d.f.SetRightMargin(pageW - x - w)
	d.f.SetX(x)
	parts := strings.Split(s, "**")
	for i, part := range parts {
		if part == "" {
			continue
		}
		if i%2 == 1 {
			d.font("B", sizePt)
		} else {
			d.font("", sizePt)
		}
		d.f.Write(h, d.tr(part))
	}
	d.f.Ln(h)
	d.f.SetLeftMargin(marginL)
	d.f.SetRightMargin(marginR)
}

// paraHeight estimates the height para would use.
func (d *doc) paraHeight(w float64, s string, sizePt float64) float64 {
	d.font("", sizePt)
	plain := strings.ReplaceAll(s, "**", "")
	n := 0
	for _, line := range strings.Split(plain, "\n") {
		n += len(d.wrap(d.tr(line), w))
		if line == "" {
			n++
		}
	}
	// bold glyphs are wider; allow a little slack
	return float64(n)*lineH(sizePt) + lineH(sizePt)*0.4
}

// box draws a rounded panel containing paragraphs.
func (d *doc) box(bg, border rgb, lines []string, sizes []float64, colors []rgb) {
	const pad = 3.5
	inner := contentW - 2*pad
	total := 0.0
	for i, l := range lines {
		total += d.paraHeight(inner, l, sizes[i])
	}
	total += 2 * pad
	d.ensure(total)
	y := d.f.GetY()
	d.fill(bg)
	d.draw(border)
	d.f.SetLineWidth(0.6 * ptToMM)
	d.f.RoundedRect(marginL, y, contentW, total, 1.8, "1234", "FD")
	d.fill(colGold)
	d.f.Rect(marginL, y+1.2, 0.9, total-2.4, "F")
	d.f.SetY(y + pad)
	for i, l := range lines {
		d.paraAt(marginL+pad, inner, l, sizes[i], colors[i])
	}
	d.f.SetY(y + total)
}

type tableSpec struct {
	widthsPt       []float64 // 0 means "1fr"
	header         []string
	headerBg       rgb
	headerPt       float64
	bodyPt         float64
	padPt          float64
	boldCols       map[int]bool
	rows           [][]string
	firstColShaded bool
	// highlight marks rows to tint, such as the current dasha.
	highlight func(row int) bool
}

func (d *doc) colWidths(spec []float64) []float64 {
	fixed, frs := 0.0, 0
	for _, w := range spec {
		if w == 0 {
			frs++
		} else {
			fixed += w * ptToMM
		}
	}
	scale := 1.0
	minFr := 18.0
	if frs > 0 && fixed > contentW-minFr*float64(frs) {
		scale = (contentW - minFr*float64(frs)) / fixed
	} else if frs == 0 && fixed > contentW {
		scale = contentW / fixed
	}
	rest := contentW - fixed*scale
	out := make([]float64, len(spec))
	for i, w := range spec {
		if w == 0 {
			out[i] = rest / float64(frs)
		} else {
			out[i] = w * ptToMM * scale
		}
	}
	return out
}

func (d *doc) cellLines(text string, w, pad float64, style string, sizePt float64) []string {
	d.font(style, sizePt)
	var out []string
	for _, para := range strings.Split(text, "\n") {
		lines := d.wrap(d.tr(para), w-2*pad)
		if len(lines) == 0 {
			lines = []string{""}
		}
		out = append(out, lines...)
	}
	return out
}

func (d *doc) tableRow(cells []string, widths []float64, pad, sizePt float64, bg func(col int) rgb, fg rgb, bold func(col int) bool) {
	h := lineH(sizePt)
	wrapped := make([][]string, len(cells))
	maxLines := 1
	for i, c := range cells {
		style := ""
		if bold(i) {
			style = "B"
		}
		wrapped[i] = d.cellLines(c, widths[i], pad, style, sizePt)
		if len(wrapped[i]) > maxLines {
			maxLines = len(wrapped[i])
		}
	}
	rowH := float64(maxLines)*h + 2*pad
	d.ensure(rowH)
	y := d.f.GetY()
	x := marginL
	for i := range cells {
		d.fill(bg(i))
		d.f.Rect(x, y, widths[i], rowH, "F")
		style := ""
		if bold(i) {
			style = "B"
		}
		d.font(style, sizePt)
		d.text(fg)
		for li, line := range wrapped[i] {
			d.f.SetXY(x+pad, y+pad+float64(li)*h)
			d.f.CellFormat(widths[i]-2*pad, h, line, "", 0, "L", false, 0, "")
		}
		x += widths[i]
	}
	// Hairline under each row instead of a full grid.
	d.draw(colBorder)
	d.f.SetLineWidth(0.4 * ptToMM)
	d.f.Line(marginL, y+rowH, x, y+rowH)
	d.f.SetXY(marginL, y+rowH)
}

func (d *doc) table(t tableSpec) {
	widths := d.colWidths(t.widthsPt)
	pad := t.padPt * ptToMM
	header := func() {
		if len(t.header) == 0 {
			return
		}
		d.tableRow(t.header, widths, pad, t.headerPt, func(int) rgb { return colHeadBg }, colInk, func(int) bool { return true })
	}
	header()
	for ri, row := range t.rows {
		before := d.f.PageNo()
		// Measure first so a page break repeats the header.
		d.ensureRow(row, widths, pad, t)
		if d.f.PageNo() != before {
			header()
		}
		current := t.highlight != nil && t.highlight(ri)
		d.tableRow(row, widths, pad, t.bodyPt, func(col int) rgb {
			switch {
			case current:
				return colCurrent
			case t.firstColShaded && col == 0:
				return colSoft
			case ri%2 == 1:
				return colZebra
			}
			return colWhite
		}, colInk, func(col int) bool { return t.boldCols[col] || current && col == 0 })
	}
}

func (d *doc) ensureRow(row []string, widths []float64, pad float64, t tableSpec) {
	maxLines := 1
	for i, c := range row {
		style := ""
		if t.boldCols[i] {
			style = "B"
		}
		if n := len(d.cellLines(c, widths[i], pad, style, t.bodyPt)); n > maxLines {
			maxLines = n
		}
	}
	d.ensure(float64(maxLines)*lineH(t.bodyPt) + 2*pad)
}

// keyValue renders the two-column label/value tables of the report.
func (d *doc) keyValue(labelPt float64, rows [][2]string) {
	r := make([][]string, len(rows))
	for i, kv := range rows {
		r[i] = []string{kv[0], kv[1]}
	}
	d.table(tableSpec{widthsPt: []float64{labelPt, 0}, bodyPt: defaultSizePt, padPt: 6,
		boldCols: map[int]bool{0: true}, rows: r, firstColShaded: true})
}

// wrap breaks already-encoded (cp1252) text into lines no wider than w,
// using the current font. fpdf's SplitText expects UTF-8, so it cannot be
// used on translated text.
func (d *doc) wrap(s string, w float64) []string {
	words := strings.Fields(s)
	if len(words) == 0 {
		return nil
	}
	var lines []string
	cur := ""
	for _, word := range words {
		for d.f.GetStringWidth(word) > w && len(word) > 1 {
			// Hard-break a word wider than the column.
			cut := len(word)
			for cut > 1 && d.f.GetStringWidth(word[:cut]) > w {
				cut--
			}
			if cur != "" {
				lines = append(lines, cur)
				cur = ""
			}
			lines = append(lines, word[:cut])
			word = word[cut:]
		}
		switch {
		case cur == "":
			cur = word
		case d.f.GetStringWidth(cur+" "+word) <= w:
			cur += " " + word
		default:
			lines = append(lines, cur)
			cur = word
		}
	}
	return append(lines, cur)
}
