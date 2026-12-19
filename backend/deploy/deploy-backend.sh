#!/usr/bin/env bash
# Build the API image for linux/amd64, copy it to the BackEnd droplet and
# (re)start the container. Configuration lives on the droplet in
# /etc/astra/api.env (DATABASE_URL, ALLOWED_ORIGINS); it is never in git.
#
#   SSH_TARGET=root@146.190.116.175 SSH_KEY=~/.ssh/do_tk deploy/deploy-backend.sh
set -euo pipefail
cd "$(dirname "$0")/.."

SSH_TARGET=${SSH_TARGET:-root@146.190.116.175}
SSH_KEY=${SSH_KEY:-$HOME/.ssh/do_tk}
TAG=${TAG:-$(git rev-parse --short HEAD 2>/dev/null || date +%Y%m%d%H%M%S)}
IMAGE=astra-api:$TAG
ssh_() { ssh -i "$SSH_KEY" -o IdentitiesOnly=yes "$SSH_TARGET" "$@"; }

docker buildx build --platform linux/amd64 -t "$IMAGE" --load .
docker save "$IMAGE" | gzip | ssh_ 'gunzip | docker load'
ssh_ bash -s -- "$IMAGE" <<'REMOTE'
set -euo pipefail
IMAGE=$1
test -f /etc/astra/api.env || { echo "missing /etc/astra/api.env" >&2; exit 1; }
docker rm -f astra-api >/dev/null 2>&1 || true
docker run -d --name astra-api --restart unless-stopped \
  --memory 256m --memory-swap 384m --cpus 0.75 \
  --env-file /etc/astra/api.env \
  -v /etc/ssl/certs:/etc/ssl/certs:ro \
  -p 127.0.0.1:8090:8000 \
  --log-opt max-size=10m --log-opt max-file=3 \
  "$IMAGE"
for i in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:8090/api/health >/dev/null; then echo "astra-api healthy ($IMAGE)"; break; fi
  sleep 1
done
curl -fsS http://127.0.0.1:8090/api/health
# keep the two most recent images
docker images astra-api --format '{{.Repository}}:{{.Tag}} {{.CreatedAt}}' | sort -k2 -r | tail -n +3 | awk '{print $1}' | xargs -r docker rmi >/dev/null 2>&1 || true
REMOTE
