"""Professional Unicode PDF generator for Detailed Study Notes & Quick Revision PDFs.
Supports Devanagari Hindi on Windows 11 using Nirmala.ttc (ReportLab subfontIndex).
"""
from pathlib import Path
from typing import Dict, Any, List
import textwrap


def _register_unicode_fonts() -> tuple[str, str]:
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.ttfonts import TTFont

    candidates = [
        ("C:/Windows/Fonts/Nirmala.ttc", 0, 1),
        ("/usr/share/fonts/truetype/noto/NotoSansDevanagari-Regular.ttf", None, None),
        ("C:/Windows/Fonts/segoeui.ttf", None, None),
    ]
    for path, reg_idx, bold_idx in candidates:
        if not Path(path).exists():
            continue
        try:
            if reg_idx is not None:
                pdfmetrics.registerFont(TTFont("PZRegular", path, subfontIndex=reg_idx))
                pdfmetrics.registerFont(TTFont("PZBold", path, subfontIndex=bold_idx))
            else:
                pdfmetrics.registerFont(TTFont("PZRegular", path))
                pdfmetrics.registerFont(TTFont("PZBold", path))
            return "PZRegular", "PZBold"
        except Exception:
            continue
    return "Helvetica", "Helvetica-Bold"


def _draw_header_footer(c, width: float, height: float, title: str, subject: str, chapter: str, page_num: int, reg_font: str, bold_font: str) -> float:
    c.setFillColorRGB(0.18, 0.06, 0.40)  # Deep violet
    c.rect(0, height - 48, width, 48, fill=1, stroke=0)
    c.setFillColorRGB(1, 1, 1)
    c.setFont(bold_font, 11)
    c.drawString(36, height - 30, f"BPSC PrepZone • Bihar Daroga Academy  |  {subject} — {chapter}"[:95])
    c.setFillColorRGB(0.35, 0.40, 0.48)
    c.setFont(reg_font, 9)
    c.drawString(36, 22, title[:75])
    c.drawRightString(width - 36, 22, f"Page {page_num}")
    c.setFillColorRGB(0.06, 0.10, 0.18)
    return height - 76


def _write_wrapped_lines(c, text: str, x: float, y: float, max_chars: int, font: str, size: float, line_h: float, width: float, height: float, title: str, subject: str, chapter: str, page_state: dict, reg_font: str, bold_font: str) -> float:
    c.setFont(font, size)
    for para in str(text).split("\n"):
        lines = textwrap.wrap(para, width=max_chars) or [""]
        for ln in lines:
            if y < 56:
                c.showPage()
                page_state["n"] += 1
                y = _draw_header_footer(c, width, height, title, subject, chapter, page_state["n"], reg_font, bold_font)
                c.setFont(font, size)
            c.drawString(x, y, ln)
            y -= line_h
    return y


def generate_study_pdfs(script: Dict[str, Any], out_dir: Path, lang: str = "hi") -> Dict[str, Path]:
    """Generates both Detailed Study Notes PDF and Quick Revision PDF for the given language."""
    from reportlab.lib.pagesizes import A4
    from reportlab.pdfgen import canvas

    out_dir.mkdir(parents=True, exist_ok=True)
    reg_font, bold_font = _register_unicode_fonts()
    width, height = A4

    title = str(script.get("title", "Lesson Notes"))
    subject = str(script.get("subject", ""))
    chapter = str(script.get("chapter", ""))
    notes_pdf = out_dir / f"notes-{lang}.pdf"
    rev_pdf = out_dir / f"revision-{lang}.pdf"

    # 1. Detailed Study Notes PDF
    c = canvas.Canvas(str(notes_pdf), pagesize=A4)
    ps = {"n": 1}
    y = _draw_header_footer(c, width, height, title, subject, chapter, 1, reg_font, bold_font)
    y = _write_wrapped_lines(c, title, 36, y, 56, bold_font, 16, 22, width, height, title, subject, chapter, ps, reg_font, bold_font)
    y -= 6
    y = _write_wrapped_lines(c, f"Exam: {script.get('exam_id','BIHAR_DAROGA')}  |  Topic: {script.get('topic','')}  |  Language: {lang.upper()}", 36, y, 86, reg_font, 9.5, 14, width, height, title, subject, chapter, ps, reg_font, bold_font)
    y -= 10
    if script.get("introduction"):
        y = _write_wrapped_lines(c, "Introduction" if lang == "en" else "परिचय", 36, y, 60, bold_font, 12, 18, width, height, title, subject, chapter, ps, reg_font, bold_font)
        y = _write_wrapped_lines(c, script["introduction"], 36, y, 86, reg_font, 10.5, 15, width, height, title, subject, chapter, ps, reg_font, bold_font)
        y -= 8

    for sec in script.get("sections", []):
        y = _write_wrapped_lines(c, sec.get("heading", ""), 36, y, 64, bold_font, 12, 18, width, height, title, subject, chapter, ps, reg_font, bold_font)
        if sec.get("narration"):
            y = _write_wrapped_lines(c, sec["narration"], 36, y, 86, reg_font, 10.5, 15, width, height, title, subject, chapter, ps, reg_font, bold_font)
        for b in sec.get("bullets", []):
            y = _write_wrapped_lines(c, f"• {b}", 46, y, 82, reg_font, 10, 14, width, height, title, subject, chapter, ps, reg_font, bold_font)
        y -= 8

    if script.get("revision_questions"):
        y = _write_wrapped_lines(c, "Important MCQs & Explanations" if lang == "en" else "महत्वपूर्ण MCQ एवं व्याख्या", 36, y, 60, bold_font, 12, 18, width, height, title, subject, chapter, ps, reg_font, bold_font)
        for idx, q in enumerate(script["revision_questions"], start=1):
            y = _write_wrapped_lines(c, f"Q{idx}. {q.get('question','')}", 36, y, 84, bold_font, 10, 14, width, height, title, subject, chapter, ps, reg_font, bold_font)
            y = _write_wrapped_lines(c, f"Ans: {q.get('answer','')} — {q.get('explanation','')}", 46, y, 80, reg_font, 9.5, 14, width, height, title, subject, chapter, ps, reg_font, bold_font)
            y -= 4
    c.save()

    # 2. Quick Revision PDF
    cr = canvas.Canvas(str(rev_pdf), pagesize=A4)
    psr = {"n": 1}
    yr = _draw_header_footer(cr, width, height, f"Quick Revision: {title}", subject, chapter, 1, reg_font, bold_font)
    yr = _write_wrapped_lines(cr, f"{'Quick Revision' if lang=='en' else 'त्वरित रिवीज़न'}: {title}", 36, yr, 56, bold_font, 15, 21, width, height, title, subject, chapter, psr, reg_font, bold_font)
    yr -= 8
    bullets: List[str] = []
    for obj in script.get("learning_objectives", []):
        bullets.append(str(obj))
    for sec in script.get("sections", []):
        for b in sec.get("bullets", []):
            bullets.append(str(b))
    for b in bullets:
        yr = _write_wrapped_lines(cr, f"✓ {b}", 40, yr, 84, reg_font, 10.5, 16, width, height, title, subject, chapter, psr, reg_font, bold_font)
    if script.get("summary"):
        yr -= 8
        yr = _write_wrapped_lines(cr, "Summary" if lang == "en" else "सारांश", 36, yr, 60, bold_font, 12, 18, width, height, title, subject, chapter, psr, reg_font, bold_font)
        _write_wrapped_lines(cr, script["summary"], 36, yr, 86, reg_font, 10.5, 15, width, height, title, subject, chapter, psr, reg_font, bold_font)
    cr.save()

    for p in (notes_pdf, rev_pdf):
        if not p.exists() or p.stat().st_size < 500:
            raise RuntimeError(f"Generated PDF failed integrity check: {p}")
    return {"notes": notes_pdf, "revision": rev_pdf}
