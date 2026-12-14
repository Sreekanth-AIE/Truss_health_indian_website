#!/bin/sh
# Runs at container start (from /docker-entrypoint.d/), before nginx.
# Turns the BYPASS_KEY setting (an Azure Container Apps secret) into the nginx rule
# that recognises /continue?k=<key>. The key is never stored in the image or in Git.
# Without a valid key the container refuses to start, rather than run with an empty
# key that an empty ?k= would match.
set -eu

KEY="${BYPASS_KEY:-}"

if [ "${#KEY}" -lt 24 ]; then
    echo "bypass-key.sh: BYPASS_KEY is missing or shorter than 24 characters; not starting." >&2
    exit 1
fi

# Letters, digits, - and _ only: anything else could break out of the nginx rule below.
case "$KEY" in
    *[!A-Za-z0-9_-]*)
        echo "bypass-key.sh: BYPASS_KEY may contain only letters, digits, - and _; not starting." >&2
        exit 1
        ;;
esac

printf 'map $arg_k $key_ok {\n  default 0;\n  "%s" 1;\n}\n' "$KEY" > /var/cache/nginx/bypass-key.conf
echo "bypass-key.sh: bypass key loaded."
