"""Browser-compatible H.264/AAC MP4 compression helpers (480p & 720p)."""
from pathlib import Path
import subprocess
from ffmpeg.audio_processor import ensure_ffmpeg


def transcode_mp4(
    input_video: Path,
    output_mp4: Path,
    height: int = 720,
    preset: str = "veryfast",
    crf: int = 26,
) -> Path:
    ffmpeg = ensure_ffmpeg()
    subprocess.run(
        [
            ffmpeg, "-y", "-i", str(input_video),
            "-vf", f"scale=-2:{height}",
            "-c:v", "libx264", "-preset", preset, "-crf", str(crf),
            "-pix_fmt", "yuv420p", "-movflags", "+faststart",
            "-c:a", "aac", "-b:a", "96k" if height <= 480 else "128k",
            str(output_mp4),
        ],
        check=True,
    )
    return output_mp4


def extract_thumbnail(input_video: Path, out_jpg: Path, at_sec: float = 1.0) -> Path:
    ffmpeg = ensure_ffmpeg()
    subprocess.run(
        [
            ffmpeg, "-y", "-ss", str(at_sec), "-i", str(input_video),
            "-frames:v", "1", "-q:v", "2", str(out_jpg),
        ],
        check=True,
    )
    return out_jpg
