"""Extracts real per-frame audio amplitude envelope via FFmpeg PCM for Blender lip-sync animation."""
import array
import json
import math
import subprocess
from pathlib import Path
from typing import List
from ffmpeg.audio_processor import ensure_ffmpeg


def extract_lipsync_envelope(audio_path: Path, fps: int = 16, out_json: Path | None = None) -> List[float]:
    ffmpeg = ensure_ffmpeg()
    sample_rate = 8000
    cmd = [
        ffmpeg, "-v", "error", "-i", str(audio_path),
        "-f", "s16le", "-acodec", "pcm_s16le", "-ac", "1", "-ar", str(sample_rate), "-",
    ]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    samples = array.array("h")
    samples.frombytes(raw[: len(raw) - (len(raw) % 2)])
    if not samples:
        return [0.0]

    chunk = max(1, sample_rate // fps)
    rms_vals: List[float] = []
    for i in range(0, len(samples), chunk):
        seg = samples[i : i + chunk]
        mean_sq = sum(s * s for s in seg) / len(seg)
        rms_vals.append(math.sqrt(mean_sq))

    peak = max(rms_vals) or 1.0
    env = [round(min(1.0, v / (peak * 0.65)), 3) for v in rms_vals]

    if out_json is not None:
        out_json.parent.mkdir(parents=True, exist_ok=True)
        out_json.write_text(json.dumps({"fps": fps, "values": env}), encoding="utf-8")
    return env
