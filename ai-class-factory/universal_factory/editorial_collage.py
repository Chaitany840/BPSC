"""100% Free, Local Editorial Collage Motion Graphics Engine (Higgsfield Editorial Collage Style).
Zero paid APIs or cloud credits required.

Implements the exact editorial collage visual grammar:
- Warm cream archival paper canvas (#F4EFE4) with procedural fiber grain & faint speckles
- Torn / deckle-edged paper cutouts with soft Gaussian drop shadows & masking tape strips
- Monochrome charcoal halftone shading & dot matrices
- Single restrained editorial accent color (Terracotta Vermilion #C84B31) + Charcoal Ink (#1E232A)
- Staggered handcrafted entrance motion (background sheet -> cutout -> accent -> ink headline -> tape)
- Full Unicode Devanagari Hindi (Nirmala.ttc) & English (Segoe UI) typography + vector check badges
"""
import math
import random
import shutil
import subprocess
from pathlib import Path
from typing import List, Tuple

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

# Editorial Palette (one bold accent + warm cream paper + charcoal ink)
PAPER_BG = (244, 239, 228)       # #F4EFE4
PAPER_CARD = (252, 249, 242)     # #FCF9F2
PAPER_ALT = (233, 225, 209)      # #E9E1D1
INK = (30, 35, 42)               # #1E232A
INK_SOFT = (88, 84, 76)          # #58544C
ACCENT = (200, 75, 49)           # #C84B31 (terracotta vermilion)
ACCENT_SOFT = (224, 134, 108)
TAPE = (228, 213, 173, 185)      # translucent masking tape
HALFTONE_DOT = (52, 56, 62, 55)

FONT_HI = Path("C:/Windows/Fonts/Nirmala.ttc")
FONT_EN_SERIF = Path("C:/Windows/Fonts/georgia.ttf")
FONT_EN_SERIF_B = Path("C:/Windows/Fonts/georgiab.ttf")
FONT_EN_SANS = Path("C:/Windows/Fonts/segoeuib.ttf")
FONT_EN_REG = Path("C:/Windows/Fonts/segoeui.ttf")

_PAPER_CACHE: dict[Tuple[int, int], np.ndarray] = {}


def _font(size: int, lang: str = "en", bold: bool = True, serif: bool = False) -> ImageFont.FreeTypeFont:
    try:
        if lang == "hi" and FONT_HI.exists():
            return ImageFont.truetype(str(FONT_HI), size=size, index=1 if bold else 0)
        if serif:
            p = FONT_EN_SERIF_B if (bold and FONT_EN_SERIF_B.exists()) else FONT_EN_SERIF
            if p.exists():
                return ImageFont.truetype(str(p), size=size)
        p = FONT_EN_SANS if (bold and FONT_EN_SANS.exists()) else FONT_EN_REG
        if p.exists():
            return ImageFont.truetype(str(p), size=size)
        if FONT_HI.exists():
            return ImageFont.truetype(str(FONT_HI), size=size, index=1 if bold else 0)
    except OSError:
        pass
    return ImageFont.load_default()


def _wrap(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.FreeTypeFont, max_w: int) -> List[str]:
    words = text.split()
    lines, cur = [], ""
    for w in words:
        cand = (cur + " " + w).strip()
        if draw.textbbox((0, 0), cand, font=font)[2] <= max_w or not cur:
            cur = cand
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def _ease_out(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return 1.0 - (1.0 - t) ** 3


def _stagger(u: float, start: float, dur: float = 0.28) -> float:
    return _ease_out((u - start) / max(0.01, dur))


def _make_paper_texture(w: int, h: int) -> np.ndarray:
    """Procedural warm cream paper with subtle fiber grain, speckles, and gentle vignette."""
    key = (w, h)
    if key in _PAPER_CACHE:
        return _PAPER_CACHE[key].copy()

    rng = np.random.default_rng(1917)
    base = np.zeros((h, w, 3), dtype=np.float32)
    base[:, :, 0] = PAPER_BG[0]
    base[:, :, 1] = PAPER_BG[1]
    base[:, :, 2] = PAPER_BG[2]

    # Fine isotropic grain
    noise = rng.normal(0.0, 4.2, (h, w, 1)).astype(np.float32)
    # Horizontal & vertical soft paper fibers
    fibers_h = cv2.GaussianBlur(rng.normal(0.0, 6.0, (h, max(1, w // 12))).astype(np.float32), (1, 3), 0)
    fibers_h = cv2.resize(fibers_h, (w, h), interpolation=cv2.INTER_LINEAR)[:, :, None]
    fibers_v = cv2.GaussianBlur(rng.normal(0.0, 4.5, (max(1, h // 12), w)).astype(np.float32), (3, 1), 0)
    fibers_v = cv2.resize(fibers_v, (w, h), interpolation=cv2.INTER_LINEAR)[:, :, None]

    tex = base + noise + fibers_h * 0.45 + fibers_v * 0.35

    # Soft radial paper aging vignette
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    cx, cy = w * 0.5, h * 0.5
    dist = np.sqrt(((xx - cx) / cx) ** 2 + ((yy - cy) / cy) ** 2)
    vig = np.clip(1.0 - 0.14 * np.maximum(0.0, dist - 0.45) ** 1.6, 0.78, 1.0)[:, :, None]
    tex *= vig

    # Tiny archival paper speckles
    arr = np.clip(tex, 0, 255).astype(np.uint8)
    for _ in range(160):
        px = int(rng.integers(0, w))
        py = int(rng.integers(0, h))
        r = int(rng.integers(1, 3))
        col = (165, 152, 132) if rng.random() > 0.3 else (210, 198, 178)
        cv2.circle(arr, (px, py), r, col, -1)

    _PAPER_CACHE[key] = arr
    return arr.copy()


def _torn_rect_points(x0: int, y0: int, x1: int, y1: int, seed: int, rough: int = 5, step: int = 24) -> List[Tuple[int, int]]:
    rng = random.Random(seed)
    pts: List[Tuple[int, int]] = []
    for x in range(x0, x1, step):
        pts.append((x, y0 + rng.randint(-rough, rough)))
    for y in range(y0, y1, step):
        pts.append((x1 + rng.randint(-rough, rough), y))
    for x in range(x1, x0, -step):
        pts.append((x, y1 + rng.randint(-rough, rough)))
    for y in range(y1, y0, -step):
        pts.append((x0 + rng.randint(-rough, rough), y))
    return pts


def _draw_torn_card(
    canvas: Image.Image,
    rect: Tuple[int, int, int, int],
    fill: Tuple[int, int, int],
    seed: int = 1,
    angle: float = 0.0,
    tape: bool = True,
    offset_y: int = 0,
    border_col: Tuple[int, int, int] | None = None,
) -> None:
    """Draws a deckle-edged paper card with soft drop shadow and optional masking tape."""
    x0, y0, x1, y1 = rect
    y0 += offset_y
    y1 += offset_y
    cw, ch = x1 - x0, y1 - y0
    pad = 28
    layer = Image.new("RGBA", (cw + pad * 2, ch + pad * 2), (0, 0, 0, 0))
    pts = _torn_rect_points(pad, pad, pad + cw, pad + ch, seed=seed, rough=4, step=22)

    # Soft shadow
    sh = Image.new("RGBA", layer.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).polygon([(px + 5, py + 9) for px, py in pts], fill=(28, 25, 22, 58))
    sh = sh.filter(ImageFilter.GaussianBlur(radius=7))
    layer.alpha_composite(sh)

    # Card paper
    d = ImageDraw.Draw(layer)
    d.polygon(pts, fill=fill + (255,), outline=(border_col + (210,)) if border_col else (188, 178, 160, 220))

    # Optional masking tape strips at top corners
    if tape:
        d.polygon([(pad + 18, pad - 12), (pad + 96, pad - 16), (pad + 100, pad + 10), (pad + 14, pad + 12)], fill=TAPE)
        d.polygon([(pad + cw - 98, pad - 10), (pad + cw - 16, pad - 15), (pad + cw - 12, pad + 11), (pad + cw - 94, pad + 14)], fill=TAPE)

    if abs(angle) > 0.05:
        layer = layer.rotate(angle, resample=Image.BICUBIC, expand=True)

    cx = (x0 + x1) // 2 - layer.width // 2
    cy = (y0 + y1) // 2 - layer.height // 2
    canvas.alpha_composite(layer, (cx, cy))


def _draw_halftone_block(img: Image.Image, x0: int, y0: int, x1: int, y1: int, step: int = 16, color=HALFTONE_DOT) -> None:
    """Alpha-composites halftone dots onto a dedicated RGBA layer so transparency blends softly on cream paper."""
    ov = Image.new("RGBA", img.size, (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    for y in range(y0, y1, step):
        for x in range(x0, x1, step):
            t = max(0.0, min(1.0, ((x - x0) / max(1, x1 - x0)) * 0.65 + ((y - y0) / max(1, y1 - y0)) * 0.35))
            r = max(1, int(2 + 3.0 * (1.0 - t)))
            od.ellipse([x - r, y - r, x + r, y + r], fill=color)
    img.alpha_composite(ov)


def _draw_check_badge(draw: ImageDraw.ImageDraw, cx: int, cy: int, color=ACCENT, radius: int = 13) -> None:
    draw.ellipse([cx - radius, cy - radius, cx + radius, cy + radius], fill=color + (255,))
    draw.line([(cx - 6, cy), (cx - 1, cy + 5), (cx + 7, cy - 5)], fill=(255, 255, 255, 255), width=3)


def _draw_hand_arrow(draw: ImageDraw.ImageDraw, p0: Tuple[int, int], p1: Tuple[int, int], color=ACCENT, width: int = 5) -> None:
    x0, y0 = p0
    x1, y1 = p1
    draw.line([p0, p1], fill=color + (255,), width=width)
    ang = math.atan2(y1 - y0, x1 - x0)
    a1 = ang + math.pi * 0.82
    a2 = ang - math.pi * 0.82
    hl = 16
    draw.polygon([p1, (int(x1 + hl * math.cos(a1)), int(y1 + hl * math.sin(a1))), (int(x1 + hl * math.cos(a2)), int(y1 + hl * math.sin(a2)))], fill=color + (255,))


def _draw_editorial_scene_frame(base_rgb: np.ndarray, scene: dict, lang: str, u: float) -> np.ndarray:
    img = Image.fromarray(base_rgb).convert("RGBA")
    draw = ImageDraw.Draw(img, "RGBA")
    w, h = img.size
    sn = scene["scene_number"]

    # Subtle newsprint rule grid in background
    for gx in range(80, w, 160):
        draw.line([(gx, 0), (gx, h)], fill=(195, 186, 170, 55), width=1)
    for gy in range(96, h - 100, 140):
        draw.line([(48, gy), (w - 48, gy)], fill=(195, 186, 170, 48), width=1)

    # Editorial top masthead bar
    draw.line([(54, 78), (w - 54, 78)], fill=INK + (210,), width=2)
    draw.line([(54, 83), (w - 54, 83)], fill=ACCENT + (200,), width=1)
    f_meta = _font(16, "en", True, serif=False)
    draw.text((54, 46), f"BIHAR DAROGA ACADEMY  /  EDITORIAL ARCHIVE  •  SCENE {sn:02d} OF 10", font=f_meta, fill=INK_SOFT + (255,))
    draw.text((w - 230, 46), f"{scene['timecode']}  •  1917", font=f_meta, fill=ACCENT + (255,))

    s1 = _stagger(u, 0.00, 0.30)
    s2 = _stagger(u, 0.14, 0.30)
    s3 = _stagger(u, 0.28, 0.30)
    s4 = _stagger(u, 0.42, 0.30)

    if sn == 1:
        # Halftone editorial sunburst corner + big stamped cover card
        _draw_halftone_block(img, 840, 110, 1220, 470, step=18, color=(200, 75, 49, 65))
        draw = ImageDraw.Draw(img, "RGBA")
        _draw_torn_card(img, (110, 145, 1160, 560), PAPER_CARD, seed=101, angle=-0.8, tape=True, offset_y=int((1 - s1) * 32))
        draw = ImageDraw.Draw(img, "RGBA")
        # Terracotta editorial stamp
        draw.rounded_rectangle([168, 198, 355, 240], radius=6, fill=ACCENT + (255,))
        draw.text((186, 207), "APRIL 1917 • BIHAR", font=_font(17, "en", True), fill=(255, 255, 255, 255))
        t_main = "चंपारण सत्याग्रह (1917)" if lang == "hi" else "Champaran Satyagraha"
        t_sub = "भारत का पहला सफल सविनय अवज्ञा आंदोलन" if lang == "hi" else "India's First Successful Civil Disobedience Movement"
        draw.text((168, 268), t_main, font=_font(58 if lang == "hi" else 62, lang, True, serif=True), fill=INK + (int(255 * s2),))
        draw.line([(168, 360), (168 + int(420 * s3), 360)], fill=ACCENT + (255,), width=6)
        draw.text((168, 390), t_sub, font=_font(28, lang, False, serif=True), fill=INK_SOFT + (int(255 * s3),))
        # Abstract halftone pill cutout on right
        _draw_torn_card(img, (900, 390, 1110, 520), PAPER_ALT, seed=102, angle=2.4, tape=False, offset_y=int((1 - s4) * 20))
        draw = ImageDraw.Draw(img, "RGBA")
        draw.text((942, 424), "1917", font=_font(54, "en", True, serif=True), fill=ACCENT + (255,))
        draw.text((940, 484), "ED. ISSUE 01", font=_font(14, "en", True), fill=INK_SOFT + (255,))

    elif sn == 2:
        _draw_torn_card(img, (90, 128, 720, 585), PAPER_CARD, seed=201, angle=-0.6, tape=True, offset_y=int((1 - s1) * 24))
        _draw_halftone_block(img, 118, 160, 690, 550, step=20, color=(40, 44, 50, 34))
        draw = ImageDraw.Draw(img, "RGBA")
        # Stylized editorial map cutout of India + highlighted Bihar
        india_poly = [(330, 180), (410, 185), (470, 240), (545, 290), (510, 345), (470, 360), (410, 485), (365, 530), (330, 440), (265, 340), (290, 250)]
        draw.polygon(india_poly, fill=(214, 206, 190, 255), outline=INK + (235,), width=3)
        bihar_poly = [(445, 282), (512, 286), (515, 326), (452, 328)]
        draw.polygon(bihar_poly, fill=ACCENT + (255,), outline=INK + (255,), width=2)
        # Route pins: Lucknow -> Patna -> Champaran
        pts = [(392, 274), (472, 306), (484, 290)]
        if s3 > 0.05:
            draw.line([pts[0], pts[1]], fill=INK + (255,), width=4)
            draw.line([pts[1], pts[2]], fill=ACCENT + (255,), width=4)
        for px, py, col in [(pts[0][0], pts[0][1], INK), (pts[1][0], pts[1][1], INK), (pts[2][0], pts[2][1], ACCENT)]:
            draw.ellipse([px - 9, py - 9, px + 9, py + 9], fill=col + (255,), outline=(255, 255, 255, 255), width=2)

        _draw_torn_card(img, (760, 155, 1185, 545), PAPER_ALT, seed=202, angle=1.4, tape=True, offset_y=int((1 - s2) * 26))
        draw = ImageDraw.Draw(img, "RGBA")
        draw.text((800, 196), "GEOGRAPHIC ROUTE", font=_font(18, "en", True), fill=ACCENT + (255,))
        stops = (
            ["1. लखनऊ अधिवेशन (दिसंबर 1916)", "2. पटना व मुज़फ़्फ़रपुर (अप्रैल 1917)", "3. मोतिहारी / चंपारण (बिहार)"]
            if lang == "hi"
            else ["1. Lucknow Session (Dec 1916)", "2. Patna & Muzaffarpur (Apr 1917)", "3. Motihari / Champaran (Bihar)"]
        )
        yy = 262
        for st in stops:
            draw.ellipse([800, yy + 9, 813, yy + 22], fill=ACCENT + (255,))
            draw.text((826, yy), st, font=_font(20, lang, True), fill=INK + (int(255 * s3),))
            yy += 78

    elif sn == 3:
        # Champaran village editorial cutout (monochrome charcoal huts + halftone sky + accent horizon)
        _draw_torn_card(img, (86, 126, 1194, 578), PAPER_CARD, seed=301, angle=0.5, tape=True, offset_y=int((1 - s1) * 22))
        _draw_halftone_block(img, 118, 156, 1162, 370, step=16, color=(80, 76, 70, 36))
        draw = ImageDraw.Draw(img, "RGBA")
        draw.ellipse([930, 178, 1085, 333], fill=ACCENT + (225,))
        # Horizon field
        draw.rectangle([118, 430, 1162, 548], fill=(208, 200, 184, 255))
        for hx in [210, 445, 710]:
            # Charcoal monochrome hut cutouts
            draw.polygon([(hx, 375), (hx + 80, 315), (hx + 160, 375)], fill=INK + (245,))
            draw.rectangle([hx + 16, 375, hx + 144, 462], fill=(64, 66, 70, 255), outline=PAPER_CARD + (255,), width=2)
            draw.rectangle([hx + 66, 405, hx + 96, 462], fill=ACCENT + (230,))
        # Indigo crop rows
        for rx in range(150, 1130, 44):
            draw.ellipse([rx - 10, 474, rx + 10, 502], fill=INK + (190,))
            draw.ellipse([rx - 6, 508, rx + 14, 534], fill=(70, 76, 84, 170,))
        lbl3 = "चंपारण ग्राम • कलात्मक पुनर्निर्माण" if lang == "hi" else "CHAMPARAN VILLAGE • ARTISTIC RECONSTRUCTION"
        f3 = _font(20, lang, True)
        tw3 = draw.textbbox((0, 0), lbl3, font=f3)[2]
        draw.rounded_rectangle([126, 166, 158 + tw3, 212], radius=6, fill=PAPER_CARD + (248,), outline=INK + (180,), width=2)
        draw.text((142, 176), lbl3, font=f3, fill=INK + (255,))

    elif sn == 4:
        # Tactile 3/20 Tinkathia paper grid stamp
        _draw_torn_card(img, (90, 128, 725, 578), PAPER_CARD, seed=401, angle=-0.7, tape=True, offset_y=int((1 - s1) * 20))
        draw = ImageDraw.Draw(img, "RGBA")
        cell_w, cell_h, gap = 98, 74, 12
        sx, sy = 136, 176
        for r in range(4):
            for c in range(5):
                idx = r * 5 + c
                is_indigo = idx < 3
                cx0, cy0 = sx + c * (cell_w + gap), sy + r * (cell_h + gap)
                fill = (ACCENT + (int(255 * s2),)) if is_indigo else (PAPER_ALT + (255,))
                draw.rounded_rectangle([cx0, cy0, cx0 + cell_w, cy0 + cell_h], radius=6, fill=fill, outline=INK + (215,), width=2)
                lbl = f"{idx + 1}"
                draw.text((cx0 + 38, cy0 + 23), lbl, font=_font(24, "en", True), fill=((255, 255, 255, 255) if is_indigo else (INK_SOFT + (255,))))

        _draw_torn_card(img, (760, 170, 1188, 530), PAPER_ALT, seed=402, angle=1.5, tape=True, offset_y=int((1 - s2) * 26))
        draw = ImageDraw.Draw(img, "RGBA")
        draw.text((806, 212), "3 / 20", font=_font(78, "en", True, serif=True), fill=ACCENT + (255,))
        t_head = "तिनकठिया प्रणाली" if lang == "hi" else "Tinkathia System"
        t_body = "प्रत्येक बीघा (20 कट्ठा) के\n3 कट्ठा हिस्से पर अनिवार्य\nनील की खेती।" if lang == "hi" else "Mandatory indigo cultivation\non 3 kattha out of every 20\n(1 bigha) for planters."
        draw.text((806, 316), t_head, font=_font(30, lang, True), fill=INK + (255,))
        draw.multiline_text((806, 368), t_body, font=_font(22, lang, False), fill=INK_SOFT + (255,), spacing=10)

    elif sn == 5:
        # Newspaper clipping price collapse chart
        _draw_torn_card(img, (100, 130, 1180, 575), PAPER_CARD, seed=501, angle=0.4, tape=True, offset_y=int((1 - s1) * 22))
        draw = ImageDraw.Draw(img, "RGBA")
        draw.text((152, 168), "कृत्रिम जर्मन नील संकट बनाम किसान" if lang == "hi" else "SYNTHETIC GERMAN DYE CRISIS", font=_font(30, lang, True, serif=True), fill=INK + (255,))
        # Axes
        draw.line([(170, 495), (1090, 495)], fill=INK + (255,), width=4)
        draw.line([(170, 240), (170, 495)], fill=INK + (255,), width=4)
        # Bars (Before vs After Synthetic Dye)
        bars = [
            (255, 290, INK, "1890s Demand"),
            (465, 365, (100, 96, 90), "1900s"),
            (675, 425, ACCENT_SOFT, "1910s"),
            (885, 462, ACCENT, "1917 Crisis"),
        ]
        for bx, by_top, bcol, lbl in bars:
            cur_top = int(495 - (495 - by_top) * s2)
            draw.rectangle([bx, cur_top, bx + 115, 495], fill=bcol + (255,), outline=INK + (220,), width=2)
            draw.text((bx + 6, 508), lbl, font=_font(16, "en", True), fill=INK_SOFT + (255,))
        _draw_hand_arrow(draw, (315, 260), (930, 425), color=ACCENT, width=6)

    elif sn == 6:
        # Monochrome editorial medallion silhouette + Gandhi arrival card
        _draw_torn_card(img, (105, 132, 620, 570), PAPER_ALT, seed=601, angle=-1.2, tape=True, offset_y=int((1 - s1) * 26))
        _draw_halftone_block(img, 145, 165, 580, 520, step=16, color=(200, 75, 49, 60))
        draw = ImageDraw.Draw(img, "RGBA")
        cx, cy = 362, 352
        draw.ellipse([cx - 148, cy - 148, cx + 148, cy + 148], fill=INK + (255,), outline=PAPER_CARD + (255,), width=6)
        # Minimalist respectful editorial portrait silhouette (head, shoulders, glasses, walking staff hint)
        draw.ellipse([cx - 48, cy - 86, cx + 48, cy + 18], fill=PAPER_BG + (255,))
        draw.ellipse([cx - 32, cy - 42, cx - 6, cy - 16], outline=INK + (255,), width=4)
        draw.ellipse([cx + 6, cy - 42, cx + 32, cy - 16], outline=INK + (255,), width=4)
        draw.line([(cx - 6, cy - 29), (cx + 6, cy - 29)], fill=INK + (255,), width=4)
        draw.pieslice([cx - 98, cy + 12, cx + 98, cy + 185], 180, 360, fill=PAPER_BG + (255,))

        _draw_torn_card(img, (660, 160, 1175, 540), PAPER_CARD, seed=602, angle=1.0, tape=True, offset_y=int((1 - s2) * 22))
        draw = ImageDraw.Draw(img, "RGBA")
        draw.rounded_rectangle([710, 206, 940, 248], radius=6, fill=ACCENT + (255,))
        draw.text((728, 215), "APRIL 1917 • MOTIHARI", font=_font(16, "en", True), fill=(255, 255, 255, 255))
        hd = "महात्मा गांधी का आगमन" if lang == "hi" else "Arrival of Mahatma Gandhi"
        pt = "राजकुमार शुक्ल के निमंत्रण पर\nगांधीजी चंपारण पहुँचे और\nशांतिपूर्ण सविनय अवज्ञा चुनी।" if lang == "hi" else "Invited by Raj Kumar Shukla,\nGandhi entered Champaran and\nchose peaceful civil disobedience."
        draw.text((710, 276), hd, font=_font(33, lang, True, serif=True), fill=INK + (255,))
        draw.multiline_text((710, 344), pt, font=_font(24, lang, False), fill=INK_SOFT + (255,), spacing=12)

    elif sn == 7:
        # Pinned index cards constellation of key Bihar leaders
        leaders = [
            (110, 145, "Dr. Rajendra Prasad" if lang == "en" else "डॉ. राजेंद्र प्रसाद", -1.4),
            (470, 168, "Anugrah Narayan Sinha" if lang == "en" else "अनुग्रह नारायण सिन्हा", 1.2),
            (830, 148, "Brajkishore Prasad" if lang == "en" else "ब्रजकिशोर प्रसाद", -0.9),
            (265, 365, "J.B. Kripalani" if lang == "en" else "जे.बी. कृपलानी", 1.5),
            (675, 360, "Mazharul Haque" if lang == "en" else "मज़हरुल हक़", -1.1),
        ]
        # Dashed red string links between pins
        pins = [(x + 165, y + 18) for x, y, _, _ in leaders]
        for i in range(len(pins) - 1):
            draw.line([pins[i], pins[i + 1]], fill=ACCENT + (170,), width=3)
        for idx, (lx, ly, name, ang) in enumerate(leaders):
            prog = _stagger(u, idx * 0.1, 0.28)
            _draw_torn_card(img, (lx, ly, lx + 330, ly + 150), PAPER_CARD, seed=700 + idx, angle=ang, tape=False, offset_y=int((1 - prog) * 24))
            draw = ImageDraw.Draw(img, "RGBA")
            draw.ellipse([lx + 155, ly + 8, lx + 175, ly + 28], fill=ACCENT + (255,))
            draw.text((lx + 28, ly + 56), name, font=_font(25, lang, True), fill=INK + (255,))
            draw.text((lx + 28, ly + 102), "CHAMPARAN 1917", font=_font(13, "en", True), fill=INK_SOFT + (255,))

    elif sn == 8:
        # Cream editorial horizontal timeline (keeps cohesive paper collage mood!)
        _draw_torn_card(img, (76, 136, 1204, 574), PAPER_CARD, seed=801, angle=-0.3, tape=True, offset_y=int((1 - s1) * 18))
        draw = ImageDraw.Draw(img, "RGBA")
        draw.text((120, 168), "कालानुक्रमिक घटनाक्रम (1916 - 1918)" if lang == "hi" else "CHRONOLOGICAL TIMELINE (1916 - 1918)", font=_font(26, lang, True, serif=True), fill=INK + (255,))
        draw.line([(135, 360), (135 + int(1010 * s2), 360)], fill=INK + (255,), width=6)
        milestones = [
            (185, "DEC 1916", "Lucknow Session" if lang == "en" else "लखनऊ अधिवेशन", True),
            (485, "APR 1917", "Motihari Arrival" if lang == "en" else "मोतिहारी आगमन", False),
            (785, "JUN 1917", "Inquiry Committee" if lang == "en" else "जाँच समिति गठन", True),
            (1085, "1918", "Agrarian Act" if lang == "en" else "चंपारण अधिनियम", False),
        ]
        for idx, (mx, yr, desc, above) in enumerate(milestones):
            p = _stagger(u, 0.1 + idx * 0.14, 0.25)
            if p <= 0.05:
                continue
            col = ACCENT if idx in (1, 3) else INK
            draw.ellipse([mx - 15, 345, mx + 15, 375], fill=col + (255,), outline=PAPER_CARD + (255,), width=4)
            ty = 262 if above else 402
            draw.line([(mx, 345 if above else 375), (mx, ty + (66 if above else -8))], fill=col + (220,), width=3)
            draw.text((mx - 74, ty), yr, font=_font(23, "en", True, serif=True), fill=col + (255,))
            draw.text((mx - 88, ty + 32), desc, font=_font(20, lang, True), fill=INK + (255,))

    elif sn == 9:
        # Two torn comparison index cards + hand-drawn vermilion arrow
        _draw_torn_card(img, (86, 140, 595, 560), PAPER_CARD, seed=901, angle=-1.0, tape=True, offset_y=int((1 - s1) * 24), border_col=INK)
        _draw_torn_card(img, (685, 140, 1194, 560), PAPER_ALT, seed=902, angle=1.0, tape=True, offset_y=int((1 - s2) * 24), border_col=ACCENT)
        draw = ImageDraw.Draw(img, "RGBA")
        draw.text((130, 185), "CAUSES / कारण" if lang == "hi" else "CAUSES", font=_font(26, lang, True, serif=True), fill=INK + (255,))
        draw.text((730, 185), "1918 ACT OUTCOMES" if lang == "en" else "1918 अधिनियम परिणाम", font=_font(26, lang, True, serif=True), fill=ACCENT + (255,))
        causes = (
            ["तिनकठिया: 3/20 अनिवार्य नील", "जर्मन कृत्रिम नील से कीमत गिरी", "अवैध कर: शरहबेशी व तवान", "किसानों की गंभीर आर्थिक बदहाली"]
            if lang == "hi"
            else ["Tinkathia: 3/20 forced indigo", "German synthetic dye price crash", "Illegal dues: Sharahbeshi & Tawan", "Severe peasant poverty & debt"]
        )
        outs = (
            ["जून 1917: जाँच समिति का गठन", "अध्यक्ष: एफ.जी. स्लाई", "तिनकठिया प्रथा पूर्णतः समाप्त", "25% अवैध वसूली वापसी"]
            if lang == "hi"
            else ["Jun 1917: Inquiry Committee", "Chair: F.G. Sly (Gandhi member)", "Tinkathia completely abolished", "25% illegal exactions refunded"]
        )
        yy = 258
        for c, o in zip(causes, outs):
            draw.ellipse([130, yy + 10, 142, yy + 22], fill=INK + (255,))
            draw.text((156, yy), c, font=_font(22, lang, False), fill=INK + (255,))
            draw.ellipse([730, yy + 10, 742, yy + 22], fill=ACCENT + (255,))
            draw.text((756, yy), o, font=_font(22, lang, False), fill=INK + (255,))
            yy += 66
        _draw_hand_arrow(draw, (604, 350), (674, 350), color=ACCENT, width=7)

    elif sn == 10:
        # Exam tear-sheet recap card with vector vermilion check badges
        _draw_torn_card(img, (100, 134, 1180, 566), PAPER_CARD, seed=1001, angle=0.5, tape=True, offset_y=int((1 - s1) * 20))
        draw = ImageDraw.Draw(img, "RGBA")
        hd = "परीक्षा-केंद्रित पुनरावृत्ति (BPSSC SI)" if lang == "hi" else "Exam-Focused Recap (BPSSC SI)"
        draw.text((160, 178), hd, font=_font(34, lang, True, serif=True), fill=ACCENT + (255,))
        draw.line([(160, 232), (1100, 232)], fill=INK + (180,), width=2)
        pts = (
            [
                "दिसंबर 1916 (लखनऊ): राजकुमार शुक्ल ने गांधीजी को आमंत्रित किया",
                "अप्रैल 1917 (मोतिहारी): भारत में पहला सविनय अवज्ञा आंदोलन",
                "तिनकठिया प्रथा: प्रति बीघा 3/20 हिस्से पर नील की खेती",
                "1918 अधिनियम: तिनकठिया समाप्त, 25% अवैध वसूली वापसी",
            ]
            if lang == "hi"
            else [
                "Dec 1916 (Lucknow): Raj Kumar Shukla invited Mahatma Gandhi",
                "Apr 1917 (Motihari): First Civil Disobedience in India",
                "Tinkathia System: Forced indigo on 3/20th of every bigha",
                "1918 Agrarian Act: Tinkathia abolished, 25% dues refunded",
            ]
        )
        yy = 266
        for idx, p in enumerate(pts):
            if _stagger(u, idx * 0.1, 0.25) > 0.05:
                _draw_check_badge(draw, 178, yy + 17, color=ACCENT, radius=13)
                draw.text((206, yy), p, font=_font(25, lang, True), fill=INK + (255,))
            yy += 64

    # Editorial lower-third newsprint strip
    bar_txt = scene[f"on_screen_text_{lang}"]
    draw.rectangle([48, h - 98, w - 48, h - 42], fill=INK + (248,))
    draw.rectangle([48, h - 98, 60, h - 42], fill=ACCENT + (255,))
    f_low = _font(23, lang, True)
    line = _wrap(draw, bar_txt, f_low, w - 150)[:1]
    draw.text((80, h - 84), line[0], font=f_low, fill=(252, 249, 242, 255))

    return cv2.cvtColor(np.array(img.convert("RGB")), cv2.COLOR_RGB2BGR)


def render_editorial_collage_scene_mp4(
    scene: dict,
    out_mp4: Path,
    duration_sec: float = 4.0,
    fps: int = 24,
    width: int = 1280,
    height: int = 720,
    lang: str = "hi",
    preview_png: Path | None = None,
) -> Path:
    paper_rgb = _make_paper_texture(width, height)
    total_frames = max(12, int(round(duration_sec * fps)))
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    tmp_raw = out_mp4.with_suffix(".tmp.mp4")

    writer = cv2.VideoWriter(str(tmp_raw), cv2.VideoWriter_fourcc(*"mp4v"), float(fps), (width, height))
    for i in range(total_frames):
        # Handcrafted slight posterize feel (2-frame hold) adds tactile editorial charm while smooth at 24fps
        u_raw = i / max(1, total_frames - 1)
        u = min(1.0, (i // 2 * 2) / max(1, total_frames - 1)) if i < int(total_frames * 0.72) else u_raw
        frame = _draw_editorial_scene_frame(paper_rgb, scene, lang, u)
        # Subtle warm paper fade-in/out between cuts
        if i < 5:
            alpha = i / 5.0
            frame = cv2.addWeighted(frame, alpha, cv2.cvtColor(paper_rgb, cv2.COLOR_RGB2BGR), 1.0 - alpha, 0)
        elif i > total_frames - 6:
            alpha = max(0.0, (total_frames - 1 - i) / 5.0)
            frame = cv2.addWeighted(frame, alpha, cv2.cvtColor(paper_rgb, cv2.COLOR_RGB2BGR), 1.0 - alpha, 0)
        writer.write(frame)
        if preview_png and i == int(total_frames * 0.80):
            preview_png.parent.mkdir(parents=True, exist_ok=True)
            cv2.imwrite(str(preview_png), frame)

    writer.release()
    ffmpeg = shutil.which("ffmpeg") or "ffmpeg"
    subprocess.run(
        [ffmpeg, "-y", "-i", str(tmp_raw), "-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(out_mp4)],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    tmp_raw.unlink(missing_ok=True)
    return out_mp4
