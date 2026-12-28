#!/usr/bin/env bash
# Run from the k3s administrator's machine with an explicit context and authorized SSH to the Spark.
set -euo pipefail
umask 077
: "${KUBE_CONTEXT:?Nastav KUBE_CONTEXT}"
: "${SPARK_SSH:?Nastav SPARK_SSH na SSH alias Sparku}"
kc=(kubectl --context "$KUBE_CONTEXT" --namespace vrskola)
"${kc[@]}" get deployment vrskola-api >/dev/null
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
ssh "$SPARK_SSH" 'cat "$HOME/.config/fermata-spark/key"' >"$dir/key"
grep -Eq '^[0-9a-f]{64}$' "$dir/key" || exit 1
host=${SPARK_HOST:-$(ssh "$SPARK_SSH" 'tailscale ip -4' | head -1)}
[[ "$host" =~ ^100\.(6[4-9]|[7-9][0-9]|1[01][0-9]|12[0-7])\.[0-9]+\.[0-9]+$ || "$host" =~ ^[a-z0-9.-]+\.(ts\.net|svc|svc\.cluster\.local)$ ]] || exit 1
printf 'http://%s:8097/v1/chat/completions' "$host" >"$dir/url"
printf '%s' 'google/gemma-4-E4B-it' >"$dir/model"
openssl rand -hex 8 | tr -d '\n' >"$dir/code"
# create only, never replace an existing Secret
"${kc[@]}" create secret generic fermata-coach --from-file="$dir"
"${kc[@]}" rollout restart deployment/vrskola-api
"${kc[@]}" rollout status deployment/vrskola-api --timeout=150s
"${kc[@]}" exec -i deployment/vrskola-api -- node --input-type=module < "$(dirname "$0")/probe.mjs"
echo 'Kouč odpovídá. Rodinný kód je v Secretu fermata-coach v položce code. Předej ho soukromě.'
