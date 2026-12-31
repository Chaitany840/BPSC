"""Lightweight CPU-friendly slide image generator using Pillow (1280x720) with Windows Nirmala.ttc Devanagari support."""
from pathlib import Path
from typing import Dict, Any, List


def _load_font(size: int, bold: bool = False):
    from PIL import ImageFont

    ttc_candidates = [
        ("C:/Windows/Fonts/Nirmala.ttc", 1 if bold else 0),
        ("C:/Windows/Fonts/mangal.ttf", 0),
        ("C:/Windows/Fonts/NirmalaB.ttf" if bold else "C:/Windows/Fonts/Nirmala.ttf", 0),
        ("C:/Windows/Fonts/seguisb.ttf" if bold else "C:/Windows/Fonts/segoeui.ttf", 0),
        ("/usr/share/fonts/truetype/noto/NotoSansDevanagari-Bold.ttf" if bold else "/usr/share/fonts/truetype/noto/NotoSansDevanagari-Regular.ttf", 0),
        ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 0),
    ]
    for path, idx in ttc_candidates:
        if Path(path).exists():
            try:
                return ImageFont.truetype(path, size=size, index=idx)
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

    intro_path = out_dir / "slide_00_intro.png"
    img = Image.new("RGB", (width, height), "#2E1065")
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, width, 16], fill="#F59E0B")
    d.text((70, 190), script.get("exam_id", "BIHAR_DAROGA"), fill="#DDD6FE", font=sub_font)
    title_words = str(script.get("title", "Lesson")).split()
    t_lines: List[str] = []
    t_cur = ""
    for tw in title_words:
        trial = f"{t_cur} {tw}".strip()
        if d.textlength(trial, font=title_font) <= (width - 140):
            t_cur = trial
        else:
            if t_cur:
                t_lines.append(t_cur)
            t_cur = tw
    if t_cur:
        t_lines.append(t_cur)
    ty = 250
    for tl in t_lines[:2]:
        d.text((70, ty), tl, fill="#FFFFFF", font=title_font)
        ty += 58
    d.text((70, ty + 22), f"{script.get('subject', '')} • {script.get('chapter', '')}"[:70], fill="#C4B5FD", font=sub_font)
    d.text((70, height - 80), "BPSC PrepZone • Bihar Daroga Academy", fill="#A78BFA", font=sub_font)
    img.save(intro_path)
    slides.append(intro_path)

    for i, sec in enumerate(script.get("sections", []), start=1):
        p = out_dir / f"slide_{i:02d}.png"
        img = Image.new("RGB", (width, height), "#F8FAFC")
        d = ImageDraw.Draw(img)
        d.rectangle([0, 0, width, 108], fill="#4C1D95")
        d.text((60, 32), str(sec.get("heading", f"Section {i}"))[:60], fill="#FFFFFF", font=head_font)
        y = 155
        for b in sec.get("bullets", [])[:6]:
            # Word-wrap cleanly instead of hard clipping Devanagari / English text
            words = str(b).split()
            lines: List[str] = []
            cur = ""
            for w in words:
                trial = f"{cur} {w}".strip()
                if d.textlength(trial, font=body_font) <= (width - 170):
                    cur = trial
                else:
                    if cur:
                        lines.append(cur)
                    cur = w
            if cur:
                lines.append(cur)
            if y > height - 100:
                break
            d.ellipse([64, y + 10, 78, y + 24], fill="#7C3AED")
            for li, ln in enumerate(lines[:2]):
                d.text((96, y), ln, fill="#0F172A", font=body_font)
                y += 40
            y += 28
        d.text((60, height - 55), str(script.get("topic", "")), fill="#64748B", font=_load_font(20))
        img.save(p)
        slides.append(p)

    return slides
