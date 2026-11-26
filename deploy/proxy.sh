#!/usr/bin/env bash
set -euo pipefail
[[ "${PORTAL_DOMAIN:-}" =~ ^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,63}$ ]] || { echo 'Set PORTAL_DOMAIN to the purchased domain.'; exit 1; }
if systemctl is-active --quiet caddy; then
    # Only manage native file-backed Caddy installations with the normal config path.
    test -f /etc/caddy/Caddyfile
    systemctl show caddy --property=ExecStart --value | grep -F /etc/caddy/Caddyfile >/dev/null
    install -d /etc/caddy/srez
    sed "s/PORTAL_DOMAIN/$PORTAL_DOMAIN/g" deploy/Caddyfile.srez >/etc/caddy/srez/site.caddy
    if ! grep -Fxq 'import /etc/caddy/srez/site.caddy' /etc/caddy/Caddyfile; then
        draft=$(mktemp /etc/caddy/Caddyfile.srez.XXXXXXXX)
        cp --preserve=mode,ownership /etc/caddy/Caddyfile "$draft"
        printf '\nimport /etc/caddy/srez/site.caddy\n' >>"$draft"
        caddy validate --adapter caddyfile --config "$draft"
        cp -p /etc/caddy/Caddyfile "/etc/caddy/Caddyfile.backup.$(date +%s)"
        mv "$draft" /etc/caddy/Caddyfile
    fi
    caddy validate --adapter caddyfile --config /etc/caddy/Caddyfile
    systemctl reload caddy
elif systemctl is-active --quiet nginx; then
    if [[ ! -e "/etc/nginx/sites-available/$PORTAL_DOMAIN" ]]; then
        sed "s/PORTAL_DOMAIN/$PORTAL_DOMAIN/g" deploy/nginx.conf >"/etc/nginx/sites-available/$PORTAL_DOMAIN"
    fi
    ln -sfn "/etc/nginx/sites-available/$PORTAL_DOMAIN" "/etc/nginx/sites-enabled/$PORTAL_DOMAIN"
    nginx -t
    systemctl reload nginx
else
    echo 'Confirm the reverse proxy deployment method (native systemd or container).' >&2
    exit 1
fi
