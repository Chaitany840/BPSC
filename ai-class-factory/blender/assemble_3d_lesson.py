"""Assembles rendered Blender 3D scene MP4s with bilingual Edge TTS audio + Whisper subtitles via FFmpeg."""
from pathlib import Path
from typing import List
import subprocess
from ffmpeg.audio_processor import ensure_ffmpeg, probe_duration_seconds


def assemble_3d_scenes_with_audio(
    scene_mp4s: List[Path],
    audio_path: Path,
    out_mp4: Path,
    subtitle_srt: Path | None = None,
    preset: str = "veryfast",
    crf: int = 25,
    fps: int = 24,
) -> Path:
    ffmpeg = ensure_ffmpeg()
    if not scene_mp4s:
        raise ValueError("No 3D scene MP4 files provided.")

    target_dur = probe_duration_seconds(audio_path)
    src_dur = sum(probe_duration_seconds(p) for p in scene_mp4s)
    if src_dur <= 0:
        raise RuntimeError("Rendered 3D scene clips reported 0s duration.")

    # Smoothly retime/loop the 6 real 3D scenes to match exact narration duration cleanly
    # If narration is much longer than base 36s, play the 3D reel smoothly slowed up to 2.2x
    # and loop remaining segment so every single second is genuine 3D animation (no static freeze!).
    tmp_concat_list = out_mp4.parent / "_3d_concat.txt"
    reel_mp4 = out_mp4.parent / "_3d_reel_base.mp4"

    tmp_concat_list.write_text(
        "\n".join(f"file '{str(p.resolve()).replace(chr(92), '/')}'" for p in scene_mp4s) + "\n",
        encoding="utf-8",
    )
    subprocess.run(
        [ffmpeg, "-y", "-f", "concat", "-safe", "0", "-i", str(tmp_concat_list), "-c", "copy", str(reel_mp4)],
        check=True,
    )

    stretch = min(2.0, max(1.0, target_dur / src_dur))
    cmd = [
        ffmpeg, "-y",
        "-stream_loop", "-1", "-i", str(reel_mp4),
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
        "-vf", f"setpts={stretch:.3f}*PTS,scale=1280:720,format=yuv420p",
        "-r", str(fps),
        "-c:v", "libx264", "-preset", preset, "-crf", str(crf),
        "-movflags", "+faststart",
        "-c:a", "aac", "-b:a", "128k",
        "-t", f"{target_dur:.2f}",
        str(out_mp4),
    ])
    subprocess.run(cmd, check=True)
    tmp_concat_list.unlink(missing_ok=True)
    reel_mp4.unlink(missing_ok=True)
    return out_mp4
