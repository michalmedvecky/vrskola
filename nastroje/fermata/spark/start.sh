#!/usr/bin/env bash
# Run with bash on the DGX Spark. Expose the authenticated model only on its Tailscale IPv4.
set -euo pipefail
umask 077
cd "$(dirname "$0")"
ip=$(tailscale ip -4 | head -1)
[[ "$ip" =~ ^100\.(6[4-9]|[7-9][0-9]|1[01][0-9]|12[0-7])\.[0-9]+\.[0-9]+$ ]] || { echo "Chybí Tailscale IPv4" >&2; exit 1; }
nvidia-smi --query-gpu=name,driver_version --format=csv
docker info >/dev/null
if docker container inspect fermata-spark >/dev/null 2>&1; then
  echo 'Kontejner fermata-spark už existuje. Zkontroluj docker logs fermata-spark.' >&2
  exit 1
fi
dir="$HOME/.config/fermata-spark"
mkdir -p "$dir"
if [[ ! -s "$dir/key" ]]; then openssl rand -hex 32 | tr -d '\n' >"$dir/key"; fi
export VLLM_API_KEY
VLLM_API_KEY=$(cat "$dir/key")
[[ "$VLLM_API_KEY" =~ ^[0-9a-f]{64}$ ]] || exit 1
docker build -t fermata-spark:0.28.0 .
docker run -d --name fermata-spark --restart unless-stopped --gpus all \
  --shm-size=4g -p "$ip:8097:8000" --env VLLM_API_KEY \
  --volume fermata-models:/root/.cache/huggingface \
  fermata-spark:0.28.0 google/gemma-4-E4B-it \
  --host 0.0.0.0 --port 8000 --max-model-len 8192 --max-num-seqs 1 \
  --gpu-memory-utilization 0.35 --enforce-eager --no-enable-log-requests \
  --limit-mm-per-prompt '{"image":0,"video":0,"audio":1}'
printf 'Čekám na model na %s:8097\n' "$ip"
for ((n=0;n<180;n++)); do
  if curl --noproxy '*' -fs --max-time 4 "http://$ip:8097/health" >/dev/null; then
    echo "Model připraven. Adresa pro k3s je http://$ip:8097/v1/chat/completions"
    exit 0
  fi
  sleep 10
done
echo 'Model ještě není připraven. Zkontroluj docker logs fermata-spark.' >&2
exit 1
