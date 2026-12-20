package geo

import (
	"context"
	"encoding/json"
	"fmt"
	"math"
	"net/http"
	"net/url"
	"strings"
	"sync"
	"time"
)

// LocationResult is one birthplace suggestion.
type LocationResult struct {
	ID          string  `json:"id"`
	City        string  `json:"city"`
	State       string  `json:"state"`
	Country     string  `json:"country"`
	DisplayName string  `json:"displayName"`
	Latitude    float64 `json:"latitude"`
	Longitude   float64 `json:"longitude"`
	Timezone    string  `json:"timezone"`
}

type curated struct {
	id, city, state, country string
	lat, lon                 float64
	tz                       string
}

var curatedLocations = []curated{
	{"in-hyd", "Hyderabad", "Telangana", "India", 17.3850, 78.4867, "Asia/Kolkata"},
	{"in-del", "New Delhi", "Delhi", "India", 28.6139, 77.2090, "Asia/Kolkata"},
	{"in-bom", "Mumbai", "Maharashtra", "India", 19.0760, 72.8777, "Asia/Kolkata"},
	{"in-blr", "Bengaluru", "Karnataka", "India", 12.9716, 77.5946, "Asia/Kolkata"},
	{"in-maa", "Chennai", "Tamil Nadu", "India", 13.0827, 80.2707, "Asia/Kolkata"},
	{"in-ccu", "Kolkata", "West Bengal", "India", 22.5726, 88.3639, "Asia/Kolkata"},
	{"in-vns", "Varanasi", "Uttar Pradesh", "India", 25.3176, 82.9739, "Asia/Kolkata"},
	{"in-pun", "Pune", "Maharashtra", "India", 18.5204, 73.8567, "Asia/Kolkata"},
	{"in-amd", "Ahmedabad", "Gujarat", "India", 23.0225, 72.5714, "Asia/Kolkata"},
	{"in-jai", "Jaipur", "Rajasthan", "India", 26.9124, 75.7873, "Asia/Kolkata"},
	{"in-lko", "Lucknow", "Uttar Pradesh", "India", 26.8467, 80.9462, "Asia/Kolkata"},
	{"in-cok", "Kochi", "Kerala", "India", 9.9312, 76.2673, "Asia/Kolkata"},
	{"in-tvm", "Thiruvananthapuram", "Kerala", "India", 8.5241, 76.9366, "Asia/Kolkata"},
	{"in-vtz", "Visakhapatnam", "Andhra Pradesh", "India", 17.6868, 83.2185, "Asia/Kolkata"},
	{"in-vga", "Vijayawada", "Andhra Pradesh", "India", 16.5062, 80.6480, "Asia/Kolkata"},
	{"in-tir", "Tirupati", "Andhra Pradesh", "India", 13.6288, 79.4192, "Asia/Kolkata"},
	{"in-ujj", "Ujjain", "Madhya Pradesh", "India", 23.1765, 75.7885, "Asia/Kolkata"},
	{"us-nyc", "New York", "New York", "United States", 40.7128, -74.0060, "America/New_York"},
	{"us-lax", "Los Angeles", "California", "United States", 34.0522, -118.2437, "America/Los_Angeles"},
	{"us-chi", "Chicago", "Illinois", "United States", 41.8781, -87.6298, "America/Chicago"},
	{"us-sfo", "San Francisco", "California", "United States", 37.7749, -122.4194, "America/Los_Angeles"},
	{"gb-lon", "London", "England", "United Kingdom", 51.5072, -0.1276, "Europe/London"},
	{"ae-dxb", "Dubai", "Dubai", "United Arab Emirates", 25.2048, 55.2708, "Asia/Dubai"},
	{"sg-sin", "Singapore", "Central Region", "Singapore", 1.3521, 103.8198, "Asia/Singapore"},
	{"au-syd", "Sydney", "New South Wales", "Australia", -33.8688, 151.2093, "Australia/Sydney"},
	{"ca-tor", "Toronto", "Ontario", "Canada", 43.6532, -79.3832, "America/Toronto"},
	{"de-ber", "Berlin", "Berlin", "Germany", 52.5200, 13.4050, "Europe/Berlin"},
	{"jp-tyo", "Tokyo", "Tokyo", "Japan", 35.6762, 139.6503, "Asia/Tokyo"},
}

func (c curated) result() LocationResult {
	return LocationResult{ID: c.id, City: c.city, State: c.state, Country: c.country,
		DisplayName: joinNonEmpty(c.city, c.state, c.country), Latitude: c.lat, Longitude: c.lon, Timezone: c.tz}
}

func joinNonEmpty(parts ...string) string {
	var out []string
	for _, p := range parts {
		if p != "" {
			out = append(out, p)
		}
	}
	return strings.Join(out, ", ")
}

// Nominatim talks to the OpenStreetMap Nominatim geocoding service, keeping
// to its one-request-per-second usage policy.
type Nominatim struct {
	BaseURL   string
	UserAgent string
	Client    *http.Client
	mu        sync.Mutex
	last      time.Time
}

func NewNominatim(userAgent string) *Nominatim {
	return &Nominatim{BaseURL: "https://nominatim.openstreetmap.org", UserAgent: userAgent,
		Client: &http.Client{Timeout: 3500 * time.Millisecond}}
}

func (n *Nominatim) get(ctx context.Context, path string, params url.Values, out any) error {
	n.mu.Lock()
	if wait := time.Second - time.Since(n.last); wait > 0 {
		time.Sleep(wait)
	}
	n.last = time.Now()
	n.mu.Unlock()
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, n.BaseURL+path+"?"+params.Encode(), nil)
	if err != nil {
		return err
	}
	req.Header.Set("User-Agent", n.UserAgent)
	resp, err := n.Client.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("nominatim status %d", resp.StatusCode)
	}
	return json.NewDecoder(resp.Body).Decode(out)
}

// CountryCode implements CountryResolver with a reverse lookup.
func (n *Nominatim) CountryCode(ctx context.Context, lat, lon float64) (string, error) {
	var body struct {
		Address struct {
			CountryCode string `json:"country_code"`
		} `json:"address"`
	}
	params := url.Values{"lat": {fmt.Sprint(lat)}, "lon": {fmt.Sprint(lon)}, "format": {"jsonv2"}, "zoom": {"3"}}
	if err := n.get(ctx, "/reverse", params, &body); err != nil {
		return "", err
	}
	if body.Address.CountryCode == "" {
		return "", fmt.Errorf("no country at %v,%v", lat, lon)
	}
	return body.Address.CountryCode, nil
}

type nominatimPlace struct {
	PlaceID any    `json:"place_id"`
	Lat     string `json:"lat"`
	Lon     string `json:"lon"`
	Name    string `json:"name"`
	Address struct {
		City, Town, Village, County, State, Region, Country string
		CountryCode                                         string `json:"country_code"`
	} `json:"address"`
}

func (n *Nominatim) search(ctx context.Context, query string, limit int) ([]nominatimPlace, error) {
	var places []nominatimPlace
	params := url.Values{"q": {query}, "format": {"jsonv2"}, "addressdetails": {"1"}, "limit": {fmt.Sprint(limit)}, "accept-language": {"en"}}
	err := n.get(ctx, "/search", params, &places)
	return places, err
}

type LocationService struct {
	nominatim *Nominatim
}

func NewLocationService(n *Nominatim) *LocationService { return &LocationService{nominatim: n} }

func (s *LocationService) Search(ctx context.Context, query string, limit int) []LocationResult {
	q := strings.ToLower(strings.TrimSpace(query))
	out := []LocationResult{}
	if q == "" {
		for i := 0; i < limit && i < len(curatedLocations); i++ {
			out = append(out, curatedLocations[i].result())
		}
		return out
	}
	for _, c := range curatedLocations {
		if strings.Contains(strings.ToLower(c.city), q) || strings.Contains(strings.ToLower(c.state), q) || strings.Contains(strings.ToLower(c.country), q) {
			out = append(out, c.result())
		}
	}
	if len(out) >= limit || len([]rune(q)) < 3 || s.nominatim == nil {
		if len(out) > limit {
			out = out[:limit]
		}
		return out
	}
	seen := map[string]bool{}
	for _, r := range out {
		seen[strings.ToLower(r.DisplayName)] = true
	}
	places, err := s.nominatim.search(ctx, query, limit-len(out))
	if err != nil {
		return out
	}
	for idx, p := range places {
		var lat, lon float64
		if _, err := fmt.Sscan(p.Lat, &lat); err != nil {
			continue
		}
		if _, err := fmt.Sscan(p.Lon, &lon); err != nil {
			continue
		}
		a := p.Address
		city := firstNonEmpty(a.City, a.Town, a.Village, a.County, p.Name, query)
		state := firstNonEmpty(a.State, a.Region)
		id := fmt.Sprintf("osm-%v", p.PlaceID)
		if p.PlaceID == nil {
			id = fmt.Sprintf("osm-%d", idx)
		} else if f, ok := p.PlaceID.(float64); ok {
			id = fmt.Sprintf("osm-%d", int64(f))
		}
		r := LocationResult{ID: id, City: city, State: state, Country: a.Country,
			DisplayName: joinNonEmpty(city, state, a.Country),
			Latitude:    math.Round(lat*1e4) / 1e4, Longitude: math.Round(lon*1e4) / 1e4,
			Timezone: NearestZone(lat, lon, a.CountryCode)}
		if !seen[strings.ToLower(r.DisplayName)] {
			out = append(out, r)
			seen[strings.ToLower(r.DisplayName)] = true
		}
	}
	if len(out) > limit {
		out = out[:limit]
	}
	return out
}

func firstNonEmpty(vals ...string) string {
	for _, v := range vals {
		if v != "" {
			return v
		}
	}
	return ""
}
