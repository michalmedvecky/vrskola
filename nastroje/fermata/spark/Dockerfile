FROM vllm/vllm-openai:v0.28.0
RUN uv pip install --python "$(command -v python3)" 'vllm[audio]==0.28.0' && \
    python3 -c 'import vllm, librosa, soundfile'
ENV VLLM_NO_USAGE_STATS=1 HF_HUB_DISABLE_TELEMETRY=1
