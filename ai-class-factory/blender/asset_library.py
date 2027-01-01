"""Reusable 3D Asset Library Manager supporting optional licensed .blend/.glb drop-ins
with automatic original Blender-generated fallback assets (no external download dependency)."""
import json
from pathlib import Path
from typing import Any, Dict, Optional

ASSET_CATEGORIES = [
    "characters",
    "historical_personalities",
    "clothing",
    "buildings",
    "furniture",
    "trees",
    "plants",
    "vehicles",
    "historical_objects",
    "maps",
    "educational_objects",
    "classroom_environments",
]

DEFAULT_ASSETS_ROOT = Path(__file__).resolve().parent.parent / "assets"


def ensure_asset_library(root: Path = DEFAULT_ASSETS_ROOT) -> Path:
    for cat in ASSET_CATEGORIES:
        (root / cat).mkdir(parents=True, exist_ok=True)
    manifest_path = root / "manifest.json"
    if not manifest_path.exists():
        manifest: Dict[str, Any] = {
            "version": "1.0.0",
            "license_policy": "Only original, CC0, CC-BY (attributed), or commercially licensed assets. Never commit unverified copyrighted models.",
            "categories": ASSET_CATEGORIES,
            "entries": {
                "acharya_ai_teacher": {
                    "category": "characters",
                    "source": "internal_procedural_blender_rig",
                    "license": "Original — BPSC PrepZone",
                    "rigged": True,
                    "shape_keys": ["Basis", "JawOpen", "Smile", "Blink", "BrowRaise"],
                    "external_override": "characters/acharya_ai.blend",
                },
                "mahatma_gandhi_stylized": {
                    "category": "historical_personalities",
                    "source": "internal_procedural_blender_rig",
                    "license": "Original — Respectful Educational Reconstruction",
                    "rigged": True,
                    "shape_keys": ["Basis", "Smile", "Blink"],
                    "external_override": "historical_personalities/gandhi.blend",
                },
                "champaran_mud_hut": {
                    "category": "buildings",
                    "source": "internal_procedural_pbr",
                    "license": "Original — BPSC PrepZone",
                    "external_override": "buildings/bihar_hut.blend",
                },
                "indigo_planter_bungalow": {
                    "category": "buildings",
                    "source": "internal_procedural_pbr",
                    "license": "Original — BPSC PrepZone",
                    "external_override": "buildings/colonial_bungalow.blend",
                },
                "neem_tree_cluster": {
                    "category": "trees",
                    "source": "internal_procedural_pbr",
                    "license": "Original — BPSC PrepZone",
                    "external_override": "trees/neem_tree.blend",
                },
                "indigo_plant_bush": {
                    "category": "plants",
                    "source": "internal_procedural_pbr",
                    "license": "Original — BPSC PrepZone",
                    "external_override": "plants/indigo_bush.blend",
                },
                "wooden_bullock_cart": {
                    "category": "vehicles",
                    "source": "internal_procedural_pbr",
                    "license": "Original — BPSC PrepZone",
                    "external_override": "vehicles/bullock_cart.blend",
                },
            },
        }
        manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    return manifest_path


def find_external_asset(asset_key: str, root: Path = DEFAULT_ASSETS_ROOT) -> Optional[Path]:
    manifest_path = ensure_asset_library(root)
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    entry = manifest.get("entries", {}).get(asset_key)
    if not entry:
        return None
    rel = entry.get("external_override")
    if not rel:
        return None
    candidate = root / rel
    if candidate.exists() and candidate.suffix.lower() in (".blend", ".glb", ".gltf", ".fbx"):
        return candidate
    return None
