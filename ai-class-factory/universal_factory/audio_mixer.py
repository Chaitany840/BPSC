"""Universal Master Prompt — Steps 8 & 9: Audio Production, Royalty-Free Ambient Bed & FFmpeg Mixing."""
import subprocess
import wave
from pathlib import Path
from typing import List
import numpy as np
import shutil


def _ffmpeg() -> str:
    return shutil.which("ffmpeg") or "ffmpeg"


def _probe_dur(path: Path) -> float:
    ffprobe = shutil.which("ffprobe") or "ffprobe"
    res = subprocess.run(
        [ffprobe, "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        capture_output=True, text=True, check=True,
    )
    return float(res.stdout.strip())


def generate_ambient_documentary_wav(out_wav: Path, duration_sec: float, sample_rate: int = 24000) -> Path:
    """Synthesizes a soft, warm, 100% original royalty-free ambient documentary chord bed."""
    n = int(sample_rate * max(2.0, duration_sec))
    t = np.linspace(0.0, duration_sec, n, endpoint=False)
    # Soft warm D-minor/A ambient harmonic drone (never competes with teacher voice)
    pad = (
        0.45 * np.sin(2 * np.pi * 146.83 * t)
        + 0.30 * np.sin(2 * np.pi * 220.00 * t)
        + 0.18 * np.sin(2 * np.pi * 293.66 * t)
        + 0.12 * np.sin(2 * np.pi * 329.63 * t)
    )
    lfo = 0.72 + 0.28 * np.sin(2 * np.pi * 0.08 * t)
    audio = pad * lfo * 0.055  # ~ -25 dB gentle bed
    fade_n = min(sample_rate * 2, n // 4)
    if fade_n > 0:
        audio[:fade_n] *= np.linspace(0.0, 1.0, fade_n)
        audio[-fade_n:] *= np.linspace(1.0, 0.0, fade_n)
    pcm = np.clip(audio * 32767.0, -32768, 32767).astype(np.int16)
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(pcm.tobytes())
    return out_wav


def assemble_documentary_mp4(
    scene_mp4s: List[Path],
    narration_mp3: Path,
    subtitle_srt: Path | None,
    out_mp4: Path,
    width: int = 1280,
    height: int = 720,
    fps: int = 24,
    include_ambient: bool = True,
) -> Path:
    ffmpeg = _ffmpeg()
    target_dur = _probe_dur(narration_mp3)
    src_dur = sum(_probe_dur(p) for p in scene_mp4s)
    concat_txt = out_mp4.parent / "_doc_concat.txt"
    base_reel = out_mp4.parent / "_doc_reel.mp4"

    # Normalize all clips (including Manim scene 8) to identical width x height & fps before concat
    norm_clips: List[Path] = []
    for idx, p in enumerate(scene_mp4s):
        np_p = out_mp4.parent / f"_norm_{idx:02d}.mp4"
        subprocess.run(
            [
                ffmpeg, "-y", "-i", str(p),
                "-vf", f"scale={width}:{height}:force_original_aspect_ratio=decrease,pad={width}:{height}:(ow-iw)/2:(oh-ih)/2,format=yuv420p",
                "-r", str(fps), "-an",
                "-c:v", "libx264", "-preset", "veryfast", "-crf", "22",
                str(np_p),
            ],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        norm_clips.append(np_p)

    concat_txt.write_text("\n".join(f"file '{str(c.resolve()).replace(chr(92), '/')}'" for c in norm_clips) + "\n", encoding="utf-8")
    subprocess.run([ffmpeg, "-y", "-f", "concat", "-safe", "0", "-i", str(concat_txt), "-c", "copy", str(base_reel)], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    stretch = max(1.0, target_dur / max(0.5, src_dur))

    mixed_audio = out_mp4.parent / "_mixed_audio.m4a"
    if include_ambient:
        amb_wav = out_mp4.parent / "_ambient_bed.wav"
        generate_ambient_documentary_wav(amb_wav, target_dur)
        subprocess.run(
            [
                ffmpeg, "-y",
                "-i", str(narration_mp3),
                "-i", str(amb_wav),
                "-filter_complex", "[0:a]volume=1.0[v];[1:a]volume=0.22[m];[v][m]amix=inputs=2:duration=first:dropout_transition=2[out]",
                "-map", "[out]", "-c:a", "aac", "-b:a", "128k",
                str(mixed_audio),
            ],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        amb_wav.unlink(missing_ok=True)
    else:
        subprocess.run([ffmpeg, "-y", "-i", str(narration_mp3), "-c:a", "aac", "-b:a", "128k", str(mixed_audio)], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    has_subs = bool(subtitle_srt and subtitle_srt.exists() and subtitle_srt.stat().st_size > 0)
    cmd = [ffmpeg, "-y", "-i", str(base_reel), "-i", str(mixed_audio)]
    if has_subs:
        cmd.extend(["-i", str(subtitle_srt)])
    cmd.extend(["-map", "0:v:0", "-map", "1:a:0"])
    if has_subs:
        cmd.extend(["-map", "2:s:0", "-c:s", "mov_text"])
    cmd.extend([
        "-vf", f"setpts={stretch:.3f}*PTS,format=yuv420p",
        "-r", str(fps),
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "23",
        "-movflags", "+faststart",
        "-c:a", "copy",
        "-t", f"{target_dur:.2f}",
        str(out_mp4),
    ])
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    # Clean temps
    for c in norm_clips:
        c.unlink(missing_ok=True)
    concat_txt.unlink(missing_ok=True)
    base_reel.unlink(missing_ok=True)
    mixed_audio.unlink(missing_ok=True)
    return out_mp4
