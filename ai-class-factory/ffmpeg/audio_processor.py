"""FFmpeg audio normalization & duration probe."""
from pathlib import Path
import shutil
import subprocess


def ensure_ffmpeg() -> str:
    exe = shutil.which("ffmpeg")
    if not exe:
        raise RuntimeError("FFmpeg not found on PATH. Install FFmpeg before rendering videos.")
    return exe


def probe_duration_seconds(media_path: Path) -> float:
    ffprobe = shutil.which("ffprobe")
    if not ffprobe:
        raise RuntimeError("ffprobe not found on PATH.")
    out = subprocess.check_output(
        [
            ffprobe, "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", str(media_path),
        ],
        text=True,
    ).strip()
    return float(out)


def normalize_audio(input_mp3: Path, output_m4a: Path, bitrate: str = "128k") -> Path:
    ffmpeg = ensure_ffmpeg()
    subprocess.run(
        [
            ffmpeg, "-y", "-i", str(input_mp3),
            "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
            "-c:a", "aac", "-b:a", bitrate, "-ar", "44100",
            str(output_m4a),
        ],
        check=True,
    )
    return output_m4a
