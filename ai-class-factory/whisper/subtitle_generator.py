"""Subtitle validation and fallback SRT/VTT generator."""
from pathlib import Path


def validate_subtitle_file(path: Path) -> bool:
    if not path.exists() or path.stat().st_size == 0:
        return False
    content = path.read_text(encoding="utf-8", errors="replace")
    return "-->" in content


def generate_simple_vtt(narration: str, duration_sec: float, out_vtt: Path) -> Path:
    """Fallback timed VTT when Whisper is skipped in quick draft mode."""
    lines = [ln.strip() for ln in narration.splitlines() if ln.strip()]
    if not lines:
        lines = ["BPSC PrepZone AI Classroom"]
    step = max(2.0, duration_sec / len(lines))

    def fmt(t: float) -> str:
        hrs = int(t // 3600)
        mins = int((t % 3600) // 60)
        secs = int(t % 60)
        ms = int((t - int(t)) * 1000)
        return f"{hrs:02d}:{mins:02d}:{secs:02d}.{ms:03d}"

    chunks = ["WEBVTT", ""]
    for i, line in enumerate(lines):
        start = i * step
        end = min(duration_sec, (i + 1) * step)
        chunks.extend([str(i + 1), f"{fmt(start)} --> {fmt(end)}", line, ""])
    out_vtt.write_text("\n".join(chunks), encoding="utf-8")
    return out_vtt
