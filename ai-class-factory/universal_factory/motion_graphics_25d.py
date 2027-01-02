"""Layered SVG + CairoSVG + Pillow Unicode + OpenCV 2.5D Historical Documentary Animation Engine.
Produces painterly, atmospheric, parallax-animated documentary MP4 scenes with crisp Devanagari & English
kinetic typography, maps, Tinkathia grids, comparison charts, and zero primitive cube characters.
"""
import io
import math
import random
from pathlib import Path
from typing import List, Tuple

import cairosvg
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

FONT_HI = Path("C:/Windows/Fonts/Nirmala.ttc")
FONT_EN = Path("C:/Windows/Fonts/segoeuib.ttf")
FONT_EN_REG = Path("C:/Windows/Fonts/segoeui.ttf")


def _font(size: int, lang: str = "en", bold: bool = True) -> ImageFont.FreeTypeFont:
    try:
        if lang == "hi" and FONT_HI.exists():
            return ImageFont.truetype(str(FONT_HI), size=size, index=1 if bold else 0)
        p = FONT_EN if (bold and FONT_EN.exists()) else FONT_EN_REG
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


def _svg_to_rgba(svg_code: str, w: int, h: int) -> np.ndarray:
    png_bytes = cairosvg.svg2png(bytestring=svg_code.encode("utf-8"), output_width=w, output_height=h)
    img = Image.open(io.BytesIO(png_bytes)).convert("RGBA")
    return np.array(img)


def _scene_svg_layers(scene_no: int, w: int, h: int) -> Tuple[str, str, str]:
    """Returns (bg_svg, mid_svg, fg_svg) layered vector artwork for true 2.5D parallax."""
    vw, vh = 1280, 720
    if scene_no == 1:
        bg = f"""<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {vw} {vh}'>
          <defs>
            <linearGradient id='sky' x1='0' y1='0' x2='0' y2='1'>
              <stop offset='0%' stop-color='#091326'/><stop offset='55%' stop-color='#192C4F'/><stop offset='100%' stop-color='#8B4B24'/>
            </linearGradient>
            <radialGradient id='sun' cx='50%' cy='72%' r='42%'>
              <stop offset='0%' stop-color='#FCD34D' stop-opacity='0.88'/><stop offset='55%' stop-color='#F59E0B' stop-opacity='0.28'/><stop offset='100%' stop-color='#F59E0B' stop-opacity='0'/>
            </radialGradient>
          </defs>
          <rect width='{vw}' height='{vh}' fill='url(#sky)'/>
          <circle cx='640' cy='520' r='310' fill='url(#sun)'/>
          <polygon points='640,520 120,0 380,0' fill='#FCD34D' opacity='0.06'/>
          <polygon points='640,520 900,0 1160,0' fill='#FCD34D' opacity='0.06'/>
        </svg>"""
        mid = f"""<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {vw} {vh}'>
          <rect x='0' y='520' width='1280' height='200' fill='#0F172A' opacity='0.85'/>
          <path d='M0,520 Q160,440 320,520 Q480,460 640,520 Q800,450 960,520 Q1120,440 1280,520 L1280,720 L0,720 Z' fill='#172033'/>
          <path d='M160,520 L160,340 Q230,275 300,340 L300,520 Z' fill='#1E293B'/>
          <path d='M980,520 L980,350 Q1050,285 1120,350 L1120,520 Z' fill='#1E293B'/>
          <rect x='215' y='245' width='30' height='45' fill='#F59E0B' opacity='0.5'/>
          <circle cx='230' cy='230' r='16' fill='#F59E0B' opacity='0.4'/>
        </svg>"""
        fg = f"""<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {vw} {vh}'>
          <rect x='0' y='0' width='1280' height='28' fill='#050A14' opacity='0.9'/>
          <rect x='0' y='692' width='1280' height='28' fill='#050A14' opacity='0.9'/>
          <rect x='70' y='66' width='1140' height='588' rx='18' fill='none' stroke='#F59E0B' stroke-opacity='0.35' stroke-width='2'/>
        </svg>"""
        return bg, mid, fg

    if scene_no == 2:
        bg = f"""<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {vw} {vh}'>
          <defs><radialGradient id='mapg' cx='52%' cy='48%' r='65%'><stop offset='0%' stop-color='#274166'/><stop offset='100%' stop-color='#0B1628'/></radialGradient></defs>
          <rect width='{vw}' height='{vh}' fill='url(#mapg)'/>
          <g stroke='#3B5B85' stroke-width='1' opacity='0.45'>
            {''.join(f"<line x1='{x}' y1='0' x2='{x}' y2='720'/>" for x in range(80, 1280, 80))}
            {''.join(f"<line x1='0' y1='{y}' x2='1280' y2='{y}'/>" for y in range(80, 720, 80))}
          </g>
        </svg>"""
        mid = f"""<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {vw} {vh}'>
          <polygon points='560,70 650,90 695,155 775,205 895,245 960,295 890,340 825,405 745,515 655,665 595,635 545,495 495,380 415,320 465,255 520,180' fill='#D9C398' stroke='#926C3B' stroke-width='4'/>
          <polygon points='720,255 835,250 860,300 830,345 735,340 705,295' fill='#F59E0B' stroke='#FFFFFF' stroke-width='3'/>
          <polygon points='715,248 772,248 775,282 722,282' fill='#DC2626' stroke='#FFFFFF' stroke-width='2.5'/>
          <path d='M615,272 Q680,210 748,262' fill='none' stroke='#FDE68A' stroke-width='5' stroke-dasharray='12,8'/>
          <path d='M748,262 Q780,285 785,315' fill='none' stroke='#34D399' stroke-width='4'/>
        </svg>"""
        fg = f"""<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {vw} {vh}'>
          <circle cx='615' cy='272' r='10' fill='#8B5CF6' stroke='#FFF' stroke-width='3'/>
          <circle cx='748' cy='262' r='13' fill='#EF4444' stroke='#FFF' stroke-width='3'/>
          <circle cx='785' cy='315' r='9' fill='#10B981' stroke='#FFF' stroke-width='3'/>
          <g transform='translate(1110,560)'>
            <circle r='48' fill='#0F172A' stroke='#F59E0B' stroke-width='3' opacity='0.9'/>
            <polygon points='0,-38 -10,0 10,0' fill='#F59E0B'/>
            <polygon points='0,38 -10,0 10,0' fill='#94A3B8'/>
          </g>
        </svg>"""
        return bg, mid, fg

    if scene_no == 3:
        bg = f"""<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {vw} {vh}'>
          <defs><linearGradient id='gsky' x1='0' y1='0' x2='0' y2='1'>
            <stop offset='0%' stop-color='#2E3E66'/><stop offset='50%' stop-color='#C87D4B'/><stop offset='100%' stop-color='#F4C37A'/>
          </linearGradient></defs>
          <rect width='{vw}' height='440' fill='url(#gsky)'/>
          <circle cx='960' cy='360' r='110' fill='#FEF08A' opacity='0.55'/>
          <rect y='440' width='{vw}' height='280' fill='#6D5234'/>
        </svg>"""
        mid = f"""<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {vw} {vh}'>
          <path d='M0,440 Q200,395 400,440 Q600,400 840,440 Q1050,390 1280,440 L1280,500 L0,500 Z' fill='#3E5229'/>
          <!-- Mud Huts with Thatched Roofs -->
          <g transform='translate(140,355)'><rect x='20' y='50' width='180' height='95' fill='#B89164' stroke='#6B4D2B' stroke-width='3'/><polygon points='0,55 110,-15 220,55' fill='#8C6230'/><rect x='88' y='88' width='44' height='57' fill='#3B2613'/></g>
          <g transform='translate(410,365)'><rect x='20' y='45' width='150' height='85' fill='#AA8356' stroke='#6B4D2B' stroke-width='3'/><polygon points='0,50 95,-12 190,50' fill='#7A5326'/><rect x='74' y='80' width='38' height='50' fill='#3B2613'/></g>
          <g transform='translate(880,350)'><rect x='18' y='52' width='195' height='98' fill='#C19A6B' stroke='#6B4D2B' stroke-width='3'/><polygon points='0,58 116,-18 232,58' fill='#8C6230'/><rect x='95' y='92' width='46' height='58' fill='#3B2613'/></g>
          <!-- Indigo field stripes -->
          <path d='M0,540 L1280,540 L1280,720 L0,720 Z' fill='#283618'/>
          <path d='M0,560 L1280,560 L1280,625 L0,625 Z' fill='#272E72'/>
          <path d='M0,625 L1280,625 L1280,680 L0,680 Z' fill='#313A8A'/>
        </svg>"""
        fg = f"""<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {vw} {vh}'>
          <!-- Swaying Palm & Neem Silhouettes -->
          <path d='M75,540 Q95,380 120,210' stroke='#1E1810' stroke-width='16' fill='none'/>
          <ellipse cx='120' cy='190' rx='105' ry='55' fill='#1B3014'/>
          <path d='M1210,550 Q1190,410 1160,250' stroke='#1E1810' stroke-width='18' fill='none'/>
          <ellipse cx='1160' cy='225' rx='115' ry='62' fill='#182B12'/>
        </svg>"""
        return bg, mid, fg

    if scene_no == 4:
        bg = f"""<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {vw} {vh}'>
          <defs><linearGradient id='indsky' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='#111A3A'/><stop offset='100%' stop-color='#2A3578'/></linearGradient></defs>
          <rect width='{vw}' height='{vh}' fill='url(#indsky)'/>
        </svg>"""
        cells = []
        idx = 0
        for r in range(4):
            for c in range(5):
                idx += 1
                is_i = idx <= 3
                x0, y0 = 155 + c * 198, 175 + r * 92
                fill = "#4F46E5" if is_i else "#166534"
                stroke = "#FCD34D" if is_i else "#6EE7B7"
                cells.append(f"<rect x='{x0}' y='{y0}' width='180' height='76' rx='10' fill='{fill}' stroke='{stroke}' stroke-width='{4 if is_i else 2}' opacity='0.95'/>")
                cells.append(f"<text x='{x0+90}' y='{y0+46}' font-family='Segoe UI' font-size='22' font-weight='bold' fill='white' text-anchor='middle'>{'INDIGO #'+str(idx) if is_i else 'Crop #'+str(idx)}</text>")
        mid = f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {vw} {vh}'>{''.join(cells)}</svg>"
        fg = f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {vw} {vh}'><rect x='130' y='152' width='625' height='122' rx='14' fill='none' stroke='#F59E0B' stroke-width='5' stroke-dasharray='14,8'/></svg>"
        return bg, mid, fg

    if scene_no == 5:
        bg = f"""<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {vw} {vh}'>
          <defs><linearGradient id='hard' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='#1F2937'/><stop offset='100%' stop-color='#451A03'/></linearGradient></defs>
          <rect width='{vw}' height='{vh}' fill='url(#hard)'/>
        </svg>"""
        mid = f"""<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {vw} {vh}'>
          <rect x='110' y='175' width='480' height='360' rx='18' fill='#0F172A' stroke='#EF4444' stroke-width='3' opacity='0.92'/>
          <polyline points='155,260 270,310 385,390 545,465' fill='none' stroke='#EF4444' stroke-width='9' stroke-linecap='round'/>
          <circle cx='545' cy='465' r='11' fill='#FCA5A5'/>
          <rect x='690' y='175' width='480' height='360' rx='18' fill='#0F172A' stroke='#F59E0B' stroke-width='3' opacity='0.92'/>
          <rect x='770' y='380' width='80' height='115' rx='8' fill='#94A3B8'/>
          <rect x='890' y='310' width='80' height='185' rx='8' fill='#F59E0B'/>
          <rect x='1010' y='230' width='80' height='265' rx='8' fill='#DC2626'/>
        </svg>"""
        fg = f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {vw} {vh}'><path d='M595,355 L685,355' stroke='#FCD34D' stroke-width='8' marker-end='none'/><polygon points='665,335 695,355 665,375' fill='#FCD34D'/></svg>"
        return bg, mid, fg

    if scene_no == 6:
        bg = f"""<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {vw} {vh}'>
          <defs><linearGradient id='dawn' x1='0' y1='0' x2='0' y2='1'>
            <stop offset='0%' stop-color='#1B2E4B'/><stop offset='52%' stop-color='#D97706'/><stop offset='100%' stop-color='#FDE68A'/>
          </linearGradient></defs>
          <rect width='{vw}' height='520' fill='url(#dawn)'/>
          <circle cx='640' cy='430' r='155' fill='#FEF3C7' opacity='0.82'/>
          <rect y='520' width='{vw}' height='200' fill='#3B2A1A'/>
        </svg>"""
        mid = f"""<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {vw} {vh}'>
          <path d='M480,720 L585,520 L695,520 L800,720 Z' fill='#8C6D46' opacity='0.65'/>
          <!-- Respectful stylized Mahatma Gandhi silhouette walking with staff -->
          <g transform='translate(600,255)'>
            <circle cx='40' cy='38' r='26' fill='#1C1917'/>
            <path d='M12,78 Q40,62 68,78 L78,190 L8,190 Z' fill='#F8FAFC' stroke='#1C1917' stroke-width='3'/>
            <path d='M18,190 L10,295 L38,295 L42,215 L52,295 L78,295 L68,190 Z' fill='#F1F5F9'/>
            <line x1='84' y1='88' x2='106' y2='295' stroke='#451A03' stroke-width='7' stroke-linecap='round'/>
          </g>
        </svg>"""
        fg = f"""<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {vw} {vh}'>
          <g fill='#0F172A' opacity='0.85'>
            <ellipse cx='160' cy='610' rx='55' ry='95'/><circle cx='160' cy='495' r='32'/>
            <ellipse cx='1120' cy='615' rx='55' ry='95'/><circle cx='1120' cy='500' r='32'/>
          </g>
        </svg>"""
        return bg, mid, fg

    if scene_no == 7:
        bg = f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {vw} {vh}'><rect width='{vw}' height='{vh}' fill='#0B1628'/><circle cx='640' cy='360' r='240' fill='#1E3A8A' opacity='0.22'/></svg>"
        nodes = [
            (220, 230, "Dr. Rajendra Prasad"),
            (1060, 230, "Anugrah N. Sinha"),
            (220, 500, "Brajkishore Prasad"),
            (1060, 500, "J.B. Kripalani"),
            (640, 545, "Mazharul Haque"),
        ]
        lines = "".join(f"<line x1='640' y1='320' x2='{nx}' y2='{ny}' stroke='#F59E0B' stroke-width='3.5' opacity='0.75'/>" for nx, ny, _ in nodes)
        bubbles = "".join(
            f"<rect x='{nx-155}' y='{ny-40}' width='310' height='78' rx='18' fill='#162544' stroke='#F59E0B' stroke-width='3'/>"
            f"<text x='{nx}' y='{ny+8}' font-family='Segoe UI' font-size='22' font-weight='bold' fill='#F8FAFC' text-anchor='middle'>{lbl}</text>"
            for nx, ny, lbl in nodes
        )
        mid = f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {vw} {vh}'>{lines}{bubbles}</svg>"
        fg = f"""<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {vw} {vh}'>
          <circle cx='640' cy='320' r='82' fill='#4F46E5' stroke='#FCD34D' stroke-width='6'/>
          <text x='640' y='314' font-family='Segoe UI' font-size='24' font-weight='bold' fill='white' text-anchor='middle'>CHAMPARAN</text>
          <text x='640' y='344' font-family='Segoe UI' font-size='22' font-weight='bold' fill='#FCD34D' text-anchor='middle'>1917</text>
        </svg>"""
        return bg, mid, fg

    if scene_no == 9:
        bg = f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {vw} {vh}'><rect width='{vw}' height='{vh}' fill='#0F172A'/></svg>"
        mid = f"""<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {vw} {vh}'>
          <rect x='75' y='150' width='505' height='420' rx='22' fill='#1F1418' stroke='#EF4444' stroke-width='4'/>
          <rect x='700' y='150' width='505' height='420' rx='22' fill='#0F241D' stroke='#10B981' stroke-width='4'/>
          <text x='327' y='215' font-family='Segoe UI' font-size='32' font-weight='bold' fill='#FCA5A5' text-anchor='middle'>CAUSES</text>
          <text x='952' y='215' font-family='Segoe UI' font-size='32' font-weight='bold' fill='#6EE7B7' text-anchor='middle'>1918 ACT OUTCOMES</text>
        </svg>"""
        fg = f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {vw} {vh}'><polygon points='600,335 660,335 660,315 695,360 660,405 660,385 600,385' fill='#F59E0B'/></svg>"
        return bg, mid, fg

    # Scene 10: Exam Recap & Knowledge Check
    bg = f"""<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {vw} {vh}'>
      <defs><linearGradient id='out' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='#0F2547'/><stop offset='100%' stop-color='#1E1B4B'/></linearGradient></defs>
      <rect width='{vw}' height='{vh}' fill='url(#out)'/>
    </svg>"""
    mid = f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {vw} {vh}'><rect x='85' y='130' width='1110' height='440' rx='24' fill='#0B1628' stroke='#F59E0B' stroke-width='4' opacity='0.94'/></svg>"
    fg = f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {vw} {vh}'><rect x='85' y='130' width='1110' height='12' rx='6' fill='#F59E0B'/></svg>"
    return bg, mid, fg


def _alpha_composite_shift(canvas_bgr: np.ndarray, layer_rgba: np.ndarray, scale: float, tx: float, ty: float) -> np.ndarray:
    h, w = canvas_bgr.shape[:2]
    M = cv2.getRotationMatrix2D((w * 0.5, h * 0.5), 0.0, scale)
    M[0, 2] += tx
    M[1, 2] += ty
    warped = cv2.warpAffine(layer_rgba, M, (w, h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)
    alpha = warped[:, :, 3:4].astype(np.float32) / 255.0
    rgb = warped[:, :, :3][:, :, ::-1].astype(np.float32)
    return (canvas_bgr.astype(np.float32) * (1.0 - alpha) + rgb * alpha).astype(np.uint8)


def _draw_text_overlay(frame_bgr: np.ndarray, scene: dict, lang: str, progress: float) -> np.ndarray:
    pil_img = Image.fromarray(cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB))
    draw = ImageDraw.Draw(pil_img, "RGBA")
    w, h = pil_img.size
    sn = scene["scene_number"]

    # Top documentary badge
    f_badge = _font(19, "en", True)
    badge = f"SCENE {sn:02d} / 10   •   {scene['timecode']}   •   {scene['scene_title'].upper()}"
    draw.rounded_rectangle([48, 36, min(w - 48, 60 + len(badge) * 11), 76], radius=10, fill=(11, 22, 40, 210), outline=(245, 158, 11, 220), width=2)
    draw.text((66, 46), badge, font=f_badge, fill=(252, 211, 77, 255))

    # Special body text cards for Scenes 1, 7, 9, 10
    if sn == 1:
        f_big = _font(58, lang, True)
        f_sub = _font(28, lang, False)
        t_main = "चंपारण सत्याग्रह (1917)" if lang == "hi" else "Champaran Satyagraha (1917)"
        t_sub = "भारत का पहला सफल सविनय अवज्ञा आंदोलन • डॉक्यूमेंट्री व्याख्या" if lang == "hi" else "India's First Successful Civil Disobedience • Documentary Class"
        bw = draw.textbbox((0, 0), t_main, font=f_big)[2]
        sw = draw.textbbox((0, 0), t_sub, font=f_sub)[2]
        alpha_t = int(255 * min(1.0, progress * 2.5))
        draw.text(((w - bw) // 2, 245), t_main, font=f_big, fill=(255, 255, 255, alpha_t))
        draw.text(((w - sw) // 2, 330), t_sub, font=f_sub, fill=(252, 211, 77, alpha_t))

    elif sn == 9:
        f_b = _font(24, lang, False)
        causes = (
            ["• तिनकठिया: 3/20 हिस्सा अनिवार्य नील", "• कृत्रिम जर्मन नील से कीमत में गिरावट", "• अवैध वसूली: शरहबेशी और तवान", "• किसानों पर अत्यधिक आर्थिक संकट"]
            if lang == "hi"
            else ["• Tinkathia: 3/20 forced indigo", "• German synthetic dye crushed prices", "• Illegal dues: Sharahbeshi & Tawan", "• Severe peasant poverty & unrest"]
        )
        outcomes = (
            ["• जून 1917: चंपारण जाँच समिति", "• अध्यक्ष: एफ.जी. स्लाई (गांधीजी सदस्य)", "• 1918 अधिनियम: तिनकठिया समाप्त", "• अवैध वसूली का 25% किसानों को वापसी"]
            if lang == "hi"
            else ["• Jun 1917: Inquiry Committee formed", "• Chair: F.G. Sly (Gandhi as member)", "• 1918 Act: Tinkathia abolished", "• 25% illegal exactions refunded"]
        )
        y = 265
        for c, o in zip(causes, outcomes):
            draw.text((112, y), c, font=f_b, fill=(248, 250, 252, 255))
            draw.text((736, y), o, font=f_b, fill=(236, 253, 245, 255))
            y += 66

    elif sn == 10:
        f_h = _font(36, lang, True)
        f_b = _font(25, lang, False)
        hd = "परीक्षा-केंद्रित पुनरावृत्ति (BPSSC SI)" if lang == "hi" else "Exam-Focused Recap (BPSSC SI)"
        draw.text((126, 168), hd, font=f_h, fill=(252, 211, 77, 255))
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
        y = 248
        for p in pts:
            # Crisp vector emerald check badge (avoids missing Unicode glyph boxes in Nirmala.ttc)
            cx, cy = 140, y + 17
            draw.ellipse([cx - 12, cy - 12, cx + 12, cy + 12], fill=(16, 185, 129, 255))
            draw.line([(cx - 6, cy), (cx - 1, cy + 5), (cx + 7, cy - 5)], fill=(255, 255, 255, 255), width=3)
            draw.text((166, y), p, font=f_b, fill=(241, 245, 249, 255))
            y += 64

    # Lower-third documentary caption bar
    bar_txt = scene[f"on_screen_text_{lang}"]
    f_low = _font(24, lang, True)
    draw.rounded_rectangle([48, h - 102, w - 48, h - 42], radius=12, fill=(9, 19, 38, 224), outline=(245, 158, 11, 180), width=2)
    lines = _wrap(draw, bar_txt, f_low, w - 130)[:1]
    draw.text((72, h - 88), lines[0], font=f_low, fill=(255, 255, 255, 255))

    return cv2.cvtColor(np.array(pil_img.convert("RGB")), cv2.COLOR_RGB2BGR)


def render_25d_scene_mp4(scene: dict, out_mp4: Path, duration_sec: float = 4.0, fps: int = 24, width: int = 1280, height: int = 720, lang: str = "hi", preview_png: Path | None = None) -> Path:
    """Renders one layered 2.5D parallax documentary scene MP4 via CairoSVG + OpenCV."""
    bg_s, mid_s, fg_s = _scene_svg_layers(scene["scene_number"], width, height)
    bg = _svg_to_rgba(bg_s, width, height)
    mid = _svg_to_rgba(mid_s, width, height)
    fg = _svg_to_rgba(fg_s, width, height)

    total_frames = max(12, int(round(duration_sec * fps)))
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    tmp_raw = out_mp4.with_suffix(".tmp.mp4")

    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    writer = cv2.VideoWriter(str(tmp_raw), fourcc, float(fps), (width, height))

    rng = random.Random(scene["scene_number"] * 42)
    motes = [(rng.randint(40, width - 40), rng.randint(40, height - 40), rng.uniform(1.5, 3.5), rng.uniform(0.3, 1.0)) for _ in range(18)]

    for i in range(total_frames):
        u = i / max(1, total_frames - 1)
        ease = 0.5 - 0.5 * math.cos(u * math.pi)
        base = np.zeros((height, width, 3), dtype=np.uint8)
        frame = _alpha_composite_shift(base, bg, 1.0 + 0.03 * ease, -10.0 * ease, 0.0)
        frame = _alpha_composite_shift(frame, mid, 1.02 + 0.07 * ease, -24.0 * ease if scene["scene_number"] % 2 else 24.0 * ease, -6.0 * ease)
        frame = _alpha_composite_shift(frame, fg, 1.04 + 0.09 * ease, 14.0 * ease, 0.0)

        # Atmospheric floating dust motes (documentary warmth)
        for mx, my, mr, spd in motes:
            px = int((mx + i * spd * 1.4) % width)
            py = int((my - i * spd * 0.5) % height)
            cv2.circle(frame, (px, py), int(mr), (190, 224, 252), -1, cv2.LINE_AA)

        frame = _draw_text_overlay(frame, scene, lang, ease)
        # Subtle fade-in / fade-out at scene edges
        fade = 1.0
        if i < 6:
            fade = i / 6.0
        elif i > total_frames - 7:
            fade = max(0.0, (total_frames - 1 - i) / 6.0)
        if fade < 0.99:
            frame = (frame.astype(np.float32) * fade).astype(np.uint8)

        writer.write(frame)
        if preview_png and i == total_frames // 2:
            preview_png.parent.mkdir(parents=True, exist_ok=True)
            cv2.imwrite(str(preview_png), frame)

    writer.release()

    # Re-encode OpenCV output to browser-compatible H.264 yuv420p
    import shutil, subprocess
    ffmpeg = shutil.which("ffmpeg") or "ffmpeg"
    subprocess.run(
        [ffmpeg, "-y", "-i", str(tmp_raw), "-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(out_mp4)],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    tmp_raw.unlink(missing_ok=True)
    return out_mp4
