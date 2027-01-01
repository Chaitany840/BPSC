"""High-resolution Pillow texture generators with Devanagari (Nirmala.ttc) support for Blender 3D scenes."""
from pathlib import Path
from typing import List, Tuple
from PIL import Image, ImageDraw, ImageFont

FONT_TTC = Path("C:/Windows/Fonts/Nirmala.ttc")
FONT_FALLBACK = Path("C:/Windows/Fonts/arial.ttf")


def _load_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    try:
        if FONT_TTC.exists():
            return ImageFont.truetype(str(FONT_TTC), size=size, index=1 if bold else 0)
        if FONT_FALLBACK.exists():
            return ImageFont.truetype(str(FONT_FALLBACK), size=size)
    except OSError:
        pass
    return ImageFont.load_default()


def _wrap_text(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.FreeTypeFont, max_w: int) -> List[str]:
    words = text.split()
    lines: List[str] = []
    cur = ""
    for w in words:
        test = (cur + " " + w).strip()
        bbox = draw.textbbox((0, 0), test, font=font)
        if bbox[2] - bbox[0] <= max_w or not cur:
            cur = test
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def make_smartboard_texture(
    badge: str,
    title: str,
    bullets: List[str],
    out_png: Path,
    footer: str = "BPSC PrepZone • Bihar Daroga Academy (3D AI Class)",
    size: Tuple[int, int] = (1280, 720),
) -> Path:
    img = Image.new("RGB", size, (17, 29, 54))
    draw = ImageDraw.Draw(img)

    # Subtle chalk-board frame and warm accent line
    draw.rectangle([18, 18, size[0] - 18, size[1] - 18], outline=(99, 102, 241), width=4)
    draw.rectangle([28, 28, size[0] - 28, 118], fill=(30, 27, 75))
    draw.rectangle([28, 118, size[0] - 28, 126], fill=(245, 158, 11))

    f_badge = _load_font(22, bold=True)
    f_title = _load_font(42, bold=True)
    f_bullet = _load_font(28, bold=False)
    f_foot = _load_font(20, bold=False)

    draw.text((54, 40), badge.upper(), font=f_badge, fill=(252, 211, 77))
    title_lines = _wrap_text(draw, title, f_title, size[0] - 110)[:2]
    ty = 72
    for ln in title_lines:
        draw.text((54, ty), ln, font=f_title, fill=(255, 255, 255))
        ty += 48

    y = 168
    for idx, b in enumerate(bullets[:5], 1):
        draw.ellipse([54, y + 10, 72, y + 28], fill=(245, 158, 11))
        for ln in _wrap_text(draw, b, f_bullet, size[0] - 145)[:2]:
            draw.text((92, y), ln, font=f_bullet, fill=(238, 242, 255))
            y += 40
        y += 18

    draw.line([54, size[1] - 72, size[0] - 54, size[1] - 72], fill=(71, 85, 105), width=2)
    draw.text((54, size[1] - 56), footer, font=f_foot, fill=(148, 163, 184))
    out_png.parent.mkdir(parents=True, exist_ok=True)
    img.save(out_png, "PNG")
    return out_png


def make_india_bihar_champaran_map(out_png: Path, size: Tuple[int, int] = (1024, 1024)) -> Path:
    img = Image.new("RGB", size, (21, 48, 79))
    draw = ImageDraw.Draw(img)

    # Subtle ocean lat/lon grid
    for g in range(64, 1024, 96):
        draw.line([(g, 0), (g, 1024)], fill=(31, 65, 104), width=1)
        draw.line([(0, g), (1024, g)], fill=(31, 65, 104), width=1)

    # Stylized India landmass polygon
    india_poly = [
        (390, 95), (465, 115), (495, 195), (565, 255), (675, 295),
        (765, 305), (845, 265), (895, 315), (825, 375), (765, 415),
        (725, 495), (620, 625), (555, 765), (485, 920), (435, 895),
        (390, 740), (355, 595), (275, 495), (210, 445), (255, 385),
        (315, 355), (335, 245), (355, 165),
    ]
    draw.polygon(india_poly, fill=(224, 212, 184), outline=(140, 118, 84))

    # Highlighted Bihar region
    bihar_poly = [
        (585, 330), (695, 325), (725, 365), (705, 415), (610, 420), (575, 375),
    ]
    draw.polygon(bihar_poly, fill=(245, 158, 11), outline=(180, 83, 9))

    # Highlighted Champaran (NW Bihar)
    champaran_poly = [
        (580, 326), (636, 324), (642, 360), (590, 362),
    ]
    draw.polygon(champaran_poly, fill=(220, 38, 38), outline=(255, 255, 255))

    # Route dots & labels
    f_big = _load_font(44, bold=True)
    f_lbl = _load_font(28, bold=True)
    f_sub = _load_font(22, bold=False)

    draw.text((48, 36), "INDIA  >  BIHAR  >  CHAMPARAN (1917)", font=f_big, fill=(255, 255, 255))
    draw.text((48, 92), "Raj Kumar Shukla's 1916 Lucknow Invitation to Gandhi's First India Satyagraha", font=f_sub, fill=(203, 213, 225))

    # Lucknow (490, 345) -> Champaran (608, 342) -> Patna (645, 392)
    lucknow = (490, 348)
    champaran = (608, 342)
    patna = (650, 388)
    draw.line([lucknow, champaran], fill=(124, 58, 237), width=8)
    draw.line([champaran, patna], fill=(16, 185, 129), width=6)

    for pt, col, label, offset in [
        (lucknow, (124, 58, 237), "Lucknow (1916)", (-225, 28)),
        (champaran, (220, 38, 38), "Champaran / Motihari (1917)", (-90, -108)),
        (patna, (16, 185, 129), "Patna", (24, 18)),
    ]:
        draw.ellipse([pt[0] - 13, pt[1] - 13, pt[0] + 13, pt[1] + 13], fill=col, outline=(255, 255, 255), width=3)
        draw.rectangle([pt[0] + offset[0] - 8, pt[1] + offset[1] - 4, pt[0] + offset[0] + 10 + len(label) * 14, pt[1] + offset[1] + 34], fill=(15, 23, 42))
        draw.text((pt[0] + offset[0], pt[1] + offset[1]), label, font=f_lbl, fill=(255, 255, 255))

    # Legend box
    draw.rectangle([48, 860, 560, 982], fill=(15, 23, 42), outline=(148, 163, 184), width=2)
    draw.rectangle([72, 882, 104, 912], fill=(245, 158, 11))
    draw.text((120, 882), "Bihar Province (formed 1912)", font=f_sub, fill=(255, 255, 255))
    draw.rectangle([72, 928, 104, 958], fill=(220, 38, 38))
    draw.text((120, 928), "Champaran Indigo Belt (3/20 Tinkathia)", font=f_sub, fill=(255, 255, 255))

    # Compass rose
    cx, cy = 910, 910
    draw.ellipse([cx - 48, cy - 48, cx + 48, cy + 48], outline=(226, 232, 240), width=3)
    draw.polygon([(cx, cy - 42), (cx - 12, cy), (cx + 12, cy)], fill=(245, 158, 11))
    draw.text((cx - 10, cy - 78), "N", font=f_lbl, fill=(252, 211, 77))

    out_png.parent.mkdir(parents=True, exist_ok=True)
    img.save(out_png, "PNG")
    return out_png


def make_timeline_card_texture(
    year: str,
    heading: str,
    detail: str,
    accent: Tuple[int, int, int],
    out_png: Path,
    size: Tuple[int, int] = (512, 640),
) -> Path:
    img = Image.new("RGB", size, (18, 28, 52))
    draw = ImageDraw.Draw(img)
    draw.rectangle([0, 0, size[0], 140], fill=accent)
    draw.rectangle([10, 10, size[0] - 10, size[1] - 10], outline=accent, width=6)

    f_yr = _load_font(62, bold=True)
    f_hd = _load_font(36, bold=True)
    f_dt = _load_font(28, bold=False)

    draw.text((34, 34), year, font=f_yr, fill=(255, 255, 255))
    y = 180
    for ln in _wrap_text(draw, heading, f_hd, size[0] - 68)[:3]:
        draw.text((34, y), ln, font=f_hd, fill=(252, 211, 77))
        y += 46
    y += 28
    for ln in _wrap_text(draw, detail, f_dt, size[0] - 68)[:6]:
        draw.text((34, y), ln, font=f_dt, fill=(226, 232, 240))
        y += 40

    out_png.parent.mkdir(parents=True, exist_ok=True)
    img.save(out_png, "PNG")
    return out_png


def make_tinkathia_texture(out_png: Path, size: Tuple[int, int] = (1024, 512)) -> Path:
    img = Image.new("RGB", size, (18, 30, 52))
    draw = ImageDraw.Draw(img)
    f_t = _load_font(40, bold=True)
    f_s = _load_font(28, bold=True)
    draw.text((36, 24), "TINKATHIA SYSTEM = 3 / 20 OF EVERY BIGHA", font=f_t, fill=(252, 211, 77))

    # Draw 20 kattha grid (5 x 4)
    gw, gh = 160, 74
    ox, oy = 64, 110
    idx = 0
    for r in range(4):
        for c in range(5):
            idx += 1
            is_indigo = idx <= 3
            fill = (67, 56, 202) if is_indigo else (74, 124, 68)
            x0, y0 = ox + c * (gw + 16), oy + r * (gh + 14)
            draw.rectangle([x0, y0, x0 + gw, y0 + gh], fill=fill, outline=(255, 255, 255), width=2)
            draw.text((x0 + 18, y0 + 20), f"INDIGO #{idx}" if is_indigo else f"Crop #{idx}", font=_load_font(22, bold=is_indigo), fill=(255, 255, 255))

    draw.text((64, 462), "3 Kattha Forced Indigo (Loss for Farmers)  |  17 Kattha Regular Crops", font=f_s, fill=(226, 232, 240))
    out_png.parent.mkdir(parents=True, exist_ok=True)
    img.save(out_png, "PNG")
    return out_png
