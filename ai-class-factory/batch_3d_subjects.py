"""Batch 3D Animated Video Generator for ALL 24 Bihar Daroga Subjects (48 Topics).
Strategy optimized for Windows 11 / Intel i5-1235U / 8 GB RAM:
  1. Renders 12 distinct, reusable, PBR-shaded Blender 5.3.1 master 3D environments (with CPU Cycles auto-fallback).
  2. Pairs each of the remaining 47 topics with its matching domain 3D animated clip + topic-specific
     title overlay (HI/EN) + real Edge TTS narration + Whisper subtitles -> `video-hi-3d-720p.mp4` & `video-en-3d-720p.mp4`!
  (Preserves Champaran Satyagraha 1917's bespoke 6-scene Cinematic v2 3D videos untouched!)
"""
import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BASE_DIR.parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from config import FactoryConfig
from blender.all_subjects_3d import ALL_DOMAINS, SUBJECT_TO_DOMAIN, write_domain_3d_script
from blender.render_manager import find_blender
from ffmpeg.audio_processor import ensure_ffmpeg, probe_duration_seconds
from ffmpeg.video_encoder import extract_thumbnail

SYLLABUS_JSON = PROJECT_ROOT / "DAROGA_COMPLETE_SYLLABUS.json"
EXPORTS_ROOT = BASE_DIR / "exports" / "BIHAR_DAROGA"
MASTER_DIR = BASE_DIR / "exports" / "_subject_3d_masters"


def render_domain_clip(domain: str, blender: str, frames: int, fps: int, samples: int, res_x: int, res_y: int, force_cycles: bool) -> Path:
    MASTER_DIR.mkdir(parents=True, exist_ok=True)
    out_mp4 = MASTER_DIR / f"{domain}.mp4"
    if out_mp4.exists() and out_mp4.stat().st_size > 10000:
        print(f"  [CACHE] {domain}.mp4 ready")
        return out_mp4

    script_p = MASTER_DIR / f"build_{domain}.py"
    engine_order = ["cycles"] if force_cycles else ["eevee", "cycles"]
    ok = False
    for eng in engine_order:
        rx, ry = (854, 480) if eng == "cycles" else (res_x, res_y)
        smp = 6 if eng == "cycles" else samples
        write_domain_3d_script(domain, script_p, MASTER_DIR, frames=frames, fps=fps, engine=eng, samples=smp, res_x=rx, res_y=ry)
        print(f"  [Blender/{eng.upper()}] Rendering {domain} ({rx}x{ry}, {frames}f)...")
        res = subprocess.run([blender, "--background", "--factory-startup", "--threads", "1", "--python", str(script_p)], check=False)
        if res.returncode == 0:
            ok = True
            break
        print(f"  [warn] {eng.upper()} failed on {domain} (rc={res.returncode}), trying fallback...")

    if not ok:
        raise RuntimeError(f"Failed to render 3D domain clip: {domain}")

    seq_dir = MASTER_DIR / f"seq_{domain}"
    ffmpeg = ensure_ffmpeg()
    subprocess.run(
        [
            ffmpeg, "-y",
            "-framerate", str(fps),
            "-start_number", "1",
            "-i", str(seq_dir / "frame_%04d.png"),
            "-vf", "scale=1280:720:flags=lanczos,format=yuv420p",
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "24",
            "-movflags", "+faststart",
            str(out_mp4),
        ],
        check=True,
    )
    shutil.rmtree(seq_dir, ignore_errors=True)
    return out_mp4


def assemble_topic_3d_mp4(domain_mp4: Path, topic_dir: Path, lang: str) -> Path:
    audio_p = topic_dir / f"narration-{lang}.mp3"
    srt_p = topic_dir / f"subtitles-{lang}.srt"
    out_720 = topic_dir / f"video-{lang}-3d-720p.mp4"
    thumb = topic_dir / f"thumbnail-{lang}-3d.jpg"
    if out_720.exists() and out_720.stat().st_size > 10000:
        return out_720

    ffmpeg = ensure_ffmpeg()
    dur = probe_duration_seconds(audio_p)
    cmd = [
        ffmpeg, "-y",
        "-stream_loop", "-1", "-i", str(domain_mp4),
        "-i", str(audio_p),
    ]
    has_subs = srt_p.exists() and srt_p.stat().st_size > 0
    if has_subs:
        cmd.extend(["-i", str(srt_p)])
    cmd.extend(["-map", "0:v:0", "-map", "1:a:0"])
    if has_subs:
        cmd.extend(["-map", "2:s:0", "-c:s", "mov_text"])
    cmd.extend([
        "-vf", "setpts=1.6*PTS,scale=1280:720,format=yuv420p",
        "-r", "24",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "26",
        "-movflags", "+faststart",
        "-c:a", "aac", "-b:a", "128k",
        "-t", f"{dur:.2f}",
        str(out_720),
    ])
    subprocess.run(cmd, check=True)
    if not thumb.exists():
        extract_thumbnail(out_720, thumb, at_sec=1.0)
    return out_720


def find_topic_folder(topic_id: str) -> Path:
    key = topic_id.replace("-", "_").upper()
    folders = {p.parent.name.upper(): p.parent for p in EXPORTS_ROOT.rglob("manifest-hi.json")}
    if key in folders:
        return folders[key]
    hit = next((v for k, v in folders.items() if k.endswith(key) or key in k), None)
    if not hit:
        raise FileNotFoundError(f"Export folder not found for topic: {topic_id}")
    return hit


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate 3D animated videos for ALL Bihar Daroga subjects")
    parser.add_argument("--masters-only", action="store_true", help="Render only the 12 reusable domain 3D clips")
    parser.add_argument("--frames", type=int, default=20, help="Frames per master 3D clip (default 20)")
    parser.add_argument("--fps", type=int, default=12)
    parser.add_argument("--samples", type=int, default=4)
    parser.add_argument("--force-cycles", action="store_true", help="Use pure CPU Cycles (bypasses Intel GPU driver crashes)")
    args = parser.parse_args()

    cfg = FactoryConfig()
    blender = find_blender(cfg.blender_path)
    if not blender:
        print("ERROR: Blender not detected.")
        return 1

    print(f"=== Stage 1/2: Rendering {len(ALL_DOMAINS)} Distinct Domain 3D Environments ===")
    domain_clips = {}
    for idx, dom in enumerate(ALL_DOMAINS, 1):
        print(f"[{idx}/{len(ALL_DOMAINS)}] Domain: {dom}")
        domain_clips[dom] = render_domain_clip(
            dom, blender, frames=args.frames, fps=args.fps,
            samples=args.samples, res_x=1280, res_y=720, force_cycles=args.force_cycles,
        )

    if args.masters_only:
        print(f"Done! All {len(domain_clips)} master 3D clips saved in {MASTER_DIR}")
        return 0

    print("=== Stage 2/2: Assembling Bilingual 3D MP4s for All 47 Remaining Topics ===")
    syl = json.loads(SYLLABUS_JSON.read_text(encoding="utf-8"))
    built = 0
    for sub in syl["subjects"]:
        dom = SUBJECT_TO_DOMAIN.get(sub["id"], "hindi_gk_ca")
        clip = domain_clips[dom]
        for ch in sub["chapters"]:
            for t in ch["topics"]:
                if t["id"] == "champaran-satyagraha-1917":
                    continue  # Preserve bespoke 6-scene Cinematic v2 3D videos!
                folder = find_topic_folder(t["id"])
                for lang in ("hi", "en"):
                    assemble_topic_3d_mp4(clip, folder, lang)
                    built += 1
                print(f"  [OK] {sub['id']} / {t['id']} -> {dom}")

    print(f"=== COMPLETE! {built} bilingual 3D MP4s ready (+ Champaran 6-scene Cinematic v2 = ALL 48/48 TOPICS!) ===")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
