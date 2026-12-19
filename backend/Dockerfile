# syntax=docker/dockerfile:1
# Build a static Go binary, then ship it on an empty (scratch) image. Nothing
# from a Linux distribution is included in the final image; the host's CA
# bundle is mounted read-only at runtime for outbound HTTPS (FreeAstroAPI and
# OpenStreetMap Nominatim).
FROM --platform=$BUILDPLATFORM golang:1.26-alpine AS build
ARG TARGETOS=linux
ARG TARGETARCH=amd64
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY cmd ./cmd
COPY internal ./internal
RUN CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH \
    go build -trimpath -ldflags="-s -w" -o /out/astra-api ./cmd/server

FROM scratch
COPY --from=build /out/astra-api /astra-api
COPY THIRD_PARTY_LICENSES.md /THIRD_PARTY_LICENSES.md
ENV PORT=8000
USER 65532:65532
EXPOSE 8000
ENTRYPOINT ["/astra-api"]
