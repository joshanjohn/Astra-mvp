package engine

import (
	"fmt"
	"math"
	"strconv"
	"time"
)

// The helpers below reproduce Python semantics the original engine relied on,
// so the Go payload matches it value for value.

// pyRound matches Python's round(x, n): correctly rounded to n decimals.
func pyRound(x float64, n int) float64 {
	v, _ := strconv.ParseFloat(strconv.FormatFloat(x, 'f', n, 64), 64)
	if v == 0 {
		return 0 // avoid -0
	}
	return v
}

// pyMod matches Python's float %, whose result takes the divisor's sign.
func pyMod(a, b float64) float64 {
	r := math.Mod(a, b)
	if r != 0 && (r < 0) != (b < 0) {
		r += b
	}
	return r
}

// imod matches Python's integer %.
func imod(a, b int) int {
	r := a % b
	if r != 0 && (r < 0) != (b < 0) {
		r += b
	}
	return r
}

// floorDiv matches Python's float //.
func floorDiv(a, b float64) float64 { return math.Floor(a / b) }

func formatDms(degreesInSign float64) string {
	deg := int(degreesInSign)
	minutesFloat := (degreesInSign - float64(deg)) * 60.0
	minutes := int(minutesFloat)
	seconds := (minutesFloat - float64(minutes)) * 60.0
	return fmt.Sprintf("%02d° %02d' %04.1f\"", deg, minutes, seconds)
}

// pyIso formats like Python's datetime.isoformat() for aware datetimes.
func pyIso(t time.Time) string {
	if t.Nanosecond()/1000 != 0 {
		return t.Format("2006-01-02T15:04:05.000000-07:00")
	}
	return t.Format("2006-01-02T15:04:05-07:00")
}

// pyRepr formats a float the way Python's str(float) does for ordinary values
// (e.g. 6.0 -> "6.0", 5.25 -> "5.25").
func pyRepr(v float64) string {
	s := strconv.FormatFloat(v, 'f', -1, 64)
	for _, c := range s {
		if c == '.' {
			return s
		}
	}
	return s + ".0"
}
