package httpapi

import (
	"crypto/sha256"
	"encoding/hex"
	"net/http"
	"regexp"

	"github.com/gin-gonic/gin"
)

// visitorHeader carries the secret random key each browser makes for itself.
// It is the only proof of who saved a chart, so it is never logged, stored or
// returned: records keep its SHA-256 instead.
const visitorHeader = "X-Astra-Visitor"

const ownerKey = "owner"

var visitorPattern = regexp.MustCompile(`^[A-Za-z0-9_-]{32,128}$`)

// requireVisitor rejects chart requests that carry no usable visitor key and
// records the owner id for the handlers.
func (s *Server) requireVisitor(c *gin.Context) {
	key := c.GetHeader(visitorHeader)
	if !visitorPattern.MatchString(key) {
		detail(c, http.StatusUnauthorized, "Refresh the page to open your saved charts.")
		c.Abort()
		return
	}
	sum := sha256.Sum256([]byte(key))
	c.Set(ownerKey, "visitor-"+hex.EncodeToString(sum[:]))
	c.Header("Cache-Control", "private, no-store")
	c.Next()
}

// requireOwner guards every /kundali/:id route. A chart that belongs to
// someone else answers 404, exactly like one that does not exist.
func (s *Server) requireOwner(c *gin.Context) {
	owner, err := s.Orchestrator.Store.Owner(c.Request.Context(), c.Param("id"))
	if err != nil {
		handleErr(c, err)
		c.Abort()
		return
	}
	if owner == "" || owner != c.GetString(ownerKey) {
		detail(c, http.StatusNotFound, "Kundali record not found.")
		c.Abort()
		return
	}
	c.Next()
}
