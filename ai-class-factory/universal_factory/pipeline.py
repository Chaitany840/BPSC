"""Universal Master Prompt — Complete 7-Phase Production Pipeline Orchestrator.
Run with Anaconda Python (`C:\\Users\\chait\\anaconda3\\python.exe`) where manim 0.22.1, svgwrite 1.4.3 & cairosvg 2.9.1 are installed.
"""
import argparse
import json
import sys
from pathlib import Path

FACTORY_DIR = Path(__file__).resolve().parent.parent
if str(FACTORY_DIR) not in sys.path:
    sys.path.insert(0, str(FACTORY_DIR))

from universal_factory.spec import ProductionSpec, VISUAL_STYLES, check_external_i2v_status
from universal_factory.stages import (
    get_champaran_10_scene_storyboard,
    get_champaran_mcqs,
    get_champaran_universal_script,
    get_champaran_verified_research,
)
from universal_factory.motion_graphics_25d import render_25d_scene_mp4
from universal_factory.editorial_collage import render_editorial_collage_scene_mp4
from universal_factory.manim_scenes import render_manim_champaran_timeline
from universal_factory.audio_mixer import assemble_documentary_mp4
from universal_factory.qc_universal import run_universal_qc, write_attribution_doc

CHAMPARAN_DIR = (
    FACTORY_DIR
    / "exports"
    / "BIHAR_DAROGA"
    / "INDIAN_NATIONAL_MOVEMENT"
    / "FREEDOM_STRUGGLE"
    / "CHAMPARAN_SATYAGRAHA_1917"
)


def main() -> int:
    parser = argparse.ArgumentParser(description="Universal Master Prompt AI Educational Video Factory")
    parser.add_argument("--style", default="cinematic_historical_documentary", choices=sorted(VISUAL_STYLES.keys()))
    parser.add_argument("--aspect", default="16:9", choices=["16:9", "9:16", "1:1"])
    parser.add_argument("--quality", default="720p", choices=["480p", "720p", "1080p"])
    parser.add_argument("--lang", default="both", choices=["hi", "en", "both"])
    parser.add_argument("--fps", type=int, default=24)
    parser.add_argument("--preview", action="store_true", help="Render fast short preview (scenes 1–3 only)")
    parser.add_argument("--stage", default="all", help="Regenerate single stage: all | script | storyboard | scene:N | video | qc")
    parser.add_argument("--reuse-scenes", action="store_true", help="Reuse cached scene MP4 clips when assembling final video")
    parser.add_argument("--kling-status", action="store_true", help="Check external I2V API availability honestly")
    parser.add_argument("--no-ambient", action="store_true")
    args = parser.parse_args()

    if args.kling_status:
        print(json.dumps(check_external_i2v_status(), indent=2))
        return 0

    spec = ProductionSpec(
        aspect_ratio=args.aspect,
        visual_style=args.style,
        quality=args.quality,
        language=args.lang,
        fps=args.fps,
        include_ambient_music=not args.no_ambient,
    )
    w, h = spec.resolution()
    out_dir = CHAMPARAN_DIR
    is_editorial = args.style == "editorial_collage"
    work_dir = out_dir / ("_editorial_collage" if is_editorial else "_universal_doc")
    scenes_dir = work_dir / "scenes"
    previews_dir = work_dir / "previews"
    scenes_dir.mkdir(parents=True, exist_ok=True)
    previews_dir.mkdir(parents=True, exist_ok=True)

    # PHASE 1 & 2: Spec, Verified Research & Scripts (A–G)
    spec.save(out_dir / "universal_spec.json")
    research = get_champaran_verified_research()
    (out_dir / "research_verified.json").write_text(json.dumps(research, ensure_ascii=False, indent=2), encoding="utf-8")
    (out_dir / "script_universal_hi.json").write_text(json.dumps(get_champaran_universal_script("hi"), ensure_ascii=False, indent=2), encoding="utf-8")
    (out_dir / "script_universal_en.json").write_text(json.dumps(get_champaran_universal_script("en"), ensure_ascii=False, indent=2), encoding="utf-8")
    (out_dir / "mcqs_champaran.json").write_text(json.dumps(get_champaran_mcqs(), ensure_ascii=False, indent=2), encoding="utf-8")

    # PHASE 3: Editable 10-Scene Storyboard
    storyboard = get_champaran_10_scene_storyboard()
    sb_path = out_dir / "storyboard_universal.json"
    if not sb_path.exists() or args.stage in ("all", "storyboard"):
        sb_path.write_text(json.dumps(storyboard, ensure_ascii=False, indent=2), encoding="utf-8")
    else:
        storyboard = json.loads(sb_path.read_text(encoding="utf-8"))

    if args.stage in ("script", "storyboard"):
        print(f"Stage '{args.stage}' written to {out_dir}")
        return 0

    # PHASE 4: Generate Layered 2.5D Documentary Scenes + Real Manim Timeline (Scene 8)
    langs = ["hi", "en"] if args.lang == "both" else [args.lang]
    scene_nums = [1, 2, 3] if args.preview else [s["scene_number"] for s in storyboard]
    if args.stage.startswith("scene:"):
        scene_nums = [int(args.stage.split(":")[1])]

    manim_mp4 = scenes_dir / "scene_08_manim.mp4"
    if not is_editorial and 8 in scene_nums and not manim_mp4.exists():
        print("[Manim 0.22.1] Rendering Scene 8 animated vector timeline (1916 -> 1918)...")
        render_manim_champaran_timeline(manim_mp4, quality="l" if args.quality == "480p" else "m")
        # Save Scene 8 preview frame via OpenCV
        import cv2
        cap = cv2.VideoCapture(str(manim_mp4))
        total_f = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
        cap.set(cv2.CAP_PROP_POS_FRAMES, max(0, int(total_f * 0.72)))
        ok, fr = cap.read()
        if ok:
            cv2.imwrite(str(previews_dir / "scene_08.png"), fr)
        cap.release()

    mp4_map = {}
    tag = "editorial" if is_editorial else "doc"
    for lg in langs:
        mode_lbl = "Editorial Collage (FREE Local)" if is_editorial else "Cinematic Documentary"
        print(f"\n=== Producing {lg.upper()} {mode_lbl} ({w}x{h}, {args.fps}fps) ===")
        lang_clips = []
        for s in storyboard:
            sn = s["scene_number"]
            if sn not in scene_nums:
                continue
            if not is_editorial and sn == 8 and manim_mp4.exists():
                lang_clips.append(manim_mp4)
                continue
            clip_p = scenes_dir / f"scene_{sn:02d}_{lg}.mp4"
            prev_p = previews_dir / f"scene_{sn:02d}_{lg}.png"
            if args.reuse_scenes and clip_p.exists() and clip_p.stat().st_size > 1000:
                print(f"  [cache] Scene {sn:02d}/10 ({lg}): reusing {clip_p.name}")
            elif is_editorial:
                print(f"  [Editorial] Scene {sn:02d}/10 ({lg}): {s['scene_title']}...")
                render_editorial_collage_scene_mp4(s, clip_p, duration_sec=4.0, fps=args.fps, width=w, height=h, lang=lg, preview_png=prev_p)
            else:
                print(f"  [2.5D] Scene {sn:02d}/10 ({lg}): {s['scene_title']}...")
                render_25d_scene_mp4(s, clip_p, duration_sec=4.0, fps=args.fps, width=w, height=h, lang=lg, preview_png=prev_p)
            lang_clips.append(clip_p)

        if args.stage.startswith("scene:"):
            continue

        # PHASE 5 & 6: Audio Mix (Edge TTS + Ambient Documentary Pad) + Subtitles + Final MP4
        narr_mp3 = out_dir / f"narration-{lg}.mp3"
        srt_p = out_dir / f"subtitles-{lg}.srt"
        out_name = f"preview-{tag}-{lg}.mp4" if args.preview else f"video-{lg}-{tag}-{args.quality}.mp4"
        out_mp4 = out_dir / out_name
        print(f"  [FFmpeg] Assembling {out_name} (ambient_music={spec.include_ambient_music})...")
        assemble_documentary_mp4(
            scene_mp4s=lang_clips,
            narration_mp3=narr_mp3,
            subtitle_srt=srt_p if srt_p.exists() else None,
            out_mp4=out_mp4,
            width=w,
            height=h,
            fps=args.fps,
            include_ambient=spec.include_ambient_music,
        )
        mp4_map[f"{lg}_{tag}_{args.quality}"] = out_mp4

    # PHASE 7: Attribution + Automated QC
    write_attribution_doc(out_dir)
    if not args.preview and not args.stage.startswith("scene:"):
        required = [
            "universal_spec.json",
            "research_verified.json",
            "script_universal_hi.json",
            "script_universal_en.json",
            "storyboard_universal.json",
            "mcqs_champaran.json",
            "notes-hi.pdf",
            "notes-en.pdf",
            "revision-hi.pdf",
            "revision-en.pdf",
            "subtitles-hi.srt",
            "subtitles-en.srt",
            "subtitles-hi.vtt",
            "subtitles-en.vtt",
            "ATTRIBUTION_AND_APPROACH.md",
        ]
        qc = run_universal_qc(
            out_dir,
            previews_dir,
            mp4_map,
            (w, h),
            required,
            report_name="qc_report_editorial.json" if is_editorial else "qc_report_universal.json",
        )
        print(f"\n=== UNIVERSAL QC: passed={qc['passed']}, scenes_inspected={qc['scenes_inspected']}, issues={len(qc['issues'])} ===")
        if qc["issues"]:
            print("Issues:", qc["issues"])
    else:
        print(f"\nPreview complete: {list(mp4_map.values())}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
