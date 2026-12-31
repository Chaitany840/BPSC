"""Configuration for BPSC PrepZone + Bihar Daroga Academy AI Class Factory.
Optimized for Windows 11, Intel Core i5-1235U, 8 GB RAM (CPU-only, no CUDA assumed).
"""
from dataclasses import dataclass, field
from pathlib import Path
import os

BASE_DIR = Path(__file__).resolve().parent


@dataclass
class FactoryConfig:
    gemini_api_key: str = field(default_factory=lambda: os.getenv("GEMINI_API_KEY", ""))
    gemini_model: str = field(default_factory=lambda: os.getenv("GEMINI_MODEL", "gemini-2.0-flash"))
    whisper_model: str = field(default_factory=lambda: os.getenv("WHISPER_MODEL", "tiny"))
    default_language: str = field(default_factory=lambda: os.getenv("DEFAULT_LANGUAGE", "hi"))
    video_width: int = 1280
    video_height: int = 720
    video_fps: int = 24
    ffmpeg_preset: str = field(default_factory=lambda: os.getenv("FFMPEG_PRESET", "veryfast"))
    ffmpeg_crf: int = int(os.getenv("FFMPEG_CRF", "26"))
    audio_bitrate: str = "128k"
    exports_dir: Path = BASE_DIR / "exports"
    temp_dir: Path = BASE_DIR / "exports" / "_tmp"
    blender_path: str = field(default_factory=lambda: os.getenv("BLENDER_PATH", ""))

    # Cloudflare R2 (never expose in frontend bundles)
    r2_account_id: str = field(default_factory=lambda: os.getenv("R2_ACCOUNT_ID", ""))
    r2_access_key_id: str = field(default_factory=lambda: os.getenv("R2_ACCESS_KEY_ID", ""))
    r2_secret_access_key: str = field(default_factory=lambda: os.getenv("R2_SECRET_ACCESS_KEY", ""))
    r2_bucket: str = field(default_factory=lambda: os.getenv("R2_BUCKET", "bpsc-prepzone-media"))
    r2_public_base_url: str = field(default_factory=lambda: os.getenv("R2_PUBLIC_BASE_URL", ""))

    # Supabase metadata (optional)
    supabase_url: str = field(default_factory=lambda: os.getenv("SUPABASE_URL", ""))
    supabase_service_key: str = field(default_factory=lambda: os.getenv("SUPABASE_SERVICE_ROLE_KEY", ""))

    def ensure_dirs(self) -> None:
        self.exports_dir.mkdir(parents=True, exist_ok=True)
        self.temp_dir.mkdir(parents=True, exist_ok=True)
