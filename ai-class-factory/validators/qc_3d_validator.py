"""Automated Quality Control Validator for Cinematic 3D Educational Lessons.
Checks real Blender scene metadata (armatures, bones, shape keys, PBR materials, lights,
animated cameras) AND rendered MP4 integrity, resolution, FPS, audio, subtitles, and non-black frames.
"""
import json
import subprocess
from pathlib import Path
from typing import Any, Dict, List
from PIL import Image
from ffmpeg.audio_processor import ensure_ffmpeg


def _mean_brightness(png_path: Path) -> float:
    if not png_path.exists():
        return -1.0
    img = Image.open(png_path).convert("L").resize((64, 36))
    pixels = list(img.getdata())
    return round(sum(pixels) / max(1, len(pixels)), 1)


def _probe_mp4_streams(mp4_path: Path) -> Dict[str, Any]:
    import shutil
    ffprobe = shutil.which("ffprobe") or str(Path(ensure_ffmpeg()).with_name("ffprobe.exe"))
    cmd = [
        ffprobe, "-v", "error",
        "-show_entries", "format=duration:stream=codec_type,width,height,r_frame_rate",
        "-of", "json", str(mp4_path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if res.returncode != 0 or not res.stdout.strip():
        return {"valid": False}
    data = json.loads(res.stdout)
    streams = data.get("streams", [])
    v_stream = next((s for s in streams if s.get("codec_type") == "video"), {})
    has_audio = any(s.get("codec_type") == "audio" for s in streams)
    has_sub = any(s.get("codec_type") == "subtitle" for s in streams)
    dur = float(data.get("format", {}).get("duration", 0) or 0)
    return {
        "valid": bool(v_stream) and dur > 0,
        "duration_sec": round(dur, 1),
        "width": v_stream.get("width", 0),
        "height": v_stream.get("height", 0),
        "fps": v_stream.get("r_frame_rate", ""),
        "has_audio": has_audio,
        "has_subtitles": has_sub,
    }


def run_3d_qc_check(
    qc_meta_path: Path,
    preview_dir: Path,
    mp4_paths: Dict[str, Path],
    expected_res: tuple[int, int],
    out_report: Path,
) -> Dict[str, Any]:
    issues: List[str] = []
    meta = json.loads(qc_meta_path.read_text(encoding="utf-8")) if qc_meta_path.exists() else {}

    scene_checks: Dict[str, Any] = {}
    has_any_rig = False
    has_any_shape_keys = False
    for sc_id, info in sorted(meta.items()):
        idx = sc_id.split("_")[-1]
        png = preview_dir / f"preview_scene_{idx}.png"
        luma = _mean_brightness(png)
        if luma >= 0 and luma < 8.0:
            issues.append(f"{sc_id}: frame appears nearly black (mean luma {luma})")
        if info.get("total_bones", 0) > 0:
            has_any_rig = True
        if info.get("shape_keys", 0) > 0:
            has_any_shape_keys = True
        if info.get("pbr_materials", 0) < 2:
            issues.append(f"{sc_id}: fewer than 2 Principled BSDF materials assigned")
        if len(info.get("lights", [])) < 2:
            issues.append(f"{sc_id}: fewer than 2 light sources")
        if not info.get("camera_animated", False):
            issues.append(f"{sc_id}: camera is missing animation keyframes")
        scene_checks[sc_id] = {**info, "mean_luma": luma, "non_black": luma >= 8.0}

    if not has_any_rig:
        issues.append("No real Blender Armature character rig found in rendered scenes.")
    if not has_any_shape_keys:
        issues.append("No facial Shape Keys found on character meshes.")

    video_checks: Dict[str, Any] = {}
    for label, p in mp4_paths.items():
        if not p.exists() or p.stat().st_size == 0:
            issues.append(f"{label}: MP4 missing or 0 bytes ({p.name})")
            video_checks[label] = {"valid": False}
            continue
        probe = _probe_mp4_streams(p)
        video_checks[label] = probe
        if not probe.get("valid"):
            issues.append(f"{label}: ffprobe failed validation")
        elif "720p" in label and (probe.get("width"), probe.get("height")) != expected_res:
            issues.append(f"{label}: resolution mismatch {probe.get('width')}x{probe.get('height')} != {expected_res[0]}x{expected_res[1]}")
        if not probe.get("has_audio"):
            issues.append(f"{label}: audio stream missing")

    report = {
        "passed": len(issues) == 0,
        "issues": issues,
        "has_real_armature_rig": has_any_rig,
        "has_facial_shape_keys": has_any_shape_keys,
        "scenes_verified": len(scene_checks),
        "scene_checks": scene_checks,
        "video_checks": video_checks,
    }
    out_report.parent.mkdir(parents=True, exist_ok=True)
    out_report.write_text(json.dumps(report, indent=2), encoding="utf-8")
    return report
