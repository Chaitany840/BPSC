"""Sequential lesson planner and PDF study-note export."""
from pathlib import Path
from typing import Dict, Any, List


def extract_full_narration(script: Dict[str, Any]) -> str:
    parts: List[str] = [script.get("introduction", "")]
    for sec in script.get("sections", []):
        if sec.get("narration"):
            parts.append(sec["narration"])
    if script.get("summary"):
        parts.append(script["summary"])
    return "\n\n".join(p.strip() for p in parts if p and p.strip())


def export_notes_pdf(script: Dict[str, Any], out_pdf: Path) -> Path:
    """Exports simple study notes PDF using reportlab (falls back to .md/.txt if reportlab missing)."""
    try:
        from reportlab.lib.pagesizes import A4
        from reportlab.pdfgen import canvas

        c = canvas.Canvas(str(out_pdf), pagesize=A4)
        width, height = A4
        y = height - 50
        c.setFont("Helvetica-Bold", 14)
        c.drawString(40, y, str(script.get("title", "Lesson Notes"))[:85])
        y -= 28
        c.setFont("Helvetica", 10)
        for line in [
            f"Exam: {script.get('exam_id', '')} | Subject: {script.get('subject', '')}",
            f"Chapter: {script.get('chapter', '')} | Topic: {script.get('topic', '')}",
            "",
        ]:
            c.drawString(40, y, line[:100])
            y -= 16
        for sec in script.get("sections", []):
            if y < 80:
                c.showPage()
                y = height - 50
            c.setFont("Helvetica-Bold", 11)
            c.drawString(40, y, str(sec.get("heading", ""))[:85])
            y -= 18
            c.setFont("Helvetica", 10)
            for b in sec.get("bullets", []):
                c.drawString(52, y, f"- {str(b)[:92]}")
                y -= 15
        c.save()
        return out_pdf
    except ImportError:
        txt_path = out_pdf.with_suffix(".txt")
        txt_path.write_text(
            f"{script.get('title')}\n\n{extract_full_narration(script)}\n", encoding="utf-8"
        )
        return txt_path
