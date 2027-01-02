"""Universal Master Prompt — Step 1 (User Input), Step 6 (Visual Design System) & Visual Style Engine.
Directly implements Universal_Master_Prompt_AI_Educational_Motion_Graphics.pdf for BPSC PrepZone & Bihar Daroga Academy.
"""
import json
import os
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any, Dict, List


VISUAL_STYLES: Dict[str, Dict[str, Any]] = {
    "editorial_collage": {
        "label": "Editorial Collage Motion Graphics (Higgsfield Style)",
        "engine": "higgsfield_cli + svg_cairo_opencv_25d + ffmpeg",
        "best_for": ["history", "polity", "economy", "current-affairs", "explainers"],
        "description": "Warm cream paper with subtle fiber grain, monochrome halftone cutouts, torn paper edges, single saffron/crimson accent color, soft drop shadows, and staggered handcrafted motion.",
    },
    "cinematic_historical_documentary": {
        "label": "Cinematic Historical Documentary (2.5D)",
        "engine": "svg_cairo_opencv_25d + manim + ffmpeg",
        "best_for": ["history", "bihar-history", "indian-national-movement"],
        "description": "Layered historical vector illustrations, painterly depth, atmospheric light rays, parallax camera moves, maps, timelines & documentary typography.",
    },
    "semi_realistic_2_5d": {
        "label": "Semi-Realistic 2.5D Animation",
        "engine": "svg_cairo_opencv_25d + ffmpeg",
        "best_for": ["history", "culture", "biography"],
        "description": "Multi-plane parallax compositions with foreground/midground/background depth blur and smooth easing pans.",
    },
    "painterly_historical": {
        "label": "Painterly Historical Animation",
        "engine": "svg_cairo_opencv_25d + ffmpeg",
        "best_for": ["ancient-history", "medieval-history", "art-culture"],
        "description": "Warm parchment & watercolor-inspired textured historical reconstructions with soft vignette grading.",
    },
    "premium_3d": {
        "label": "Premium 3D Animation (Blender)",
        "engine": "blender_5_3 + ffmpeg",
        "best_for": ["architecture", "geography", "historical-monuments"],
        "description": "Full rigged Blender 5.3.1 PBR 3D scenes with AgX three-point lighting and skeletal character animation.",
    },
    "3d_explainer": {
        "label": "3D Educational Explainer",
        "engine": "blender_5_3 + manim + ffmpeg",
        "best_for": ["physics", "chemistry", "biology", "geography"],
        "description": "Spatial 3D models (atoms, DNA, pendulum, Earth globe) paired with kinetic labels and motion graphics.",
    },
    "2d_motion_graphics": {
        "label": "2D Motion Graphics (Manim + SVG)",
        "engine": "manim + svgwrite + ffmpeg",
        "best_for": ["mathematics", "economy", "polity", "reasoning"],
        "description": "Crisp kinetic typography, animated equations, charts, flowcharts, arrows, and step-by-step vector reveals.",
    },
    "animated_maps_timelines": {
        "label": "Animated Maps & Timelines",
        "engine": "manim + svg_cairo_opencv_25d + ffmpeg",
        "best_for": ["geography", "history", "current-affairs"],
        "description": "Animated route paths, glowing geographic callouts, chronological milestone bars, and regional comparisons.",
    },
    "whiteboard": {
        "label": "Whiteboard Animation",
        "engine": "manim + svgwrite + ffmpeg",
        "best_for": ["hindi", "grammar", "quick-revision"],
        "description": "Clean light-canvas progressive ink reveals, structured bullets, and crisp exam memory mnemonics.",
    },
}


@dataclass
class DesignSystem:
    """Step 6 — Coherent Visual Identity (meaningful color roles, typography hierarchy, safe margins)."""
    bg_dark: str = "#0B1628"
    bg_parchment: str = "#1C1814"
    primary_navy: str = "#0F2547"
    accent_saffron: str = "#F59E0B"
    accent_indigo: str = "#4F46E5"
    accent_emerald: str = "#10B981"
    accent_crimson: str = "#DC2626"
    text_light: str = "#F8FAFC"
    text_muted: str = "#CBD5E1"
    font_en: str = "Segoe UI"
    font_hi: str = "Nirmala UI"
    safe_margin_pct: float = 0.06
    brand_name: str = "Bihar Daroga Academy • BPSC PrepZone"


@dataclass
class ProductionSpec:
    """Step 1 — User Input Specification (Defaults tuned for Bihar Daroga aspirants)."""
    exam: str = "BIHAR_DAROGA"
    subject: str = "History"
    chapter: str = "Freedom Struggle"
    topic: str = "Champaran Satyagraha (1917)"
    target_audience: str = "Competitive examination aspirants"
    education_level: str = "beginner_to_intermediate"  # beginner | beginner_to_intermediate | intermediate | advanced
    duration_sec: int = 180
    aspect_ratio: str = "16:9"  # 16:9 | 9:16 | 1:1
    language: str = "both"  # hi | en | both
    narration_type: str = "voiceover"  # voiceover | text_only | both
    visual_style: str = "cinematic_historical_documentary"
    quality: str = "720p"  # 480p | 720p | 1080p
    fps: int = 24
    include_ambient_music: bool = True
    include_sfx: bool = True
    include_manim_timeline: bool = True
    design: DesignSystem = field(default_factory=DesignSystem)

    def resolution(self) -> tuple[int, int]:
        if self.aspect_ratio == "9:16":
            return {"480p": (480, 854), "1080p": (1080, 1920)}.get(self.quality, (720, 1280))
        if self.aspect_ratio == "1:1":
            return {"480p": (540, 540), "1080p": (1080, 1080)}.get(self.quality, (720, 720))
        return {"480p": (854, 480), "1080p": (1920, 1080)}.get(self.quality, (1280, 720))

    @staticmethod
    def recommend_style(subject: str) -> str:
        s = subject.lower()
        if any(k in s for k in ("history", "movement", "bihar", "culture")):
            return "cinematic_historical_documentary"
        if any(k in s for k in ("math", "econom", "polity", "reason", "mental")):
            return "2d_motion_graphics"
        if any(k in s for k in ("geo", "current", "map")):
            return "animated_maps_timelines"
        if any(k in s for k in ("phys", "chem", "bio", "science")):
            return "3d_explainer"
        if "hindi" in s:
            return "whiteboard"
        return "2d_motion_graphics"

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)

    def save(self, out_path: Path) -> Path:
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(json.dumps(self.to_dict(), ensure_ascii=False, indent=2), encoding="utf-8")
        return out_path


def check_external_i2v_status() -> Dict[str, Any]:
    """Honest check of optional external Image-to-Video / Higgsfield providers (never fakes connectivity)."""
    import shutil
    kling_key = os.getenv("KLING_API_KEY", "").strip()
    hf_bin = shutil.which("higgsfield")
    return {
        "higgsfield_cli": {
            "installed": bool(hf_bin),
            "binary": hf_bin or "",
            "skills_dir": str(Path.home() / ".gemini" / "config" / "skills"),
            "note": (
                "Higgsfield CLI installed. Run `higgsfield auth login` and `higgsfield workspace set <id>` before paid cloud generation."
                if hf_bin
                else "Higgsfield CLI not found on PATH. Install with `npm install -g @higgsfield/cli`."
            ),
        },
        "kling_ai": {
            "configured": bool(kling_key),
            "status": "key_present_untested" if kling_key else "not_configured",
            "note": (
                "KLING_API_KEY is present. Test billing/endpoint quota before enabling cloud I2V renders."
                if kling_key
                else "No KLING_API_KEY set. Using local layered 2.5D SVG/CairoSVG/OpenCV + Manim + Blender engine (manual illustration imports also supported)."
            ),
            "manual_import_dir": "ai-class-factory/assets/documentary_layers/",
        },
    }
