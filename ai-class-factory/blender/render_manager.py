"""Detects Blender installation on Windows/Linux/macOS and runs lightweight headless renders."""
from pathlib import Path
from typing import Optional
import shutil
import subprocess
from blender.scene_generator import write_intro_scene_script


def find_blender(custom_path: str = "") -> Optional[str]:
    if custom_path and Path(custom_path).exists():
        return custom_path
    on_path = shutil.which("blender")
    if on_path:
        return on_path
    # Check standard Windows install locations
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
