#!/usr/bin/env bash
# Run with bash on the DGX Spark from the repository root or this folder.
# The model listens only on 127.0.0.1; `tailscale serve --tcp` publishes it inside the tailnet (never the internet).
# Other services on the Spark are left alone: the script refuses to start when there is not enough free memory.
set -euo pipefail
umask 077
cd "$(dirname "$0")"
model=google/gemma-4-E4B-it
revision=4ecc2ba63bcac23ba4a767fc87025b1450f84c9c
sha=cfbd3d2f1cd71bd471c37fe2bf8546d5028d41e5736f64e1ca6c6b8893125503   # model.safetensors
image=fermata-spark:0.32.0
port=8097
models="$HOME/fermata/models/gemma-4-E4B-it"
need_gib=${FERMATA_NEED_GIB:-22}

ip=$(tailscale ip -4 | head -1)
[[ "$ip" =~ ^100\.(6[4-9]|[7-9][0-9]|1[01][0-9]|12[0-7])\.[0-9]+\.[0-9]+$ ]] || { echo "Chybí Tailscale IPv4" >&2; exit 1; }
nvidia-smi --query-gpu=name,driver_version --format=csv,noheader
docker info >/dev/null
if docker container inspect fermata-spark >/dev/null 2>&1; then
  echo 'Kontejner fermata-spark už existuje. Zkontroluj docker logs fermata-spark, případně ho odstraň a spusť znovu.' >&2
  exit 1
fi
avail=$(awk '/MemAvailable/{print int($2/1048576)}' /proc/meminfo)
if (( avail < need_gib )); then
  echo "Volná paměť ${avail} GiB je menší než ${need_gib} GiB. Ostatní služby nevypínám, uvolni paměť ručně." >&2
  exit 1
fi

dir="$HOME/.config/fermata-spark"
mkdir -p "$dir"
if [[ ! -s "$dir/key" ]]; then openssl rand -hex 32 | tr -d '\n' >"$dir/key"; fi
export VLLM_API_KEY
VLLM_API_KEY=$(cat "$dir/key")
[[ "$VLLM_API_KEY" =~ ^[0-9a-f]{64}$ ]] || exit 1

# Weights: plain resumable HTTPS download (the Hugging Face client stalled on the Spark), pinned revision and checksum.
mkdir -p "$models"
base="https://huggingface.co/$model/resolve/$revision"
for f in config.json generation_config.json processor_config.json tokenizer.json tokenizer_config.json chat_template.jinja; do
  [[ -s "$models/$f" ]] || curl -fsSL -o "$models/$f" "$base/$f"
done
if [[ "$(cat "$models/.verified" 2>/dev/null)" != "$sha" ]]; then
  for ((n=0;n<60;n++)); do
    curl -fsSL -C - --speed-limit 500000 --speed-time 30 -o "$models/model.safetensors" "$base/model.safetensors" && break
    sleep 5
  done
  echo "$sha  $models/model.safetensors" | sha256sum -c --quiet
  echo "$sha" >"$models/.verified"
fi
chmod -R go-w "$models"

docker build -t "$image" .
# Memory: BF16 weights ~15 GiB (online FP8 crashes in cutlass_scaled_mm on GB10 with vLLM 0.32), KV cache capped at 2 GiB,
# which is plenty for 8192 tokens and one request. gpu-memory-utilization alone would reserve 0.35 x 122 GiB.
docker run -d --name fermata-spark --restart unless-stopped --gpus all \
  --shm-size=4g -p "127.0.0.1:$port:8000" --env VLLM_API_KEY -e HF_HUB_OFFLINE=1 \
  --volume "$models:/models/gemma-4-E4B-it:ro" --volume fermata-vllm-cache:/root/.cache/vllm \
  "$image" /models/gemma-4-E4B-it --served-model-name "$model" \
  --host 0.0.0.0 --port 8000 --max-model-len 8192 --max-num-seqs 1 \
  --gpu-memory-utilization 0.2 --kv-cache-memory-bytes 2147483648 \
  --no-enable-log-requests --limit-mm-per-prompt '{"image":0,"video":0,"audio":1}'
tailscale serve --bg --tcp "$port" "tcp://127.0.0.1:$port"
printf 'Čekám na model (první start kompiluje, asi 8 minut)\n'
for ((n=0;n<90;n++)); do
  if curl --noproxy '*' -fs --max-time 4 "http://127.0.0.1:$port/health" >/dev/null; then
    echo "Model připraven. Adresa pro k3s je http://$ip:$port/v1/chat/completions"
    exit 0
  fi
  docker inspect -f '{{.State.Running}}' fermata-spark | grep -q true || break
  sleep 10
done
echo 'Model ještě není připraven. Zkontroluj docker logs fermata-spark.' >&2
exit 1
