"""BPSC PrepZone + Bihar Daroga Academy — AI Class Factory CLI.

Sequential, CPU-friendly pipeline optimized for Windows 11 / Intel i5-1235U / 8 GB RAM:
  Gemini Script -> Edge TTS -> Pillow Slides -> Optional Blender 3D -> Whisper Subtitles
  -> FFmpeg Compose (720p + 480p) -> Validate -> Export PDF Notes -> Await Admin Approval
  -> Optional Cloudflare R2 Upload
"""
import argparse
import importlib.util
import json
import shutil
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass


def _load_local_module(module_name: str, rel_path: str):
    """Avoids package name collision with globally installed `openai-whisper` (`whisper`)."""
    spec = importlib.util.spec_from_file_location(module_name, BASE_DIR / rel_path)
    if spec is None or spec.loader is None:
        raise ImportError(f"Could not load local module {rel_path}")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


from config import FactoryConfig
from generators.gemini_script import generate_lesson_script
from generators.lesson_planner import extract_full_narration, export_notes_pdf
from generators.slides import render_slides
from tts.edge_tts_generator import generate_narration_mp3
_whisper_tx = _load_local_module("local_whisper_transcription", "whisper/transcription.py")
_whisper_sub = _load_local_module("local_whisper_subtitles", "whisper/subtitle_generator.py")
is_whisper_available = _whisper_tx.is_whisper_available
transcribe_audio = _whisper_tx.transcribe_audio
generate_simple_vtt = _whisper_sub.generate_simple_vtt
validate_subtitle_file = _whisper_sub.validate_subtitle_file
from ffmpeg.audio_processor import normalize_audio, probe_duration_seconds
from ffmpeg.video_composer import compose_lesson_video
from ffmpeg.video_encoder import extract_thumbnail, transcode_mp4
from blender.render_manager import find_blender, render_optional_3d_intro, render_subject_3d_clip
from storage.r2_uploader import upload_asset_to_r2
from validators.lesson_validator import validate_rendered_video, validate_script


def check_environment(cfg: FactoryConfig) -> int:
    checks = {
        "python": sys.version.split()[0],
        "ffmpeg": shutil.which("ffmpeg") or "MISSING",
        "ffprobe": shutil.which("ffprobe") or "MISSING",
        "edge-tts": shutil.which("edge-tts") or "MISSING",
        "whisper": shutil.which("whisper") or "MISSING",
        "blender": find_blender(cfg.blender_path) or "NOT_FOUND (optional for 3D)",
        "GEMINI_API_KEY": "CONFIGURED" if cfg.gemini_api_key else "NOT_SET (offline draft mode)",
        "CLOUDFLARE_R2": "CONFIGURED" if (cfg.r2_account_id and cfg.r2_access_key_id) else "NOT_SET (local export only)",
    }
    print("=== AI Class Factory Environment Check ===")
    for k, v in checks.items():
        print(f"  {k:16s}: {v}")
    return 0


def run_pipeline(args: argparse.Namespace, cfg: FactoryConfig, preloaded_script: dict | None = None, custom_out_dir: Path | None = None) -> int:
    cfg.ensure_dirs()
    out_dir = custom_out_dir if custom_out_dir is not None else (cfg.exports_dir / args.lesson)
    tmp_dir = out_dir / "_tmp"
    out_dir.mkdir(parents=True, exist_ok=True)
    tmp_dir.mkdir(parents=True, exist_ok=True)

    if preloaded_script is not None:
        print(f"[1/7] Using pre-generated script ({args.exam} • {args.lang})...")
        script = preloaded_script
    else:
        print(f"[1/7] Generating script ({args.exam} • {args.lang})...")
        script = generate_lesson_script(
            exam_id=args.exam,
            subject=args.subject,
            chapter=args.chapter,
            topic=args.topic,
            language=args.lang,
            api_key=cfg.gemini_api_key,
            model=cfg.gemini_model,
        )
    issues = validate_script(script)
    if issues:
        raise RuntimeError(f"Script validation failed: {issues}")
    script_path = out_dir / "script.json"
    script_path.write_text(json.dumps(script, ensure_ascii=False, indent=2), encoding="utf-8")

    print("[2/7] Generating Edge TTS narration (online service)...")
    narration = extract_full_narration(script)
    raw_mp3 = out_dir / f"narration-{args.lang}.mp3"
    if raw_mp3.exists() and raw_mp3.stat().st_size > 1000:
        print(f"      [CACHE] Reusing existing {raw_mp3.name}")
    else:
        generate_narration_mp3(narration, raw_mp3, language=args.lang, gender=args.voice_gender)
    norm_m4a = tmp_dir / f"narration-{args.lang}.m4a"
    normalize_audio(raw_mp3, norm_m4a, bitrate=cfg.audio_bitrate)
    duration = probe_duration_seconds(norm_m4a)
    print(f"      Narration duration: {duration:.1f}s")

    print("[3/7] Rendering 1280x720 slides...")
    slides = render_slides(script, tmp_dir / "slides", width=cfg.video_width, height=cfg.video_height)

    if args.blender:
        print("[3b]  Rendering optional Blender 3D intro...")
        render_optional_3d_intro(script["title"], tmp_dir, cfg.blender_path)

    print("[4/7] Generating subtitles...")
    srt_path = out_dir / f"subtitles-{args.lang}.srt"
    vtt_path = out_dir / f"subtitles-{args.lang}.vtt"
    if validate_subtitle_file(vtt_path) and srt_path.exists() and srt_path.stat().st_size > 0:
        print(f"      [CACHE] Reusing existing {srt_path.name} & {vtt_path.name}")
    elif not args.skip_whisper and is_whisper_available():
        res = transcribe_audio(raw_mp3, tmp_dir / "whisper_out", language=args.lang, model_name=cfg.whisper_model)
        if res["srt"].exists():
            shutil.move(str(res["srt"]), str(srt_path))
        if res["vtt"].exists():
            shutil.move(str(res["vtt"]), str(vtt_path))
    else:
        generate_simple_vtt(narration, duration, vtt_path)
    if not validate_subtitle_file(vtt_path):
        generate_simple_vtt(narration, duration, vtt_path)

    print("[5/7] Composing 720p MP4 & 480p mobile MP4 with FFmpeg...")
    video_720 = out_dir / f"video-{args.lang}-720p.mp4"
    compose_lesson_video(
        slides=slides,
        audio_path=norm_m4a,
        out_mp4=video_720,
        fps=cfg.video_fps,
        preset=cfg.ffmpeg_preset,
        crf=cfg.ffmpeg_crf,
        subtitle_srt=srt_path if srt_path.exists() else None,
    )
    video_480 = out_dir / f"video-{args.lang}-480p.mp4"
    transcode_mp4(video_720, video_480, height=480, preset=cfg.ffmpeg_preset, crf=28)

    if not validate_rendered_video(video_720):
        raise RuntimeError("Rendered 720p video failed integrity validation.")

    print("[6/7] Generating thumbnail & study notes PDF...")
    thumb = extract_thumbnail(video_720, out_dir / f"thumbnail-{args.lang}.jpg", at_sec=1.0)
    notes_file = out_dir / f"notes-{args.lang}.pdf"
    if not notes_file.exists():
        notes_file = export_notes_pdf(script, notes_file)

    # Enforce approval gate: NEVER auto-publish without --approve-upload
    manifest = {
        "lesson_id": args.lesson,
        "exam_id": args.exam,
        "language": args.lang,
        "status": "awaiting_approval",
        "duration_sec": round(duration, 1),
        "narration_mp3": str(raw_mp3.name),
        "video_720p": str(video_720.name),
        "video_480p": str(video_480.name),
        "thumbnail": str(thumb.name),
        "subtitle_srt": str(srt_path.name) if srt_path.exists() else None,
        "subtitle_vtt": str(vtt_path.name),
        "notes": str(notes_file.name),
    }

    if args.approve_upload:
        print("[7/7] Admin approval flag set -> uploading assets to Cloudflare R2...")
        prefix = f"{args.exam.lower()}/{args.lesson}"
        manifest["r2"] = {
            "video_720p": upload_asset_to_r2(video_720, f"{prefix}/video_720p.mp4", "video/mp4", cfg),
            "video_480p": upload_asset_to_r2(video_480, f"{prefix}/video_480p.mp4", "video/mp4", cfg),
            "thumbnail": upload_asset_to_r2(thumb, f"{prefix}/thumbnail.jpg", "image/jpeg", cfg),
            "subtitle_vtt": upload_asset_to_r2(vtt_path, f"{prefix}/subtitles.vtt", "text/vtt", cfg),
        }
        manifest["status"] = "published"
    else:
        print("[7/7] Saved locally with status='awaiting_approval'. Review before passing --approve-upload.")

    (out_dir / f"manifest-{args.lang}.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    shutil.rmtree(tmp_dir, ignore_errors=True)
    print(f"Done! Output folder: {out_dir}")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="BPSC PrepZone AI Class Factory")
    parser.add_argument("--check-env", action="store_true", help="Inspect Python, FFmpeg, Whisper, Edge TTS, Blender, and keys")
    parser.add_argument("--lesson", default="dar-les-001", help="Unique lesson ID")
    parser.add_argument("--exam", default="BIHAR_DAROGA", choices=["BPSC", "BIHAR_DAROGA"])
    parser.add_argument("--subject", default="History")
    parser.add_argument("--chapter", default="Freedom Struggle")
    parser.add_argument("--topic", default="Champaran Satyagraha 1917")
    parser.add_argument("--lang", default="hi", choices=["hi", "en"])
    parser.add_argument("--voice-gender", default="male", choices=["male", "female"])
    parser.add_argument("--skip-whisper", action="store_true", help="Use fast timed VTT draft instead of Whisper")
    parser.add_argument("--blender", action="store_true", help="Render optional 3D intro scene with Blender")
    parser.add_argument("--blender-3d-lesson", action="store_true", help="Render full 6-scene Cinematic 3D Champaran Satyagraha 1917 lesson")
    parser.add_argument("--preset", default="cinematic_history", help="3D Visual Quality preset ID")
    parser.add_argument("--settings-json", help="Path to custom 3D render_settings.json exported from Admin Panel")
    parser.add_argument("--scene", type=int, help="Regenerate a single 3D scene (1..6)")
    parser.add_argument("--preview", action="store_true", help="Fast low-res 3D preview render")
    parser.add_argument("--subject-3d", choices=["geography", "physics", "chemistry", "biology", "mathematics", "reasoning"], help="Render a reusable subject-specific 3D clip with Blender")
    parser.add_argument("--approve-upload", action="store_true", help="Explicit admin approval to upload to Cloudflare R2")
    args = parser.parse_args()

    cfg = FactoryConfig()
    if args.check_env:
        return check_environment(cfg)
    if args.blender_3d_lesson:
        import subprocess
        cmd = [sys.executable, str(BASE_DIR / "render_champaran_3d.py"), "--preset", args.preset]
        if args.settings_json:
            cmd.extend(["--settings-json", args.settings_json])
        if args.scene:
            cmd.extend(["--scene", str(args.scene)])
        if args.preview:
            cmd.append("--preview")
        return subprocess.call(cmd)
    if args.subject_3d:
        out = cfg.exports_dir / "subject_3d"
        clip = render_subject_3d_clip(args.subject_3d, args.topic, out, cfg.blender_path)
        print(f"Subject 3D clip rendered: {clip}")
        return 0 if clip else 1
    return run_pipeline(args, cfg)


if __name__ == "__main__":
    raise SystemExit(main())
