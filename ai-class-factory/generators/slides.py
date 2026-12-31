"""Lightweight CPU-friendly slide image generator using Pillow (1280x720)."""
from pathlib import Path
from typing import Dict, Any, List


def _load_font(size: int, bold: bool = False):
    from PIL import ImageFont

    candidates = [
        "C:/Windows/Fonts/NirmalaB.ttf" if bold else "C:/Windows/Fonts/Nirmala.ttf",
        "C:/Windows/Fonts/seguisb.ttf" if bold else "C:/Windows/Fonts/segoeui.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ]
    for path in candidates:
        if Path(path).exists():
            try:
                return ImageFont.truetype(path, size=size)
            except Exception:
                continue
    return ImageFont.load_default()


def render_slides(script: Dict[str, Any], out_dir: Path, width: int = 1280, height: int = 720) -> List[Path]:
    from PIL import Image, ImageDraw

    out_dir.mkdir(parents=True, exist_ok=True)
    slides: List[Path] = []
    title_font = _load_font(44, bold=True)
    sub_font = _load_font(26, bold=False)
    head_font = _load_font(36, bold=True)
    body_font = _load_font(26, bold=False)

    # Intro title slide
    intro_path = out_dir / "slide_00_intro.png"
    img = Image.new("RGB", (width, height), "#2E1065")
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, width, 16], fill="#F59E0B")
    d.text((70, 210), script.get("exam_id", "BIHAR_DAROGA"), fill="#DDD6FE", font=sub_font)
    d.text((70, 270), str(script.get("title", "Lesson"))[:52], fill="#FFFFFF", font=title_font)
    d.text((70, 360), f"{script.get('subject', '')} • {script.get('chapter', '')}"[:65], fill="#C4B5FD", font=sub_font)
    d.text((70, height - 80), "BPSC PrepZone • AI Classroom", fill="#A78BFA", font=sub_font)
    img.save(intro_path)
    slides.append(intro_path)

    # Section slides
    for i, sec in enumerate(script.get("sections", []), start=1):
        p = out_dir / f"slide_{i:02d}.png"
        img = Image.new("RGB", (width, height), "#F8FAFC")
        d = ImageDraw.Draw(img)
        d.rectangle([0, 0, width, 108], fill="#4C1D95")
        d.text((60, 32), str(sec.get("heading", f"Section {i}"))[:55], fill="#FFFFFF", font=head_font)
        y = 165
        for b in sec.get("bullets", [])[:6]:
            d.ellipse([64, y + 10, 78, y + 24], fill="#7C3AED")
            d.text((96, y), str(b)[:72], fill="#0F172A", font=body_font)
            y += 68
        d.text((60, height - 55), str(script.get("topic", "")), fill="#64748B", font=_load_font(20))
        img.save(p)
        slides.append(p)

    return slides
