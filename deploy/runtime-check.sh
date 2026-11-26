#!/usr/bin/env bash
# Shared by the release preflight and its post-restart check.
supported_node_version() {
    [[ $1 =~ ^([0-9]+)\.([0-9]+)\.[0-9]+$ ]] &&
        (( BASH_REMATCH[1] > 24 || (BASH_REMATCH[1] == 24 && BASH_REMATCH[2] >= 11) ))
}

port_listeners() {
    ss -H -ltnp 'sport = :3417'
}

web_owns_port() {
    local directory=$1 listeners=$2 binary=${3:-} pid other_owners
    [[ -n "$directory" && "$listeners" != *$'\n'* ]] || return 1
    pid=$(systemctl show srez-web.service --property=MainPID --value) || return 1
    other_owners=${listeners//pid=$pid,/}
    [[ "$pid" =~ ^[1-9][0-9]*$ && "$listeners" == *"pid=$pid,"* &&
        "$other_owners" != *pid=* &&
        "$listeners" =~ [[:space:]]127\.0\.0\.1:3417[[:space:]] &&
        "$(readlink -e "/proc/$pid/cwd")" == "$directory" &&
        ( -z "$binary" || "$(readlink -e "/proc/$pid/exe")" == "$binary" ) ]]
}

check_port_before_switch() {
    local listeners
    listeners=$(port_listeners) || return 1
    [[ -z "$listeners" ]] || web_owns_port "$1" "$listeners" || {
        echo 'Port 3417 is occupied outside the current srez-web release.' >&2
        return 1
    }
}

release_is_ready() {
    local directory=$1 binary=$2 listeners response
    listeners=$(port_listeners) && web_owns_port "$directory" "$listeners" "$binary" || return 1
    response=$(curl --noproxy '*' --silent --max-time 2 --output /dev/null --write-out '%{http_code}' http://127.0.0.1:3417/api/health) || return 1
    [[ "$response" == 200 ]] || return 1
    listeners=$(port_listeners) && web_owns_port "$directory" "$listeners" "$binary"
}
