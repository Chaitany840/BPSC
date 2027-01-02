"""Real Manim 0.22.1 Motion Graphics Renderer for Animated Timelines & Educational Explainers.
Runs via Anaconda Python (`C:\\Users\\chait\\anaconda3\\python.exe`) where manim 0.22.1 is installed.
"""
from pathlib import Path
import subprocess
import sys


MANIM_TIMELINE_CODE = '''
from manim import *

class ChamparanTimeline(Scene):
    def construct(self):
        self.camera.background_color = "#0B1628"

        # Header
        badge = Text("ANIMATED HISTORICAL TIMELINE  •  MANIM", font_size=18, color="#F59E0B", weight=BOLD)
        badge.to_edge(UP, buff=0.55)
        title = Text("Champaran Satyagraha: 1916  →  1918", font_size=36, color=WHITE, weight=BOLD)
        title.next_to(badge, DOWN, buff=0.22)
        self.play(FadeIn(badge, shift=DOWN*0.2), Write(title), run_time=1.2)

        # Horizontal timeline axis
        axis = Line(LEFT*5.6, RIGHT*5.6, color="#64748B", stroke_width=6).shift(DOWN*0.2)
        arrow_tip = Arrow(RIGHT*5.2, RIGHT*5.85, color="#F59E0B", buff=0, stroke_width=6).shift(DOWN*0.2)
        self.play(Create(axis), GrowArrow(arrow_tip), run_time=1.0)

        milestones = [
            (-4.2, "DEC 1916", "Lucknow Session", "Raj Kumar Shukla\\ninvites Gandhi", "#8B5CF6", UP),
            (-1.4, "APR 1917", "Motihari Arrival", "Peaceful refusal of\\nexpulsion order", "#EF4444", DOWN),
            (1.4,  "JUN 1917", "Inquiry Committee", "Chaired by F.G. Sly\\nGandhi as member", "#06B6D4", UP),
            (4.2,  "1918",     "Agrarian Act", "Tinkathia abolished\\n25% refund", "#10B981", DOWN),
        ]

        prev_x = None
        for x, yr, hd, desc, col, direction in milestones:
            if prev_x is not None:
                seg = Line(RIGHT*prev_x + DOWN*0.2, RIGHT*x + DOWN*0.2, color=col, stroke_width=8)
                self.play(Create(seg), run_time=0.45)

            dot = Dot(RIGHT*x + DOWN*0.2, radius=0.18, color=col)
            ring = Circle(radius=0.28, color=col, stroke_width=3).move_to(dot)
            stem = Line(dot.get_center(), dot.get_center() + direction*0.75, color=col, stroke_width=3)

            box = RoundedRectangle(width=2.7, height=1.55, corner_radius=0.16, fill_color="#111F38", fill_opacity=0.95, stroke_color=col, stroke_width=3)
            box.next_to(stem.get_end(), direction, buff=0.08)

            yr_t = Text(yr, font_size=20, color=col, weight=BOLD)
            hd_t = Text(hd, font_size=18, color=WHITE, weight=BOLD)
            ds_t = Text(desc, font_size=14, color="#CBD5E1", line_spacing=1.1)
            grp = VGroup(yr_t, hd_t, ds_t).arrange(DOWN, buff=0.09).move_to(box)

            self.play(GrowFromCenter(dot), Create(ring), Create(stem), FadeIn(box, scale=0.9), FadeIn(grp), run_time=0.85)
            prev_x = x

        footer = Text("BPSC PrepZone • Bihar Daroga Academy  |  Verified Historical Chronology", font_size=15, color="#94A3B8")
        footer.to_edge(DOWN, buff=0.4)
        self.play(FadeIn(footer), run_time=0.6)
        self.wait(1.6)
'''


def render_manim_champaran_timeline(out_mp4: Path, quality: str = "m") -> Path:
    """Renders real Manim 0.22.1 timeline MP4 using a short temp dir (avoids Windows MAX_PATH 260-char limit)."""
    import shutil
    import tempfile

    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    tmp_dir = Path(tempfile.mkdtemp(prefix="pz_manim_"))
    try:
        script_p = tmp_dir / "tl.py"
        script_p.write_text(MANIM_TIMELINE_CODE, encoding="utf-8")

        q_flag = f"-q{quality}"
        cmd = [
            sys.executable, "-m", "manim", q_flag,
            "--media_dir", str(tmp_dir / "m"),
            "--disable_caching",
            str(script_p), "ChamparanTimeline",
        ]
        subprocess.run(cmd, check=True)
        matches = sorted((tmp_dir / "m" / "videos").rglob("ChamparanTimeline.mp4"))
        if not matches:
            raise FileNotFoundError("Manim did not produce ChamparanTimeline.mp4")
        shutil.copyfile(matches[-1], out_mp4)
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)
    return out_mp4
