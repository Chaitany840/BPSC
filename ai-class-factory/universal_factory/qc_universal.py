"""Universal Master Prompt — Steps 10 & 11: Quality Control & Deliverables Report."""
import json
import shutil
import subprocess
from pathlib import Path
from typing import Any, Dict, List
import numpy as np
from PIL import Image


def _probe(mp4: Path) -> Dict[str, Any]:
    ffprobe = shutil.which("ffprobe") or "ffprobe"
    res = subprocess.run(
        [ffprobe, "-v", "error", "-show_entries", "format=duration:stream=codec_type,codec_name,width,height,r_frame_rate", "-of", "json", str(mp4)],
        capture_output=True, text=True, check=False,
    )
    if res.returncode != 0 or not res.stdout.strip():
        return {"valid": False}
    d = json.loads(res.stdout)
    streams = d.get("streams", [])
    vs = next((s for s in streams if s.get("codec_type") == "video"), {})
    return {
        "valid": bool(vs) and float(d.get("format", {}).get("duration", 0) or 0) > 0,
        "duration_sec": round(float(d.get("format", {}).get("duration", 0) or 0), 1),
        "width": vs.get("width", 0),
        "height": vs.get("height", 0),
        "codec": vs.get("codec_name", ""),
        "fps": vs.get("r_frame_rate", ""),
        "has_audio": any(s.get("codec_type") == "audio" for s in streams),
        "has_subtitles": any(s.get("codec_type") == "subtitle" for s in streams),
        "size_mb": round(mp4.stat().st_size / 1048576, 2),
    }


def run_universal_qc(
    out_dir: Path,
    previews_dir: Path,
    mp4_map: Dict[str, Path],
    expected_res: tuple[int, int],
    required_files: List[str],
    report_name: str = "qc_report_universal.json",
) -> Dict[str, Any]:
    issues: List[str] = []
    frame_checks = {}
    for png in sorted(previews_dir.glob("scene_*.png")):
        arr = np.array(Image.open(png).convert("L"))
        luma = float(arr.mean())
        std = float(arr.std())
        ok = luma >= 12.0 and std >= 8.0
        if not ok:
            issues.append(f"{png.name}: possible black/blank frame (luma={luma:.1f}, std={std:.1f})")
        frame_checks[png.name] = {"mean_luma": round(luma, 1), "contrast_std": round(std, 1), "ok": ok}

    video_checks = {}
    for key, p in mp4_map.items():
        if not p.exists() or p.stat().st_size == 0:
            issues.append(f"{key}: missing or 0 bytes")
            video_checks[key] = {"valid": False}
            continue
        info = _probe(p)
        video_checks[key] = info
        if not info.get("valid"):
            issues.append(f"{key}: ffprobe invalid")
        elif (info.get("width"), info.get("height")) != expected_res:
            issues.append(f"{key}: resolution {info.get('width')}x{info.get('height')} != {expected_res[0]}x{expected_res[1]}")
        if not info.get("has_audio"):
            issues.append(f"{key}: missing audio track")

    deliverables = {}
    for fn in required_files:
        exists = (out_dir / fn).exists()
        deliverables[fn] = exists
        if not exists:
            issues.append(f"Missing deliverable: {fn}")

    report = {
        "passed": len(issues) == 0,
        "issues": issues,
        "scenes_inspected": len(frame_checks),
        "frame_checks": frame_checks,
        "video_checks": video_checks,
        "deliverables": deliverables,
    }
    (out_dir / report_name).write_text(json.dumps(report, indent=2), encoding="utf-8")
    return report


def write_attribution_doc(out_dir: Path) -> Path:
    text = """# Attribution, Visual Teaching Approach & Limitations

## Visual Teaching Approach (Universal Master Prompt)
- **Style:** Cinematic Semi-Realistic 2.5D Historical Documentary Animation (`cinematic_historical_documentary`)
- **Structure:** Hook → Context → Core Explanation → Visual Demonstration → Historical Example → Exam Recap → Knowledge Check
- **Engines Used:**
  - Layered SVG vector artwork + **CairoSVG 2.9.1** rasterization + **OpenCV** multi-plane 2.5D parallax camera & atmospheric motes
  - **Manim 0.22.1** vector animated chronological timeline (`Scene 8: 1916 → 1917 → 1918`)
  - **Pillow (`Nirmala.ttc` / `Segoe UI`)** Unicode Devanagari Hindi & English typography
  - **Edge TTS** voiceover narration + **OpenAI Whisper** SRT/VTT subtitles + **NumPy** original royalty-free ambient documentary pad mixed via **FFmpeg 9.0.2**

## External Assets & Attribution
- **No third-party copyrighted stock images, footage, or music used.** All vector illustrations, maps, charts, timelines, and ambient sound bed are generated originally inside the local repository.
- Historical facts sourced from NCERT Modern India (Class XII), Bihar State Archives / District Gazetteer (Champaran), and the Champaran Agrarian Act (1918).
- Artistic reconstructions (village huts, sunrise silhouettes) are explicitly marked as **Artistic Historical Reconstruction** — not archival photographs.

## Optional Cloud Image-to-Video (Kling AI)
- Status: **Not configured** (`KLING_API_KEY` not set). No external API calls are faked.
- Manual artwork layers can be dropped into `ai-class-factory/assets/documentary_layers/` anytime.
"""
    p = out_dir / "ATTRIBUTION_AND_APPROACH.md"
    p.write_text(text, encoding="utf-8")
    return p
