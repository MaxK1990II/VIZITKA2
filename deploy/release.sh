#!/usr/bin/env bash
set -euo pipefail
# Run from an extracted, versioned /srv/srez/releases/<commit> only.
release=$(pwd -P)
[[ "$release" =~ ^/srv/srez/releases/[a-f0-9]{7,40}$ ]] || { echo "Invalid release directory"; exit 1; }
node -e 'if(Number(process.versions.node.split(".")[0]) < 24) process.exit(1)'
if ! id srez >/dev/null 2>&1; then useradd --system --home-dir /var/lib/srez --shell /usr/sbin/nologin srez; fi
install -d -o srez -g srez -m 750 /var/lib/srez /var/lib/srez/backups
install -d -m 750 /etc/srez
chown -R srez:srez "$release"
sudo -u srez env HOME=/var/lib/srez npm ci --no-audit --no-fund
sudo -u srez env HOME=/var/lib/srez NEXT_TELEMETRY_DISABLED=1 npm run build
previous=$(readlink /srv/srez/current || true)
ln -sfn "$release" /srv/srez/next-release
mv -Tf /srv/srez/next-release /srv/srez/current
install -m 644 deploy/srez-*.service deploy/srez-*.timer /etc/systemd/system/
systemctl daemon-reload
systemctl restart srez-web
ready=false
for i in {1..25}; do if curl -fsS http://127.0.0.1:3417/api/health; then ready=true; break; fi; sleep 1; done
if ! "$ready"; then
    if [[ -n "$previous" ]]; then ln -sfn "$previous" /srv/srez/current; systemctl restart srez-web; fi
    exit 1
fi
bash deploy/proxy.sh
systemctl enable srez-web
systemctl enable --now srez-collect.timer srez-edition.timer srez-backup.timer
systemctl is-active srez-web
