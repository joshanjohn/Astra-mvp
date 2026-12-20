// Command server runs the Astra Vedic Kundali API.
//
// Configuration (environment):
//
//	PORT              listen port (default 8000)
//	DATABASE_URL      PostgreSQL connection string (required)
//	FREE_ASTRO_API_KEY       FreeAstroAPI key (required; never logged)
//	FREE_ASTRO_API_BASE_URL  API host (default https://api.freeastroapi.com)
//	FREE_ASTRO_PER_IP_DAILY  uncached API calls allowed per visitor IP per day (default 30)
//	ALLOWED_ORIGINS   comma-separated browser origins for CORS, or "*"
//	NOMINATIM_USER_AGENT  User-Agent sent to OpenStreetMap Nominatim
//	HOROSCOPE_WARM    "1" keeps every horoscope period cached in the background
//	                  (production only: it spends API quota on start)
package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os"
	"os/signal"
	"strconv"
	"strings"
	"syscall"
	"time"

	"github.com/gin-gonic/gin"

	"github.com/joshanjohn/Astra-mvp/backend/internal/engine"
	"github.com/joshanjohn/Astra-mvp/backend/internal/freeastro"
	"github.com/joshanjohn/Astra-mvp/backend/internal/geo"
	"github.com/joshanjohn/Astra-mvp/backend/internal/httpapi"
	"github.com/joshanjohn/Astra-mvp/backend/internal/pdf"
	"github.com/joshanjohn/Astra-mvp/backend/internal/store"
)

func env(key, def string) string {
	if v := strings.TrimSpace(os.Getenv(key)); v != "" {
		return v
	}
	return def
}

func main() {
	gin.SetMode(env("GIN_MODE", gin.ReleaseMode))
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	dbURL := os.Getenv("DATABASE_URL")
	if dbURL == "" {
		log.Fatal("DATABASE_URL is required")
	}
	apiKey := strings.TrimSpace(os.Getenv("FREE_ASTRO_API_KEY"))
	if apiKey == "" {
		log.Fatal("FREE_ASTRO_API_KEY is required")
	}
	perIP, err := strconv.Atoi(env("FREE_ASTRO_PER_IP_DAILY", "30"))
	if err != nil || perIP < 0 {
		log.Fatal("FREE_ASTRO_PER_IP_DAILY must be a non-negative integer")
	}
	connectCtx, cancel := context.WithTimeout(ctx, 20*time.Second)
	db, err := store.Open(connectCtx, dbURL)
	cancel()
	if err != nil {
		log.Fatalf("connect database: %v", err)
	}
	defer db.Close()

	nominatim := geo.NewNominatim(env("NOMINATIM_USER_AGENT", "AstraJyotishGenerator/1.0 (contact@astrajyotish.example)"))
	tz := geo.NewTimezoneService(nominatim)
	astroClient := freeastro.New(env("FREE_ASTRO_API_BASE_URL", freeastro.DefaultBaseURL), apiKey, db, perIP)
	srv := &httpapi.Server{
		Orchestrator: &engine.Orchestrator{
			Astro: astroClient, Timezone: tz, Store: db, Now: time.Now,
		},
		Astro:          astroClient,
		Locations:      geo.NewLocationService(nominatim),
		Timezone:       tz,
		RenderPDF:      pdf.Render,
		AllowedOrigins: strings.Split(env("ALLOWED_ORIGINS", "*"), ","),
		HealthCheck:    db.Ping,
	}
	httpServer := &http.Server{
		Addr:              ":" + env("PORT", "8000"),
		Handler:           srv.Router(),
		ReadHeaderTimeout: 10 * time.Second,
		ReadTimeout:       30 * time.Second,
		WriteTimeout:      90 * time.Second,
		IdleTimeout:       120 * time.Second,
	}
	if os.Getenv("HOROSCOPE_WARM") == "1" {
		go srv.WarmHoroscopes(ctx)
	}
	go func() {
		log.Printf("Astra API listening on %s", httpServer.Addr)
		if err := httpServer.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatalf("listen: %v", err)
		}
	}()
	<-ctx.Done()
	shutdownCtx, cancelShutdown := context.WithTimeout(context.Background(), 15*time.Second)
	defer cancelShutdown()
	_ = httpServer.Shutdown(shutdownCtx)
}
