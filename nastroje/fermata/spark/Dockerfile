# vLLM 0.32.0 is multi-arch (arm64), built for CUDA 13 and verified on the DGX Spark (GB10) with Gemma 4 E4B audio.
# Only the audio decoders are added; vLLM itself is not reinstalled (a plain `vllm[audio]` install can replace it).
FROM vllm/vllm-openai:v0.32.0
RUN uv pip install --python "$(command -v python3)" av scipy soundfile soxr 'mistral_common[audio]' && \
    python3 -c 'import vllm, soundfile, soxr, av; assert vllm.__version__ == "0.32.0", vllm.__version__'
ENV VLLM_NO_USAGE_STATS=1 HF_HUB_DISABLE_TELEMETRY=1 DO_NOT_TRACK=1
