"""Renders the upgraded Cinematic v2 Blender 5.3.1 Champaran Satyagraha (1917) lesson.
Supports ALL Admin 3D Visual Quality presets & filters (--preset, --settings-json, --scene, --preview),
saves `render_settings.json` per job for exact resume/re-render fidelity, and runs automated 3D QC.
"""
import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from config import FactoryConfig
from blender.visual_config import load_settings, save_settings, VISUAL_PRESETS
from blender.asset_library import ensure_asset_library
from blender.storyboard import CHAMPARAN_STORYBOARD
from blender.textures import (
    make_india_bihar_champaran_map,
    make_smartboard_texture,
    make_timeline_card_texture,
    make_tinkathia_texture,
)
from blender.audio_sync import extract_lipsync_envelope
from blender.champaran_cinematic_script import write_champaran_cinematic_script
from blender.assemble_3d_lesson import assemble_3d_scenes_with_audio
from blender.render_manager import find_blender
from ffmpeg.audio_processor import ensure_ffmpeg, probe_duration_seconds
from ffmpeg.video_encoder import extract_thumbnail, transcode_mp4
from validators.qc_3d_validator import run_3d_qc_check

CHAMPARAN_DIR = (
    BASE_DIR
    / "exports"
    / "BIHAR_DAROGA"
    / "INDIAN_NATIONAL_MOVEMENT"
    / "FREEDOM_STRUGGLE"
    / "CHAMPARAN_SATYAGRAHA_1917"
)


def main() -> int:
    parser = argparse.ArgumentParser(description="Render Cinematic v2 Champaran Satyagraha 1917 3D Lesson")
    parser.add_argument("--preset", default="cinematic_history", choices=sorted(VISUAL_PRESETS.keys()))
    parser.add_argument("--settings-json", help="Path to custom Admin render_settings.json")
    parser.add_argument("--scene", type=int, help="Regenerate only one scene index (1..6)")
    parser.add_argument("--preview", action="store_true", help="Fast low-res preview mode (480p, fewer frames)")
    parser.add_argument("--frames", type=int, default=40, help="Frames per scene (default 40 for fast CPU renders)")
    parser.add_argument("--samples", type=int, default=0, help="Override Eevee/Cycles samples")
    parser.add_argument("--force-rerender", action="store_true", help="Re-render cached 3D scenes")
    parser.add_argument("--force-cycles", action="store_true", help="Skip Eevee and render missing scenes directly on CPU Cycles")
    parser.add_argument("--skip-mux", action="store_true", help="Render scenes & preview PNGs only")
    args = parser.parse_args()

    cfg = FactoryConfig()
    ensure_asset_library()
    settings = load_settings(Path(args.settings_json) if args.settings_json else None, args.preset)
    if args.preview:
        settings.render_quality = "480p"
        settings.samples_override = 4
        frames = min(args.frames, 16)
    else:
        frames = args.frames
    if args.samples > 0:
        settings.samples_override = args.samples

    if not CHAMPARAN_DIR.exists():
        print(f"ERROR: Missing directory {CHAMPARAN_DIR}")
        return 1

    hi_mp3 = CHAMPARAN_DIR / "narration-hi.mp3"
    en_mp3 = CHAMPARAN_DIR / "narration-en.mp3"
    if not hi_mp3.exists() or not en_mp3.exists():
        print("ERROR: Missing narration-hi.mp3 or narration-en.mp3.")
        return 1

    blender = find_blender(cfg.blender_path)
    if not blender:
        print("ERROR: Blender not found on PATH or Program Files.")
        return 1

    # Persist exact admin-selected settings & storyboard alongside job!
    work_dir = CHAMPARAN_DIR / "_3d_cinematic_v2"
    render_dir = work_dir / "3d_scenes"
    tex_dir = work_dir / "3d_textures"
    render_dir.mkdir(parents=True, exist_ok=True)
    tex_dir.mkdir(parents=True, exist_ok=True)
    save_settings(settings, CHAMPARAN_DIR / "render_settings.json")
    (CHAMPARAN_DIR / "storyboard.json").write_text(json.dumps(CHAMPARAN_STORYBOARD, indent=2), encoding="utf-8")

    # Preserve v1 preview thumbnails once so Admin UI can compare Before (v1) vs After (v2)!
    v1_scenes = CHAMPARAN_DIR / "_3d_build" / "3d_scenes"
    v1_bak = CHAMPARAN_DIR / "_v1_compare"
    if v1_scenes.exists() and not v1_bak.exists():
        v1_bak.mkdir(parents=True, exist_ok=True)
        for p in v1_scenes.glob("preview_scene_*.png"):
            shutil.copyfile(p, v1_bak / p.name)

    selected = [args.scene] if args.scene else [i for i in range(1, 7) if args.force_rerender or not (render_dir / f"seq_{i:02d}" / f"frame_{frames:04d}.png").exists() and not (render_dir / f"scene_{i:02d}.mp4").exists()]
    if args.scene and args.scene in range(1, 7):
        selected = [args.scene]
    elif not args.force_rerender:
        # Auto-resume! Skip scenes that already have complete 24-frame seq or encoded mp4!
        selected = [
            i for i in range(1, 7)
            if not (render_dir / f"scene_{i:02d}.mp4").exists()
            and not (render_dir / f"seq_{i:02d}" / f"frame_{frames:04d}.png").exists()
        ]
    else:
        selected = [1, 2, 3, 4, 5, 6]
    scene_mp4s = [render_dir / f"scene_{i:02d}.mp4" for i in range(1, 7)]
    need_render = bool(selected) or any(not p.exists() for p in scene_mp4s)

    if need_render:
        assets = {
            "board_intro": str(make_smartboard_texture(
                "Bihar Daroga Academy • Cinematic 3D Class",
                "Champaran Satyagraha (1917)",
                [
                    "First Civil Disobedience by Mahatma Gandhi in India",
                    "Invited by Raj Kumar Shukla at Lucknow INC (1916)",
                    "Opposed forced 3/20 Tinkathia indigo cultivation",
                    "Key Bihar leaders: Rajendra Prasad, Anugrah N. Sinha",
                ],
                tex_dir / "board_intro.png",
            )),
            "board_recap": str(make_smartboard_texture(
                "Exam Recap • BPSSC SI High-Yield",
                "Champaran 1917: Key Facts to Remember",
                [
                    "1916: Lucknow Session — Raj Kumar Shukla meets Gandhi",
                    "Apr 1917: Motihari inquiry & peaceful defiance",
                    "Tinkathia: 3 kattha indigo forced per 20-kattha bigha",
                    "1918: Champaran Agrarian Act abolishes Tinkathia",
                ],
                tex_dir / "board_recap.png",
            )),
            "map_img": str(make_india_bihar_champaran_map(tex_dir / "india_bihar_map.png")),
            "tinkathia_img": str(make_tinkathia_texture(tex_dir / "tinkathia_grid.png")),
            "t_1916": str(make_timeline_card_texture("1916", "Lucknow Session", "Raj Kumar Shukla invites Mahatma Gandhi to Champaran, Bihar.", (124, 58, 237), tex_dir / "tl_1916.png")),
            "t_apr17": str(make_timeline_card_texture("APR 1917", "Motihari Arrival", "Gandhi defies expulsion order — India's first Satyagraha.", (220, 38, 38), tex_dir / "tl_apr17.png")),
            "t_jun17": str(make_timeline_card_texture("JUN 1917", "Inquiry Committee", "Official committee formed with Gandhi as member.", (14, 116, 144), tex_dir / "tl_jun17.png")),
            "t_1918": str(make_timeline_card_texture("1918", "Agrarian Act", "Tinkathia abolished & 25% illegal exactions refunded.", (22, 163, 74), tex_dir / "tl_1918.png")),
        }

        lipsync_json = work_dir / "lipsync_env.json"
        extract_lipsync_envelope(hi_mp3, fps=settings.fps, out_json=lipsync_json)

        print(f"[1/4] Rendering scenes {selected} (preset={settings.preset_id}, rig={settings.rigging_quality}, tex={settings.texture_quality}, light={settings.lighting_preset}, res={settings.resolution()[0]}x{settings.resolution()[1]})...")
        # Run each scene inside a fresh Blender subprocess so integrated-GPU RAM stays low and never crashes!
        for i in selected:
            sc_script = work_dir / f"champaran_cinematic_v2_sc{i:02d}.py"
            write_champaran_cinematic_script(
                out_script=sc_script,
                render_dir=render_dir,
                assets=assets,
                lipsync_json=str(lipsync_json),
                settings=settings,
                frames_per_scene=frames,
                selected_scenes=[i],
            )
            print(f"      -> Blender rendering Scene {i}/6...")
            if args.force_cycles:
                res = type("R", (), {"returncode": 1})()
            else:
                res = subprocess.run([blender, "--background", "--factory-startup", "--threads", "1", "--python", str(sc_script)], check=False)
            if res.returncode != 0:
                print(f"      [warn] Eevee GPU driver exited ({res.returncode}) on Scene {i} — auto-falling back to pure CPU CYCLES (zero Intel driver usage)...")
                import copy
                fb_settings = copy.deepcopy(settings)
                fb_settings.render_engine = "cycles"
                fb_settings.samples_override = 6
                fb_settings.render_quality = "480p"  # Ultra low-RAM framebuffer (scaled cleanly to 720p in FFmpeg)
                fb_script = work_dir / f"champaran_cinematic_v2_sc{i:02d}_cycles.py"
                write_champaran_cinematic_script(
                    out_script=fb_script,
                    render_dir=render_dir,
                    assets=assets,
                    lipsync_json=str(lipsync_json),
                    settings=fb_settings,
                    frames_per_scene=frames,
                    selected_scenes=[i],
                )
                subprocess.run([blender, "--background", "--factory-startup", "--threads", "1", "--python", str(fb_script)], check=True)
            # Merge scene QC metadata into shared qc_scene_meta.json
            meta_file = render_dir / "qc_scene_meta.json"
            per_sc = json.loads(meta_file.read_text(encoding="utf-8")) if meta_file.exists() else {}
            all_meta_file = render_dir / "qc_all_scenes_meta.json"
            merged = json.loads(all_meta_file.read_text(encoding="utf-8")) if all_meta_file.exists() else {}
            merged.update(per_sc)
            all_meta_file.write_text(json.dumps(merged, indent=2), encoding="utf-8")

        ffmpeg = ensure_ffmpeg()
        for i in range(1, 7):
            out_mp4 = render_dir / f"scene_{i:02d}.mp4"
            seq_dir = render_dir / f"seq_{i:02d}"
            if seq_dir.exists() and (seq_dir / f"frame_{frames:04d}.png").exists():
                cmd = [
                    ffmpeg, "-y",
                    "-framerate", str(settings.fps),
                    "-start_number", "1",
                    "-i", str(seq_dir / "frame_%04d.png"),
                ]
                if settings.effects.film_grain:
                    cmd.extend(["-vf", "noise=alls=6:allf=t"])
                cmd.extend([
                    "-c:v", "libx264", "-preset", "veryfast", "-crf", "22",
                    "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                    str(out_mp4),
                ])
                subprocess.run(cmd, check=True)
                shutil.rmtree(seq_dir, ignore_errors=True)
            elif not out_mp4.exists():
                raise RuntimeError(f"Blender failed to output complete sequence for scene {i}: {seq_dir}")
    else:
        print("[1/4] Reusing cached Cinematic v2 scenes.")

    if args.skip_mux or args.preview:
        print("[DONE] Preview render complete. Inspect PNGs in:", render_dir)
        return 0

    mp4_map = {}
    manifest_3d = {
        "lesson_id": "dar-les-001",
        "exam_id": "BIHAR_DAROGA",
        "topic": "Champaran Satyagraha 1917",
        "version": "cinematic_v2",
        "engine": f"Blender 5.3.1 ({settings.render_engine.upper()}) + FFmpeg",
        "is_3d": True,
        "status": "awaiting_approval",
        "settings": settings.to_dict(),
        "scenes": [p.name for p in scene_mp4s],
        "languages": {},
    }

    for lang in ("hi", "en"):
        print(f"[2/4] Assembling {lang.upper()} Cinematic 3D MP4...")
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
            crf=24,
            fps=settings.fps,
        )
        transcode_mp4(out_720, out_480, height=480, preset=cfg.ffmpeg_preset, crf=28)
        extract_thumbnail(out_720, thumb, at_sec=1.5)
        dur = probe_duration_seconds(out_720)
        mp4_map[f"{lang}_720p"] = out_720
        mp4_map[f"{lang}_480p"] = out_480
        manifest_3d["languages"][lang] = {
            "video_720p": out_720.name,
            "video_480p": out_480.name,
            "thumbnail": thumb.name,
            "duration_sec": round(dur, 1),
            "size_720p_mb": round(out_720.stat().st_size / 1048576, 2),
            "size_480p_mb": round(out_480.stat().st_size / 1048576, 2),
        }

    print("[3/4] Running automated 3D Quality Control validation...")
    qc = run_3d_qc_check(
        qc_meta_path=render_dir / "qc_all_scenes_meta.json",
        preview_dir=render_dir,
        mp4_paths=mp4_map,
        expected_res=settings.resolution(),
        out_report=CHAMPARAN_DIR / "qc_report_3d.json",
    )
    manifest_3d["qc_passed"] = qc["passed"]
    manifest_3d["qc_issues"] = qc["issues"]
    (CHAMPARAN_DIR / "manifest-3d.json").write_text(json.dumps(manifest_3d, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[4/4] COMPLETE! QC Passed={qc['passed']}, Bones/Rigs={qc['has_real_armature_rig']}, ShapeKeys={qc['has_facial_shape_keys']}, Issues={len(qc['issues'])}")
    if qc["issues"]:
        print("      QC Issues:", qc["issues"])
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
