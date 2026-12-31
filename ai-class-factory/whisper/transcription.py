"""OpenAI Whisper transcription wrapper (CPU-friendly tiny/base default)."""
from pathlib import Path
from typing import Dict, Any
import shutil
import subprocess


def is_whisper_available() -> bool:
    return shutil.which("whisper") is not None


def transcribe_audio(
    audio_path: Path,
    out_dir: Path,
    language: str = "hi",
    model_name: str = "tiny",
) -> Dict[str, Any]:
    out_dir.mkdir(parents=True, exist_ok=True)
    if not is_whisper_available():
        raise RuntimeError("Whisper CLI not found on PATH. Install with: pip install openai-whisper")

    cmd = [
        "whisper",
        str(audio_path),
        "--model", model_name,
        "--language", language,
        "--output_format", "all",
        "--output_dir", str(out_dir),
        "--fp16", "False",  # Required on CPU-only Intel graphics laptops
    ]
    subprocess.run(cmd, check=True)
    stem = audio_path.stem
    return {
        "srt": out_dir / f"{stem}.srt",
        "vtt": out_dir / f"{stem}.vtt",
        "txt": out_dir / f"{stem}.txt",
    }
