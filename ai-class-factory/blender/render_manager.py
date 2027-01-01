"""Detects Blender installation on Windows/Linux/macOS and runs CPU-friendly headless 3D renders."""
from pathlib import Path
from typing import Dict, List, Optional
import shutil
import subprocess
from blender.scene_generator import write_intro_scene_script
from blender.textures import (
    make_india_bihar_champaran_map,
    make_smartboard_texture,
    make_timeline_card_texture,
    make_tinkathia_texture,
)
from blender.audio_sync import extract_lipsync_envelope
from blender.champaran_3d_script import write_champaran_3d_blender_script
from blender.subject_3d_library import write_subject_3d_script


def find_blender(custom_path: str = "") -> Optional[str]:
    if custom_path and Path(custom_path).exists():
        return custom_path
    on_path = shutil.which("blender")
    if on_path:
        return on_path
    base = Path("C:/Program Files/Blender Foundation")
    if base.exists():
        for exe in sorted(base.glob("Blender*/blender.exe"), reverse=True):
            return str(exe)
    return None


def render_optional_3d_intro(title: str, work_dir: Path, custom_path: str = "") -> Optional[Path]:
    blender = find_blender(custom_path)
    if not blender:
        print("[Blender] Not detected on PATH or Program Files. Set BLENDER_PATH or install Blender to enable 3D scenes.")
        return None
    script_path = work_dir / "blender_intro.py"
    out_mp4 = work_dir / "blender_intro.mp4"
    write_intro_scene_script(title, script_path, out_mp4)
    subprocess.run([blender, "--background", "--python", str(script_path)], check=True)
    return out_mp4 if out_mp4.exists() else None


def render_champaran_3d_scenes(
    work_dir: Path,
    audio_path: Path,
    custom_path: str = "",
    frames_per_scene: int = 80,
    fps: int = 16,
    samples: int = 8,
    reuse_existing: bool = True,
) -> Dict[str, List[Path]]:
    blender = find_blender(custom_path)
    if not blender:
        raise RuntimeError("Blender not detected. Install Blender or set BLENDER_PATH to render 3D classes.")

    render_dir = work_dir / "3d_scenes"
    tex_dir = work_dir / "3d_textures"
    render_dir.mkdir(parents=True, exist_ok=True)
    tex_dir.mkdir(parents=True, exist_ok=True)

    scene_mp4s = [render_dir / f"scene_{i:02d}.mp4" for i in range(1, 7)]
    preview_pngs = [render_dir / f"preview_scene_{i:02d}.png" for i in range(1, 7)]

    if reuse_existing and all(p.exists() and p.stat().st_size > 10000 for p in scene_mp4s):
        print("[Blender] Reusing cached 6 rendered 3D scenes for Champaran Satyagraha 1917.")
        return {"scenes": scene_mp4s, "previews": preview_pngs}

    assets = {
        "board_intro": str(make_smartboard_texture(
            "Bihar Daroga Academy • 3D Class",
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
    extract_lipsync_envelope(audio_path, fps=fps, out_json=lipsync_json)

    script_path = work_dir / "champaran_full_3d.py"
    write_champaran_3d_blender_script(
        out_script=script_path,
        render_dir=render_dir,
        assets=assets,
        lipsync_json=str(lipsync_json),
        frames_per_scene=frames_per_scene,
        fps=fps,
        samples=samples,
    )
    print(f"[Blender] Rendering 6 3D animated scenes with {blender}...")
    subprocess.run([blender, "--background", "--python", str(script_path)], check=True)

    # Encode each PNG sequence into a fast H.264 scene MP4 using verified FFmpeg 9.0.2
    from ffmpeg.audio_processor import ensure_ffmpeg
    ffmpeg = ensure_ffmpeg()
    for i in range(1, 7):
        seq_dir = render_dir / f"seq_{i:02d}"
        out_mp4 = render_dir / f"scene_{i:02d}.mp4"
        if not seq_dir.exists():
            raise RuntimeError(f"Blender failed to produce frame sequence: {seq_dir}")
        subprocess.run(
            [
                ffmpeg, "-y",
                "-framerate", str(fps),
                "-start_number", "1",
                "-i", str(seq_dir / "frame_%04d.png"),
                "-c:v", "libx264", "-preset", "veryfast", "-crf", "22",
                "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                str(out_mp4),
            ],
            check=True,
        )
        shutil.rmtree(seq_dir, ignore_errors=True)
    return {"scenes": scene_mp4s, "previews": preview_pngs}


def render_subject_3d_clip(domain: str, title: str, work_dir: Path, custom_path: str = "") -> Optional[Path]:
    blender = find_blender(custom_path)
    if not blender:
        return None
    script_path = work_dir / f"subject_3d_{domain}.py"
    out_mp4 = work_dir / f"subject_3d_{domain}.mp4"
    write_subject_3d_script(domain, title, script_path, out_mp4)
    subprocess.run([blender, "--background", "--python", str(script_path)], check=True)
    return out_mp4 if out_mp4.exists() else None
