"""Configurable 3D Visual Quality & Rendering Settings + 5 One-Click Production Presets.
Every field actually drives Blender scene generation, rigging, PBR shader detail, lighting,
camera choreography, and FFmpeg post-processing. Saved per job in `render_settings.json`.
"""
import json
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any, Dict


@dataclass
class RenderEffects:
    ambient_occlusion: bool = True
    soft_shadows: bool = True
    depth_of_field: bool = True
    motion_blur: bool = False
    volumetric_lighting: bool = False
    reflections: bool = True
    bloom_glow: bool = True
    color_grading: bool = True
    film_grain: bool = False
    background_audio: bool = False
    scene_transitions: bool = True
    lip_sync: bool = True


@dataclass
class VisualQualitySettings:
    preset_id: str = "cinematic_history"
    # A. Character Style
    character_style: str = "stylized_3d"  # realistic_3d | stylized_3d | cartoon_3d | semi_realistic | low_poly
    # B. Character Quality
    character_quality: str = "detailed"  # basic | standard | detailed | high_detail
    # C. Rigging Quality
    rigging_quality: str = "full_facial"  # basic_armature | full_humanoid | full_facial | advanced_ik
    # D. Texture Quality
    texture_quality: str = "detailed_pbr"  # basic | standard_pbr | detailed_pbr | high_res_pbr
    # E. Lighting Preset
    lighting_preset: str = "cinematic"  # studio | cinematic | natural_daylight | historical_sunset | dramatic | educational_classroom
    # F. Environment Quality
    environment_quality: str = "detailed"  # simple | standard | detailed | cinematic
    # G. Camera Style
    camera_style: str = "dynamic"  # static | dynamic | cinematic | documentary
    # H. Animation Quality
    animation_quality: str = "detailed_gestures"  # basic | smooth | detailed_gestures | advanced_cinematic
    # I. Render Quality
    render_quality: str = "720p"  # 480p | 720p | 1080p | custom
    custom_width: int = 1280
    custom_height: int = 720
    # J. Frame Rate
    fps: int = 24  # 24 | 25 | 30
    # K. Render Engine
    render_engine: str = "eevee"  # eevee | cycles
    # L. Additional Effects
    effects: RenderEffects = field(default_factory=RenderEffects)
    # Language & Job persistence metadata
    language: str = "hi"
    low_memory_mode: bool = True
    samples_override: int = 0  # 0 = auto from preset

    def resolution(self) -> tuple[int, int]:
        if self.render_quality == "480p":
            return (854, 480)
        if self.render_quality == "1080p":
            return (1920, 1080)
        if self.render_quality == "custom":
            w = max(320, min(3840, int(self.custom_width)))
            h = max(240, min(2160, int(self.custom_height)))
            return (w - (w % 2), h - (h % 2))
        return (1280, 720)

    def eevee_samples(self) -> int:
        if self.samples_override > 0:
            return self.samples_override
        if self.low_memory_mode:
            return {"basic": 4, "standard": 6, "detailed": 8, "cinematic": 12}.get(
                self.environment_quality, 8
            )
        return {"basic": 8, "standard": 12, "detailed": 16, "cinematic": 24}.get(
            self.environment_quality, 16
        )

    def subdiv_level(self) -> int:
        return {"basic": 0, "standard": 1, "detailed": 1, "high_detail": 2}.get(
            self.character_quality, 1
        )

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "VisualQualitySettings":
        eff_raw = data.get("effects") or {}
        eff = RenderEffects(
            **{k: bool(eff_raw[k]) for k in RenderEffects.__dataclass_fields__ if k in eff_raw}
        )
        known = {k: v for k, v in data.items() if k in cls.__dataclass_fields__ and k != "effects"}
        return cls(**known, effects=eff)


VISUAL_PRESETS: Dict[str, Dict[str, Any]] = {
    "educational_standard": {
        "preset_id": "educational_standard",
        "character_style": "stylized_3d",
        "character_quality": "detailed",
        "rigging_quality": "full_humanoid",
        "texture_quality": "standard_pbr",
        "lighting_preset": "educational_classroom",
        "environment_quality": "standard",
        "camera_style": "dynamic",
        "animation_quality": "smooth",
        "render_quality": "720p",
        "fps": 24,
        "render_engine": "eevee",
        "low_memory_mode": True,
        "effects": {
            "ambient_occlusion": True,
            "soft_shadows": True,
            "depth_of_field": False,
            "motion_blur": False,
            "volumetric_lighting": False,
            "reflections": False,
            "bloom_glow": False,
            "color_grading": True,
            "film_grain": False,
            "background_audio": False,
            "scene_transitions": True,
            "lip_sync": True,
        },
    },
    "cinematic_history": {
        "preset_id": "cinematic_history",
        "character_style": "semi_realistic",
        "character_quality": "detailed",
        "rigging_quality": "full_facial",
        "texture_quality": "detailed_pbr",
        "lighting_preset": "historical_sunset",
        "environment_quality": "detailed",
        "camera_style": "cinematic",
        "animation_quality": "detailed_gestures",
        "render_quality": "720p",
        "fps": 24,
        "render_engine": "eevee",
        "low_memory_mode": True,
        "effects": {
            "ambient_occlusion": True,
            "soft_shadows": True,
            "depth_of_field": True,
            "motion_blur": False,
            "volumetric_lighting": False,
            "reflections": True,
            "bloom_glow": True,
            "color_grading": True,
            "film_grain": False,
            "background_audio": False,
            "scene_transitions": True,
            "lip_sync": True,
        },
    },
    "premium_3d_classroom": {
        "preset_id": "premium_3d_classroom",
        "character_style": "semi_realistic",
        "character_quality": "high_detail",
        "rigging_quality": "advanced_ik",
        "texture_quality": "high_res_pbr",
        "lighting_preset": "studio",
        "environment_quality": "detailed",
        "camera_style": "dynamic",
        "animation_quality": "advanced_cinematic",
        "render_quality": "720p",
        "fps": 24,
        "render_engine": "eevee",
        "low_memory_mode": True,
        "effects": {
            "ambient_occlusion": True,
            "soft_shadows": True,
            "depth_of_field": True,
            "motion_blur": False,
            "volumetric_lighting": False,
            "reflections": True,
            "bloom_glow": True,
            "color_grading": True,
            "film_grain": False,
            "background_audio": False,
            "scene_transitions": True,
            "lip_sync": True,
        },
    },
    "performance_mode": {
        "preset_id": "performance_mode",
        "character_style": "low_poly",
        "character_quality": "basic",
        "rigging_quality": "basic_armature",
        "texture_quality": "basic",
        "lighting_preset": "natural_daylight",
        "environment_quality": "simple",
        "camera_style": "static",
        "animation_quality": "basic",
        "render_quality": "480p",
        "fps": 24,
        "render_engine": "eevee",
        "low_memory_mode": True,
        "effects": {
            "ambient_occlusion": False,
            "soft_shadows": True,
            "depth_of_field": False,
            "motion_blur": False,
            "volumetric_lighting": False,
            "reflections": False,
            "bloom_glow": False,
            "color_grading": False,
            "film_grain": False,
            "background_audio": False,
            "scene_transitions": True,
            "lip_sync": True,
        },
    },
    "documentary_mode": {
        "preset_id": "documentary_mode",
        "character_style": "semi_realistic",
        "character_quality": "detailed",
        "rigging_quality": "full_facial",
        "texture_quality": "detailed_pbr",
        "lighting_preset": "natural_daylight",
        "environment_quality": "cinematic",
        "camera_style": "documentary",
        "animation_quality": "detailed_gestures",
        "render_quality": "720p",
        "fps": 24,
        "render_engine": "eevee",
        "low_memory_mode": True,
        "effects": {
            "ambient_occlusion": True,
            "soft_shadows": True,
            "depth_of_field": True,
            "motion_blur": False,
            "volumetric_lighting": False,
            "reflections": True,
            "bloom_glow": False,
            "color_grading": True,
            "film_grain": True,
            "background_audio": False,
            "scene_transitions": True,
            "lip_sync": True,
        },
    },
}


def get_preset(preset_id: str) -> VisualQualitySettings:
    raw = VISUAL_PRESETS.get(preset_id, VISUAL_PRESETS["cinematic_history"])
    return VisualQualitySettings.from_dict(raw)


def save_settings(settings: VisualQualitySettings, out_json: Path) -> Path:
    out_json.parent.mkdir(parents=True, exist_ok=True)
    out_json.write_text(json.dumps(settings.to_dict(), indent=2), encoding="utf-8")
    return out_json


def load_settings(settings_json: Path | None = None, preset_id: str | None = None) -> VisualQualitySettings:
    if settings_json and settings_json.exists():
        return VisualQualitySettings.from_dict(json.loads(settings_json.read_text(encoding="utf-8")))
    if preset_id:
        return get_preset(preset_id)
    return get_preset("cinematic_history")
