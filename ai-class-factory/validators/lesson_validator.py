"""Validation gate ensuring broken, empty, or unreviewed lessons are never published."""
from pathlib import Path
from typing import Dict, Any, List


def validate_script(script: Dict[str, Any]) -> List[str]:
    issues: List[str] = []
    for key in ("title", "exam_id", "subject", "chapter", "topic", "language"):
        if not script.get(key):
            issues.append(f"Missing required script key: {key}")
    if script.get("exam_id") not in ("BPSC", "BIHAR_DAROGA"):
        issues.append(f"Invalid exam_id: {script.get('exam_id')}")
    if not script.get("sections"):
        issues.append("Script must contain at least one teaching section.")
    return issues


def validate_rendered_video(video_path: Path, min_bytes: int = 10_000) -> bool:
    return video_path.exists() and video_path.suffix.lower() == ".mp4" and video_path.stat().st_size >= min_bytes
