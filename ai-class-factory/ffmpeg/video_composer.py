"""Combines rendered slides, normalized audio, and optional subtitles into MP4 via FFmpeg."""
from pathlib import Path
from typing import List, Optional
import subprocess
from ffmpeg.audio_processor import ensure_ffmpeg, probe_duration_seconds


def compose_lesson_video(
    slides: List[Path],
    audio_path: Path,
    out_mp4: Path,
    fps: int = 24,
    preset: str = "veryfast",
    crf: int = 26,
    subtitle_srt: Optional[Path] = None,
) -> Path:
    ffmpeg = ensure_ffmpeg()
    if not slides:
        raise ValueError("No slide images supplied to video composer.")
    duration = probe_duration_seconds(audio_path)
    per_slide = max(2.0, duration / len(slides))

    concat_file = out_mp4.parent / "_slides_concat.txt"
    lines = []
    for slide in slides:
        escaped = str(slide.resolve()).replace("\\", "/").replace("'", "'\\''")
        lines.append(f"file '{escaped}'")
        lines.append(f"duration {per_slide:.2f}")
    # FFmpeg concat demuxer requires repeating the final image
    last = str(slides[-1].resolve()).replace("\\", "/").replace("'", "'\\''")
    lines.append(f"file '{last}'")
    concat_file.write_text("\n".join(lines) + "\n", encoding="utf-8")

    # All -i inputs MUST come before output encoding options in FFmpeg
    cmd = [
        ffmpeg, "-y",
        "-f", "concat", "-safe", "0", "-i", str(concat_file),
        "-i", str(audio_path),
    ]
    has_subs = bool(subtitle_srt and subtitle_srt.exists() and subtitle_srt.stat().st_size > 0)
    if has_subs:
        cmd.extend(["-i", str(subtitle_srt)])

    cmd.extend([
        "-map", "0:v:0",
        "-map", "1:a:0",
    ])
    if has_subs:
        cmd.extend(["-map", "2:s:0", "-c:s", "mov_text"])

    cmd.extend([
        "-r", str(fps),
        "-c:v", "libx264", "-preset", preset, "-crf", str(crf),
        "-pix_fmt", "yuv420p", "-movflags", "+faststart",
        "-c:a", "aac", "-b:a", "128k",
        "-shortest",
        str(out_mp4),
    ])
    subprocess.run(cmd, check=True)
    concat_file.unlink(missing_ok=True)
    return out_mp4
