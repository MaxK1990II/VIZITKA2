#!/usr/bin/env bash
set -euo pipefail
# Run from an extracted, versioned /srv/srez/releases/<commit> only.
release=$(pwd -P)
[[ "$release" =~ ^/srv/srez/releases/[a-f0-9]{7,40}$ ]] || { echo "Invalid release directory"; exit 1; }
source deploy/runtime-check.sh
previous=$(readlink -e /srv/srez/current || true)
check_port_before_switch "$previous"
node_bin=$(readlink -e "$(command -v node)")
node_version=$("$node_bin" -p 'process.versions.node')
supported_node_version "$node_version" || { echo "Node.js >=24.11 required, found $node_version." >&2; exit 1; }
if ! id srez >/dev/null 2>&1; then useradd --system --home-dir /var/lib/srez --shell /usr/sbin/nologin srez; fi
install -d -o srez -g srez -m 750 /var/lib/srez /var/lib/srez/backups
install -d -m 750 /etc/srez
chown -R srez:srez "$release"
# npm scripts and every systemd unit use the same binary, including after rollback.
sudo -u srez "$node_bin" -p 'process.versions.node'
build_path="$(dirname "$node_bin"):$PATH"
sudo -u srez env HOME=/var/lib/srez PATH="$build_path" npm ci --no-audit --no-fund
sudo -u srez env HOME=/var/lib/srez PATH="$build_path" NEXT_TELEMETRY_DISABLED=1 npm run build
check_port_before_switch "$previous"
install -d -m 755 /srv/srez/bin
ln -sfnT "$node_bin" /srv/srez/bin/node
ln -sfn "$release" /srv/srez/next-release
mv -Tf /srv/srez/next-release /srv/srez/current
install -m 644 deploy/srez-*.service deploy/srez-*.timer /etc/systemd/system/
systemctl daemon-reload
ready=false
if systemctl restart srez-web; then
    for i in {1..25}; do
        if release_is_ready "$release" "$node_bin"; then ready=true; break; fi
        sleep 1
    done
fi
if ! "$ready"; then
    if [[ -n "$previous" ]]; then
        ln -sfn "$previous" /srv/srez/current
        systemctl restart srez-web
    else
        systemctl stop srez-web
        if [[ "$(readlink /srv/srez/current)" == "$release" ]]; then
            unlink /srv/srez/current
        fi
    fi
    exit 1
fi
bash deploy/proxy.sh
systemctl enable srez-web
systemctl enable --now srez-collect.timer srez-edition.timer srez-backup.timer
systemctl is-active srez-web
