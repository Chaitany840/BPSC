"""Renders the complete 6-scene Blender 5.3.1 3D animated Champaran Satyagraha (1917) class
and muxes it with existing Hindi & English Edge TTS narrations + Whisper subtitles.
Optimized for Windows 11 / Intel i5-1235U / 8 GB RAM (CPU-only BLENDER_EEVEE).
"""
import argparse
import json
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from config import FactoryConfig
from blender.render_manager import render_champaran_3d_scenes
from blender.assemble_3d_lesson import assemble_3d_scenes_with_audio
from ffmpeg.video_encoder import extract_thumbnail, transcode_mp4
from ffmpeg.audio_processor import probe_duration_seconds
from validators.lesson_validator import validate_rendered_video

CHAMPARAN_DIR = (
    BASE_DIR
    / "exports"
    / "BIHAR_DAROGA"
    / "INDIAN_NATIONAL_MOVEMENT"
    / "FREEDOM_STRUGGLE"
    / "CHAMPARAN_SATYAGRAHA_1917"
)


def main() -> int:
    parser = argparse.ArgumentParser(description="Render Champaran Satyagraha 1917 3D animated lesson")
    parser.add_argument("--frames", type=int, default=64, help="Frames per 3D scene (default 64 = 4s @ 16fps)")
    parser.add_argument("--fps", type=int, default=16)
    parser.add_argument("--samples", type=int, default=8, help="Eevee TAA render samples (CPU-friendly default 8)")
    parser.add_argument("--force-rerender", action="store_true", help="Ignore cached 3D scene clips")
    args = parser.parse_args()

    cfg = FactoryConfig()
    if not CHAMPARAN_DIR.exists():
        print(f"ERROR: Champaran directory missing: {CHAMPARAN_DIR}")
        return 1

    hi_mp3 = CHAMPARAN_DIR / "narration-hi.mp3"
    en_mp3 = CHAMPARAN_DIR / "narration-en.mp3"
    if not hi_mp3.exists() or not en_mp3.exists():
        print("ERROR: Missing narration-hi.mp3 or narration-en.mp3 in Champaran folder.")
        return 1

    work_dir = CHAMPARAN_DIR / "_3d_build"
    print("[1/3] Rendering 6 real 3D animated scenes in Blender 5.3...")
    result = render_champaran_3d_scenes(
        work_dir=work_dir,
        audio_path=hi_mp3,
        custom_path=cfg.blender_path,
        frames_per_scene=args.frames,
        fps=args.fps,
        samples=args.samples,
        reuse_existing=not args.force_rerender,
    )
    scene_mp4s = result["scenes"]
    for p in scene_mp4s:
        if not p.exists() or p.stat().st_size == 0:
            raise RuntimeError(f"Expected 3D scene clip missing or empty: {p}")
    print(f"      All {len(scene_mp4s)} 3D scenes rendered successfully!")

    manifest_3d = {
        "lesson_id": "dar-les-001",
        "exam_id": "BIHAR_DAROGA",
        "topic": "Champaran Satyagraha 1917",
        "engine": "Blender 5.3.1 BLENDER_EEVEE + FFmpeg",
        "is_3d": True,
        "status": "awaiting_approval",
        "scenes": [p.name for p in scene_mp4s],
        "languages": {},
    }

    for lang in ("hi", "en"):
        print(f"[2/3] Assembling {lang.upper()} 3D 720p + 480p MP4 with narration & subtitles...")
        audio_p = CHAMPARAN_DIR / f"narration-{lang}.mp3"
        srt_p = CHAMPARAN_DIR / f"subtitles-{lang}.srt"
        out_720 = CHAMPARAN_DIR / f"video-{lang}-3d-720p.mp4"
        out_480 = CHAMPARAN_DIR / f"video-{lang}-3d-480p.mp4"
        thumb = CHAMPARAN_DIR / f"thumbnail-{lang}-3d.jpg"

        assemble_3d_scenes_with_audio(
            scene_mp4s=scene_mp4s,
            audio_path=audio_p,
            out_mp4=out_720,
            subtitle_srt=srt_p if srt_p.exists() else None,
            preset=cfg.ffmpeg_preset,
            crf=25,
            fps=24,
        )
        transcode_mp4(out_720, out_480, height=480, preset=cfg.ffmpeg_preset, crf=28)
        extract_thumbnail(out_720, thumb, at_sec=1.5)

        if not validate_rendered_video(out_720):
            raise RuntimeError(f"3D 720p video failed validation: {out_720}")
        if not validate_rendered_video(out_480):
            raise RuntimeError(f"3D 480p video failed validation: {out_480}")

        dur = probe_duration_seconds(out_720)
        manifest_3d["languages"][lang] = {
            "video_720p": out_720.name,
            "video_480p": out_480.name,
            "thumbnail": thumb.name,
            "duration_sec": round(dur, 1),
            "size_720p_mb": round(out_720.stat().st_size / 1048576, 2),
            "size_480p_mb": round(out_480.stat().st_size / 1048576, 2),
        }
        print(f"      {lang.upper()} OK: {out_720.name} ({manifest_3d['languages'][lang]['size_720p_mb']} MB, {dur:.1f}s)")

    out_manifest = CHAMPARAN_DIR / "manifest-3d.json"
    out_manifest.write_text(json.dumps(manifest_3d, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[3/3] Complete! Manifest saved to {out_manifest}")
    print(f"      Preview PNGs saved in {work_dir / '3d_scenes'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
