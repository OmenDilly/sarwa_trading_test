#!/bin/sh
# Installs or updates marketd on the VPS. Run from server/ with SSH access:
#   VPS=root@host SSH_KEY=path ./deploy/install-vps.sh
# Needs the owner's approval before each run (DEC-036).
set -eu
: "${VPS:?set VPS=user@host}"
ssh_opts=${SSH_KEY:+-i "$SSH_KEY"}
GOOS=linux GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags='-s -w' -o deploy/marketd-linux ./cmd/marketd
scp $ssh_opts deploy/marketd-linux deploy/marketd.service "$VPS:/tmp/"
ssh $ssh_opts "$VPS" 'set -eu
id marketd >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin marketd
install -d -m 755 /opt/marketd
install -m 755 /tmp/marketd-linux /opt/marketd/marketd
install -m 644 /tmp/marketd.service /etc/systemd/system/marketd.service
rm -f /tmp/marketd-linux /tmp/marketd.service
systemctl daemon-reload
systemctl enable --now marketd
systemctl restart marketd
sleep 1
curl -fsS -o /dev/null -w "demo %{http_code}\n" "http://127.0.0.1:8787/v1/instruments?source=demo"'
rm -f deploy/marketd-linux
