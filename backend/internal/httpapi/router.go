// Package httpapi exposes the Kundali engine over HTTP with Gin.
package httpapi

import (
	"context"
	"errors"
	"fmt"
	"io"
	"log"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"

	"github.com/joshanjohn/Astra-mvp/backend/internal/engine"
	"github.com/joshanjohn/Astra-mvp/backend/internal/freeastro"
	"github.com/joshanjohn/Astra-mvp/backend/internal/geo"
)

// PDFRenderer renders a stored Kundali as a PDF report.
type PDFRenderer func(k *engine.Kundali) ([]byte, error)

type Server struct {
	Orchestrator *engine.Orchestrator
	Astro        *freeastro.Client
	Locations    *geo.LocationService
	Timezone     *geo.TimezoneService
	RenderPDF    PDFRenderer
	// AllowedOrigins lists browser origins allowed by CORS; "*" allows any.
	AllowedOrigins []string
	// HealthCheck, when set, is run by /api/health (e.g. a database ping).
	HealthCheck func(ctx context.Context) error
}

func detail(c *gin.Context, status int, msg string) {
	c.AbortWithStatusJSON(status, gin.H{"detail": msg})
}

func (s *Server) Router() *gin.Engine {
	r := gin.New()
	// nginx on the host reaches the container over loopback or the Docker
	// bridge; only those hops are trusted for X-Forwarded-For.
	_ = r.SetTrustedProxies([]string{"127.0.0.1", "::1", "10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16"})
	r.Use(gin.Recovery(), requestLogger(), s.cors())
	r.NoRoute(func(c *gin.Context) { detail(c, http.StatusNotFound, "Not Found") })
	r.HandleMethodNotAllowed = true
	r.NoMethod(func(c *gin.Context) { detail(c, http.StatusMethodNotAllowed, "Method Not Allowed") })

	api := r.Group("/api")
	api.GET("/health", s.health)
	api.GET("/locations/search", s.searchLocations)
	api.POST("/timezone/preview", s.previewTimezone)
	// Saved charts are private to the visitor who made them.
	charts := api.Group("/kundali", s.requireVisitor)
	charts.POST("/generate", s.generate)
	charts.GET("", s.list)
	chart := charts.Group("/:id", s.requireOwner)
	chart.GET("", s.get)
	chart.PUT("", s.update)
	chart.DELETE("", s.remove)
	chart.GET("/charts", s.section(func(k *engine.Kundali) any { return k.DivisionalCharts }))
	chart.GET("/dasha", s.section(func(k *engine.Kundali) any { return k.VimshottariDasha }))
	chart.GET("/interpretations", s.section(func(k *engine.Kundali) any { return k.Interpretations }))
	chart.GET("/transits", s.transits)
	chart.GET("/download-pdf", s.downloadPDF)
	chart.GET("/dasha-insights", s.dashaInsights)
	chart.GET("/daily", s.dailyPersonal)
	chart.GET("/kp", s.kpChart)
	chart.GET("/gochar", s.gochar)
	chart.GET("/visual-chart", s.visualChart)

	vedic := api.Group("/vedic")
	vedic.POST("/match", s.match)
	vedic.POST("/compatibility", s.compatibility)
	vedic.POST("/panchang", s.panchang)
	vedic.POST("/qa", s.qa)
	vedic.POST("/muhurat", s.muhurat)
	vedic.GET("/rashifal", s.rashifal)
	vedic.GET("/horoscope", s.horoscope)
	return r
}

func requestLogger() gin.HandlerFunc {
	return func(c *gin.Context) {
		start := time.Now()
		c.Next()
		log.Printf("%s %s %d %s", c.Request.Method, c.Request.URL.Path, c.Writer.Status(), time.Since(start).Round(time.Millisecond))
	}
}

func (s *Server) cors() gin.HandlerFunc {
	allowAll := false
	allowed := map[string]bool{}
	for _, o := range s.AllowedOrigins {
		o = strings.TrimRight(strings.TrimSpace(o), "/")
		if o == "*" {
			allowAll = true
		} else if o != "" {
			allowed[o] = true
		}
	}
	return func(c *gin.Context) {
		origin := c.GetHeader("Origin")
		if origin != "" && (allowAll || allowed[origin]) {
			h := c.Writer.Header()
			h.Set("Access-Control-Allow-Origin", origin)
			h.Add("Vary", "Origin")
			h.Set("Access-Control-Allow-Credentials", "true")
			h.Set("Access-Control-Expose-Headers", "Content-Disposition")
			if c.Request.Method == http.MethodOptions {
				h.Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
				if req := c.GetHeader("Access-Control-Request-Headers"); req != "" {
					h.Set("Access-Control-Allow-Headers", req)
				}
				h.Set("Access-Control-Max-Age", "600")
				c.AbortWithStatus(http.StatusOK)
				return
			}
		}
		c.Next()
	}
}

// handleErr maps input problems to 400, astrology-service problems to
// 400/502/503/504 and everything else to 500.
func handleErr(c *gin.Context, err error) {
	if astroErr(c, err) {
		return
	}
	var ie *geo.InputError
	if errors.As(err, &ie) {
		detail(c, http.StatusBadRequest, ie.Msg)
		return
	}
	log.Printf("internal error: %v", err)
	detail(c, http.StatusInternalServerError, "Internal Server Error")
}

func (s *Server) health(c *gin.Context) {
	if s.HealthCheck != nil {
		ctx, cancel := context.WithTimeout(c.Request.Context(), 2*time.Second)
		defer cancel()
		if err := s.HealthCheck(ctx); err != nil {
			log.Printf("health check failed: %v", err)
			c.JSON(http.StatusServiceUnavailable, gin.H{"status": "degraded", "engine": "Astra Vedic API", "freeastro": s.astroHealth()})
			return
		}
	}
	c.JSON(http.StatusOK, gin.H{"status": "ok", "engine": "Astra Vedic API", "freeastro": s.astroHealth()})
}

func (s *Server) astroHealth() gin.H {
	if !s.Astro.Configured() {
		return gin.H{"configured": false}
	}
	h := gin.H{"configured": true}
	if n := s.Astro.QuotaRemaining(); n >= 0 {
		h["quotaRemaining"] = n
	}
	return h
}

func (s *Server) searchLocations(c *gin.Context) {
	q := c.Query("q")
	if len([]rune(q)) > 120 {
		c.AbortWithStatusJSON(http.StatusUnprocessableEntity, gin.H{"detail": []fieldError{{Type: "string_too_long", Loc: []string{"query", "q"}, Msg: "String should have at most 120 characters"}}})
		return
	}
	limit := 8
	if raw, ok := c.GetQuery("limit"); ok {
		n, err := strconv.Atoi(raw)
		if err != nil || n < 1 || n > 20 {
			c.AbortWithStatusJSON(http.StatusUnprocessableEntity, gin.H{"detail": []fieldError{{Type: "int_range", Loc: []string{"query", "limit"}, Msg: "Input should be an integer between 1 and 20"}}})
			return
		}
		limit = n
	}
	c.JSON(http.StatusOK, s.Locations.Search(c.Request.Context(), q, limit))
}

func readBody(c *gin.Context) ([]byte, bool) {
	body, err := io.ReadAll(io.LimitReader(c.Request.Body, 1<<20))
	if err != nil {
		detail(c, http.StatusBadRequest, "Unable to read request body.")
		return nil, false
	}
	return body, true
}

func validationFailed(c *gin.Context, errs []fieldError) bool {
	if len(errs) == 0 {
		return false
	}
	c.AbortWithStatusJSON(http.StatusUnprocessableEntity, gin.H{"detail": errs})
	return true
}

func (s *Server) previewTimezone(c *gin.Context) {
	body, ok := readBody(c)
	if !ok {
		return
	}
	p, errs := parseTimezonePreview(body)
	if validationFailed(c, errs) {
		return
	}
	res, err := s.Timezone.ConvertLocalToUTC(c.Request.Context(), p.BirthDate, p.BirthTime, p.Latitude, p.Longitude, p.TimezoneOverride)
	if err != nil {
		handleErr(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"timezoneName": res.TimezoneName, "localIso": res.LocalIso, "utcIso": res.UtcIso,
		"utcOffsetLabel": res.UtcOffsetLabel, "isDstActive": res.IsDstActive, "dstOffsetMinutes": res.DstOffsetMinutes,
	})
}

func (s *Server) generate(c *gin.Context) {
	body, ok := readBody(c)
	if !ok {
		return
	}
	in, hasCoords, errs := parseBirthInput(body)
	if validationFailed(c, errs) {
		return
	}
	if !hasCoords && !s.locateBirthplace(c, &in) {
		return
	}
	in.UserID = c.GetString(ownerKey) // never taken from the request body
	k, err := s.Orchestrator.Generate(astroCtx(c), in, "")
	if err != nil {
		handleErr(c, err)
		return
	}
	c.JSON(http.StatusOK, k)
}

// locateBirthplace fills in coordinates from the city, state and country
// when the client sent none. It writes a 400 and returns false when the
// place can't be found.
func (s *Server) locateBirthplace(c *gin.Context, in *engine.BirthInput) bool {
	queries := []string{
		joinPlace(in.City, in.State, in.Country),
		joinPlace(in.City, in.Country),
		in.City,
	}
	for _, q := range queries {
		if q == "" {
			continue
		}
		if found := s.Locations.Search(c.Request.Context(), q, 1); len(found) > 0 {
			in.Latitude, in.Longitude = found[0].Latitude, found[0].Longitude
			if in.TimezoneOverride == nil && found[0].Timezone != "" {
				tz := found[0].Timezone
				in.TimezoneOverride = &tz
			}
			return true
		}
	}
	detail(c, http.StatusBadRequest, fmt.Sprintf("We couldn't find %q. Choose the place from the birthplace search, or enter its latitude and longitude.", joinPlace(in.City, in.State, in.Country)))
	return false
}

func joinPlace(parts ...string) string {
	out := []string{}
	for _, p := range parts {
		if p = strings.TrimSpace(p); p != "" {
			out = append(out, p)
		}
	}
	return strings.Join(out, ", ")
}

func (s *Server) list(c *gin.Context) {
	items, err := s.Orchestrator.List(c.Request.Context(), c.GetString(ownerKey))
	if err != nil {
		handleErr(c, err)
		return
	}
	c.JSON(http.StatusOK, items)
}

func (s *Server) load(c *gin.Context) (*engine.Kundali, bool) {
	k, err := s.Orchestrator.Get(c.Request.Context(), c.Param("id"))
	if err != nil {
		handleErr(c, err)
		return nil, false
	}
	if k == nil {
		detail(c, http.StatusNotFound, "Kundali record not found.")
		return nil, false
	}
	return k, true
}

func (s *Server) get(c *gin.Context) {
	if k, ok := s.load(c); ok {
		c.JSON(http.StatusOK, k)
	}
}

func (s *Server) update(c *gin.Context) {
	if _, ok := s.load(c); !ok {
		return
	}
	body, ok := readBody(c)
	if !ok {
		return
	}
	in, hasCoords, errs := parseBirthInput(body)
	if validationFailed(c, errs) {
		return
	}
	if !hasCoords && !s.locateBirthplace(c, &in) {
		return
	}
	in.UserID = c.GetString(ownerKey) // never taken from the request body
	k, err := s.Orchestrator.Generate(astroCtx(c), in, c.Param("id"))
	if err != nil {
		handleErr(c, err)
		return
	}
	c.JSON(http.StatusOK, k)
}

func (s *Server) remove(c *gin.Context) {
	deleted, err := s.Orchestrator.Delete(c.Request.Context(), c.Param("id"))
	if err != nil {
		handleErr(c, err)
		return
	}
	if !deleted {
		detail(c, http.StatusNotFound, "Kundali record not found.")
		return
	}
	c.JSON(http.StatusOK, gin.H{"deleted": true})
}

func (s *Server) section(pick func(*engine.Kundali) any) gin.HandlerFunc {
	return func(c *gin.Context) {
		if k, ok := s.load(c); ok {
			c.JSON(http.StatusOK, pick(k))
		}
	}
}

func (s *Server) transits(c *gin.Context) {
	td := c.Query("transitDate")
	if td != "" && !datePattern.MatchString(td) {
		detail(c, http.StatusBadRequest, "transitDate must be in YYYY-MM-DD format.")
		return
	}
	tr, err := s.Orchestrator.TransitsFor(astroCtx(c), c.Param("id"), td)
	if err != nil {
		handleErr(c, err)
		return
	}
	if tr == nil {
		detail(c, http.StatusNotFound, "Kundali record not found.")
		return
	}
	c.JSON(http.StatusOK, tr)
}

func (s *Server) downloadPDF(c *gin.Context) {
	k, ok := s.load(c)
	if !ok {
		return
	}
	pdf, err := s.RenderPDF(k)
	if err != nil {
		handleErr(c, err)
		return
	}
	filename := engine.PDFFilename(k.BirthDetails.FullName)
	c.Header("Content-Disposition", `attachment; filename="`+filename+`"`)
	c.Data(http.StatusOK, "application/pdf", pdf)
}
